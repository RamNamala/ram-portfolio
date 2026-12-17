import { Suspense } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { requireAdminPage } from "@/lib/auth";
import { projectSchema } from "@/lib/schemas";
import { LoadingBlock } from "@/components/admin/loading-block";
import { ProjectRowActions } from "@/components/admin/row-actions";

export default function AdminHome() {
  return (
    <Suspense fallback={<LoadingBlock />}>
      <Dashboard />
    </Suspense>
  );
}

async function Dashboard() {
  const { supabase } = await requireAdminPage();
  const [{ data, error }, { count }] = await Promise.all([
    supabase.from("projects").select("*").order("order"),
    supabase.from("contact_messages").select("id", { count: "exact", head: true }),
  ]);
  if (error)
    return <p className="text-destructive">Couldn&apos;t load projects: {error.message}</p>;
  const projects = (data ?? []).flatMap((r) => {
    const p = projectSchema.safeParse(r);
    return p.success ? [p.data] : [];
  });

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-h2 font-semibold tracking-tight">Projects</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {projects.length} total · {projects.filter((p) => p.published).length} published ·{" "}
            <Link href="/admin/messages" className="underline underline-offset-4 hover:text-signal">
              {count ?? 0} message{count === 1 ? "" : "s"}
            </Link>
          </p>
        </div>
        <Link
          href="/admin/projects/new"
          className="inline-flex h-10 items-center gap-2 rounded-md bg-signal px-4 text-sm font-medium text-signal-ink"
        >
          <Plus className="size-4" aria-hidden />
          New project
        </Link>
      </div>

      <div className="mt-8 overflow-x-auto rounded-xl border border-line">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">All projects, in display order</caption>
          <thead className="border-b border-line bg-raised/60 font-mono text-xs tracking-wider text-muted-foreground uppercase">
            <tr>
              <th scope="col" className="px-4 py-3">
                #
              </th>
              <th scope="col" className="px-4 py-3">
                Project
              </th>
              <th scope="col" className="px-4 py-3">
                Status
              </th>
              <th scope="col" className="px-4 py-3 text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {projects.map((p, i) => (
              <tr key={p.id} className="border-b border-line last:border-0">
                <td className="px-4 py-3 font-mono text-dim tabular-nums">{p.order}</td>
                <td className="px-4 py-3">
                  <Link href={`/admin/projects/${p.id}`} className="font-medium hover:text-signal">
                    {p.title}
                  </Link>
                  <p className="font-mono text-xs text-dim">/{p.slug}</p>
                </td>
                <td className="px-4 py-3 font-mono text-xs">
                  <span className={p.published ? "text-ok" : "text-warn"}>
                    {p.published ? "Published" : "Draft"}
                  </span>
                  {p.featured ? <span className="ml-2 text-signal">Featured</span> : null}
                </td>
                <td className="px-4 py-3">
                  <ProjectRowActions
                    id={p.id}
                    title={p.title}
                    published={p.published}
                    featured={p.featured}
                    first={i === 0}
                    last={i === projects.length - 1}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
