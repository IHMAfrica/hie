"use client";

import { useState } from "react";
import { Check, Copy, Eye, EyeOff, RotateCcw } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@workspace/ui/components/tooltip";

interface CredentialCardProps {
  label: string;
  value: string;
  tooltip: string;
  masked?: boolean;
  mono?: boolean;
  onRotate?: () => void;
  rotating?: boolean;
}

export function CredentialCard({
  label,
  value,
  tooltip,
  masked = false,
  mono = true,
  onRotate,
  rotating = false,
}: CredentialCardProps) {
  const [revealed, setRevealed] = useState(!masked);
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const displayed = revealed ? value : "•".repeat(Math.min(value.length, 32));

  const iconBtn = "h-7 w-7 rounded-lg flex items-center justify-center text-[#6B7280] hover:text-[#121212] hover:bg-[#E5E7EB] transition-colors disabled:opacity-40 disabled:cursor-not-allowed";

  return (
    <div className="rounded-lg border border-[#E5E7EB] bg-white p-4">
      <div className="flex items-center justify-between mb-2">
        <TooltipProvider delayDuration={200}>
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#6B7280] cursor-help border-b border-dashed border-[#D1D5DB]">
                {label}
              </span>
            </TooltipTrigger>
            <TooltipContent side="top" className="max-w-[260px] text-xs">
              {tooltip}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <div className="flex items-center gap-0.5">
          {onRotate && (
            <TooltipProvider delayDuration={200}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    className={iconBtn}
                    onClick={onRotate}
                    disabled={rotating}
                    aria-label="Rotate key"
                  >
                    <RotateCcw className={`h-3.5 w-3.5 ${rotating ? "animate-spin" : ""}`} />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="top" className="text-xs">Rotate key</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}

          {masked && (
            <button
              className={iconBtn}
              onClick={() => setRevealed((v) => !v)}
              aria-label={revealed ? "Hide value" : "Reveal value"}
            >
              {revealed ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            </button>
          )}

          <TooltipProvider delayDuration={200}>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  className={iconBtn}
                  onClick={handleCopy}
                  aria-label="Copy to clipboard"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-[#2DCCB0]" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </TooltipTrigger>
              <TooltipContent side="top" className="text-xs">
                {copied ? "Copied!" : "Copy to clipboard"}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </div>

      <p
        className={`text-sm text-[#121212] break-all leading-relaxed ${
          mono ? "font-mono" : ""
        }`}
      >
        {displayed}
      </p>
    </div>
  );
}
