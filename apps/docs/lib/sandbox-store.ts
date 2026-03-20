export interface SandboxCredentials {
  clientId: string;
  clientSecret: string;
  baseUrl: string;
}

export interface SandboxToken {
  accessToken: string;
  expiresAt: number; // unix milliseconds
  scope: string;
}

const CREDS_KEY = "sb_creds";
const TOKEN_KEY = "sb_token";

function read<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function write<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(value));
}

function remove(key: string): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(key);
}

export const sandboxStore = {
  getCredentials: () => read<SandboxCredentials>(CREDS_KEY),
  setCredentials: (creds: SandboxCredentials) => write(CREDS_KEY, creds),
  clearCredentials: () => remove(CREDS_KEY),

  getToken: () => read<SandboxToken>(TOKEN_KEY),
  setToken: (token: SandboxToken) => write(TOKEN_KEY, token),
  clearToken: () => remove(TOKEN_KEY),

  isTokenValid: (): boolean => {
    const token = read<SandboxToken>(TOKEN_KEY);
    if (!token) return false;
    return Date.now() < token.expiresAt - 30_000; // 30s buffer
  },

  clearAll: () => {
    remove(CREDS_KEY);
    remove(TOKEN_KEY);
  },
};
