import express from "express"
import { getChatWithAi } from "../controllers/askBizlensController.js"
import { authenticate } from "../config/authMiddleware.js"


const router = express.Router()

router.post("/chat",authenticate, getChatWithAi)

export default router