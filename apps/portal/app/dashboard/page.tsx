"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import {
  KeyRound, Webhook, LogOut, RefreshCw, ChevronDown,
  FlaskConical, Zap, ShieldOff,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@workspace/ui/components/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@workspace/ui/components/tooltip";
import {
  useGetApiKeys,
  useGetCurrentUser,
  useGenerateApiKey,
  usePortalLogout,
  useRotateClientSecret,
  useRotateEncryptionKey,
  getGetApiKeysQueryKey,
  type ApiKeyResponse,
  type UserResponse,
  GenerateApiKeyRequestMode,
} from "@/lib/generated/api";
import { getSession, clearSession, getRefreshToken } from "@/lib/token";
import { CredentialCard } from "@/components/credential-card";
import { WebhookForm } from "@/components/webhook-form";

// ── Per-environment panel ────────────────────────────────────────────────────

interface EnvPanelProps {
  mode: "TEST" | "PRODUCTION";
  isVerified: boolean;
}

function EnvPanel({ mode, isVerified }: EnvPanelProps) {
  const queryClient = useQueryClient();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const { data: keysData, isLoading } = useGetApiKeys({ mode });
  const keys = (keysData as unknown as ApiKeyResponse[] | undefined) ?? [];
  const key: ApiKeyResponse | null = keys.find((k) => k.isActive) ?? keys[0] ?? null;

  function invalidateKeys() {
    queryClient.invalidateQueries({ queryKey: getGetApiKeysQueryKey({ mode }) });
  }

  const { mutate: generate, isPending: generating } = useGenerateApiKey({
    mutation: {
      onSuccess() {
        setConfirmOpen(false);
        invalidateKeys();
      },
    },
  });

  const { mutate: rotateSecret, isPending: rotatingSecret } = useRotateClientSecret({
    mutation: { onSuccess: invalidateKeys },
  });

  const { mutate: rotateKey, isPending: rotatingKey } = useRotateEncryptionKey({
    mutation: { onSuccess: invalidateKeys },
  });

  if (isLoading) {
    return (
      <div className="space-y-3 animate-pulse">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-20 rounded-lg bg-[#F7F7F7]" />
        ))}
      </div>
    );
  }

  // ── TEST: credentials are auto-created on signup ──────────────────────────
  if (mode === "TEST") {
    return (
      <div className="space-y-8">
        <section>
          <div className="flex items-center gap-2.5 mb-4">
            <div className="h-7 w-7 rounded-md flex items-center justify-center" style={{ background: "rgba(245,166,35,0.12)" }}>
              <KeyRound className="h-3.5 w-3.5 text-[#F5A623]" />
            </div>
            <h2 className="text-sm font-semibold text-[#121212]">Test API Credentials</h2>
          </div>

          {key ? (
            <div className="space-y-3">
              <CredentialCard
                label="Client ID"
                value={key.clientId ?? ""}
                tooltip="Your public identifier used in API requests. Safe to share in client-side code."
                masked={false}
              />
              <CredentialCard
                label="Client Secret"
                value={key.clientSecret ?? ""}
                tooltip="Keep this private. Used to sign requests and obtain access tokens. Never expose it in client-side code."
                masked
                onRotate={() => rotateSecret({ id: key.id! })}
                rotating={rotatingSecret}
              />
              <CredentialCard
                label="Encryption Key"
                value={key.encryptionKey ?? ""}
                tooltip="Used to encrypt sensitive patient data fields in transit. Store securely in your environment variables."
                masked
                onRotate={() => rotateKey({ id: key.id! })}
                rotating={rotatingKey}
              />
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-[#E5E7EB] bg-[#F7F7F7] p-6 text-center">
              <KeyRound className="h-6 w-6 mx-auto mb-2 text-[#D1D5DB]" />
              <p className="text-sm text-[#6B7280]">Credentials not found. Please contact support.</p>
            </div>
          )}
        </section>

        <div className="h-px bg-[#E5E7EB]" />

        <WebhookSection apiKey={key} onSaved={invalidateKeys} />
      </div>
    );
  }

  // ── PRODUCTION: user must explicitly generate credentials ─────────────────

  if (!isVerified) {
    return (
      <div className="rounded-lg border border-dashed border-[#E5E7EB] bg-[#F7F7F7] p-10 text-center">
        <div className="h-11 w-11 rounded-full flex items-center justify-center mx-auto mb-4" style={{ background: "rgba(245,166,35,0.12)" }}>
          <ShieldOff className="h-5 w-5 text-[#F5A623]" />
        </div>
        <p className="text-sm font-semibold text-[#121212] mb-1.5">Not Approved</p>
        <p className="text-sm text-[#6B7280] max-w-sm mx-auto">
          Please reach out to the administrator to be granted access to Live API credentials.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <section>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="h-7 w-7 rounded-md flex items-center justify-center" style={{ background: "rgba(245,166,35,0.12)" }}>
              <KeyRound className="h-3.5 w-3.5 text-[#F5A623]" />
            </div>
            <h2 className="text-sm font-semibold text-[#121212]">Live API Credentials</h2>
          </div>

          <TooltipProvider delayDuration={200}>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={() => setConfirmOpen(true)}
                  disabled={generating}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                    key
                      ? "border border-[#E5E7EB] text-[#374151] hover:bg-[#F7F7F7]"
                      : "bg-[#F5A623] text-[#121212] hover:bg-[#e09820]"
                  }`}
                >
                  {generating ? (
                    <>
                      <span className="h-3 w-3 rounded-full border-2 border-current/30 border-t-current animate-spin" />
                      Generating…
                    </>
                  ) : (
                    <>
                      <RefreshCw className="h-3.5 w-3.5" />
                      {key ? "Regenerate" : "Generate credentials"}
                    </>
                  )}
                </button>
              </TooltipTrigger>
              <TooltipContent side="left" className="max-w-[220px] text-xs">
                {key
                  ? "Regenerating will invalidate your existing credentials immediately."
                  : "Generate a unique set of production credentials for your account."}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>

        {key ? (
          <div className="space-y-3">
            <CredentialCard
              label="Client ID"
              value={key.clientId ?? ""}
              tooltip="Your public identifier used in API requests. Safe to share in client-side code."
              masked={false}
            />
            <CredentialCard
              label="Client Secret"
              value={key.clientSecret ?? ""}
              tooltip="Keep this private. Used to sign requests and obtain access tokens. Never expose it in client-side code."
              masked
              onRotate={() => rotateSecret({ id: key.id! })}
              rotating={rotatingSecret}
            />
            <CredentialCard
              label="Encryption Key"
              value={key.encryptionKey ?? ""}
              tooltip="Used to encrypt sensitive patient data fields in transit. Store securely in your environment variables."
              masked
              onRotate={() => rotateKey({ id: key.id! })}
              rotating={rotatingKey}
            />
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-[#E5E7EB] bg-[#F7F7F7] p-8 text-center">
            <KeyRound className="h-7 w-7 mx-auto mb-3 text-[#D1D5DB]" />
            <p className="text-sm text-[#6B7280] mb-1">No production credentials yet</p>
            <p className="text-xs text-[#9CA3AF]">
              Click <strong className="text-[#374151]">Generate credentials</strong> to create your live API keys.
            </p>
          </div>
        )}
      </section>

      <div className="h-px bg-[#E5E7EB]" />

      <WebhookSection apiKey={key} onSaved={invalidateKeys} />

      {/* Confirm dialog */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {key ? "Regenerate production credentials?" : "Generate production credentials?"}
            </DialogTitle>
            <DialogDescription>
              {key
                ? "This will immediately invalidate your existing credentials. Any services using them will stop working."
                : "A unique set of production API credentials will be created for your account."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <button
              onClick={() => setConfirmOpen(false)}
              className="rounded-lg px-4 py-2 text-sm font-semibold text-[#6B7280] hover:bg-[#F7F7F7] transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => generate({ data: { mode: GenerateApiKeyRequestMode.PRODUCTION } })}
              disabled={generating}
              className={`rounded-lg px-4 py-2 text-sm font-bold transition-colors disabled:opacity-50 ${
                key
                  ? "bg-[#EF4D3E] text-white hover:bg-[#d94336]"
                  : "bg-[#F5A623] text-[#121212] hover:bg-[#e09820]"
              }`}
            >
              {key ? "Yes, regenerate" : "Generate"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ── Shared webhook section ────────────────────────────────────────────────────

function WebhookSection({ apiKey, onSaved }: { apiKey: ApiKeyResponse | null; onSaved: () => void }) {
  return (
    <section>
      <div className="flex items-center gap-2.5 mb-4">
        <div className="h-7 w-7 rounded-md flex items-center justify-center" style={{ background: "rgba(45,204,176,0.12)" }}>
          <Webhook className="h-3.5 w-3.5 text-[#2DCCB0]" />
        </div>
        <h2 className="text-sm font-semibold text-[#121212]">Webhook Configuration</h2>
      </div>

      <div className="rounded-lg border border-[#E5E7EB] bg-white p-5">
        {apiKey ? (
          <WebhookForm
            apiKeyId={apiKey.id!}
            webhook={apiKey.webhook}
            onSaved={onSaved}
          />
        ) : (
          <p className="text-sm text-[#6B7280] text-center py-4">
            Generate API credentials first to configure a webhook.
          </p>
        )}
      </div>
    </section>
  );
}

// ── Dashboard page ────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const router = useRouter();
  const session = getSession();

  useEffect(() => {
    if (!session) {
      router.push("/login");
    }
  }, [router, session]);

  const { data: userData } = useGetCurrentUser();
  const user = userData as unknown as UserResponse | undefined;
  const isVerified = user?.isVerified ?? false;

  const { mutate: logout, isPending: loggingOut } = usePortalLogout({
    mutation: {
      onSuccess() {
        clearSession();
        router.push("/login");
      },
      onError() {
        clearSession();
        router.push("/login");
      },
    },
  });

  function handleLogout() {
    const refreshToken = getRefreshToken();
    if (refreshToken) {
      logout({ data: { refreshToken } });
    } else {
      clearSession();
      router.push("/login");
    }
  }

  if (!session) return null;

  const initials = `${session.firstName[0]}${session.lastName[0]}`.toUpperCase();

  return (
    <div className="min-h-screen bg-[#F7F7F7]">
      {/* ── Topbar ── */}
      <header className="sticky top-0 z-10 border-b border-[#E5E7EB] bg-white/90 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Image src="/logo.png" alt="Smartcare HIE" width={28} height={28} className="shrink-0" />
            <span className="font-bold text-sm text-[#121212] tracking-tight">Smartcare HIE</span>
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#F5A623] px-1.5 py-0.5 rounded bg-[#F5A623]/10">
              Portal
            </span>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-2 h-8 px-2 rounded-lg text-sm hover:bg-[#F7F7F7] transition-colors">
                <div
                  className="h-6 w-6 rounded-full flex items-center justify-center text-xs font-bold text-[#121212]"
                  style={{ background: "rgba(245,166,35,0.2)" }}
                >
                  {initials}
                </div>
                <span className="hidden sm:block text-[#374151] text-sm font-medium">
                  {session.firstName} {session.lastName}
                </span>
                <ChevronDown className="h-3 w-3 text-[#9CA3AF]" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              <div className="px-3 py-2">
                <p className="text-xs font-semibold text-[#121212]">
                  {session.firstName} {session.lastName}
                </p>
                <p className="text-xs text-[#6B7280] truncate">{session.email}</p>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-[#EF4D3E] cursor-pointer focus:text-[#EF4D3E]"
                onClick={handleLogout}
                disabled={loggingOut}
              >
                <LogOut className="h-3.5 w-3.5 mr-2" />
                {loggingOut ? "Signing out…" : "Sign out"}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      {/* ── Main content ── */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        <div className="mb-6">
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#F5A623] mb-1">Developer Portal</p>
          <h1 className="text-xl font-bold text-[#121212]">API Credentials &amp; Webhooks</h1>
        </div>

        <Tabs defaultValue="testing">
          <TabsList className="mb-6 h-9 bg-[#E5E7EB]/60">
            <TabsTrigger value="testing" className="gap-1.5 text-xs px-4 data-[state=active]:bg-white data-[state=active]:text-[#121212]">
              <FlaskConical className="h-3.5 w-3.5" />
              Testing
            </TabsTrigger>
            <TabsTrigger value="production" className="gap-1.5 text-xs px-4 data-[state=active]:bg-white data-[state=active]:text-[#121212]">
              <Zap className="h-3.5 w-3.5" />
              Production
            </TabsTrigger>
          </TabsList>

          <div className="rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-sm">
            <TabsContent value="testing" className="mt-0">
              <div className="flex items-center gap-2 mb-6 pb-4 border-b border-[#F3F4F6]">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#F5A623] px-2 py-0.5 rounded bg-[#F5A623]/10">
                  Sandbox
                </span>
              </div>
              <EnvPanel mode="TEST" isVerified={isVerified} />
            </TabsContent>

            <TabsContent value="production" className="mt-0">
              <div className="flex items-center gap-2 mb-6 pb-4 border-b border-[#F3F4F6]">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#2DCCB0] px-2 py-0.5 rounded bg-[#2DCCB0]/10">
                  Live
                </span>
              </div>
              <EnvPanel mode="PRODUCTION" isVerified={isVerified} />
            </TabsContent>
          </div>
        </Tabs>
      </main>
    </div>
  );
}
