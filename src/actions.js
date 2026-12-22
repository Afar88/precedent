// Actions exposed to the Rovo agent and the rovo:mcp surface — the agent-facing
// query layer over the decision memory.
import { allDecisions, searchDecisions } from './backend';

// search-precedents: the single read-only tool both the in-product agent and
// external MCP clients use to ask "was this already decided?"
export async function searchPrecedents({ payload }) {
  const query = payload?.query || '';
  const all = await allDecisions();
  if (!query.trim()) {
    return {
      total: all.length,
      results: all.slice(0, 10).map(shape),
      note: 'No query supplied; returning the most recent decisions.',
    };
  }
  const results = searchDecisions(query, all);
  return {
    query,
    total: all.length,
    results: results.slice(0, 10).map(shape),
    note: results.length
      ? undefined
      : 'No recorded precedents match. Either no related decision has been captured, or it was never written down — exactly the gap Precedent exists to close.',
  };
}

export async function listConflicts() {
  const all = await allDecisions();
  const conflicted = all.filter((d) => (d.contradicts || []).length > 0);
  return {
    total: conflicted.length,
    results: conflicted.slice(0, 20).map(shape),
  };
}

function shape(d) {
  return {
    statement: d.statement,
    polarity: d.polarity,
    issueKey: d.issueKey,
    author: d.author,
    createdAt: d.createdAt,
    contradicted: (d.contradicts || []).length > 0,
    relevance: d.score,
  };
}
