import { AuthRequest } from "../config/authMiddleware.js";
import pool from "../config/db.js";
import { Response } from "express";



// 1. Dashboard Stats
export const getDashboardStats = async (req: AuthRequest, res: Response) => {
    try {
        const business_id = req.user?.business_id;

        const result = await pool.query(`
            SELECT
                COUNT(DISTINCT ufr.row_data->>'order_id') AS total_orders,

                SUM(
                    (ufr.row_data->>'price')::NUMERIC *
                    (ufr.row_data->>'quantity')::NUMERIC
                ) AS total_revenue,

                SUM(
                    (ufr.row_data->>'price')::NUMERIC *
                    (ufr.row_data->>'quantity')::NUMERIC
                ) /
                NULLIF(COUNT(DISTINCT ufr.row_data->>'order_id'), 0)
                AS average_order_value

            FROM uploaded_file_rows ufr
            JOIN uploaded_files uf
            ON uf.file_id = ufr.file_id
            WHERE uf.business_id = $1
        `, [business_id]);

        res.status(200).json(result.rows[0]);

    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
};


// 2. Revenue Chart
export const getChartRevenue = async (req: AuthRequest, res: Response) => {
    try {
        const business_id = req.user?.business_id;

        const result = await pool.query(`
            SELECT
                row_data->>'date' AS date,
                SUM(
                    (row_data->>'price')::NUMERIC *
                    (row_data->>'quantity')::NUMERIC
                ) AS revenue_per_day
            FROM uploaded_file_rows
            JOIN uploaded_files USING(file_id)
            WHERE business_id = $1
            GROUP BY row_data->>'date'
            ORDER BY date
        `, [business_id]);

        res.status(200).json(result.rows);

    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Failed to fetch revenue chart" });
    }
};

// 3. Sales By Product
export const getSalesByCategory = async (req: AuthRequest, res: Response) => {
    try {
        const business_id = req.user?.business_id;

        const result = await pool.query(`
            SELECT
                row_data->>'product' AS product_name,

                SUM(
                    (row_data->>'price')::NUMERIC *
                    (row_data->>'quantity')::NUMERIC
                ) AS total_sales,

                ROUND(
                    SUM(
                        (row_data->>'price')::NUMERIC *
                        (row_data->>'quantity')::NUMERIC
                    ) * 100
                    /
                    NULLIF(SUM(SUM(
                        (row_data->>'price')::NUMERIC *
                        (row_data->>'quantity')::NUMERIC
                    )) OVER (), 0),
                    2
                ) AS sales_percentage

            FROM uploaded_file_rows
            JOIN uploaded_files USING(file_id)
            WHERE business_id = $1
            GROUP BY row_data->>'product'
            ORDER BY total_sales DESC
            LIMIT 5;
        `, [business_id]);

        res.status(200).json(result.rows);

    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Failed to fetch product sales" });
    }
};


// 4. Top Products
export const getTopProducts = async (req: AuthRequest, res: Response) => {
    try {
        const business_id = req.user?.business_id;

        const result = await pool.query(`
            SELECT
                row_data->>'product' AS product_name,
                SUM((row_data->>'quantity')::NUMERIC) AS total_quantity,
                SUM(
                    (row_data->>'price')::NUMERIC *
                    (row_data->>'quantity')::NUMERIC
                ) AS total_revenue
            FROM uploaded_file_rows
            JOIN uploaded_files USING(file_id)
            WHERE business_id = $1
            GROUP BY row_data->>'product'
            ORDER BY total_quantity DESC
        `, [business_id]);

        console.log(result.rows)
        res.status(200).json(result.rows);

    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Failed to fetch top products" });
    }
};

// 5. Recent Orders
export const getRecentOrders = async (req: AuthRequest, res: Response) => {
    try {
        const business_id = req.user?.business_id;

        const result = await pool.query(`
            SELECT
                row_data->>'order_id' AS id,
                row_data->>'customer' AS name,
                row_data->>'date' AS order_date,
                (row_data->>'price')::NUMERIC *
                (row_data->>'quantity')::NUMERIC AS total_amount,
                uploaded_files.processing_status as status
            FROM uploaded_file_rows
            JOIN uploaded_files USING(file_id)
            WHERE business_id = $1
            ORDER BY order_date DESC
            LIMIT 10
        `, [business_id]);

        res.status(200).json(result.rows);

    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Failed to fetch recent orders" });
    }
};