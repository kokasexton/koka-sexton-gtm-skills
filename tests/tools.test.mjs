// Behaviour tests for the runnable tools, pinned to their worked examples.
// If a tool's output on its own example changes, the SKILL.md that describes
// that example is now wrong too — so this test fails.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "./_util.mjs";
import { lintPost } from "../skills/content-evaluation/scripts/lint-post.mjs";
import { buildWarmList, classifyHeadline, parseCsv } from "../skills/warm-list/scripts/warm-list.mjs";
import { citationCheck } from "../skills/citation-check/scripts/citation-check.mjs";
import { scorePanel, parseCsv as parsePanel } from "../skills/prompt-panel/scripts/panel-score.mjs";
import { lintEmail } from "../skills/cold-email/scripts/lint-email.mjs";
import { cleanList, parseCsv as parseContacts, normLinkedIn } from "../skills/list-building/scripts/list-clean.mjs";
import { scoreSignals, parseCsv as parseSignals } from "../skills/multi-signal/scripts/signal-score.mjs";
import { scoreEvents } from "../skills/signal-model/scripts/signal-model.mjs";
import { buildCalendar } from "../skills/content-calendar/scripts/content-calendar.mjs";
import { checkPosts } from "../skills/month-of-posts/scripts/batch-lint.mjs";
import { readdirSync } from "node:fs";
import { normalizeEvents, parseDate, guessDateFormat, headersOf, suggestMapping, toCsv as eventsToCsv } from "../skills/connect-source/scripts/normalize-events.mjs";
import { validateOperator, levelFor } from "../skills/operator-setup/scripts/operator-config.mjs";
import { parseLedger, due as ledgerDue, seen as ledgerSeen, current as ledgerCurrent, addEntry } from "../skills/operator-setup/scripts/ledger.mjs";
import { buildBrief, loadBrief, toMarkdown as briefMarkdown } from "../skills/weekly-brief/scripts/weekly-brief.mjs";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { ratesFromCounts, plan } from "../skills/outbound-metrics/scripts/pipeline-math.mjs";

const CE = "skills/content-evaluation";
const WL = "skills/warm-list";
const CC = "skills/citation-check";
const PP = "skills/prompt-panel";
const CEM = "skills/cold-email";
const LB = "skills/list-building";
const MS = "skills/multi-signal";
const OM = "skills/outbound-metrics";
const SM = "skills/signal-model";
const read = (p) => readFileSync(join(ROOT, p), "utf8");

