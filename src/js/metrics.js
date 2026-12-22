// Pure calculations over the inquiries array (SPEC.md, section 5.2).

const HOUR_MS = 36e5;

export const isOpen = (inquiry) => inquiry.status !== 'resolved';

export function computeKpis(inquiries) {
  const open = inquiries.filter(isOpen);
  const resolved = inquiries.filter((q) => !isOpen(q) && q.resolvedAt);
  const ratings = inquiries.map((q) => q.satisfaction).filter(Boolean);

  const totalHours = resolved.reduce(
    (sum, q) => sum + (Date.parse(q.resolvedAt) - Date.parse(q.openedAt)) / HOUR_MS,
    0,
  );
  const satisfied = ratings.filter((r) => r.score >= 4).length;

  return {
    open: open.length,
    urgent: open.filter((q) => q.urgency === 'urgent').length,
    resolvedCount: resolved.length,
    // null means "nothing to average", which is not the same as zero.
    avgHandlingHours: resolved.length ? totalHours / resolved.length : null,
    ratingCount: ratings.length,
    csat: ratings.length ? satisfied / ratings.length : null,
    ratingsBySource: {
      survey: ratings.filter((r) => r.source === 'survey').length,
      agentReport: ratings.filter((r) => r.source === 'agent_report').length,
    },
  };
}
