#!/usr/bin/env node
/**
 * Privacy scan (PROMPT.md §2): fails if any teammate name, roll number or the
 * phone number appears in source, content, public assets (text + file names)
 * or — when given `--built` — the built HTML in .next/.
 *
 * Terms come from PRIVACY_TERMS_JSON (CI secret) or
 * scripts/privacy-terms.local.json (git-ignored). The terms themselves are
 * never committed.
 *
 * Usage: node scripts/privacy-scan.mjs [--built] [extra paths...]
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { extname, join, relative, resolve } from "node:path";

const root = process.cwd();
const args = process.argv.slice(2);
const scanBuilt = args.includes("--built");
const extra = args.filter((a) => !a.startsWith("--"));

function loadTerms() {
  if (process.env.PRIVACY_TERMS_JSON) return JSON.parse(process.env.PRIVACY_TERMS_JSON);
  const local = join(root, "scripts", "privacy-terms.local.json");
  if (existsSync(local)) return JSON.parse(readFileSync(local, "utf8"));
  return null;
}

const terms = loadTerms();
if (!terms) {
  const msg =
    "privacy-scan: no terms found (set PRIVACY_TERMS_JSON or create scripts/privacy-terms.local.json).";
  if (process.env.CI) {
    console.error(msg);
    process.exit(1);
  }
  console.warn(`${msg} Skipping locally.`);
  process.exit(0);
}

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const matchers = [
  ...(terms.names ?? []).map((n) => ({
    label: "name",
    re: new RegExp(`(?<![\\p{L}])${escape(n).replace(/\s+/g, "[\\s_-]+")}(?![\\p{L}])`, "iu"),
  })),
  ...(terms.patterns ?? []).map((p) => ({ label: "pattern", re: new RegExp(p, "i") })),
];

const TEXT_EXT = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".mjs",
  ".cjs",
  ".json",
  ".md",
  ".mdx",
  ".css",
  ".html",
  ".txt",
  ".svg",
  ".xml",
  ".sql",
  ".yml",
  ".yaml",
  ".rsc",
  ".body",
  ".meta",
]);
const SKIP_DIRS = new Set(["node_modules", ".git", "_source", "cache", "trace"]);
const SKIP_FILES = new Set(["privacy-terms.local.json"]);

const targets = [
  "app",
  "components",
  "content",
  "lib",
  "hooks",
  "public",
  "supabase",
  "docs",
  "CLAUDE.md",
  "README.md",
  "CREDITS.md",
  "PROMPT.md",
  "llms.txt",
  ...extra,
];
if (scanBuilt) targets.push(".next/server/app", ".next/static");

const hits = [];

function check(text, where) {
  for (const m of matchers) {
    const r = m.re.exec(text);
    if (r) hits.push(`${where}: ${m.label} match "${r[0]}"`);
  }
}

function walk(p) {
  if (!existsSync(p)) return;
  const st = statSync(p);
  const rel = relative(root, p) || p;
  if (st.isDirectory()) {
    const base = p.split(/[\\/]/).pop();
    if (SKIP_DIRS.has(base)) return;
    for (const e of readdirSync(p)) walk(join(p, e));
    return;
  }
  const name = p.split(/[\\/]/).pop();
  if (SKIP_FILES.has(name)) return;
  check(name, `${rel} (file name)`);
  if (TEXT_EXT.has(extname(p).toLowerCase()) && st.size < 5_000_000) {
    check(readFileSync(p, "utf8"), rel);
  }
}

for (const t of targets) walk(resolve(root, t));

if (hits.length) {
  console.error(`privacy-scan: ${hits.length} problem(s) found:`);
  for (const h of hits) console.error(`  - ${h}`);
  process.exit(1);
}
console.log(
  `privacy-scan: clean (${matchers.length} rules${scanBuilt ? ", incl. build output" : ""}).`,
);
