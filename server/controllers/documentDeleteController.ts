import pool from "../config/db.js";
import { Request, Response } from "express";

import fs from "fs/promises";
import { AuthRequest } from "../config/authMiddleware.js";

export const getDocumentDelete = async (req: AuthRequest, res: Response) => {

    const { fileID } = req.params;
    console.log("fileID: ", fileID)
    const business_id = req.user?.business_id;

    if (!business_id) {
        return res.status(401).json({
            message: "Unauthorized"
        });
    }

    const client = await pool.connect();

    try {
        const fileResult = await client.query(`
            SELECT file_path
            FROM uploaded_files
            WHERE file_id = $1 AND business_id = $2
        `, [fileID, business_id]);

        if (fileResult.rows.length === 0) {
            return res.status(404).json({
                message: "File not found"
            });
        }

        const file_path = fileResult.rows[0].file_path;
        console.log("File id: ", fileID)
        const response = await fetch(
            `${process.env.FLASK_URL}/delete-file/${fileID}`,
            {
                method: "DELETE"
            }
        );

        if (!response.ok) {
            throw new Error("Failed to delete vector store");
        }
        await client.query("BEGIN");

        await client.query(`
            DELETE FROM uploaded_file_rows
            WHERE file_id = $1
        `, [fileID]);

        await client.query(`
            DELETE FROM uploaded_files
            WHERE file_id = $1 AND business_id = $2
        `, [fileID, business_id]);

        await client.query("COMMIT")
        await fs.unlink(file_path).catch((error) => {
            console.log("Original file deletion error:", error);
        });

        return res.status(200).json({
            message: "File and vector store deleted successfully",
            isDeleted: true
        });

    } catch (error) {

        await client.query("ROLLBACK");

        console.log("Delete Document Error:", error);

        return res.status(500).json({
            message: "Failed to delete document"
        });

    } finally {
        client.release();
    }
};