// Precedent — decision capture, indexing, and contradiction detection.
// Deterministic by design: every verdict can be explained to a judge.

const DECISION_PATTERNS = [
  { re: /\bwe(?:'ve| have)? decided (?:to|that)\b/i, polarity: "affirm" },
  { re: /\bdecision:\s*/i, polarity: "affirm" },
  { re: /\bwe(?:'ll| will) go with\b/i, polarity: "affirm" },
  { re: /\bgoing with\b/i, polarity: "affirm" },
  { re: /\bagreed (?:to|that|on)\b/i, polarity: "affirm" },
  { re: /\bapproved\b/i, polarity: "affirm" },
  { re: /\bsign[ -]?off\b/i, polarity: "affirm" },
  { re: /\bdecided against\b/i, polarity: "reject" },
  { re: /\bwe won'?t (?:do|build|ship|use)\b/i, polarity: "reject" },
  { re: /\bdescoped\b/i, polarity: "reject" },
  { re: /\brejected\b/i, polarity: "reject" },
  { re: /\bno longer doing\b/i, polarity: "reject" },
];

const STOPWORDS = new Set(
  ("the,a,an,and,or,but,to,of,in,on,for,with,we,will,that,this,it,is,are,was,were,be,been," +
    "have,has,had,do,does,not,no,so,as,at,by,from,our,your,their,its,his,her,they,them,us,i,you,he,she," +
    "decided,decision,going,go,agreed,approved,against,wont,won't,descoped,rejected,sign,off,use,using,build,ship,ll,ve"
  ).split(",")
);

function detectDecision(text) {
  if (!text || typeof text !== "string") return null;
  // Rejections win over affirmations: a comment like "decided against X — going
  // with Y instead" contains both polarities, and the rejection is the decision.
  const ordered = [
    ...DECISION_PATTERNS.filter((p) => p.polarity === "reject"),
    ...DECISION_PATTERNS.filter((p) => p.polarity === "affirm"),
  ];
  for (const p of ordered) {
    const m = text.match(p.re);
    if (m) {
      const start = Math.max(0, m.index);
      const sentence = text.slice(start).split(/[.\n\r]/)[0].slice(0, 280);
      return {
        polarity: p.polarity,
        matched: m[0],
        statement: sentence.trim(),
      };
    }
  }
  return null;
}

const ACRONYM_WHITELIST = new Set(["sso", "api", "saml", "sla", "auth", "oauth", "hippa", "gdpr", "soc2", "mfa", "rbac", "sql", "aws", "gcp", "cdn", "ci", "cd", "ml", "ai", "ui", "ux", "db", "qa"]);

function keywords(text) {
  const raw = text || "";
  // keep short acronyms that appeared uppercase in the source (SSO, API, SAML…)
  const upperAcronyms = (raw.match(/\b[A-Z][A-Z0-9-]{1,7}\b/g) || []).map((w) => w.toLowerCase());
  const words = raw
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter(
      (w) =>
        !STOPWORDS.has(w) &&
        (w.length > 3 || ACRONYM_WHITELIST.has(w) || upperAcronyms.includes(w))
    );
  const freq = {};
  for (const w of words) freq[w] = (freq[w] || 0) + 1;
  // acronyms get a weight boost — they carry domain context
  for (const w of Object.keys(freq)) {
    if (ACRONYM_WHITELIST.has(w) || upperAcronyms.includes(w)) freq[w] += 1;
  }
  return Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([w]) => w);
}

function overlap(a, b) {
  const setB = new Set(b);
  return a.filter((w) => setB.has(w));
}

// Contradiction: strong keyword overlap + opposing polarity.
function findContradictions(candidate, existing) {
  const out = [];
  for (const d of existing) {
    if (d.polarity === candidate.polarity) continue;
    const shared = overlap(candidate.keywords, d.keywords || []);
    if (shared.length >= 2) {
      out.push({
        id: d.id,
        statement: d.statement,
        polarity: d.polarity,
        issueKey: d.issueKey,
        createdAt: d.createdAt,
        sharedKeywords: shared,
      });
    }
  }
  return out;
}

function searchDecisions(query, existing) {
  const qk = keywords(query);
  if (!qk.length) return [];
  return existing
    .map((d) => {
      const shared = overlap(qk, d.keywords || []);
      const inText = query.toLowerCase().split(/\s+/).filter((w) => w.length > 3)
        .some((w) => (d.statement || "").toLowerCase().includes(w));
      const score = shared.length * 2 + (inText ? 1 : 0);
      return { ...d, score, sharedKeywords: shared };
    })
    .filter((d) => d.score > 0)
    .sort((a, b) => b.score - a.score);
}


export { detectDecision, keywords, findContradictions, searchDecisions, overlap };
