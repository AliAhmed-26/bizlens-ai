import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

export interface AuthRequest extends Request {
    user?: {
        user_id: number;
        business_id: number;
    };
}

export const authenticate = (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        // 1. Get token from cookie
        const token = req.cookies.accessToken;

        if (!token) {
            return res.status(401).json({
                message: "Unauthorized. Please login first."
            });
        }

        // 2. Get JWT secret
        const secret = process.env.JWT_SECRET;

        if (!secret) {
            throw new Error("JWT_SECRET is not configured");
        }

        // 3. Verify token
        const decoded = jwt.verify(token, secret) as {
            user_id: number;
            business_id: number;
        };

        // 4. Attach user information to request
        req.user = {
            user_id: decoded.user_id,
            business_id: decoded.business_id
        };

        // 5. Continue to next middleware/controller
        next();

    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired token. Please login again."
        });
    }
};