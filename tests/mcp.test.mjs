// MCP server smoke test: spawn mcp/server.mjs and exercise the protocol.
// Run: node tests/mcp.test.mjs
import { spawn } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const srv = spawn("node", [join(ROOT, "mcp", "server.mjs")], { stdio: ["pipe", "pipe", "inherit"] });

let buf = "";
const responses = new Map();
srv.stdout.on("data", (c) => {
  buf += c;
  let i;
  while ((i = buf.indexOf("\n")) >= 0) {
    const line = buf.slice(0, i).trim();
    buf = buf.slice(i + 1);
    if (line) {
      const d = JSON.parse(line);
      responses.set(d.id, d);
    }
  }
});

const send = (o) => srv.stdin.write(JSON.stringify(o) + "\n");
const wait = (id) => new Promise((res) => {
  const t = setInterval(() => {
    if (responses.has(id)) { clearInterval(t); res(responses.get(id)); }
  }, 20);
});

send({ jsonrpc: "2.0", id: 1, method: "initialize", params: {} });
send({ jsonrpc: "2.0", id: 2, method: "tools/list" });
send({ jsonrpc: "2.0", id: 60, method: "prompts/list" });
send({ jsonrpc: "2.0", id: 61, method: "prompts/get", params: { name: "run_my_weekly_brief" } });
send({ jsonrpc: "2.0", id: 62, method: "prompts/get", params: { name: "nope" } });
send({ jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "list_skills", arguments: {} } });
send({ jsonrpc: "2.0", id: 4, method: "tools/call", params: { name: "search_skills", arguments: { query: "cold email" } } });
send({ jsonrpc: "2.0", id: 5, method: "resources/list" });
send({ jsonrpc: "2.0", id: 6, method: "tools/call", params: { name: "get_persona", arguments: {} } });
send({ jsonrpc: "2.0", id: 7, method: "tools/call", params: { name: "linkedin_benchmark", arguments: { text: "3 lessons from LinkedIn reach.\n\n" + "x".repeat(1600) + "\n\nWhat would you add?", format: "image", hashtags: 2 } } });
send({ jsonrpc: "2.0", id: 8, method: "tools/call", params: { name: "search_skills", arguments: { query: "who should I warm this week" } } });
send({ jsonrpc: "2.0", id: 9, method: "tools/call", params: { name: "search_skills", arguments: { query: "score these engagers" } } });

send({ jsonrpc: "2.0", id: 30, method: "tools/call", params: { name: "list_packs", arguments: {} } });
send({ jsonrpc: "2.0", id: 31, method: "tools/call", params: { name: "get_pack", arguments: { name: "sdr" } } });
send({ jsonrpc: "2.0", id: 33, method: "tools/call", params: { name: "check_install", arguments: { target: "/nonexistent/koka-skills" } } });
send({ jsonrpc: "2.0", id: 34, method: "tools/call", params: { name: "check_install", arguments: {} } });
send({ jsonrpc: "2.0", id: 32, method: "tools/call", params: { name: "get_pack", arguments: { name: "nope" } } });

const fails = [];
const t = (name, cond) => { console.log((cond ? "PASS " : "FAIL ") + name); if (!cond) fails.push(name); };

