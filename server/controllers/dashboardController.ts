import { AuthRequest } from "../config/authMiddleware.js";
import pool from "../config/db.js";
import { Response } from "express";

// Supports common CSV/XLSX column names and currency-formatted values.
const priceValue = (alias: string) => `NULLIF(regexp_replace(COALESCE(
    ${alias}->>'price', ${alias}->>'Price',
    ${alias}->>'unit_price', ${alias}->>'Unit Price',
    ${alias}->>'unit_price_pkr', ${alias}->>'Unit Price PKR'
), '[^0-9.-]', '', 'g'), '')::NUMERIC`;

const quantityValue = (alias: string) => `COALESCE(
    NULLIF(regexp_replace(COALESCE(
        ${alias}->>'quantity', ${alias}->>'Quantity',
        ${alias}->>'qty', ${alias}->>'Qty',
        ${alias}->>'units', ${alias}->>'Units'
    ), '[^0-9.-]', '', 'g'), '')::NUMERIC,
    1
)`;

const directAmountValue = (alias: string) => `COALESCE(
    NULLIF(regexp_replace(COALESCE(
        ${alias}->>'total_amount_pkr', ${alias}->>'Total Amount PKR',
        ${alias}->>'total_amount', ${alias}->>'Total Amount',
        ${alias}->>'amount', ${alias}->>'Amount',
        ${alias}->>'revenue', ${alias}->>'Revenue',
        ${alias}->>'sales', ${alias}->>'Sales'
    ), '[^0-9.-]', '', 'g'), '')::NUMERIC,
    0
)`;

const revenueValue = (alias: string) => `CASE
    WHEN NULLIF(regexp_replace(COALESCE(
        ${alias}->>'total_amount_pkr', ${alias}->>'Total Amount PKR',
        ${alias}->>'total_amount', ${alias}->>'Total Amount',
        ${alias}->>'amount', ${alias}->>'Amount',
        ${alias}->>'revenue', ${alias}->>'Revenue',
        ${alias}->>'sales', ${alias}->>'Sales'
    ), '[^0-9.-]', '', 'g'), '') IS NOT NULL
        THEN ${directAmountValue(alias)}
    WHEN ${priceValue(alias)} IS NOT NULL
        THEN ${priceValue(alias)} * ${quantityValue(alias)}
    ELSE 0
END`;

const orderIdValue = (alias: string) => `COALESCE(
    ${alias}->>'order_id', ${alias}->>'Order ID',
    ${alias}->>'order', ${alias}->>'Order'
)`;

const productValue = (alias: string) => `COALESCE(
    ${alias}->>'product_name', ${alias}->>'Product Name',
    ${alias}->>'product', ${alias}->>'Product'
)`;

const categoryValue = (alias: string) => `COALESCE(
    ${alias}->>'category', ${alias}->>'Category',
    ${alias}->>'product_category', ${alias}->>'Product Category',
    'Uncategorized'
)`;

const dateValue = (alias: string) => `COALESCE(
    ${alias}->>'date', ${alias}->>'Date',
    ${alias}->>'order_date', ${alias}->>'Order Date'
)`;

const customerValue = (alias: string) => `COALESCE(
    ${alias}->>'customer', ${alias}->>'Customer',
    ${alias}->>'customer_name', ${alias}->>'Customer Name'
)`;

// 1. Dashboard Stats
export const getDashboardStats = async (req: AuthRequest, res: Response) => {
    try {
        const business_id = req.user?.business_id;
        const result = await pool.query(`
            SELECT
                COUNT(DISTINCT ${orderIdValue("ufr.row_data")}) AS total_orders,
                COALESCE(SUM(${revenueValue("ufr.row_data")}), 0) AS total_revenue,
                COALESCE(
                    SUM(${revenueValue("ufr.row_data")})
                    / NULLIF(COUNT(DISTINCT ${orderIdValue("ufr.row_data")}), 0),
                    0
                ) AS average_order_value
            FROM uploaded_file_rows ufr
            JOIN uploaded_files uf ON uf.file_id = ufr.file_id
            WHERE uf.business_id = $1
        `, [business_id]);
        res.status(200).json(result.rows[0]);
    } catch (error) {
        console.error("Dashboard stats error:", error);
        res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
};

// 2. Revenue Chart
export const getChartRevenue = async (req: AuthRequest, res: Response) => {
    try {
        const business_id = req.user?.business_id;
        const result = await pool.query(`
            SELECT
                ${dateValue("row_data")} AS date,
                COALESCE(SUM(${revenueValue("row_data")}), 0) AS revenue_per_day
            FROM uploaded_file_rows
            JOIN uploaded_files USING(file_id)
            WHERE business_id = $1
            GROUP BY ${dateValue("row_data")}
            ORDER BY date
        `, [business_id]);
        res.status(200).json(result.rows);
    } catch (error) {
        console.error("Revenue chart error:", error);
        res.status(500).json({ message: "Failed to fetch revenue chart" });
    }
};

// 3. Sales By Product
export const getSalesByCategory = async (req: AuthRequest, res: Response) => {
    try {
        const business_id = req.user?.business_id;
        const result = await pool.query(`
            SELECT
                ${categoryValue("row_data")} AS product_name,
                COALESCE(SUM(${revenueValue("row_data")}), 0) AS total_sales,
                COALESCE(ROUND(
                    COALESCE(SUM(${revenueValue("row_data")}), 0) * 100
                    / NULLIF(SUM(SUM(${revenueValue("row_data")})) OVER (), 0),
                    2
                ), 0) AS sales_percentage
            FROM uploaded_file_rows
            JOIN uploaded_files USING(file_id)
            WHERE business_id = $1
            GROUP BY ${categoryValue("row_data")}
            ORDER BY total_sales DESC
            LIMIT 5
        `, [business_id]);
        res.status(200).json(result.rows);
    } catch (error) {
        console.error("Sales by category error:", error);
        res.status(500).json({ message: "Failed to fetch product sales" });
    }
};

// 4. Top Products
export const getTopProducts = async (req: AuthRequest, res: Response) => {
    try {
        const business_id = req.user?.business_id;
        const result = await pool.query(`
            SELECT
                ${productValue("row_data")} AS product_name,
                COALESCE(SUM(${quantityValue("row_data")}), 0) AS total_quantity,
                COALESCE(SUM(${revenueValue("row_data")}), 0) AS total_revenue
            FROM uploaded_file_rows
            JOIN uploaded_files USING(file_id)
            WHERE business_id = $1
            GROUP BY ${productValue("row_data")}
            ORDER BY total_quantity DESC
        `, [business_id]);
        res.status(200).json(result.rows);
    } catch (error) {
        console.error("Top products error:", error);
        res.status(500).json({ message: "Failed to fetch top products" });
    }
};

// 5. Recent Orders
export const getRecentOrders = async (req: AuthRequest, res: Response) => {
    try {
        const business_id = req.user?.business_id;
        const result = await pool.query(`
            SELECT
                ${orderIdValue("row_data")} AS id,
                ${customerValue("row_data")} AS name,
                ${dateValue("row_data")} AS order_date,
                ${revenueValue("row_data")} AS total_amount,
                uploaded_files.processing_status AS status
            FROM uploaded_file_rows
            JOIN uploaded_files USING(file_id)
            WHERE business_id = $1
            ORDER BY order_date DESC NULLS LAST
            LIMIT 10
        `, [business_id]);
        res.status(200).json(result.rows);
    } catch (error) {
        console.error("Recent orders error:", error);
        res.status(500).json({ message: "Failed to fetch recent orders" });
    }
};
