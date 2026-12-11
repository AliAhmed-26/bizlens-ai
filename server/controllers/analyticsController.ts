import { AuthRequest } from "../config/authMiddleware.js";
import pool from "../config/db.js";
import { Response } from "express";

const allowedRanges: Record<string, number> = {
    "7 Days": 7,
    "30 Days": 30,
    "3 Months": 90,
    "1 Year": 365,
};

// Supports both newly normalized uploads and files uploaded before header normalization.
const customerExpr = "COALESCE(NULLIF(row_data->>'customer_name', ''), NULLIF(row_data->>'customer', ''), NULLIF(row_data->>'client', ''), NULLIF(row_data->>'buyer', ''))";
const dateExpr = "COALESCE(NULLIF(row_data->>'order_date', ''), NULLIF(row_data->>'date', ''), NULLIF(row_data->>'purchase_date', ''), NULLIF(row_data->>'transaction_date', ''))";
const priceExpr = "COALESCE(NULLIF(row_data->>'unit_price', '')::NUMERIC, NULLIF(row_data->>'unit_price_pkr', '')::NUMERIC, NULLIF(row_data->>'price', '')::NUMERIC, NULLIF(row_data->>'selling_price', '')::NUMERIC, 0)";
const quantityExpr = "COALESCE(NULLIF(row_data->>'quantity', '')::NUMERIC, NULLIF(row_data->>'qty', '')::NUMERIC, NULLIF(row_data->>'units', '')::NUMERIC, 0)";
const amountExpr = "COALESCE(NULLIF(row_data->>'total_amount', '')::NUMERIC, NULLIF(row_data->>'total_amount_pkr', '')::NUMERIC, NULLIF(row_data->>'amount', '')::NUMERIC, NULLIF(row_data->>'revenue', '')::NUMERIC, NULLIF(row_data->>'sales', '')::NUMERIC, (" + priceExpr + " * " + quantityExpr + "))";
const orderExpr = "COALESCE(NULLIF(row_data->>'order_id', ''), NULLIF(row_data->>'order', ''), row_number::TEXT)";
const cityExpr = "COALESCE(NULLIF(row_data->>'city', ''), NULLIF(row_data->>'market', ''), NULLIF(row_data->>'location', ''), 'Unknown')";
const categoryExpr = "COALESCE(NULLIF(row_data->>'category', ''), NULLIF(row_data->>'product_category', ''), 'Uncategorized')";

function getBusinessId(req: AuthRequest, res: Response): number | null {
    const businessId = req.user?.business_id;
    if (!businessId) {
        res.status(401).json({ message: "Unauthorized" });
        return null;
    }
    return businessId;
}

export const getAnalyticsCustomerKPIs = async (req: AuthRequest, res: Response) => {
    const range = req.query.range;
    if (typeof range !== "string" || !(range in allowedRanges)) {
        return res.status(400).json({ message: "Invalid date range" });
    }
    const businessId = getBusinessId(req, res);
    if (!businessId) return;

    try {
        const result = await pool.query(`
            WITH customer_summary AS (
                SELECT
                    ${customerExpr} AS customer,
                    COUNT(DISTINCT ${orderExpr}) AS orders,
                    SUM(${amountExpr}) AS revenue,
                    MIN(NULLIF(${dateExpr}, '')::DATE) AS first_order
                FROM uploaded_file_rows ufr
                JOIN uploaded_files uf USING (file_id)
                WHERE uf.business_id = $1
                    AND ${customerExpr} IS NOT NULL
                GROUP BY ${customerExpr}
            )
            SELECT
                (SELECT COUNT(*) FROM customer_summary) AS total_customers,
                COUNT(*) FILTER (WHERE first_order >= CURRENT_DATE - ($2 * INTERVAL '1 day')) AS new_customers,
                COALESCE(COUNT(*) FILTER (WHERE orders > 1) * 100.0 / NULLIF(COUNT(*), 0), 0) AS returning_rate,
                COALESCE(SUM(revenue) / NULLIF(COUNT(*), 0), 0) AS avg_clv
            FROM customer_summary
        `, [businessId, allowedRanges[range]]);
        const row = result.rows[0];
        return res.status(200).json({
            total_customers: Number(row.total_customers ?? 0),
            new_customers: Number(row.new_customers ?? 0),
            returning_rate: Number(row.returning_rate ?? 0),
            avg_clv: Number(row.avg_clv ?? 0),
        });
    } catch (error) {
        console.error("Analytics customer KPIs error:", error);
        return res.status(500).json({ message: "Failed to fetch customer analytics KPIs" });
    }
};

