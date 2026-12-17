import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getSupabasePublicConfig } from "@/lib/env";

/**
 * Cookie-aware client for the admin area (session from the magic link).
 * Request-time only: call inside a Server Action, Route Handler, or a
 * component wrapped in <Suspense>. Never inside a 'use cache' scope.
 */
export async function createSessionClient() {
  const cfg = getSupabasePublicConfig();
  if (!cfg) return null;
  const cookieStore = await cookies();
  return createServerClient(cfg.url, cfg.anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Called from a Server Component: proxy.ts refreshes the session.
        }
      },
    },
  });
}
