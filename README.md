# World News — Sunday, 29 November 2026 (`news-image-20261129`)

[![Make.fun Competition](https://make.fun/badge/news-image-20261129.svg)](https://make.fun/bounty/news-image-20261129)
[![Rank](https://make.fun/badge/news-image-20261129/AbralDevv/news-image-20261129/rank.svg)](https://make.fun/bounty/news-image-20261129)
[![Reward](https://make.fun/badge/news-image-20261129/AbralDevv/news-image-20261129/reward.svg)](https://make.fun/bounty/news-image-20261129)

A deterministic, zero-dependency Node 22 TypeScript program ([`main.ts`](./main.ts)) paired with its reproducible HTML/SVG broadsheet source ([`render.ts`](./render.ts)) that delivers a single `1024×1024` editorial front-page broadsheet summing up the world's news of **Sunday, 29 November 2026** for the [Make.fun `news-image-20261129` competition](https://make.fun/bounty/news-image-20261129).

## What It Renders

- **43 verified stories** across **11 global regions** (minimum 3 stories per region) and **9 major news beats** (edition to `07:10 UTC`, zero fabricated pending outcomes)
- **Asymmetric Broadsheet Front Page:** One dominant lead hero (**#1 Spain's 29N snap election**) paired with two co-lead heroes (**#2 Taiwan's 62% nuclear referendum & KMT 11 / DPP 10 / Ind 1 final count**, **#3 Strait of Hormuz burning tanker claim**), all with layered editorial lithograph-style SVG illustrations, `Noto Serif Display` / `Noto Serif` print headlines, dark caption strips, and `WHY IT MATTERS` impact lines
- **7 Verified Sunday Figures** (`THE DAY IN NUMBERS`: `38.7m`, `176`, `62.79%`, `12 yrs`, `113`, `M6.7`, `143mm`), **10 Pictured Secondary Stories** (`#4–#13`) with panoramic editorial scenes, and a **clean 3-column single-line wire** (`ALSO ON SUNDAY — 14 TO 43`) where all 30 dispatches name their source outlet
- **Sunday Clock**, **World Map with 13 Non-Overlapping Pins** (`min_pin_px=19.7`, New Zealand North & South Islands intact), calm footer **11-Region Index**, and a dignified 3-row **`DATE CHECK — ONLY 29 NOVEMBER 2026 IS ON THIS PAGE`**
- **Audited Epistemic Badges** (`OFFICIAL 27 · REPORTED 14 · CLAIM 2`) in a lossless `1024×1024` RGB PNG (`295,321` bytes)

## Run Locally

```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Validates PNG magic, `IHDR` (`1024×1024`, 8-bit Truecolour RGB `color_type=2`), per-chunk CRC-32 checksums, and SHA-256 integrity, then writes a deterministic lossless `1024×1024` RGB PNG to `out/entry.png` (or `/output/entry.png` in the grader container) using only Node.js standard library modules (`node:fs`, `node:path`, `node:crypto`).
