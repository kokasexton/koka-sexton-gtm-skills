// post-engagement worked example must follow the skill: the before replies are thin and the DM pitches
// after one comment; the after replies are substantive, end on a question, and the DM carries no pitch.
import { readFileSync } from "node:fs";

export function run() {
  const fails = [];
  const t = (n, c) => { if (!c) fails.push(n); };
  const base = new URL("../skills/post-engagement/", import.meta.url).pathname;
  const skill = readFileSync(`${base}SKILL.md`, "utf8");
  const lines = (f) => readFileSync(`${base}examples/${f}.txt`, "utf8").split("\n");
  const pick = (ls, p) => ls.filter((l) => l.startsWith(p)).map((l) => l.slice(p.length).trim());
  const bReplies = pick(lines("before"), "Reply:"), aReplies = pick(lines("after"), "Reply:");
  const bDm = pick(lines("before"), "DM ")[0] || "", aDm = pick(lines("after"), "DM ")[0] || "";
  const pitch = /\b(demo|\d+ minutes|book a|schedule|we help)\b/i;

  t("before has replies", bReplies.length >= 2);
  t("before replies are thin (<40 chars)", bReplies.every((r) => r.length < 40));
  t("before DM pitches", pitch.test(bDm));
  t("after has replies", aReplies.length >= 2);
  t("after replies substantive (40+ chars)", aReplies.every((r) => r.length >= 40));
  t("after replies end on a question", aReplies.every((r) => /\?\s*$/.test(r)));
  t("after DM has no pitch", aDm.length > 0 && !pitch.test(aDm));
  t("after DM offers something specific", /\bsend it\?/i.test(aDm) && /wr[oi]te(-| )?up/i.test(aDm));
  t("after DM follows 2-3 engagements", /third engagement/.test(lines("after").join("\n")));
  t("skill has the quality check", /## Quality check/.test(skill) && /Is the DM earned\?/.test(skill));
  t("skill points to the examples", /examples\/before\.txt/.test(skill) && /examples\/after\.txt/.test(skill));
  return fails;
}
