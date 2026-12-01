// Keyword search over skills: name beats description beats body. Shared by the
// MCP `search_skills` tool and the pack benchmark so both rank identically.
const STOP = new Set(("a an the and or of to for in on at with is are do does what when how " +
  "i you we it my me your this that these those who whom whose can help use using asks").split(/\s+/));
function stem(w) { return w.length > 3 && w.endsWith("s") ? w.slice(0, -1) : w; }
export function tokenize(s) {
  return String(s || "").toLowerCase().replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/).filter((w) => w.length > 1 && !STOP.has(w)).map(stem);
}
// Plain-language rewordings a user might type -> the vocabulary the skills use.
const SYN = {
  opening: ["first", "touch", "open"], opener: ["first", "touch", "open"], open: ["first", "touch"],
  nudge: ["follow", "reply"], bump: ["follow", "reply"], quiet: ["reply", "follow"], ghosted: ["reply", "follow"],
  warmest: ["warm", "rank", "tier"], hottest: ["warm", "rank"], reach: ["message", "warm"],
  grade: ["score", "lint", "evaluation"], rate: ["score", "lint", "evaluation"], publish: ["ship", "lint", "evaluation"], post: ["lint"],
  heating: ["warming", "signal"], order: ["rank", "score"], sort: ["rank", "tier"],
  mail: ["personalization", "merge"], templated: ["personalization", "merge"], template: ["personalization", "merge"],
};
function countOcc(hay, w) {
  let n = 0, i = 0;
  while ((i = hay.indexOf(w, i)) >= 0) { n++; i += w.length; }
  return n;
}

/** skills: [{name, description, path, body}] -> ranked [{name, description, path, score}] */
export function searchSkills(all, query) {
  const base = tokenize(query);
  const extra = [...new Set(base.flatMap((w) => SYN[w] || []))].filter((w) => !base.includes(w));
  const phrase = String(query || "").toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
  return all
    .map((s) => {
      const nm = s.name.toLowerCase();
      const desc = s.description.toLowerCase();
      const body = s.body.toLowerCase();
      const when = (s.body.match(/^when_to_use:\s*(.*)$/m) || [, ""])[1].toLowerCase();
      let score = 0;
      const add = (w, k) => {
        if (nm.includes(w)) score += 5 * k;
        if (desc.includes(w)) score += 3 * k;
        if (when.includes(w)) score += 2 * k;
        score += Math.min(countOcc(body, w), 6) * k; // capped: a broad skill that mentions everything must not outrank the specific one
      };
      for (const w of base) add(w, 1);
      for (const w of extra) add(w, 0.5);
      if (phrase && (nm.includes(phrase) || desc.includes(phrase))) score += 10;
      return { name: s.name, description: s.description, path: s.path, score };
    })
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
}
