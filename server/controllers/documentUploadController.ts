import { Response, Request } from "express";
import pool from "../config/db.js";
import path from "path";
import fs from "fs"
import { parseFile } from "../utils/fileParser.js";
import { AuthRequest } from "../config/authMiddleware.js";

export const getDocumentUpload = async (req: AuthRequest, res: Response) => {
    const business_id = req.user?.business_id
    const client = await pool.connect()
    try {
        await client.query("BEGIN")

        if (!req.file) {
            return res.status(400).json({
                message: "No file uploaded"
            })
        }
        // read data and parse it in javascript
        const records = await parseFile(req.file.path)

        const fileType = path.extname(req.file.originalname).slice(1).toLowerCase();

        try {

            const result = await client.query(`
                INSERT INTO uploaded_files (business_id, file_name, stored_name, file_path, file_type,file_size, row_count)
                VALUES ($1, $2, $3,$4,$5,$6,$7)
                RETURNING file_id, business_id, processing_status
                `, [business_id, req.file.originalname, req.file.filename, req.file.path, fileType, req.file.size, records.length])

            const row = result.rows[0]



            for (let i = 0; i < records.length; i++) {
                await client.query(`
                    INSERT INTO uploaded_file_rows(
                    file_id, row_number, row_data)
                    VALUES($1,$2,$3)
                    `, [row.file_id, i + 1, records[i]])


            }
            await client.query("COMMIT")

            try {
                const row_python = records.map((record, index) => ({
                    row_number: index + 1,
                    row_data: record
                }))
                console.log("APi hitted succesfully")
                const request = await fetch("http://127.0.0.1:8000/ingest", {
                    method: "POST",
                    headers: {
                        "content-type": "application/json"
                    },
                    body: JSON.stringify({
                        rows: row_python,
                        business_id: row.business_id
                    })
                })
                if (!request.ok) {
                    throw new Error("Chroma db failed");
                }

                const response = await request.json()


            } catch (error) {
                return res.status(500).json({
                    message: error instanceof Error
                        ? error.message
                        : "chroma db failedd!"
                })
            }

            return res.status(200).json({
                message: "File uploaded successfully",
                file: {
                    id: row.file_id,
                    originalName: req.file.originalname,
                    size: req.file.size,
                    storedName: req.file.filename,
                    mimeType: req.file.mimetype,
                }
            })
        } catch (dbError) {
            await client.query("ROLLBACK")

            throw dbError
        } finally {
            client.release()
        }



    } catch (error) {
        if (req.file) {

            fs.unlink(req.file.path, (err) => {
                if (err) console.error("Cleanup failed:", err)
            })
        }
        console.error("Upload error:", error)
        return res.status(500).json({
            message: "File upload failed"
        })
    }
}
