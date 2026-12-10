"use client"

import React from "react";
import {
    Search,
    Bell,
    ChevronDown,
} from "lucide-react";

const TopBar = () => {
    return (
        <header className="fixed left-64 right-0 top-0 z-50 flex h-[72px] items-center justify-between border-b border-[#e5e7eb] bg-white px-7">

            {/* Workspace */}
            <div className="flex items-center gap-2">
                <span className="text-[18px] font-bold text-black">
                    Rashid Menswear
                </span>

                <ChevronDown
                    size={17}
                    strokeWidth={2}
                    className="text-[#8a8ba3]"
                />
            </div>

            {/* Right Side */}
            <div className="flex items-center gap-4">

                {/* Search */}
                <div className="flex h-[38px] w-[260px] items-center gap-2 rounded-[9px] border border-[#ececf3] bg-[#fafafb] px-3">

                    <Search
                        size={17}
                        strokeWidth={2}
                        className="text-gray"
                    />

                    <input
                        type="text"
                        placeholder="Search..."
                        className="flex-1 bg-transparent text-[13px] text-black outline-none placeholder:text-[#8a8ba3]"
                    />

                    <kbd className="rounded-[5px] border border-[#dfdfe7] px-1.5 py-0.5 text-[11px] text-gray">
                        ⌘K
                    </kbd>
                </div>

                {/* Notification */}
                <button className="relative flex h-[38px] w-[38px] items-center justify-center rounded-full border border-[#ececf3]">
                    <Bell
                        size={18}
                        strokeWidth={2}
                        className="text-[#5f6075]"
                    />

                    <span className="absolute right-[7px] top-[7px] h-[6px] w-[6px] rounded-full border border-white bg-red-500" />
                </button>

                {/* Profile */}
                <div className="flex cursor-pointer items-center gap-2">
                    <div className="flex h-[34px] w-[34px] items-center justify-center rounded-full bg-[#6d5ef8] text-[13px] font-semibold text-white">
                        A
                    </div>

                    <span className="text-[14px] font-medium text-black">
                        Ahmed
                    </span>

                    <ChevronDown
                        size={16}
                        strokeWidth={2}
                        className="text-[#8a8ba3]"
                    />
                </div>

            </div>
        </header>
    );
};

export default TopBar;