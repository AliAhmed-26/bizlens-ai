import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pool from "../config/db.js";
import dotenv from "dotenv"

dotenv.config()

export const signup = async (req: Request, res: Response) => {
    const { name, email, password } = req.body;

    // 1. Validate input
    if (!name || !email || !password) {
        return res.status(400).json({
            message: "Name, email and password are required"
        });
    }

    if (password.length < 8) {
        return res.status(400).json({
            message: "Password must be at least 8 characters long"
        });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // 2. Get database connection
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        // 3. Check if email already exists
        const existingUser = await client.query(
            "SELECT user_id FROM users WHERE email = $1",
            [normalizedEmail]
        );

        if (existingUser.rows.length > 0) {
            await client.query("ROLLBACK");

            return res.status(409).json({
                message: "Email is already registered"
            });
        }

        // 4. Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // 5. Create business
        const businessResult = await client.query(
            `INSERT INTO businesses (name)
             VALUES ($1)
             RETURNING id`,
            [`${name.trim()}'s Business`]
        );

        const businessId = businessResult.rows[0].id;

        // 6. Create user
        const userResult = await client.query(
            `INSERT INTO users (business_id, name, email, password)
             VALUES ($1, $2, $3, $4)
             RETURNING user_id, business_id, name, email`,
            [businessId, name.trim(), normalizedEmail, hashedPassword]
        );

        const user = userResult.rows[0];

        await client.query("COMMIT");

        // 7. Generate JWT
        const secret = process.env.JWT_SECRET;

        if (!secret) {
            
            throw new Error("JWT_SECRET is not configured");
        }

        const token = jwt.sign(
            {
                user_id: user.user_id,
                business_id: user.business_id
            },
            secret,
            { expiresIn: "7d" }
        );

        res.cookie("accessToken", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 150 * 60 * 1000,
            path: "/"
        });

        return res.status(201).json({
            message: "Account created successfully",
            user
        });

    } catch (error) {
        await client.query("ROLLBACK");

        console.error("Signup error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });

    } finally {
        client.release();
    }
};