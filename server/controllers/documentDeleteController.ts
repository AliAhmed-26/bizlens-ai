import pool from "../config/db.js";
import { Response } from "express";
import fs from "fs/promises";
import { AuthRequest } from "../config/authMiddleware.js";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const getDocumentDelete = async (req: AuthRequest, res: Response) => {
    const fileIDParam = req.params.fileID;
    const business_id = req.user?.business_id;

    if (!business_id) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    if (typeof fileIDParam !== "string" || !fileIDParam) {
        return res.status(400).json({ message: "Invalid file ID" });
    }

    const fileID = fileIDParam;
    const client = await pool.connect();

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

        const configuredFlaskUrl = process.env.FLASK_URL;
        if (!configuredFlaskUrl) {
            throw new Error("FLASK_URL environment variable is not configured");
        }

        // Render free instances can take time to wake up. Retry transient gateway errors.
        let flaskUrl = configuredFlaskUrl;
        while (flaskUrl.endsWith("/")) {
            flaskUrl = flaskUrl.slice(0, -1);
        }
        const deleteUrl = `${flaskUrl}/delete-file/${encodeURIComponent(String(business_id))}/${encodeURIComponent(fileID)}`;
        let vectorsDeleted = false;
        let lastError: unknown;

        for (let attempt = 1; attempt <= 2; attempt++) {
            try {
                const flaskResponse = await fetch(deleteUrl, {
                    method: "DELETE",
                    signal: AbortSignal.timeout(45_000)
                });
                const responseText = await flaskResponse.text();

                if (flaskResponse.ok) {
                    vectorsDeleted = true;
                    break;
                }

                console.error("Flask Delete Status:", flaskResponse.status);
                console.error("Flask Delete Response:", responseText);
                lastError = new Error(`Flask vector deletion failed with status ${flaskResponse.status}: ${responseText.slice(0, 500)}`);

                if (![502, 503, 504].includes(flaskResponse.status) || attempt === 2) {
                    throw lastError;
                }
            } catch (error) {
                lastError = error;
                if (attempt === 2) {
                    throw error;
                }
                console.error(`Flask delete attempt ${attempt} failed; retrying:`, error);
            }

            await wait(1500);
        }

        if (!vectorsDeleted) {
            throw lastError instanceof Error ? lastError : new Error("Flask vector deletion failed");
        }

        // Do not keep a PostgreSQL transaction open while waiting for the AI service.
        await client.query("BEGIN");
        try {
            await client.query(
                "DELETE FROM uploaded_file_rows WHERE file_id = $1",
                [fileID]
            );

            await client.query(
                "DELETE FROM uploaded_files WHERE file_id = $1 AND business_id = $2",
                [fileID, business_id]
            );

            await client.query("COMMIT");
        } catch (databaseError) {
            await client.query("ROLLBACK").catch((rollbackError) => {
                console.error("Delete rollback error:", rollbackError);
            });
            throw databaseError;
        }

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
        console.error("Delete Document Error:", error);
        return res.status(500).json({
            message: error instanceof Error ? error.message : "Failed to delete document"
        });
    } finally {
        client.release();
    }
};
