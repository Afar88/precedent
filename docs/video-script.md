# Precedent — demo video script (~3 min target)

## Scene 1 — the problem (0:00–0:25)
VO: "Your team decides something important in a Jira comment. Six months later, nobody can find it. A new teammate asks why — nobody answers. Worse: the team contradicts the decision without knowing it, and something breaks. Precedent is the decision memory layer for Jira."

Visual: quick montage of a Jira issue with buried comments.

## Scene 2 — capture (0:25–0:55)
VO: "Watch. I write a perfectly normal comment — 'we decided to go with Okta for SSO, pricing approved'. The moment I save it, Precedent's trigger detects the decision language and captures it as a structured record. No workflow change. No forms. It just listens."

Visual: type comment in Jira issue PRE-1, save. Show Precedent panel on the issue now showing the decision card with DECIDED badge.

## Scene 3 — the contradiction alarm (0:55–1:40)
VO: "Now the magic. Different issue, different person, three weeks later. They write 'decided against Okta SSO — overkill for a team our size'. Precedent matches the shared context — okta, sso — sees the opposite polarity, and does two things: links the two decisions as conflicts, and comments the alarm right back onto the issue, with citations. Silent reversals are now impossible."

Visual: type contradicting comment in PRE-2. Wait. Reload. Show the conflict comment posted by the app. Show both decision cards now badged CONFLICTED.

## Scene 4 — memory + retrieval (1:40–2:20)
VO: "Every decision lands in the decision log — a searchable audit trail for the whole team. Affirmative and rejected, who said it, where, and which ones are in conflict. And a Rovo agent answers the question everyone actually asks: why did we decide this? — with the actual precedents cited."

Visual: global page, search "okta", results ranked. Rovo agent answering "why did we decide okta?".

## Scene 5 — agents can ask too (2:20–2:45)
VO: "And because decisions should be queryable by any agent in your toolchain — not just humans — Precedent exposes search-precedents as an MCP-compatible endpoint. Your AI tooling can ask 'was this already decided?' before it acts."

Visual: terminal curl to the webtrigger URL, JSON response.

## Scene 6 — close (2:45–3:00)
VO: "Precedent. Capture, connect, and contradict-proof your team's decisions — entirely inside Atlassian Forge. Nothing leaves your tenant."

Visual: logo/title card + Forge badge.
