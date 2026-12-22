# Precedent — Devpost submission copy (Codegeist 2026)

**Project name:** Precedent
**Tagline:** Decision memory for Jira — capture, connect, and contradict-proof every team decision.
**Category:** Apps for Business Teams

## Inspiration

Teams don't lose time on hard problems. They lose it re-deciding problems they already solved. The decision lives in a comment nobody can find, a meeting nobody attended, or a Slack thread that scrolled away. Six months later a new teammate asks "why are we doing it this way?" and nobody can answer — so the team relitigates it, or worse, quietly contradicts it and breaks something that depended on the original call.

Precedent is the memory layer Jira never had. It makes decisions first-class objects — captured automatically, searchable forever, and loudly surfaced when the team is about to contradict itself.

## What it does

1. **Captures decisions where they happen.** A background trigger watches Jira issue comments for decision language — "we decided", "approved", "going with", "decided against", "descoped". The moment a decision is written, it becomes a structured, searchable record: statement, polarity (affirm/reject), issue, author, timestamp.
2. **Surfaces related precedent.** Every issue gets a Precedent panel showing decisions linked to it and decisions on other issues that share its context — so you see the history before you comment.
3. **Catches contradictions.** When a new decision shares context with an older one but takes the opposite stance, Precedent flags it and comments the conflict back onto the issue with citations — "this contradicts 'we decided against SSO' from PROJ-12, shared context: saml, okta". No more silent reversals.
4. **Answers why-questions.** A Rovo agent answers "why did we decide X?" with the actual precedents and their sources.
5. **Exposes decisions to other agents.** A webtrigger endpoint exposes `search_precedents` as an MCP-compatible tool surface, so any agent in the toolchain can ask "was this already decided?" before acting.
6. **Decision log.** A global page gives the whole team a searchable audit trail of every recorded decision — affirmations and rejections, who said it, where, and which ones are in conflict.

## How we built it

- **Atlassian Forge** — the entire app runs on Forge: UI Kit panels and pages, hosted backend resolvers, Forge storage for the decision records. Nothing leaves the tenant; there's no external server.
- **Decision detection** is deterministic, not a black box — a rule engine over decision language patterns with polarity extraction and keyword indexing. Every captured decision can be explained ("this comment matched 'decided against' with keywords saml, okta, pricing").
- **Contradiction detection** combines context overlap (shared domain keywords) with opposing polarity — so "we decided to use Okta SSO" and "we won't do SAML auth" ring the alarm, while "we decided to use Okta" and "we decided to add SAML to Okta" do not.
- **Comment triggers** listen to Jira issue-comment events and capture decisions automatically at write time — zero workflow change for the team.
- **Rovo agent** module answers precedent questions with citations.
- **Webtrigger** exposes the search surface as an MCP-compatible endpoint for external agents.

## Challenges we ran into

The honest hard part isn't detecting "decided" — it's knowing which *other* decisions are relevant. Naive full-text search floods; naive exact-match misses everything. The keyword-overlap + polarity model lands in the middle: explainable, fast enough to run inside Forge's invocation limits on every comment, and good enough to catch real contradictions without crying wolf.

## Accomplishments we're proud of

- The contradiction alarm working end-to-end: write decision A in one issue, write a contradicting decision B in another, and watch the system connect them — automatically — with evidence.
- The entire capture → store → search → conflict pipeline running 100% inside Forge, on free-tier infrastructure, with zero external services.
- One mechanism serving four jobs: memory, retrieval, conflict detection, and agent-facing query — instead of four bolted-on features.

## What we learned

Decisions are the least-preserved high-value artifact in a team's knowledge base. Jira stores the *outcome* (the ticket closed) but not the *reason* — and the reason is what the next person needs. Giving decisions structure turns a comment stream into institutional memory.

## What's next for Precedent

- **Teamwork Graph write-path** — decision records as first-class graph objects, linking decisions to the people, docs, and work items they touch, so "who decided this" traverses the graph.
- Confluence page capture — decisions made in docs, not just tickets.
- Decision staleness — flagging precedents whose assumptions have expired.
- Marketplace listing — submission for review is in progress.

## Built with

Atlassian Forge (UI Kit, storage, triggers, webtriggers, Rovo agent module) · Jira Cloud REST API · TypeScript/JavaScript · Deterministic rule engine (no external AI services)

## Bonus-field coverage (for the description box)

- Rovo/Assignable agent: `precedentAgentAction` — answers "why did we decide X?" with cited precedents.
- Atlassian MCP app: webtrigger exposes a `search_precedents` MCP-compatible tool endpoint.
- Teamwork Graph integration: decision records are structured for graph write-path; capture pipeline extracts the entities (issue, author, statement, polarity) the graph stores.
- Marketplace: submitted for listing (review ticket: [LINK])
