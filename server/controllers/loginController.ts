import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pool from "../config/db.js";
import dotenv from "dotenv"

dotenv.config()

export const login = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;

        // 1. Validate input
        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        // 2. Check JWT secret
        const secret = process.env.JWT_SECRET;

        if (!secret) {
            throw new Error("JWT_SECRET is not configured");
        }

        // 3. Normalize email
        const normalizedEmail = email.trim().toLowerCase();

        // 4. Find user in database
        const result = await pool.query(
            `SELECT user_id, business_id, name, email, password
             FROM users
             WHERE email = $1`,
            [normalizedEmail]
        );

        // 5. Check whether user exists
        if (result.rows.length === 0) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const user = result.rows[0];

        // 6. Compare entered password with hashed password
        const isPasswordCorrect = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // 7. Generate JWT
        const token = jwt.sign(
            {
                user_id: user.user_id,
                business_id: user.business_id
            },
            secret,
            { expiresIn: "15m" }
        );

        // 8. Set HttpOnly cookie
        res.cookie("accessToken", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 150 * 60 * 1000,
            path: "/"
        });

        // 9. Send response
        return res.status(200).json({
            message: "Login successful",
            user: {
                user_id: user.user_id,
                business_id: user.business_id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        console.error("Login Error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};