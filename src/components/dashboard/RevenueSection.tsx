
import RevenueChart from './RevenueChart'
import SalesByCategory from './SalesByCategory'

const RevenueSection = () => {
    return (
        <section className="grid grid-cols-[2fr_1fr] gap-6">

            {/* Revenue */}
            <div className="rounded-xl border border-border bg-white p-5">
                <h2 className=" font-semibold text-body">
                    Revenue - September 2026
                </h2>

                <div className="mt-5 h-64">
                    <RevenueChart />
                </div>
            </div>

            {/* Sales by Category */}
            <div className="rounded-xl border border-border bg-white p-5">
                <h2 className="font-semibold text-body">
                    Sales by Category
                </h2>

                <SalesByCategory />
            </div>

        </section>
    )
}

export default RevenueSection