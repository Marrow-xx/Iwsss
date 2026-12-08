import "server-only";
import { site } from "@/lib/site";

/** True when transactional email is set up (Resend). */
export const mailConfigured = () => !!process.env.RESEND_API_KEY && !!process.env.MAIL_FROM;

/**
 * Sends the password reset link. Uses Resend when RESEND_API_KEY and MAIL_FROM
 * are set. Without them nothing is emailed: the link is only written to the
 * server log, so the store owner can pass it on by hand.
 */
export async function sendPasswordResetEmail(to: string, link: string) {
  if (!mailConfigured()) {
    console.warn(`[mail not configured] Password reset link for ${to}: ${link}`);
    return;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${process.env.RESEND_API_KEY}`, "content-type": "application/json" },
    body: JSON.stringify({
      from: process.env.MAIL_FROM,
      to,
      subject: `Reset your ${site.name} password`,
      text: `Someone asked to reset the password for your ${site.name} account.\n\nSet a new password here (the link works for one hour):\n${link}\n\nIf this wasn't you, you can ignore this email.`,
    }),
  }).catch((e) => {
    console.error("Reset email failed", e);
    return null;
  });
  if (res && !res.ok) console.error("Reset email failed", res.status, await res.text().catch(() => ""));
}
