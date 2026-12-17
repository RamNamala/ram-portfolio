"use server";

import { z } from "zod";
import { getServerSecrets } from "@/lib/env";
import { profile } from "@/content/profile";
import { createSessionClient } from "@/lib/supabase/server";

export type LoginState = { status: "idle" | "sent" | "error"; message?: string };

const GENERIC = "If that address is allowed in, a sign-in link is on its way. Check your inbox.";

/**
 * Magic-link sign-in. Only ADMIN_EMAIL is ever sent a link, and sign-ups
 * are off (shouldCreateUser: false + disabled in Supabase). The reply is
 * the same either way, so the form doesn't reveal who the admin is.
 */
export async function requestMagicLink(_prev: LoginState, form: FormData): Promise<LoginState> {
  const parsed = z.email().safeParse(
    String(form.get("email") ?? "")
      .trim()
      .toLowerCase(),
  );
  if (!parsed.success) return { status: "error", message: "Enter a valid email address." };

  const { adminEmail } = getServerSecrets();
  if (!adminEmail || parsed.data !== adminEmail) return { status: "sent", message: GENERIC };

  const supabase = await createSessionClient();
  if (!supabase) return { status: "error", message: "Sign-in is not configured." };
  const { error } = await supabase.auth.signInWithOtp({
    email: parsed.data,
    options: { shouldCreateUser: false, emailRedirectTo: `${profile.siteUrl}/auth/callback` },
  });
  if (error) {
    console.error("[admin] magic link failed:", error.message);
    return { status: "error", message: "Couldn't send the link right now. Try again in a minute." };
  }
  return { status: "sent", message: GENERIC };
}
