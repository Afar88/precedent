import Resolver from '@forge/resolver';
import { allDecisions, searchDecisions } from '../backend';

const resolver = new Resolver();

resolver.define('getDecisionLog', async ({ payload }) => {
  const all = await allDecisions();
  const q = payload?.query || '';
  const results = q ? searchDecisions(q, all) : all;
  return {
    decisions: results.slice(0, 50),
    total: all.length,
    conflictCount: all.filter((d) => (d.contradicts || []).length > 0).length,
  };
});

export const handler = resolver.getDefinitions();
