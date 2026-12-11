import { Response } from "express";
import pool from "../config/db.js";
import path from "path";
import fs from "fs";
import { parseFile } from "../utils/fileParser.js";
import { AuthRequest } from "../config/authMiddleware.js";

export const getDocumentUpload = async (req: AuthRequest, res: Response) => {
    const business_id = req.user?.business_id;

    if (!business_id) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
    }

    const client = await pool.connect();
    let transactionStarted = false;
    let databaseCommitted = false;

    try {
        await client.query("BEGIN");
        transactionStarted = true;

        const records = await parseFile(req.file.path);
        const fileType = path.extname(req.file.originalname).slice(1).toLowerCase();

        const result = await client.query(
            `
                INSERT INTO uploaded_files
                    (business_id, file_name, stored_name, file_path, file_type, file_size, row_count)
                VALUES ($1, $2, $3, $4, $5, $6, $7)
                RETURNING file_id, business_id, processing_status
            `,
            [
                business_id,
                req.file.originalname,
                req.file.filename,
                req.file.path,
                fileType,
                req.file.size,
                records.length
            ]
        );

        const uploadedFile = result.rows[0];

        for (let i = 0; i < records.length; i++) {
            await client.query(
                `
                    INSERT INTO uploaded_file_rows (file_id, row_number, row_data)
                    VALUES ($1, $2, $3)
                `,
                [uploadedFile.file_id, i + 1, records[i]]
            );
        }

        await client.query("COMMIT");
        transactionStarted = false;
        databaseCommitted = true;

        const rows = records.map((record, index) => ({
            row_number: index + 1,
            row_data: record
        }));

        await client.query(
            "UPDATE uploaded_files SET processing_status = 'Processing' WHERE file_id = $1 AND business_id = $2",
            [uploadedFile.file_id, business_id]
        );

        const flaskResponse = await fetch(`${process.env.FLASK_URL}/ingest`, {
            method: "POST",
            headers: {
                "content-type": "application/json"
            },
            body: JSON.stringify({
                rows,
                business_id: uploadedFile.business_id,
                file_id: uploadedFile.file_id
            })
        });

        if (!flaskResponse.ok) {
            const errorText = await flaskResponse.text();
            console.error("Flask Ingestion Status:", flaskResponse.status);
            console.error("Flask Ingestion Response:", errorText);

            await client.query(
                "UPDATE uploaded_files SET processing_status = 'Failed' WHERE file_id = $1 AND business_id = $2",
                [uploadedFile.file_id, business_id]
            );

            return res.status(502).json({
                message: "File was saved, but vector ingestion failed. Use Retry to process it again."
            });
        }

        await client.query(
            "UPDATE uploaded_files SET processing_status = 'Processed' WHERE file_id = $1 AND business_id = $2",
            [uploadedFile.file_id, business_id]
        );

        return res.status(200).json({
            message: "File uploaded successfully",
            file: {
                id: uploadedFile.file_id,
                originalName: req.file.originalname,
                size: req.file.size,
                storedName: req.file.filename,
                mimeType: req.file.mimetype
            }
        });
    } catch (error) {
        if (transactionStarted) {
            await client.query("ROLLBACK").catch((rollbackError) => {
                console.error("Upload rollback error:", rollbackError);
            });
        }

        if (!databaseCommitted && req.file) {
            fs.unlink(req.file.path, (unlinkError) => {
                if (unlinkError && (unlinkError as NodeJS.ErrnoException).code !== "ENOENT") {
                    console.error("Upload cleanup failed:", unlinkError);
                }
            });
        }

        console.error("Upload error:", error);
        return res.status(500).json({
            message: error instanceof Error ? error.message : "File upload failed"
        });
    } finally {
        client.release();
    }
};
