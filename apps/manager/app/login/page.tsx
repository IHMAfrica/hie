"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, Loader2, Activity } from "lucide-react";
import { useManagerLogin } from "@/lib/auth-api";
import { setSession, isAuthenticated } from "@/lib/session";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isAuthenticated()) router.replace("/lis");
  }, [router]);

  const loginMut = useManagerLogin({
    mutation: {
      onSuccess: (data) => {
        setSession({
          accessToken: data.accessToken!,
          refreshToken: data.refreshToken!,
          expiresIn: data.expiresIn ?? undefined,
          refreshExpiresIn: data.refreshExpiresIn ?? undefined,
          userId: data.userId ?? undefined,
          firstName: data.firstName ?? undefined,
          lastName: data.lastName ?? undefined,
          email: data.email ?? undefined,
        });
        router.replace("/lis");
      },
      onError: () => {
        setError("Invalid email or password. Please try again.");
      },
    },
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password) return;
    loginMut.mutate({ data: { email: email.trim(), password } });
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

        {/* Card */}
        <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm p-6">
          <h2 className="text-base font-semibold text-[#121212] mb-1">Sign in to your account</h2>
          <p className="text-sm text-[#6B7280] mb-6">Enter your credentials to continue</p>

          {error && (
            <div className="mb-4 flex items-start gap-2.5 rounded-lg border border-[#EF4D3E]/20 bg-[#EF4D3E]/8 px-3 py-2.5 text-sm text-[#374151]">
              {error}
            </div>
          )}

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

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold uppercase tracking-wide text-[#374151]">Password</label>
                <Link
                  href="/forgot-password"
                  className="text-xs text-[#F5A623] hover:text-[#e09820] font-medium transition-colors"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                  className={inputCls + " pr-10"}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9CA3AF] hover:text-[#374151] transition-colors"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loginMut.isPending || !email.trim() || !password}
              className="w-full flex items-center justify-center gap-2 rounded-lg bg-[#F5A623] px-4 py-2.5 text-sm font-bold text-[#121212] hover:bg-[#e09820] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loginMut.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              {loginMut.isPending ? "Signing in…" : "Sign in"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
