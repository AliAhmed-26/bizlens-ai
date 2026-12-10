"use client"

import React, { useState } from "react";
import {
    LayoutDashboard,
    TrendingUp,
    CircleAlert,
    FileText,
    MessageSquare,
    Lightbulb,
    ChartNoAxesColumn,
    CreditCard,
    Settings,
    Clock3,
    LogOut,
    type LucideIcon
} from "lucide-react";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { logoutUser } from "@/services/logoutService";

type NavItem = {
    label: string;
    href: string;
    icon: LucideIcon;
};

const mainNavItems: NavItem[] = [
    {
        label: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
    },
    {
        label: "Analytics",
        href: "/analytics",
        icon: TrendingUp,
    },
    {
        label: "Ask BizLens",
        href: "/ask-bizlens",
        icon: CircleAlert,
    },
    {
        label: "Documents",
        href: "/documents",
        icon: FileText,
    },
];

const mainFooterItems: NavItem[] = [
    {
        label: "Billing",
        href: "/",
        icon: CreditCard,
    },
    {
        label: "Settings",
        href: "/",
        icon: Settings,
    },
    {
        label: "Admin Panel",
        href: "/",
        icon: Clock3,
    },
];

const Sidebar = () => {
    const router = useRouter();
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    const handleLogout = async () => {
        try {
            setIsLoggingOut(true);

            await logoutUser();

            router.replace("/login");

        } catch (error) {
            console.log("Logout Error:", error);
        } finally {
            setIsLoggingOut(false);
        }
    };

    return (
        <aside className="fixed left-0 top-0 z-50 flex h-screen w-64 flex-col border-r border-[#e5e7eb] bg-white px-[14px] py-5">

            {/* Brand */}
            <div className="mb-4 flex items-center gap-2 px-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-[9px] bg-[#6d5ef8]">
                    <div className="grid grid-cols-2 gap-[3px]">
                        <span className="h-[5px] w-[5px] rounded-[1px] bg-white" />
                        <span className="h-[5px] w-[5px] rounded-[1px] bg-white" />
                        <span className="h-[5px] w-[5px] rounded-[1px] bg-white" />
                        <span className="h-[5px] w-[5px] rounded-[1px] bg-white" />
                    </div>
                </div>

                <span className="text-[16px] font-bold text-[#1a1a2e]">
                    BizLens AI
                </span>
            </div>

            <div className="mb-3 h-px w-full bg-gray-200" />

            {/* Main */}
            <div className="mb-2 px-2">
                <p className="text-[11px] font-semibold text-gray-500">
                    Main
                </p>
            </div>

            <nav className="space-y-1">
                {mainNavItems.map((item) => (
                    <Link
                        href={item.href}
                        key={item.label}
                        className="flex items-center gap-3 rounded-[9px] px-3 py-[9px] text-[14px] font-medium text-gray-600 transition-colors hover:bg-indigo-50 hover:text-indigo-600"
                    >
                        <item.icon size={18} strokeWidth={2} />
                        <span>{item.label}</span>
                    </Link>
                ))}
            </nav>

            <div className="my-3 h-px w-full bg-gray-200" />

            {/* Footer Navigation */}
            <nav className="space-y-1">
                {mainFooterItems.map((item) => (
                    <Link
                        href={item.href}
                        key={item.label}
                        className="flex items-center gap-3 rounded-[9px] px-3 py-[9px] text-[14px] font-medium text-gray-600 transition-colors hover:bg-indigo-50 hover:text-indigo-600"
                    >
                        <item.icon size={18} strokeWidth={2} />
                        <span>{item.label}</span>
                    </Link>
                ))}
            </nav>

            {/* Logout */}
            <div className="mt-auto border-t border-gray-200 pt-4">
                <button
                    onClick={handleLogout}
                    disabled={isLoggingOut}
                    className="flex w-full items-center gap-3 rounded-[9px] px-3 py-3 text-[14px] font-medium text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50"
                >
                    <LogOut size={18} />

                    <span>
                        {isLoggingOut ? "Logging out..." : "Logout"}
                    </span>
                </button>
            </div>

        </aside>
    );
};

export default Sidebar;