export const getAnalyticsOrdersGraph = async (req: AuthRequest, res: Response) => {
    const range = req.query.range;
    if (typeof range !== "string" || !(range in allowedRanges)) {
        return res.status(400).json({ message: "Invalid date range" });
    }
    const businessId = getBusinessId(req, res);
    if (!businessId) return;

    try {
        const result = await pool.query(`
            SELECT
                (${dateExpr})::DATE AS date,
                SUM(${amountExpr}) AS revenue_per_day,
                COUNT(DISTINCT ${orderExpr})::INTEGER AS order_per_day,
                COALESCE(SUM(${amountExpr}) / NULLIF(COUNT(DISTINCT ${orderExpr}), 0), 0) AS aov
            FROM uploaded_file_rows ufr
            JOIN uploaded_files uf USING (file_id)
            WHERE uf.business_id = $1
                AND NULLIF(${dateExpr}, '') IS NOT NULL
                AND (${dateExpr})::DATE >= CURRENT_DATE - ($2 * INTERVAL '1 day')
            GROUP BY (${dateExpr})::DATE
            ORDER BY date ASC
        `, [businessId, allowedRanges[range]]);
        return res.status(200).json(result.rows.map((row) => ({
            ...row,
            revenue_per_day: Number(row.revenue_per_day ?? 0),
            order_per_day: Number(row.order_per_day ?? 0),
            aov: Number(row.aov ?? 0),
        })));
    } catch (error) {
        console.error("Analytics orders graph error:", error);
        return res.status(500).json({ message: "Failed to fetch analytics orders and AOV" });
    }
};

export const getAnalyticsRevenueByCategory = async (req: AuthRequest, res: Response) => {
    const businessId = getBusinessId(req, res);
    if (!businessId) return;

    try {
        const result = await pool.query(`
            SELECT
                ROW_NUMBER() OVER (ORDER BY SUM(${amountExpr}) DESC)::INTEGER AS id,
                ${categoryExpr} AS name,
                SUM(${amountExpr}) AS revenue_by_category
            FROM uploaded_file_rows ufr
            JOIN uploaded_files uf USING (file_id)
            WHERE uf.business_id = $1
            GROUP BY ${categoryExpr}
            ORDER BY revenue_by_category DESC
            LIMIT 4
        `, [businessId]);
        return res.status(200).json(result.rows.map((row) => ({
            ...row,
            id: Number(row.id),
            revenue_by_category: Number(row.revenue_by_category ?? 0),
        })));
    } catch (error) {
        console.error("Analytics revenue by category error:", error);
        return res.status(500).json({ message: "Failed to fetch analytics revenue by category" });
    }
};

export const getAnalyticsTopMarketsRevenue = async (req: AuthRequest, res: Response) => {
    const businessId = getBusinessId(req, res);
    if (!businessId) return;

    try {
        const result = await pool.query(`
            SELECT
                ${cityExpr} AS country_name,
                ROUND(SUM(${amountExpr}) * 100.0 / NULLIF(SUM(SUM(${amountExpr})) OVER (), 0)) AS revenue_percentage
            FROM uploaded_file_rows ufr
            JOIN uploaded_files uf USING (file_id)
            WHERE uf.business_id = $1
            GROUP BY ${cityExpr}
            ORDER BY revenue_percentage DESC
            LIMIT 5
        `, [businessId]);
        return res.status(200).json(result.rows.map((row) => ({
            ...row,
            revenue_percentage: Number(row.revenue_percentage ?? 0),
        })));
    } catch (error) {
        console.error("Analytics top markets revenue error:", error);
        return res.status(500).json({ message: "Failed to fetch analytics top markets" });
    }
};
