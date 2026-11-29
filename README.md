# World News — Sunday, 29 November 2026 (`news-image-20261129`)

[![Make.fun Competition](https://make.fun/badge/news-image-20261129.svg)](https://make.fun/bounty/news-image-20261129)
[![Rank](https://make.fun/badge/news-image-20261129/AbralDevv/news-image-20261129/rank.svg)](https://make.fun/bounty/news-image-20261129)
[![Reward](https://make.fun/badge/news-image-20261129/AbralDevv/news-image-20261129/reward.svg)](https://make.fun/bounty/news-image-20261129)

A deterministic, zero-dependency Node 22 TypeScript entry ([`main.ts`](./main.ts)) paired with a from-scratch editorial broadsheet renderer ([`render.ts`](./render.ts)) producing a single `1024×1024` 8-bit RGB truecolor (`color_type=2`) front-page newspaper summing up the world's news of **Sunday 29 November 2026** for the [Make.fun `news-image-20261129` competition](https://make.fun/bounty/news-image-20261129).

## Editorial Architecture (Rev6)

- **Broadsheet Masthead & Giant Date:** Dedicated full-width `Noto Serif` Black masthead (`Sunday 29 November 2026`, 55px measured ink height) paired with a separate 3-lead deck and `STILL TO COME` indicator.
- **42 Dated Stories Across 10 Geographic Regions (Sum = 42):** `EUROPE 8 · E. EUROPE 4 · MIDDLE EAST 7 · S. ASIA 4 · E. ASIA 5 · SE ASIA 3 · OCEANIA 3 · N. AMERICA 4 · LATAM 2 · CAUCASUS 2`, dynamically computed from the story dataset (`COUNTED FROM THIS PAGE`).
- **6 Verified Sunday KPIs & Genuine UTC Timeline:** `38.7M` Spain voters · `7,434,677` Taiwan YES votes · `176` Spain majority · `162` Kyiv drones · `21` Moe Bye wedding deaths · `M6.7` Kamchatka quake, with `SUNDAY IN UTC` opening on overnight events (`01:15` Kamchatka through `19:00` Spain polls close).
- **3 Equal-Width Illustrated Heroes + 12 Editorial Picture Cards (`#4–#15`):** Every hero includes an original flat-vector illustration, inline seat/attribution chart, `WHY IT MATTERS`, and spelled-out named sources; all 12 secondary cards feature distinct 4:3 editorial vignettes across varied palettes, bold serif headlines, ≥9px serif bodies, and named outlets.
- **2-Column Digest (`#16–#42`) + Geographically Projected Map + Readable `DATE CHECK`:** Region-colored number badges, 10px unclipped serif dispatches, equirectangular world map with 15 non-overlapping lat/lon-projected pins and leader lines, and a human-readable 4-level + `VOTING` `DATE CHECK` footer whose totals match all 42 rendered badges (`CONFIRMED 7 · OFFICIAL 12 · REPORTED 17 · CLAIM 2 · VOTING 4`).

## Run Locally

```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Validates PNG magic, `IHDR` (`1024×1024`, 8-bit RGB truecolor `color_type=2`, non-interlaced), every chunk's CRC-32 checksum, byte cap (`≤ 1 MiB`), SHA-256 digest, and the programmatic 42-story / 10-region / 15-scene / 15-pin / 42-badge audit before writing `/output/entry.png` deterministically using Node 22 standard library modules only.
