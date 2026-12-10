---
name: youtube-hook-lab
description: Audit a YouTube video's opening (first 30–60 seconds) against its title + thumbnail promise. Use when a creator shares a title, thumbnail text, and opening transcript and wants to know whether the opening delivers the packaging promise, where slow setup or sponsor material sits, when the first payoff lands, and how to reorder their own lines into a tighter opening. Diagnostic rubric only — never a prediction of audience behaviour.
---

# Hook Lab — Opening Promise Audit

## When to use
The creator provides: video title, thumbnail text, opening transcript (first ~30–60s; timestamped lines or plain text), and optionally the promised payoff. Audit the opening **against the packaging promise** — do not generate a new hook from scratch.

## Run it
Use the local logic in `hook.js` (`HookLab.audit({title, thumbnailText, opening, payoff})`) or the browser demo. Plain-text timing is estimated at 150 words/minute; `[mm:ss]` lines are honoured.

## The six checks (report each as pass / warn / fail with a quoted evidence line + timestamp)
1. **Promise alignment** — packaging keywords named in the opening; how many seconds until the core subject is named.
2. **Slow setup** — greeting/channel-intro filler ("welcome back", "in today's video", "before we start") before the hook lands.
3. **Curiosity gap** — an open question/tension set up in the first 15 seconds.
4. **Payoff timing** — when the first concrete fact/payoff is delivered.
5. **Sponsor/CTA placement** — sponsor or subscribe material before the hook is a flag.
6. **Dead setup** — low-information sentences (almost no packaging keywords) before the hook.

## Output shape
- Opening scorecard (per-check status + evidence quotes + timestamps)
- 3 rewritten openings that **reorder/tighten the creator's own sentences only**
- "Do not publish until" checklist derived from the flags

## Hard rules
- **Never invent facts in rewrites.** Every rewrite sentence must trace to the provided opening or the stated payoff line. Label rewrites as reorderings.
- **Rubric, not prediction.** Use "risk" and "flag" language. Never state or imply a forecast of audience behaviour, watch time, or click performance.
- Quote the creator's own lines as evidence; do not paraphrase evidence.
- If the title/thumbnail promise and the opening disagree, flag the mismatch — do not silently rewrite the promise to fit.
