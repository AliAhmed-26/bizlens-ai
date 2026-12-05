"use client"

import React, { useEffect, useState } from 'react'
import KPICards from '../KPICards'
import { fetchDocumentsKPIs } from '@/services/documentService'

type documentsKpiType = {
    total_documents: number,
    processed_documents: number,
    total_records: number,
    failed_documents: number
}

type KPICardsDocumentsProps = {
    refreshTrigger: number
}

const KPICardsDocuments = ({ refreshTrigger }: KPICardsDocumentsProps) => {

    const [documentsKpis, setDocumentsKpis] = useState<documentsKpiType | null>(null)

    useEffect(() => {

        const showDocumentsKpis = async () => {

            try {
                const response = await fetchDocumentsKPIs()

                console.log("Documents KPIs:", response)

                setDocumentsKpis(response)

            } catch (error) {
                console.log("Documents KPIs Error:", error)
            }
        }

        showDocumentsKpis()

    }, [refreshTrigger])

    const kpis = [
        {
            title: "Total Documents",
            value: documentsKpis ? documentsKpis.total_documents.toLocaleString() : "Loading...",
            change: "",
        },
        {
            title: "Processed Documents",
            value: documentsKpis ? documentsKpis.processed_documents.toLocaleString() : "Loading...",
            change: "",
        },
        {
            title: "Total Records",
            value: documentsKpis ? documentsKpis.total_records.toLocaleString() : "Loading...",
            change: "",
        },
        {
            title: "Failed Documents",
            value: documentsKpis ? documentsKpis.failed_documents.toLocaleString() : "Loading...",
            change: "",
        },
    ]

    return (
        <div>
            <KPICards kpis={kpis} />
        </div>
    )
}

export default KPICardsDocuments