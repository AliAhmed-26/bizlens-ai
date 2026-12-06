import express from "express"
import { signup } from "../controllers/signupController.js"
import { login } from "../controllers/loginController.js"
import { authenticate } from "../config/authMiddleware.js"
import { logout } from "../controllers/logoutController.js"


const router = express.Router()

router.post("/signup", signup)
router.post("/login", login)
router.get("/me", authenticate, (req, res) => {
    return res.status(200).json({
        message: "Authenticated"
    });
});
router.post("/logout",logout)

export default router