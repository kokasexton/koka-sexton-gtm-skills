// email-personalization worked example must follow the skill and the real cold-email linter.
import { readFileSync } from "node:fs";
import { lintEmail } from "../skills/cold-email/scripts/lint-email.mjs";

export function run() {
  const fails = [];
  const t = (n, c) => { if (!c) fails.push(n); };
  const base = new URL("../skills/", import.meta.url).pathname;
  const skill = readFileSync(`${base}email-personalization/SKILL.md`, "utf8");
  const before = readFileSync(`${base}email-personalization/examples/before.txt`, "utf8");
  const after = readFileSync(`${base}email-personalization/examples/after.txt`, "utf8");
  const ids = (r, level) => r.findings.filter((f) => f.level === level).map((f) => f.id);

  const b = lintEmail(before);
  t("before fails the linter", ids(b, "fail").length >= 3);
  t("before fails on the merge field", ids(b, "fail").includes("merge-field"));
  t("before fails on fake familiarity", ids(b, "fail").includes("fake-familiarity"));
  t("before fails on slop", ids(b, "fail").includes("slop"));

  const a = lintEmail(after);
  t("after has no fails or warns", ids(a, "fail").length === 0 && ids(a, "warn").length === 0);
  const first = after.split("\n").find((l, i) => i > 2 && l.trim()).trim();
  const words = first.split(/\s+/).length;
  t("after personal line is one sentence of 15-25 words", words >= 15 && words <= 25 && (first.match(/[.!?]/g) || []).length === 1);
  t("after has no unfilled merge field", !/\{\{|\[Company\]/.test(after));

  t("skill has the quality check", /## Quality check/.test(skill) && /Could it only go to this person\?/.test(skill));
  t("skill points to the examples", /examples\/before\.txt/.test(skill) && /examples\/after\.txt/.test(skill));
  return fails;
}
