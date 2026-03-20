"use client";

import { useState, useEffect } from "react";
import { Pencil, Save, X, RefreshCw, Copy, Check } from "lucide-react";
import { Input } from "@workspace/ui/components/input";
import { Label } from "@workspace/ui/components/label";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@workspace/ui/components/tooltip";
import { useRegisterWebhook, useUpdateWebhook } from "@/lib/generated/api";
import type { WebhookResponse } from "@/lib/generated/api";

interface WebhookFormProps {
  apiKeyId: string;
  webhook?: WebhookResponse;
  onSaved?: (webhook: WebhookResponse) => void;
}

function isValidUrl(value: string): boolean {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

function generateSecret(): string {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function WebhookForm({ apiKeyId, webhook, onSaved }: WebhookFormProps) {
  const [editing, setEditing] = useState(!webhook?.url);
  const [url, setUrl] = useState(webhook?.url ?? "");
  const [secret, setSecret] = useState(webhook?.secret ?? "");
  const [error, setError] = useState("");
  const [copiedSecret, setCopiedSecret] = useState(false);

  useEffect(() => {
    setUrl(webhook?.url ?? "");
    setSecret(webhook?.secret ?? "");
    setEditing(!webhook?.url);
  }, [webhook?.url, webhook?.secret]);

  const { mutate: register, isPending: registering } = useRegisterWebhook({
    mutation: {
      onSuccess(raw) {
        const data = raw as unknown as WebhookResponse;
        setEditing(false);
        onSaved?.(data);
      },
      onError() {
        setError("Failed to save webhook. Please try again.");
      },
    },
  });

  const { mutate: update, isPending: updating } = useUpdateWebhook({
    mutation: {
      onSuccess(raw) {
        const data = raw as unknown as WebhookResponse;
        setEditing(false);
        onSaved?.(data);
      },
      onError() {
        setError("Failed to update webhook. Please try again.");
      },
    },
  });

  const isPending = registering || updating;

  function handleSave() {
    if (!url) { setError("Webhook URL is required."); return; }
    if (!isValidUrl(url)) { setError("URL must be a valid https:// address."); return; }
    setError("");
    if (webhook?.id) {
      update({ id: webhook.id, data: { url, secret: secret || undefined } });
    } else {
      register({ data: { apiKeyId, url, secret: secret || undefined } });
    }
  }

  async function handleCopySecret() {
    await navigator.clipboard.writeText(webhook?.secret ?? secret);
    setCopiedSecret(true);
    setTimeout(() => setCopiedSecret(false), 2000);
  }

  const labelCls = "text-[10px] font-bold uppercase tracking-wide text-[#374151] cursor-help border-b border-dashed border-[#D1D5DB]";
  const displayFieldCls = "text-sm font-mono break-all px-3 py-2 rounded-lg bg-[#F7F7F7] border border-[#E5E7EB] text-[#121212]";
  const iconBtn = "h-7 w-7 rounded-lg flex items-center justify-center text-[#6B7280] hover:text-[#121212] hover:bg-[#E5E7EB] transition-colors shrink-0";

  return (
    <div className="space-y-5">
      {/* URL */}
      <div className="space-y-1.5">
        <TooltipProvider delayDuration={200}>
          <Tooltip>
            <TooltipTrigger asChild>
              <Label htmlFor={`wh-url-${apiKeyId}`} className={labelCls}>
                Endpoint URL
              </Label>
            </TooltipTrigger>
            <TooltipContent side="top" className="max-w-[280px] text-xs">
              The HTTPS URL where Smartcare HIE will POST event payloads. Must be publicly reachable.
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        {editing ? (
          <Input
            id={`wh-url-${apiKeyId}`}
            type="url"
            placeholder="https://yourapp.com/api/webhooks/hie"
            value={url}
            onChange={(e) => { setUrl(e.target.value); if (error) setError(""); }}
            className={error && !url ? "border-[#EF4D3E] focus-visible:ring-[#EF4D3E]/30" : ""}
          />
        ) : (
          <p className={displayFieldCls}>
            {url || <span className="text-[#6B7280] not-italic font-sans italic">Not configured</span>}
          </p>
        )}
      </div>

      {/* Secret */}
      <div className="space-y-1.5">
        <TooltipProvider delayDuration={200}>
          <Tooltip>
            <TooltipTrigger asChild>
              <Label htmlFor={`wh-secret-${apiKeyId}`} className={labelCls}>
                Secret
              </Label>
            </TooltipTrigger>
            <TooltipContent side="top" className="max-w-[300px] text-xs">
              Used to sign event payloads (HMAC-SHA256). Verify the <code>X-HIE-Signature</code> header in your handler using this secret.
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        {editing ? (
          <div className="flex gap-2">
            <Input
              id={`wh-secret-${apiKeyId}`}
              value={secret}
              onChange={(e) => setSecret(e.target.value)}
              className="font-mono text-sm"
              placeholder="Auto-generated or enter your own"
            />
            <TooltipProvider delayDuration={200}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    className="shrink-0 h-9 w-9 rounded-lg border border-[#E5E7EB] bg-white flex items-center justify-center text-[#6B7280] hover:text-[#121212] hover:bg-[#F7F7F7] transition-colors"
                    onClick={() => setSecret(generateSecret())}
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="top" className="text-xs">Generate new secret</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <p className={`flex-1 ${displayFieldCls}`}>
              {webhook?.secret
                ? `${webhook.secret.slice(0, 8)}${"•".repeat(16)}${webhook.secret.slice(-4)}`
                : <span className="text-[#6B7280] not-italic font-sans italic">Not set</span>}
            </p>
            {webhook?.secret && (
              <TooltipProvider delayDuration={200}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button className={iconBtn} onClick={handleCopySecret}>
                      {copiedSecret ? <Check className="h-3.5 w-3.5 text-[#2DCCB0]" /> : <Copy className="h-3.5 w-3.5" />}
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="text-xs">{copiedSecret ? "Copied!" : "Copy secret"}</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
          </div>
        )}
      </div>

      {error && (
        <p className="text-xs text-[#EF4D3E]">{error}</p>
      )}

      {/* Actions */}
      <div className="flex justify-end gap-2 pt-1">
        {editing ? (
          <>
            {webhook?.url && (
              <button
                type="button"
                onClick={() => { setUrl(webhook.url ?? ""); setSecret(webhook.secret ?? ""); setError(""); setEditing(false); }}
                disabled={isPending}
                className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-[#6B7280] hover:bg-[#F7F7F7] hover:text-[#121212] transition-colors disabled:opacity-50"
              >
                <X className="h-3.5 w-3.5" /> Cancel
              </button>
            )}
            <button
              type="button"
              onClick={handleSave}
              disabled={isPending}
              className="flex items-center gap-1.5 rounded-lg bg-[#F5A623] px-4 py-2 text-xs font-bold text-[#121212] hover:bg-[#e09820] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isPending ? (
                <>
                  <span className="h-3 w-3 rounded-full border-2 border-[#121212]/30 border-t-[#121212] animate-spin" />
                  Saving…
                </>
              ) : (
                <><Save className="h-3.5 w-3.5" />Save webhook</>
              )}
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs font-semibold text-[#374151] hover:bg-[#F7F7F7] transition-colors"
          >
            <Pencil className="h-3.5 w-3.5" /> Edit
          </button>
        )}
      </div>
    </div>
  );
}
