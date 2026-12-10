"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    LayoutDashboard,
    TrendingUp,
    MessageSquareText,
    Files,
    type LucideIcon,
} from "lucide-react";

type NavItem = {
    label: string;
    href: string;
    icon: LucideIcon;
};

const navItems: NavItem[] = [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "Analytics", href: "/analytics", icon: TrendingUp },
    { label: "Ask BizLens", href: "/ask-bizlens", icon: MessageSquareText },
    { label: "Documents", href: "/documents", icon: Files },
];

export default function Sidebar() {
    const pathname = usePathname();

    return (
        <aside className="app-sidebar fixed inset-y-0 left-0 z-40 flex w-[var(--sidebar-width)] flex-col border-r border-border bg-surface px-4 py-6">
            <Link href="/dashboard" className="mb-9 flex items-center gap-3 px-2">
                <span className="brand-mark" aria-hidden="true">
                    <span /><span /><span /><span />
                </span>
                <span className="text-lg font-bold tracking-tight text-heading">BizLens <span className="text-primary">AI</span></span>
            </Link>

            <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-[0.12em] text-muted">Workspace</p>
            <nav aria-label="Main navigation" className="flex flex-col gap-1">
                {navItems.map(({ label, href, icon: Icon }) => {
                    const active = pathname === href || (href !== "/dashboard" && pathname.startsWith(`${href}/`));
                    return (
                        <Link
                            key={href}
                            href={href}
                            aria-current={active ? "page" : undefined}
                            className={`nav-link ${active ? "nav-link-active" : ""}`}
                        >
                            <Icon size={19} strokeWidth={active ? 2.3 : 1.9} />
                            <span>{label}</span>
                            {active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-primary" />}
                        </Link>
                    );
                })}
            </nav>

            <div className="mt-auto rounded-2xl border border-primary/10 bg-primary-soft p-4">
                <p className="text-sm font-semibold text-heading">Business insights, made clear.</p>
                <p className="mt-1 text-xs leading-5 text-muted">Ask questions and make better decisions with your data.</p>
                <Link href="/ask-bizlens" className="mt-3 inline-flex text-xs font-semibold text-primary hover:underline">
                    Ask BizLens <span aria-hidden="true" className="ml-1">→</span>
                </Link>
            </div>
        </aside>
    );
}
