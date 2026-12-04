import express from "express"
import { getProducts } from "../controllers/productController.js"
import { authenticate } from "../config/authMiddleware.js"

const router = express.Router()
router.get("/", authenticate,getProducts)

export default router