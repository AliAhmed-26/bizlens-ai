import pool from "../config/db.js";
export const getProducts = async (req, res) => {
    try {
        const result = await pool.query("SELECT * FROM products");
        res.status(200).json(result.rows);
    }
    catch (error) {
        console.log(error);
        res.status(500).json({
            message: "Failed to fetch products",
        });
    }
};
