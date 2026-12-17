import { Suspense } from "react";
import { notFound } from "next/navigation";
import { z } from "zod";
import { requireAdminPage } from "@/lib/auth";
import { projectInputSchema, projectSchema } from "@/lib/schemas";
import { LoadingBlock } from "@/components/admin/loading-block";
import { ProjectEditor } from "@/components/admin/project-editor";

export default function EditProjectPage({ params }: PageProps<"/admin/projects/[id]">) {
  return (
    <Suspense fallback={<LoadingBlock />}>
      <Editor params={params} />
    </Suspense>
  );
}

async function Editor({ params }: { params: Promise<{ id: string }> }) {
  const { supabase } = await requireAdminPage();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const { data } = await supabase.from("projects").select("*").eq("id", id).maybeSingle();
  const parsed = projectSchema.safeParse(data);
  if (!parsed.success) notFound();
  const initial = projectInputSchema.parse(parsed.data); // drops timestamps
  return <ProjectEditor key={initial.id} initial={initial} />;
}
