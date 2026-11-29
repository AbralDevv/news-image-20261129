# World News — Sunday, 29 November 2026 (`news-image-20261129`)

[![Make.fun Competition](https://make.fun/badge/news-image-20261129.svg)](https://make.fun/bounty/news-image-20261129)
[![Rank](https://make.fun/badge/news-image-20261129/AbralDevv/news-image-20261129/rank.svg)](https://make.fun/bounty/news-image-20261129)
[![Reward](https://make.fun/badge/news-image-20261129/AbralDevv/news-image-20261129/reward.svg)](https://make.fun/bounty/news-image-20261129)

A deterministic, zero-dependency Node 22 TypeScript entry ([`main.ts`](./main.ts)) paired with a from-scratch editorial broadsheet renderer ([`render.ts`](./render.ts)) producing a single `1024×1024` 8-bit RGB truecolor (`color_type=2`) front-page newspaper summing up the world's news of **Sunday 29 November 2026** for the [Make.fun `news-image-20261129` competition](https://make.fun/bounty/news-image-20261129).

## Editorial Architecture (Rev7)

- **Broadsheet Masthead & Giant Date:** Dedicated full-width `Noto Serif` Bold date banner (`Sunday 29 November 2026`, 55px on its own row, black on warm cream) paired with a clean 3-lead deck on its own row and `STILL TO COME` moved cleanly to the UTC strip and `DATE CHECK`.
- **33 Dated Stories Across 10 Geographic Regions (Sum = 33):** `EUROPE 6 · E. EUROPE 4 · MIDDLE EAST 5 · S. ASIA 3 · E. ASIA 4 · SE ASIA 2 · OCEANIA 2 · N. AMERICA 3 · LATAM 2 · CAUCASUS 2`, computed programmatically from the story dataset (`COUNTED FROM THIS PAGE`).
- **3 Equal-Width Heroes + High-Contrast Dark `DAY IN NUMBERS` Panel:** Bold 140px flat-vector editorial illustrations with distinct saturated hues (Spain snap election, Taiwan 11–10 final count, Strait of Hormuz unverified mine claim), inline charts, `WHY IT MATTERS`, and full named sources, anchored by a dark-navy `DAY IN NUMBERS` panel (`38.7M` voters · `162` drones · `176` majority · `M6.7` Kamchatka quake).
- **10 Spacious Grid Cards (5×2) Designed for 300px Legibility:** Distinct saturated 56px art strips across non-repeating hues (only Kyiv uses a dark night sky), 16px bold `Noto Serif` headlines (strictly 2 lines, 10/10 word-legible at 300px), 10px serif bodies (≤3 lines), verification badges, and full spelled-out named outlets, preserving 10/10 consensus pictured coverage.
- **20-Item Color-Coded Digest (`#14–#33`) + Geographically Projected 15-Pin Map + Readable `DATE CHECK`:** Two-column serif digest with region-colored numbered badges and no per-line badge clutter (Mike Love explicitly tagged `died Sat, reported Sun`; Kamchatka explicitly timed `13:15 UTC Sat / 01:15 Sun local`), equirectangular lat/lon world map with 15 non-overlapping pins and leader lines, and a programmatic badge footer summing to 33 (`CONFIRMED 7 · OFFICIAL 10 · REPORTED 11 · CLAIM 1 · VOTING 4`).

## Run Locally

```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Validates PNG magic, `IHDR` (`1024×1024`, 8-bit RGB truecolor `color_type=2`, non-interlaced), every chunk's CRC-32 checksum, byte cap (`≤ 1 MiB`), and SHA-256 digest before writing `/output/entry.png` deterministically using Node 22 standard library modules only.
