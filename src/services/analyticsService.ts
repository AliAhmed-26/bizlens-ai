export const fetchAnalyticsOrders = async (range: string) => {

    const request_analytics_order = await fetch(`http://localhost:5000/api/analytics/orders_aov?range=${encodeURIComponent(range)}`,
        {
            credentials: "include"
        })
    const response_analytics_order = await request_analytics_order.json()
    return response_analytics_order
}

export const fetchAnalyticsRevenueCategory = async () => {

    const request_analytics_revenue_category = await fetch("http://localhost:5000/api/analytics/analytics_revenue_category",
        {
            credentials: "include"
        })

    const response_analytics_revenue_category = await request_analytics_revenue_category.json()
    return response_analytics_revenue_category
}

export const fetchAnalyticsTopMarketsRevenue = async () => {

    const request_analytics_top_markets_revenue = await fetch("http://localhost:5000/api/analytics/analytics_top_markets_revenue",
        {
            credentials: "include"
        })

    const response_analytics_top_markets_revenue = await request_analytics_top_markets_revenue.json()
    return response_analytics_top_markets_revenue
}
export const fetchAnalyticsKPIS = async (range: string) => {

    const request_analytics_kpis = await fetch(
        `http://localhost:5000/api/analytics/kpis?range=${encodeURIComponent(range)}`,
        {
            credentials: "include"
        }
    )

    const response_analytics_kpis = await request_analytics_kpis.json()
    return response_analytics_kpis
}