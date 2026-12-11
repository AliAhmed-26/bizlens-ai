"use client"

import { fetchRecentOrders } from "@/services/dashboardService"
import { useEffect, useState } from "react"

const statusStyles: Record<string, string> = {
    Delivered: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100",
    Shipped: "bg-blue-50 text-blue-700 ring-1 ring-blue-100",
    Processing: "bg-amber-50 text-amber-700 ring-1 ring-amber-100",
    Cancelled: "bg-red-50 text-red-700 ring-1 ring-red-100",
}

const arr = [
    "Order",
    "Customer",
    "Amount",
    "Status",
    "Date"
]

type recentOrdersType = {
    id: number
    name: string
    total_amount: number | null
    status: string
    order_date: Date
}

const RecentOrders = () => {
    const [dashboardRecentOrders, setDashboardRecentOrders] = useState<recentOrdersType[]>([])
    const [showAll, setShowAll] = useState(false)

    useEffect(() => {
        const showRecentOrders = async () => {
            const response = await fetchRecentOrders()
            setDashboardRecentOrders(response)
        }

        showRecentOrders()
    }, [])

    const visibleOrders = showAll
        ? dashboardRecentOrders
        : dashboardRecentOrders.slice(0, 5)

    return (
        <section className="rounded-xl border border-[#e5e7eb] bg-white p-5 shadow-sm">

            {/* Header */}
            <div className="mb-5">
                <h2 className="text-[16px] font-semibold text-[#111827]">
                    Recent Orders
                </h2>
                <p className="mt-1 text-[13px] text-[#8a8ba3]">
                    Latest transactions from your business
                </p>
            </div>

            {/* Table */}
            <div className="w-full overflow-x-auto">
                <table className="w-full min-w-[600px] border-collapse">
                    <thead>
                        <tr className="border-b border-[#f0f1f5]">
                            {arr.map(item => (
                                <th
                                    key={item}
                                    className="pb-3 text-left text-[11px] font-semibold uppercase tracking-wide text-[#9ca3af]"
                                >
                                    {item}
                                </th>
                            ))}
                        </tr>
                    </thead>

                    <tbody>
                        {visibleOrders.map((order) => (
                            <tr
                                key={order.id}
                                className="border-b border-[#f0f1f5] transition-colors last:border-0 hover:bg-gray-50/70"
                            >
                                {/* Order ID */}
                                <td className="py-4 text-[13px] font-semibold text-indigo-600">
                                    {`#ORD-${order.id.toString().padStart(4, "0")}`}
                                </td>

                                {/* Customer */}
                                <td className="py-4 pr-3 text-[13px] font-medium text-[#374151]">
                                    {order.name}
                                </td>

                                {/* Amount */}
                                <td className="py-4 font-mono text-[13px] font-semibold text-[#111827]">
                                    {`$Rs. ${Number(order.total_amount ?? 0).toLocaleString("en-US", {
                                        minimumFractionDigits: 2,
                                        maximumFractionDigits: 2
                                    })}`}
                                </td>

                                {/* Status */}
                                <td className="py-4">
                                    <span
                                        className={`inline-flex rounded-md px-2.5 py-1 text-[11px] font-semibold ${
                                            statusStyles[order.status] || "bg-gray-100 text-gray-600"
                                        }`}
                                    >
                                        {order.status}
                                    </span>
                                </td>

                                {/* Date */}
                                <td className="py-4 text-[12px] font-medium text-[#8a8ba3]">
                                    {new Date(order.order_date).toLocaleDateString("en-US", {
                                        month: "short",
                                        day: "numeric"
                                    })}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Empty State */}
            {dashboardRecentOrders.length === 0 && (
                <p className="py-8 text-center text-[13px] text-[#9ca3af]">
                    No recent orders available.
                </p>
            )}

            {/* Show More */}
            {dashboardRecentOrders.length > 5 && (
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

export default RecentOrders
