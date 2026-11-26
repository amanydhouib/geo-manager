// The mission layer's one rule: what should the user do next, and where?
// The manager speaks first (read the memo), then the open tasks in order of impact.

export function currentObjective({ visited, topActions }) {
  if (!visited.includes('briefing')) {
    return { stationId: 'briefing', verb: 'Go to', text: 'the briefing table and read this week’s memo' };
  }
  const next = topActions.find((a) => a.status !== 'done');
  if (next) {
    return {
      stationId: 'actions',
      verb: next.status === 'in_progress' ? 'Finish' : 'Start',
      text: next.title,
    };
  }
  return { stationId: 'visibility', verb: 'All tasks done.', text: 'Check the TV next week to see what changed' };
}

const IMPACT = { high: 'High', medium: 'Medium', low: 'Low' };
const METRIC = {
  visibility: 'visibility score',
  share_of_voice: 'share of voice',
  sentiment: 'sentiment',
  recommendation_rate: 'recommendation rate',
};

// The line under "Task complete": what finishing it is expected to move.
export function expectedPayoff(action) {
  return `Expected impact: ${IMPACT[action.impact]} on ${METRIC[action.targetMetric] || 'visibility'}`;
}

// The banner after a live call in the phone booth.
export function callVerdict(analysis, brandName) {
  if (!analysis.mentioned) {
    return { headline: 'Not mentioned', title: `The engine did not name ${brandName}`, detail: 'This prompt needs work. See which sites the engines rely on.' };
  }
  return {
    headline: analysis.position === 1 ? 'First pick' : `Mentioned #${analysis.position}`,
    title: `${brandName} was named ${analysis.position === 1 ? 'first' : `#${analysis.position} of ${analysis.mentions.length}`}`,
    detail: analysis.recommended ? 'Recommended, not just named' : 'Named, but not recommended',
  };
}
