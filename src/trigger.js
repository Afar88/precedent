// Comment trigger: automatic decision capture + contradiction alarm.
import api, { route } from '@forge/api';
import { adfToText, recordDecision, detectDecision } from './backend';

export async function handleComment(event) {
  try {
    const comment = event?.comment || {};
    // Never react to our own output: the contradiction alarm quotes earlier
    // decisions verbatim, and capturing it again would recurse forever.
    const author = comment?.author || {};
    if (
      author.accountType === 'app' ||
      (author.displayName || '').toLowerCase() === 'precedent' ||
      event?.isAppCreated === true
    ) {
      return { captured: false, reason: 'self-comment' };
    }
    const bodyText = typeof comment.body === 'string' ? comment.body : adfToText(comment.body);
    const issueKey = event?.issue?.key || null;
    const detected = detectDecision(bodyText);
    if (!detected) {
      console.log('no decision language detected');
      return { captured: false };
    }
    const { saved, conflicts } = await recordDecision({
      statement: detected.statement,
      polarity: detected.polarity,
      issueKey,
      source: 'comment',
      author: comment?.author?.displayName || null,
    });
    console.log(`captured decision ${saved.id} polarity=${saved.polarity} conflicts=${conflicts.length}`);

    // Contradiction alarm: comment the conflict back onto the issue with citations.
    if (conflicts.length && issueKey) {
      const note =
        'Precedent conflict detected: this decision contradicts ' +
        conflicts
          .map((c) => `"${c.statement}" (${c.issueKey || 'unlinked'}, ${c.polarity})`)
          .join('; ') +
        ` — shared context: ${conflicts[0].sharedKeywords.join(', ')}`;
      try {
        await api.asApp().requestJira(route`/rest/api/3/issue/${issueKey}/comment`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            body: {
              type: 'doc',
              version: 1,
              content: [{ type: 'paragraph', content: [{ type: 'text', text: note }] }],
            },
          }),
        });
      } catch (e) {
        console.log('conflict comment failed (non-fatal):', String(e));
      }
    }
    return { captured: true, id: saved.id, conflicts: conflicts.length };
  } catch (e) {
    console.log('trigger error:', String(e));
    return { captured: false, error: String(e) };
  }
}
