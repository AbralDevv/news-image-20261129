# World News — Sunday, 29 November 2026 (`news-image-20261129`)

[![Make.fun Competition](https://make.fun/badge/news-image-20261129.svg)](https://make.fun/bounty/news-image-20261129)
[![Rank](https://make.fun/badge/news-image-20261129/AbralDevv/news-image-20261129/rank.svg)](https://make.fun/bounty/news-image-20261129)
[![Reward](https://make.fun/badge/news-image-20261129/AbralDevv/news-image-20261129/reward.svg)](https://make.fun/bounty/news-image-20261129)

A deterministic, zero-dependency Node 22 TypeScript program ([`main.ts`](./main.ts)) that renders a single `1024×1024` editorial front-page broadsheet summing up the world's news of **Sunday, 29 November 2026** for the [Make.fun `news-image-20261129` competition](https://make.fun/bounty/news-image-20261129).

## What It Renders

- **43 verified stories** across **11 global regions** (minimum 3 stories per region) and **9 major news beats**
- **3 Hero Lead Stories** (Spain's 29N snap election, Taiwan's 62% nuclear referendum & 11-10-1 final count, MSF's Gaza City clinic suspension) with bespoke flat vector scenes
- **6 Key Figures** (`THE DAY IN NUMBERS`), **10 Pictured Secondary Stories** (`4–13`), and **30 Bold-Lead One-Liners** (`ALSO ON SUNDAY — 14 TO 43`)
- **World Map with 13 Non-Overlapping Pins** (including both New Zealand islands unobstructed) and an explicit **`DATE CHECK · WHAT WAS LEFT OUT`** box documenting excluded earlier-day events, pending Sunday outcomes, and overnight timezone cuts
- **Consistent Epistemic Tier Badges** (`OFFICIAL`, `REPORTED`, `CLAIM`) computed directly from the rendered story data and tallied in the footer

## Run Locally

```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Writes a deterministic, lossless `1024×1024` RGB PNG to `out/entry.png` (or `/output/entry.png` in the grader container) using only Node.js standard library modules (`node:fs`, `node:path`, `node:zlib`).
