"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { fetchSignUp } from "@/services/signupService";
import { useRouter } from "next/navigation";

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

  const router = useRouter()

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

      const result = await fetchSignUp(
        name,
        email,
        password
      );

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
    // TODO: connect Google OAuth
    console.log("Continue with Google");
  }

  const input =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-[15px] text-slate-900 outline-none transition focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/15";
  const label = "text-[13px] font-semibold text-slate-700";
  const error = "text-[12.5px] text-red-600";

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-b from-indigo-100 via-slate-50 to-slate-50 px-4 py-6">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-900/5 sm:p-8">
        {/* Brand */}
        <div className="mb-5 flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 font-bold text-white">
            B
          </span>
          <span className="text-lg font-bold tracking-tight text-slate-900">BizLens AI</span>
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Create your account</h1>
        <p className="mb-5 mt-1.5 text-sm text-slate-500">
          Start turning business data into decisions.
        </p>

        {/* Google */}
        <button
          type="button"
          onClick={handleGoogle}
          className="flex w-full items-center justify-center gap-2.5 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-[15px] font-semibold text-slate-900 transition hover:border-slate-400 hover:bg-slate-50"
        >
          <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
            <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
          </svg>
          Continue with Google
        </button>

        {/* Divider */}
        <div className="my-5 flex items-center gap-3 text-[13px] text-slate-400">
          <span className="h-px flex-1 bg-slate-200" />
          or sign up with email
          <span className="h-px flex-1 bg-slate-200" />
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3.5">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="name" className={label}>Full name</label>
            <input
              id="name"
              type="text"
              autoComplete="name"
              placeholder="Ali Ahmed"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={`${input} ${errors.name ? "border-red-500" : ""}`}
            />
            {errors.name && <span className={error}>{errors.name}</span>}
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="email" className={label}>Email</label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={`${input} ${errors.email ? "border-red-500" : ""}`}
            />
            {errors.email && <span className={error}>{errors.email}</span>}
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="password" className={label}>Password</label>
            <div className="relative">
              <input
                id="password"
                type={show ? "text" : "password"}
                autoComplete="new-password"
                placeholder="At least 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`${input} pr-16 ${errors.password ? "border-red-500" : ""}`}
              />
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                className="absolute right-2 top-1/2 -translate-y-1/2 px-1.5 py-1 text-[13px] font-semibold text-indigo-600"
              >
                {show ? "Hide" : "Show"}
              </button>
            </div>
            {errors.password && <span className={error}>{errors.password}</span>}
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="confirm" className={label}>Confirm password</label>
            <input
              id="confirm"
              type={show ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Re-enter your password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className={`${input} ${errors.confirm ? "border-red-500" : ""}`}
            />
            {errors.confirm && <span className={error}>{errors.confirm}</span>}
          </div>

          <label className="flex cursor-pointer items-start gap-2 text-[13.5px] text-slate-600">
            <input
              type="checkbox"
              checked={terms}
              onChange={(e) => setTerms(e.target.checked)}
              className="mt-1 accent-indigo-600"
            />
            <span>
              I agree to the{" "}
              <Link href="/terms" className="font-semibold text-indigo-600 hover:underline">Terms</Link>{" "}
              and{" "}
              <Link href="/privacy" className="font-semibold text-indigo-600 hover:underline">Privacy Policy</Link>
            </span>
          </label>
          {errors.terms && <span className={error}>{errors.terms}</span>}

          {apiError && (
            <p className="text-sm text-red-600 text-center">
              {apiError}
            </p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="mt-1 w-full rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 px-4 py-3 text-[15px] font-semibold text-white transition hover:opacity-90 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-500">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-indigo-600 hover:underline">Log in</Link>
        </p>
      </div>
    </main>
  );
}