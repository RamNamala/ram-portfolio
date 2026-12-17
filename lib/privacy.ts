import "server-only";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * Privacy guard for admin saves: the same denylist as scripts/privacy-scan.mjs
 * (teammate names, roll-number and phone patterns). Terms come from the
 * PRIVACY_TERMS_JSON secret or the git-ignored local file; they are never
 * committed and never sent to the browser.
 */
type Terms = { names?: string[]; patterns?: string[] };
type Matcher = { kind: "name" | "pattern"; re: RegExp };

let matchers: Matcher[] | null | undefined;

function load(): Matcher[] | null {
  if (matchers !== undefined) return matchers;
  let terms: Terms | null = null;
  try {
    if (process.env.PRIVACY_TERMS_JSON) {
      terms = JSON.parse(process.env.PRIVACY_TERMS_JSON) as Terms;
    } else {
      const local = join(process.cwd(), "scripts", "privacy-terms.local.json");
      if (existsSync(local)) terms = JSON.parse(readFileSync(local, "utf8")) as Terms;
    }
  } catch {
    terms = null;
  }
  if (!terms) {
    matchers = null;
    return null;
  }
  const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  matchers = [
    ...(terms.names ?? []).map((n) => ({
      kind: "name" as const,
      re: new RegExp(`(?<![\\p{L}])${escape(n).replace(/\s+/g, "[\\s_-]+")}(?![\\p{L}])`, "iu"),
    })),
    ...(terms.patterns ?? []).map((p) => ({ kind: "pattern" as const, re: new RegExp(p, "i") })),
  ];
  return matchers;
}

export type PrivacyIssue = { field: string; kind: "name" | "pattern" };

/**
 * Returns the fields that contain a denylisted term (without echoing the
 * term), or null when no denylist is configured.
 */
export function findPrivacyIssues(fields: Record<string, string>): PrivacyIssue[] | null {
  const ms = load();
  if (!ms) return null;
  const issues: PrivacyIssue[] = [];
  for (const [field, text] of Object.entries(fields)) {
    for (const m of ms) {
      if (m.re.test(text)) {
        issues.push({ field, kind: m.kind });
        break;
      }
    }
  }
  return issues;
}
