import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowLeft, Info } from "lucide-react";
import { MethodBadge } from "@/components/method-badge";
import { CodeBlock } from "@/components/code-block";
import { SchemaTable } from "@/components/schema-table";
import { OnThisPage } from "@/components/on-this-page";
import type { SchemaField } from "@/components/schema-table";

export const metadata: Metadata = {
  title: "Authentication — Smartcare HIE API Docs",
};

// ── Schema ────────────────────────────────────────────────────────────────────

const TOKEN_PARAMS: SchemaField[] = [
  { name: "client_id",     type: "string", required: true, description: "Your API key's Client ID, obtained from the Developer Portal." },
  { name: "client_secret", type: "string", required: true, description: "Your API key's Client Secret, obtained from the Developer Portal." },
  { name: "grant_type",    type: "string", required: true, description: 'Must be exactly "client_credentials".' },
];

const TOKEN_RESPONSE: SchemaField[] = [
  { name: "accessToken", type: "string",  description: "Bearer token to include in the Authorization header of subsequent requests." },
  { name: "expiresIn",   type: "integer", description: "Seconds until the token expires. Tokens are valid for 86 400 seconds (24 hours)." },
  { name: "tokenType",   type: "string",  description: 'Always "Bearer".' },
  { name: "scope",       type: "string",  description: "Space-separated list of scopes granted to this token." },
];

// ── Code examples ─────────────────────────────────────────────────────────────

const curlExample = `curl -X POST "https://api.hie-smartcare.co.zm/api/v1/auth/openid-connect/token?client_id=YOUR_CLIENT_ID&client_secret=YOUR_CLIENT_SECRET&grant_type=client_credentials"`;

const jsExample = `const response = await fetch(
  "https://api.hie-smartcare.co.zm/api/v1/auth/openid-connect/token" +
  "?client_id=YOUR_CLIENT_ID" +
  "&client_secret=YOUR_CLIENT_SECRET" +
  "&grant_type=client_credentials",
  { method: "POST" }
);

const { accessToken } = await response.json();`;

const responseExample = `{
  "accessToken": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expiresIn": 86400,
  "tokenType": "Bearer",
  "scope": "profile email"
}`;

const usageExample = `curl "https://api.hie-smartcare.co.zm/api/v1/clients" \\
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"`;

// ── TOC ───────────────────────────────────────────────────────────────────────

const TOC = [
  { id: "overview",        label: "Overview" },
  {
    id: "endpoint",        label: "Token Endpoint",
    children: [
      { id: "query-parameters", label: "Query Parameters" },
      { id: "response",         label: "Response" },
    ],
  },
  {
    id: "examples",        label: "Code Examples",
    children: [
      { id: "example-curl", label: "cURL" },
      { id: "example-js",   label: "JavaScript" },
    ],
  },
  {
    id: "using-token",     label: "Using the Token",
    children: [
      { id: "token-notes", label: "Key Notes" },
    ],
  },
];

// ── Page ─────────────────────────────────────────────────────────────────────

