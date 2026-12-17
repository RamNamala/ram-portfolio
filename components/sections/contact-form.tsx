"use client";

import { useActionState } from "react";
import { Send } from "lucide-react";
import { submitContact, type ContactField, type ContactState } from "@/app/actions/contact";
import { cn } from "@/lib/utils";

const initial: ContactState = { status: "idle" };

const fieldClass =
  "mt-2 w-full rounded-md border border-line bg-sunken px-3 py-2.5 text-sm text-foreground placeholder:text-dim transition-colors focus:border-signal focus:outline-none aria-invalid:border-destructive";

export function ContactForm() {
  const [state, action, pending] = useActionState(submitContact, initial);
  const sent = state.status === "ok";

  const err = (f: ContactField) => state.fieldErrors?.[f];
  const describe = (f: ContactField) => (err(f) ? `contact-${f}-error` : undefined);

  if (sent) {
    return (
      <p role="status" className="rounded-xl border border-signal/50 bg-raised/60 p-6 text-sm">
        {state.message}
      </p>
    );
  }

  return (
    <form action={action} noValidate className="space-y-5" aria-describedby="contact-status">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="text-sm font-medium">
            Name
          </label>
          <input
            id="contact-name"
            name="name"
            autoComplete="name"
            required
            maxLength={100}
            defaultValue={state.values?.name}
            aria-invalid={err("name") ? true : undefined}
            aria-describedby={describe("name")}
            className={fieldClass}
          />
          <FieldError id="contact-name-error" text={err("name")} />
        </div>
        <div>
          <label htmlFor="contact-email" className="text-sm font-medium">
            Email
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={200}
            defaultValue={state.values?.email}
            aria-invalid={err("email") ? true : undefined}
            aria-describedby={describe("email")}
            className={fieldClass}
          />
          <FieldError id="contact-email-error" text={err("email")} />
        </div>
      </div>
      <div>
        <label htmlFor="contact-message" className="text-sm font-medium">
          Message
        </label>
        <textarea
          id="contact-message"
          name="message"
          required
          rows={5}
          maxLength={5000}
          defaultValue={state.values?.message}
          aria-invalid={err("message") ? true : undefined}
          aria-describedby={describe("message")}
          className={cn(fieldClass, "resize-y")}
        />
        <FieldError id="contact-message-error" text={err("message")} />
      </div>

      {/* Honeypot: hidden from people and assistive tech; bots fill it in. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="contact-company">Company</label>
        <input id="contact-company" name="company" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-11 items-center gap-2 rounded-md bg-signal px-5 text-sm font-medium text-signal-ink transition-[filter] hover:brightness-110 disabled:opacity-60"
        >
          <Send className="size-4" aria-hidden />
          {pending ? "Sending…" : "Send message"}
        </button>
        <p
          id="contact-status"
          role="status"
          aria-live="polite"
          className="text-sm text-muted-foreground"
        >
          {state.status === "error" ? state.message : ""}
        </p>
      </div>
    </form>
  );
}

function FieldError({ id, text }: { id: string; text?: string }) {
  if (!text) return null;
  return (
    <p id={id} className="mt-1.5 text-xs text-destructive">
      {text}
    </p>
  );
}
