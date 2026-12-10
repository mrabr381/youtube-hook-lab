# Hook Lab — YouTube Opening Audit

![Hook Lab](assets/hero.svg)

[![CI](https://github.com/mrabr381/youtube-hook-lab/actions/workflows/ci.yml/badge.svg)](https://github.com/mrabr381/youtube-hook-lab/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/mrabr381/youtube-hook-lab)](https://github.com/mrabr381/youtube-hook-lab/stargazers)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-support-orange)](https://www.buymeacoffee.com/muhammadabubakar)

**Audit your first 30–60 seconds against your title + thumbnail promise — before you publish.** Paste your packaging and your opening transcript; Hook Lab flags slow setup, sponsor-first openings, promise mismatch, late payoffs, and dead setup, each with the exact quoted line and its timestamp. Then it shows three tighter openings built **only by reordering your own sentences**.

**Live demo:** https://mrabr381.github.io/youtube-hook-lab/

![Hook Lab demo — weak opening flags flip to passes on the strong sample](assets/demo.gif)

## What it checks

| Check | What it flags |
|---|---|
| Promise alignment | Packaging keywords missing from the opening; seconds until the core subject is named |
| Slow setup | "Welcome back" / "in today's video" / "before we start" filler before the hook lands |
| Curiosity gap | No open question or tension set up in the first 15 seconds |
| Payoff timing | First concrete fact/payoff lands late (or never) |
| Sponsor / CTA placement | Sponsor or subscribe material before the hook |
| Dead setup | Low-information sentences before the hook that carry almost no packaging keywords |

Inputs: video title, thumbnail text, opening transcript (plain text timed at 150 words/minute, or `[mm:ss]` timestamped lines), and an optional promised-payoff line.

## Real sample output (weak opening, from the bundled demo)

```
WARN  Promise alignment — Packaging keywords named: locked, room. Core subject first named at 0:20. Not named: murder, solved.
FAIL  Slow setup — Risk: greeting/intro filler runs before the hook lands (0:00, 0:03, 0:07, 0:17).
FAIL  Curiosity gap (first 15s) — Risk: no open question or tension marker in the first 15 seconds.
PASS  Payoff timing — First concrete payoff/fact lands at 0:20.
FAIL  Sponsor / CTA placement — Risk: sponsor/CTA material appears before the hook lands (0:07, 0:13).
FAIL  Dead setup — Risk: 3 sentence(s) before the hook carry almost no packaging keywords.
```

Rewrite example (your own material, reordered — "Question first"):

> Police never explained how the killer left. There was a man found in a room in 1932. The door was locked from inside.

## Run it

Open `index.html` in a browser — no build step, no network, no dependencies. The audit logic lives in `hook.js` (pure, deterministic) and is covered by tests:

```bash
npm test   # node:test, Node 20+
```

An agent skill version is included in [`SKILL.md`](SKILL.md) for auditing an opening against its packaging promise in an AI workflow.

## Honest limits

- This is a **rubric, not a prediction**. It flags risk patterns in your opening; it does not forecast audience behaviour, watch time, or clicks, and it never will.
- The rubric is judgement encoded as deterministic rules (keyword overlap, phrase lists, timing thresholds). It can misjudge creative openings — read the evidence quotes and decide yourself.
- Rewrites **only reorder and tighten your own sentences** (plus your stated payoff line). They never invent facts, and they are labelled as reorderings.
- Plain-text timestamps are estimates at 150 words/minute; use `[mm:ss]` lines for exact timing.
- The bundled samples are fictional.

## Support

If Hook Lab saved you a re-record, consider a ⭐ star on GitHub or a coffee: https://www.buymeacoffee.com/muhammadabubakar

MIT © Muhammad AbuBakar Azam
