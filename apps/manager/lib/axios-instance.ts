import axios, { type AxiosRequestConfig } from "axios";
import { getAccessToken, getRefreshToken, setSession, clearSession } from "./session";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:7080";

const axiosInstance = axios.create({ baseURL: BASE_URL });

// Inject Bearer token on every request
axiosInstance.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Silent token refresh on 401
let isRefreshing = false;
let queue: Array<{ resolve: (t: string) => void; reject: (e: unknown) => void }> = [];

axiosInstance.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config as AxiosRequestConfig & { _retry?: boolean };
    if (error.response?.status !== 401 || original._retry) {
      return Promise.reject(error);
    }
    original._retry = true;

    if (isRefreshing) {
      return new Promise<string>((resolve, reject) => queue.push({ resolve, reject }))
        .then((token) => {
          original.headers = { ...original.headers, Authorization: `Bearer ${token}` };
          return axiosInstance(original);
        });
    }

    isRefreshing = true;
    const refreshToken = getRefreshToken();

    if (!refreshToken) {
      clearSession();
      if (typeof window !== "undefined") window.location.href = "/login";
      return Promise.reject(error);
    }

    try {
      const { data } = await axios.post(`${BASE_URL}/api/v1/auth/manager/refresh-token`, { refreshToken });
      setSession(data);
      queue.forEach((p) => p.resolve(data.accessToken));
      queue = [];
      original.headers = { ...original.headers, Authorization: `Bearer ${data.accessToken}` };
      return axiosInstance(original);
    } catch (e) {
      queue.forEach((p) => p.reject(e));
      queue = [];
      clearSession();
      if (typeof window !== "undefined") window.location.href = "/login";
      return Promise.reject(e);
    } finally {
      isRefreshing = false;
    }
  }
);

export const customInstance = <T>(
  config: AxiosRequestConfig,
  options?: RequestInit
): Promise<T> => {
  return axiosInstance<T>({ ...config, ...(options as AxiosRequestConfig) }).then(
    (res) => res.data as T
  );
};

export type ErrorType<E> = E;
