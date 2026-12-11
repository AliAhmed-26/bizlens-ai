"use client"

import { fetchAnalyticsTopMarketsRevenue } from "@/services/analyticsService";
import { useEffect, useState } from "react";

type TopMarketCategoryType = { country_name: string; revenue_percentage: number; }

export default function AnalyticsTopMarkets() {
    const [topMarketState, setTopMarketState] = useState<TopMarketCategoryType[]>([])

    useEffect(() => {
        let active = true;
        const load = async () => {
            try {
                const response = await fetchAnalyticsTopMarketsRevenue()
                if (active && Array.isArray(response)) setTopMarketState(response)
            } catch (error) {
                console.error("Analytics market fetch failed:", error)
            }
        }
        load()
        return () => { active = false }
    }, [])

    return (
        <div className="rounded-xl border border-[#e5e7eb] bg-white p-5">
            <div className="mb-6">
                <h3 className="text-[16px] font-semibold text-gray-900">Top Cities by Revenue</h3>
                <p className="mt-1 text-[13px] text-gray-500">Revenue contribution by city</p>
            </div>
            <div className="space-y-5">
                {topMarketState.map((market, index) => (
                    <div key={market.country_name}>
                        <div className="mb-2 flex items-center justify-between gap-3">
                            <span className="truncate text-[13px] font-medium text-gray-700">{market.country_name}</span>
                            <span className="shrink-0 text-[13px] font-semibold text-gray-900">{market.revenue_percentage}%</span>
                        </div>
                        <div className="h-[7px] w-full overflow-hidden rounded-full bg-gray-200">
                            <div className={`h-full rounded-full transition-all duration-500 ${index === 0 ? "bg-indigo-600" : "bg-indigo-400"}`}
                                style={{ width: `${Math.min(Math.max(market.revenue_percentage, 0), 100)}%` }} />
                        </div>
                    </div>
                ))}
                {topMarketState.length === 0 && <p className="py-6 text-center text-[13px] text-gray-500">No city data available.</p>}
            </div>
        </div>
    )
}
