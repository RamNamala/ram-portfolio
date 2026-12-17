import { Suspense } from "react";
import { requireAdminPage } from "@/lib/auth";
import { LoadingBlock } from "@/components/admin/loading-block";
import { ProjectEditor, emptyDraft } from "@/components/admin/project-editor";

export default function NewProjectPage() {
  return (
    <Suspense fallback={<LoadingBlock />}>
      <Gate />
    </Suspense>
  );
}

async function Gate() {
  await requireAdminPage();
  return <ProjectEditor initial={emptyDraft} />;
}
