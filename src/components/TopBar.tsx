"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, LogOut, UserRound } from "lucide-react";
import { apiFetch } from "@/services/apiFetch";
import { logoutUser } from "@/services/logoutService";

interface CurrentUser {
    name: string;
    email: string;
    business_name?: string;
}

const pageTitles: Record<string, string> = {
    "/dashboard": "Dashboard",
    "/analytics": "Analytics",
    "/ask-bizlens": "Ask BizLens",
    "/documents": "Documents",
    "/profile": "My Profile",
};

export default function TopBar() {
    const router = useRouter();
    const pathname = usePathname();
    const [user, setUser] = useState<CurrentUser | null>(null);
    const [menuOpen, setMenuOpen] = useState(false);
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    useEffect(() => {
        let mounted = true;
        const loadUser = async () => {
            try {
                const response = await apiFetch("/api/auth/me");
                if (!response.ok) throw new Error("Unable to load profile");
                const data = await response.json();
                if (mounted) setUser(data.user);
            } catch (error) {
                console.error("Top bar profile error:", error);
            }
        };
        loadUser();
        return () => { mounted = false; };
    }, []);

    const handleLogout = async () => {
        try {
            setIsLoggingOut(true);
            await logoutUser();
            router.replace("/login");
        } catch (error) {
            console.error("Logout Error:", error);
        } finally {
            setIsLoggingOut(false);
        }
    };

    const title = pageTitles[pathname] ?? Object.entries(pageTitles).find(([path]) => path !== "/dashboard" && pathname.startsWith(path))?.[1] ?? "Workspace";
    const initials = user?.name?.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase() || "U";

    return (
        <header className="app-topbar fixed left-[var(--sidebar-width)] right-0 top-0 z-30 flex h-[var(--topbar-height)] items-center justify-between border-b border-border bg-surface/95 px-8 backdrop-blur">
            <div className="min-w-0">
                <p className="text-xs font-medium text-muted">Workspace</p>
                <h1 className="truncate text-base font-semibold text-heading">{title}</h1>
            </div>

            <div className="relative">
                <button
                    type="button"
                    aria-expanded={menuOpen}
                    aria-haspopup="menu"
                    onClick={() => setMenuOpen(value => !value)}
                    className="profile-trigger"
                >
                    <span className="profile-avatar">{initials}</span>
                    <span className="hidden text-left sm:block">
                        <span className="block max-w-40 truncate text-sm font-semibold text-heading">{user?.name || "Your account"}</span>
                        <span className="block max-w-40 truncate text-xs text-muted">{user?.business_name || user?.email || "Profile"}</span>
                    </span>
                    <ChevronDown size={16} className="text-muted" />
                </button>

                {menuOpen && (
                    <div role="menu" className="profile-menu">
                        <div className="border-b border-border px-4 py-3">
                            <p className="truncate text-sm font-semibold text-heading">{user?.name || "Your account"}</p>
                            <p className="truncate text-xs text-muted">{user?.email || ""}</p>
                        </div>
                        <Link role="menuitem" href="/profile" onClick={() => setMenuOpen(false)} className="profile-menu-item">
                            <UserRound size={16} /> My Profile
                        </Link>
                        <button role="menuitem" type="button" onClick={handleLogout} disabled={isLoggingOut} className="profile-menu-item w-full text-left text-red-600 hover:bg-red-50">
                            <LogOut size={16} /> {isLoggingOut ? "Signing out..." : "Sign out"}
                        </button>
                    </div>
                )}
            </div>
        </header>
    );
}
