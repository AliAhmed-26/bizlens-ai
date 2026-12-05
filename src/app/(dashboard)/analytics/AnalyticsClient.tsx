"use client"
import AnalyticsHeader from '@/components/analytics/AnalyticsHeader'
import AnalyticsRevenueByCategory from '@/components/analytics/AnalyticsRevenueByCategory'
import AnalyticsTopMarkets from '@/components/analytics/AnalyticsTopMarkets'
import KPICardsAnalytics from '@/components/analytics/KPICardsAnalytics'
import PerformanceTrend from '@/components/analytics/PerformanceTrend'
import React from 'react'
import { useState } from 'react'


const AnalyticsClient = () => {
    const [activeTimeLine, setActiveTimeLine] = useState("7 Days")
    return (
        <main className="flex flex-col gap-6">
            <AnalyticsHeader
                title="Analytics"
                desc="Deep-dive into your revenue, orders, and product performance"
                arguments={['7 Days', '30 Days', '3 Months', '1 Year']}
                activeMetricAnalytics={activeTimeLine}
                onMetricChange={setActiveTimeLine}
            />
            <KPICardsAnalytics activeTimeLine={activeTimeLine}/>
            <PerformanceTrend activeTimeLine={activeTimeLine} />
            <div className='grid grid-cols-2 gap-4'>
                <AnalyticsRevenueByCategory />
                <AnalyticsTopMarkets />
            </div>
        </main>
    )
}

export default AnalyticsClient