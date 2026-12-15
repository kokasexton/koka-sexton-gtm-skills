// post-hooks worked example must follow the skill: the before opener is flagged as generic,
// the after opener leads with a specific result inside 200 characters and the post ends on a question.
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

export function run() {
  const fails = [];
  const t = (n, c) => { if (!c) fails.push(n); };
  const base = new URL("../skills/", import.meta.url).pathname;
  const skill = readFileSync(`${base}post-hooks/SKILL.md`, "utf8");
  const lint = (f) => {
    try { return execFileSync("node", [`${base}content-evaluation/scripts/lint-post.mjs`, `${base}post-hooks/examples/${f}.txt`], { encoding: "utf8" }); }
    catch (e) { return String(e.stdout || ""); }
  };
  const before = lint("before"), after = lint("after");
  const afterText = readFileSync(`${base}post-hooks/examples/after.txt`, "utf8");
  const firstLine = afterText.split("\n")[0];

  t("before warns on generic hook", /WARN\s+\[hook\] Generic opener/.test(before));
  t("after passes the hook check", /PASS\s+\[hook\]/.test(after));
  t("after has no generic opener warning", !/Generic opener/.test(after));
  t("after has no fails", !/FAIL/.test(after));
  t("after first line under 200 chars", firstLine.length > 0 && firstLine.length <= 200);
  t("after first line has a number word", /\bthree\b|\d/.test(firstLine));
  t("after ends on a question", /\?\s*$/.test(afterText.trim()));
  t("skill has the quality check", /## Quality check/.test(skill) && /Could anyone else open with it\?/.test(skill));
  t("skill points to the examples", /examples\/before\.txt/.test(skill) && /examples\/after\.txt/.test(skill));
  return fails;
}
