import "server-only";
import { Resend } from "resend";
import { profile } from "@/content/profile";
import { getServerSecrets } from "@/lib/env";

type ContactNotice = { name: string; email: string; message: string };

/**
 * Emails Ram when a contact message is saved. Optional: with no
 * RESEND_API_KEY it does nothing (the message is already in Supabase).
 * Plain text only, so visitor input can't inject HTML. Reply-To is the
 * visitor, so replying from the inbox answers them directly.
 */
export async function notifyContact(msg: ContactNotice): Promise<void> {
  const { resendApiKey } = getServerSecrets();
  if (!resendApiKey) return;
  const to = process.env.CONTACT_NOTIFY_TO?.trim() || profile.email;
  // Without a verified domain, Resend only allows its test sender, and only
  // to the address the Resend account was created with.
  const from = process.env.RESEND_FROM?.trim() || "Portfolio contact <onboarding@resend.dev>";
  const oneLine = (s: string) => s.replace(/[\r\n]+/g, " ").slice(0, 80);

  try {
    const resend = new Resend(resendApiKey);
    const { error } = await resend.emails.send({
      from,
      to,
      replyTo: msg.email,
      subject: `Portfolio message from ${oneLine(msg.name)}`,
      text: `${msg.name} <${msg.email}> wrote:\n\n${msg.message}\n\n— Sent from the contact form on ${profile.siteUrl}`,
    });
    if (error) console.error("[contact] notification failed:", error.message);
  } catch (e) {
    console.error("[contact] notification failed:", e instanceof Error ? e.message : e);
  }
}