const init = await wait(1);
t("initialize -> koka-gtm", init?.result?.serverInfo?.name === "koka-gtm");
const tl = await wait(2);
t("tools/list has 28 tools", tl?.result?.tools?.length === 28);
t("initialize sends instructions and a prompts capability", typeof init?.result?.instructions === "string" && /Never send, post, connect, comment or edit/.test(init.result.instructions) && init.result.capabilities.prompts && ["fit_score", "validate_operator", "init_operator"].every((n) => tl.result.tools.some((x) => x.name === n)));
const ls = await wait(3);
const listOut = JSON.parse(ls.result.content[0].text);
t("list_skills returns skills", listOut.skills?.length >= 8);
const ss = await wait(4);
const sOut = JSON.parse(ss.result.content[0].text);
t("search 'cold email' finds cold-email", sOut.matches?.some((m) => m.name === "cold-email"));
const rl = await wait(5);
t("resources/list non-empty", rl?.result?.resources?.length >= 8);
const gp = await wait(6);
const pOut = JSON.parse(gp.result.content[0].text);
t("get_persona returns KOKA.md", (pOut.persona || "").includes("mini Koka"));
const bm = await wait(7);
const bOut = JSON.parse(bm.result.content[0].text);
t("linkedin_benchmark returns checks + fixes", Array.isArray(bOut.checks) && bOut.checks.length >= 4);
const rk = await wait(8);
const rkOut = JSON.parse(rk.result.content[0].text);
t("search ranks warm-list-builder #1 for 'who should I warm this week'", rkOut.matches?.[0]?.name === "linkedin-warm-list-builder");
const en = await wait(9);
const enOut = JSON.parse(en.result.content[0].text);
t("search ranks engager-analytics #1 for 'score these engagers'", enOut.matches?.[0]?.name === "linkedin-engager-analytics");

