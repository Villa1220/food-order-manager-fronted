import { API_URL, readSession } from "./auth";

/**
 * fetch al backend con el token de sesión (Bearer) y manejo de errores JSON.
 */
export async function apiFetch<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const token = readSession()?.token;
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init.headers ?? {}),
    },
  });
  const data = (await response.json().catch(() => ({}))) as T & {
    error?: string;
  };
  if (!response.ok) {
    throw new Error(data.error ?? `Error ${response.status}`);
  }
  return data;
}

const FETCH_RELOAD_KEY = "rutadelsabor.fetch-reload";

/** Si el navegador no alcanzó la API, recarga una vez y no muestra el error. */
export function reloadOnFailedFetch(err: unknown): boolean {
  const message = err instanceof Error ? err.message : "";
  const failed =
    message === "Failed to fetch" ||
    message === "Load failed" ||
    message.includes("NetworkError");
  if (!failed || typeof window === "undefined") return false;
  try {
    const last = Number(sessionStorage.getItem(FETCH_RELOAD_KEY) || "0");
    if (Date.now() - last < 15_000) return false;
    sessionStorage.setItem(FETCH_RELOAD_KEY, String(Date.now()));
  } catch {
    // Sin sessionStorage igual se recarga una vez en esta visita.
  }
  window.location.reload();
  return true;
}
