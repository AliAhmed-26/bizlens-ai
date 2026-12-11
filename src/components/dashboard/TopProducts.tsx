"use client"

import { fetchTopProducts } from "@/services/dashboardService"
import { useEffect, useState } from "react"

type topProductType = {
    product_name: string
    total_quantity: number
    total_revenue: number
}

const TopProducts = () => {
    const [dashboardTopProducts, setDashboardTopProducts] = useState<topProductType[]>([])
    const [showAll, setShowAll] = useState(false)

    useEffect(() => {
        const showTopProducts = async () => {
            const response = await fetchTopProducts()
            setDashboardTopProducts(response)
        }

        showTopProducts()
    }, [])

    const visibleProducts = showAll
        ? dashboardTopProducts
        : dashboardTopProducts.slice(0, 5)

    return (
        <section className="rounded-xl border border-[#e5e7eb] bg-white p-5 shadow-sm">

            {/* Header */}
            <div className="mb-4 flex items-center justify-between">
                <div>
                    <h2 className="text-[16px] font-semibold text-[#111827]">
                        Top Products
                    </h2>
                    <p className="mt-1 text-[13px] text-[#8a8ba3]">
                        Best performing products by sales
                    </p>
                </div>
            </div>

            {/* Products */}
            <div>
                {visibleProducts.map((product, index) => (
                    <div
                        key={product.product_name}
                        className="flex items-center gap-3 border-t border-[#f0f1f5] py-3 first:border-t-0"
                    >
                        {/* Rank */}
                        <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[12px] font-semibold ${
                            index === 0
                                ? "bg-indigo-50 text-indigo-600"
                                : "bg-gray-50 text-gray-500"
                        }`}>
                            {String(index + 1).padStart(2, "0")}
                        </span>

                        {/* Product info */}
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-[14px] font-semibold text-[#1f2937]">
                                {product.product_name}
                            </p>

                            <p className="mt-1 text-[12px] text-[#8a8ba3]">
                                {Number(product.total_quantity ?? 0).toLocaleString("en-US")} units sold
                            </p>
                        </div>

                        {/* Revenue */}
                        <div className="shrink-0 text-right">
                            <p className="text-[14px] font-semibold text-[#111827]">
                                Rs. ${Number(product.total_revenue ?? 0).toLocaleString("en-US", {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2
                                })}
                            </p>
                            <p className="mt-1 text-[11px] text-[#9ca3af]">
                                Revenue
                            </p>
                        </div>
                    </div>
                ))}

                {dashboardTopProducts.length === 0 && (
                    <p className="py-8 text-center text-[13px] text-[#9ca3af]">
                        No product data available.
                    </p>
                )}
            </div>

            {/* Show more */}
            {dashboardTopProducts.length > 5 && (
                <div className="mt-2 border-t border-[#f0f1f5] pt-3 text-center">
                    <button
                        onClick={() => setShowAll(!showAll)}
                        className="rounded-lg px-4 py-2 text-[13px] font-medium text-indigo-600 transition-colors hover:bg-indigo-50"
                    >
                        {showAll ? "Show less ↑" : "Show more ↓"}
                    </button>
                </div>
            )}
        </section>
    )
}

export default TopProducts
