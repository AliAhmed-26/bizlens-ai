import express from "express"
import { signup } from "../controllers/signupController.js"
import { login } from "../controllers/loginController.js"
import { authenticate, type AuthRequest } from "../config/authMiddleware.js"
import { logout } from "../controllers/logoutController.js"
import { refreshAccessToken } from "../controllers/refreshController.js"
import pool from "../config/db.js"

const router = express.Router()

router.post("/signup", signup)
router.post("/login", login)

router.get("/me", authenticate, async (req: AuthRequest, res) => {
    try {
        const userId = req.user?.user_id

        if (!userId) {
            return res.status(401).json({
                message: "Unauthorized. Please login first."
            })
        }

        const result = await pool.query(
            `SELECT
                users.user_id,
                users.business_id,
                users.name,
                users.email,
                businesses.name AS business_name
             FROM users
             INNER JOIN businesses ON businesses.id = users.business_id
             WHERE users.user_id = $1`,
            [userId]
        )

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "User not found"
            })
        }

        return res.status(200).json({
            message: "Authenticated",
            user: result.rows[0]
        })
    } catch (error) {
        console.error("Get Current User Error:", error)

        return res.status(500).json({
            message: "Internal server error"
        })
    }
})

router.post("/logout", logout)
router.post("/refresh", refreshAccessToken)

export default router
