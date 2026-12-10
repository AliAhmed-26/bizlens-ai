
"use client";

import { fetchAnalyticsRevenueCategory } from "@/services/analyticsService";
import { useEffect, useState } from "react";
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    LabelList,
} from "recharts";

type revenueCategoryType = {
    id: number;
    name: string;
    revenue_by_category: number;
};

export default function AnalyticsRevenueByCategory() {
    const [revenueCategoryState, setRevenueCategoryState] = useState<revenueCategoryType[]>([]);

    useEffect(() => {
        const showAnalyticsRevenueCategory = async () => {
            const response = await fetchAnalyticsRevenueCategory();
            setRevenueCategoryState(response);
        };

        showAnalyticsRevenueCategory();
    }, []);

    const highestRevenue = Math.max(
        ...revenueCategoryState.map(item => item.revenue_by_category),
        0
    );

    return (
        <div className="rounded-xl border border-[#e5e7eb] bg-white p-5">

            <h3 className="text-[16px] font-semibold text-gray-900">
                Revenue by Category
            </h3>

            <p className="mb-4 mt-1 text-[13px] text-gray-500">
                Revenue distribution across categories · 1 year
            </p>

            <div className="h-[260px] w-full">
                {revenueCategoryState.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                            data={revenueCategoryState}
                            margin={{ top: 22, right: 5, left: -9, bottom: 0 }}
                        >
                            <XAxis
                                dataKey="name"
                                tick={{ fill: "#6b7280", fontSize: 11 }}
                                axisLine={false}
                                tickLine={false}
                                tickMargin={10}
                            />

                            <YAxis
                                hide
                                domain={[0, "auto"]}
                            />

                            <Bar
                                dataKey="revenue_by_category"
                                radius={[5, 5, 0, 0]}
                                barSize={42}
                                shape={(props: any) => {
                                    const { x, y, width, height, payload } = props;

                                    return (
                                        <rect
                                            x={x}
                                            y={y}
                                            width={width}
                                            height={height}
                                            rx={5}
                                            ry={5}
                                            fill={
                                                payload.revenue_by_category === highestRevenue
                                                    ? "#4f46e5"
                                                    : "#818cf8"
                                            }
                                        />
                                    );
                                }}
                            >
                                <LabelList
                                    dataKey="revenue_by_category"
                                    position="top"
                                    formatter={(value) =>
                                        typeof value === "number"
                                            ? `$${value.toLocaleString("en-US")}`
                                            : ""
                                    }
                                    fill="#374151"
                                    fontSize={11}
                                    fontWeight={600}
                                />
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                ) : (
                    <div className="flex h-full items-center justify-center text-[13px] text-gray-500">
                        No category revenue available.
                    </div>
                )}
            </div>
        </div>
    );
}