export default function AuthenticationPage() {
  return (
    <div className="flex gap-12 max-w-5xl mx-auto px-8 py-12">

      {/* ── Main content ── */}
      <article className="flex-1 min-w-0">

        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-xs text-[#6B7280] mb-8">
          <Link href="/" className="hover:text-[#121212] transition-colors">Docs</Link>
          <span>/</span>
          <span className="text-[#121212] font-medium">Authentication</span>
        </nav>

        {/* Page title */}
        <div className="border-b border-[#E5E7EB] pb-8 mb-10">
          <h1 className="text-4xl font-bold text-[#121212] tracking-tight mb-4">
            Authentication
          </h1>
          <p className="text-base text-[#6B7280] leading-relaxed max-w-2xl">
            The Smartcare HIE API uses the <strong className="text-[#121212] font-semibold">OAuth 2.0 Client Credentials</strong> grant
            to issue short-lived Bearer tokens. Exchange your <code className="text-xs font-mono bg-[#F7F7F7] border border-[#E5E7EB] px-1.5 py-0.5 rounded">client_id</code> and{" "}
            <code className="text-xs font-mono bg-[#F7F7F7] border border-[#E5E7EB] px-1.5 py-0.5 rounded">client_secret</code> for
            an access token that is valid for <strong className="text-[#121212]">24 hours</strong>, then include it in every API request.
          </p>
        </div>

        {/* ── Overview ── */}
        <section id="overview" className="mb-12">
          <h2 className="text-xl font-bold text-[#121212] mb-5">Overview</h2>

          {/* Callout — left border style */}
          <div className="flex gap-4 border-l-4 border-[#2DCCB0] bg-[#2DCCB0]/5 rounded-r-xl px-5 py-4 mb-6">
            <Info className="h-4 w-4 text-[#2DCCB0] shrink-0 mt-0.5" />
            <div className="text-sm text-[#374151] leading-relaxed">
              <strong className="text-[#121212] font-semibold">Where do I get credentials?</strong>{" "}
              Sign up on the{" "}
              <Link href="http://localhost:3000" className="font-semibold text-[#2DCCB0] underline underline-offset-2 hover:text-[#25a88e]">
                Developer Portal
              </Link>
              . Sandbox credentials are issued automatically on registration. Production credentials require administrator approval.
            </div>
          </div>

          <p className="text-sm text-[#6B7280] leading-relaxed">
            All three grant parameters are passed as <strong className="text-[#374151]">URL query parameters</strong> — no request body is needed.
            Tokens issued using sandbox credentials only work on <code className="text-xs font-mono text-[#F5A623]">/sandbox</code> endpoints,
            and vice versa for production.
          </p>
        </section>

        {/* ── Token Endpoint ── */}
        <section id="endpoint" className="mb-12">
          <h2 className="text-xl font-bold text-[#121212] mb-2">Token Endpoint</h2>
          <p className="text-sm text-[#6B7280] mb-6 leading-relaxed">
            Exchange a valid <code className="text-xs font-mono text-[#F5A623]">client_id</code> and{" "}
            <code className="text-xs font-mono text-[#F5A623]">client_secret</code> for a Keycloak access token
            using the <code className="text-xs font-mono text-[#374151]">client_credentials</code> grant.
          </p>

          {/* Endpoint bar */}
          <div
            className="flex items-center gap-3 rounded-xl px-4 py-3 mb-8 font-mono overflow-x-auto"
            style={{ backgroundColor: "#0d1117" }}
          >
            <MethodBadge method="POST" />
            <span className="text-sm text-white/75 whitespace-nowrap">
              /api/v1/auth/openid-connect/token
            </span>
          </div>

          {/* Query Parameters */}
          <div id="query-parameters" className="mb-8">
            <h3 className="text-sm font-bold text-[#121212] uppercase tracking-widest mb-3 flex items-center gap-2">
              <span className="h-3.5 w-0.5 rounded-full bg-[#F5A623]" />
              Query Parameters
            </h3>
            <SchemaTable fields={TOKEN_PARAMS} />
          </div>

          {/* Response */}
          <div id="response">
            <h3 className="text-sm font-bold text-[#121212] uppercase tracking-widest mb-3 flex items-center gap-2">
              <span className="h-3.5 w-0.5 rounded-full bg-[#2DCCB0]" />
              Response <span className="font-mono font-normal text-[#6B7280] normal-case tracking-normal">200 OK</span>
            </h3>
            <SchemaTable fields={TOKEN_RESPONSE} />
          </div>
        </section>

        {/* ── Code Examples ── */}
        <section id="examples" className="mb-12">
          <h2 className="text-xl font-bold text-[#121212] mb-6">Code Examples</h2>

          <div id="example-curl" className="mb-6">
            <p className="text-xs font-bold text-[#6B7280] uppercase tracking-widest mb-2">Request · cURL</p>
            <CodeBlock code={curlExample} language="bash" />
          </div>

          <div id="example-js" className="mb-6">
            <p className="text-xs font-bold text-[#6B7280] uppercase tracking-widest mb-2">Request · JavaScript</p>
            <CodeBlock code={jsExample} language="javascript" />
          </div>

          <div>
            <p className="text-xs font-bold text-[#6B7280] uppercase tracking-widest mb-2">Response</p>
            <CodeBlock code={responseExample} language="json" />
          </div>
        </section>

        {/* ── Using the Token ── */}
        <section id="using-token" className="border-t border-[#E5E7EB] pt-10 mb-12">
          <h2 className="text-xl font-bold text-[#121212] mb-3">Using the Token</h2>
          <p className="text-sm text-[#6B7280] leading-relaxed mb-5">
            Pass the token in the{" "}
            <code className="text-xs font-mono bg-[#F7F7F7] border border-[#E5E7EB] px-1.5 py-0.5 rounded">Authorization</code>{" "}
            header on every API request as a Bearer token.
          </p>
          <CodeBlock code={usageExample} language="bash" />

          <div id="token-notes" className="mt-8 space-y-3">
            <h3 className="text-sm font-bold text-[#121212] uppercase tracking-widest mb-4 flex items-center gap-2">
              <span className="h-3.5 w-0.5 rounded-full bg-[#1C2340]" />
              Key Notes
            </h3>
            {[
              {
                accent: "#F5A623",
                title: "Token lifetime",
                body: "Tokens expire after 24 hours (86 400 seconds). Request a new one before expiry by calling the token endpoint again.",
              },
              {
                accent: "#2DCCB0",
                title: "Sandbox vs Production",
                body: "Use your sandbox Client ID & Secret for /sandbox endpoints. Production credentials only work on the live /api/v1/clients endpoints.",
              },
              {
                accent: "#EF4D3E",
                title: "Keep credentials secret",
                body: "Never expose your client_secret in client-side code, public repositories, or logs. Rotate it from the Developer Portal if compromised.",
              },
            ].map(({ accent, title, body }) => (
              <div
                key={title}
                className="flex gap-4 border-l-4 rounded-r-xl px-5 py-4"
                style={{ borderColor: accent, backgroundColor: `${accent}08` }}
              >
                <div>
                  <p className="text-sm font-semibold text-[#121212] mb-0.5">{title}</p>
                  <p className="text-sm text-[#6B7280]">{body}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── Bottom pagination ── */}
        <div className="border-t border-[#E5E7EB] pt-8 flex justify-between gap-4">
          <Link
            href="/"
            className="group flex items-center gap-3 rounded-xl border border-[#E5E7EB] px-5 py-4 hover:border-[#F5A623]/40 hover:shadow-sm transition-all min-w-0"
          >
            <ArrowLeft className="h-4 w-4 text-[#6B7280] group-hover:text-[#F5A623] shrink-0 transition-colors" />
            <div className="text-right min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#6B7280] mb-0.5">Previous</p>
              <p className="text-sm font-semibold text-[#121212] truncate">Overview</p>
            </div>
          </Link>
          <Link
            href="/docs/clients"
            className="group flex items-center gap-3 rounded-xl border border-[#E5E7EB] px-5 py-4 hover:border-[#F5A623]/40 hover:shadow-sm transition-all min-w-0"
          >
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#6B7280] mb-0.5">Next</p>
              <p className="text-sm font-semibold text-[#121212] truncate">Clients API Reference</p>
            </div>
            <ArrowRight className="h-4 w-4 text-[#6B7280] group-hover:text-[#F5A623] shrink-0 transition-colors" />
          </Link>
        </div>
      </article>

      {/* ── On this page TOC ── */}
      <aside className="hidden xl:block w-48 shrink-0">
        <div className="sticky top-8">
          <OnThisPage items={TOC} />
        </div>
      </aside>

    </div>
  );
}
