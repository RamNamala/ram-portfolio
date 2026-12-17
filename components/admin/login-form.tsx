"use client";

import { useActionState } from "react";
import { requestMagicLink, type LoginState } from "@/app/admin/login/actions";

export function LoginForm({ linkError }: { linkError: boolean }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(requestMagicLink, {
    status: "idle",
  });

  if (state.status === "sent") {
    return (
      <p role="status" className="mt-8 rounded-xl border border-signal/50 bg-raised/60 p-5 text-sm">
        {state.message}
      </p>
    );
  }
  return (
    <form action={action} className="mt-8 space-y-4">
      {linkError ? (
        <p role="alert" className="text-sm text-destructive">
          That sign-in link was invalid or expired. Request a new one.
        </p>
      ) : null}
      <div>
        <label htmlFor="admin-email" className="text-sm font-medium">
          Email
        </label>
        <input
          id="admin-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className="mt-2 w-full rounded-md border border-line bg-sunken px-3 py-2.5 text-sm focus:border-signal focus:outline-none"
        />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-11 items-center rounded-md bg-signal px-5 text-sm font-medium text-signal-ink disabled:opacity-60"
      >
        {pending ? "Sending…" : "Email me a sign-in link"}
      </button>
      <p role="status" aria-live="polite" className="text-sm text-destructive">
        {state.status === "error" ? state.message : ""}
      </p>
    </form>
  );
}
