import { ReactNode } from "react";

interface AuthLayoutProps {
    title: string;
    subtitle: string;
    children: ReactNode;
    footer: ReactNode;
}

export default function AuthLayout({
    title,
    subtitle,
    children,
    footer
}: AuthLayoutProps) {
    return (
        <main className="flex min-h-screen items-center justify-center bg-gradient-to-b from-indigo-100 via-slate-50 to-slate-50 px-4 py-6">

            <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-900/5 sm:p-8">

                {/* Brand */}
                <div className="mb-5 flex items-center gap-2.5">
                    <span className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 font-bold text-white">
                        B
                    </span>

                    <span className="text-lg font-bold tracking-tight text-slate-900">
                        BizLens AI
                    </span>
                </div>

                {/* Heading */}
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                    {title}
                </h1>

                <p className="mb-5 mt-1.5 text-sm text-slate-500">
                    {subtitle}
                </p>

                {/* Page-specific content */}
                {children}

                {/* Footer */}
                {footer}

            </div>
        </main>
    );
}