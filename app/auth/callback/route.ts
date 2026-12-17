import { NextResponse, type NextRequest } from "next/server";
import { createSessionClient } from "@/lib/supabase/server";

/**
 * Magic-link landing: exchange the one-time code for a session cookie, then
 * go to /admin (where proxy.ts and the page check the email again).
 */
export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  const fail = NextResponse.redirect(new URL("/admin/login?error=link", req.url));
  if (!code) return fail;
  const supabase = await createSessionClient();
  if (!supabase) return fail;
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return fail;
  return NextResponse.redirect(new URL("/admin", req.url));
}
