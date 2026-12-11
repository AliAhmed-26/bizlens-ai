import { Response, Request } from "express";
import pool from "../config/db.js";
import { AuthRequest } from "../config/authMiddleware.js";


export const getDocumentsKPIs = async (req: AuthRequest, res: Response) => {

    const business_id = req.user?.business_id;

    if (!business_id) {
        return res.status(401).json({
            message: "Unauthorized"
        });
    }

    try {

        const result = await pool.query(`
            SELECT
                COUNT(*) AS total_documents,

                COUNT(*) FILTER (
                    WHERE LOWER(TRIM(COALESCE(processing_status, '')))
                    IN ('processed', 'completed', 'complete', 'success', 'successful', 'done')
                ) AS processed_documents,

                COALESCE(SUM(row_count), 0) AS total_records,

                COUNT(*) FILTER (
                    WHERE LOWER(TRIM(COALESCE(processing_status, ''))) = 'failed'
                ) AS failed_documents

            FROM uploaded_files
            WHERE business_id = $1
        `, [business_id]);
        const data = result.rows[0];

        res.status(200).json({
            total_documents: Number(data.total_documents),
            processed_documents: Number(data.processed_documents),
            total_records: Number(data.total_records),
            failed_documents: Number(data.failed_documents)
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            message: "Failed to fetch documents KPIs"
        });
    }
};

export const getDocumentMetaData = async (req: Request, res: Response) => {
    try {
        const metaData = await pool.query(`
            SELECT 
                file_id,
                file_name,
                file_type,
                file_size,
                processing_status,
                uploaded_at
            FROM uploaded_files
            ORDER BY uploaded_at DESC
            `)
        return res.status(200).json({
            metaData: metaData.rows,
            message: "Meta Data recieved"
        })
    } catch (error) {
        console.log("Get meta data error: ", error)
        return res.status(500).json({
            message: "File meta data failed:"
        })
    }
}

export const getDocumentActualData = async (req: Request, res: Response) => {
    try {
        const actualData = await pool.query(`
            SELECT 
                file_id,
                row_number,
                row_data
            FROM uploaded_file_rows
            WHERE file_id = $1
            ORDER BY row_number ASC
            `, [req.params.fileID])
        return res.status(200).json({
            actualData: actualData.rows,
            message: "Actual Data recieved"
        })
    } catch (error) {
        console.log("Get actual data error: ", error)
        return res.status(500).json({
            message: "File actual data failed:"
        })
    }
}