import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowLeft, AlertTriangle } from "lucide-react";
import { MethodBadge } from "@/components/method-badge";
import { CodeBlock } from "@/components/code-block";
import { SchemaTable } from "@/components/schema-table";
import { OnThisPage } from "@/components/on-this-page";
import type { SchemaField } from "@/components/schema-table";

export const metadata: Metadata = {
  title: "Clients — Smartcare HIE API Docs",
};

// ── Schema definitions ────────────────────────────────────────────────────────

const REGISTER_BODY: SchemaField[] = [
  { name: "mflCode",     type: "string",       required: true,  description: "Master Facility List code of the registering facility." },
  { name: "firstName",   type: "string",       required: true,  description: "Patient's first name." },
  { name: "lastName",    type: "string",       required: true,  description: "Patient's last name." },
  { name: "dateOfBirth", type: "string (date)", required: true,  description: "Date of birth in yyyy-MM-dd format, e.g. 1990-01-15." },
  { name: "sex",         type: "string",       required: true,  description: 'Patient sex. "M" for male or "F" for female.' },
  { name: "hmisCode",    type: "string",       required: false, description: "HMIS facility code (optional)." },
  { name: "nrcNumber",   type: "string",       required: false, description: "National Registration Card number (optional)." },
];

const SEARCH_PARAMS: SchemaField[] = [
  { name: "firstName",   type: "string",       required: false, description: "First name — supports fuzzy matching." },
  { name: "lastName",    type: "string",       required: false, description: "Last name — supports fuzzy matching." },
  { name: "dateOfBirth", type: "string (date)", required: false, description: "Date of birth filter in yyyy-MM-dd format." },
  { name: "sex",         type: "string",       required: false, description: '"M" or "F".' },
  { name: "nrcNumber",   type: "string",       required: false, description: "National Registration Card number." },
  { name: "patientId",   type: "string",       required: false, description: "HIE-assigned patient identifier." },
  { name: "mflCode",     type: "string",       required: false, description: "Filter by MFL facility code." },
  { name: "hmisCode",    type: "string",       required: false, description: "Filter by HMIS facility code." },
  { name: "page",        type: "integer",      required: false, description: "Zero-based page number. Default: 0." },
  { name: "size",        type: "integer",      required: false, description: "Results per page. Default: 20." },
];

const SEARCH_RESPONSE: SchemaField[] = [
  { name: "content",       type: "array<PatientProfile>", description: "Array of matching patient records." },
  { name: "totalElements", type: "integer",               description: "Total number of records matching the query." },
  { name: "totalPages",    type: "integer",               description: "Total number of pages at the current page size." },
  { name: "page",          type: "integer",               description: "Current zero-based page index." },
  { name: "size",          type: "integer",               description: "Number of records per page." },
];

const PATIENT_PROFILE: SchemaField[] = [
  { name: "patientUuid",          type: "string (uuid)",     description: "HIE-assigned unique patient identifier." },
  { name: "patientId",            type: "string",            description: "System patient identifier." },
  { name: "firstName",            type: "string",            description: "Patient's first name." },
  { name: "lastName",             type: "string",            description: "Patient's last name." },
  { name: "dateOfBirth",          type: "string (date)",     description: "Date of birth." },
  { name: "sex",                   type: "string",            description: '"M" or "F".' },
  { name: "nrcNumber",            type: "string",            description: "National Registration Card number (if provided)." },
  { name: "mflCode",              type: "string",            description: "MFL code of the registering facility." },
  { name: "hmisCode",             type: "string",            description: "HMIS code of the registering facility." },
  { name: "registrationDateTime", type: "string (datetime)", description: "ISO 8601 timestamp of when the record was registered." },
  { name: "sendingApplication",   type: "string",            description: "Identifier of the system that sent the record." },
  { name: "receivingApplication", type: "string",            description: "Identifier of the receiving system." },
  { name: "messageId",            type: "string",            description: "Unique message identifier." },
  { name: "messageType",          type: "string",            description: "HL7 message type code." },
  { name: "messageTimestamp",     type: "string (datetime)", description: "Timestamp from the originating message." },
];

// ── Code examples ─────────────────────────────────────────────────────────────

const registerCurl = `curl -X POST "https://api.hie-smartcare.co.zm/api/v1/clients" \\
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{
    "mflCode": "14836",
    "firstName": "Amara",
    "lastName": "Banda",
    "dateOfBirth": "1990-04-22",
    "sex": "F",
    "nrcNumber": "123456/78/9"
  }'`;

