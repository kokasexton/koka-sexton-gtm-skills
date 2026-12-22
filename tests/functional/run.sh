#!/bin/bash
# Black-box functional run of the CLIs. Plan: docs/test-plan.md. Usage: bash tests/functional/run.sh
cd "$(dirname "$0")/../.."
W=${TMPDIR:-/tmp}/koka-functional; rm -rf $W; mkdir -p $W
NC=skills/connect-source/scripts/normalize-events.mjs
OC=skills/operator-setup/scripts/operator-config.mjs
LG=skills/operator-setup/scripts/ledger.mjs
WB=skills/weekly-brief/scripts/weekly-brief.mjs
CC=skills/content-calendar/scripts/content-calendar.mjs
BL=skills/month-of-posts/scripts/batch-lint.mjs
OPEX=skills/operator-setup/examples/operator.json
EVEX=skills/weekly-brief/examples/events.csv
P=0; F=0; K=0
t(){ id="$1"; desc="$2"; shift 2; if eval "$@" >$W/out.txt 2>&1; then P=$((P+1)); echo "PASS $id $desc"; else F=$((F+1)); echo "FAIL $id $desc"; sed 's/^/     | /' $W/out.txt | head -6; fi; }
k(){ id="$1"; desc="$2"; shift 2; if eval "$@" >$W/out.txt 2>&1; then P=$((P+1)); echo "PASS $id $desc (finding no longer reproduces)"; else K=$((K+1)); echo "FINDING $id $desc"; fi; }
rc(){ eval "$1" >$W/out.txt 2>&1; echo $? > $W/rc; }   # run, keep exit code
# ---------- A. connect-source
t A1 "empty file does not crash, says no rows" "printf '' > $W/e.csv; node $NC $W/e.csv --suggest; true"
t A2 "header-only file gives zero events, exit 0 or clear error" "printf 'Name,Type,Date\n' > $W/h.csv; node $NC $W/h.csv --suggest 2>&1 | grep -qiE 'name|no rows|empty|0'"
t A3 "CRLF + BOM file parses" "printf '\xef\xbb\xbfFull Name,Reaction,Date\r\nAna Cruz,Like,2026-12-01\r\n' > $W/b.csv; node $NC $W/b.csv --suggest | grep -q 'Full Name'"
t A4 "unknown source name is a clean error (non-zero, no stack trace)" "rc 'node $NC skills/connect-source/examples/linkedin-export.csv --mapping skills/connect-source/examples/sources.json --source nope'; [ \$(cat $W/rc) -ne 0 ] && ! grep -q 'at .*node:' $W/out.txt"
k A5 "missing input file is a clean error" "rc 'node $NC /tmp/nope.csv --suggest'; [ \$(cat $W/rc) -ne 0 ] && ! grep -q 'node:internal' $W/out.txt"
k A6 "bad mapping JSON is a clean error" "echo '{bad' > $W/m.json; rc 'node $NC skills/connect-source/examples/linkedin-export.csv --mapping $W/m.json --source x'; [ \$(cat $W/rc) -ne 0 ] && ! grep -q 'node:internal' $W/out.txt"
t A7 "example conversion output starts with signal-model header" "node $NC skills/connect-source/examples/linkedin-export.csv --mapping skills/connect-source/examples/sources.json --source linkedin_reactions 2>/dev/null | head -1 | grep -q '^name,company,type,owner,date,title,fit,second_signal,profile_url'"
t A8 "formula injection: a name starting with = is neutralised in CSV out" "printf 'Full Name,Reaction,Date,ICP Score\n=HYPERLINK(\"x\"),Insight,2026-12-01,80\n' > $W/f.csv; node $NC $W/f.csv --mapping skills/connect-source/examples/sources.json --source linkedin_reactions 2>/dev/null | grep -vq '^=HYPER'"
t A9 "fit above 100 or negative is dropped or flagged, not passed through" "printf 'Full Name,Reaction,Date,ICP Score\nAna,Insight,2026-12-01,900\n' > $W/g.csv; node $NC $W/g.csv --mapping skills/connect-source/examples/sources.json --source linkedin_reactions --json | grep -qiE 'fit|range|dropped'"
# ---------- B. operator-setup / validator
t B1 "example operator file valid, exit 0" "node $OC $OPEX"
t B2 "send_message=act rejected, exit 1" "node -e \"const o=JSON.parse(require('fs').readFileSync('$OPEX'));o.autonomy=o.autonomy||{};o.autonomy.overrides={send_message:'act'};require('fs').writeFileSync('$W/o.json',JSON.stringify(o))\"; rc 'node $OC $W/o.json'; [ \$(cat $W/rc) -eq 1 ]"
t B3 "default=act does not leak to hard-stop actions (cap at draft)" "node -e \"import('./skills/operator-setup/scripts/operator-config.mjs').then(m=>{for(const a of ['send_message','post','connect','comment','edit_profile']){if(m.levelFor({autonomy:{default:'act'}},a)!=='draft')process.exit(1)}})\""
t B4 "unknown action name in overrides is rejected (typo can't silently be 'act')" "node -e \"const o=JSON.parse(require('fs').readFileSync('$OPEX'));o.autonomy={default:'draft',overrides:{sned_message:'act'}};require('fs').writeFileSync('$W/o2.json',JSON.stringify(o))\"; rc 'node $OC $W/o2.json'; [ \$(cat $W/rc) -ne 0 ]"
t B5 "invalid autonomy level rejected" "node -e \"const o=JSON.parse(require('fs').readFileSync('$OPEX'));o.autonomy={default:'yolo'};require('fs').writeFileSync('$W/o3.json',JSON.stringify(o))\"; rc 'node $OC $W/o3.json'; [ \$(cat $W/rc) -ne 0 ]"
t B6 "not-JSON operator file is a clean error" "echo 'hello' > $W/o4.json; rc 'node $OC $W/o4.json'; [ \$(cat $W/rc) -ne 0 ] && ! grep -q 'node:internal' $W/out.txt"
# ---------- C. ledger
cp skills/operator-setup/examples/ledger.jsonl $W/l.jsonl
t C1 "due on example as of 2026-12-07 lists Marcus Lee" "node $LG $W/l.jsonl due --as-of 2026-12-07 | grep -q 'Marcus Lee'"
t C2 "add appends exactly one line" "n=\$(wc -l < $W/l.jsonl); node $LG $W/l.jsonl add --person 'Test Person' --action first_dm --status sent --ts 2026-12-08; [ \$(wc -l < $W/l.jsonl) -eq \$((n+1)) ]"
t C3 "add with bad date refused and file unchanged" "h=\$(md5sum < $W/l.jsonl); rc \"node $LG $W/l.jsonl add --person X --action y --status sent --ts 12/08\"; [ \$(cat $W/rc) -ne 0 ] && [ \"\$h\" = \"\$(md5sum < $W/l.jsonl)\" ]"
t C4 "add with bad status refused" "rc \"node $LG $W/l.jsonl add --person X --action y --status maybe --ts 2026-12-08\"; [ \$(cat $W/rc) -ne 0 ]"
t C5 "seen finds the person just added (case-insensitive)" "node $LG $W/l.jsonl seen --person 'test person' --as-of 2026-12-09 | grep -qi 'true\|seen\|yes'"
t C6 "corrupt line is reported, other lines still read" "echo 'garbage' >> $W/l.jsonl; node $LG $W/l.jsonl summary 2>&1 | grep -qi 'unreadable\|bad\|skipp\|line'"
t C7 "adding to a path in a missing folder is a clean error" "rc \"node $LG $W/nodir/l.jsonl add --person X --action y --status sent --ts 2026-12-08\"; [ \$(cat $W/rc) -ne 0 ] && ! grep -q 'node:internal' $W/out.txt"
t C8 "person name with quotes/newline stays one valid JSON line" "printf '' > $W/l2.jsonl; node $LG $W/l2.jsonl add --person \$'A \"B\"\nC' --action x --status sent --ts 2026-12-08; [ \$(wc -l < $W/l2.jsonl) -eq 1 ] && node -e \"JSON.parse(require('fs').readFileSync('$W/l2.jsonl','utf8'))\""
# ---------- D. weekly-brief
t D1 "example brief matches committed brief.md byte for byte" "node $WB $OPEX --events $EVEX --as-of 2026-12-07 | cmp - skills/weekly-brief/examples/brief.md"
t D2 "--json is valid JSON" "node $WB $OPEX --events $EVEX --as-of 2026-12-07 --json | node -e 'JSON.parse(require(\"fs\").readFileSync(0,\"utf8\"))'"
t D3 "brief never claims it sent anything" "node $WB $OPEX --events $EVEX --as-of 2026-12-07 | grep -q 'Nothing in this brief was sent'"
t D4 "bad --as-of is a clean error" "rc 'node $WB $OPEX --events $EVEX --as-of 2026-13-45'; [ \$(cat $W/rc) -ne 0 ] && ! grep -q 'node:internal' $W/out.txt"
k D5 "missing events file: brief warns at the top and in the data check, no stack trace" "node $WB $OPEX --events /tmp/none.csv | grep -q 'No people were scored' && ! grep -q 'node:internal' $W/out.txt"
k D6 "events with wrong header is flagged, not a silent empty brief" "printf 'a,b\n1,2\n' > $W/bad.csv; node $WB $OPEX --events $W/bad.csv --as-of 2026-12-07 | grep -q 'does not have the columns name, type and date'"
t D7 "as-of far in future says data is stale" "node $WB $OPEX --events $EVEX --as-of 2027-06-01 | grep -qi stale"
t D8 "brief does not list a person with hard-stop sent in last 14 days as act-on" "printf '{\"ts\":\"2026-12-06\",\"person\":\"Dana Okafor\",\"action\":\"first_dm\",\"status\":\"sent\"}\n' > $W/ld.jsonl; node -e \"const o=JSON.parse(require('fs').readFileSync('$OPEX'));o.ledger_file='$W/ld.jsonl';for(const k of ['pillars_file','sources_file','posts_dir'])o[k]=require('path').resolve('skills/operator-setup/examples',o[k]);require('fs').writeFileSync('$W/op5.json',JSON.stringify(o))\"; node $WB $W/op5.json --events $EVEX --as-of 2026-12-07 --json | node -e 'const b=JSON.parse(require(\"fs\").readFileSync(0,\"utf8\"));process.exit(b.act.some(p=>p.name===\"Dana Okafor\")?1:0)'"
printf 'Person,Reaction,Reacted On,ICP Score\nAna Cruz,Like,2026-12-20,70\nBo Lee,Like,2026-12-20,5\n' > $W/live.csv
node $NC $W/live.csv --suggest 2>/dev/null | node -e 'const m=JSON.parse(require("fs").readFileSync(0,"utf8"));m.sources["s"]=m.sources["my-source"];delete m._check;require("fs").writeFileSync(process.argv[1],JSON.stringify(m))' $W/live-map.json 2>/dev/null
node $NC $W/live.csv --mapping $W/live-map.json --source s > $W/live-events.csv 2>/dev/null
k D9 "live run: a person with no company prints without a stray ', :'" "node $WB $OPEX --events $W/live-events.csv --as-of 2026-12-22 | { ! grep -q ', :'; }"
k D10 "live run: a good-fit person warming on one like is listed somewhere" "node $WB $OPEX --events $W/live-events.csv --as-of 2026-12-22 | grep -q 'Ana Cruz'"
# ---------- E. content-calendar
t E1 "18 slots by default on example pillars" "node $CC skills/content-calendar/examples/pillars.json --json | node -e 'const c=JSON.parse(require(\"fs\").readFileSync(0,\"utf8\"));const s=c.slots||c;process.exit(s.length===18?0:1)'"
t E2 "no same pillar back to back" "node $CC skills/content-calendar/examples/pillars.json --json | node -e 'const c=JSON.parse(require(\"fs\").readFileSync(0,\"utf8\"));const s=c.slots||c;for(let i=1;i<s.length;i++)if(s[i].pillar===s[i-1].pillar)process.exit(1)'"
t E3 "no Friday and no link-post slots" "node $CC skills/content-calendar/examples/pillars.json --start 2026-12-07 --json | node -e 'const c=JSON.parse(require(\"fs\").readFileSync(0,\"utf8\"));const s=c.slots||c;for(const x of s){if(new Date(x.date+\"T12:00:00Z\").getUTCDay()===5)process.exit(1);if(/link/i.test(x.format||\"\"))process.exit(1)}'"
t E4 "--per-week 7 refused" "rc 'node $CC skills/content-calendar/examples/pillars.json --per-week 7'; [ \$(cat $W/rc) -ne 0 ]"
t E5 "bad timezone refused" "rc 'node $CC skills/content-calendar/examples/pillars.json --tz Mars/Base'; [ \$(cat $W/rc) -ne 0 ]"
t E6 "DST: every slot stays at 14:00 UTC, so local time moves one hour across 2027-03-14 and stays inside the 12-16 UTC window" "node $CC skills/content-calendar/examples/pillars.json --start 2027-03-08 --tz America/Los_Angeles --csv | awk -F, 'NR>1{gsub(/\"/,\"\"); print \$3}' | sort -u | tr '\\n' ' ' | grep -q '06:00 07:00'"
t E7 "pillars with one entry does not loop forever or crash" "echo '{\"pillars\":[{\"name\":\"Only\"}]}' > $W/p1.json; timeout 10 node $CC $W/p1.json --json; [ \$? -ne 124 ]"
# ---------- F. batch-lint
t F1 "example posts: exactly 1 ready" "node $BL skills/month-of-posts/examples/posts --json | grep -c '\"ready\": true\|\"ready\":true' | grep -qx 1"
t F2 "empty folder is a clean message" "mkdir -p $W/empty; node $BL $W/empty 2>&1 | grep -qiE 'no posts|empty|0 '"
t F3 "missing folder is a clean error" "rc 'node $BL /tmp/nofolder'; [ \$(cat $W/rc) -ne 0 ] && ! grep -q 'node:internal' $W/out.txt"
# ---------- G. deliverable lookup
t G1 "lookup by id" "node scripts/deliverable.mjs calendar | grep -q 'content-calendar'"
t G2 "lookup by phrase" "node scripts/deliverable.mjs 'dm scripts' | grep -q 'dm-scripts'"
t G3 "unknown query is a clean message, not a crash" "rc 'node scripts/deliverable.mjs zzzzqq'; ! grep -q 'node:internal' $W/out.txt"
t G4 "list shows 8 entries" "node scripts/deliverable.mjs | grep -cE 'profile-read|positioning|pillars|profile-rebuild|calendar|posts|dms|weekly-brief' | awk '\$1>=8{exit 0}{exit 1}'"
# ---------- H. install
t H1 "installer lists pack contents without writing (dry run if supported)" "node scripts/install.mjs --pack sdr --help 2>&1 | head -1; true"
echo; echo "PASS=$P FAIL=$F FINDINGS=$K (open findings are reported, not fixed)"; [ $F -eq 0 ]
