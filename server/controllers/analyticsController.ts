import { AuthRequest } from "../config/authMiddleware.js";
import pool from "../config/db.js";
import { Response, Request } from "express";

export const getAnalyticsCustomerKPIs = async (req: AuthRequest, res: Response) => {

    const range = req.query.range;

    const allowedRanges: Record<string, number> = {
        "7 Days": 7,
        "30 Days": 30,
        "3 Months": 90,
        "1 Year": 365,
    };

    if (typeof range !== "string" || !(range in allowedRanges)) {
        return res.status(400).json({
            message: "Invalid date range"
        });
    }

    const days = allowedRanges[range];
    const business_id = req.user?.business_id;

    if (!business_id) {
        return res.status(401).json({
            message: "Unauthorized"
        });
    }

    try {

        const totalCustomers = await pool.query(`
            SELECT COUNT(DISTINCT row_data->>'customer') AS total
            FROM uploaded_file_rows ufr
            JOIN uploaded_files uf USING(file_id)
            WHERE uf.business_id = $1
        `, [business_id]);


        const newCustomers = await pool.query(`
            SELECT COUNT(*) AS total
            FROM (
                SELECT row_data->>'customer'
                FROM uploaded_file_rows ufr
                JOIN uploaded_files uf USING(file_id)
                WHERE uf.business_id = $1
                GROUP BY row_data->>'customer'
                HAVING MIN((row_data->>'date')::DATE) >= CURRENT_DATE - ($2 * INTERVAL '1 day')
            ) AS customers
        `, [business_id, days]);


        const customerStats = await pool.query(`
            SELECT
                COUNT(*) FILTER (WHERE orders > 1) * 100.0 /
                NULLIF(COUNT(*), 0) AS returning_rate,

                SUM(revenue) / NULLIF(COUNT(*), 0) AS avg_clv

            FROM (
                SELECT
                    row_data->>'customer' AS customer,
                    COUNT(DISTINCT row_data->>'order_id') AS orders,
                    SUM(
                        (row_data->>'price')::NUMERIC *
                        (row_data->>'quantity')::NUMERIC
                    ) AS revenue

                FROM uploaded_file_rows ufr
                JOIN uploaded_files uf USING(file_id)
                WHERE uf.business_id = $1
                GROUP BY row_data->>'customer'
            ) AS customers
        `, [business_id]);


        res.status(200).json({
            total_customers: Number(totalCustomers.rows[0].total),
            new_customers: Number(newCustomers.rows[0].total),
            returning_rate: Number(customerStats.rows[0].returning_rate ?? 0),
            avg_clv: Number(customerStats.rows[0].avg_clv ?? 0)
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            message: "Failed to fetch customer analytics KPIs"
        });
    }
};

export const getAnalyticsOrdersGraph = async (req: AuthRequest, res: Response) => {

    const range = req.query.range

    const allowedRanges: Record<string, number> = {
        "7 Days": 7,
        "30 Days": 30,
        "3 Months": 90,
        "1 Year": 365,
    };

    if (typeof range !== "string" || !(range in allowedRanges)) {
        return res.status(400).json({
            message: "Invalid date range"
        })
    }

    const days: number = allowedRanges[range]

    try {
        const result = await pool.query(`
            SELECT
                DATE(row_data->>'date') AS date,

                SUM(
                    (row_data->>'price')::NUMERIC *
                    (row_data->>'quantity')::NUMERIC
                ) AS revenue_per_day,

                COUNT(DISTINCT row_data->>'order_id')::INTEGER AS order_per_day,

                SUM(
                    (row_data->>'price')::NUMERIC *
                    (row_data->>'quantity')::NUMERIC
                ) /
                NULLIF(
                    COUNT(DISTINCT row_data->>'order_id'),
                    0
                ) AS aov

            FROM uploaded_file_rows ufr
            JOIN uploaded_files uf USING(file_id)

            WHERE uf.business_id = $1
            AND DATE(row_data->>'date') >= CURRENT_DATE - ($2 * INTERVAL '1 day')

            GROUP BY DATE(row_data->>'date')
            ORDER BY DATE(row_data->>'date') ASC
        `, [req.user?.business_id, days])

        res.status(200).json(result.rows)

    } catch (error) {

        console.log(error)

        res.status(500).json({
            message: "Failed to fetch analytics orders, aov",
        })
    }
}
export const getAnalyticsRevenueByCategory = async (req: AuthRequest, res: Response) => {

    const business_id = req.user?.business_id;

    if (!business_id) {
        return res.status(401).json({
            message: "Unauthorized"
        });
    }

    try {
        const result = await pool.query(`
            SELECT
                ROW_NUMBER() OVER (ORDER BY SUM(
                    (ufr.row_data->>'price')::NUMERIC *
                    (ufr.row_data->>'quantity')::NUMERIC
                ) DESC) AS id,

                ufr.row_data->>'product' AS name,

                SUM(
                    (ufr.row_data->>'price')::NUMERIC *
                    (ufr.row_data->>'quantity')::NUMERIC
                ) AS revenue_by_category

            FROM uploaded_file_rows ufr
            JOIN uploaded_files uf USING(file_id)

            WHERE uf.business_id = $1

            GROUP BY ufr.row_data->>'product'

            ORDER BY revenue_by_category DESC

            LIMIT 4;
        `, [business_id]);

        const analyticsData = result.rows.map((item) => ({
            ...item,
            id: Number(item.id),
            revenue_by_category: Number(item.revenue_by_category)
        }));

        res.status(200).json(analyticsData);

    } catch (error) {

        console.log(error);

        res.status(500).json({
            message: "Failed to fetch analytics revenue by category, aov",
        });
    }
}



export const getAnalyticsTopMarketsRevenue = async (req: AuthRequest, res: Response) => {

    const business_id = req.user?.business_id;

    if (!business_id) {
        return res.status(401).json({
            message: "Unauthorized"
        });
    }

    try {
        const result = await pool.query(`
            SELECT
                ufr.row_data->>'customer' AS country_name,

                ROUND(
                    SUM(
                        (ufr.row_data->>'price')::NUMERIC *
                        (ufr.row_data->>'quantity')::NUMERIC
                    ) * 100.0
                    /
                    NULLIF(SUM(SUM(
                        (ufr.row_data->>'price')::NUMERIC *
                        (ufr.row_data->>'quantity')::NUMERIC
                    )) OVER (), 0)
                ) AS revenue_percentage

            FROM uploaded_file_rows ufr
            JOIN uploaded_files uf USING(file_id)

            WHERE uf.business_id = $1

            GROUP BY ufr.row_data->>'customer'

            ORDER BY revenue_percentage DESC

            LIMIT 5;
        `, [business_id]);

        const analyticsData = result.rows.map((item) => ({
            ...item,
            revenue_percentage: Number(item.revenue_percentage)
        }));

        res.status(200).json(analyticsData);

    } catch (error) {

        console.log(error);

        res.status(500).json({
            message: "Failed to fetch analytics top markets, aov",
        });
    }
}