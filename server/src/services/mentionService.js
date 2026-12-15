// Reads an engine's answer and reports who was mentioned, in what order, and whether
// the brand was recommended (named inside a list item or in bold) rather than just named.

function escape(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Finds every alias hit, longest aliases first so "Tunis Business School" wins over "TBS".
export function findMentions(answer, brands) {
  const spans = [];
  const all = brands.flatMap((b) => b.aliases.map((alias) => ({ brandId: b.id, alias })));
  all.sort((a, b) => b.alias.length - a.alias.length);
  for (const { brandId, alias } of all) {
    // Short all-caps acronyms (SMU, MSB, TBS) must match exactly; names match in any case.
    const acronym = alias.length <= 5 && alias === alias.toUpperCase();
    const re = new RegExp(`(?<![\\p{L}\\p{N}])${escape(alias)}(?![\\p{L}\\p{N}])`, acronym ? 'gu' : 'giu');
    for (const m of answer.matchAll(re)) {
      const start = m.index;
      const end = start + m[0].length;
      if (!spans.some((s) => start < s.end && end > s.start)) spans.push({ start, end, brandId });
    }
  }
  return spans.sort((a, b) => a.start - b.start);
}

// The whole line of the answer where a name was found.
function lineAt(answer, index) {
  const start = answer.lastIndexOf('\n', index) + 1;
  const end = answer.indexOf('\n', index);
  return answer.slice(start, end === -1 ? answer.length : end);
}

// Recommended = named inside a numbered or bulleted list item, or in **bold**.
function isRecommended(answer, spans) {
  return spans.some((s) => {
    const line = lineAt(answer, s.start);
    const inList = /^\s*(\d+[.)]|[-*•])\s+/.test(line);
    const before = answer.slice(Math.max(0, s.start - 2), s.start);
    return inList || before === '**';
  });
}

// The verdict for one answer: was the business named, at which position among the tracked brands,
// was it recommended, and the order of every tracked brand named.
export function analyzeAnswer(answer, brands) {
  const spans = findMentions(answer, brands);
  const order = [];
  for (const s of spans) if (!order.includes(s.brandId)) order.push(s.brandId);
  const brand = brands.find((b) => b.isBrand);
  const brandSpans = spans.filter((s) => s.brandId === brand.id);
  const position = order.indexOf(brand.id);
  return {
    mentioned: brandSpans.length > 0,
    position: position === -1 ? null : position + 1,
    recommended: isRecommended(answer, brandSpans),
    mentions: order.map((id, i) => ({ brandId: id, name: brands.find((b) => b.id === id).name, position: i + 1 })),
    spans,
  };
}
