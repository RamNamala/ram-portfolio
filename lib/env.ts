/**
 * Environment access. Public values are referenced with literal
 * `process.env.NEXT_PUBLIC_*` so Next can inline them for the browser.
 * Missing Supabase config is NOT an error: the public site falls back to the
 * committed snapshot (never-down design).
 */

export type SupabasePublicConfig = { url: string; anonKey: string };

export function getSupabasePublicConfig(): SupabasePublicConfig | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;
  try {
    new URL(url);
  } catch {
    return null;
  }
  return { url, anonKey };
}

/** Server-only secrets. Never import this from a Client Component. */
export function getServerSecrets() {
  return {
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? null,
    adminEmail: process.env.ADMIN_EMAIL?.trim().toLowerCase() ?? null,
    resendApiKey: process.env.RESEND_API_KEY ?? null,
    githubToken: process.env.GITHUB_TOKEN ?? null,
  };
}
