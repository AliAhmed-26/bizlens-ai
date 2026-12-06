
"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import AuthLayout from "@/components/auth/AuthLayout";
import AuthInput from "@/components/auth/AuthInput";
import AuthButton from "@/components/auth/AuthButton";
import { fetchLogin } from "@/services/loginService";


export default function LoginPage() {

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [show, setShow] = useState(false);

    const [errors, setErrors] = useState<Record<string, string>>({});
    const [loading, setLoading] = useState(false);
    const [apiError, setApiError] = useState("");

    const router = useRouter();

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();

        const err: Record<string, string> = {};

        if (!/^\S+@\S+\.\S+$/.test(email)) {
            err.email = "Enter a valid email address.";
        }

        if (!password) {
            err.password = "Please enter your password.";
        }

        setErrors(err);
        setApiError("");

        if (Object.keys(err).length) return;

        try {
            setLoading(true);

            await fetchLogin(email, password);

            router.replace("/documents");

        } catch (error) {

            if (error instanceof Error) {
                setApiError(error.message);
            } else {
                setApiError("Something went wrong. Please try again.");
            }

        } finally {
            setLoading(false);
        }
    }

    function handleGoogle() {
        // TODO: Connect Google OAuth
        console.log("Continue with Google");
    }

    return (
        <AuthLayout
            title="Welcome back"
            subtitle="Sign in to access your BizLens AI dashboard."
            footer={
                <p className="mt-5 text-center text-sm text-slate-500">
                    Don't have an account?{" "}
                    <Link
                        href="/signup"
                        className="font-semibold text-indigo-600 hover:underline"
                    >
                        Sign up
                    </Link>
                </p>
            }
        >

            {/* Google Button */}
            <button
                type="button"
                onClick={handleGoogle}
                className="flex w-full items-center justify-center gap-2.5 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-[15px] font-semibold text-slate-900 transition hover:border-slate-400 hover:bg-slate-50"
            >
                Continue with Google
            </button>

            {/* Divider */}
            <div className="my-5 flex items-center gap-3 text-[13px] text-slate-400">
                <span className="h-px flex-1 bg-slate-200" />

                or sign in with email

                <span className="h-px flex-1 bg-slate-200" />
            </div>

            {/* Login Form */}
            <form
                onSubmit={handleSubmit}
                noValidate
                className="flex flex-col gap-3.5"
            >

                {/* Email */}
                <AuthInput
                    id="email"
                    label="Email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    error={errors.email}
                />

                {/* Password */}
                <AuthInput
                    id="password"
                    label="Password"
                    type={show ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    error={errors.password}
                    rightElement={
                        <button
                            type="button"
                            onClick={() => setShow((s) => !s)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[13px] font-semibold text-indigo-600"
                        >
                            {show ? "Hide" : "Show"}
                        </button>
                    }
                />

                {/* Forgot Password */}
                <div className="flex justify-end">
                    <Link
                        href="/forgot-password"
                        className="text-[13px] font-semibold text-indigo-600 hover:underline"
                    >
                        Forgot password?
                    </Link>
                </div>

                {/* API Error */}
                {apiError && (
                    <p className="text-center text-sm text-red-600">
                        {apiError}
                    </p>
                )}

                {/* Submit Button */}
                <AuthButton loading={loading}>
                    Sign In
                </AuthButton>

            </form>

        </AuthLayout>
    );
}
