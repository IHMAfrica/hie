"use client";

import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { Play, Loader2, Copy, Check, ChevronDown } from "lucide-react";
import { executeEndpoint, type ExecuteResult } from "@/lib/sandbox-api";
import type { ServiceEndpoint } from "@/lib/service-registry";
import { MethodBadge } from "@/components/method-badge";

interface Props {
  endpoint: ServiceEndpoint;
  baseUrl: string;
  accessToken: string;
}

function useCopy(text: string) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };
  return { copied, copy };
}

function StatusBadge({ status }: { status: number }) {
  const isOk = status >= 200 && status < 300;
  const isClient = status >= 400 && status < 500;

  if (isOk) {
    return (
      <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded-full bg-[#2DCCB0]/12 text-[#1aaa8e] border border-[#2DCCB0]/20">
        {status === 202 ? "202 Accepted" : `${status} OK`}
      </span>
    );
  }
  if (isClient) {
    return (
      <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded-full bg-[#FFC83D]/12 text-[#d4a020] border border-[#FFC83D]/25">
        {status === 401 ? "401 Unauthorized" : status === 404 ? "404 Not Found" : `${status}`}
      </span>
    );
  }
  return (
    <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded-full bg-[#EF4D3E]/12 text-[#EF4D3E] border border-[#EF4D3E]/20">
      {status}
    </span>
  );
}

function ErrorView({ error }: { error: unknown }) {
  const err = error as Error & { status?: number; data?: unknown; latency?: number };
  const errJson = err.data ? JSON.stringify(err.data, null, 2) : null;
  const { copied, copy } = useCopy(errJson ?? err.message);
  return (
    <div className="mt-6">
      <div className="flex items-center gap-3 mb-3">
        <p className="text-[10px] font-bold text-[#6B7280] uppercase tracking-widest">Response</p>
        {err.status && <StatusBadge status={err.status} />}
        {err.latency !== undefined && (
          <span className="text-xs text-[#6B7280]">{err.latency}ms</span>
        )}
      </div>
      <div className="relative rounded-xl border border-[#EF4D3E]/20 overflow-hidden" style={{ backgroundColor: "#0d1117" }}>
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/10">
          <span className="text-[11px] font-semibold text-[#EF4D3E]">Error</span>
          <button onClick={copy} className="text-white/30 hover:text-white/70 transition-colors">
            {copied ? <Check className="h-3.5 w-3.5 text-[#2DCCB0]" /> : <Copy className="h-3.5 w-3.5" />}
          </button>
        </div>
        <pre className="p-4 text-xs text-[#EF4D3E]/80 font-mono overflow-x-auto leading-relaxed max-h-80 overflow-y-auto">
          {errJson ?? err.message}
        </pre>
      </div>
    </div>
  );
}

function SuccessView({ result }: { result: ExecuteResult }) {
  const json =
    result.data !== null && result.data !== undefined
      ? JSON.stringify(result.data, null, 2)
      : null;
  const { copied, copy } = useCopy(json ?? "");

  return (
    <div className="mt-6">
      <div className="flex items-center gap-3 mb-3">
        <p className="text-[10px] font-bold text-[#6B7280] uppercase tracking-widest">Response</p>
        <StatusBadge status={result.status} />
        <span className="text-xs text-[#6B7280]">{result.latency}ms</span>
      </div>

      {result.empty || result.status === 202 ? (
        <div className="rounded-xl border border-[#2DCCB0]/20 bg-[#2DCCB0]/5 px-4 py-6 flex items-center gap-3">
          <div className="h-2 w-2 rounded-full bg-[#2DCCB0] shrink-0" />
          <div>
            <p className="text-sm font-bold text-[#121212]">202 Accepted</p>
            <p className="text-xs text-[#6B7280] mt-0.5">
              Registration queued. The record will be searchable within a few seconds.
            </p>
          </div>
        </div>
      ) : (
        <div className="relative rounded-xl overflow-hidden" style={{ backgroundColor: "#0d1117" }}>
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/10">
            <span className="text-[11px] font-mono font-semibold text-[#F5A623]/70 uppercase tracking-wide">json</span>
            <button onClick={copy} className="text-white/30 hover:text-white/70 transition-colors">
              {copied ? <Check className="h-3.5 w-3.5 text-[#2DCCB0]" /> : <Copy className="h-3.5 w-3.5" />}
            </button>
          </div>
          <pre className="p-4 text-xs text-white/75 font-mono overflow-x-auto leading-relaxed max-h-96 overflow-y-auto">
            {json}
          </pre>
        </div>
      )}
    </div>
  );
}

function ResponseViewer({ result, error }: { result: ExecuteResult | null; error: unknown }) {
  if (!result && !error) return null;
  if (error) return <ErrorView error={error} />;
  return <SuccessView result={result!} />;
}

export function EndpointRunner({ endpoint, baseUrl, accessToken }: Props) {
  const [values, setValues] = useState<Record<string, string>>({});

  useEffect(() => {
    const defaults: Record<string, string> = {};
    for (const f of endpoint.fields) {
      if (f.defaultValue !== undefined) {
        defaults[f.name] = f.defaultValue;
      }
    }
    setValues(defaults);
    mutation.reset();
  }, [endpoint.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const mutation = useMutation({
    mutationFn: () => executeEndpoint(endpoint, values, baseUrl, accessToken),
  });

  const setValue = (name: string, val: string) =>
    setValues((prev) => ({ ...prev, [name]: val }));

  const requiredFields = endpoint.fields.filter((f) => f.required);
  const missingRequired = requiredFields.some(
    (f) => !values[f.name] || (values[f.name] ?? "").trim() === ""
  );

  const bodyFields = endpoint.fields.filter((f) => f.location === "body");
  const queryFields = endpoint.fields.filter((f) => f.location === "query");

  return (
    <div className="flex flex-col h-full">
      {/* Endpoint header */}
      <div
        className="flex items-center gap-3 rounded-xl px-4 py-3 mb-6 font-mono overflow-x-auto"
        style={{ backgroundColor: "#0d1117" }}
      >
        <MethodBadge method={endpoint.method} />
        <span className="text-sm text-white/75 whitespace-nowrap">{endpoint.path}</span>
      </div>

      <p className="text-sm text-[#6B7280] mb-6 leading-relaxed">{endpoint.description}</p>

      {/* Fields */}
      <div className="space-y-5 flex-1">
        {bodyFields.length > 0 && (
          <div>
            <p className="text-[10px] font-bold text-[#6B7280] uppercase tracking-widest mb-3 flex items-center gap-2">
              <span className="h-3.5 w-0.5 rounded-full bg-[#F5A623]" />
              Request Body
            </p>
            <div className="space-y-3">
              {bodyFields.map((field) => (
                <FieldInput
                  key={field.name}
                  field={field}
                  value={values[field.name] ?? ""}
                  onChange={(v) => setValue(field.name, v)}
                />
              ))}
            </div>
          </div>
        )}

        {queryFields.length > 0 && (
          <div>
            <p className="text-[10px] font-bold text-[#6B7280] uppercase tracking-widest mb-3 flex items-center gap-2">
              <span className="h-3.5 w-0.5 rounded-full bg-[#2DCCB0]" />
              Query Parameters
            </p>
            <div className="space-y-3">
              {queryFields.map((field) => (
                <FieldInput
                  key={field.name}
                  field={field}
                  value={values[field.name] ?? ""}
                  onChange={(v) => setValue(field.name, v)}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Send button */}
      <div className="mt-6">
        <button
          onClick={() => mutation.mutate()}
          disabled={mutation.isPending || missingRequired}
          className="flex items-center gap-2 rounded-lg bg-[#F5A623] px-5 py-2.5 text-sm font-bold text-[#121212] hover:bg-[#e09820] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {mutation.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Play className="h-4 w-4" />
          )}
          Send Request
        </button>

        {missingRequired && (
          <p className="mt-2 text-xs text-[#6B7280]">Fill in required fields to send.</p>
        )}
      </div>

      {/* Response */}
      <ResponseViewer result={mutation.data ?? null} error={mutation.error} />
    </div>
  );
}

function FieldInput({
  field,
  value,
  onChange,
}: {
  field: import("@/lib/service-registry").EndpointField;
  value: string;
  onChange: (v: string) => void;
}) {
  const inputCls =
    "w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#121212] placeholder-[#6B7280] focus:outline-none focus:ring-2 focus:ring-[#F5A623]/40 focus:border-[#F5A623]/50";

  return (
    <div>
      <div className="flex items-center gap-1.5 mb-1.5">
        <label className="text-xs font-semibold text-[#374151]">{field.label}</label>
        {field.required ? (
          <span className="text-[10px] font-bold text-[#EF4D3E]">*</span>
        ) : (
          <span className="text-[10px] text-[#6B7280]">optional</span>
        )}
      </div>

      {field.type === "select" ? (
        <div className="relative">
          <select
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className={`${inputCls} appearance-none pr-8`}
          >
            {field.options?.map((opt) => (
              <option key={opt} value={opt}>
                {opt === "" ? "— Any —" : opt}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#6B7280]" />
        </div>
      ) : (
        <input
          type={
            field.type === "date" ? "date" : field.type === "integer" ? "number" : "text"
          }
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.description ?? field.label}
          className={inputCls}
        />
      )}

      {field.description && field.type !== "select" && (
        <p className="mt-1 text-[11px] text-[#6B7280]">{field.description}</p>
      )}
    </div>
  );
}
