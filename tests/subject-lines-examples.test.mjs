// subject-lines worked example must follow the real cold-email linter:
// every "before" subject draws a fail or warn, every "after" subject lints clean.
import { readFileSync } from "node:fs";
import { lintEmail } from "../skills/cold-email/scripts/lint-email.mjs";

export function run() {
  const fails = [];
  const t = (n, c) => { if (!c) fails.push(n); };
  const base = new URL("../skills/", import.meta.url).pathname;
  const skill = readFileSync(`${base}subject-lines/SKILL.md`, "utf8");
  const lines = (f) => readFileSync(`${base}subject-lines/examples/${f}`, "utf8").split("\n").map((l) => l.trim()).filter(Boolean);
  const body = "Maria,\n\nYou mentioned rebuilding pipeline reviews. Want the two-line method?\n\nSam";
  const subj = (s) => lintEmail(`Subject: ${s}\n\n${body}`, { touch: 1 }).findings.find((f) => f.id === "subject");

  const before = lines("before.txt");
  const after = lines("after.txt");
  t("four before subjects", before.length === 4);
  t("four after subjects", after.length === 4);
  for (const s of before) {
    const f = subj(s);
    t(`before flagged: ${s}`, f && f.level !== "pass");
  }
  for (const s of after) {
    const f = subj(s);
    t(`after passes: ${s}`, f && f.level === "pass");
    const w = s.split(/\s+/).length;
    t(`after is 2-5 words: ${s}`, w >= 2 && w <= 5);
  }
  t("after matches the skill's table", after.every((s) => skill.includes("`" + s + "`")));
  t("test plan names one variable", /One variable/.test(readFileSync(`${base}subject-lines/examples/test-plan.md`, "utf8")));
  t("skill has the quality check", /## Quality check/.test(skill) && /Is the test fair\?/.test(skill));
  t("skill points to the examples", /examples\/before\.txt/.test(skill) && /examples\/after\.txt/.test(skill));
  return fails;
}
