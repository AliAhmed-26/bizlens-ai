import express from "express"
import { getAnalyticsCustomerKPIs, getAnalyticsOrdersGraph, getAnalyticsRevenueByCategory, getAnalyticsTopMarketsRevenue } from "../controllers/analyticsController.js"
import { authenticate } from "../config/authMiddleware.js"

const router = express.Router()

router.get("/orders_aov", authenticate, getAnalyticsOrdersGraph)
router.get("/kpis", authenticate, getAnalyticsCustomerKPIs)
router.get("/analytics_revenue_category", authenticate, getAnalyticsRevenueByCategory)
router.get("/analytics_top_markets_revenue", authenticate, getAnalyticsTopMarketsRevenue)

export default router