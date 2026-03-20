import axios, { type AxiosError } from "axios";
import type { SandboxCredentials, SandboxToken } from "./sandbox-store";
import type { ServiceEndpoint } from "./service-registry";

export interface ExecuteResult {
  status: number;
  data: unknown;
  latency: number;
  empty: boolean;
}

export interface ExecuteError {
  status?: number;
  message: string;
  data?: unknown;
}

/** Exchange client credentials for a sandbox access token. */
export async function authenticate(
  creds: SandboxCredentials
): Promise<SandboxToken> {
  const url = `${creds.baseUrl}/api/v1/auth/openid-connect/token`;
  const { data } = await axios.post(url, null, {
    params: {
      client_id: creds.clientId,
      client_secret: creds.clientSecret,
      grant_type: "client_credentials",
    },
  });

  return {
    accessToken: data.accessToken as string,
    expiresAt: Date.now() + (data.expiresIn as number) * 1000,
    scope: (data.scope as string) ?? "",
  };
}

/** Execute a sandbox endpoint request. */
export async function executeEndpoint(
  endpoint: ServiceEndpoint,
  fieldValues: Record<string, string>,
  baseUrl: string,
  accessToken: string
): Promise<ExecuteResult> {
  const queryParams: Record<string, string> = {};
  const bodyObj: Record<string, unknown> = {};

  for (const field of endpoint.fields) {
    const raw = fieldValues[field.name];
    if (raw === undefined || raw === "") continue;

    if (field.location === "query") {
      queryParams[field.name] = raw;
    } else if (field.location === "body") {
      bodyObj[field.name] =
        field.type === "integer" ? Number(raw) : raw;
    }
  }

  const url = `${baseUrl}${endpoint.path}`;
  const headers = { Authorization: `Bearer ${accessToken}` };

  const t0 = performance.now();
  try {
    const response = await axios({
      method: endpoint.method,
      url,
      headers,
      params: Object.keys(queryParams).length ? queryParams : undefined,
      data: endpoint.method !== "GET" && Object.keys(bodyObj).length ? bodyObj : undefined,
      validateStatus: () => true, // don't throw on 4xx/5xx
    });
    const latency = Math.round(performance.now() - t0);
    const empty = response.data === "" || response.data === null || response.data === undefined;

    return {
      status: response.status,
      data: empty ? null : response.data,
      latency,
      empty,
    };
  } catch (err) {
    const latency = Math.round(performance.now() - t0);
    const axErr = err as AxiosError;
    const execErr: ExecuteError = {
      status: axErr.response?.status,
      message: axErr.message,
      data: axErr.response?.data,
    };
    throw Object.assign(new Error(execErr.message), { latency, ...execErr });
  }
}
