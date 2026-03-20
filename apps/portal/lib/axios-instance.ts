import Axios, { type AxiosRequestConfig } from "axios";
import { getAccessToken, getRefreshToken, setSession, clearSession, getSession } from "./token";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:7080";

export const axiosInstance = Axios.create({ baseURL: BASE_URL });

// Attach Bearer token to every request
axiosInstance.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Silent token refresh on 401
let isRefreshing = false;
let waitQueue: Array<(token: string) => void> = [];

axiosInstance.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config as AxiosRequestConfig & { _retry?: boolean };

    if (error.response?.status === 401 && !original._retry) {
      const refreshToken = getRefreshToken();

      if (!refreshToken) {
        clearSession();
        if (typeof window !== "undefined") window.location.href = "/login";
        return Promise.reject(error);
      }

      if (isRefreshing) {
        // Queue this request until the refresh resolves
        return new Promise((resolve) => {
          waitQueue.push((token) => {
            original.headers = { ...original.headers, Authorization: `Bearer ${token}` };
            resolve(axiosInstance(original));
          });
        });
      }

      original._retry = true;
      isRefreshing = true;

      try {
        const { data } = await Axios.post(`${BASE_URL}/api/v1/auth/portal/refresh-token`, {
          refreshToken,
        });
        const session = getSession()!;
        setSession({ ...session, accessToken: data.accessToken, refreshToken: data.refreshToken });
        waitQueue.forEach((cb) => cb(data.accessToken));
        waitQueue = [];
        original.headers = { ...original.headers, Authorization: `Bearer ${data.accessToken}` };
        return axiosInstance(original);
      } catch {
        clearSession();
        if (typeof window !== "undefined") window.location.href = "/login";
        return Promise.reject(error);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

// This is the function orval calls as its HTTP mutator.
// Orval generates calls as customInstance(url, { method, headers, body, signal, ... })
export const customInstance = <T>(url: string, options?: RequestInit): Promise<T> => {
  const { body, method, headers, signal, ...rest } = options ?? {};
  return axiosInstance<T>({
    url,
    method: (method ?? "GET") as AxiosRequestConfig["method"],
    data: body,
    headers: headers as Record<string, string>,
    signal: signal ?? undefined,
    ...(rest as AxiosRequestConfig),
  }).then((res) => res.data as T);
};