const registerSandboxCurl = `curl -X POST "https://api.hie-smartcare.co.zm/api/v1/clients/sandbox" \\
  -H "Authorization: Bearer YOUR_SANDBOX_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{
    "mflCode": "14836",
    "firstName": "Amara",
    "lastName": "Banda",
    "dateOfBirth": "1990-04-22",
    "sex": "F",
    "nrcNumber": "123456/78/9"
  }'`;

const registerJs = `const response = await fetch("https://api.hie-smartcare.co.zm/api/v1/clients", {
  method: "POST",
  headers: {
    "Authorization": \`Bearer \${accessToken}\`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    mflCode: "14836",
    firstName: "Amara",
    lastName: "Banda",
    dateOfBirth: "1990-04-22",
    sex: "F",
    nrcNumber: "123456/78/9",
  }),
});

// Returns 202 Accepted — registration is processed asynchronously
console.log(response.status); // 202`;

const searchCurl = `curl "https://api.hie-smartcare.co.zm/api/v1/clients?firstName=Amara&mflCode=14836&page=0&size=10" \\
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"`;

const searchSandboxCurl = `curl "https://api.hie-smartcare.co.zm/api/v1/clients/sandbox?firstName=Amara&mflCode=14836" \\
  -H "Authorization: Bearer YOUR_SANDBOX_TOKEN"`;

const searchJs = `const params = new URLSearchParams({
  firstName: "Amara",
  mflCode: "14836",
  page: "0",
  size: "10",
});

const response = await fetch(
  \`https://api.hie-smartcare.co.zm/api/v1/clients?\${params}\`,
  { headers: { Authorization: \`Bearer \${accessToken}\` } }
);

const data = await response.json();
// data.content → PatientProfile[]
// data.totalElements → total matching records`;

const searchResponse = `{
  "content": [
    {
      "patientUuid": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
      "patientId": "P-00123",
      "firstName": "Amara",
      "lastName": "Banda",
      "dateOfBirth": "1990-04-22",
      "sex": "F",
      "nrcNumber": "123456/78/9",
      "mflCode": "14836",
      "registrationDateTime": "2025-11-01T09:34:21Z",
      "sendingApplication": "OpenMRS",
      "messageType": "ADT^A04"
    }
  ],
  "totalElements": 1,
  "totalPages": 1,
  "page": 0,
  "size": 10
}`;

// ── TOC ───────────────────────────────────────────────────────────────────────

const TOC = [
  {
    id: "register",      label: "Register a Client",
    children: [
      { id: "register-endpoints", label: "Endpoints" },
      { id: "register-body",      label: "Request Body" },
      { id: "register-response",  label: "Response" },
      { id: "register-examples",  label: "Examples" },
    ],
  },
  {
    id: "search",        label: "Search Clients",
    children: [
      { id: "search-endpoints", label: "Endpoints" },
      { id: "search-params",    label: "Query Parameters" },
      { id: "search-response",  label: "Response Schema" },
      { id: "search-examples",  label: "Examples" },
    ],
  },
];

// ── Page ─────────────────────────────────────────────────────────────────────

