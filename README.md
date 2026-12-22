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

## Try it in 3 minutes (judges)

1. **Install** — open the [installation link](https://developer.atlassian.com/console/install/efd7f868-bd88-4828-a004-3e64de74ef03?signature=AYABeJ0vICDY6MYQmh6ASWde0f8AAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBBM5xx7OeiEDl4q0KBqGSAQAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDMA8XlJbrUDFz5NF6wIBEIA7uEmc%2F8kR%2FBbkmboy%2BUT22gJDEB98p3NzmnQeVRVUjO9mUYAOMyTgZkpZDpdcZwT8Tp4%2B%2F9RUVXsHTOAAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgGhkWQS7z2rLUUTVgcT%2B31jAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMlQrUg%2BPQ53SJ5OS5AgEQgDuLxzlGHXg5t%2BJGEn4k%2Bnl%2BIrnQwanxSm0KHcoBruvZhSKjuH1Sog3QykO%2BLW%2BGCsFJimeKP5Oz9JoStQAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAb5rkczE3p1uR5tDggzFOIAAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAx3tgWcF%2FDHNHLhv0MCARCAO1yfBf3eLQleN%2BuI3KJFTIXqLxgPakSDGuoRIsSp6fqIe6K9gU2YhntK2Spjh2hYP7njQvUdzkqu2vyrAgAAAAAMAAAQAAAAAAAAAAAAAAAAAGFPmrIMODp4HbjDcSTVvzf%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADLr%2FKWlxbx84nW1rg6HN2%2FjfVvqimQMEB0sGAfHlPmgfgmB8BXWhssUhDBL86qxf6wbsmcnmpsitXvCG7Uqs2xPh3Y%3D&product=jira) and install Precedent on your Jira Cloud site (standard Forge install, admin approval).
2. **Capture** — on any issue, comment e.g. *"we decided to go with PostgreSQL for the billing service"*. Within seconds the decision is captured automatically — open the issue's **Precedents panel** to see it recorded with an affirmative polarity badge.
3. **Contradict** — on a *different* issue, comment e.g. *"we decided against PostgreSQL — going with MySQL instead"*. Precedent posts a **conflict alarm** comment citing the original decision, its issue key, polarity, and the shared context keywords.
4. **Audit** — open **Precedent — Decision Log** from the Jira Apps menu: the team-wide searchable memory of every captured decision, conflicts flagged.
5. **Ask** — in Rovo chat, ask the Precedent agent *"why did we decide this?"* or *"which of our decisions are in conflict?"* — it answers with cited precedents.
6. **Agent access** — the same `search_precedents` / `list_conflicts` tools are exposed via `rovo:mcp`, so any MCP-compatible agent can query the decision memory.

No credentials or external setup needed: everything runs inside Atlassian Forge — storage, compute, and AI surfaces included. Nothing leaves the tenant.

## Development

```
forge login
forge deploy
forge install   # select your dev site
```

## Verification

The detection engine is covered by `testdec.js` — 6/6 capture cases plus the end-to-end contradiction scenario: decision A affirms Okta SSO on one issue, decision B rejects Okta SSO on another, the engine links them with shared context `[sso, okta]`.
