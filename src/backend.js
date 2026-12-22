// Shared backend logic for Precedent: capture, storage, contradiction, search.
import { detectDecision, keywords, findContradictions, searchDecisions, overlap } from './decisions';
import { saveDecision, allDecisions, deleteDecision } from './store';

// Walk Jira's Atlassian Document Format and pull plain text out of it.
export function adfToText(node) {
  if (!node) return '';
  if (typeof node === 'string') return node;
  let out = '';
  if (node.text) out += node.text + ' ';
  if (Array.isArray(node.content)) {
    for (const c of node.content) out += adfToText(c);
  }
  return out;
}

// Persist a decision and backlink any contradictions it creates.
// Returns the saved record plus the list of conflicting prior decisions.
export async function recordDecision({ statement, polarity, issueKey, source, author }) {
  const record = {
    statement,
    polarity,
    issueKey: issueKey || null,
    source: source || 'manual',
    author: author || null,
    keywords: keywords(statement),
    contradicts: [],
  };
  const existing = await allDecisions();
  const conflicts = findContradictions(record, existing);
  record.contradicts = conflicts.map((c) => c.id);
  const saved = await saveDecision(record);
  for (const c of conflicts) {
    const other = existing.find((d) => d.id === c.id);
    if (other) {
      other.contradicts = Array.from(new Set([...(other.contradicts || []), saved.id]));
      await saveDecision(other);
    }
  }
  return { saved, conflicts };
}

export { detectDecision, keywords, findContradictions, searchDecisions, overlap, allDecisions, deleteDecision };
