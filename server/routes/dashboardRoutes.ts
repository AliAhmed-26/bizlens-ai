import express from "express"
import { getChartRevenue, getDashboardStats, getRecentOrders, getSalesByCategory, getTopProducts } from "../controllers/dashboardController.js"
import { authenticate } from "../config/authMiddleware.js"

const router = express.Router()

router.get("/stats", authenticate, getDashboardStats)
router.get("/chart_revenue", authenticate, getChartRevenue)
router.get("/sales_by_category", authenticate, getSalesByCategory)
router.get("/top_products", authenticate, getTopProducts)
router.get("/recent_orders", authenticate, getRecentOrders)

export default router