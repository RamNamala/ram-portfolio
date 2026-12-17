"use client";

import { useState, useTransition } from "react";
import { deleteMessage } from "@/app/admin/actions";

export function DeleteMessageButton({ id }: { id: string }) {
  const [pending, start] = useTransition();
  const [confirming, setConfirming] = useState(false);
  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="font-mono text-xs text-muted-foreground uppercase hover:text-destructive"
      >
        Delete
      </button>
    );
  }
  return (
    <span className="flex gap-3">
      <button
        type="button"
        disabled={pending}
        onClick={() => start(() => deleteMessage(id))}
        className="font-mono text-xs text-destructive uppercase"
      >
        {pending ? "Deleting…" : "Delete for good"}
      </button>
      <button
        type="button"
        onClick={() => setConfirming(false)}
        className="font-mono text-xs text-muted-foreground uppercase"
      >
        Cancel
      </button>
    </span>
  );
}
