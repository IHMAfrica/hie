import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Key, Users, Zap, Terminal, ChevronRight } from "lucide-react";

const PORTAL_URL = process.env.NEXT_PUBLIC_PORTAL_URL ?? "http://localhost:3000";

const QUICKSTART_CODE = `// 1. Authenticate
const res = await fetch(
  "/api/v1/auth/openid-connect/token" +
  "?grant_type=client_credentials" +
  "&client_id=YOUR_ID&client_secret=YOUR_SECRET",
  { method: "POST" }
);
const { accessToken } = await res.json();

// 2. Register a patient
await fetch("/api/v1/clients", {
  method: "POST",
  headers: { Authorization: \`Bearer \${accessToken}\` },
  body: JSON.stringify({ mflCode, firstName, lastName, ... }),
});`;

const STEPS = [
  {
    step: "01",
    icon: Key,
    accent: "#F5A623",
    title: "Get your credentials",
    body: "Sign up on the Developer Portal to receive your Client ID, Client Secret, and Encryption Key automatically.",
    href: PORTAL_URL,
    label: "Open Developer Portal",
  },
  {
    step: "02",
    icon: Zap,
    accent: "#2DCCB0",
    title: "Obtain an access token",
    body: "Exchange your credentials for a Bearer access token using the OpenID Connect token endpoint. Tokens are valid for 24 hours.",
    href: "/docs/authentication",
    label: "Authentication guide",
  },
  {
    step: "03",
    icon: Users,
    accent: "#F5A623",
    title: "Call the API",
    body: "Include your access token in the Authorization header on every request. Start with the Clients API to register and search patients.",
    href: "/docs/clients",
    label: "Clients API reference",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-[#121212]">

      {/* ── Header ── */}
      <header className="sticky top-0 z-20 bg-[#121212] border-b border-white/10">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Image src="/image.png" alt="Zambia Coat of Arms" width={28} height={28} className="h-7 w-7 object-contain" />
            <span className="font-bold text-sm text-white tracking-tight">Smartcare HIE</span>
            <span className="hidden sm:inline-flex text-[10px] font-mono font-semibold text-[#F5A623] border border-[#F5A623]/30 bg-[#F5A623]/10 px-2 py-0.5 rounded">
              API DOCS
            </span>
          </div>
          <nav className="flex items-center gap-2">
            <Link href="/docs/authentication" className="px-3 py-1.5 text-sm text-white/70 hover:text-white transition-colors">
              Reference
            </Link>
            <Link href="/docs/sandbox" className="px-3 py-1.5 text-sm text-white/70 hover:text-white transition-colors">
              Sandbox
            </Link>
            <a
              href={PORTAL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-2 px-4 py-2 text-sm font-semibold bg-[#F5A623] text-[#121212] rounded-lg hover:bg-[#e09820] transition-colors"
            >
              Developer Portal
            </a>
          </nav>
        </div>
      </header>

      {/* ── Hero ── */}
      <section className="relative bg-[#121212] px-6 pt-24 pb-20 overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: "linear-gradient(#F5A623 1px, transparent 1px), linear-gradient(90deg, #F5A623 1px, transparent 1px)",
            backgroundSize: "56px 56px",
          }}
        />
        <div className="relative max-w-6xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <div className="inline-flex items-center gap-2 bg-[#2DCCB0]/10 border border-[#2DCCB0]/20 text-[#2DCCB0] text-xs font-semibold px-3 py-1.5 rounded-full mb-8">
              <span className="h-1.5 w-1.5 rounded-full bg-[#2DCCB0] animate-pulse" />
              API v1.0 · Live
            </div>
            <h1 className="text-5xl lg:text-[3.5rem] font-bold text-white leading-[1.05] tracking-tight mb-6">
              Build on the{" "}
              <span className="italic font-serif text-[#F5A623]">national</span>
              {" "}health exchange.
            </h1>
            <p className="text-lg text-white/60 leading-relaxed mb-10 max-w-lg">
              The Smartcare HIE API gives your health system a single, secure interface to exchange
              patient records, lab results, and supply chain data across Zambia&apos;s connected facilities.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                href="/docs/authentication"
                className="inline-flex items-center gap-2 bg-[#F5A623] text-[#121212] text-sm font-bold px-6 py-3 rounded-lg hover:bg-[#e09820] transition-colors"
              >
                Get started <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/docs/sandbox"
                className="inline-flex items-center gap-2 border border-white/20 text-white text-sm font-semibold px-6 py-3 rounded-lg hover:bg-white/10 transition-colors"
              >
                <Terminal className="h-4 w-4" /> Try the sandbox
              </Link>
            </div>
          </div>

          {/* Code teaser */}
          <div className="hidden lg:block bg-[#0d1117] rounded-2xl border border-white/10 overflow-hidden">
            <div className="flex items-center gap-1.5 px-4 py-3 border-b border-white/10">
              <span className="h-3 w-3 rounded-full bg-[#EF4D3E]/70" />
              <span className="h-3 w-3 rounded-full bg-[#F5A623]/70" />
              <span className="h-3 w-3 rounded-full bg-[#2DCCB0]/70" />
              <span className="ml-3 text-xs text-white/30 font-mono">quickstart.js</span>
            </div>
            <pre className="p-6 text-xs font-mono text-white/70 leading-relaxed overflow-x-auto">
              {QUICKSTART_CODE}
            </pre>
          </div>
        </div>
      </section>

      {/* ── Base URL strip ── */}
      <div className="bg-[#F7F7F7] border-b border-[#E5E7EB]">
        <div className="max-w-6xl mx-auto px-6 py-4 flex flex-col sm:flex-row sm:items-center gap-3">
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#6B7280] shrink-0">Base URL</span>
          <code className="text-sm font-mono text-[#121212] bg-white border border-[#E5E7EB] px-3 py-1.5 rounded-lg">
            https://api.hie-smartcare.co.zm
          </code>
          <span className="text-xs text-[#6B7280]">
            · Sandbox endpoints append a{" "}
            <code className="font-mono text-[#F5A623]">/sandbox</code> path suffix.
          </span>
        </div>
      </div>

      {/* ── Quick Start ── */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <p className="text-[10px] font-bold uppercase tracking-widest text-[#F5A623] mb-3">Quick Start</p>
        <h2 className="text-3xl font-bold text-[#121212] tracking-tight mb-12">
          Up and running in <span className="italic font-serif">three steps</span>
        </h2>
        <div className="grid sm:grid-cols-3 gap-6">
          {STEPS.map(({ step, icon: Icon, accent, title, body, href, label }) => (
            <div key={step} className="relative rounded-2xl border border-[#E5E7EB] bg-white p-7 hover:shadow-md transition-shadow group">
              <div className="flex items-start justify-between mb-6">
                <div className="h-10 w-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${accent}18` }}>
                  <Icon className="h-5 w-5" style={{ color: accent }} />
                </div>
                <span className="text-[11px] font-mono font-bold text-[#E5E7EB]">{step}</span>
              </div>
              <h3 className="font-bold text-[#121212] mb-2">{title}</h3>
              <p className="text-sm text-[#6B7280] leading-relaxed mb-5">{body}</p>
              <a
                href={href}
                target={href.startsWith("http") ? "_blank" : undefined}
                rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                className="inline-flex items-center gap-1.5 text-xs font-semibold group-hover:gap-2.5 transition-all"
                style={{ color: accent }}
              >
                {label} <ChevronRight className="h-3.5 w-3.5" />
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* ── API Sections ── */}
      <section className="bg-[#F7F7F7] border-t border-[#E5E7EB] px-6 py-20">
        <div className="max-w-6xl mx-auto">
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#F5A623] mb-3">API Reference</p>
          <h2 className="text-3xl font-bold text-[#121212] tracking-tight mb-12">
            Everything you need to <span className="italic font-serif">integrate</span>
          </h2>
          <div className="grid sm:grid-cols-2 gap-6">
            <Link
              href="/docs/authentication"
              className="group flex items-start gap-5 rounded-2xl border border-[#E5E7EB] bg-white p-7 hover:border-[#F5A623]/40 hover:shadow-md transition-all"
            >
              <div className="h-11 w-11 rounded-xl bg-[#F5A623]/10 flex items-center justify-center shrink-0">
                <Key className="h-5 w-5 text-[#F5A623]" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2.5 mb-1.5">
                  <h3 className="font-bold text-[#121212]">Authentication</h3>
                  <span className="text-[10px] font-mono bg-[#F7F7F7] border border-[#E5E7EB] text-[#6B7280] px-1.5 py-0.5 rounded">1 endpoint</span>
                </div>
                <p className="text-sm text-[#6B7280] leading-relaxed mb-4">
                  Exchange your Client ID and Client Secret for a time-limited Bearer token using the client credentials grant.
                </p>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F5A623] group-hover:gap-2.5 transition-all">
                  View docs <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>

            <Link
              href="/docs/clients"
              className="group flex items-start gap-5 rounded-2xl border border-[#E5E7EB] bg-white p-7 hover:border-[#2DCCB0]/40 hover:shadow-md transition-all"
            >
              <div className="h-11 w-11 rounded-xl bg-[#2DCCB0]/10 flex items-center justify-center shrink-0">
                <Users className="h-5 w-5 text-[#2DCCB0]" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2.5 mb-1.5">
                  <h3 className="font-bold text-[#121212]">Clients</h3>
                  <span className="text-[10px] font-mono bg-[#F7F7F7] border border-[#E5E7EB] text-[#6B7280] px-1.5 py-0.5 rounded">4 endpoints</span>
                </div>
                <p className="text-sm text-[#6B7280] leading-relaxed mb-4">
                  Register new patient records and search across facilities. Sandbox endpoints available for testing without touching live data.
                </p>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2DCCB0] group-hover:gap-2.5 transition-all">
                  View docs <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>

            <Link
              href="/docs/sandbox"
              className="group flex items-start gap-5 rounded-2xl border border-[#E5E7EB] bg-white p-7 hover:border-[#1C2340]/30 hover:shadow-md transition-all sm:col-span-2"
            >
              <div className="h-11 w-11 rounded-xl bg-[#1C2340]/8 flex items-center justify-center shrink-0">
                <Terminal className="h-5 w-5 text-[#1C2340]" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2.5 mb-1.5">
                  <h3 className="font-bold text-[#121212]">Interactive API Explorer</h3>
                  <span className="text-[10px] font-mono bg-[#F5A623]/10 border border-[#F5A623]/20 text-[#F5A623] px-1.5 py-0.5 rounded font-semibold">SANDBOX</span>
                </div>
                <p className="text-sm text-[#6B7280] leading-relaxed mb-4">
                  Use your TEST credentials from the Developer Portal to make live requests against sandbox endpoints directly in the browser.
                </p>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#121212] group-hover:gap-2.5 transition-all">
                  Open sandbox <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-[#E5E7EB] bg-white">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <p className="text-xs text-[#6B7280]">© {new Date().getFullYear()} Tuso Business Dynamics. All rights reserved</p>
          </div>
          <p className="text-xs font-mono text-[#6B7280]">v1.0</p>
        </div>
      </footer>
    </div>
  );
}
