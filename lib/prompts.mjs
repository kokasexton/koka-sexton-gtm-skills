/**
 * MCP prompts: ready-made starts a client can show as a menu or slash commands.
 * Each prompt tells the agent what to do, which tool or skill to use, and to ask choices
 * with its question tool (clickable options) where one exists, or a numbered list where not.
 * Everything stays draft-only: nothing is sent, posted, connected, commented or edited.
 */
export const INSTRUCTIONS = [
  "koka-gtm is a set of GTM skills and draft-only tools for B2B sellers, founders and investors.",
  "Use it without being asked when the user talks about: who to contact or warm up this week, what to post, their LinkedIn profile or positioning, a weekly plan or brief, or a list or export of engagement.",
  "Start with the tool `deliverable` to find the right skill, or `search_skills` for anything else.",
  "For setup, call `init_operator` with no answers. It returns the questions. Ask them with your question tool so the user can click. If you have none, ask a numbered list.",
  "For a weekly plan, call `weekly_brief`. If the data is missing or in the wrong shape, say so first. Never present an empty brief as a quiet week.",
  "Never send, post, connect, comment or edit a profile for the user. Draft only. The user does those steps.",
  "Use only data the user gives you or can already see. Do not collect other people's data.",
].join(" ");

const P = (name, description, text, args = []) => ({ name, description, arguments: args, text });

export const PROMPTS = [
  P("set_up_my_operator", "Answer a few questions and get a weekly operator set up.",
    "Set up my GTM operator. Call the koka-gtm tool `init_operator` with no answers to get the questions. Ask me each one using your question tool, so I can click the choices. If you have no question tool, ask a numbered list. Then call `init_operator` again with my answers, show me the files, and tell me where to save them. Do not send, post, connect, comment or edit anything."),
  P("run_my_weekly_brief", "Get this week's brief: who to act on, what is due, what to post.",
    "Run my weekly brief. Use the koka-gtm tool `weekly_brief` with my operator file and my latest events. If the events are missing, empty, stale or in the wrong shape, say that first and use `normalize_events` and `fit_score` to fix it. Draft only. Do not send, post, connect, comment or edit anything."),
  P("connect_my_data", "Bring your own export, in any column layout.",
    "Connect my data. I will give you an export. Use `normalize_events` with suggest=true to propose a column mapping. Show me the mapping and ask me to confirm each unknown, using your question tool if you have one. Then convert it, tell me every row you dropped and why, and run `fit_score` so the fit hold works. Use only data I give you. Draft only: do not send, post, connect, comment or edit anything."),
  P("launch_my_linkedin", "Rebuild your profile, position, pillars, calendar, posts and DM scripts.",
    "Run my LinkedIn launch kit. Use the koka-gtm tool `deliverable` with the query `profile-read` first, then follow each step in order. Read my own profile read-only. Stop for my approval at each deliverable. Draft only: never edit my profile, post, connect, comment or send for me."),
  P("who_should_i_reach_out_to", "Rank people by signal and fit, with the move for each.",
    "Who should I reach out to this week? Use `signal_model` or `weekly_brief` on my engagement data. Show who to act on, who to only warm up, and who is held back and why. Draft only.",
    []),
];

export function listPrompts() {
  return PROMPTS.map(({ name, description, arguments: args }) => ({ name, description, arguments: args }));
}
export function getPrompt(name) {
  const p = PROMPTS.find((x) => x.name === name);
  if (!p) return null;
  return { description: p.description, messages: [{ role: "user", content: { type: "text", text: p.text } }] };
}