export function run() {
  const fails = [];
  const expect = (cond, msg) => cond || fails.push(msg);
  const eq = (got, want, msg) => expect(JSON.stringify(got) === JSON.stringify(want), `${msg}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`);

  /* ---------------------------------------------------------- lint-post */
  const bad = lintPost(read(`${CE}/examples/before.md`), { format: "link" });
  eq(bad.verdict, "BLOCK", "lint-post before.md verdict");
  const badFails = bad.findings.filter((f) => f.level === "fail").map((f) => f.id).sort();
  eq(badFails, ["engagement-bait", "hashtags", "link-in-body", "slop"], "lint-post before.md fails");
  expect(bad.findings.some((f) => f.id === "hot-take"), "lint-post before.md should flag the hot take");

  const good = lintPost(read(`${CE}/examples/after.md`), { format: "image" });
  eq(good.verdict, "SHIP", "lint-post after.md verdict");
  expect(good.stats.chars >= 1500, "lint-post after.md should be in the 1,500+ band");

  eq(lintPost("a\n\n#one #two #three").findings.find((f) => f.id === "hashtags").level, "warn", "3 hashtags → warn");
  eq(lintPost("a\n\n#1a #2b #3c #4d #5e #6f").findings.find((f) => f.id === "hashtags").level, "fail", "6 hashtags → fail");
  eq(lintPost("x".repeat(1500)).findings.find((f) => f.id === "length").level, "pass", "1,500 chars → pass");
  for (const f of good.findings.concat(bad.findings)) expect(Boolean(f.source), `lint-post finding "${f.id}" has no source`);

  /* ---------------------------------------------------------- warm-list */
  const cases = [
    ["VP Marketing at Northwind Analytics | B2B SaaS", "vp", "marketing"],
    ["I help founders scale to $10M ARR | Fractional CMO | Ex-VP Sales", "c-suite", "marketing"],
    ["Executive Assistant to the CEO at Bluepeak", "unclassified", "other"],
    ["Marketing Student | Aspiring CMO", "unclassified", "other"],
    ["Founder & CEO @ Fernway | Helping CMOs build pipeline", "founder-ceo", "executive"],
    ["Head of Demand Gen · Northwind Analytics", "vp", "marketing"],
    ["Lead Generation Specialist", "ic", "other"],
    ["Chief Revenue Officer at Quillstack", "c-suite", "sales"],
    ["Ex-CMO | Now: Board Advisor", "unclassified", "other"],
    ["Helping founders scale", "unclassified", "other"],
    ["Account Executive at Quillstack", "ic", "sales"],
  ];
  for (const [h, sen, fn] of cases) {
    const c = classifyHeadline(h);
    eq([c.seniority, c.function], [sen, fn], `classify "${h}"`);
  }
  expect(classifyHeadline("I help founders | Fractional CMO").flags.includes("fractional"), "fractional flag");
  eq(classifyHeadline("Director of RevOps at Bluepeak").company, "Bluepeak", "company parsed from headline");

  const wl = buildWarmList(parseCsv(read(`${WL}/examples/engagement.csv`)), JSON.parse(read(`${WL}/examples/icp.json`)), { asOf: "2026-10-31" });
  eq(wl.room.engagers, 10, "warm-list engagers");
  eq(wl.room.tiers, { P0: 3, P1: 4, P2: 0, P3: 3 }, "warm-list tiers");
  eq(wl.room.director_plus, 0.6, "warm-list director_plus");
  eq(wl.clusters.map((c) => c.company), ["Northwind Analytics"], "warm-list clusters");
  const tierOf = (n) => wl.people.find((p) => p.name === n)?.tier;
  eq(tierOf("Dana Okafor"), "P0", "Dana (regular, substantive commenter) tier");
  eq(tierOf("Lena Vogel"), "P1", "Lena ('Great post!' is not substantive) tier");
  eq(tierOf("Priya Nair"), "P3", "Priya (excluded: student) tier");
  eq(tierOf("Sara Lindqvist"), "P3", "Sara (EA to the CEO) tier");
  eq(wl.people[0].name, "Dana Okafor", "warm-list ranks Dana first");
  expect(wl.people.every((p) => p.evidence), "every person carries evidence");
  const quoted = parseCsv('name,comment\n"Doe, Jane","said ""hi"", twice"\n');
  eq([quoted[0].name, quoted[0].comment], ["Doe, Jane", 'said "hi", twice'], "csv quoting");

  /* ------------------------------------------------------ citation-check */
  const before = citationCheck(read(`${CC}/examples/before.md`), ".md");
  const after = citationCheck(read(`${CC}/examples/after.md`), ".md");
  eq(before.score, "2/10", "citation-check before.md score");
  eq(after.score, "10/10", "citation-check after.md score");
  const html = citationCheck(
    '<html><h1>What is X?</h1><p>X is a tool that does Y.</p><script type="application/ld+json">{"@type":"Article"}</script></html>',
    ".html"
  );
  eq(html.checks.find((c) => c.id === "schema").status, "pass", "citation-check finds JSON-LD in html");
  expect(/not a citation prediction/.test(after.label), "citation-check keeps its honest label");

  /* --------------------------------------------------------- prompt-panel */
  const panel = scorePanel(parsePanel(read(`${PP}/examples/panel.csv`)), "Northwind");
  eq(panel.overall, { answers: 9, mention_rate: 0.556, citation_rate: 0.333 }, "panel overall");
  eq(panel.byStage.solution.mention_rate, 0, "panel solution-stage mention rate");
  eq(panel.shareOfVoice[0].name, "Rivalscope", "panel share-of-voice leader");
  eq(panel.topDomains[0].domain, "g2.example", "panel top cited domain");
  eq(panel.gaps.map((g) => g.stage), ["solution"], "panel gaps");

  /* ---------------------------------------------------------- lint-email */
  const eb = lintEmail(read(`${CEM}/examples/before.txt`));
  eq(eb.verdict, "DO NOT SEND", "lint-email before.txt verdict");
  for (const id of ["merge-field", "opener", "fake-familiarity", "asks", "calendar", "subject", "slop"]) {
    expect(eb.findings.some((f) => f.id === id && f.level === "fail"), `lint-email before.txt should FAIL "${id}"`);
  }
  const ea = lintEmail(read(`${CEM}/examples/after.txt`));
  eq(ea.verdict, "READY", "lint-email after.txt verdict");
  eq(lintEmail("Subject: hi\n\nMaria,\n\nJust following up on my last note. Any thoughts?", { touch: 2 }).findings.find((f) => f.id === "guilt")?.level, "fail", "guilt follow-up fails on touch 2");
  eq(lintEmail("Hi Sam,\n\nI wanted to reach out about X. Open to it?").findings.find((f) => f.id === "opener").level, "fail", "template opener after greeting");

  /* ---------------------------------------------------------- list-clean */
  const lc = cleanList(parseContacts(read(`${LB}/examples/contacts.csv`)));
  eq([lc.counts.input, lc.counts.unique, lc.counts.duplicates_removed], [12, 8, 4], "list-clean counts");
  eq([lc.counts.ready, lc.counts["hold-free-mail"], lc.counts["review-domain"], lc.counts["drop-role"], lc.counts["drop-invalid"]], [4, 1, 1, 1, 1], "list-clean statuses");
  const dana = lc.people.find((p) => p.name === "Dana Okafor");
  eq(dana?.rows, [2, 3, 4], "list-clean merges Dana across email, LinkedIn URL, and name+domain");
  eq(dana?.sources.sort(), ["database", "event-list", "sales-nav"], "list-clean keeps provenance");
  expect(lc.people.some((p) => p.rows.join() === "8,9"), "list-clean merges accented and unaccented names on the same domain");
  eq(normLinkedIn("https://www.LinkedIn.com/in/DanaOkafor/?trk=x"), "linkedin.com/in/danaokafor", "LinkedIn URL normalisation");

  /* -------------------------------------------------------- signal-score */
  const ss = scoreSignals(parseSignals(read(`${MS}/examples/signals.csv`)), { asOf: "2026-10-31" });
  eq(ss.counts, { "ACT NOW": 1, "WARM UP": 2, WATCH: 2, IGNORE: 1 }, "signal-score counts");
  const act = (n) => ss.accounts.find((a) => a.account === n)?.action;
  eq(act("Northwind Analytics"), "ACT NOW", "Northwind (3 stacked signals) action");
  expect(ss.accounts.find((a) => a.account === "Northwind Analytics").stacked, "Northwind is stacked");
  eq(act("Quillstack"), "WATCH", "Quillstack (old signals decay) action");
  eq(act("Kestrel Labs"), "IGNORE", "Kestrel (low fit) action");
  eq(ss.accounts[0].account, "Northwind Analytics", "signal-score ranks Northwind first");

  /* -------------------------------------------------------- signal-model */
  const sm = scoreEvents(parseContacts(read(`${SM}/examples/events.csv`)), { asOf: "2026-10-31" });
  eq(sm.counts, { URGENT: 1, HOT: 0, WARMING: 3, COLD: 1, held: 2 }, "signal-model counts");
  const smp = (n) => sm.people.find((p) => p.name === n);
  eq([smp("Dana Okafor").tier, smp("Dana Okafor").score], ["URGENT", 25.5], "signal-model Dana tier and score");
  eq(smp("Dana Okafor").breakdown, { follow: 3, diversity: 5, recency: 3, coverage: 3, density: 5 }, "signal-model Dana breakdown");
  eq([smp("Omar Haddad").tier, smp("Omar Haddad").score], ["WARMING", 17], "signal-model caps a no-comment person at WARMING");
  expect(smp("Omar Haddad").notes.some((n) => /second signal/.test(n)), "signal-model explains the second-signal cap");
  expect(smp("Lena Vogel").held && smp("Priya Nair").held, "signal-model holds low-fit people");
  eq(smp("Grace Kim").tier, "COLD", "signal-model decays an old comment to COLD");
  eq(sm.people[0].name, "Dana Okafor", "signal-model ranks Dana first");
  expect(sm.people.slice(-2).every((p) => p.held), "signal-model sorts held people last");

  const vc = scoreEvents(parseContacts(read("skills/founder-shortlist/examples/events.csv")), { asOf: "2026-10-31" });
  eq(vc.counts, { URGENT: 2, HOT: 0, WARMING: 2, COLD: 0, held: 3 }, "signal-model VC example counts");
  eq(vc.people.slice(0, 2).map((p) => [p.name, p.tier, p.score]), [["Maya Lindgren", "URGENT", 21.5], ["Theo Marchetti", "URGENT", 14.5]], "signal-model VC example top two");
  const nadia = vc.people.find((p) => p.name === "Nadia Rahman");
  eq([nadia.tier, nadia.score], ["WARMING", 15], "Nadia outscores Theo but is capped without a second signal");
  expect(vc.people.find((p) => p.name === "Sofia Petrov").held, "Sofia (strong signal, wrong thesis) is held by fit");

  /* ----------------------------------------------------- content-calendar */
  const ccCfg = JSON.parse(read("skills/content-calendar/examples/pillars.json"));
  const cal = buildCalendar(ccCfg, {});
  eq([cal.total, cal.per_week, cal.from, cal.to, cal.tz], [18, 4, "2026-12-07", "2027-01-05", "America/New_York"], "content-calendar example window");
  eq(cal.by_pillar, { "Founder finance, plainly": 9, "Fundraising without theatre": 5, "Fractional work, behind the scenes": 4 }, "content-calendar weights the heavier pillar");
  expect(cal.slots.every((x) => x.local_time === "09:00" && x.local_weekday !== "Fri" && x.format !== "link"), "content-calendar: 09:00 local, no Friday, no link posts");
  expect(cal.slots.every((x, i, a) => i === 0 || x.pillar !== a[i - 1].pillar), "content-calendar never repeats a pillar back to back");
  let calThrew = false;
  try { buildCalendar({ ...ccCfg, per_week: 7 }, {}); } catch { calThrew = true; }
  expect(calThrew, "content-calendar refuses more than five posts a week");

  /* -------------------------------------------------------- month-of-posts */
  const postDir = "skills/month-of-posts/examples/posts";
  const batch = checkPosts(readdirSync(join(ROOT, postDir)).filter((f) => f.endsWith(".md")).sort().map((f) => ({ file: f, text: read(`${postDir}/${f}`) })));
  eq(batch.counts, { total: 3, approved: 2, ready: 1, blocked: 1, needs_input: 1 }, "batch-lint example counts");
  eq(batch.rows.map((r) => [r.file, r.verdict, r.ready]), [["01-monday-three-numbers.md", "SHIP", true], ["02-tuesday-data-room.md", "SHIP WITH EDITS", false], ["03-wednesday-blog.md", "BLOCK", false]], "batch-lint example verdicts");
  eq(batch.approved_but_not_ready, ["03-wednesday-blog.md"], "batch-lint: approval does not override the gate");

  /* ------------------------------------------------------ connect-source */
  const csSpec = JSON.parse(read("skills/connect-source/examples/sources.json")).sources;
  const csRaw = read("skills/connect-source/examples/linkedin-export.csv");
  const cs = normalizeEvents(parseContacts(csRaw), csSpec.linkedin_reactions);
  eq([cs.report.rows_in, cs.report.rows_out, cs.report.dropped.length], [7, 3, 4], "connect-source example counts");
  eq(cs.report.dropped.map((d) => d.reason), ['unknown event type "Curious"', 'unreadable date "31/10/2026"', "no name", 'unreadable date "not a date"'], "connect-source lists every dropped row with its reason");
  eq(cs.events.map((e) => [e.name, e.type, e.date, e.fit]), [["Dana Okafor", "insight", "2026-10-29", "85"], ["Dana Okafor", "comment", "2026-10-28", "85"], ["Marcus Lee", "like", "2026-10-20", "70"]], "connect-source maps types, US dates and fit");
  expect(eventsToCsv(cs.events).split("\n")[0] === "name,company,type,owner,date,title,fit,second_signal,profile_url", "connect-source writes the signal-model header");
  const csFollow = normalizeEvents(parseContacts(read("skills/connect-source/examples/crm-followers.csv")), csSpec.crm_followers);
  eq(csFollow.events.map((e) => [e.type, e.owner]), [["follow", "company"], ["follow", "company"]], "connect-source fills a default type and owner");
  expect(csFollow.report.warnings.some((w) => /no fit values/.test(w)), "connect-source warns when there is no fit column");
  eq([parseDate("2026-02-30"), parseDate("03/04/2026", "MDY"), parseDate("03/04/2026", "DMY"), parseDate("soon"), parseDate("")], [null, "2026-03-04", "2026-04-03", null, null], "connect-source never invents a date");
  expect(/mixed date styles/.test(guessDateFormat(["10/29/2026", "31/10/2026"]).note) && guessDateFormat(["10/29/2026", "31/10/2026"]).format === "MDY", "connect-source names the winning date style when styles are mixed");
  eq(guessDateFormat(["01/02/2026", "03/04/2026"]).format, "MDY", "connect-source defaults an all-ambiguous column to month-first and says to confirm");
  eq(headersOf('"Full, Name",Type,Date\n1,2,3'), ["Full, Name", "Type", "Date"], "connect-source reads quoted headers whole");
  const sug = suggestMapping(headersOf(csRaw), parseContacts(csRaw));
  eq([sug.columns.name, sug.columns.fit, sug.unknown_types, sug.unmapped_columns], ["Full Name", "ICP Score", ["Curious"], ["Extra Column"]], "connect-source suggests a mapping and names what it could not place");

  /* ----------------------------------------------------- operator-setup */
  const opCfg = JSON.parse(read("skills/operator-setup/examples/operator.json"));
  expect(validateOperator(opCfg).ok, "operator-setup example file is valid");
  const hard = validateOperator({ version: 1, owner: "x", autonomy: { default: "draft", overrides: { send_message: "act", post: "queue", log_touch: "act" } } });
  expect(!hard.ok && hard.errors.length === 2, "operator-setup rejects every hard-stop action raised above draft");
  eq([levelFor({ autonomy: { default: "act" } }, "send_message"), levelFor({ autonomy: { default: "act" } }, "log_touch")], ["draft", "act"], "operator-setup caps hard-stop actions at draft even under a default of act");
  expect(!validateOperator({ ...opCfg, cadence: { per_week: 7, tz: "Nowhere/City" } }).ok, "operator-setup rejects a bad time zone and over five posts a week");
  const led = parseLedger(read("skills/operator-setup/examples/ledger.jsonl")).entries;
  eq(ledgerDue(led, "2026-12-07").map((d) => [d.person, d.days_late]), [["Marcus Lee", 3]], "ledger: one follow-up due, Grace Kim's closed by her reply");
  eq(ledgerDue(led, "2026-12-11").map((d) => d.person), ["Marcus Lee", "Omar Haddad"], "ledger: Omar's comment follow-up falls due on its date");
  eq(ledgerSeen(led, "omar haddad", 14, "2026-12-07"), { seen: true, last: "2026-12-03", age_days: 4 }, "ledger: repeat guard is case-insensitive");
  eq(ledgerSeen(led, "Dana Okafor", 14, "2026-12-07"), { seen: false }, "ledger: a draft is not a touch");
  const badLed = parseLedger('{"ts":"2026-12-01","person":"A","action":"x","status":"nope"}\nnot json\n{"ts":"2026-12-01","person":"B","action":"x","status":"sent"}');
  eq([badLed.entries.length, badLed.bad.map((b) => b.line)], [1, [1, 2]], "ledger skips and reports unreadable lines instead of repairing them");
  const tmp = mkdtempSync(join(tmpdir(), "koka-ledger-"));
  try {
    addEntry(join(tmp, "l.jsonl"), { ts: "2026-12-01", person: "A", action: "x", status: "sent" });
    addEntry(join(tmp, "l.jsonl"), { ts: "2026-12-02", person: "A", action: "x", status: "replied" });
    eq(ledgerCurrent(parseLedger(readFileSync(join(tmp, "l.jsonl"), "utf8")).entries).map((e) => e.status), ["replied"], "ledger: append-only, last line is the state");
    let threw2 = false; try { addEntry(join(tmp, "l.jsonl"), { ts: "12/01", person: "A", action: "x", status: "sent" }); } catch { threw2 = true; }
    expect(threw2, "ledger refuses an entry with a bad date");
  } finally { rmSync(tmp, { recursive: true, force: true }); }

  /* --------------------------------------------------------- weekly-brief */
  const wbPath = join(ROOT, "skills/operator-setup/examples/operator.json");
  const wb = loadBrief(wbPath, { eventsPath: join(ROOT, "skills/weekly-brief/examples/events.csv"), asOf: "2026-12-07" });
  eq(wb.act.map((p) => [p.name, p.tier, p.draft_waiting]), [["Dana Okafor", "URGENT", true]], "weekly-brief acts on Dana only, and says her draft is waiting");
  eq([wb.held.length, wb.capped.length], [2, 3], "weekly-brief holds two by fit and three at Warming for want of a second signal");
  eq(wb.due.map((d) => d.person), ["Marcus Lee"], "weekly-brief lists the one follow-up due");
  eq(wb.posts.map((p) => p.status), ["ready", "not approved yet; 1 unfilled placeholder", "blocked: hashtags, link-in-body", "no draft yet"], "weekly-brief reports each post's status");
  expect(readFileSync(join(ROOT, "skills/weekly-brief/examples/brief.md"), "utf8") === briefMarkdown(wb), "weekly-brief example brief.md matches the live output");
  expect(/Nothing in this brief was sent, posted, connected, commented or edited/.test(briefMarkdown(wb)), "weekly-brief says it did nothing on the user's behalf");
  // Repeat guard: the same hot person, already messaged yesterday, is held back, not nudged again.
  const hotEvents = [
    { name: "Ana Cruz", company: "Acme", type: "comment", owner: "company", date: "2026-12-05", title: "", fit: "80", second_signal: "", profile_url: "" },
    { name: "Ana Cruz", company: "Acme", type: "insight", owner: "company", date: "2026-12-06", title: "", fit: "80", second_signal: "", profile_url: "" },
  ];
  const op = { version: 1, owner: "T", icp: { titles: ["x"] } };
  const first = buildBrief({ operator: op, events: hotEvents, ledger: [], asOf: "2026-12-07" });
  eq(first.act.map((p) => p.name), ["Ana Cruz"], "weekly-brief: a fresh hot person is on the act list");
  const guarded = buildBrief({ operator: op, events: hotEvents, ledger: [{ ts: "2026-12-06", person: "ana cruz", action: "first_dm", status: "sent" }], asOf: "2026-12-07" });
  eq([guarded.act.length, guarded.held[0]?.why], [0, "already touched 1 day ago (repeat guard is 14)"], "weekly-brief: the repeat guard holds back someone reached yesterday");
  const stale = buildBrief({ operator: op, events: hotEvents, ledger: [], asOf: "2027-02-01" });
  expect(stale.checks.some((c) => /stale/.test(c)), "weekly-brief says when the newest event is stale");
  const none = buildBrief({ operator: op, events: [], ledger: [], asOf: "2026-12-07" });
  expect(none.act.length === 0 && none.checks.some((c) => /no events were read/.test(c)), "weekly-brief with no events says so, not an empty success");
  const endCal = buildBrief({ operator: op, events: [], ledger: [], pillars: JSON.parse(read("skills/content-calendar/examples/pillars.json")), asOf: "2027-03-01" });
  expect(/calendar ended/.test(endCal.calendar_note || ""), "weekly-brief says when the calendar has run out");
  const wrongCols = loadBrief(wbPath, { eventsPath: join(ROOT, "skills/connect-source/examples/crm-followers.csv"), asOf: "2026-12-07" });
  expect(wrongCols.counts === null && wrongCols.checks.some((c) => /does not have the columns name, type and date/.test(c)), "weekly-brief flags an events file that was never converted");
  expect(/No people were scored/.test(briefMarkdown(loadBrief(wbPath, { asOf: "2026-12-07" }))), "weekly-brief opens with a warning when no events were scored");
  // Live-run regressions: no company, one like each, good fit.
  const lone = [
    { name: "Ana Cruz", company: "", type: "like", owner: "company", date: "2026-12-20", title: "VP Marketing", fit: "70", second_signal: "", profile_url: "" },
    { name: "Bo Lee", company: "", type: "like", owner: "company", date: "2026-12-20", title: "Student", fit: "5", second_signal: "", profile_url: "" },
  ];
  const loneBrief = buildBrief({ operator: op, events: lone, ledger: [], asOf: "2026-12-22" });
  const loneMd = briefMarkdown(loneBrief);
  expect(!/, :/.test(loneMd), "weekly-brief prints no stray comma when a person has no company");
  expect(/- Ana Cruz: WARMING\. Engage with their content, do not pitch\./.test(loneMd), "weekly-brief lists a good-fit person who is warming on one like");
  expect(/Scored 2 people: 0 urgent, 0 hot, 1 warming, 0 cold \(cold people are not listed\), 1 held by fit\./.test(loneMd), "weekly-brief states how many people it scored in each tier");
  let threw3 = false; try { loadBrief(join(ROOT, "skills/operator-setup/examples/ledger.jsonl"), { asOf: "2026-12-07" }); } catch { threw3 = true; }
  expect(threw3, "weekly-brief refuses a file that is not an operator file");

  /* -------------------------------------------------------- pipeline-math */
  const rt = ratesFromCounts(JSON.parse(read(`${OM}/examples/counts.json`)));
  eq([rt.rates.deliverable, rt.rates.reply, rt.rates.positive], [0.985, 0.051, 0.4], "pipeline-math rates");
  eq(rt.sends_per_opportunity, 250, "pipeline-math sends per opportunity");
  const pl = plan(JSON.parse(read(`${OM}/examples/plan.json`)));
  eq([pl.target_opportunities, pl.funnel.sends, pl.people_to_contact, pl.reps_needed], [30, 7465, 2489, 2.5], "pipeline-math plan");
  eq(pl.levers[0].rate, "reply", "pipeline-math: reply rate is the most sensitive lever");
  let threw = false;
  try { plan({ target: { opportunities: 5 }, rates: {} }); } catch { threw = true; }
  expect(threw, "pipeline-math refuses to plan without the user's own rates");

  return fails;
}
