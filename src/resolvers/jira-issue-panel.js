import Resolver from '@forge/resolver';
import { recordDecision, allDecisions, deleteDecision, keywords, overlap } from '../backend';

const resolver = new Resolver();

// Panel data: decisions linked to this issue + related decisions elsewhere.
resolver.define('getIssuePanelData', async ({ context }) => {
  const issueKey = context?.extension?.issue?.key || null;
  const all = await allDecisions();
  const linked = all.filter((d) => d.issueKey === issueKey);
  // Rank cross-issue precedent by shared context with the linked decisions'
  // keywords (a proxy for what this issue is about).
  const contextKw = [...new Set(linked.flatMap((d) => d.keywords || []))];
  const related = all
    .filter((d) => d.issueKey !== issueKey)
    .map((d) => ({ ...d, shared: overlap(contextKw, d.keywords || []) }))
    .filter((d) => d.shared.length >= 1)
    .slice(0, 5);
  return {
    linked,
    related,
    stats: {
      total: all.length,
      contradictions: all.filter((d) => (d.contradicts || []).length > 0).length,
    },
    issueKey,
  };
});

resolver.define('addManualDecision', async ({ payload }) => {
  const { statement, polarity, issueKey } = payload || {};
  if (!statement || !polarity) return { error: 'statement and polarity required' };
  const { saved, conflicts } = await recordDecision({ statement, polarity, issueKey, source: 'manual' });
  return { saved, conflicts };
});

resolver.define('deleteDecision', async ({ payload }) => {
  if (!payload?.id) return { error: 'id required' };
  await deleteDecision(payload.id);
  return { ok: true };
});

export const handler = resolver.getDefinitions();
