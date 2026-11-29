// Outbound email (CLAUDE.md section 7: Resend). Every message is recorded in
// EmailLog so ALS can see what was sent in the admin portal. Until ALS's
// Resend account exists (RESEND_API_KEY and EMAIL_FROM unset), messages are
// only recorded, not sent.

import { db } from "@/lib/db";

type Mail = { to: string; subject: string; text: string; kind: string };

export async function sendEmail({ to, subject, text, kind }: Mail): Promise<{ sent: boolean }> {
  let sent = false;
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (key && from) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from, to: [to], subject, text }),
      });
      sent = res.ok;
    } catch {
      sent = false;
    }
  }
  await db.emailLog.create({
    data: { toEmail: to, subject, body: sent ? text : `[not sent: email service not set up]\n\n${text}`, kind },
  });
  return { sent };
}

const SIGN_OFF = "\n\nAquatic Link Solutions (ALS)\nAkuse, Eastern Region, Ghana\n+233 54 649 3694 (phone and WhatsApp)";

export function applicationReceivedEmail(name: string, ref: string) {
  return {
    subject: `ALS Academy: we have your application (${ref})`,
    text:
      `Hello ${name},\n\nThank you for registering with ALS Academy. Your reference is ${ref}.\n\n` +
      "Training is free. Enrolment dates will be announced soon, and we will contact you on WhatsApp, by phone or by email before then.\n\n" +
      `If anything changes, reply to this email or message us on WhatsApp with your reference.${SIGN_OFF}`,
  };
}

export const STATUS_TEXT: Record<string, string> = {
  RECEIVED: "We have received your application.",
  UNDER_REVIEW: "We are reviewing your application.",
  ACCEPTED_FARM: "You have a place in on-farm training at our farm in Akuse. We will confirm the date with you.",
  ACCEPTED_ONLINE: "You have a place in online training. We will send you a sign-in link for the lessons.",
  WAITLISTED: "You are on our waiting list. We will contact you when a place opens.",
  NOT_ACCEPTED: "We cannot offer you a place this time. You are welcome to apply again for a later programme.",
};

export function applicationStatusEmail(name: string, ref: string, status: string) {
  return {
    subject: `ALS Academy: update on your application (${ref})`,
    text: `Hello ${name},\n\n${STATUS_TEXT[status] ?? "There is an update on your application."}\n\nYour reference is ${ref}.${SIGN_OFF}`,
  };
}
