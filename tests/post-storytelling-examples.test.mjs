// post-storytelling worked example must follow the skill: the before is one adjective-heavy wall that the
// linter flags; the after is long, broken into paragraphs, uses numbered steps and ends on a question.
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

export function run() {
  const fails = [];
  const t = (n, c) => { if (!c) fails.push(n); };
  const base = new URL("../skills/", import.meta.url).pathname;
  const skill = readFileSync(`${base}post-storytelling/SKILL.md`, "utf8");
  const lint = (f) => {
    try { return execFileSync("node", [`${base}content-evaluation/scripts/lint-post.mjs`, `${base}post-storytelling/examples/${f}.txt`], { encoding: "utf8" }); }
    catch (e) { return String(e.stdout || ""); }
  };
  const before = lint("before"), after = lint("after");
  const bText = readFileSync(`${base}post-storytelling/examples/before.txt`, "utf8");
  const aText = readFileSync(`${base}post-storytelling/examples/after.txt`, "utf8");

  t("before is SHIP WITH EDITS", /Verdict: SHIP WITH EDITS/.test(before));
  t("before warns on whitespace", /WARN\s+\[whitespace\]/.test(before));
  t("before warns on length", /WARN\s+\[length\]/.test(before));
  t("before closes on a weak question", /Thoughts\?\s*$/.test(bText.trim()));
  t("after is clean SHIP", /Verdict: SHIP\s+\(0 fail, 0 warn\)/.test(after));
  t("after is 1,500+ chars", aText.length >= 1500);
  t("after has numbered steps", /^1\. /m.test(aText) && /^3\. /m.test(aText));
  t("after ends on a question", /\?\s*$/.test(aText.trim()));
  t("skill has the quality check", /## Quality check/.test(skill) && /Can you state the lesson in one sentence\?/.test(skill));
  t("skill points to the examples", /examples\/before\.txt/.test(skill) && /examples\/after\.txt/.test(skill));
  return fails;
}
