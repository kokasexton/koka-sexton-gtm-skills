// dm-scripts worked example must follow the skill: opener built on the person's own comment,
// one small ask, three reply paths, one new-angle silence follow-up, no pitch.
import { readFileSync } from "node:fs";

export function run() {
  const fails = [];
  const t = (n, c) => { if (!c) fails.push(n); };
  const base = new URL("../skills/dm-scripts/", import.meta.url);
  const rd = (p) => readFileSync(new URL(p, base), "utf8");
  const skill = rd("SKILL.md");
  const before = rd("examples/before.txt").trim();
  const after = rd("examples/after.txt").trim();
  const opener = after.split(/\n\s*\n/)[0];

  t("before has a pick-your-brain opener", /pick your brain/i.test(before));
  t("before has jargon", /best-in-class|10x/i.test(before));
  t("before asks for 30 minutes", /30 minute/i.test(before));
  t("before attaches a deck", /attached a deck/i.test(before));
  t("before does not reference the comment's content", !/handoff/i.test(before));

  t("opener references the person's own comment", /your comment/i.test(opener) && /handoff notes/i.test(opener));
  t("opener has no pitch or meeting ask", !/demo|calendar|\d+ ?minute|attach|deck|best-in-class|10x/i.test(opener));
  t("opener ends on one question", (opener.match(/\?/g) || []).length === 1 && /\?$/.test(opener));
  t("opener is short", opener.split(/\s+/).length < 60);
  t("yes path present", /^If yes:/m.test(after));
  t("not-now path sets a date", /^If not now:.*March/m.test(after));
  t("no path stops", /^If no:.*won't message again/m.test(after));
  t("silence follow-up adds a new angle", /^Silence, after about a week:/m.test(after) && /second SDR role/.test(after));
  t("after has no jargon", !/best-in-class|10x|leverage|synergy/i.test(after));

  t("skill has the quality check", /## Quality check/.test(skill) && /one question/i.test(skill));
  t("skill points to the examples", /examples\/before\.txt/.test(skill) && /examples\/after\.txt/.test(skill));
  return fails;
}
