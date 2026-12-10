"use client"

import { Sparkles, ShieldCheck } from "lucide-react";

const TopBar = () => {
    return (
        <header className="fixed left-64 right-0 top-0 z-50 flex h-[72px] items-center justify-between border-b border-[#e5e7eb] bg-white px-7">

            {/* Left Side - Branding */}
            <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
                    <Sparkles size={21} strokeWidth={2} />
                </div>

                <div className="flex flex-col">
                    <span className="text-[18px] font-bold leading-5 text-gray-900">
                        BizLens AI
                    </span>

                    <span className="mt-1 text-[11px] text-gray-500">
                        Business Intelligence Platform
                    </span>
                </div>
            </div>

            {/* Right Side - Platform Status */}
            <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2">
                    <ShieldCheck size={16} className="text-emerald-600" />

                    <span className="text-[12px] font-medium text-gray-700">
                        AI-Powered Insights
                    </span>
                </div>

                <div className="flex items-center gap-2 rounded-lg bg-indigo-50 px-3 py-2">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />

                    <span className="text-[12px] font-medium text-indigo-700">
                        System Active
                    </span>
                </div>
            </div>

        </header>
    );
};

export default TopBar;
