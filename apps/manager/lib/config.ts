export interface ManagerConfig {
  baseUrl: string;
  token: string;
}

const CONFIG_KEY = "mgr_config";
const DEFAULTS: ManagerConfig = { baseUrl: "http://localhost:9010", token: "" };

export function getManagerConfig(): ManagerConfig {
  if (typeof window === "undefined") return DEFAULTS;
  try {
    const raw = localStorage.getItem(CONFIG_KEY);
    return raw ? (JSON.parse(raw) as ManagerConfig) : DEFAULTS;
  } catch {
    return DEFAULTS;
  }
}

export function setManagerConfig(config: ManagerConfig): void {
  if (typeof window !== "undefined") {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
  }
}

export function clearManagerConfig(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem(CONFIG_KEY);
  }
}

export function isManagerConfigured(): boolean {
  return getManagerConfig().token.trim().length > 0;
}