// Skill tools over MCP, fed the shipped examples.
import { readFileSync as rf } from "node:fs";
const ex = (p) => rf(join(ROOT, "skills", p), "utf8");
const calls = [
  [10, "lint_post", { text: ex("content-evaluation/examples/before.md") }],
  [11, "lint_email", { text: ex("cold-email/examples/before.txt") }],
  [12, "citation_check", { page: ex("citation-check/examples/before.md") }],
  [13, "pipeline_rates", { counts: JSON.parse(ex("outbound-metrics/examples/counts.json")) }],
  [14, "pipeline_plan", { plan: ex("outbound-metrics/examples/plan.json") }],
  [15, "clean_list", { csv: ex("list-building/examples/contacts.csv") }],
  [16, "score_signals", { csv: ex("multi-signal/examples/signals.csv") }],
  [17, "warm_list", { csv: ex("warm-list/examples/engagement.csv"), icp: JSON.parse(ex("warm-list/examples/icp.json")) }],
  [18, "panel_score", { csv: ex("prompt-panel/examples/panel.csv"), brand: "Acme" }],
  [19, "lint_post", {}],
  [20, "nonexistent_tool", {}],
  [22, "signal_model", { csv: ex("signal-model/examples/events.csv"), as_of: "2026-10-31" }],
  [21, "social_selling_routine", { csv: ex("social-selling-routine/examples/pool.csv"), icp: JSON.parse(ex("social-selling-routine/examples/icp.json")), as_of: "2026-11-15" }],
  [40, "content_calendar", { pillars: JSON.parse(ex("content-calendar/examples/pillars.json")) }],
  [41, "content_calendar", { pillars: JSON.parse(ex("content-calendar/examples/pillars.json")), per_week: 7 }],
  [42, "batch_lint", { posts: ["01-monday-three-numbers.md", "02-tuesday-data-room.md", "03-wednesday-blog.md"].map((f) => ({ file: f, text: ex(`month-of-posts/examples/posts/${f}`) })) }],
  [43, "normalize_events", { csv: ex("connect-source/examples/linkedin-export.csv"), mapping: JSON.parse(ex("connect-source/examples/sources.json")).sources.linkedin_reactions }],
  [44, "normalize_events", { csv: ex("connect-source/examples/linkedin-export.csv"), suggest: true }],
  [45, "weekly_brief", { operator: JSON.parse(ex("operator-setup/examples/operator.json")), events_csv: ex("weekly-brief/examples/events.csv"), ledger: ex("operator-setup/examples/ledger.jsonl"), pillars: JSON.parse(ex("content-calendar/examples/pillars.json")), as_of: "2026-12-07" }],
  [46, "weekly_brief", { operator: { version: 1, owner: "x", autonomy: { default: "draft", overrides: { send_message: "act" } } }, events_csv: ex("weekly-brief/examples/events.csv") }],
  [47, "deliverable", { query: "calendar" }],
  [48, "deliverable", {}],
  [50, "init_operator", {}],
  [51, "init_operator", { answers: { owner: "Test Owner", position: "I help X do Y.", icp_titles: "VP Sales, Head of Revenue", disqualifiers: "student", per_week: "3", brief_day: "Monday", autonomy: "draft" } }],
  [52, "init_operator", { answers: { owner: "T", autonomy: "act" } }],
  [53, "validate_operator", { operator: { version: 1, owner: "x", autonomy: { default: "draft", overrides: { post: "act" } } } }],
  [54, "validate_operator", { operator: JSON.parse(ex("operator-setup/examples/operator.json")) }],
  [55, "fit_score", { events_csv: "name,company,type,date,title,fit\nA,X,like,2026-12-01,VP Sales at X,\nB,Y,like,2026-12-01,Student at Z,\nC,Z,like,2026-12-01,,\nD,W,like,2026-12-01,Head of Revenue,55", icp: { titles: ["VP Sales", "Head of Revenue"], disqualifiers: ["student"] } }],
  [56, "fit_score", { events_csv: "full name,when\nA,B", icp: { titles: ["VP Sales"] } }],
];
for (const [id, name, args] of calls) send({ jsonrpc: "2.0", id, method: "tools/call", params: { name, arguments: args } });
const out = async (id) => { const r = await wait(id); return { err: r.result.isError, v: JSON.parse(r.result.content[0].text) }; };
const lp = await out(10); t("lint_post returns verdict + findings", !lp.err && !!lp.v.verdict && lp.v.findings.length > 0);
const le = await out(11); t("lint_email returns verdict", !le.err && !!le.v.verdict);
const cc = await out(12); t("citation_check returns checks", !cc.err && Array.isArray(cc.v.checks));
const pr = await out(13); t("pipeline_rates returns an object", !pr.err && typeof pr.v === "object");
const pp = await out(14); t("pipeline_plan accepts a JSON string", !pp.err && pp.v.people_to_contact > 0);
const cl = await out(15); t("clean_list returns people + counts", !cl.err && Array.isArray(cl.v.people) && !!cl.v.counts);
const sg = await out(16); t("score_signals returns accounts", !sg.err && Array.isArray(sg.v.accounts) && sg.v.accounts.length > 0);
const wl = await out(17); t("warm_list returns people + room", !wl.err && Array.isArray(wl.v.people) && !!wl.v.room);
const ps = await out(18); t("panel_score returns byEngine", !ps.err && !!ps.v.byEngine);
const bad = await out(19); t("missing input is a clean error, not a crash", bad.err === true && /required/.test(bad.v.error));
const unk = await out(20); t("unknown tool is an error", unk.err === true);
const rt = await out(21); t("social_selling_routine returns a ranked digest", !rt.err && Array.isArray(rt.v.ranked) && typeof rt.v.markdown === "string" && rt.v.ranked.every((p) => p.fit >= 0.5));
const sm = await out(22); t("signal_model returns tiered people", !sm.err && Array.isArray(sm.v.people) && sm.v.people[0].tier === "URGENT" && sm.v.counts.held === 2);

const cal = await out(40); t("content_calendar returns 18 slots on the example", !cal.err && cal.v.total === 18 && cal.v.slots.every((x) => x.local_weekday !== "Fri" && x.format !== "link"));
const cal7 = await out(41); t("content_calendar refuses seven posts a week", cal7.err === true && /5/.test(cal7.v.error));
const bl = await out(42); t("batch_lint marks one of three ready and flags the blocked approval", !bl.err && bl.v.counts.ready === 1 && bl.v.approved_but_not_ready.length === 1);
const ne = await out(43); t("normalize_events converts three events and lists four drops", !ne.err && ne.v.events.length === 3 && ne.v.report.dropped.length === 4 && ne.v.csv.startsWith("name,company,type"));
const ns = await out(44); t("normalize_events suggest proposes columns and flags the unknown reaction", !ns.err && ns.v.columns.name === "Full Name" && ns.v.unknown_types.includes("Curious"));
const wb = await out(45); t("weekly_brief acts on Dana, holds five, finds one follow-up due", !wb.err && wb.v.act.length === 1 && wb.v.act[0].name === "Dana Okafor" && wb.v.held.length + wb.v.capped.length === 5 && wb.v.due.length === 1 && typeof wb.v.markdown === "string");
const wbBad = await out(46); t("weekly_brief refuses an operator file that raises a hard-stop action", wbBad.err === true && /send_message/.test(wbBad.v.error));
const dv = await out(47); t("deliverable returns the calendar card with section text", !dv.err && dv.v.card.skill === "content-calendar" && dv.v.card.details.length >= 3 && dv.v.card.details.every((d) => d.line && d.text));
const dl = await out(48); t("deliverable with no query lists all eight", !dl.err && dl.v.list.length === 8);

