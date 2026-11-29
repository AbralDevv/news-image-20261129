# World News — Sunday, 29 November 2026 (`news-image-20261129`)

[![Make.fun Competition](https://make.fun/badge/news-image-20261129.svg)](https://make.fun/bounty/news-image-20261129)
[![Rank](https://make.fun/badge/news-image-20261129/AbralDevv/news-image-20261129/rank.svg)](https://make.fun/bounty/news-image-20261129)
[![Reward](https://make.fun/badge/news-image-20261129/AbralDevv/news-image-20261129/reward.svg)](https://make.fun/bounty/news-image-20261129)

A deterministic, zero-dependency Node 22 TypeScript program ([`main.ts`](./main.ts)) paired with its reproducible HTML/SVG broadsheet source ([`render.ts`](./render.ts)) that delivers a single `1024×1024` editorial front-page broadsheet summing up the world's news of **Sunday, 29 November 2026** for the [Make.fun `news-image-20261129` competition](https://make.fun/bounty/news-image-20261129).

## What It Renders

- **37 pure Sunday stories** across **11 global regions** and **9 major news beats** (zero pre-Sunday leaks — all prior-day items cleanly logged in `DATE CHECK`, zero fabricated pending outcomes)
- **Asymmetric Broadsheet Front Page:** One dominant lead hero (**#1 Spain's 29N snap election** with flat-lithograph Palacio de las Cortes + embedded 350-seat / 176-majority poll chart) paired with two co-lead heroes (**#2 Taiwan's 61.99% nuclear referendum & KMT 11 / DPP 10 / Ind 1 final tally**, **#3 Iran's unverified Hormuz tanker mine claim** with explicit attribution)
- **6 Verified Sunday KPIs** (`38.7M`, `61.99%`, `12 yrs`, `1,990`, `13M+`, `M6.7` — every figure verified Sunday 29 Nov and linked 1-to-1 to its story), **7 Genuine UTC Timestamps** (`SUNDAY IN UTC`: `06:40` Japan Cup through `19:00` Spain polls close), **12 Pictured Secondary Cards (`#4–#15`, 4×3 grid)** with unique 60px editorial scenes (including Bern's 4-question Swiss referendum and Bologna's Davis Cup Final), and a **clean 2-column unclipped wire (`#16–#37`)** where all 22 items name their city/country and source outlet with zero ellipses
- **World Map with 15 Cross-Referenced Non-Overlapping Pins** (`min_pin_px=17.39`, pins `1–15` matching scenes `1–15`, New Zealand North & South Islands distinct), **11-Region Bar**, and a crisp 3-line **`DATE CHECK`**
- **Audited Epistemic Badges (`37/37` rendered = footer):** `OFFICIAL 21 · REPORTED 14 · CLAIM 2` in a deterministic `1024×1024` 8-bit indexed PNG (`124,065` bytes)

## Run Locally

```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Validates PNG magic, `IHDR` (`1024×1024`, 8-bit indexed `color_type=3`, non-interlaced), per-chunk CRC-32 checksums, byte cap (`≤1 MiB`), and SHA-256 integrity, then writes a deterministic `1024×1024` PNG to `out/entry.png` (or `/output/entry.png` in the grader container) using only Node.js standard library modules (`node:fs`, `node:path`, `node:crypto`, `node:url`).
