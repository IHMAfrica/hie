import Link from "next/link"
import Image from "next/image"
import {
  ArrowRight,
  Zap,
  Shield,
  Globe2,
  FlaskConical,
  Package,
  ChevronRight,
  Code2,
  BookOpen,
  LayoutDashboard,
} from "lucide-react"

const PORTAL_URL = process.env.NEXT_PUBLIC_PORTAL_URL ?? "http://localhost:3000"
const DOCS_URL = process.env.NEXT_PUBLIC_DOCS_URL ?? "http://localhost:3002"

// ── Navbar ──────────────────────────────────────────────────────────────────

function Navbar() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#121212] border-b border-white/10">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <Image
            src="/image.png"
            alt="Zambia Coat of Arms"
            width={28}
            height={28}
            className="h-7 w-7 object-contain"
          />
          <span className="text-white font-bold text-sm tracking-tight">Smartcare HIE</span>
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          {[
            { label: "Overview", href: "#overview" },
            { label: "Integrations", href: "#integrations" },
            { label: "Developers", href: "#developers" },
          ].map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-white/70 hover:text-white transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <a
            href={DOCS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:block text-sm font-semibold text-white/80 hover:text-white transition-colors"
          >
            Docs
          </a>
          <a
            href={PORTAL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-[#F5A623] text-[#121212] text-sm font-semibold px-4 py-2 rounded-lg hover:bg-[#e09820] transition-colors"
          >
            Developer Portal
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </header>
  )
}

// ── Hero ─────────────────────────────────────────────────────────────────────

function Hero() {
  return (
    <section className="bg-[#121212] pt-32 pb-24 px-6 overflow-hidden">
      <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
        {/* Left */}
        <div>
          <h1 className="text-5xl lg:text-6xl font-extrabold text-white leading-[1.05] tracking-tight mb-6">
            Healthcare data,{" "}
            <span className="italic font-serif text-[#F5A623]">connected</span>
            {" "}at scale.
          </h1>
          <p className="text-lg text-white/60 leading-relaxed mb-10 max-w-lg">
            The Smartcare HIE is the national Health Information Exchange for Zambia — enabling
            seamless, secure, real-time data sharing between health systems, facilities, and
            clinical programmes.
          </p>
          <div className="flex flex-wrap gap-4">
            <a
              href={DOCS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-white text-[#121212] text-sm font-semibold px-6 py-3 rounded-lg hover:bg-white/90 transition-colors"
            >
              <BookOpen className="h-4 w-4" />
              Explore the Docs
            </a>
            <a
              href={PORTAL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 border border-white/20 text-white text-sm font-semibold px-6 py-3 rounded-lg hover:bg-white/10 transition-colors"
            >
              Get API Access
              <ChevronRight className="h-4 w-4" />
            </a>
          </div>
        </div>

        {/* Right — network diagram */}
        <div className="hidden lg:flex items-center justify-center">
          <HieDiagram />
        </div>
      </div>
    </section>
  )
}

function HieDiagram() {
  return (
    <svg viewBox="0 0 420 340" className="w-full max-w-[420px]" aria-hidden="true">
      {/* Connecting lines */}
      <line x1="210" y1="170" x2="80" y2="80" stroke="#F5A623" strokeWidth="1.5" strokeDasharray="6 4" opacity="0.5" />
      <line x1="210" y1="170" x2="340" y2="80" stroke="#2DCCB0" strokeWidth="1.5" strokeDasharray="6 4" opacity="0.5" />
      <line x1="210" y1="170" x2="80" y2="270" stroke="#2DCCB0" strokeWidth="1.5" strokeDasharray="6 4" opacity="0.5" />
      <line x1="210" y1="170" x2="340" y2="270" stroke="#F5A623" strokeWidth="1.5" strokeDasharray="6 4" opacity="0.5" />

      {/* Center — HIE hub */}
      <circle cx="210" cy="170" r="48" fill="#1a1a1a" stroke="#F5A623" strokeWidth="2" />
      <circle cx="210" cy="170" r="54" fill="none" stroke="#F5A623" strokeWidth="0.5" opacity="0.3" />
      <circle cx="210" cy="170" r="62" fill="none" stroke="#F5A623" strokeWidth="0.5" opacity="0.15" />
      <text x="210" y="164" textAnchor="middle" fill="#F5A623" fontSize="10" fontWeight="700" letterSpacing="0">SMARTCARE</text>
      <text x="210" y="180" textAnchor="middle" fill="white" fontSize="10" fontWeight="600">HIE</text>

      {/* Node: eLMIS */}
      <circle cx="80" cy="80" r="36" fill="#1C2340" stroke="#2DCCB0" strokeWidth="1.5" />
      <text x="80" y="76" textAnchor="middle" fill="#2DCCB0" fontSize="8.5" fontWeight="700">eLMIS</text>
      <text x="80" y="90" textAnchor="middle" fill="white" fontSize="7.5" opacity="0.7">Pharmacy</text>

      {/* Node: LIS */}
      <circle cx="340" cy="80" r="36" fill="#1C2340" stroke="#F5A623" strokeWidth="1.5" />
      <text x="340" y="76" textAnchor="middle" fill="#F5A623" fontSize="8.5" fontWeight="700">DISA</text>
      <text x="340" y="90" textAnchor="middle" fill="white" fontSize="7.5" opacity="0.7">Laboratory</text>

      {/* Node: Facilities */}
      <circle cx="80" cy="270" r="36" fill="#1C2340" stroke="#2DCCB0" strokeWidth="1.5" />
      <text x="80" y="266" textAnchor="middle" fill="#2DCCB0" fontSize="8" fontWeight="700">CarePro</text>
      <text x="80" y="280" textAnchor="middle" fill="white" fontSize="7.5" opacity="0.7">Health Sites</text>

      {/* Node: MoH Systems */}
      <circle cx="340" cy="270" r="36" fill="#1C2340" stroke="#F5A623" strokeWidth="1.5" />
      <text x="340" y="262" textAnchor="middle" fill="#F5A623" fontSize="8" fontWeight="700">Monitoring</text>
      <text x="340" y="275" textAnchor="middle" fill="white" fontSize="7.5" opacity="0.7">Systems</text>
      <text x="340" y="287" textAnchor="middle" fill="white" fontSize="7.5" opacity="0.7">&amp; Reports</text>
    </svg>
  )
}

// ── Overview ─────────────────────────────────────────────────────────────────

function OverviewSection() {
  const pillars = [
    {
      icon: Globe2,
      color: "text-[#F5A623]",
      bg: "bg-[#F5A623]/10",
      title: "Interoperability",
      description:
        "Bridges siloed health systems using open standards, enabling data to flow freely and securely between facilities and programmes across the country.",
    },
    {
      icon: Zap,
      color: "text-[#2DCCB0]",
      bg: "bg-[#2DCCB0]/10",
      title: "Real-time exchange",
      description:
        "Clinical and logistical data is available in real time — from laboratory results to medicine stock levels — so decisions are made on accurate, current information.",
    },
    {
      icon: Shield,
      color: "text-[#F5A623]",
      bg: "bg-[#F5A623]/10",
      title: "Secure by design",
      description:
        "End-to-end encryption, token-based authentication, and role-scoped access controls ensure patient data is protected at every point of exchange.",
    },
  ]

  return (
    <section id="overview" className="bg-white py-24 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <p className="text-xs font-bold uppercase tracking-widest text-[#F5A623] mb-3">What is Smartcare HIE</p>
          <h2 className="text-4xl lg:text-5xl font-extrabold text-[#121212] tracking-tight leading-tight mb-5">
            One platform for{" "}
            <span className="italic font-serif text-[#2DCCB0]">all</span>
            {" "}health data
          </h2>
          <p className="text-lg text-[#6B7280] max-w-2xl mx-auto leading-relaxed">
            The Smartcare Health Information Exchange acts as the central nervous system of Zambia's
            digital health infrastructure — coordinating data between systems so care teams always
            have what they need.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {pillars.map((pillar) => {
            const Icon = pillar.icon
            return (
              <div
                key={pillar.title}
                className="bg-white rounded-2xl border border-[#E5E7EB] p-7 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${pillar.bg} mb-5`}>
                  <Icon className={`h-5 w-5 ${pillar.color}`} />
                </div>
                <h3 className="text-lg font-bold text-[#121212] mb-2">{pillar.title}</h3>
                <p className="text-sm text-[#6B7280] leading-relaxed">{pillar.description}</p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

// ── Integrations ─────────────────────────────────────────────────────────────

function IntegrationsSection() {
  return (
    <section id="integrations" className="bg-[#F7F7F7] py-24 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-20">
          <p className="text-xs font-bold uppercase tracking-widest text-[#F5A623] mb-3">Current Integrations</p>
          <h2 className="text-4xl lg:text-5xl font-extrabold text-[#121212] tracking-tight leading-tight mb-5">
            Powering healthcare{" "}
            <span className="italic font-serif">integrations</span>
          </h2>
          <p className="text-lg text-[#6B7280] max-w-xl mx-auto">
            Smartcare HIE currently bridges two mission-critical health programmes in Zambia,
            with more integrations on the way.
          </p>
        </div>

        <div className="space-y-8">
          {/* eLMIS */}
          <div className="bg-white rounded-2xl border border-[#E5E7EB] overflow-hidden shadow-sm">
            <div className="grid lg:grid-cols-2">
              <div className="p-10 lg:p-14 flex flex-col justify-center">
                <div className="inline-flex items-center gap-2 bg-[#2DCCB0]/10 text-[#2DCCB0] text-xs font-bold px-3 py-1.5 rounded-full mb-6 w-fit">
                  <Package className="h-3.5 w-3.5" />
                  Pharmacy & Supply Chain
                </div>
                <h3 className="text-3xl font-extrabold text-[#121212] tracking-tight mb-4">
                  eLMIS Integration
                </h3>
                <p className="text-[#6B7280] leading-relaxed mb-6">
                  The Electronic Logistics Management Information System (eLMIS) integration
                  connects pharmaceutical supply chain data with the HIE — ensuring medicine
                  availability, consumption, and stock levels are visible across all facilities
                  in real time.
                </p>
                <ul className="space-y-2.5 mb-8">
                  {[
                    "Real-time stock visibility across facilities",
                    "Medicine consumption and dispensing data",
                    "Supply chain reporting and analytics",
                    "Expiry and wastage tracking",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-[#374151]">
                      <span className="mt-0.5 h-4 w-4 rounded-full bg-[#2DCCB0]/15 flex items-center justify-center shrink-0">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#2DCCB0]" />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="bg-[#1C2340] flex items-center justify-center p-10 min-h-[280px]">
                <ElmisVisual />
              </div>
            </div>
          </div>

          {/* LIS */}
          <div className="bg-white rounded-2xl border border-[#E5E7EB] overflow-hidden shadow-sm">
            <div className="grid lg:grid-cols-2">
              <div className="bg-[#121212] flex items-center justify-center p-10 min-h-[280px] lg:order-first order-last">
                <LisVisual />
              </div>
              <div className="p-10 lg:p-14 flex flex-col justify-center">
                <div className="inline-flex items-center gap-2 bg-[#F5A623]/10 text-[#F5A623] text-xs font-bold px-3 py-1.5 rounded-full mb-6 w-fit">
                  <FlaskConical className="h-3.5 w-3.5" />
                  Laboratory Services
                </div>
                <h3 className="text-3xl font-extrabold text-[#121212] tracking-tight mb-4">
                  DISA Integration
                </h3>
                <p className="text-[#6B7280] leading-relaxed mb-6">
                  The DISA  integration routes diagnostic test
                  orders from health facilities to the appropriate Disa laboratories — and delivers
                  results back to clinicians, closing the loop on patient care with speed and
                  accuracy.
                </p>
                <ul className="space-y-2.5 mb-8">
                  {[
                    "Electronic test order routing to labs",
                    "Real-time result delivery to facilities",
                    "Lab assignment and facility mapping",
                    "Order status tracking end-to-end",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-[#374151]">
                      <span className="mt-0.5 h-4 w-4 rounded-full bg-[#F5A623]/15 flex items-center justify-center shrink-0">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#F5A623]" />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function ElmisVisual() {
  return (
    <svg viewBox="0 0 280 200" className="w-full max-w-[280px]" aria-hidden="true">
      {/* Stock bars */}
      {[
        { x: 30, h: 120, color: "#2DCCB0", label: "Facility A" },
        { x: 90, h: 80, color: "#2DCCB0", label: "Facility B" },
        { x: 150, h: 140, color: "#F5A623", label: "Facility C" },
        { x: 210, h: 60, color: "#2DCCB0", label: "Facility D" },
      ].map((bar) => (
        <g key={bar.x}>
          <rect x={bar.x} y={170 - bar.h} width="40" height={bar.h} rx="4" fill={bar.color} opacity="0.85" />
          <text x={bar.x + 20} y="190" textAnchor="middle" fill="white" fontSize="8" opacity="0.6">{bar.label}</text>
        </g>
      ))}
      {/* Trend line */}
      <polyline points="50,80 110,110 170,52 230,128" fill="none" stroke="#F5A623" strokeWidth="2" strokeDasharray="4 3" />
      <text x="140" y="20" textAnchor="middle" fill="white" fontSize="11" fontWeight="600" opacity="0.9">Stock Levels</text>
    </svg>
  )
}

function LisVisual() {
  return (
    <svg viewBox="0 0 280 200" className="w-full max-w-[280px]" aria-hidden="true">
      {/* Flow: Facility → HIE → Lab → Result */}
      {[
        { x: 20, label: "Facility", sub: "Order", color: "#F5A623" },
        { x: 100, label: "HIE", sub: "Routes", color: "white" },
        { x: 180, label: "Lab", sub: "Processes", color: "#F5A623" },
      ].map((node, i) => (
        <g key={node.x}>
          <rect x={node.x} y={70} width={60} height={60} rx="10" fill="rgba(255,255,255,0.08)" stroke={node.color} strokeWidth="1.5" />
          <text x={node.x + 30} y={96} textAnchor="middle" fill={node.color} fontSize="9" fontWeight="700">{node.label}</text>
          <text x={node.x + 30} y={111} textAnchor="middle" fill="white" fontSize="8" opacity="0.6">{node.sub}</text>
          {i < 2 && (
            <polyline points={`${node.x + 62},100 ${node.x + 98},100`} fill="none" stroke="#F5A623" strokeWidth="1.5" markerEnd="url(#arr)" opacity="0.7" />
          )}
        </g>
      ))}
      {/* Return arrow */}
      <path d="M240,140 Q140,170 40,140" fill="none" stroke="#2DCCB0" strokeWidth="1.5" strokeDasharray="5 3" />
      <text x="140" y="185" textAnchor="middle" fill="#2DCCB0" fontSize="8.5" fontWeight="600">Results returned to facility</text>
      <text x="140" y="38" textAnchor="middle" fill="white" fontSize="11" fontWeight="600" opacity="0.9">Test Order Routing</text>
    </svg>
  )
}

// ── Developer section ─────────────────────────────────────────────────────────

function DeveloperSection() {
  const codeSnippet = `// Authenticate with Smartcare HIE
const response = await fetch(
  "/api/v1/auth/openid-connect/token",
  {
    method: "POST",
    body: JSON.stringify({
      client_id: "your-client-id",
      client_secret: "your-secret",
      grant_type: "client_credentials",
    }),
  }
);

const { access_token } = await response.json();

// Query LIS order status
const orders = await fetch(
  "/api/v1/lis-service/order-status",
  { headers: { Authorization: \`Bearer \${access_token}\` } }
);`

  return (
    <section id="developers" className="bg-[#1C2340] py-24 px-6">
      <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
        {/* Left */}
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#2DCCB0] mb-4">For Developers</p>
          <h2 className="text-4xl font-extrabold text-white tracking-tight leading-tight mb-6">
            Integrate in{" "}
            <span className="italic font-serif text-[#F5A623]">minutes</span>,<br />
            not months.
          </h2>
          <p className="text-white/60 leading-relaxed mb-8">
            Smartcare HIE exposes a clean REST API secured with OAuth2 client credentials.
            Get your API keys from the Developer Portal and start exchanging health data
            with a few lines of code.
          </p>
          <div className="space-y-4 mb-10">
            {[
              { icon: Code2, color: "text-[#2DCCB0]", title: "REST API", desc: "Standard HTTP + JSON. No proprietary SDKs required." },
              { icon: Shield, color: "text-[#F5A623]", title: "OAuth2 secured", desc: "Client credentials flow with scoped access tokens." },
              { icon: BookOpen, color: "text-[#2DCCB0]", title: "Full documentation", desc: "Interactive API explorer with live request testing." },
            ].map((item) => {
              const Icon = item.icon
              return (
                <div key={item.title} className="flex items-start gap-4">
                  <div className="mt-0.5 shrink-0">
                    <Icon className={`h-5 w-5 ${item.color}`} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{item.title}</p>
                    <p className="text-sm text-white/50">{item.desc}</p>
                  </div>
                </div>
              )
            })}
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href={DOCS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#F5A623] text-[#121212] text-sm font-semibold px-5 py-2.5 rounded-lg hover:bg-[#e09820] transition-colors"
            >
              <BookOpen className="h-4 w-4" />
              Read the docs
            </a>
            <a
              href={PORTAL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 border border-white/20 text-white text-sm font-semibold px-5 py-2.5 rounded-lg hover:bg-white/10 transition-colors"
            >
              <LayoutDashboard className="h-4 w-4" />
              Developer Portal
            </a>
          </div>
        </div>

        {/* Right — code block */}
        <div className="bg-[#0d1117] rounded-2xl border border-white/10 overflow-hidden">
          <div className="flex items-center gap-1.5 px-4 py-3 border-b border-white/10">
            <span className="h-3 w-3 rounded-full bg-[#EF4D3E]/70" />
            <span className="h-3 w-3 rounded-full bg-[#F5A623]/70" />
            <span className="h-3 w-3 rounded-full bg-[#2DCCB0]/70" />
            <span className="ml-3 text-xs text-white/30 font-mono">hie-quickstart.js</span>
          </div>
          <pre className="p-6 overflow-x-auto text-xs leading-relaxed font-mono">
            {codeSnippet.split("\n").map((line, i) => (
              <div key={i} className="flex">
                <span className="w-7 shrink-0 text-white/20 select-none text-right mr-4">{i + 1}</span>
                <span className={
                  line.trim().startsWith("//")
                    ? "text-[#546E7A]"
                    : line.includes('"') || line.includes("`") || line.includes("'")
                    ? "text-white/80"
                    : "text-white/70"
                }>
                  {line}
                </span>
              </div>
            ))}
          </pre>
        </div>
      </div>
    </section>
  )
}

// ── CTA Banner ────────────────────────────────────────────────────────────────

function CtaBanner() {
  return (
    <section className="bg-[#EF4D3E] py-20 px-6">
      <div className="max-w-3xl mx-auto text-center">
        <h2 className="text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight mb-5">
          Ready to{" "}
          <span className="italic font-serif">integrate</span>?
        </h2>
        
        <div className="flex flex-wrap justify-center gap-4">
          <a
            href={PORTAL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-white text-[#EF4D3E] text-sm font-bold px-7 py-3.5 rounded-lg hover:bg-white/90 transition-colors"
          >
            Get API credentials
            <ArrowRight className="h-4 w-4" />
          </a>
          <a
            href={DOCS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 border-2 border-white text-white text-sm font-bold px-7 py-3.5 rounded-lg hover:bg-white/10 transition-colors"
          >
            Browse the docs
          </a>
        </div>
      </div>
    </section>
  )
}

// ── Footer ────────────────────────────────────────────────────────────────────

function Footer() {
  const cols = [
    {
      title: "Product",
      links: [
        { label: "Overview", href: "#overview" },
        { label: "Integrations", href: "#integrations" },
        { label: "For Developers", href: "#developers" },
      ],
    },
    {
      title: "Integrations",
      links: [
        { label: "eLMIS", href: DOCS_URL },
        { label: "LIS", href: DOCS_URL },
      ],
    },
    {
      title: "Resources",
      links: [
        { label: "Documentation", href: DOCS_URL },
        { label: "API Reference", href: DOCS_URL },
        { label: "Developer Portal", href: PORTAL_URL },
      ],
    },
  ]

  return (
    <footer className="bg-white border-t border-[#E5E7EB]">
      <div className="max-w-6xl mx-auto px-6 pt-16 pb-8">
        <div className="grid md:grid-cols-4 gap-12 mb-16">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2.5 mb-4">
              <Image
                src="/image.png"
                alt="Zambia Coat of Arms"
                width={28}
                height={28}
                className="h-7 w-7 object-contain"
              />
              <span className="font-bold text-[#121212] text-sm tracking-tight">Smartcare HIE</span>
            </div>
            <p className="text-sm text-[#6B7280] leading-relaxed">
              Health Information Exchange
            </p>
          </div>

          {/* Link cols */}
          {cols.map((col) => (
            <div key={col.title}>
              <p className="text-xs font-bold uppercase tracking-wider text-[#121212] mb-4">{col.title}</p>
              <ul className="space-y-3">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      target={link.href.startsWith("http") ? "_blank" : undefined}
                      rel={link.href.startsWith("http") ? "noopener noreferrer" : undefined}
                      className="text-sm text-[#6B7280] hover:text-[#121212] transition-colors"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </footer>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function HomePage() {
  return (
    <>
      <Navbar />
      <Hero />
      <OverviewSection />
      <IntegrationsSection />
      <DeveloperSection />
      <CtaBanner />
      <Footer />
    </>
  )
}
