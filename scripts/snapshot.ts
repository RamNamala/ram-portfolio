/**
 * pnpm snapshot — export published projects to content/snapshot/projects.json
 * (the fallback the public site uses when Supabase is unreachable).
 * Commit the file after changing projects in /admin.
 */
import { writeFileSync } from "node:fs";
import { z } from "zod";
import { projectSchema, projectSnapshotSchema } from "../lib/schemas.ts";
import { anonClient } from "./_supabase-admin.ts";

const OUT = "content/snapshot/projects.json";

const { data, error } = await anonClient()
  .from("projects")
  .select("*")
  .eq("published", true)
  .order("order", { ascending: true });

if (error) {
  console.error(`snapshot: Supabase error: ${error.message}`);
  process.exit(1);
}

const rows = z.array(projectSchema).safeParse(data ?? []);
if (!rows.success) {
  console.error("snapshot: rows failed validation:\n" + z.prettifyError(rows.error));
  process.exit(1);
}

const snapshot = projectSnapshotSchema.parse({
  generated_at: new Date().toISOString(),
  projects: rows.data,
});

writeFileSync(OUT, JSON.stringify(snapshot, null, 2) + "\n");
console.log(`snapshot: wrote ${snapshot.projects.length} published project(s) to ${OUT}`);
