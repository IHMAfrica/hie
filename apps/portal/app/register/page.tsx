"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle } from "lucide-react";
import { AuthShell } from "@/components/auth-shell";
import { Input } from "@workspace/ui/components/input";
import { Label } from "@workspace/ui/components/label";
import { usePortalSignup, type SignupResponse } from "@/lib/generated/api";
import { setSession } from "@/lib/token";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", phone: "", password: "" });
  const [error, setError] = useState("");

  function update(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  const { mutate: signup, isPending } = usePortalSignup({
    mutation: {
      onSuccess(raw) {
        const data = raw as unknown as SignupResponse;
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
        setError("Something went wrong. Please try again.");
      },
    },
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const { firstName, lastName, email, phone, password } = form;
    if (!firstName || !lastName || !email || !phone || !password) {
      setError("Please fill in all fields.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    setError("");
    signup({ data: { firstName, lastName, email, phone, password } });
  }

  return (
    <AuthShell title="Create an account" description="Get started with your developer credentials today.">
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div className="flex items-start gap-2.5 rounded-lg border border-[#EF4D3E]/20 bg-[#EF4D3E]/8 p-3 text-sm text-[#374151]">
            <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-[#EF4D3E]" />
            {error}
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="firstName" className="text-xs font-bold uppercase tracking-wide text-[#374151]">First name</Label>
            <Input id="firstName" placeholder="Jane" value={form.firstName} onChange={(e) => update("firstName", e.target.value)} autoComplete="given-name" required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="lastName" className="text-xs font-bold uppercase tracking-wide text-[#374151]">Last name</Label>
            <Input id="lastName" placeholder="Doe" value={form.lastName} onChange={(e) => update("lastName", e.target.value)} autoComplete="family-name" required />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="email" className="text-xs font-bold uppercase tracking-wide text-[#374151]">Email address</Label>
          <Input id="email" type="email" placeholder="you@company.com" value={form.email} onChange={(e) => update("email", e.target.value)} autoComplete="email" required />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="phone" className="text-xs font-bold uppercase tracking-wide text-[#374151]">Phone number</Label>
          <Input id="phone" type="tel" placeholder="+254700000000" value={form.phone} onChange={(e) => update("phone", e.target.value)} autoComplete="tel" required />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password" className="text-xs font-bold uppercase tracking-wide text-[#374151]">Password</Label>
          <Input id="password" type="password" placeholder="Min. 8 characters" value={form.password} onChange={(e) => update("password", e.target.value)} autoComplete="new-password" required />
          <p className="text-xs text-[#6B7280]">Must be at least 8 characters long.</p>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="w-full flex items-center justify-center gap-2 rounded-lg bg-[#F5A623] px-4 py-2.5 text-sm font-bold text-[#121212] hover:bg-[#e09820] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isPending ? (
            <>
              <span className="h-3.5 w-3.5 rounded-full border-2 border-[#121212]/30 border-t-[#121212] animate-spin" />
              Creating account…
            </>
          ) : (
            "Create account"
          )}
        </button>

        <p className="text-center text-sm text-[#6B7280]">
          Already have an account?{" "}
          <Link href="/login" className="text-[#F5A623] hover:text-[#e09820] font-semibold transition-colors">Sign in</Link>
        </p>
      </form>
    </AuthShell>
  );
}
