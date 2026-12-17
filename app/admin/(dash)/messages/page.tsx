import { Suspense } from "react";
import { requireAdminPage } from "@/lib/auth";
import { contactMessageSchema } from "@/lib/schemas";
import { LoadingBlock } from "@/components/admin/loading-block";
import { DeleteMessageButton } from "@/components/admin/delete-message";

export default function MessagesPage() {
  return (
    <Suspense fallback={<LoadingBlock />}>
      <Messages />
    </Suspense>
  );
}

const fmt = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "America/Chicago",
});

async function Messages() {
  const { supabase } = await requireAdminPage();
  const { data, error } = await supabase
    .from("contact_messages")
    .select("id, name, email, message, created_at")
    .order("created_at", { ascending: false })
    .limit(200);
  if (error)
    return <p className="text-destructive">Couldn&apos;t load messages: {error.message}</p>;
  const messages = (data ?? []).flatMap((r) => {
    const m = contactMessageSchema.safeParse(r);
    return m.success ? [m.data] : [];
  });

  return (
    <>
      <h1 className="text-h2 font-semibold tracking-tight">Messages</h1>
      <p className="mt-1 text-sm text-muted-foreground">From the contact form, newest first.</p>
      {messages.length === 0 ? (
        <p className="mt-10 text-muted-foreground">No messages yet.</p>
      ) : (
        <ul className="mt-8 space-y-4">
          {messages.map((m) => (
            <li key={m.id} className="rounded-xl border border-line bg-raised/60 p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-medium">
                  {m.name}{" "}
                  <a
                    href={`mailto:${m.email}`}
                    className="ml-1 font-mono text-xs text-signal underline underline-offset-4"
                  >
                    {m.email}
                  </a>
                </p>
                <time dateTime={m.created_at} className="font-mono text-xs text-dim">
                  {fmt.format(new Date(m.created_at))}
                </time>
              </div>
              <p className="mt-3 text-sm whitespace-pre-wrap text-muted-foreground">{m.message}</p>
              <div className="mt-4 flex justify-end">
                <DeleteMessageButton id={m.id} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
