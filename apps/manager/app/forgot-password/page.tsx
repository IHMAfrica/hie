"use client";

import { useState } from "react";
import Link from "next/link";
import { Loader2, CheckCircle2, ArrowLeft, Activity } from "lucide-react";
import { useManagerForgotPassword } from "@/lib/auth-api";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  const forgotMut = useManagerForgotPassword({
    mutation: {
      onSuccess: () => setSent(true),
    },
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    forgotMut.mutate({ data: { email: email.trim() } });
  }

  const inputCls =
    "w-full rounded-lg border border-[#E5E7EB] bg-[#F7F7F7] px-3 py-2.5 text-sm text-[#121212] placeholder-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#F5A623]/40 focus:border-transparent focus:bg-white transition-colors";

  return (
    <div className="min-h-screen bg-[#F7F7F7] flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="h-12 w-12 rounded-2xl bg-[#121212] flex items-center justify-center mb-4 shadow-lg">
            <Activity className="h-6 w-6 text-[#F5A623]" />
          </div>
          <h1 className="text-xl font-bold text-[#121212]">Smartcare HIE</h1>
          <p className="text-sm text-[#6B7280] mt-0.5">Manager Console</p>
        </div>

        <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm p-6">
          {sent ? (
            <div className="text-center py-2">
              <CheckCircle2 className="h-10 w-10 text-[#2DCCB0] mx-auto mb-3" />
              <h2 className="text-base font-semibold text-[#121212] mb-2">Check your email</h2>
              <p className="text-sm text-[#6B7280] mb-6">
                If an account exists for{" "}
                <span className="font-medium text-[#374151]">{email}</span>, you will receive a password reset link shortly.
              </p>
              <Link
                href="/login"
                className="text-sm font-semibold text-[#F5A623] hover:text-[#e09820] transition-colors"
              >
                Back to sign in
              </Link>
            </div>
          ) : (
            <>
              <h2 className="text-base font-semibold text-[#121212] mb-1">Reset your password</h2>
              <p className="text-sm text-[#6B7280] mb-6">
                Enter your email address and we&apos;ll send you a reset link.
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide text-[#374151] mb-1.5">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                    className={inputCls}
                  />
                </div>

                <button
                  type="submit"
                  disabled={forgotMut.isPending || !email.trim()}
                  className="w-full flex items-center justify-center gap-2 rounded-lg bg-[#F5A623] px-4 py-2.5 text-sm font-bold text-[#121212] hover:bg-[#e09820] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {forgotMut.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                  {forgotMut.isPending ? "Sending…" : "Send reset link"}
                </button>
              </form>

              <div className="mt-5 text-center">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 text-sm text-[#6B7280] hover:text-[#374151] transition-colors"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back to sign in
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
