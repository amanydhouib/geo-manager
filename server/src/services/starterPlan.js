// The manager's first tasks for a business that just joined. Real, useful steps, not demo data.

const day = (n) => new Date(Date.now() + n * 86_400_000);

// The first tasks for a new business; skips "add competitors" or "add questions" if already done.
export function starterActions(brand, { hasCompetitors, hasPrompts }) {
  const actions = [
    {
      title: `Prove you own ${brand.domain}`,
      why: 'Until you do, anyone could add a business with your name. One DNS record settles it, and only verified owners can claim the domain.',
      targetMetric: 'visibility', impact: 'high', effort: 'S', owner: 'Web team', dueDate: day(3),
    },
    {
      title: 'Make your first call in the phone booth',
      why: 'Ask one question a customer would ask. It shows what an engine says about you today, and gives me something to read.',
      targetMetric: 'visibility', impact: 'high', effort: 'S', owner: 'You', dueDate: day(2),
    },
    {
      title: hasPrompts ? 'Grow your prompt list to 15 questions' : 'Add the questions your customers ask',
      why: 'Engines answer each question differently. Aim for 10 to 20 prompts, in every language your customers use.',
      targetMetric: 'share_of_voice', impact: 'medium', effort: 'S', owner: 'Marketing', dueDate: day(5),
    },
    {
      title: `Check that AI crawlers can read ${brand.domain}`,
      why: `Open ${brand.domain}/robots.txt and make sure it does not block GPTBot, PerplexityBot, ClaudeBot or Google-Extended. A blocked site can’t be quoted.`,
      targetMetric: 'visibility', impact: 'medium', effort: 'S', owner: 'Web team', dueDate: day(7),
    },
  ];
  if (!hasCompetitors) {
    actions.splice(2, 0, {
      title: 'Name your three closest competitors',
      why: 'I compare every answer against them. Without competitors there is no share of voice to track.',
      targetMetric: 'share_of_voice', impact: 'medium', effort: 'S', owner: 'You', dueDate: day(3),
    });
  }
  return actions;
}
