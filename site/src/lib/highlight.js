// Splits answer text into plain, brand and rival segments for highlighting.
// Each segment carries its start offset, used as a stable React key.

function escape(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Splits text into plain and brand-name segments, so the chat demo can colour the names.
export function splitMentions(text, brandAliases, rivalAliases) {
  const hits = [];
  const all = [
    ...brandAliases.map((alias) => ({ alias, kind: 'brand' })),
    ...rivalAliases.map((alias) => ({ alias, kind: 'rival' })),
  ].sort((a, b) => b.alias.length - a.alias.length);
  all.forEach(({ alias, kind }) => {
    const re = new RegExp(`(?<![\\p{L}])${escape(alias)}(?![\\p{L}])`, 'gu');
    for (const m of text.matchAll(re)) {
      const start = m.index;
      const end = start + m[0].length;
      if (!hits.some((h) => start < h.end && end > h.start)) hits.push({ start, end, kind });
    }
  });
  hits.sort((a, b) => a.start - b.start);
  const out = [];
  let cursor = 0;
  hits.forEach((h) => {
    if (h.start > cursor) out.push({ start: cursor, text: text.slice(cursor, h.start), kind: null });
    out.push({ start: h.start, text: text.slice(h.start, h.end), kind: h.kind });
    cursor = h.end;
  });
  if (cursor < text.length) out.push({ start: cursor, text: text.slice(cursor), kind: null });
  return out;
}
