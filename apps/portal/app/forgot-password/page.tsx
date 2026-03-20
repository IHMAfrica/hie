"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { AuthShell } from "@/components/auth-shell";
import { Input } from "@workspace/ui/components/input";
import { Label } from "@workspace/ui/components/label";
import { usePortalForgotPassword, type PasswordResetResponse } from "@/lib/generated/api";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const { mutate: forgotPassword, isPending } = usePortalForgotPassword({
    mutation: {
      onSuccess(raw) {
        const data = raw as unknown as PasswordResetResponse;
        setSuccess(data.message ?? "If that email is registered, a reset link has been sent.");
      },
      onError() {
        setError("Something went wrong. Please try again.");
      },
    },
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email) {
      setError("Please enter your email address.");
      return;
    }
    setError("");
    setSuccess("");
    forgotPassword({ data: { email } });
  }

  return (
    <AuthShell title="Reset your password" description="Enter your email and we'll send you a reset link.">
      {success ? (
        <div className="space-y-6">
          <div className="flex items-start gap-2.5 rounded-lg border border-[#2DCCB0]/20 bg-[#2DCCB0]/8 p-3 text-sm text-[#374151]">
            <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0 text-[#2DCCB0]" />
            {success}
          </div>
          <p className="text-sm text-[#6B7280] text-center">
            Didn&apos;t receive it? Check your spam folder or{" "}
            <button
              onClick={() => { setSuccess(""); setEmail(""); }}
              className="text-[#F5A623] hover:text-[#e09820] font-semibold transition-colors"
            >
              try again
            </button>.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="flex items-start gap-2.5 rounded-lg border border-[#EF4D3E]/20 bg-[#EF4D3E]/8 p-3 text-sm text-[#374151]">
              <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-[#EF4D3E]" />
              {error}
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="email" className="text-xs font-bold uppercase tracking-wide text-[#374151]">
              Email address
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="you@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="w-full flex items-center justify-center gap-2 rounded-lg bg-[#F5A623] px-4 py-2.5 text-sm font-bold text-[#121212] hover:bg-[#e09820] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isPending ? (
              <>
                <span className="h-3.5 w-3.5 rounded-full border-2 border-[#121212]/30 border-t-[#121212] animate-spin" />
                Sending link…
              </>
            ) : (
              "Send reset link"
            )}
          </button>

          <p className="text-center text-sm text-[#6B7280]">
            Remembered your password?{" "}
            <Link href="/login" className="text-[#F5A623] hover:text-[#e09820] font-semibold transition-colors">
              Sign in
            </Link>
          </p>
        </form>
      )}
    </AuthShell>
  );
}
