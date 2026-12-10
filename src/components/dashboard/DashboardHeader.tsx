"use client"

import { useEffect, useState } from "react"
import { Info } from "lucide-react"
import { apiFetch } from "@/services/apiFetch"
import { useRouter } from "next/navigation"

interface CurrentUser {
    name: string
    business_name: string
}

const DashboardHeader = () => {
    const [user, setUser] = useState<CurrentUser | null>(null)
    const [currentDate, setCurrentDate] = useState("")
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const now = new Date()
        setCurrentDate(
            now.toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric"
            })
        )

        const fetchCurrentUser = async () => {
            try {
                const response = await apiFetch("/api/auth/me")

                if (!response.ok) {
                    throw new Error("Unable to load user profile")
                }

                const data = await response.json()
                setUser(data.user)
            } catch (error) {
                console.error("Dashboard header user error:", error)
            } finally {
                setLoading(false)
            }
        }

        fetchCurrentUser()
    }, [])

    const router = useRouter()

    const hour = new Date().getHours()
    const greeting =
        hour < 12 ? "Good Morning" :
            hour < 17 ? "Good Afternoon" :
                "Good Evening"

    return (
        <section className="flex items-center justify-between">
            <div>
                <h1 className="text-heading font-semibold text-black">
                    {loading ? "Welcome" : user ? `${greeting} ${user.name}` : "Welcome"}
                </h1>

                <p className="text-small text-gray">
                    {currentDate}
                    {user?.business_name ? ` · ${user.business_name}` : ""}
                </p>
            </div>
            <button
                type="button"
                onClick={() => router.push("/ask-bizlens")}
                className="flex items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2 text-small text-purple hover:bg-indigo-100 transition-colors"
            >
                <Info className="h-4 w-4" />
                Ask BizLens
            </button>
        </section>
    )
}

export default DashboardHeader
