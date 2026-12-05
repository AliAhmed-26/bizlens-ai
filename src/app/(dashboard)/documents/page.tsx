"use client"

import DocumentsHeader from '@/components/documents/DocumentsHeader'
import DocumentsTable from '@/components/documents/DocumentsTable'
import DocumentsUpload from '@/components/documents/DocumentsUpload'
import KPICardsDocuments from '@/components/documents/KPICardsDocuments'
import { fetchMetaData } from '@/services/documentService'
import { documentMetaDataType } from '@/types/documentMetaDataType'
import { useEffect, useState } from 'react'

const Page = () => {

    const [documentMetaData, setDocumentMetaData] = useState<documentMetaDataType[]>([])
    const [refreshKpis, setRefreshKpis] = useState(0)

    const showDocumentMetaData = async () => {
        try {
            const res = await fetchMetaData()

            setDocumentMetaData(res.metaData)

            // KPI component ko refresh signal
            setRefreshKpis(prev => prev + 1)

        } catch (error) {
            console.log("Document Metadata Error:", error)
        }
    }

    useEffect(() => {
        showDocumentMetaData()
    }, [])

    return (
        <div className="flex flex-col gap-6">

            <DocumentsHeader />

            <KPICardsDocuments refreshTrigger={refreshKpis} />

            <DocumentsUpload
                onUploadSuccess={showDocumentMetaData}
            />

            <DocumentsTable
                documentMetaData={documentMetaData}
                onDeleteSuccess={showDocumentMetaData}
            />

        </div>
    )
}

export default Page