// ============================================================================
// EMAIL: one function, sendMail(), used by the briefing and the newsletter.
// ============================================================================
// Two modes, chosen by server/.env:
//   SMTP_HOST set  -> nodemailer sends through that mail server (Gmail with an app password,
//                     Outlook, Brevo, Mailtrap...). SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM.
//   SMTP_HOST empty -> nothing leaves the computer: the email is saved as an .html file in
//                     server/.data/outbox/, to open in a browser (handy for demos).
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import nodemailer from 'nodemailer';

const OUTBOX = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '.data', 'outbox');
let transport = null;

// "smtp" when a mail server is set, otherwise "outbox" (shown by GET /api/health).
export function mailMode() {
  return process.env.SMTP_HOST ? 'smtp' : 'outbox';
}

// Makes user text safe inside HTML: < > & " ' become entities, so a name can't inject tags.
export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

// "ALS briefing: 42/100" -> "als-briefing-42-100", for the outbox file name.
const slug = (text) => String(text).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50);

// to: one address or a list. html and text: the same message, rich and plain.
export async function sendMail({ to, subject, html, text }) {
  const from = process.env.MAIL_FROM || 'GEO Manager <briefing@geo-manager.example>';
  const recipients = Array.isArray(to) ? to : [to];

  if (process.env.SMTP_HOST) {
    const port = Number(process.env.SMTP_PORT) || 587;
    transport ??= nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465, // 465 = TLS from the start; 587 = STARTTLS
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    });
    const info = await transport.sendMail({ from, to: recipients.join(', '), subject, html, text });
    return { mode: 'smtp', id: info.messageId };
  }

  // Outbox: a small header shows who it was for, then the email exactly as it would look.
  mkdirSync(OUTBOX, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const file = path.join(OUTBOX, `${stamp}-${slug(subject)}.html`);
  const header = `<div style="font:13px/1.5 system-ui,sans-serif;background:#eef1f4;color:#333;padding:12px 16px;border-bottom:1px solid #ccd">
<strong>Not sent</strong> (no SMTP_HOST in server/.env), saved for preview.<br>
From: ${escapeHtml(from)}<br>To: ${escapeHtml(recipients.join(', '))}<br>Subject: ${escapeHtml(subject)}</div>`;
  writeFileSync(file, html.replace('<body>', `<body>${header}`));
  console.log(`Email saved to the outbox (no SMTP set): ${file}`);
  return { mode: 'outbox', file };
}
