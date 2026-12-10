"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { apiFetch } from "@/services/apiFetch";

interface CurrentUser {
    name: string;
    business_name: string;
}

export default function DashboardHeader() {
    const [user, setUser] = useState<CurrentUser | null>(null);
    const [currentDate, setCurrentDate] = useState("");

    useEffect(() => {
        setCurrentDate(new Intl.DateTimeFormat("en-US", {
            weekday: "long", month: "long", day: "numeric", year: "numeric",
        }).format(new Date()));

        let mounted = true;
        apiFetch("/api/auth/me")
            .then(async response => {
                if (!response.ok) throw new Error("Unable to load user profile");
                const data = await response.json();
                if (mounted) setUser(data.user);
            })
            .catch(error => console.error("Dashboard header user error:", error));

        return () => { mounted = false; };
    }, []);

    const hour = new Date().getHours();
    const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

    return (
        <section className="page-heading">
            <div>
                <p className="eyebrow">{currentDate}</p>
                <h2 className="mt-1 text-2xl font-bold tracking-tight text-heading sm:text-3xl">
                    {user?.name ? `${greeting}, ${user.name}` : "Welcome to BizLens"}
                </h2>
                <p className="mt-2 text-sm text-muted">
                    {user?.business_name ? `Here is what's happening at ${user.business_name}.` : "Your business overview at a glance."}
                </p>
            </div>
            <Link href="/ask-bizlens" className="primary-button shrink-0">
                Ask BizLens <ArrowUpRight size={17} />
            </Link>
        </section>
    );
}
