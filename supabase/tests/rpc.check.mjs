// Run: npm i --no-save @electric-sql/pglite && node supabase/tests/rpc.check.mjs
import { PGlite } from "@electric-sql/pglite";
process.on("unhandledRejection", e => { console.log("ERR:", e.message, "| where:", e.where, "| pos:", e.position); process.exit(1); });
import fs from "node:fs";
const db = new PGlite();
await db.exec(`create schema auth; create function auth.uid() returns uuid language sql as 'select null::uuid';
create role anon; create role authenticated;`);
await db.exec(fs.readFileSync(new URL("../migrations/20261205000000_platform.sql", import.meta.url), "utf8"));
await db.exec(fs.readFileSync(new URL("../migrations/20261205000000_platform.sql", import.meta.url), "utf8")); // idempotent re-run
const q = async (sql, p=[]) => (await db.query(sql, p)).rows;
console.log(await q("select level, min_active_words from cefr_modules order by position"));
const call = (args) => q(`select process_whatsapp_progress(
  p_phone=>$1, p_provider_message_id=>$2, p_media_kind=>$3::media_kind, p_inbound_text=>$4, p_outbound_text=>'ok',
  p_accuracy_score=>$5, p_clarity_score=>$6, p_listening_score=>$7, p_speaking_seconds=>$8, p_new_vocab=>$9::jsonb, p_final_exam_score=>$10) r`,
  args).then(r=>r[0].r);
let r = await call(["+5511999990000","m1","TEXT","I am Jero",60,null,null,0,JSON.stringify([{front_text:"hello",back_text:"olá"},{front_text:"Hello",back_text:"dup"}]),null]);
console.log("first", r);
console.log("dup", await call(["+5511999990000","m1","TEXT","x",10,null,null,0,"[]",null]));
// drive to readiness: 350 words, listening 75, 30 min, clarity 80
const vocab = Array.from({length:360},(_,i)=>({front_text:"w"+i,back_text:"p"+i}));
r = await call(["+5511999990000","m2","AUDIO",null,90,95,90,1900,JSON.stringify(vocab),null]);
console.log("ready", r.exam_unlocked_now, r.progress);
r = await call(["+5511999990000","m3","TEXT","exam",90,null,null,0,"[]",85]);
console.log("promoted", r.promoted, r.previous_cefr, "->", r.current_cefr, "streak", r.streak_days);
console.log(await q("select cefr,status from user_cefr_progress order by cefr"));
console.log(await q("select direction,count(*)::int from whatsapp_messages group by 1"));
// streak: simulate yesterday
await db.exec("update users set last_study_date = current_date - 1, streak_days=4");
r = await call(["+5511999990000","m4","TEXT","hi",80,null,null,0,"[]",null]);
console.log("streak after yesterday", r.streak_days);
try { await call(["5511","m5","TEXT","x",1,null,null,0,"[]",null]); } catch(e){ console.log("bad phone ->", e.message); }
