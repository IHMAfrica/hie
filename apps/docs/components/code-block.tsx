"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";

interface CodeBlockProps {
  code: string;
  language?: string;
}

export function CodeBlock({ code, language = "bash" }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="rounded-xl overflow-hidden border border-white/10" style={{ backgroundColor: "#0d1117" }}>
      <div className="flex items-center justify-between px-4 h-9 border-b border-white/10">
        <span className="text-[11px] font-mono font-semibold text-[#F5A623]/70 uppercase tracking-wide">
          {language}
        </span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 text-xs text-white/30 hover:text-white/70 transition-colors"
        >
          {copied ? (
            <Check className="h-3.5 w-3.5 text-[#2DCCB0]" />
          ) : (
            <Copy className="h-3.5 w-3.5" />
          )}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="p-5 overflow-x-auto">
        <code className="text-sm font-mono text-white/75 leading-relaxed whitespace-pre">
          {code}
        </code>
      </pre>
    </div>
  );
}
