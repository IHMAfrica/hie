"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { X, Eye, EyeOff, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { authenticate } from "@/lib/sandbox-api";
import { sandboxStore, type SandboxCredentials, type SandboxToken } from "@/lib/sandbox-store";

interface Props {
  onClose: () => void;
  onConnected: (creds: SandboxCredentials, token: SandboxToken) => void;
  onDisconnected: () => void;
  connected: boolean;
  credentials: SandboxCredentials | null;
  token: SandboxToken | null;
}

const inputCls =
  "w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#121212] placeholder-[#6B7280] focus:outline-none focus:ring-2 focus:border-transparent transition-colors";
const inputFocusCls = "[&:focus]:ring-[#F5A623]/50";

export function CredentialsPanel({
  onClose,
  onConnected,
  onDisconnected,
  connected,
  credentials,
  token,
}: Props) {
  const [baseUrl, setBaseUrl] = useState(
    credentials?.baseUrl ?? "https://api.hie-smartcare.co.zm"
  );
  const [clientId, setClientId] = useState(credentials?.clientId ?? "");
  const [clientSecret, setClientSecret] = useState(credentials?.clientSecret ?? "");
  const [showSecret, setShowSecret] = useState(false);

  const connectMutation = useMutation({
    mutationFn: () =>
      authenticate({ clientId: clientId.trim(), clientSecret: clientSecret.trim(), baseUrl: baseUrl.trim() }),
    onSuccess: (tok) => {
      const creds: SandboxCredentials = {
        clientId: clientId.trim(),
        clientSecret: clientSecret.trim(),
        baseUrl: baseUrl.trim(),
      };
      sandboxStore.setCredentials(creds);
      sandboxStore.setToken(tok);
      onConnected(creds, tok);
    },
  });

  const handleDisconnect = () => {
    sandboxStore.clearAll();
    onDisconnected();
  };

  const expiresIn = token
    ? Math.max(0, Math.round((token.expiresAt - Date.now()) / 1000 / 60))
    : 0;
  const expiresHours = Math.floor(expiresIn / 60);
  const expiresMinutes = expiresIn % 60;

  const canConnect =
    clientId.trim().length > 0 &&
    clientSecret.trim().length > 0 &&
    baseUrl.trim().length > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-end">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="relative z-10 h-full w-full max-w-sm bg-white shadow-2xl flex flex-col border-l border-[#E5E7EB]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E5E7EB] bg-[#121212]">
          <div>
            <h2 className="text-sm font-bold text-white">Sandbox Credentials</h2>
          </div>
          <button
            onClick={onClose}
            className="h-7 w-7 rounded-lg flex items-center justify-center text-white/40 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          {/* Connection status */}
          {connected && token && (
            <div className="flex items-start gap-3 rounded-xl bg-[#2DCCB0]/8 border border-[#2DCCB0]/20 p-3.5">
              <CheckCircle2 className="h-4 w-4 text-[#2DCCB0] shrink-0 mt-0.5" />
              <div className="text-xs text-[#374151]">
                <p className="font-bold text-[#121212]">Connected</p>
                <p className="mt-0.5 text-[#6B7280]">
                  Token expires in{" "}
                  <strong className="text-[#121212]">
                    {expiresHours}h {expiresMinutes}m
                  </strong>
                </p>
                {token.scope && (
                  <p className="mt-1 text-[#6B7280]">Scopes: {token.scope}</p>
                )}
              </div>
            </div>
          )}

          {/* Error */}
          {connectMutation.isError && (
            <div className="flex items-start gap-3 rounded-xl bg-[#EF4D3E]/8 border border-[#EF4D3E]/20 p-3.5">
              <AlertCircle className="h-4 w-4 text-[#EF4D3E] shrink-0 mt-0.5" />
              <p className="text-xs text-[#374151]">
                {connectMutation.error instanceof Error
                  ? connectMutation.error.message
                  : "Authentication failed. Check your credentials."}
              </p>
            </div>
          )}

          {/* Base URL */}
          <div>
            <label className="block text-xs font-bold text-[#374151] mb-1.5 uppercase tracking-wide">
              Base URL
            </label>
            <input
              type="url"
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              placeholder="https://api.hie-smartcare.co.zm"
              className={`${inputCls} ${inputFocusCls}`}
            />
          </div>

          {/* Client ID */}
          <div>
            <label className="block text-xs font-bold text-[#374151] mb-1.5 uppercase tracking-wide">
              Client ID
            </label>
            <input
              type="text"
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
              placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
              className={`${inputCls} ${inputFocusCls} font-mono`}
            />
          </div>

          {/* Client Secret */}
          <div>
            <label className="block text-xs font-bold text-[#374151] mb-1.5 uppercase tracking-wide">
              Client Secret
            </label>
            <div className="relative">
              <input
                type={showSecret ? "text" : "password"}
                value={clientSecret}
                onChange={(e) => setClientSecret(e.target.value)}
                placeholder="Your client secret"
                className={`${inputCls} ${inputFocusCls} font-mono pr-10`}
              />
              <button
                type="button"
                onClick={() => setShowSecret((v) => !v)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#121212] transition-colors"
              >
                {showSecret ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div className="px-5 py-4 border-t border-[#E5E7EB] space-y-2">
          {connected ? (
            <>
              <button
                onClick={() => {
                  connectMutation.reset();
                  connectMutation.mutate();
                }}
                disabled={connectMutation.isPending || !canConnect}
                className="w-full flex items-center justify-center gap-2 rounded-lg bg-[#F5A623] px-4 py-2.5 text-sm font-bold text-[#121212] hover:bg-[#e09820] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {connectMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                Refresh Token
              </button>
              <button
                onClick={handleDisconnect}
                className="w-full rounded-lg border border-[#E5E7EB] px-4 py-2.5 text-sm font-semibold text-[#6B7280] hover:bg-[#F7F7F7] hover:text-[#121212] transition-colors"
              >
                Disconnect
              </button>
            </>
          ) : (
            <button
              onClick={() => connectMutation.mutate()}
              disabled={connectMutation.isPending || !canConnect}
              className="w-full flex items-center justify-center gap-2 rounded-lg bg-[#F5A623] px-4 py-2.5 text-sm font-bold text-[#121212] hover:bg-[#e09820] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {connectMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Connect
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
