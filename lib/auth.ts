import "server-only";
import { redirect } from "next/navigation";
import { getServerSecrets } from "@/lib/env";
import { createSessionClient } from "@/lib/supabase/server";

/**
 * Admin check #2 of 3 (proxy.ts → here → RLS). Uses getUser(), which
 * verifies the session with Supabase Auth rather than trusting the cookie.
 */
export async function getAdmin() {
  const supabase = await createSessionClient();
  const { adminEmail } = getServerSecrets();
  if (!supabase || !adminEmail) return null;
  const { data, error } = await supabase.auth.getUser();
  const email = data.user?.email?.toLowerCase();
  if (error || !email || email !== adminEmail) return null;
  return { supabase, email };
}

/** For Server Components: bounce to the login page. */
export async function requireAdminPage() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

/** For Server Actions: refuse outright. */
export async function requireAdminAction() {
  const admin = await getAdmin();
  if (!admin) throw new Error("Not authorized");
  return admin;
}
