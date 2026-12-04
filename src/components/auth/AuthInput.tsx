import { InputHTMLAttributes, ReactNode } from "react";

interface AuthInputProps extends InputHTMLAttributes<HTMLInputElement> {
    label: string;
    error?: string;
    rightElement?: ReactNode;
}

export default function AuthInput({
    label,
    error,
    rightElement,
    className = "",
    id,
    ...props
}: AuthInputProps) {

    return (
        <div className="flex flex-col gap-1.5">

            <label htmlFor={id} className="text-[13px] font-semibold text-slate-700">
                {label}
            </label>

            <div className="relative">
                <input
                    id={id}
                    {...props}
                    className={`w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 pr-12 text-[15px] text-slate-900 outline-none transition focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/15 ${
                        error ? "border-red-500" : ""
                    } ${className}`}
                />

                {rightElement}
            </div>

            {error && (
                <span className="text-[12.5px] text-red-600">
                    {error}
                </span>
            )}

        </div>
    );
}