import { Request, Response } from "express";
import crypto from "crypto";
import pool from "../config/db.js";

export const logout = async (req: Request, res: Response) => {
    try {
        const refreshToken = req.cookies.refreshToken;

        // Delete refresh token from database
        if (refreshToken) {
            const tokenHash = crypto
                .createHash("sha256")
                .update(refreshToken)
                .digest("hex");

            await pool.query(
                `DELETE FROM refresh_tokens WHERE token_hash = $1`,
                [tokenHash]
            );
        }

        // Clear access token cookie
        const isProduction = process.env.NODE_ENV === "production";

        // Clear access token
        res.clearCookie("accessToken", {
            httpOnly: true,
            secure: isProduction,
            sameSite: isProduction ? "none" : "lax",
            path: "/"
        });

        // Clear refresh token
        res.clearCookie("refreshToken", {
            httpOnly: true,
            secure: isProduction,
            sameSite: isProduction ? "none" : "lax",
            path: "/"
        });
        return res.status(200).json({
            success: true,
            message: "Logged out successfully"
        });

    } catch (error) {
        console.error("Logout Error:", error);

        return res.status(500).json({
            success: false,
            message: "Logout failed"
        });
    }
};