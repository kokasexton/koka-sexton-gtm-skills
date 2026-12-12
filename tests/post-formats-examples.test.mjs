// post-formats worked example must follow the skill: the before post is blocked by the
// linter for the link, the after post ships link-free, and the link moves to the first comment.
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

export function run() {
  const fails = [];
  const t = (n, c) => { if (!c) fails.push(n); };
  const base = new URL("../skills/", import.meta.url).pathname;
  const skill = readFileSync(`${base}post-formats/SKILL.md`, "utf8");
  const lint = (f) => {
    try { return execFileSync("node", [`${base}content-evaluation/scripts/lint-post.mjs`, `${base}post-formats/examples/${f}.txt`], { encoding: "utf8" }); }
    catch (e) { return String(e.stdout || ""); }
  };
  const before = lint("before"), after = lint("after");
  const comment = readFileSync(`${base}post-formats/examples/first-comment.txt`, "utf8");
  const afterText = readFileSync(`${base}post-formats/examples/after.txt`, "utf8");

  t("before is BLOCK", /Verdict: BLOCK/.test(before));
  t("before fails on link-in-body", /FAIL\s+\[link-in-body\]/.test(before));
  t("before has hashtag warning", /WARN\s+\[hashtags\]/.test(before));
  t("after is SHIP", /Verdict: SHIP\b(?! WITH)/.test(after));
  t("after passes link-in-body", /PASS\s+\[link-in-body\]/.test(after));
  t("after has no warnings", !/WARN/.test(after));
  t("after ends on a question", /\?\s*$/.test(afterText.trim()));
  t("link moved to the first comment", /https?:\/\//.test(comment));
  t("skill has the quality check", /## Quality check/.test(skill) && /Body link-free\?/.test(skill));
  t("skill points to the examples", /examples\/before\.txt/.test(skill) && /examples\/first-comment\.txt/.test(skill));
  return fails;
}
