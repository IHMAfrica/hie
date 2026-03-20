"use client";

import { useState, useEffect } from "react";
import { Settings, WifiOff, Wifi, ChevronRight } from "lucide-react";
import {
  sandboxStore,
  type SandboxCredentials,
  type SandboxToken,
} from "@/lib/sandbox-store";
import {
  SERVICE_REGISTRY,
  getEndpointsByService,
  type ServiceEndpoint,
} from "@/lib/service-registry";
import { CredentialsPanel } from "./credentials-panel";
import { EndpointRunner } from "./endpoint-runner";
import { MethodBadge } from "@/components/method-badge";

export function SandboxShell() {
  const [credentials, setCredentials] = useState<SandboxCredentials | null>(null);
  const [token, setToken] = useState<SandboxToken | null>(null);
  const [connected, setConnected] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [activeEndpoint, setActiveEndpoint] = useState<ServiceEndpoint>(
    SERVICE_REGISTRY[0]!
  );

  useEffect(() => {
    const creds = sandboxStore.getCredentials();
    const tok = sandboxStore.getToken();
    const valid = sandboxStore.isTokenValid();
    if (creds && tok && valid) {
      setCredentials(creds);
      setToken(tok);
      setConnected(true);
    } else if (creds && tok && !valid) {
      setCredentials(creds);
      setToken(tok);
      setConnected(false);
    }
  }, []);

  const handleConnected = (creds: SandboxCredentials, tok: SandboxToken) => {
    setCredentials(creds);
    setToken(tok);
    setConnected(true);
    setPanelOpen(false);
  };

  const handleDisconnected = () => {
    setCredentials(null);
    setToken(null);
    setConnected(false);
  };

  const endpointsByService = getEndpointsByService();
  const services = Object.keys(endpointsByService);

  const expiresIn = token
    ? Math.max(0, Math.round((token.expiresAt - Date.now()) / 1000 / 60))
    : 0;
  const expiresHours = Math.floor(expiresIn / 60);
  const expiresMinutes = expiresIn % 60;
  const tokenExpired = token ? Date.now() >= token.expiresAt - 30_000 : false;

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Status bar */}
      <div className="flex items-center justify-between gap-4 px-5 py-3 border-b border-[#E5E7EB] bg-[#F7F7F7] shrink-0">
        <div className="flex items-center gap-2.5">
          {connected && !tokenExpired ? (
            <>
              <Wifi className="h-3.5 w-3.5 text-[#2DCCB0]" />
              <span className="text-xs font-semibold text-[#2DCCB0]">Connected</span>
              <span className="text-[#E5E7EB]">·</span>
              <span className="text-xs text-[#6B7280]">
                Token expires in{" "}
                <strong className="text-[#121212]">
                  {expiresHours}h {expiresMinutes}m
                </strong>
              </span>
            </>
          ) : tokenExpired && token ? (
            <>
              <WifiOff className="h-3.5 w-3.5 text-[#FFC83D]" />
              <span className="text-xs font-semibold text-[#d4a020]">
                Token expired — reconnect to continue
              </span>
            </>
          ) : (
            <>
              <WifiOff className="h-3.5 w-3.5 text-[#6B7280]" />
              <span className="text-xs text-[#6B7280]">
                Not connected — configure your sandbox credentials to start testing
              </span>
            </>
          )}
        </div>

        <button
          onClick={() => setPanelOpen(true)}
          className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-[#121212] border border-[#E5E7EB] bg-white hover:border-[#F5A623]/50 hover:text-[#F5A623] transition-colors"
        >
          <Settings className="h-3.5 w-3.5" />
          {connected ? "Configure" : "Connect"}
        </button>
      </div>

      {/* Main two-panel layout */}
      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* Left: Endpoint selector */}
        <aside className="w-56 xl:w-64 shrink-0 border-r border-[#E5E7EB] overflow-y-auto bg-[#F7F7F7]">
          <div className="py-4 px-3">
            {services.map((service) => (
              <div key={service} className="mb-5">
                <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-widest text-[#6B7280]">
                  {service}
                </p>
                <ul className="space-y-0.5">
                  {endpointsByService[service]!.map((ep) => {
                    const active = activeEndpoint.id === ep.id;
                    return (
                      <li key={ep.id}>
                        <button
                          onClick={() => setActiveEndpoint(ep)}
                          className={`w-full text-left flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors ${
                            active
                              ? "bg-[#F5A623]/12 text-[#121212] font-semibold"
                              : "text-[#6B7280] hover:bg-white hover:text-[#121212]"
                          }`}
                        >
                          <MethodBadge method={ep.method} compact />
                          <span className="truncate text-xs">{ep.summary}</span>
                          {active && (
                            <ChevronRight className="h-3 w-3 ml-auto shrink-0 text-[#F5A623]" />
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </aside>

        {/* Right: Runner */}
        <main className="flex-1 min-w-0 overflow-y-auto bg-white">
          {!connected || tokenExpired ? (
            <div className="flex flex-col items-center justify-center h-full px-6 text-center">
              <div className="h-14 w-14 rounded-2xl bg-[#F7F7F7] border border-[#E5E7EB] flex items-center justify-center mb-4">
                <WifiOff className="h-6 w-6 text-[#6B7280]" />
              </div>
              <h3 className="text-base font-bold text-[#121212] mb-2">
                {tokenExpired ? "Session expired" : "Connect to start testing"}
              </h3>
              <p className="text-sm text-[#6B7280] max-w-xs leading-relaxed mb-6">
                {tokenExpired
                  ? "Your sandbox token has expired. Click Configure to obtain a new one."
                  : "Enter your TEST Client ID and Client Secret from the Developer Portal to authenticate and make live API requests."}
              </p>
              <button
                onClick={() => setPanelOpen(true)}
                className="inline-flex items-center gap-2 rounded-lg bg-[#F5A623] px-5 py-2.5 text-sm font-bold text-[#121212] hover:bg-[#e09820] transition-colors"
              >
                <Settings className="h-4 w-4" />
                {tokenExpired ? "Reconnect" : "Connect Now"}
              </button>
            </div>
          ) : (
            <div className="px-6 py-6 max-w-2xl">
              <EndpointRunner
                key={activeEndpoint.id}
                endpoint={activeEndpoint}
                baseUrl={credentials!.baseUrl}
                accessToken={token!.accessToken}
              />
            </div>
          )}
        </main>
      </div>

      {/* Credentials slide-over */}
      {panelOpen && (
        <CredentialsPanel
          onClose={() => setPanelOpen(false)}
          onConnected={handleConnected}
          onDisconnected={handleDisconnected}
          connected={connected && !tokenExpired}
          credentials={credentials}
          token={token}
        />
      )}
    </div>
  );
}
