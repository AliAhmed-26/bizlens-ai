"use client";

import { useEffect, useState } from "react";
import { UserRound, Mail, Building2 } from "lucide-react";
import { apiFetch } from "@/services/apiFetch";

interface Profile {
    name: string;
    email: string;
    business_name?: string;
}

export default function ProfilePage() {
    const [profile, setProfile] = useState<Profile | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let mounted = true;
        apiFetch("/api/auth/me")
            .then(async response => {
                if (!response.ok) throw new Error("Could not load your profile.");
                const data = await response.json();
                if (mounted) setProfile(data.user);
            })
            .catch(() => { if (mounted) setError("Your profile could not be loaded. Please refresh the page."); })
            .finally(() => { if (mounted) setLoading(false); });
        return () => { mounted = false; };
    }, []);

    const fields = [
        { label: "Full name", value: profile?.name, icon: UserRound },
        { label: "Email address", value: profile?.email, icon: Mail },
        { label: "Business", value: profile?.business_name || "Not set", icon: Building2 },
    ];

    return (
        <section className="mx-auto max-w-3xl">
            <div className="mb-7">
                <p className="eyebrow">Account</p>
                <h2 className="mt-1 text-2xl font-bold tracking-tight text-heading">My Profile</h2>
                <p className="mt-2 text-sm text-muted">Your account and workspace information.</p>
            </div>

            <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-card)]">
                <div className="flex items-center gap-4 border-b border-border bg-gradient-to-r from-primary-soft to-white px-6 py-7">
                    <div className="grid h-14 w-14 place-items-center rounded-full bg-primary text-lg font-bold text-white">
                        {profile?.name?.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase() || "U"}
                    </div>
                    <div className="min-w-0">
                        <h3 className="truncate text-lg font-semibold text-heading">{loading ? "Loading profile..." : profile?.name || "Your account"}</h3>
                        <p className="truncate text-sm text-muted">{profile?.email || "Account details"}</p>
                    </div>
                </div>

                <div className="divide-y divide-border px-6">
                    {fields.map(({label, value, icon: Icon}) => (
                        <div key={label} className="flex items-center gap-4 py-5">
                            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary"><Icon size={18} /></span>
                            <div className="min-w-0">
                                <p className="text-xs font-medium text-muted">{label}</p>
                                <p className="mt-1 truncate text-sm font-semibold text-heading">{loading ? "Loading..." : value || "—"}</p>
                            </div>
                        </div>
                    ))}
                </div>
                {error && <p role="alert" className="px-6 pb-5 text-sm text-red-600">{error}</p>}
                <p className="border-t border-border bg-slate-50/70 px-6 py-4 text-xs leading-5 text-muted">
                    Profile editing is not enabled yet. These details are read from your BizLens account.
                </p>
            </div>
        </section>
    );
}
