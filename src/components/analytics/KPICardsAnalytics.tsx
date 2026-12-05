"use client"

import React, { useEffect, useState } from 'react'
import KPICards from '../KPICards'
import { fetchAnalyticsKPIS } from '@/services/analyticsService'

type analyticsKpiType = {
  total_customers: number,
  new_customers: number,
  returning_rate: number,
  avg_clv: number
}

type KPICardsAnalyticsProps = {
  activeTimeLine: string
}

const KPICardsAnalytics = ({ activeTimeLine }: KPICardsAnalyticsProps) => {

  const [analyticsKpis, setAnalyticsKpis] = useState<analyticsKpiType | null>(null)

  useEffect(() => {
    const showAnalyticsKpis = async () => {
      const response = await fetchAnalyticsKPIS(activeTimeLine)
      console.log("activeTimeLine:", activeTimeLine)

      console.log("Analytics KPIs:", response)

      setAnalyticsKpis(response)
    }

    showAnalyticsKpis()
  }, [activeTimeLine])


  const kpis = [
    {
      title: "Total Customers",
      value: analyticsKpis
        ? analyticsKpis.total_customers.toLocaleString()
        : "Loading...",
      change: "—",
    },
    {
      title: "New Customers",
      value: analyticsKpis
        ? analyticsKpis.new_customers.toLocaleString()
        : "Loading...",
      change: "—",
    },
    {
      title: "Returning Rate",
      value: analyticsKpis
        ? `${analyticsKpis.returning_rate}%`
        : "Loading...",
      change: "—",
    },
    {
      title: "Avg. CLV",
      value: analyticsKpis
        ? `$${analyticsKpis.avg_clv.toLocaleString("en-US", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2
        })}`
        : "Loading...",
      change: "—",
    },
  ]

  return (
    <div>
      <KPICards kpis={kpis} />
    </div>
  )
}

export default KPICardsAnalytics