#!/usr/bin/env node
/**
 * Sets the database admin (private.admins, used by RLS) to ADMIN_EMAIL from
 * the environment, so the address never has to be committed in a migration.
 * Run after changing ADMIN_EMAIL:  pnpm admin:set
 * The CLI asks before writing to the hosted database; pass --yes to confirm
 * up front (pnpm admin:set --yes).
 * Needs the Supabase CLI linked to the project (pnpm exec supabase link).
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
if (!email || !/^[^\s@'"\\]+@[^\s@'"\\]+\.[a-z]{2,}$/.test(email)) {
  console.error("set-admin: ADMIN_EMAIL is missing or not a plain email address.");
  process.exit(1);
}

const dir = mkdtempSync(join(tmpdir(), "set-admin-"));
const file = join(dir, "admin.sql");
writeFileSync(
  file,
  `begin;\ndelete from private.admins;\ninsert into private.admins (email) values ('${email}');\ncommit;\n` +
    `select count(*) as admins from private.admins;\n`,
);
try {
  execFileSync(
    "pnpm",
    [
      "exec",
      "supabase",
      "db",
      "query",
      "--remote",
      "-f",
      file,
      ...(process.argv.includes("--yes") ? ["--yes"] : []),
    ],
    {
      stdio: "inherit",
      shell: process.platform === "win32",
    },
  );
  console.log("set-admin: database admin updated to ADMIN_EMAIL.");
} finally {
  rmSync(dir, { recursive: true, force: true });
}
