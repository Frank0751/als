// Small fetch helper for the ALS platform

// Called when the server rejects a staff session (expired after 12 hours, or
// signed out elsewhere). The staff portal registers a handler that clears the
// stored session, so the person sees the sign-in screen instead of errors.
let onStaffSessionExpired: (() => void) | null = null;
export function setStaffSessionExpiredHandler(fn: (() => void) | null) {
  onStaffSessionExpired = fn;
}

export async function api<T>(
  path: string,
  opts?: { method?: string; body?: unknown; token?: string | null }
): Promise<T> {
  const res = await fetch(path, {
    method: opts?.method ?? "GET",
    headers: {
      "Content-Type": "application/json",
      ...(opts?.token ? { "x-staff-token": opts.token } : {}),
    },
    body: opts?.body !== undefined ? JSON.stringify(opts.body) : undefined,
    cache: "no-store",
  });
  if (res.status === 401 && opts?.token) onStaffSessionExpired?.();
  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return (await res.json()) as T;
}

// very light in-browser rate limiting for forms (spam protection helper)
const lastPost: Record<string, number> = {};
export function throttle(key: string, ms = 8000): boolean {
  const now = Date.now();
  if (lastPost[key] && now - lastPost[key] < ms) return false;
  lastPost[key] = now;
  return true;
}
