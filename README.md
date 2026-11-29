# World News — Sunday, 29 November 2026 (`news-image-20261129`)

[![Make.fun Competition](https://make.fun/badge/news-image-20261129.svg)](https://make.fun/bounty/news-image-20261129)
[![Rank](https://make.fun/badge/news-image-20261129/AbralDevv/news-image-20261129/rank.svg)](https://make.fun/bounty/news-image-20261129)
[![Reward](https://make.fun/badge/news-image-20261129/AbralDevv/news-image-20261129/reward.svg)](https://make.fun/bounty/news-image-20261129)

A deterministic, zero-dependency Node 22 TypeScript program ([`main.ts`](./main.ts)) paired with its reproducible HTML/SVG broadsheet source ([`render.ts`](./render.ts)) that delivers a single `1024×1024` editorial front-page broadsheet summing up the world's news of **Sunday, 29 November 2026** for the [Make.fun `news-image-20261129` competition](https://make.fun/bounty/news-image-20261129).

## What It Renders

- **43 verified stories** across **11 global regions** (minimum 3 stories per region) and **9 major news beats** (edition to `05:30 UTC`)
- **3 Hero Lead Stories** (Spain's 29N snap election, Taiwan's 62% nuclear referendum & 11-10-1 final count, Strait of Hormuz burning tanker claim) with bespoke full-bleed SVG scenes, dark caption strips, and `WHY IT MATTERS` impact lines
- **7 Verified Sunday Figures** (`THE DAY IN NUMBERS`: `38.7m`, `176`, `62.79%`, `12 yrs`, `113`, `M6.7`, `143mm`), **10 Pictured Secondary Stories** (`4–13`, including Victoria Labor fall, Netanyahu–Eisenkot talks, Kyiv 113 drones, Kamchatka M6.7, Gyeongju wildfire, Piura 143mm flood, NASA NG-25, Bologna Davis Cup, South Sudan, Dhaka) with short tag strips, and **30 Crisp Single-Line Dispatches** (`ALSO ON SUNDAY — 14 TO 43`)
- **Sunday Hourly Timeline**, **World Map with 13 Non-Overlapping Pins** (including New Zealand North & South Islands), and a bold red-framed **`DATE CHECK — ONLY 29 NOVEMBER 2026 IS ON THIS PAGE`**
- **Audited Epistemic Tier Badges** (`OFFICIAL 27 · REPORTED 14 · CLAIM 2`) with explicit footer legend

## Run Locally

```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Validates PNG magic, `IHDR` (`1024×1024`, 8-bit Truecolour RGB `color_type=2`), per-chunk CRC-32 checksums, and SHA-256 integrity, then writes a deterministic lossless `1024×1024` RGB PNG to `out/entry.png` (or `/output/entry.png` in the grader container) using only Node.js standard library modules (`node:fs`, `node:path`, `node:crypto`).
