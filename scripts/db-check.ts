/**
 * pnpm db:check — verify the live Supabase project matches our security model.
 * Read-mostly: the only writes attempted are ones RLS must REJECT (anon
 * inserts). Exits non-zero on any failure; also used by the weekly
 * health-check workflow (Phase 11) with `--health` (read query only).
 */
import { anonClient, serviceClient } from "./_supabase-admin.ts";

const healthOnly = process.argv.includes("--health");
const anon = anonClient();
let failures = 0;

function pass(msg: string) {
  console.log(`  ✓ ${msg}`);
}
function fail(msg: string) {
  failures++;
  console.error(`  ✗ ${msg}`);
}

/** True only for a genuine permission denial (RLS / grants), not e.g. a missing table. */
function isPermissionDenied(err: { code?: string; message?: string } | null): boolean {
  if (!err) return false;
  const msg = (err.message ?? "").toLowerCase();
  return (
    err.code === "42501" ||
    msg.includes("row-level security") ||
    msg.includes("permission denied") ||
    msg.includes("unauthorized")
  );
}

console.log("db-check:");

// 1. Reachability: tiny read as anon (also the weekly health check).
{
  const { error } = await anon.from("projects").select("id").limit(1);
  if (error) fail(`anon can query projects (Supabase paused or misconfigured?): ${error.message}`);
  else pass("Supabase reachable; anon can query projects");
}

if (!healthOnly) {
  const service = serviceClient();

  // 2. Anon only sees published projects.
  {
    const { data: all, error: e1 } = await service.from("projects").select("id, published");
    const { data: visible, error: e2 } = await anon.from("projects").select("id, published");
    if (e1 || e2) fail(`project visibility check errored: ${(e1 ?? e2)?.message}`);
    else {
      const leaked = (visible ?? []).filter((r) => !r.published);
      if (leaked.length) fail(`anon can see ${leaked.length} unpublished project(s)`);
      else
        pass(
          `anon sees only published projects (${visible?.length ?? 0} of ${all?.length ?? 0} rows)`,
        );
    }
  }

  // 3. Anon cannot write projects.
  {
    const { error } = await anon.from("projects").insert({
      slug: "rls-probe-should-fail",
      title: "probe",
      summary: "probe",
      category: ["Agents"],
    });
    if (isPermissionDenied(error)) pass("anon cannot insert projects (RLS)");
    else if (error) fail(`anon project insert failed for the wrong reason: ${error.message}`);
    else {
      fail("anon INSERTED into projects — RLS is broken");
      await service.from("projects").delete().eq("slug", "rls-probe-should-fail");
    }
  }

  // 4. Anon cannot read or insert contact messages.
  {
    // Seed one message as service so "anon sees nothing" is a meaningful test.
    const { data: probe, error: seedErr } = await service
      .from("contact_messages")
      .insert({ name: "db-check probe", email: "probe@example.com", message: "rls probe" })
      .select("id")
      .single();
    if (seedErr) fail(`service could not insert a probe message: ${seedErr.message}`);
    const { data, error } = await anon.from("contact_messages").select("id").limit(1);
    if (error && !isPermissionDenied(error))
      fail(`contact_messages read errored: ${error.message}`);
    else if ((data ?? []).length === 0) pass("anon cannot read contact_messages");
    else fail("anon can READ contact_messages");
    if (probe) await service.from("contact_messages").delete().eq("id", probe.id);

    const { error: insErr } = await anon
      .from("contact_messages")
      .insert({ name: "probe", email: "probe@example.com", message: "rls probe" });
    if (isPermissionDenied(insErr))
      pass("anon cannot insert contact_messages (server action only)");
    else if (insErr) fail(`anon message insert failed for the wrong reason: ${insErr.message}`);
    else fail("anon INSERTED into contact_messages — must go through the server action");
  }

  // 5. Storage bucket exists and is public.
  {
    const { data, error } = await service.storage.getBucket("project-images");
    if (error || !data) fail(`bucket project-images missing: ${error?.message}`);
    else if (!data.public) fail("bucket project-images is not public-read");
    else pass("bucket project-images exists (public read)");
  }

  // 6. Anon cannot upload images.
  {
    const { error } = await anon.storage
      .from("project-images")
      .upload("rls-probe/should-fail.webp", new Blob(["x"], { type: "image/webp" }), {
        contentType: "image/webp",
      });
    if (isPermissionDenied(error)) pass("anon cannot upload to project-images");
    else if (error) fail(`anon upload failed for the wrong reason: ${error.message}`);
    else {
      fail("anon UPLOADED to project-images — storage policy is broken");
      await service.storage.from("project-images").remove(["rls-probe/should-fail.webp"]);
    }
  }
}

if (failures) {
  console.error(`db-check: ${failures} problem(s).`);
  process.exit(1);
}
console.log("db-check: all good.");
