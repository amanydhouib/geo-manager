// Splits answer text into plain and brand-mention segments, so a streaming answer can be
// highlighted as it arrives. Same matching rules as the server's mentionService.

function escape(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function splitMentions(text, brands) {
  if (!brands || brands.length === 0 || !text) return text ? [{ start: 0, text, brand: null }] : [];
  const hits = [];
  const aliases = brands.flatMap((b) => b.aliases.map((alias) => ({ brand: b, alias })));
  aliases.sort((a, b) => b.alias.length - a.alias.length);
  for (const { brand, alias } of aliases) {
    const acronym = alias.length <= 5 && alias === alias.toUpperCase();
    const re = new RegExp(`(?<![\\p{L}\\p{N}])${escape(alias)}(?![\\p{L}\\p{N}])`, acronym ? 'gu' : 'giu');
    for (const m of text.matchAll(re)) {
      const start = m.index;
      const end = start + m[0].length;
      if (!hits.some((h) => start < h.end && end > h.start)) hits.push({ start, end, brand });
    }
  }
  hits.sort((a, b) => a.start - b.start);
  const segments = [];
  let cursor = 0;
  hits.forEach((h) => {
    if (h.start > cursor) segments.push({ start: cursor, text: text.slice(cursor, h.start), brand: null });
    segments.push({ start: h.start, text: text.slice(h.start, h.end), brand: h.brand });
    cursor = h.end;
  });
  if (cursor < text.length) segments.push({ start: cursor, text: text.slice(cursor), brand: null });
  return segments;
}
