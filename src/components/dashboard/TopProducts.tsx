"use client"

import { fetchTopProducts } from "@/services/dashboardService"
import { useEffect, useState } from "react"
import { AreaChart, Area, ResponsiveContainer } from "recharts"

type topProductType = {
    product_name: string,
    total_quantity: number,
    total_revenue: number
}

const TopProducts = () => {

    const [dashboardTopProducts, setDashboardTopProducts] = useState<topProductType[]>([])
    const [showAll, setShowAll] = useState(false)

    useEffect(() => {
        const showTopProducts = async () => {
            const response = await fetchTopProducts()
            console.log(response)
            setDashboardTopProducts(response)
        }
        showTopProducts()
    }, [])
    const visibleProducts = showAll
        ? dashboardTopProducts
        : dashboardTopProducts.slice(0, 5)

    return (
        <section className="rounded-xl border border-border bg-white p-5">

            {/* Header */}
            <div className="mb-4 flex items-center justify-between">
                <h2 className="font-semibold text-body">
                    Top Products
                </h2>
            </div>

            {/* Products */}
            <div>
                {visibleProducts.map((product, index) => (
                    <div
                        key={product.product_name}
                        className="flex items-center gap-3 border-t border-border py-3 first:border-t-0"
                    >
                        {/* Rank */}
                        <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-md bg-gray-100 text-small text-gray-500">
                            {index + 1}
                        </span>

                        {/* Product info */}
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-[14px] font-bold ">
                                {product.product_name}
                            </p>

                            <p className="font-mono text-small text-gray">
                                {product.total_quantity} units
                            </p>
                        </div>

                        {/* Revenue */}
                        <div className="w-20 shrink-0 text-right">
                            <p className="text-body font-bold">
                                {`$${product.total_revenue.toLocaleString("en-US", {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2
                                })}`}
                            </p>
                        </div>

                    </div>
                ))}
            </div>
            {dashboardTopProducts.length > 5 && (
                <div className="mt-3 border-t border-border pt-3 text-center">
                    <button
                        onClick={() => setShowAll(!showAll)}
                        className="text-small font-medium text-purple"
                    >
                        {showAll ? "Show less ↑" : "Show more ↓"}
                    </button>
                </div>
            )}

        </section>
    )
}

export default TopProducts