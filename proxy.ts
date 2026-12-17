import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import snapshot from "./content/snapshot/projects.json";

/**
 * Proxy (Next 16's middleware):
 *  1. /admin/*: refresh the Supabase session cookie and bounce non-admins to
 *     /admin/login. Admin check #1 of 3 (optimistic). Every admin page and
 *     Server Action checks again, and RLS checks in the database.
 *  2. /projects/[slug]: return a real 404 status for unknown slugs. (With
 *     Cache Components the prerendered shell would otherwise go out as 200.)
 */

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const knownSlugs = new Set(snapshot.projects.map((p: { slug: string }) => p.slug));

function supabaseFor(req: NextRequest, res: { current: NextResponse }) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createServerClient(url, key, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll(cookiesToSet, headers) {
        for (const { name, value } of cookiesToSet) req.cookies.set(name, value);
        res.current = NextResponse.next({ request: req });
        for (const { name, value, options } of cookiesToSet) {
          res.current.cookies.set(name, value, options);
        }
        for (const [k, v] of Object.entries(headers ?? {})) res.current.headers.set(k, v);
      },
    },
  });
}

async function adminGate(req: NextRequest) {
  const res = { current: NextResponse.next({ request: req }) };
  const supabase = supabaseFor(req, res);
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const isLogin = req.nextUrl.pathname === "/admin/login";

  let isAdmin = false;
  if (supabase && adminEmail) {
    const { data } = await supabase.auth.getUser();
    isAdmin = data.user?.email?.toLowerCase() === adminEmail;
  }

  if (!isAdmin && !isLogin) {
    const to = req.nextUrl.clone();
    to.pathname = "/admin/login";
    to.search = "";
    return NextResponse.redirect(to);
  }
  if (isAdmin && isLogin) {
    const to = req.nextUrl.clone();
    to.pathname = "/admin";
    to.search = "";
    return NextResponse.redirect(to);
  }
  res.current.headers.set("X-Robots-Tag", "noindex, nofollow");
  return res.current;
}

async function projectGate(req: NextRequest, slug: string) {
  if (knownSlugs.has(slug)) return NextResponse.next();
  // Rewrite to a path no route matches: Next renders app/not-found.tsx with a
  // real 404 status. (A status on a rewrite to a page route is ignored.)
  const notFound = () => NextResponse.rewrite(new URL("/_project-not-found", req.url));
  if (!SLUG_RE.test(slug)) return notFound();

  // Not in the committed snapshot: maybe added from /admin since. Ask
  // Supabase (published only, via anon + RLS). If Supabase is unreachable,
  // let the page render (never-down beats a perfect status code).
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  // No Supabase configured: the snapshot is the only data source, so a slug
  // missing from it really doesn't exist.
  if (!url || !key) return notFound();
  try {
    const r = await fetch(
      `${url}/rest/v1/projects?select=slug&published=eq.true&slug=eq.${encodeURIComponent(slug)}&limit=1`,
      {
        headers: { apikey: key, Authorization: `Bearer ${key}` },
        signal: AbortSignal.timeout(2000),
      },
    );
    if (!r.ok) return NextResponse.next();
    const rows = (await r.json()) as unknown[];
    return rows.length > 0 ? NextResponse.next() : notFound();
  } catch {
    return NextResponse.next();
  }
}

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return adminGate(req);
  const m = pathname.match(/^\/projects\/([^/]+)\/?$/);
  if (m) return projectGate(req, decodeURIComponent(m[1]));
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/projects/:slug"],
};
