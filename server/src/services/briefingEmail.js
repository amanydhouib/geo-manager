// ============================================================================
// THE MONDAY BRIEFING EMAIL
// ============================================================================
// Sent to every member of a business when its weekly check finishes (weeklyCheck.js).
// It says the same thing as the memo on the office table, because it is built from the
// same numbers: insights.js officeData(). Headline, four key numbers, the top three
// tasks, alerts, and a link to open the office.
//
// Emails can't use our CSS files, so the layout is tables with inline styles (the only
// thing every mail app shows the same). Everything a user typed (business names,
// questions, task titles) goes through escapeHtml().
import { db } from '../db.js';
import { appUrl } from '../config.js';
import { isGuestEmail } from '../lib/validate.js';
import { officeData } from './insights.js';
import { escapeHtml as e, sendMail } from './emailService.js';

const INK = '#1d2330';
const MUTED = '#5f6878';
const LINE = '#e3e6ec';
const ACCENT = '#1f6feb';

// "42/100", or "–" when there is no number yet.
const fmtValue = (k) => (k.value === null || k.value === undefined ? '–' : `${k.value}${k.unit}`);
// "+3 pts" against last week, or nothing when there is no change.
const fmtDelta = (k) => (k.delta === null || k.delta === undefined || k.delta === 0 ? '' : `${k.delta > 0 ? '+' : ''}${k.delta} ${k.deltaUnit}`.trim());

// Builds { subject, html, text } from the office numbers. Exported so it can be tested alone.
export function renderBriefing(brand, data, check) {
  const { briefing, kpis, engines } = data;
  const score = kpis.find((k) => k.id === 'visibility');
  const subject = `${brand.shortName} briefing: visibility ${fmtValue(score)}${brand.sample ? ' (sample data)' : ''}`;
  const office = `${appUrl}/?station=briefing`;
  const engineNames = engines.map((x) => x.name).join(', ') || 'no engine';

  const kpiCells = kpis.map((k) => `
    <td style="padding:12px;border:1px solid ${LINE};width:25%;vertical-align:top">
      <div style="font-size:12px;color:${MUTED}">${e(k.label)}</div>
      <div style="font-size:24px;font-weight:600;color:${INK}">${e(fmtValue(k))}</div>
      <div style="font-size:12px;color:${MUTED}">${e(fmtDelta(k)) || '&nbsp;'}</div>
    </td>`).join('');

  const tasks = briefing.topActions.length
    ? briefing.topActions.map((a, i) => `
      <tr><td style="padding:10px 0;border-top:1px solid ${LINE}">
        <div style="font-size:16px;font-weight:600;color:${INK}">${i + 1}. ${e(a.title)}</div>
        <div style="font-size:14px;color:${MUTED}">${e(a.why)}</div>
        <div style="font-size:12px;color:${MUTED}">Impact ${e(a.impact)} · effort ${e(a.effort)}${a.dueDate ? ` · due ${e(a.dueDate)}` : ''}</div>
      </td></tr>`).join('')
    : `<tr><td style="padding:10px 0;color:${MUTED}">Every task is done. New ones follow the next answers.</td></tr>`;

  const alerts = briefing.alerts.map((a) => `
      <li style="margin:0 0 8px"><strong>${e(a.title)}</strong><br><span style="color:${MUTED}">${e(a.detail)}</span></li>`).join('');

  const sampleBanner = brand.sample
    ? `<p style="margin:0 0 16px;padding:8px 12px;background:#fff4d6;color:#6b4e00;font-size:13px">Sample data: this office is a demo, its older answers are made up.</p>`
    : '';

  const html = `<!doctype html>
<html><head><meta charset="utf-8"><title>${e(subject)}</title></head>
<body>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f6f8;padding:24px 0;font-family:-apple-system,'Segoe UI',Inter,Arial,sans-serif">
<tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;padding:32px;max-width:600px">
<tr><td>
  <p style="margin:0 0 4px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:${MUTED}">GEO Manager · ${e(data.period.label)}</p>
  <h1 style="margin:0 0 16px;font-size:24px;line-height:1.3;color:${INK}">${e(briefing.headline)}</h1>
  ${sampleBanner}
  <p style="margin:0 0 24px;font-size:16px;line-height:1.5;color:${INK}">${e(briefing.greeting)}. ${e(briefing.summary)}</p>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:0 0 24px"><tr>${kpiCells}</tr></table>
  <h2 style="margin:0 0 4px;font-size:20px;color:${INK}">Do these first</h2>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 24px">${tasks}</table>
  ${alerts ? `<h2 style="margin:0 0 8px;font-size:20px;color:${INK}">Worth knowing</h2><ul style="margin:0 0 24px;padding-left:20px;font-size:14px;color:${INK}">${alerts}</ul>` : ''}
  <p style="margin:0 0 32px"><a href="${e(office)}" style="display:inline-block;background:${ACCENT};color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:6px;font-weight:600">Open the office</a></p>
  <p style="margin:0;font-size:12px;line-height:1.5;color:${MUTED}">This week's check: ${check.runsDone} answers from ${e(engineNames)}. You get this email because you are on the ${e(brand.name)} team.</p>
</td></tr></table>
</td></tr></table>
</body></html>`;

  const text = [
    `${briefing.headline}`,
    brand.sample ? 'Sample data: this office is a demo, its older answers are made up.' : '',
    `${briefing.greeting}. ${briefing.summary}`,
    '',
    ...kpis.map((k) => `${k.label}: ${fmtValue(k)} ${fmtDelta(k)}`.trim()),
    '',
    'Do these first:',
    ...briefing.topActions.map((a, i) => `${i + 1}. ${a.title} (${a.why})`),
    '',
    `Open the office: ${office}`,
  ].filter((line, i, all) => line !== '' || all[i - 1] !== '').join('\n');

  return { subject, html, text };
}

// Sends the briefing to the team. Guests (demo accounts) have no real address and are skipped.
// Returns null when there is nobody to send it to.
export async function sendBriefingEmail(brand, check) {
  const members = await db().membership.findMany({ where: { brandId: brand.id }, include: { user: true } });
  const to = members.map((m) => m.user.email).filter((addr) => addr && !isGuestEmail(addr));
  if (!to.length) return null;
  const { subject, html, text } = renderBriefing(brand, await officeData(brand), check);
  return sendMail({ to, subject, html, text });
}
