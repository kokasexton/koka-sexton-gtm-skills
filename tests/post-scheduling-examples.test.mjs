// post-scheduling worked example must follow the skill: the before plan breaks the cadence rules, the
// after plan matches what skills/content-calendar actually builds, and the tool refuses the before cadence.
import { readFileSync } from "node:fs";
import { buildCalendar } from "../skills/content-calendar/scripts/content-calendar.mjs";

export function run() {
  const fails = [];
  const t = (n, c) => { if (!c) fails.push(n); };
  const base = new URL("../skills/", import.meta.url).pathname;
  const skill = readFileSync(`${base}post-scheduling/SKILL.md`, "utf8");
  const before = readFileSync(`${base}post-scheduling/examples/before.md`, "utf8");
  const after = readFileSync(`${base}post-scheduling/examples/after.md`, "utf8");
  const cfg = { pillars: [{ name: "Finance, plainly", angles: ["a", "b", "c", "d", "e", "f", "g", "h"] }], start: "2026-12-07", per_week: 4 };

  t("before posts daily", /every day, seven days/i.test(before));
  t("before launches on Friday", /Friday gets the big launch/.test(before));
  t("before edits in the first hour", /Edit the post at minute 20/.test(before));
  t("before leans on likes from the team", /like every post/.test(before));
  t("after is 4 posts a week, Monday to Thursday", /4 posts a week: Monday, Tuesday, Wednesday, Thursday/.test(after));
  t("after slot is 14:00 UTC", /14:00 UTC/.test(after));
  t("after leaves Friday empty", /Friday: no post/.test(after));

  let threw = "";
  try { buildCalendar({ ...cfg, per_week: 7 }); } catch (e) { threw = e.message; }
  t("tool refuses the before cadence", /past the 3-5 posts a week/.test(threw));
  const cal = buildCalendar(cfg);
  const wk1 = cal.slots.filter((s) => s.week === 1).map((s) => s.utc_weekday);
  t("tool builds Mon-Thu", wk1.join(",") === "Mon,Tue,Wed,Thu");
  t("tool slot is 14:00 UTC", cal.slot_utc === "14:00");
  t("tool schedules no Friday", !cal.slots.some((s) => s.utc_weekday === "Fri"));

  t("skill has the quality check", /## Quality check/.test(skill) && /Inside 3-5 posts\?/.test(skill));
  t("skill points to the examples", /examples\/before\.md/.test(skill) && /examples\/after\.md/.test(skill));
  return fails;
}