export default function ClientsPage() {
  return (
    <div className="flex gap-12 max-w-5xl mx-auto px-8 py-12">

      {/* ── Main content ── */}
      <article className="flex-1 min-w-0">

        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-xs text-[#6B7280] mb-8">
          <Link href="/" className="hover:text-[#121212] transition-colors">Docs</Link>
          <span>/</span>
          <span className="hover:text-[#121212] transition-colors">API Reference</span>
          <span>/</span>
          <span className="text-[#121212] font-medium">Clients</span>
        </nav>

        {/* Page title */}
        <div className="border-b border-[#E5E7EB] pb-8 mb-10">
          <h1 className="text-4xl font-bold text-[#121212] tracking-tight mb-4">Clients</h1>
          <p className="text-base text-[#6B7280] leading-relaxed max-w-2xl">
            The Clients API lets you <strong className="text-[#121212] font-semibold">register</strong> new patient records
            and <strong className="text-[#121212] font-semibold">search</strong> across all facilities connected to the HIE.
            All requests require a valid Bearer token in the{" "}
            <code className="text-xs font-mono bg-[#F7F7F7] border border-[#E5E7EB] px-1.5 py-0.5 rounded">Authorization</code> header.
          </p>
        </div>

        {/* Sandbox callout */}
        <div className="flex gap-4 border-l-4 border-[#FFC83D] bg-[#FFC83D]/8 rounded-r-xl px-5 py-4 mb-10">
          <AlertTriangle className="h-4 w-4 text-[#d4a020] shrink-0 mt-0.5" />
          <div className="text-sm text-[#374151] leading-relaxed">
            <strong className="text-[#121212] font-semibold">Sandbox endpoints available.</strong>{" "}
            Use <code className="font-mono text-xs text-[#d4a020]">/api/v1/clients/sandbox</code> with
            your sandbox credentials. Sandbox registrations are stored temporarily (24 hours) and never touch live patient data.
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════════════════════ */}
        {/* Register a Client                                                   */}
        {/* ═══════════════════════════════════════════════════════════════════ */}
        <section id="register" className="mb-14">
          <h2 className="text-xl font-bold text-[#121212] mb-2">Register a Client</h2>
          <p className="text-sm text-[#6B7280] mb-8 leading-relaxed">
            Publishes a new client registration event to the HIE. Registration is processed
            asynchronously — the API returns <strong className="text-[#121212]">202 Accepted</strong> immediately,
            meaning the record has been queued. It will be searchable once processed by the HIE.
          </p>

          {/* Endpoints */}
          <div id="register-endpoints" className="mb-8">
            <h3 className="text-xs font-bold text-[#6B7280] uppercase tracking-widest mb-3">Endpoints</h3>
            <div className="space-y-3">
              <div>
                <p className="text-[10px] font-bold text-[#6B7280] uppercase tracking-wider mb-1.5">Production</p>
                <div className="flex items-center gap-3 rounded-xl px-4 py-3 font-mono overflow-x-auto" style={{ backgroundColor: "#0d1117" }}>
                  <MethodBadge method="POST" />
                  <span className="text-sm text-white/75 whitespace-nowrap">/api/v1/clients</span>
                </div>
              </div>
              <div>
                <p className="text-[10px] font-bold text-[#6B7280] uppercase tracking-wider mb-1.5">Sandbox</p>
                <div className="flex items-center gap-3 rounded-xl px-4 py-3 font-mono overflow-x-auto" style={{ backgroundColor: "#0d1117" }}>
                  <MethodBadge method="POST" />
                  <span className="text-sm text-white/75 whitespace-nowrap">/api/v1/clients/sandbox</span>
                </div>
              </div>
            </div>
          </div>

          {/* Request Body */}
          <div id="register-body" className="mb-8">
            <h3 className="text-xs font-bold text-[#6B7280] uppercase tracking-widest mb-3 flex items-center gap-2">
              <span className="h-3 w-0.5 rounded-full bg-[#F5A623]" /> Request Body
            </h3>
            <SchemaTable fields={REGISTER_BODY} />
          </div>

          {/* Response */}
          <div id="register-response" className="mb-8">
            <h3 className="text-xs font-bold text-[#6B7280] uppercase tracking-widest mb-3 flex items-center gap-2">
              <span className="h-3 w-0.5 rounded-full bg-[#2DCCB0]" /> Response{" "}
              <span className="font-mono font-normal normal-case tracking-normal">202 Accepted</span>
            </h3>
            <div className="flex gap-4 border-l-4 border-[#2DCCB0] bg-[#2DCCB0]/5 rounded-r-xl px-5 py-4 text-sm text-[#374151] leading-relaxed">
              An empty body with HTTP 202 is returned. The registration is queued and processed by the HIE
              asynchronously via Kafka. No polling is needed — the record will be queryable via the search
              endpoint once processed.
            </div>
          </div>

          {/* Examples */}
          <div id="register-examples">
            <h3 className="text-xs font-bold text-[#6B7280] uppercase tracking-widest mb-4 flex items-center gap-2">
              <span className="h-3 w-0.5 rounded-full bg-[#1C2340]" /> Examples
            </h3>
            <div className="space-y-4">
              <div>
                <p className="text-[10px] font-bold text-[#6B7280] uppercase tracking-wider mb-2">Production · cURL</p>
                <CodeBlock code={registerCurl} language="bash" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-[#6B7280] uppercase tracking-wider mb-2">Sandbox · cURL</p>
                <CodeBlock code={registerSandboxCurl} language="bash" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-[#6B7280] uppercase tracking-wider mb-2">JavaScript</p>
                <CodeBlock code={registerJs} language="javascript" />
              </div>
            </div>
          </div>
        </section>

        <div className="border-t border-[#E5E7EB] mb-14" />

        {/* ═══════════════════════════════════════════════════════════════════ */}
        {/* Search Clients                                                      */}
        {/* ═══════════════════════════════════════════════════════════════════ */}
        <section id="search" className="mb-12">
          <h2 className="text-xl font-bold text-[#121212] mb-2">Search Clients</h2>
          <p className="text-sm text-[#6B7280] mb-8 leading-relaxed">
            Query the HIE for patient records using one or more filter parameters. All filters are
            optional — at least one is recommended to narrow results. Name fields support{" "}
            <strong className="text-[#121212]">fuzzy matching</strong> to account for spelling
            variations. Results are paginated.
          </p>

          {/* Endpoints */}
          <div id="search-endpoints" className="mb-8">
            <h3 className="text-xs font-bold text-[#6B7280] uppercase tracking-widest mb-3">Endpoints</h3>
            <div className="space-y-3">
              <div>
                <p className="text-[10px] font-bold text-[#6B7280] uppercase tracking-wider mb-1.5">Production</p>
                <div className="flex items-center gap-3 rounded-xl px-4 py-3 font-mono overflow-x-auto" style={{ backgroundColor: "#0d1117" }}>
                  <MethodBadge method="GET" />
                  <span className="text-sm text-white/75 whitespace-nowrap">/api/v1/clients</span>
                </div>
              </div>
              <div>
                <p className="text-[10px] font-bold text-[#6B7280] uppercase tracking-wider mb-1.5">Sandbox</p>
                <div className="flex items-center gap-3 rounded-xl px-4 py-3 font-mono overflow-x-auto" style={{ backgroundColor: "#0d1117" }}>
                  <MethodBadge method="GET" />
                  <span className="text-sm text-white/75 whitespace-nowrap">/api/v1/clients/sandbox</span>
                  <span className="ml-auto text-xs text-[#FFC83D]/80 font-semibold whitespace-nowrap">Dummy data + test records</span>
                </div>
              </div>
            </div>
          </div>

          {/* Query Parameters */}
          <div id="search-params" className="mb-8">
            <h3 className="text-xs font-bold text-[#6B7280] uppercase tracking-widest mb-3 flex items-center gap-2">
              <span className="h-3 w-0.5 rounded-full bg-[#F5A623]" /> Query Parameters
            </h3>
            <SchemaTable fields={SEARCH_PARAMS} />
          </div>

          {/* Response Schema */}
          <div id="search-response" className="mb-8">
            <h3 className="text-xs font-bold text-[#6B7280] uppercase tracking-widest mb-4 flex items-center gap-2">
              <span className="h-3 w-0.5 rounded-full bg-[#2DCCB0]" /> Response Schema{" "}
              <span className="font-mono font-normal normal-case tracking-normal">200 OK</span>
            </h3>
            <p className="text-xs text-[#6B7280] mb-3">
              Paginated wrapper — <code className="font-mono text-[#F5A623]">PagedClientResponse</code>
            </p>
            <SchemaTable fields={SEARCH_RESPONSE} />
            <p className="text-xs text-[#6B7280] mt-6 mb-3">
              Each item in <code className="font-mono text-[#F5A623]">content</code> — <code className="font-mono text-[#F5A623]">PatientProfile</code>
            </p>
            <SchemaTable fields={PATIENT_PROFILE} />
          </div>

          {/* Examples */}
          <div id="search-examples">
            <h3 className="text-xs font-bold text-[#6B7280] uppercase tracking-widest mb-4 flex items-center gap-2">
              <span className="h-3 w-0.5 rounded-full bg-[#1C2340]" /> Examples
            </h3>
            <div className="space-y-4">
              <div>
                <p className="text-[10px] font-bold text-[#6B7280] uppercase tracking-wider mb-2">Production · cURL</p>
                <CodeBlock code={searchCurl} language="bash" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-[#6B7280] uppercase tracking-wider mb-2">Sandbox · cURL</p>
                <CodeBlock code={searchSandboxCurl} language="bash" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-[#6B7280] uppercase tracking-wider mb-2">JavaScript</p>
                <CodeBlock code={searchJs} language="javascript" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-[#6B7280] uppercase tracking-wider mb-2">Response</p>
                <CodeBlock code={searchResponse} language="json" />
              </div>
            </div>
          </div>
        </section>

        {/* ── Bottom pagination ── */}
        <div className="border-t border-[#E5E7EB] pt-8 flex justify-between gap-4">
          <Link
            href="/docs/authentication"
            className="group flex items-center gap-3 rounded-xl border border-[#E5E7EB] px-5 py-4 hover:border-[#F5A623]/40 hover:shadow-sm transition-all min-w-0"
          >
            <ArrowLeft className="h-4 w-4 text-[#6B7280] group-hover:text-[#F5A623] shrink-0 transition-colors" />
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#6B7280] mb-0.5">Previous</p>
              <p className="text-sm font-semibold text-[#121212] truncate">Authentication</p>
            </div>
          </Link>
          <Link
            href="/docs/sandbox"
            className="group flex items-center gap-3 rounded-xl border border-[#E5E7EB] px-5 py-4 hover:border-[#F5A623]/40 hover:shadow-sm transition-all min-w-0"
          >
            <div className="text-right min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#6B7280] mb-0.5">Next</p>
              <p className="text-sm font-semibold text-[#121212] truncate">API Explorer</p>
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
