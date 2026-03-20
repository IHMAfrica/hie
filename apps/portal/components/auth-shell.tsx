import { type ReactNode } from "react";
import Image from "next/image";

interface AuthShellProps {
  title: string;
  description: string;
  children: ReactNode;
}

export function AuthShell({ title, children }: AuthShellProps) {
  return (
    <div className="flex min-h-screen">
      {/* Left branding panel */}
      <div className="hidden lg:flex lg:w-[420px] xl:w-[480px] flex-col justify-between bg-[#121212] p-12 shrink-0 relative overflow-hidden">
        {/* Subtle grid overlay */}
        <div
          className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{
            backgroundImage: "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
        {/* Orange glow accent */}
        <div
          className="absolute -bottom-32 -left-32 w-80 h-80 rounded-full pointer-events-none"
          style={{ background: "radial-gradient(circle, rgba(245,166,35,0.12) 0%, transparent 70%)" }}
        />

        <div className="relative">
          <div className="flex items-center gap-3 mb-16">
            <Image src="/logo.png" alt="Smartcare HIE" width={36} height={36} className="shrink-0" />
            <span className="text-white font-bold tracking-tight text-sm">Smartcare HIE</span>
          </div>

          <div>
            <h1 className="text-3xl font-bold text-white leading-tight mb-4">
              Developer Portal
            </h1>
            <p className="text-sm text-white/40 leading-relaxed">
              Securely manage your API credentials, encryption keys, and webhook delivery.
            </p>
          </div>

          <div className="mt-12 space-y-4">
            {[
              { label: "Sandboxed testing environment" },
              { label: "Auto-generated credentials" },
              { label: "Webhook event delivery" },
            ].map((item) => (
              <div key={item.label} className="flex items-start gap-3">
                <div
                  className="mt-0.5 h-4 w-4 rounded-full flex items-center justify-center shrink-0"
                  style={{ background: "rgba(245,166,35,0.15)", border: "1px solid rgba(245,166,35,0.35)" }}
                >
                  <div className="h-1.5 w-1.5 rounded-full bg-[#F5A623]" />
                </div>
                <p className="text-white/60 text-xs font-medium">{item.label}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-white/20 text-xs">
          © {new Date().getFullYear()} Tuso Business Dynamics. All rights reserved.
        </p>
      </div>

      {/* Right form panel */}
      <div className="flex flex-1 items-center justify-center p-6 bg-[#F7F7F7]">
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <Image src="/logo.png" alt="Smartcare HIE" width={28} height={28} className="shrink-0" />
            <span className="font-bold text-sm text-[#121212]">Smartcare HIE</span>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-[#121212] mb-1.5">{title}</h2>
          </div>

          {children}
        </div>
      </div>
    </div>
  );
}