const pl = await wait(60), pg = await wait(61), pb = await wait(62);
t("prompts/list offers the five starts", pl.result.prompts.length === 5 && pl.result.prompts.every((p) => p.name && p.description));
t("prompts/get returns a draft-only message", pg.result.messages[0].content.text.includes("weekly_brief") && /Do not send, post, connect, comment or edit/.test(pg.result.messages[0].content.text));
t("prompts/get on an unknown name is an error", pb.error && /unknown prompt/.test(pb.error.message));
const io0 = await out(50); t("init_operator with no answers returns the questions", !io0.err && io0.v.questions.length === 7 && /stay at draft/.test(io0.v.fixed_rule));
const io1 = await out(51); t("init_operator with answers returns three files and saves nothing", !io1.err && Object.keys(io1.v.files).sort().join() === "ledger.jsonl,operator.json,pillars.json" && JSON.parse(io1.v.files["operator.json"]).owner === "Test Owner");
const io2 = await out(52); t("init_operator refuses an invalid answer", io2.err === true);
const vo1 = await out(53); t("validate_operator rejects a hard-stop action above draft", !vo1.err && vo1.v.ok === false && vo1.v.errors.some((e) => /post/.test(e)));
const vo2 = await out(54); t("validate_operator passes the example", !vo2.err && vo2.v.ok === true);
const fs1 = await out(55); t("fit_score fills 70, 0, blank and keeps 55", !fs1.err && fs1.v.events.map((e) => e.fit).join("|") === "70|0||55");
const fs2 = await out(56); t("fit_score refuses events without the needed columns", fs2.err === true && /normalize_events/.test(fs2.v.error));

const lpk = await out(30); t("list_packs lists sdr, founder, investor", !lpk.err && ["sdr", "founder", "investor"].every((k) => lpk.v.packs.some((p) => p.name === k)));
const gpk = await out(31);
t("get_pack sdr matches the real installer set", !gpk.err && gpk.v.install.includes("--pack sdr") && gpk.v.skills.length === (await import("../scripts/install.mjs")).packSkills("sdr").length && gpk.v.skills.some((x) => x.name === "koka") && gpk.v.skills.every((x) => x.description));
t("get_pack returns its walkthrough guide, matching the file", gpk.v.guide === "docs/sdr-pack.md" && gpk.v.guide_markdown === rf(join(ROOT, "docs/sdr-pack.md"), "utf8") && lpk.v.packs.every((p) => p.guide));
t("get_pack returns first_prompts tied to pack skills", gpk.v.first_prompts.length >= 3 && gpk.v.first_prompts.every((x) => x.say && gpk.v.skills.some((k) => k.name === x.skill)));
const bpk = await out(32); t("unknown pack is an error message", /unknown pack/.test(bpk.v.error));

const ci = await out(33); t("check_install on a missing folder says not managed, writes nothing", !ci.err && ci.v.managed === false && ci.v.ok === false);
const ci2 = await out(34); t("check_install requires a target", /target/.test(ci2.v.error));

srv.kill();
console.log(fails.length ? `\nFAILED: ${fails.join(", ")}` : "\nALL PASSED");
process.exit(fails.length ? 1 : 0);
