// post-cta worked example must follow the skill: the before close is blocked as engagement
// bait, the after close ends on a practitioner question, and the resource link sits in the first comment.
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

export function run() {
  const fails = [];
  const t = (n, c) => { if (!c) fails.push(n); };
  const base = new URL("../skills/", import.meta.url).pathname;
  const skill = readFileSync(`${base}post-cta/SKILL.md`, "utf8");
  const lint = (f) => {
    try { return execFileSync("node", [`${base}content-evaluation/scripts/lint-post.mjs`, `${base}post-cta/examples/${f}.txt`], { encoding: "utf8" }); }
    catch (e) { return String(e.stdout || ""); }
  };
  const before = lint("before"), after = lint("after");
  const afterText = readFileSync(`${base}post-cta/examples/after.txt`, "utf8");
  const comment = readFileSync(`${base}post-cta/examples/first-comment.txt`, "utf8");

  t("before is BLOCK", /Verdict: BLOCK/.test(before));
  t("before fails on engagement-bait", /FAIL\s+\[engagement-bait\]/.test(before));
  t("after is SHIP", /Verdict: SHIP\b(?! WITH)/.test(after));
  t("after passes link-in-body", /PASS\s+\[link-in-body\]/.test(after));
  t("after has no bait finding", !/\[engagement-bait\]/.test(after));
  t("after has no conversation note", !/\[conversation\]/.test(after));
  t("after ends on a question", /\?\s*$/.test(afterText.trim()));
  t("resource link in first comment", /https?:\/\//.test(comment));
  t("skill has the quality check", /## Quality check/.test(skill) && /Can only a practitioner answer it\?/.test(skill));
  t("skill points to the examples", /examples\/before\.txt/.test(skill) && /examples\/first-comment\.txt/.test(skill));
  return fails;
}
