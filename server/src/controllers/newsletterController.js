// The newsletter sign-up from the website's pigeon pop-up (site/src/components/NewsletterPigeon).
import { db } from '../db.js';
import * as check from '../lib/validate.js';
import { sendMail, escapeHtml } from '../services/emailService.js';

// POST /api/newsletter { email } -> 201 { ok: true }
// The answer is the same for a new and an existing address, so nobody can use this form
// to find out who is subscribed. The welcome email goes out only the first time.
export async function subscribe(req, res) {
  const email = check.email(req.body?.email);
  const existing = await db().newsletterSubscriber.findUnique({ where: { email } });
  if (!existing) {
    await db().newsletterSubscriber.create({ data: { email, source: 'site' } });
    const text = 'Noted. Every Monday you get one short memo: what changed in AI answers and what to do about it.';
    sendMail({
      to: email,
      subject: 'You are on the Monday memo list',
      text,
      html: `<!doctype html><html><head><meta charset="utf-8"></head><body><p style="font:16px/1.5 Arial,sans-serif">${escapeHtml(text)}</p></body></html>`,
    }).catch((err) => console.error('Newsletter welcome email failed:', err.message));
  }
  res.status(201).json({ ok: true });
}
