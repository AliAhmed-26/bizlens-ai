import express from "express"
import { getDocumentUpload } from "../controllers/documentUploadController.js"
import { retryDocumentIngestion } from "../controllers/documentRetryController.js"
import upload from "../config/multerMiddleware.js"
import { getDocumentActualData, getDocumentMetaData, getDocumentsKPIs } from "../controllers/documentGetController.js"
import { getDocumentDelete } from "../controllers/documentDeleteController.js"
import { authenticate } from "../config/authMiddleware.js"


const router = express.Router()

router.post("/upload", authenticate, upload.single("file"), getDocumentUpload)
router.post("/:fileID/retry", authenticate, retryDocumentIngestion)
router.get("/documents-kpis",authenticate, getDocumentsKPIs);
router.get("/get_metadata", authenticate, getDocumentMetaData)
router.get("/:fileID/data", authenticate, getDocumentActualData)
router.delete("/delete/:fileID", authenticate, getDocumentDelete)

export default router