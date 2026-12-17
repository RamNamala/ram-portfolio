"use server";

import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { after } from "next/server";
import { z } from "zod";
import { getServerSecrets } from "@/lib/env";
import { contactInputSchema } from "@/lib/schemas";
import { createServiceClient } from "@/lib/supabase/service";
import { notifyContact } from "@/lib/notify";

export type ContactField = "name" | "email" | "message";

export type ContactState = {
  status: "idle" | "ok" | "error";
  message?: string;
  fieldErrors?: Partial<Record<ContactField, string>>;
  /** Echoed back on error so the visitor doesn't lose their text. */
  values?: Partial<Record<ContactField, string>>;
};

const RATE_LIMIT = 3; // messages
const RATE_WINDOW_MS = 60 * 60 * 1000; // per hour, per IP

function str(form: FormData, key: string): string {
  const v = form.get(key);
  return typeof v === "string" ? v : "";
}

/** Keyed hash of the client IP: lets us rate-limit without storing the IP. */
async function clientIpHash(secret: string): Promise<string | null> {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip")?.trim() || null;
  if (!ip) return null;
  return createHmac("sha256", secret).update(ip).digest("hex");
}

/**
 * Contact form handler. The only way a message reaches the database: anon
 * has no insert grant, so this runs with the service role after validation,
 * a honeypot check and a per-IP rate limit.
 */
export async function submitContact(_prev: ContactState, form: FormData): Promise<ContactState> {
  const values = {
    name: str(form, "name"),
    email: str(form, "email"),
    message: str(form, "message"),
  };

  // Honeypot: bots fill the hidden "company" field. Pretend success.
  if (str(form, "company").length > 0) {
    return { status: "ok", message: "Thanks, your message was sent." };
  }

  const parsed = contactInputSchema.safeParse({ ...values, company: "" });
  if (!parsed.success) {
    const flat = z.flattenError(parsed.error).fieldErrors;
    return {
      status: "error",
      message: "Please fix the highlighted fields.",
      fieldErrors: {
        name: flat.name?.[0],
        email: flat.email?.[0],
        message: flat.message?.[0],
      },
      values,
    };
  }

  const db = createServiceClient();
  const { serviceRoleKey } = getServerSecrets();
  if (!db || !serviceRoleKey) {
    return {
      status: "error",
      message: "The form is offline right now. Please email me directly instead.",
      values,
    };
  }

  const ipHash = await clientIpHash(serviceRoleKey);
  if (ipHash) {
    const since = new Date(Date.now() - RATE_WINDOW_MS).toISOString();
    const { count, error } = await db
      .from("contact_messages")
      .select("id", { count: "exact", head: true })
      .eq("ip_hash", ipHash)
      .gte("created_at", since);
    if (!error && (count ?? 0) >= RATE_LIMIT) {
      return {
        status: "error",
        message: "You've sent a few messages already. Please try again later or email me directly.",
        values,
      };
    }
  }

  const { error } = await db.from("contact_messages").insert({
    name: parsed.data.name,
    email: parsed.data.email,
    message: parsed.data.message,
    ip_hash: ipHash,
  });
  if (error) {
    console.error("[contact] insert failed:", error.message);
    return {
      status: "error",
      message: "Something went wrong sending that. Please email me directly instead.",
      values,
    };
  }

  // Email Ram after the response is sent, so the visitor never waits on it.
  const notice = { ...parsed.data };
  after(() => notifyContact(notice));
  return { status: "ok", message: "Thanks, your message was sent. I'll reply by email." };
}
