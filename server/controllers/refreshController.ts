import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import pool from "../config/db.js";
import dotenv from "dotenv";

dotenv.config();

export const refreshAccessToken = async (req: Request, res: Response) => {
    try {
        const refreshToken = req.cookies.refreshToken;

        if (!refreshToken) {
            return res.status(401).json({
                message: "Refresh token not found. Please login again."
            });
        }

        const secret = process.env.JWT_SECRET;

        if (!secret) {
            throw new Error("JWT_SECRET is not configured");
        }

        // Verify refresh token
        const decoded = jwt.verify(refreshToken, secret) as {
            user_id: number;
        };

        // Hash refresh token
        const tokenHash = crypto
            .createHash("sha256")
            .update(refreshToken)
            .digest("hex");

        // Check refresh token in database
        const result = await pool.query(
            `SELECT id, user_id
             FROM refresh_tokens
             WHERE user_id = $1
             AND token_hash = $2
             AND expires_at > NOW()`,
            [decoded.user_id, tokenHash]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                message: "Invalid refresh token. Please login again."
            });
        }

        // Get user's business_id
        const userResult = await pool.query(
            `SELECT user_id, business_id
             FROM users
             WHERE user_id = $1`,
            [decoded.user_id]
        );

        if (userResult.rows.length === 0) {
            return res.status(401).json({
                message: "User not found."
            });
        }

        const user = userResult.rows[0];

        // Generate new access token
        const accessToken = jwt.sign(
            {
                user_id: user.user_id,
                business_id: user.business_id
            },
            secret,
            { expiresIn: "15m" }
        );

        // Set new access token cookie
        const isProduction = process.env.NODE_ENV === "production";

res.cookie("accessToken", accessToken, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    maxAge: 15 * 60 * 1000,
    path: "/"
});

        return res.status(200).json({
            success: true,
            message: "Access token refreshed successfully"
        });

    } catch (error) {
        console.error("Refresh Token Error:", error);

        return res.status(401).json({
            message: "Invalid or expired refresh token. Please login again."
        });
    }
};