# Precedent

**Decision memory for Jira — capture, connect, and contradict-proof every team decision.**

Built for Atlassian Codegeist 2026. Category: Apps for Business Teams.

## The problem

Teams don't lose time on hard problems. They lose it re-deciding problems they already solved. The decision lives in a comment nobody can find — and six months later the team relitigates it, or worse, silently contradicts it and breaks something that depended on the original call.

## What it does

- **Captures decisions where they happen** — a comment trigger detects decision language ("we decided", "approved", "decided against", "descoped") and stores structured records automatically. Zero workflow change.
- **Surfaces related precedent** — every issue gets a panel showing its own decisions plus related decisions from across the project.
- **Catches contradictions** — when a new decision shares context with an older one but takes the opposite stance, Precedent links them and comments the alarm back onto the issue with citations.
- **Answers why-questions** — a Rovo agent answers "why did we decide X?" with cited precedents.
- **Exposes decisions to other agents** — a webtrigger serves `search_precedents` as an MCP-compatible endpoint.
- **Auditable decision log** — a global page gives the whole team a searchable trail of every recorded decision.

## Architecture

```
Jira comment ──► trigger ──► detectDecision() ──► Forge storage
                                 │
                                 ├─► keyword index (acronym-aware)
                                 └─► contradiction scan ──► alarm comment on issue

issue panel ──► linked + related decisions
global page ──► decision log + search
rovo agent  ──► precedent Q&A with citations
webtrigger  ──► MCP-compatible search_precedents endpoint
```

Detection is **deterministic by design** — a rule engine over decision-language patterns with polarity extraction, not a black-box LLM. Every captured decision can be explained ("matched 'decided against', keywords: sso, okta"), and the contradiction model (shared context + opposing polarity) doesn't cry wolf on agreeing decisions.

## Repository layout

- `src/decisions.js` — detection, keyword indexing, contradiction + search engine
- `src/store.js` — Forge-storage backed decision records
- `src/index.js` — resolvers, comment trigger, MCP webtrigger, rovo action
- `src/frontend/panel.jsx` — Jira issue panel (UI kit)
- `src/frontend/log.jsx` — global decision log page
- `manifest.yml` — Forge modules: issue panel, global page, trigger, webtrigger, rovo agent

## Development

```
forge login
forge deploy
forge install   # select your dev site
```

## Verification

The detection engine is covered by `testdec.js` — 6/6 capture cases plus the end-to-end contradiction scenario: decision A affirms Okta SSO on one issue, decision B rejects Okta SSO on another, the engine links them with shared context `[sso, okta]`.
