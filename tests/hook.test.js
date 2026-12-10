const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const { audit, parseTranscript } = require("../hook.js");

const TITLE = "The Locked Room Murder Nobody Solved";
const THUMB = "LOCKED ROOM";
const STRONG = "A man was found dead in a room locked from the inside — so how did the killer leave? In 1932 police broke down the door of the locked room and found no window open. It was a murder nobody solved. The only clue was a key on the floor. Here is what investigators missed.";
const WEAK = "Hey guys welcome back to the channel. In today's video we're going to talk about something really interesting. Before we start, make sure to subscribe and check the link in the description. This video is sponsored by a VPN service, use code mystery10. So anyway, let's get into it. There was a man found in a room in 1932. The door was locked from inside. Police never explained how the killer left.";

function check(r, id){ return r.checks.find(c => c.id === id); }

test("strong hook: subject named <10s, open question, early payoff -> mostly pass", () => {
  const r = audit({ title: TITLE, thumbnailText: THUMB, opening: STRONG });
  assert.ok(r.counts.pass >= 5, JSON.stringify(r.checks.map(c=>[c.id,c.status])));
  assert.strictEqual(check(r,"promise").status, "pass");
  assert.strictEqual(check(r,"curiosity").status, "pass");
  assert.strictEqual(check(r,"payoff").status, "pass");
  assert.strictEqual(check(r,"sponsor").status, "pass");
  // subject named in first sentence (starts 0:00)
  assert.strictEqual(check(r,"promise").evidence[0].time, "0:00");
});

test("slow intro: setup flag with correct timestamp", () => {
  const r = audit({ title: TITLE, thumbnailText: THUMB, opening: WEAK });
  assert.strictEqual(check(r,"setup").status, "fail");
  assert.strictEqual(check(r,"setup").evidence[0].time, "0:00");
  assert.match(check(r,"setup").evidence[0].quote, /welcome back/i);
  // second sentence starts after 7 words / 2.5 wps = 2.8s -> 0:03
  assert.strictEqual(check(r,"setup").evidence[1].time, "0:03");
});

test("hand-check: word-count timing at 150wpm", () => {
  // "Hey guys welcome back to the channel." = 7 words = 2.8s; next sentence starts 0:03 (rounded)
  const p = parseTranscript("Hey guys welcome back to the channel. Next sentence here.");
  assert.strictEqual(p.sentences[0].wordCount, 7);
  assert.ok(Math.abs(p.sentences[1].start - 2.8) < 0.01);
});

test("clickbait mismatch: title keyword never in opening -> promise fail", () => {
  const r = audit({ title: "The Vanishing Lighthouse Keeper", thumbnailText: "VANISHED", opening: "Today we bake bread at home. First mix flour and water. Then knead for ten minutes. Bake until golden." });
  assert.strictEqual(check(r,"promise").status, "fail");
});

test("sponsor-first opening -> sponsor flag", () => {
  const r = audit({ title: TITLE, thumbnailText: THUMB, opening: "This video is sponsored by a VPN service, use code mystery10. A man was found in a locked room. How did the killer leave?" });
  assert.strictEqual(check(r,"sponsor").status, "fail");
  assert.strictEqual(check(r,"sponsor").evidence[0].time, "0:00");
});

test("sponsor line does not count as curiosity gap or payoff", () => {
  const r = audit({ title: TITLE, thumbnailText: THUMB, opening: WEAK });
  assert.notStrictEqual(check(r,"curiosity").status, "pass");
  assert.match(check(r,"payoff").evidence[0].quote, /1932/);
});

test("weak sample scores low overall", () => {
  const r = audit({ title: TITLE, thumbnailText: THUMB, opening: WEAK });
  assert.ok(r.counts.fail >= 2, JSON.stringify(r.counts));
  assert.ok(r.checklist.length >= 2);
});

test("rewrite integrity: every rewrite sentence comes from input or payoff line", () => {
  const payoff = "The key on the floor was planted after the door was sealed.";
  const r = audit({ title: TITLE, thumbnailText: THUMB, opening: WEAK, payoff });
  const allowed = new Set(r.sentences.map(s => s.text));
  // payoff sentences allowed too
  payoff.split(/(?<=[.!?])\s+/).forEach(s => allowed.add(s.trim()));
  assert.strictEqual(r.rewrites.length, 3);
  for (const rw of r.rewrites) {
    assert.ok(rw.sentences.length > 0);
    for (const s of rw.sentences) assert.ok(allowed.has(s), "invented sentence: " + s);
  }
  // rewrites must not contain filler/sponsor sentences
  for (const rw of r.rewrites) for (const s of rw.sentences) assert.ok(!/sponsored by|welcome back/i.test(s));
});

test("moving payoff sentence to front clears setup flag", () => {
  const moved = "There was a man found in a room in 1932. The door was locked from inside. Police never explained how the killer left.";
  const r = audit({ title: TITLE, thumbnailText: THUMB, opening: moved });
  assert.strictEqual(check(r,"setup").status, "pass");
});

test("timestamped transcript lines are honoured", () => {
  const p = parseTranscript("[0:00] Welcome back everyone.\n[0:12] A locked room murder from 1932.");
  assert.strictEqual(p.timestamped, true);
  assert.strictEqual(p.sentences[1].start, 12);
});

test("no prediction language in outputs or UI copy", () => {
  const r = audit({ title: TITLE, thumbnailText: THUMB, opening: WEAK });
  const blob = JSON.stringify(r).toLowerCase();
  for (const bad of ["retain", "retention %", "will keep viewers", "viewers will stay", "guarantee"]) assert.ok(!blob.includes(bad), bad);
  for (const f of ["hook.js","app.js","index.html","README.md","SKILL.md"]) {
    const p = path.join(__dirname, "..", f);
    if (!fs.existsSync(p)) continue;
    const txt = fs.readFileSync(p, "utf8").toLowerCase();
    for (const bad of ["retention %", "will keep viewers", "this will retain"]) assert.ok(!txt.includes(bad), f + ": " + bad);
  }
});
