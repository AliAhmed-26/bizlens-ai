import pool from "../config/db.js";
import { Response } from "express";
import fs from "fs/promises";
import { AuthRequest } from "../config/authMiddleware.js";

export const getDocumentDelete = async (req: AuthRequest, res: Response) => {
    const fileIDParam = req.params.fileID;
    const business_id = req.user?.business_id;

    if (!business_id) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    // Express route params can be typed as string | string[].
    if (typeof fileIDParam !== "string" || !fileIDParam) {
        return res.status(400).json({ message: "Invalid file ID" });
    }
    const fileID = fileIDParam;

    const client = await pool.connect();
    let transactionStarted = false;

    try {
        const fileResult = await client.query(
            `
                SELECT file_path
                FROM uploaded_files
                WHERE file_id = $1 AND business_id = $2
            `,
            [fileID, business_id]
        );

        if (fileResult.rows.length === 0) {
            return res.status(404).json({ message: "File not found" });
        }

        await client.query("BEGIN");
        transactionStarted = true;

        const flaskUrl = process.env.FLASK_URL;
        if (!flaskUrl) {
            throw new Error("FLASK_URL environment variable is not configured");
        }

        const flaskResponse = await fetch(
            `${flaskUrl}/delete-file/${encodeURIComponent(String(business_id))}/${encodeURIComponent(fileID)}`,
            { method: "DELETE" }
        );

        const flaskResponseText = await flaskResponse.text();

        if (!flaskResponse.ok) {
            console.error("Flask Delete Status:", flaskResponse.status);
            console.error("Flask Delete Response:", flaskResponseText);
            throw new Error(`Flask vector deletion failed with status ${flaskResponse.status}`);
        }

        await client.query(
            "DELETE FROM uploaded_file_rows WHERE file_id = $1",
            [fileID]
        );

        await client.query(
            "DELETE FROM uploaded_files WHERE file_id = $1 AND business_id = $2",
            [fileID, business_id]
        );

        await client.query("COMMIT");
        transactionStarted = false;

        const filePath = fileResult.rows[0].file_path;
        if (filePath) {
            await fs.unlink(filePath).catch((error: NodeJS.ErrnoException) => {
                if (error.code !== "ENOENT") {
                    console.error("Original file deletion error:", error);
                }
            });
        }

        return res.status(200).json({
            message: "File and its vectors deleted successfully",
            isDeleted: true
        });
    } catch (error) {
        if (transactionStarted) {
            await client.query("ROLLBACK").catch((rollbackError) => {
                console.error("Delete rollback error:", rollbackError);
            });
        }

        console.error("Delete Document Error:", error);

        return res.status(500).json({
            message: "Failed to delete document"
        });
    } finally {
        client.release();
    }
};
