import { Response } from "express";
import pool from "../config/db.js";
import { AuthRequest } from "../config/authMiddleware.js";

export const retryDocumentIngestion = async (req: AuthRequest, res: Response) => {
    const business_id = req.user?.business_id;
    const fileID = req.params.fileID;

    if (!business_id) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    if (typeof fileID !== "string" || !/^\d+$/.test(fileID)) {
        return res.status(400).json({ message: "Invalid file ID" });
    }

    try {
        const fileResult = await pool.query(
            `SELECT file_id, business_id FROM uploaded_files
             WHERE file_id = $1 AND business_id = $2`,
            [fileID, business_id]
        );

        if (fileResult.rows.length === 0) {
            return res.status(404).json({ message: "File not found" });
        }

        const rowsResult = await pool.query(
            `SELECT row_number, row_data
             FROM uploaded_file_rows
             WHERE file_id = $1
             ORDER BY row_number ASC`,
            [fileID]
        );

        if (rowsResult.rows.length === 0) {
            return res.status(400).json({ message: "This file has no rows to process" });
        }

        await pool.query(
            "UPDATE uploaded_files SET processing_status = 'Processing' WHERE file_id = $1 AND business_id = $2",
            [fileID, business_id]
        );

        const flaskUrl = process.env.FLASK_URL;
        if (!flaskUrl) throw new Error("FLASK_URL is not configured");

        const flaskResponse = await fetch(`${flaskUrl}/ingest`, {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
                rows: rowsResult.rows,
                business_id,
                file_id: fileID
            })
        });

        if (!flaskResponse.ok) {
            const details = await flaskResponse.text();
            console.error("Flask retry ingestion failed:", flaskResponse.status, details);
            await pool.query(
                "UPDATE uploaded_files SET processing_status = 'Failed' WHERE file_id = $1 AND business_id = $2",
                [fileID, business_id]
            );
            return res.status(502).json({ message: "Reprocessing failed. Check AI service logs." });
        }

        await pool.query(
            "UPDATE uploaded_files SET processing_status = 'Processed' WHERE file_id = $1 AND business_id = $2",
            [fileID, business_id]
        );

        return res.status(200).json({ message: "Document reprocessed successfully" });
    } catch (error) {
        console.error("Retry document ingestion error:", error);
        await pool.query(
            "UPDATE uploaded_files SET processing_status = 'Failed' WHERE file_id = $1 AND business_id = $2",
            [fileID, business_id]
        ).catch(console.error);
        return res.status(500).json({ message: "Failed to reprocess document" });
    }
};
