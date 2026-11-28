// Cloudflare Turnstile check for public forms (CLAUDE.md section 7).
// With no TURNSTILE_SECRET_KEY set (local development, previews before ALS's
// Cloudflare account exists) the check is skipped and the honeypot field is
// the only spam guard. Set both keys before launch.

const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export async function verifyTurnstile(token: string | undefined, ip?: string | null): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true;
  if (!token) return false;
  const body = new URLSearchParams({ secret, response: token });
  if (ip) body.set("remoteip", ip);
  try {
    const res = await fetch(VERIFY_URL, { method: "POST", body });
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch {
    return false;
  }
}
