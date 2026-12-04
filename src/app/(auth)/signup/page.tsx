
"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { fetchSignUp } from "@/services/signupService";
import AuthLayout from "@/components/auth/AuthLayout";
import AuthInput from "@/components/auth/AuthInput";
import AuthButton from "@/components/auth/AuthButton";

export default function SignUpPage() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");

    const [show, setShow] = useState(false);
    const [terms, setTerms] = useState(false);

    const [errors, setErrors] = useState<Record<string, string>>({});
    const [loading, setLoading] = useState(false);
    const [apiError, setApiError] = useState("");

    const router = useRouter();

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();

        const err: Record<string, string> = {};

        if (name.trim().length < 2) {
            err.name = "Please enter your full name.";
        }

        if (!/^\S+@\S+\.\S+$/.test(email)) {
            err.email = "Enter a valid email address.";
        }

        if (password.length < 8) {
            err.password = "Password must be at least 8 characters.";
        }

        if (confirm !== password) {
            err.confirm = "Passwords do not match.";
        }

        if (!terms) {
            err.terms = "You must accept the terms to continue.";
        }

        setErrors(err);
        setApiError("");

        if (Object.keys(err).length) return;

        try {
            setLoading(true);

            await fetchSignUp(name, email, password);

            router.push("/login");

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
        console.log("Continue with Google");
    }

    return (
        <AuthLayout
            title="Create your account"
            subtitle="Start turning business data into decisions."
            footer={
                <p className="mt-5 text-center text-sm text-slate-500">
                    Already have an account?{" "}
                    <Link
                        href="/login"
                        className="font-semibold text-indigo-600 hover:underline"
                    >
                        Log in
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
                or sign up with email
                <span className="h-px flex-1 bg-slate-200" />
            </div>

            {/* Signup Form */}
            <form
                onSubmit={handleSubmit}
                noValidate
                className="flex flex-col gap-3.5"
            >
                <AuthInput
                    id="name"
                    label="Full name"
                    type="text"
                    autoComplete="name"
                    placeholder="Ali Ahmed"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    error={errors.name}
                />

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
                    autoComplete="new-password"
                    placeholder="At least 8 characters"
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

                {/* Confirm Password */}
                <AuthInput
                    id="confirm"
                    label="Confirm password"
                    type={show ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Re-enter your password"
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    error={errors.confirm}
                />

                {/* Terms */}
                <div>
                    <label className="flex cursor-pointer items-start gap-2 text-[13.5px] text-slate-600">
                        <input
                            type="checkbox"
                            checked={terms}
                            onChange={(e) => setTerms(e.target.checked)}
                            className="mt-1 accent-indigo-600"
                        />

                        <span>
                            I agree to the{" "}
                            <Link
                                href="/terms"
                                className="font-semibold text-indigo-600 hover:underline"
                            >
                                Terms
                            </Link>{" "}
                            and{" "}
                            <Link
                                href="/privacy"
                                className="font-semibold text-indigo-600 hover:underline"
                            >
                                Privacy Policy
                            </Link>
                        </span>
                    </label>

                    {errors.terms && (
                        <p className="mt-1 text-[12.5px] text-red-600">
                            {errors.terms}
                        </p>
                    )}
                </div>

                {/* API Error */}
                {apiError && (
                    <p className="text-center text-sm text-red-600">
                        {apiError}
                    </p>
                )}

                {/* Submit */}
                <AuthButton loading={loading}>
                    Create account
                </AuthButton>

            </form>
        </AuthLayout>
    );
}
