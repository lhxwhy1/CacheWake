// Run with Node.js 20+ from any directory. No packages or private logs needed.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const text = name => fs.readFileSync(path.join(__dirname,name),"utf8");
const source = text("index.html").match(/<script id="core">([\s\S]+?)<\/script>/)[1];
const {readLog,compare,stats,report,control,pct} = Function(source+"\nreturn {readLog,compare,stats,report,control,pct}")();
const lines = text("example.jsonl").trim().split("\n").map(s=>JSON.parse(s));
function parse(rows=lines,name="test.jsonl") {
  return readLog(new File([rows.map(x=>typeof x==="string"?x:JSON.stringify(x)).join("\r\n")],name));
}
const request=(turn,minutes,input=100000,cached=99000,model="mock")=>({
  timestamp:new Date(Date.UTC(2026,11,16,0,minutes)).toISOString(),
  type:"token_usage_record",payload:{turn_id:turn,model,usage:{input_tokens:input,cached_input_tokens:cached}}
});
const before=request("a",0), first=request("b",180,100000,0), later=request("b",181);

test("Published counts from #70858, reconstructed timing and structure",async()=>{
  const data=compare([await parse()]);
  assert.equal(data.total,3);
  assert.equal(data.rows.length,1);
  const r=data.rows[0];
  assert.deepEqual([r.fresh,pct(r.before),pct(r.first),pct(r.after),r.cold],
                   [369345,"99.63%","2.47%","99.40%",true]);
  assert.equal(stats(data.rows)[3].cold,1);
});
test("Last of previous turn, first of new turn and only its immediate follow-up",async()=>{
  const {rows}=compare([await parse([before,request("a",80),first,later,request("c",200)])]);
  assert.equal(rows.length,2);
  assert.equal(rows[0].gap,100*60000);
  assert.equal(rows[0].after.line,4);
  assert.equal(rows[1].after,null);
});
test("Legacy cumulative re-emissions across turn boundaries do not create a phantom response",async()=>{
  const old=(r,n)=>({...r,type:"event_msg",payload:{type:"token_count",info:{
    last_token_usage:r.payload.usage,total_token_usage:{total_tokens:n}}}});
  const log=await parse([lines[1],old(before,100001),lines[3],old(before,100001),old(first,200003),old(first,200003)]);
  const data=compare([log]);
  assert.equal(data.total,2);
  assert.equal(data.duplicates,2);
  assert.equal(data.rows[0].fresh,100000);
});
test("A file with both formats counts native responses only and deduplicates response IDs",async()=>{
  const old={...before,type:"event_msg",payload:{type:"token_count",info:{last_token_usage:before.payload.usage}}};
  const log=await parse([old,...lines,{...lines[4],timestamp:later.timestamp},old]);
  assert.equal(log.requests.length,3);
  assert.equal(log.repeated,1);
});
test("Repeated files, subagents and fork copies do not inflate totals",async()=>{
  const child=await parse([{type:"session_meta",payload:{source:{subagent:{thread_spawn:{}}}}},before,first]);
  const fork=await parse([{type:"session_meta",payload:{forked_from_id:"parent"}},before,first]);
  const d=compare([await parse(lines.slice(0,5)),await parse(),child,fork]);
  assert.deepEqual([d.count,d.total,d.ignored,d.rows.length],[1,3,3,1]);
});
test("Compaction, missing metadata, changed effort/model and large context changes are excluded",async()=>{
  for(const arr of [[before,{type:"compacted"},first],
                    [before,request("b",6,130000,700)],
                    [before,request("b",6,100000,500,"other")],
                    [before,{...first,payload:{...first.payload,effort:"new"}}],
                    [before,request(null,5)],[first,request("c",10)],
                    [request("a",1,19800,19700),request("b",2,20000,0)]]){
    assert.equal(compare([await parse(arr)]).rows.length,0);
  }
});
test("Broken lines and impossible counts never become zero-cache evidence",async()=>{
  const log=await parse([before,"{not json",request("x",15,150,160),first]);
  assert.equal(log.bad,2);
  assert.equal(compare([log]).rows.length,0);
  assert.equal(compare([await parse([])]).rows.length,0);
});
test("Exactly 25% is not a drop, and the gap bins include their lower bounds",async()=>{
  for (const [idx,m] of [9,10,60,120,240].entries()){
    const row=compare([await parse([before,request("b",m,100000,25000)])]).rows[0];
    assert.equal(row.group,idx);
    assert.equal(row.cold,false);
  }
});
test("Matched short-gap controls stay within one session and use median hit rate",async()=>{
  const data=compare([await parse([before,first,later,request("c",184,100000,96000),request("d",190,100000,98000)]),
                      await parse([before,request("b",5,100000,45000)])]);
  assert.match(control(data.rows,data.rows[0]),/2 次.*97.00%/);
  assert.match(report(data,false),/97.00%/);
});
test("Export uses an allowlist even for hostile filenames, identifiers, models and messages",async()=>{
  const secret="PRIVATE_LEAK<script>";
  const log=await parse([{type:"session_meta",payload:{id:secret,cwd:secret}},
      {type:"event_msg",payload:{type:"user_message",message:secret}},
      request(secret,0,123000,120000,secret),request("b",10,123000,0,secret)],secret+".jsonl");
  const md=report(compare([log]),false);
  assert.match(md,/123000/);
  assert.doesNotMatch(md,/PRIVATE_LEAK|2026-|\.jsonl|<script>/);
});
test("Same-turn 5h snapshots work independently of the newer usage format",async()=>{
  const d=compare([await parse()]);
  assert.equal(d.rows[0].meter.change,17);
  assert.match(report(d,false),/0% → 17%/);
  const peer=await parse([{...first,timestamp:lines[5].timestamp}]);
  assert.match(report(compare([await parse(),peer]),false),/同期有其他会话/);
});
test("Reset boundaries, decreasing counters, unrelated limits and weekly snapshots are not charged",async()=>{
  for (const field of ["reset","decrease","weekly","other","turn","missing"]) {
    const rows=structuredClone(lines);
    const p=rows.at(-1).payload;
    if (field==="reset") p.rate_limits.primary.resets_at+=1;
    if (field==="decrease") rows.at(-2).payload.rate_limits.primary.used_percent=99;
    if (field==="weekly") p.rate_limits.primary.window_minutes=10080;
    if (field==="other") p.rate_limits.limit_id="another-meter";
    if (field==="turn") p.turn_id="elsewhere";
    if (field==="missing") delete p.rate_limits.primary.resets_at;
    const r=compare([await parse(rows)]).rows[0];
    assert.equal(r.meter,null,field);
    assert.equal(r.fresh,369345);
  }
});
test("A warm continuation can coincide with a meter change",async()=>{
  const rows=structuredClone(lines);
  rows[4].payload.usage.cached_input_tokens=378500;
  const r=compare([await parse(rows)]).rows[0];
  assert.equal(r.cold,false);
  assert.equal(r.meter.change,17);
});
