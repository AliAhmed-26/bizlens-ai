"use client"

import { uploadDocument } from "@/services/documentService"
import { CloudUpload, LoaderCircle } from "lucide-react"
import React, { useRef, useState } from "react"

type documentUploadProp = {
    onUploadSuccess: () => void
}

const DocumentsUpload = ({ onUploadSuccess }: documentUploadProp) => {
    const fileInputRef = useRef<HTMLInputElement>(null)
    const [isUploading, setIsUploading] = useState(false)
    const [uploadError, setUploadError] = useState("")

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file || isUploading) return

        const formData = new FormData()
        formData.append("file", file)

        setIsUploading(true)
        setUploadError("")

        try {
            await uploadDocument(formData)
            await onUploadSuccess()
        } catch (error) {
            setUploadError(error instanceof Error ? error.message : "File upload failed")
            // The server may have saved the file before vector processing failed.
            await onUploadSuccess()
        } finally {
            setIsUploading(false)
            if (fileInputRef.current) {
                fileInputRef.current.value = ""
            }
        }
    }

    return (
        <div>
            <button
                type="button"
                disabled={isUploading}
                className="w-full rounded-xl border-2 border-dashed border-gray-200 bg-white px-6 py-12 text-center transition hover:border-indigo-300 disabled:cursor-wait disabled:opacity-70"
                onClick={() => fileInputRef.current?.click()}
            >
                <input
                    type="file"
                    accept=".csv,.xlsx,.xls"
                    hidden
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    disabled={isUploading}
                />

                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    {isUploading
                        ? <LoaderCircle size={26} className="animate-spin" />
                        : <CloudUpload size={26} />}
                </div>

                <h3 className="text-sm font-semibold text-gray-800">
                    {isUploading ? "Uploading..." : <>Drag and drop files here, or{" "}
                        <span className="cursor-pointer text-indigo-600">browse</span>
                    </>}
                </h3>

                <p className="mt-2 text-xs text-gray-400">
                    Supports CSV, XLSX and XLS files
                </p>
                <p className="mt-1 text-xs text-gray-400">
                    Maximum 10 MB per file
                </p>
            </button>

            {uploadError && (
                <p role="alert" className="mt-2 text-sm text-red-600">
                    {uploadError}
                </p>
            )}
        </div>
    )
}

export default DocumentsUpload
