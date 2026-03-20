"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle } from "lucide-react";
import { AuthShell } from "@/components/auth-shell";
import { Button } from "@workspace/ui/components/button";
import { Input } from "@workspace/ui/components/input";
import { Label } from "@workspace/ui/components/label";
import { Alert } from "@workspace/ui/components/alert";
import { usePortalLogin, type LoginResponse } from "@/lib/generated/api";
import { setSession } from "@/lib/token";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const { mutate: login, isPending } = usePortalLogin({
    mutation: {
      onSuccess(raw) {
        const data = raw as unknown as LoginResponse;
        setSession({
          accessToken: data.accessToken!,
          refreshToken: data.refreshToken!,
          userId: data.userId!,
          firstName: data.firstName!,
          lastName: data.lastName!,
          email: data.email!,
        });
        router.push("/dashboard");
      },
      onError() {
        setError("Invalid email or password. Please try again.");
      },
    },
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email || !password) {
      setError("Please fill in all fields.");
      return;
    }
    setError("");
    login({ data: { email, password } });
  }

  return (
    <AuthShell title="Welcome back" description="Sign in to access your developer credentials.">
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

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="password" className="text-xs font-bold uppercase tracking-wide text-[#374151]">
              Password
            </Label>
            <Link
              href="/forgot-password"
              className="text-xs text-[#F5A623] hover:text-[#e09820] font-medium transition-colors"
            >
              Forgot password?
            </Link>
          </div>
          <Input
            id="password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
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
              Signing in…
            </>
          ) : (
            "Sign in"
          )}
        </button>

        <p className="text-center text-sm text-[#6B7280]">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="text-[#F5A623] hover:text-[#e09820] font-semibold transition-colors">
            Create account
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
