---
name: precedent-lookup
description: Look up what the team decided, why, and whether the decision still stands — for any why-question, was-this-decided question, or consistency check.
---

# Precedent lookup

Use this skill whenever the user asks why something is done a certain way, whether a topic was already decided, or whether the team is contradicting an earlier decision.

## Procedure

1. Call search-precedents with the user's question or the key topic. Do not paraphrase away the domain terms — acronyms and product names carry the most retrieval weight.
2. If the results include decisions marked contradicted, also call list-conflicts to see the full conflict picture before answering.
3. Answer with:
   - The decision itself, quoted, with its issue key and date.
   - Whether it was affirmative or a rejection.
   - A clear warning if it has since been contradicted, quoting the contradicting decision.
4. If nothing matches, say so honestly and suggest recording the decision via the Precedent panel on the relevant issue.

## Notes

- Decisions are captured automatically from Jira comments containing decision language, and manually from the issue panel.
- Contradiction means: shared context (keywords) with opposing polarity — not mere topical overlap.
