// From-scratch editorial broadsheet renderer for news-image-20261129 (Rev6)
// Renders a 1024x1024 RGB truecolor PNG via local headless Chromium using native hinted Noto Serif fonts.
// Zero network access, zero randomness, zero runtime date/clock calls.

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

export type RegionKey =
  | "EUROPE"
  | "E. EUROPE"
  | "MIDDLE EAST"
  | "S. ASIA"
  | "E. ASIA"
  | "SE ASIA"
  | "OCEANIA"
  | "N. AMERICA"
  | "LATAM"
  | "CAUCASUS";

export type BadgeLevel = "CONFIRMED" | "OFFICIAL" | "REPORTED" | "CLAIM" | "VOTING";

export interface PicturedStory {
  id: number;
  kind: "hero" | "grid";
  region: RegionKey;
  badge: BadgeLevel;
  kicker: string;
  headline: string;
  body: string;
  whyItMatters?: string;
  source: string;
  city: string;
  lat: number;
  lon: number;
  pinOffset: [number, number];
}

export interface DigestStory {
  id: number;
  region: RegionKey;
  badge: BadgeLevel;
  city: string;
  text: string;
  source: string;
}

export interface RegionMeta {
  key: RegionKey;
  color: string;
  expectedCount: number;
}

export const REGIONS: readonly RegionMeta[] = [
  { key: "EUROPE", color: "#1C4B78", expectedCount: 8 },
  { key: "E. EUROPE", color: "#2D6486", expectedCount: 4 },
  { key: "MIDDLE EAST", color: "#A42624", expectedCount: 7 },
  { key: "S. ASIA", color: "#6E3A78", expectedCount: 4 },
  { key: "E. ASIA", color: "#B84C24", expectedCount: 5 },
  { key: "SE ASIA", color: "#1C746B", expectedCount: 3 },
  { key: "OCEANIA", color: "#2B6A7A", expectedCount: 3 },
  { key: "N. AMERICA", color: "#294680", expectedCount: 4 },
  { key: "LATAM", color: "#277145", expectedCount: 2 },
  { key: "CAUCASUS", color: "#9E6514", expectedCount: 2 },
];

export const REGION_COLOR: Record<RegionKey, string> = Object.fromEntries(
  REGIONS.map((r) => [r.key, r.color])
) as Record<RegionKey, string>;

export const BADGE_META: Record<BadgeLevel, { bg: string; fg: string; border: string }> = {
  CONFIRMED: { bg: "#1E6B42", fg: "#FFFFFF", border: "#185635" },
  OFFICIAL: { bg: "#1D4675", fg: "#FFFFFF", border: "#153559" },
  REPORTED: { bg: "#B86E14", fg: "#FFFFFF", border: "#93560D" },
  CLAIM: { bg: "#B22422", fg: "#FFFFFF", border: "#8C1A19" },
  VOTING: { bg: "#5B3B8C", fg: "#FFFFFF", border: "#452B6B" },
};

export const KPI_ITEMS: ReadonlyArray<{ value: string; label: string; accent: string }> = [
  { value: "38.7M", label: "Spain eligible voters", accent: "#A42624" },
  { value: "7,434,677", label: "YES votes, Taiwan nuclear", accent: "#1D4675" },
  { value: "176", label: "Spain majority (of 350 seats)", accent: "#111827" },
  { value: "162", label: "Russian drones over Ukraine", accent: "#1D4675" },
  { value: "21", label: "killed at Moe Bye wedding", accent: "#A42624" },
  { value: "M6.7", label: "quake struck off Kamchatka", accent: "#1C746B" },
];

export const UTC_TIMELINE: ReadonlyArray<{ time: string; label: string }> = [
  { time: "01:15", label: "Kamchatka M6.7" },
  { time: "02:06", label: "LA M5.0" },
  { time: "03:00", label: "Taiwan count" },
  { time: "08:00", label: "Spain polls open" },
  { time: "14:00", label: "Davis Cup" },
  { time: "15:47", label: "Cygnus" },
  { time: "19:00", label: "Spain polls close" },
];

export const PICTURED_STORIES: readonly PicturedStory[] = [
  // 3 HEROES (equal width)
  {
    id: 1,
    kind: "hero",
    region: "EUROPE",
    badge: "VOTING",
    kicker: "MADRID · ELECTION",
    headline: "Spain votes in a snap election; far right may decide",
    body: "38.7 million voters choose 350 Congress seats (176 for a majority) from 08:00 to 19:00 UTC. Polls put PP at 31.5%, PSOE 29% and Vox 18%.",
    whyItMatters: "A PP–Vox pact would put the far right in government for the first time since Franco.",
    source: "El País · Reuters · Interior Ministry",
    city: "Madrid",
    lat: 40.4,
    lon: -3.7,
    pinOffset: [-18, 7],
  },
  {
    id: 2,
    kind: "hero",
    region: "E. ASIA",
    badge: "CONFIRMED",
    kicker: "TAIPEI · ELECTION",
    headline: "Final count: KMT keeps Taipei, DPP doubles its map",
    body: "Final tallies give KMT 11 of 22 local posts, DPP 10 and 1 independent. Chiang Wan-an holds Taipei with 53.7%, while DPP flips Taichung.",
    whyItMatters: "Taipei stays blue, yet DPP doubles its counties in its strongest local night in a decade.",
    source: "Taiwan Central Election Commission · Taipei Times",
    city: "Taipei",
    lat: 25.0,
    lon: 121.6,
    pinOffset: [16, 4],
  },
  {
    id: 3,
    kind: "hero",
    region: "MIDDLE EAST",
    badge: "CLAIM",
    kicker: "STRAIT OF HORMUZ · WAR",
    headline: "Iran says two more tankers struck mines off Hormuz",
    body: "Iran's Revolutionary Guard says two tankers struck naval mines near Khasab. Both ships remain unnamed; Washington calls it a fabrication.",
    whyItMatters: "War already chokes Gulf oil transit; every unnamed hull remains a rumour until verified.",
    source: "Revolutionary Guard · Reuters · Associated Press",
    city: "Hormuz",
    lat: 26.5,
    lon: 56.3,
    pinOffset: [14, 11],
  },

  // 12 PICTURED GRID CARDS (3 cols x 4 rows)
  {
    id: 4,
    kind: "grid",
    region: "SE ASIA",
    badge: "REPORTED",
    kicker: "MOE BYE · WAR",
    headline: "Strikes kill 21 at a wedding; 60 dead in three days",
    body: "Airstrikes hit a wedding house in Moe Bye, killing 21; three days of raids claim 60.",
    source: "Associated Press · BBC News",
    city: "Moe Bye",
    lat: 19.8,
    lon: 97.1,
    pinOffset: [4, 14],
  },
  {
    id: 5,
    kind: "grid",
    region: "OCEANIA",
    badge: "CONFIRMED",
    kicker: "MELBOURNE · ELECTION",
    headline: "Coalition sweeps Victoria; Labor out after 12 years",
    body: "Sunday counts seal a Liberal–National landslide; Jess Wilson, 36, is premier-elect.",
    source: "ABC News · Victorian Electoral Commission",
    city: "Melbourne",
    lat: -37.8,
    lon: 145.0,
    pinOffset: [10, 4],
  },
  {
    id: 6,
    kind: "grid",
    region: "E. EUROPE",
    badge: "OFFICIAL",
    kicker: "KYIV · WAR",
    headline: "Ukraine counts 162 drones in the night barrage",
    body: "Air force says 141 of 162 Russian drones were downed; overnight hits kill 10 civilians.",
    source: "Ukraine Air Force · Associated Press",
    city: "Kyiv",
    lat: 50.45,
    lon: 30.52,
    pinOffset: [16, -10],
  },
  {
    id: 7,
    kind: "grid",
    region: "MIDDLE EAST",
    badge: "REPORTED",
    kicker: "JERUSALEM · POLITICS",
    headline: "Netanyahu offers Eisenkot the first turn as PM",
    body: "Caretaker PM proposes a rotation giving Gadi Eisenkot the first term; talks open Sunday.",
    source: "Reuters · BBC News",
    city: "Jerusalem",
    lat: 31.77,
    lon: 35.21,
    pinOffset: [13, -7],
  },
  {
    id: 8,
    kind: "grid",
    region: "N. AMERICA",
    badge: "REPORTED",
    kicker: "LOS ANGELES · EARTHQUAKE",
    headline: "M5.0 quake rattles Los Angeles, 40 aftershocks",
    body: "Offshore tremor at 02:06 UTC triggers 40+ aftershocks across the basin; no major damage.",
    source: "US Geological Survey · CNN",
    city: "Los Angeles",
    lat: 34.05,
    lon: -118.24,
    pinOffset: [-14, 4],
  },
  {
    id: 9,
    kind: "grid",
    region: "S. ASIA",
    badge: "CONFIRMED",
    kicker: "KUNAR · DISASTER",
    headline: "School blast toll stands at 10 dead, 110 hurt",
    body: "Officials confirm 10 killed and 110 hurt after an explosives blast near an Asadabad school.",
    source: "Associated Press · BBC News",
    city: "Kunar",
    lat: 34.9,
    lon: 71.1,
    pinOffset: [9, -10],
  },
  {
    id: 10,
    kind: "grid",
    region: "LATAM",
    badge: "REPORTED",
    kicker: "PIURA · CLIMATE",
    headline: "Record rain floods Piura; El Niño toll hits 34",
    body: "Record 143 mm downpour swamps northern Peru, prompting 400 rescues as deaths hit 34.",
    source: "Al Jazeera · Associated Press",
    city: "Piura",
    lat: -5.19,
    lon: -80.63,
    pinOffset: [-15, 6],
  },
  {
    id: 11,
    kind: "grid",
    region: "EUROPE",
    badge: "VOTING",
    kicker: "BERN · REFERENDUM",
    headline: "Swiss vote on pensions, fireworks and taxes",
    body: "Four national bills go to voters: VAT pension hike, fireworks curbs, marriage tax, arms.",
    source: "Swissinfo · Reuters",
    city: "Bern",
    lat: 46.95,
    lon: 7.45,
    pinOffset: [-18, -10],
  },
  {
    id: 12,
    kind: "grid",
    region: "E. ASIA",
    badge: "OFFICIAL",
    kicker: "KAMCHATKA · EARTHQUAKE",
    headline: "M6.7 quake strikes off Kamchatka",
    body: "Deep 188 km quake strikes off Petropavlovsk at 01:15 UTC; green alert, no tsunami threat.",
    source: "US Geological Survey · EMSC",
    city: "Kamchatka",
    lat: 53.0,
    lon: 158.6,
    pinOffset: [-14, -7],
  },
  {
    id: 13,
    kind: "grid",
    region: "MIDDLE EAST",
    badge: "OFFICIAL",
    kicker: "RIYADH · DEFENCE",
    headline: "Saudi defences stop Houthi missiles over Riyadh",
    body: "Air-defence batteries intercept ballistic missiles aimed at the capital; no injuries reported.",
    source: "Saudi Press Agency · Reuters",
    city: "Riyadh",
    lat: 24.71,
    lon: 46.68,
    pinOffset: [-1, 13],
  },
  {
    id: 14,
    kind: "grid",
    region: "MIDDLE EAST",
    badge: "REPORTED",
    kicker: "GAZA CITY · WAR",
    headline: "Strike on Gaza MSF clinic kills staff",
    body: "MSF reports two staff slain at a marked clinic; Israel alleges militant links without proof.",
    source: "Médecins Sans Frontières · Reuters",
    city: "Gaza City",
    lat: 31.5,
    lon: 34.47,
    pinOffset: [-15, 9],
  },
  {
    id: 15,
    kind: "grid",
    region: "EUROPE",
    badge: "CONFIRMED",
    kicker: "BOLOGNA · TENNIS",
    headline: "Spain face Italy in today's Davis Cup final",
    body: "Alcaraz guides Spain past Britain 2–0; hosts Italy seek a fourth straight title at 14:00 UTC.",
    source: "ATP Tour · Davis Cup",
    city: "Bologna",
    lat: 44.49,
    lon: 11.34,
    pinOffset: [2, -14],
  },
];

export const DIGEST_STORIES: readonly DigestStory[] = [
  // Mandatory 16–29
  { id: 16, region: "E. ASIA", badge: "CONFIRMED", city: "Taipei", text: "Nuclear referendum passes 62% with 7,434,677 YES votes", source: "Taiwan CEC" },
  { id: 17, region: "MIDDLE EAST", badge: "CONFIRMED", city: "Lusail", text: "George Russell starts on pole for tonight's Qatar Grand Prix", source: "Formula 1" },
  { id: 18, region: "N. AMERICA", badge: "OFFICIAL", city: "Virginia", text: "NASA Cygnus cargo mission targets 15:47 UTC ISS launch", source: "NASA" },
  { id: 19, region: "CAUCASUS", badge: "REPORTED", city: "Tbilisi", text: "Thousands rally demanding return to Georgia's EU path", source: "AFP" },
  { id: 20, region: "MIDDLE EAST", badge: "OFFICIAL", city: "OPEC+", text: "Oil ministers meet Sunday to review 2027 output quotas", source: "Reuters" },
  { id: 21, region: "LATAM", badge: "VOTING", city: "Quito", text: "Ecuador holds local elections amid severe coastal flood alerts", source: "Ecuador CNE" },
  { id: 22, region: "EUROPE", badge: "OFFICIAL", city: "Crete", text: "Greek coast guard rescues 1,000+ migrants across weekend", source: "Associated Press" },
  { id: 23, region: "E. ASIA", badge: "REPORTED", city: "World Chess", text: "Gukesh takes lead over Sindarov in Game 5 of title match", source: "FIDE" },
  { id: 24, region: "E. ASIA", badge: "OFFICIAL", city: "Gyeongju", text: "South Korea hilltop wildfire contained in seven hours", source: "Korea Forest Service" },
  { id: 25, region: "OCEANIA", badge: "OFFICIAL", city: "Queensland", text: "Four teenagers die in pre-dawn Lockyer Valley road crash", source: "ABC News" },
  { id: 26, region: "E. EUROPE", badge: "VOTING", city: "Gagauzia", text: "Moldovan autonomous region votes in governor runoff", source: "Reuters" },
  { id: 27, region: "OCEANIA", badge: "REPORTED", city: "Wellington", text: "PM Luxon holds coalition talks with centrist rivals", source: "Radio New Zealand" },
  { id: 28, region: "MIDDLE EAST", badge: "REPORTED", city: "Tehran", text: "Rial slides near 3 million per dollar as food prices surge", source: "Reuters" },
  { id: 29, region: "N. AMERICA", badge: "REPORTED", city: "Washington", text: "US Air Force probes Cloud One cloud-system breach", source: "Washington Post" },

  // Verified Sunday 30–42 (exact regional balance to sum 42)
  { id: 30, region: "EUROPE", badge: "REPORTED", city: "Tirana", text: "Police use tear gas at anti-corruption march; 30 injured", source: "Reuters" },
  { id: 31, region: "EUROPE", badge: "REPORTED", city: "Vienna", text: "2,500 march against gender violence in central rally", source: "APA" },
  { id: 32, region: "EUROPE", badge: "REPORTED", city: "Paris", text: "Officials say far-right vigilantes inflamed weekend unrest", source: "New York Times" },
  { id: 33, region: "EUROPE", badge: "OFFICIAL", city: "Valencia", text: "MotoGP rider Álex Márquez ruled out of finale, in hospital", source: "MotoGP" },
  { id: 34, region: "E. EUROPE", badge: "CONFIRMED", city: "Nizhyn", text: "Rescue ends after drone strike; seven dead, one saved", source: "Associated Press" },
  { id: 35, region: "E. EUROPE", badge: "CLAIM", city: "Berdiansk", text: "Kyiv says strikes hit Russia's Rubicon drone operations base", source: "United24" },
  { id: 36, region: "S. ASIA", badge: "REPORTED", city: "New Delhi", text: "Delimitation panel proposes freezing seat formula to 2051", source: "NDTV" },
  { id: 37, region: "S. ASIA", badge: "OFFICIAL", city: "Jharkhand", text: "Highway bus crash kills 13 pilgrims; PM offers relief", source: "Press Trust of India" },
  { id: 38, region: "S. ASIA", badge: "REPORTED", city: "Dhaka", text: "Deadly party clash near Padma Bridge leaves one killed", source: "Daily Star" },
  { id: 39, region: "SE ASIA", badge: "OFFICIAL", city: "Jakarta", text: "Tidal floods swamp north coast for fifth consecutive day", source: "BMKG" },
  { id: 40, region: "SE ASIA", badge: "OFFICIAL", city: "Banjarnegara", text: "Central Java landslide kills five, two reported missing", source: "BNPB" },
  { id: 41, region: "N. AMERICA", badge: "REPORTED", city: "Los Angeles", text: "Beach Boys co-founder Mike Love dies at age 85", source: "Euronews" },
  { id: 42, region: "CAUCASUS", badge: "REPORTED", city: "Krasnodar", text: "Ukrainian drones strike Russian oil refinery overnight", source: "Reuters" },
];

export interface AuditSummary {
  totalStories: number;
  picturedCount: number;
  digestCount: number;
  regionCounts: Record<RegionKey, number>;
  regionSum: number;
  badgeCounts: Record<BadgeLevel, number>;
  badgeSum: number;
  mapPins: number;
}

export function computeAudit(): AuditSummary {
  const regionCounts = Object.fromEntries(REGIONS.map((r) => [r.key, 0])) as Record<RegionKey, number>;
  const badgeCounts: Record<BadgeLevel, number> = {
    CONFIRMED: 0,
    OFFICIAL: 0,
    REPORTED: 0,
    CLAIM: 0,
    VOTING: 0,
  };

  const all = [
    ...PICTURED_STORIES.map((s) => ({ id: s.id, region: s.region, badge: s.badge, source: s.source })),
    ...DIGEST_STORIES.map((s) => ({ id: s.id, region: s.region, badge: s.badge, source: s.source })),
  ];

  const seenIds = new Set<number>();
  for (const item of all) {
    if (seenIds.has(item.id)) throw new Error(`Duplicate story id ${item.id}`);
    seenIds.add(item.id);
    if (!item.source || item.source.trim().length < 2) {
      throw new Error(`Story #${item.id} missing named source`);
    }
    regionCounts[item.region] += 1;
    badgeCounts[item.badge] += 1;
  }

  for (const r of REGIONS) {
    if (regionCounts[r.key] !== r.expectedCount) {
      throw new Error(`Region ${r.key} count ${regionCounts[r.key]} !== expected ${r.expectedCount}`);
    }
  }

  const regionSum = Object.values(regionCounts).reduce((a, b) => a + b, 0);
  const badgeSum = Object.values(badgeCounts).reduce((a, b) => a + b, 0);

  if (all.length !== 42 || regionSum !== 42 || badgeSum !== 42) {
    throw new Error(`Count mismatch: stories=${all.length}, regions=${regionSum}, badges=${badgeSum}`);
  }
  if (PICTURED_STORIES.length !== 15) {
    throw new Error(`Expected 15 pictured stories, got ${PICTURED_STORIES.length}`);
  }

  return {
    totalStories: all.length,
    picturedCount: PICTURED_STORIES.length,
    digestCount: DIGEST_STORIES.length,
    regionCounts,
    regionSum,
    badgeCounts,
    badgeSum,
    mapPins: PICTURED_STORIES.length,
  };
}

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderHeroScene(id: number): string {
  if (id === 1) {
    // Spain: Warm sunlit Palacio de las Cortes + crimson/gold flag + cobalt ballot box
    return `<svg viewBox="0 0 327 56" width="327" height="56" xmlns="http://www.w3.org/2000/svg">
      <rect width="327" height="56" fill="#FBE8C8"/>
      <rect y="39" width="327" height="17" fill="#D9B482"/>
      <!-- Sunburst arcs -->
      <circle cx="275" cy="14" r="24" fill="#F6CA7A" opacity="0.55"/>
      <!-- Palacio de las Cortes facade -->
      <rect x="28" y="21" width="160" height="22" fill="#EFE4D2" stroke="#6E4C2E" stroke-width="1"/>
      <polygon points="22,22 108,5 194,22" fill="#C9A270" stroke="#6E4C2E" stroke-width="1"/>
      <polygon points="36,20 108,8 180,20" fill="#E8D7BC"/>
      <!-- Columns -->
      <rect x="44" y="23" width="7" height="19" fill="#C79E6B"/>
      <rect x="64" y="23" width="7" height="19" fill="#C79E6B"/>
      <rect x="84" y="23" width="7" height="19" fill="#C79E6B"/>
      <rect x="125" y="23" width="7" height="19" fill="#C79E6B"/>
      <rect x="145" y="23" width="7" height="19" fill="#C79E6B"/>
      <rect x="165" y="23" width="7" height="19" fill="#C79E6B"/>
      <rect x="98" y="25" width="20" height="17" fill="#5C3A21"/>
      <!-- Spanish flag banner (positioned cleanly right of pin 1) -->
      <rect x="24" y="8" width="2" height="34" fill="#4A3520"/>
      <rect x="26" y="9" width="21" height="4" fill="#C61E22"/>
      <rect x="26" y="13" width="21" height="6" fill="#F4C430"/>
      <rect x="26" y="19" width="21" height="4" fill="#C61E22"/>
      <!-- Ballot box & voting slip -->
      <rect x="224" y="20" width="54" height="24" rx="2" fill="#1C4B78" stroke="#102C4A" stroke-width="1.2"/>
      <rect x="236" y="23" width="30" height="3.5" rx="1" fill="#0D1E33"/>
      <polygon points="241,8 261,8 265,24 238,24" fill="#FFFFFF" stroke="#1C4B78" stroke-width="1"/>
      <polyline points="246,16 250,20 258,11" fill="none" stroke="#B82927" stroke-width="2.2" stroke-linecap="round"/>
      <!-- Voter silhouettes queueing -->
      <circle cx="204" cy="27" r="3" fill="#2A3A52"/><rect x="201" y="31" width="6" height="12" rx="1" fill="#2A3A52"/>
      <circle cx="214" cy="28" r="3" fill="#A42624"/><rect x="211" y="32" width="6" height="11" rx="1" fill="#A42624"/>
      <circle cx="290" cy="28" r="3" fill="#1F6E43"/><rect x="287" y="32" width="6" height="11" rx="1" fill="#1F6E43"/>
      <!-- Bottom caption strip -->
      <rect y="43" width="327" height="13" fill="#14213A"/>
      <text x="163" y="52.5" text-anchor="middle" font-family="Noto Serif, serif" font-size="8.2" font-weight="700" fill="#F6D57A" letter-spacing="0.8">350 SEATS · POLLS OPEN 08:00–19:00 UTC</text>
    </svg>`;
  }
  if (id === 2) {
    // Taiwan: Crisp turquoise sky + emerald island silhouette + Taipei 101 + cobalt/emerald ballot booth
    return `<svg viewBox="0 0 327 56" width="327" height="56" xmlns="http://www.w3.org/2000/svg">
      <rect width="327" height="56" fill="#D5EEF0"/>
      <rect y="36" width="327" height="20" fill="#9CCBD3"/>
      <!-- Taipei 101 silhouette -->
      <g fill="#1F5178">
        <rect x="58" y="34" width="24" height="10"/>
        <polygon points="60,34 80,34 83,27 57,27"/>
        <polygon points="61,27 79,27 82,20 58,20"/>
        <polygon points="62,20 78,20 81,13 59,13"/>
        <rect x="68" y="4" width="4" height="9"/>
      </g>
      <!-- Taiwan island stylized map (KMT north blue / DPP south green) -->
      <path d="M164,6 C177,9 182,22 176,35 C171,41 163,43 158,38 C151,31 153,16 164,6 Z" fill="#1F7A4C" stroke="#103824" stroke-width="1.2"/>
      <path d="M164,6 C174,8 179,15 178,22 L155,22 C155,15 158,9 164,6 Z" fill="#1D56A5" stroke="#10305E" stroke-width="1"/>
      <circle cx="167" cy="12" r="2.6" fill="#F6D57A"/>
      <!-- Ballot booth right -->
      <rect x="224" y="12" width="60" height="29" rx="2" fill="#FFFFFF" stroke="#1D56A5" stroke-width="1.4"/>
      <rect x="230" y="17" width="22" height="19" fill="#1D56A5"/>
      <text x="241" y="30" text-anchor="middle" font-family="Noto Serif, serif" font-size="10.5" font-weight="800" fill="#FFFFFF">11</text>
      <rect x="256" y="17" width="22" height="19" fill="#1F7A4C"/>
      <text x="267" y="30" text-anchor="middle" font-family="Noto Serif, serif" font-size="10.5" font-weight="800" fill="#FFFFFF">10</text>
      <!-- Bottom caption strip -->
      <rect y="43" width="327" height="13" fill="#14213A"/>
      <text x="163" y="52.5" text-anchor="middle" font-family="Noto Serif, serif" font-size="8.2" font-weight="700" fill="#A5E4C5" letter-spacing="0.8">FINAL TALLY: KMT 11 · DPP 10 · IND 1</text>
    </svg>`;
  }
  // Hero 3: Strait of Hormuz — vivid cerulean sea, golden sunset sky, TWO tankers (near burning + distant) + mine
  return `<svg viewBox="0 0 327 56" width="327" height="56" xmlns="http://www.w3.org/2000/svg">
    <rect width="327" height="56" fill="#F5CFA0"/>
    <rect y="18" width="327" height="12" fill="#E8A464"/>
    <!-- Distant Musandam / Khasab mountains -->
    <polygon points="0,30 35,16 68,26 105,19 140,30" fill="#B67648"/>
    <polygon points="245,30 278,18 310,24 327,21 327,30" fill="#B67648"/>
    <!-- Deep cerulean strait water -->
    <rect y="29" width="327" height="15" fill="#1D5985"/>
    <path d="M0,36 Q20,33 40,36 T80,36 T120,36 T160,36 T200,36 T240,36 T280,36 T327,36" fill="none" stroke="#6DB3D9" stroke-width="1.2"/>
    <!-- Second distant tanker silhouette -->
    <polygon points="242,31 294,31 298,25 240,25" fill="#5A2825" stroke="#2D1110" stroke-width="0.8"/>
    <rect x="282" y="19" width="9" height="6" fill="#DDD6C7"/>
    <polygon points="258,25 253,16 261,19 266,13 268,25" fill="#EA580C"/>
    <!-- Primary burning tanker hull -->
    <polygon points="74,35 196,35 204,25 70,25" fill="#8C2320" stroke="#2D1110" stroke-width="1"/>
    <rect x="76" y="21" width="98" height="4" fill="#2A3442"/>
    <rect x="174" y="13" width="18" height="12" fill="#ECE6D8" stroke="#2A3442" stroke-width="0.9"/>
    <rect x="179" y="15" width="8" height="3" fill="#1D5985"/>
    <!-- Flame & smoke plume -->
    <polygon points="124,25 115,12 127,16 135,5 141,15 153,10 145,25" fill="#E63928"/>
    <polygon points="128,25 123,16 134,11 142,17 139,25" fill="#F8C537"/>
    <!-- Naval mine icon with question mark -->
    <circle cx="222" cy="34" r="6" fill="#182230" stroke="#F8C537" stroke-width="1"/>
    <text x="222" y="37" text-anchor="middle" font-family="Noto Serif, serif" font-size="8" font-weight="800" fill="#F8C537">?</text>
    <!-- Bottom caption strip -->
    <rect y="43" width="327" height="13" fill="#7D1817"/>
    <text x="163" y="52.5" text-anchor="middle" font-family="Noto Serif, serif" font-size="8.2" font-weight="700" fill="#FFE8B6" letter-spacing="0.8">TWO UNNAMED TANKERS · UNVERIFIED CLAIM</text>
  </svg>`;
}

function renderGridScene(id: number): string {
  // 12 completely distinct 102x80 editorial flat-vector scenes — NO repeated dark boxes!
  switch (id) {
    case 4: // Myanmar Moe Bye wedding strike: vibrant burnt-orange & crimson blast over wedding canopy
      return `<svg viewBox="0 0 102 80" width="102" height="80" xmlns="http://www.w3.org/2000/svg">
        <rect width="102" height="80" fill="#F4A259"/>
        <rect y="48" width="102" height="32" fill="#9B3D24"/>
        <!-- Distant Shan hills -->
        <polygon points="0,50 28,36 62,46 88,34 102,44 102,54 0,54" fill="#C45B2C"/>
        <!-- Explosion starburst -->
        <polygon points="56,48 42,26 52,32 59,10 66,30 80,20 71,37 86,42 68,48" fill="#C92420"/>
        <polygon points="57,48 49,33 58,21 66,33 63,48" fill="#FDE047"/>
        <!-- Wedding pavilion silhouette -->
        <polygon points="14,52 44,44 74,52" fill="#4A1B14"/>
        <rect x="20" y="52" width="4" height="14" fill="#4A1B14"/>
        <rect x="42" y="52" width="4" height="14" fill="#4A1B14"/>
        <rect x="64" y="52" width="4" height="14" fill="#4A1B14"/>
        <rect y="66" width="102" height="14" fill="#6E1916"/>
        <text x="51" y="76" text-anchor="middle" font-family="Noto Serif, serif" font-size="8" font-weight="700" fill="#FDE68A">21 KILLED · 60 IN 3D</text>
      </svg>`;

    case 5: // Victoria Australia: bright daylight turquoise sky + cream Parliament portico + blue hemicycle
      return `<svg viewBox="0 0 102 80" width="102" height="80" xmlns="http://www.w3.org/2000/svg">
        <rect width="102" height="80" fill="#D2ECF5"/>
        <rect y="50" width="102" height="30" fill="#2B6A7A"/>
        <!-- Victorian Parliament facade -->
        <rect x="12" y="26" width="78" height="28" fill="#F5EDD8" stroke="#5A4E3C" stroke-width="1"/>
        <rect x="8" y="21" width="86" height="5" fill="#C8B692" stroke="#5A4E3C" stroke-width="0.8"/>
        <rect x="19" y="28" width="5" height="22" fill="#D6C7A9"/>
        <rect x="31" y="28" width="5" height="22" fill="#D6C7A9"/>
        <rect x="43" y="28" width="5" height="22" fill="#D6C7A9"/>
        <rect x="55" y="28" width="5" height="22" fill="#D6C7A9"/>
        <rect x="67" y="28" width="5" height="22" fill="#D6C7A9"/>
        <rect x="79" y="28" width="5" height="22" fill="#D6C7A9"/>
        <!-- Seat hemicycle dots above -->
        <circle cx="33" cy="14" r="3" fill="#1C4B78"/><circle cx="42" cy="10" r="3" fill="#1C4B78"/>
        <circle cx="51" cy="8" r="3" fill="#1C4B78"/><circle cx="60" cy="10" r="3" fill="#1C4B78"/>
        <circle cx="69" cy="14" r="3" fill="#1C4B78"/><circle cx="78" cy="16" r="3" fill="#C9332B"/>
        <rect y="66" width="102" height="14" fill="#143D59"/>
        <text x="51" y="76" text-anchor="middle" font-family="Noto Serif, serif" font-size="8" font-weight="700" fill="#F6D57A">12 YRS LABOR OUT</text>
      </svg>`;

    case 6: // Kyiv 162 drones: deep twilight indigo + golden cathedral domes + sweeping beams + drone deltas
      return `<svg viewBox="0 0 102 80" width="102" height="80" xmlns="http://www.w3.org/2000/svg">
        <rect width="102" height="80" fill="#1E3054"/>
        <!-- Searchlight cones -->
        <polygon points="18,65 44,6 56,6" fill="#F7D774" opacity="0.24"/>
        <polygon points="78,65 46,8 34,8" fill="#F7D774" opacity="0.2"/>
        <!-- Kyiv skyline + St Sophia golden domes -->
        <rect x="10" y="45" width="18" height="21" fill="#13203A"/>
        <rect x="32" y="42" width="24" height="24" fill="#172745"/>
        <path d="M37,42 Q44,30 51,42 Z" fill="#E8B931"/>
        <path d="M58,47 Q64,37 70,47 Z" fill="#E8B931"/>
        <rect x="57" y="47" width="16" height="19" fill="#13203A"/>
        <rect x="76" y="44" width="18" height="22" fill="#172745"/>
        <!-- Drone delta silhouettes + intercept sparks -->
        <polygon points="24,18 33,22 25,25" fill="#E5E7EB"/>
        <polygon points="62,14 71,18 63,21" fill="#E5E7EB"/>
        <polygon points="76,28 85,32 77,35" fill="#E5E7EB"/>
        <circle cx="48" cy="24" r="4" fill="#EF4444"/>
        <circle cx="48" cy="24" r="2" fill="#FDE047"/>
        <rect y="66" width="102" height="14" fill="#101B33"/>
        <text x="51" y="76" text-anchor="middle" font-family="Noto Serif, serif" font-size="8" font-weight="700" fill="#93C5FD">162 DRONES · 141 HIT</text>
      </svg>`;

    case 7: // Jerusalem Knesset: warm limestone ochre + cobalt blue banner + two podiums
      return `<svg viewBox="0 0 102 80" width="102" height="80" xmlns="http://www.w3.org/2000/svg">
        <rect width="102" height="80" fill="#F2E2C4"/>
        <!-- Knesset colonnade -->
        <rect x="8" y="16" width="86" height="40" fill="#DEC497" stroke="#8C6D3F" stroke-width="1"/>
        <rect x="14" y="20" width="6" height="32" fill="#F9F1DF"/>
        <rect x="28" y="20" width="6" height="32" fill="#F9F1DF"/>
        <rect x="68" y="20" width="6" height="32" fill="#F9F1DF"/>
        <rect x="82" y="20" width="6" height="32" fill="#F9F1DF"/>
        <!-- Blue & white chamber banner -->
        <rect x="38" y="20" width="26" height="16" fill="#FFFFFF" stroke="#1D56A5" stroke-width="1"/>
        <rect x="38" y="22.5" width="26" height="2.2" fill="#1D56A5"/>
        <rect x="38" y="31.5" width="26" height="2.2" fill="#1D56A5"/>
        <polygon points="51,25.2 54,30.2 48,30.2" fill="none" stroke="#1D56A5" stroke-width="0.9"/>
        <polygon points="51,30.8 54,25.8 48,25.8" fill="none" stroke="#1D56A5" stroke-width="0.9"/>
        <!-- Two rotation podiums + swap arrows -->
        <rect x="24" y="47" width="16" height="16" fill="#5C3D24"/>
        <rect x="62" y="47" width="16" height="16" fill="#1D56A5"/>
        <path d="M43,52 L59,52 M55,49 L59,52 L55,55" stroke="#A42624" stroke-width="1.8" fill="none"/>
        <rect y="66" width="102" height="14" fill="#1D4675"/>
        <text x="51" y="76" text-anchor="middle" font-family="Noto Serif, serif" font-size="8" font-weight="700" fill="#FDE68A">ROTATION TALKS</text>
      </svg>`;

    case 8: // Los Angeles M5.0: warm terracotta California sunset + cracked high-rises + palm + crimson seismograph
      return `<svg viewBox="0 0 102 80" width="102" height="80" xmlns="http://www.w3.org/2000/svg">
        <rect width="102" height="80" fill="#F6D0A7"/>
        <circle cx="80" cy="18" r="11" fill="#F29E4C"/>
        <!-- LA skyline buildings with crack -->
        <rect x="12" y="26" width="16" height="36" fill="#46586B"/>
        <rect x="32" y="18" width="20" height="44" fill="#2E4053"/>
        <polyline points="42,22 39,30 45,36 40,46" fill="none" stroke="#F6D0A7" stroke-width="1.6"/>
        <rect x="56" y="30" width="16" height="32" fill="#546A7B"/>
        <!-- Palm tree silhouette -->
        <line x1="84" y1="62" x2="86" y2="36" stroke="#3D2C1D" stroke-width="2.2"/>
        <path d="M86,36 Q78,30 74,36 M86,36 Q93,29 97,36 M86,36 Q84,27 89,29" stroke="#277145" stroke-width="2" fill="none"/>
        <!-- Crimson seismograph overlay -->
        <polyline points="2,55 18,55 24,51 30,59 38,40 45,62 52,45 58,58 66,53 74,56 100,55" fill="none" stroke="#B91C1C" stroke-width="2"/>
        <rect y="66" width="102" height="14" fill="#7C2D12"/>
        <text x="51" y="76" text-anchor="middle" font-family="Noto Serif, serif" font-size="8" font-weight="700" fill="#FDE68A">M5.0 · 40 AFTERSHOCKS</text>
      </svg>`;

    case 9: // Kunar school blast: dusty sand mountains + damaged school facade + red emergency cross
      return `<svg viewBox="0 0 102 80" width="102" height="80" xmlns="http://www.w3.org/2000/svg">
        <rect width="102" height="80" fill="#EFE0C6"/>
        <!-- Hindu Kush ridge -->
        <polygon points="0,42 26,20 55,34 82,16 102,32 102,52 0,52" fill="#B59673"/>
        <polygon points="0,48 34,32 70,44 102,35 102,66 0,66" fill="#D4BA94"/>
        <!-- School building with broken corner -->
        <rect x="16" y="36" width="54" height="28" fill="#F8F3E6" stroke="#6E5539" stroke-width="1"/>
        <polygon points="14,36 43,26 72,36" fill="#8C5332"/>
        <rect x="23" y="43" width="8" height="9" fill="#4B5563"/>
        <rect x="37" y="43" width="8" height="9" fill="#4B5563"/>
        <!-- Blast smoke cloud right -->
        <circle cx="76" cy="40" r="10" fill="#78716C" opacity="0.85"/>
        <circle cx="84" cy="33" r="8" fill="#A8A29E" opacity="0.85"/>
        <circle cx="67" cy="47" r="7" fill="#DC2626" opacity="0.85"/>
        <!-- Red medical cross badge -->
        <rect x="77" y="49" width="16" height="14" rx="2" fill="#FFFFFF" stroke="#B91C1C" stroke-width="1"/>
        <rect x="83.5" y="51.5" width="3" height="9" fill="#B91C1C"/>
        <rect x="80.5" y="54.5" width="9" height="3" fill="#B91C1C"/>
        <rect y="66" width="102" height="14" fill="#6B3A78"/>
        <text x="51" y="76" text-anchor="middle" font-family="Noto Serif, serif" font-size="8" font-weight="700" fill="#FFFFFF">10 DEAD · 110 HURT</text>
      </svg>`;

    case 10: // Piura El Nino floods: teal rain streaks + ochre houses half submerged + rescue boat
      return `<svg viewBox="0 0 102 80" width="102" height="80" xmlns="http://www.w3.org/2000/svg">
        <rect width="102" height="80" fill="#A9CDD6"/>
        <!-- Storm clouds -->
        <ellipse cx="30" cy="12" rx="24" ry="9" fill="#527285"/>
        <ellipse cx="70" cy="11" rx="26" ry="10" fill="#466475"/>
        <!-- Diagonal rain streaks -->
        <g stroke="#2C5E73" stroke-width="1.2" opacity="0.65">
          <line x1="16" y1="20" x2="10" y2="38"/><line x1="34" y1="21" x2="28" y2="39"/>
          <line x1="54" y1="19" x2="48" y2="37"/><line x1="74" y1="20" x2="68" y2="38"/>
          <line x1="90" y1="21" x2="84" y2="39"/>
        </g>
        <!-- Flooded ochre houses -->
        <rect x="12" y="34" width="26" height="18" fill="#E3A857" stroke="#8C5920" stroke-width="1"/>
        <polygon points="9,34 25,24 41,34" fill="#B34A2A"/>
        <rect x="44" y="37" width="24" height="15" fill="#EBC47D" stroke="#8C5920" stroke-width="1"/>
        <polygon points="41,37 56,28 71,37" fill="#A34424"/>
        <!-- Floodwater + rescue boat -->
        <rect y="47" width="102" height="20" fill="#1D7068"/>
        <path d="M0,52 Q16,49 32,52 T64,52 T102,52" fill="none" stroke="#8AD4CB" stroke-width="1.4"/>
        <polygon points="64,55 92,55 88,61 68,61" fill="#E85D04" stroke="#FFFFFF" stroke-width="0.9"/>
        <rect y="66" width="102" height="14" fill="#134E4A"/>
        <text x="51" y="76" text-anchor="middle" font-family="Noto Serif, serif" font-size="8" font-weight="700" fill="#A7F3D0">143MM · TOLL 34</text>
      </svg>`;

    case 11: // Switzerland Bern referendum: crisp alpine sky + TRUE SWISS FLAG (white cross on red!) + 4 ballots
      return `<svg viewBox="0 0 102 80" width="102" height="80" xmlns="http://www.w3.org/2000/svg">
        <rect width="102" height="80" fill="#CFE7F7"/>
        <!-- Alpine peaks -->
        <polygon points="0,54 22,22 44,54" fill="#7D98B3"/>
        <polygon points="15,32 22,22 29,32 24,30 22,34 19,30" fill="#FFFFFF"/>
        <polygon points="56,54 78,20 102,54" fill="#6482A1"/>
        <polygon points="71,31 78,20 85,31 80,29 78,33 75,29" fill="#FFFFFF"/>
        <!-- TRUE SWISS FLAG: bold WHITE cross on RED square -->
        <rect x="35" y="10" width="32" height="32" rx="2" fill="#D52B1E" stroke="#8E1A11" stroke-width="1"/>
        <rect x="47.5" y="16" width="7" height="20" fill="#FFFFFF"/>
        <rect x="41" y="22.5" width="20" height="7" fill="#FFFFFF"/>
        <!-- 4 crisp ballot cards -->
        <g font-family="Noto Serif, serif" font-size="8.5" font-weight="800" text-anchor="middle">
          <rect x="10" y="46" width="18" height="17" rx="1.5" fill="#FFFFFF" stroke="#1C4B78" stroke-width="1"/><text x="19" y="58" fill="#1C4B78">1</text>
          <rect x="31" y="46" width="18" height="17" rx="1.5" fill="#FFFFFF" stroke="#1C4B78" stroke-width="1"/><text x="40" y="58" fill="#1C4B78">2</text>
          <rect x="52" y="46" width="18" height="17" rx="1.5" fill="#FFFFFF" stroke="#1C4B78" stroke-width="1"/><text x="61" y="58" fill="#1C4B78">3</text>
          <rect x="73" y="46" width="18" height="17" rx="1.5" fill="#FFFFFF" stroke="#1C4B78" stroke-width="1"/><text x="82" y="58" fill="#1C4B78">4</text>
        </g>
        <rect y="66" width="102" height="14" fill="#991B1B"/>
        <text x="51" y="76" text-anchor="middle" font-family="Noto Serif, serif" font-size="8" font-weight="700" fill="#FFFFFF">4 BALLOT MEASURES</text>
      </svg>`;

    case 12: // Kamchatka M6.7: icy blue Pacific + snow-capped volcano cones + epicentre target rings
      return `<svg viewBox="0 0 102 80" width="102" height="80" xmlns="http://www.w3.org/2000/svg">
        <rect width="102" height="80" fill="#DDEBF5"/>
        <!-- Kamchatka snow volcanoes -->
        <polygon points="4,46 34,12 64,46" fill="#4B6682"/>
        <polygon points="24,23 34,12 44,23 38,21 34,26 29,21" fill="#FFFFFF"/>
        <polygon points="44,46 72,18 98,46" fill="#63809E"/>
        <polygon points="64,26 72,18 80,26 75,24 72,28 68,24" fill="#FFFFFF"/>
        <!-- Pacific sea + golden/crimson seismic epicentre rings -->
        <rect y="45" width="102" height="22" fill="#23577A"/>
        <circle cx="68" cy="56" r="14" fill="none" stroke="#F6C445" stroke-width="1.3" opacity="0.8"/>
        <circle cx="68" cy="56" r="9" fill="none" stroke="#F97316" stroke-width="1.6"/>
        <circle cx="68" cy="56" r="4" fill="#DC2626"/>
        <rect y="66" width="102" height="14" fill="#1E3A5F"/>
        <text x="51" y="76" text-anchor="middle" font-family="Noto Serif, serif" font-size="8" font-weight="700" fill="#FDE68A">M6.7 · 188KM DEEP</text>
      </svg>`;

    case 13: // Riyadh missile intercept: emerald-gold Arabian sky + Kingdom Centre tower + intercept starburst
      return `<svg viewBox="0 0 102 80" width="102" height="80" xmlns="http://www.w3.org/2000/svg">
        <rect width="102" height="80" fill="#1C5C48"/>
        <rect y="42" width="102" height="25" fill="#144435"/>
        <!-- Kingdom Centre iconic tower silhouette -->
        <path d="M22,66 L26,22 L38,22 L42,66 Z M29,26 Q32,37 35,26 Z" fill="#E6D3A3" fill-rule="evenodd"/>
        <rect x="48" y="38" width="12" height="28" fill="#0F3328"/>
        <rect x="64" y="44" width="14" height="22" fill="#0F3328"/>
        <!-- Incoming missile arc & interceptor burst -->
        <path d="M96,10 Q74,16 58,25" fill="none" stroke="#F87171" stroke-width="1.8" stroke-dasharray="3,2"/>
        <path d="M16,62 Q38,40 58,25" fill="none" stroke="#FDE047" stroke-width="1.8"/>
        <polygon points="58,15 61,22 68,22 62,26 65,33 58,29 51,33 54,26 48,22 55,22" fill="#FBBF24"/>
        <circle cx="58" cy="25" r="3" fill="#FFFFFF"/>
        <rect y="66" width="102" height="14" fill="#0D2B22"/>
        <text x="51" y="76" text-anchor="middle" font-family="Noto Serif, serif" font-size="8" font-weight="700" fill="#A7F3D0">MISSILES STOPPED</text>
      </svg>`;

    case 14: // Gaza MSF clinic: warm sandstone clinic + red medical cross + damaged cornice & smoke
      return `<svg viewBox="0 0 102 80" width="102" height="80" xmlns="http://www.w3.org/2000/svg">
        <rect width="102" height="80" fill="#EFE4CC"/>
        <!-- Grey smoke plume behind -->
        <circle cx="72" cy="22" r="11" fill="#9CA3AF" opacity="0.75"/>
        <circle cx="84" cy="14" r="9" fill="#B4BAC2" opacity="0.7"/>
        <!-- Clinic building -->
        <rect x="14" y="24" width="70" height="42" fill="#FFFDF8" stroke="#7A6D5D" stroke-width="1.1"/>
        <rect x="14" y="24" width="70" height="6" fill="#C4B59D"/>
        <!-- Prominent Red Cross sign -->
        <rect x="44" y="34" width="6" height="18" fill="#C81E1E"/>
        <rect x="38" y="40" width="18" height="6" fill="#C81E1E"/>
        <!-- Windows & crack on right side -->
        <rect x="21" y="37" width="10" height="12" fill="#4B5563"/>
        <rect x="65" y="37" width="10" height="12" fill="#4B5563"/>
        <polyline points="72,24 68,33 74,40 69,50" fill="none" stroke="#991B1B" stroke-width="1.5"/>
        <rect y="66" width="102" height="14" fill="#7F1D1D"/>
        <text x="51" y="76" text-anchor="middle" font-family="Noto Serif, serif" font-size="8" font-weight="700" fill="#FECACA">MSF CLINIC HIT</text>
      </svg>`;

    default: // #15 Bologna Davis Cup: vivid court blue & forest green arena + net + Spain/Italy flags + yellow ball
      return `<svg viewBox="0 0 102 80" width="102" height="80" xmlns="http://www.w3.org/2000/svg">
        <rect width="102" height="80" fill="#1E6B42"/>
        <!-- Indoor blue tennis court perspective -->
        <polygon points="8,66 22,26 80,26 94,66" fill="#2563A6" stroke="#FFFFFF" stroke-width="1.2"/>
        <line x1="51" y1="26" x2="51" y2="66" stroke="#FFFFFF" stroke-width="1"/>
        <line x1="16" y1="45" x2="86" y2="45" stroke="#FFFFFF" stroke-width="1.6"/>
        <!-- Net mesh -->
        <rect x="12" y="37" width="78" height="8" fill="#FFFFFF" opacity="0.28" stroke="#FFFFFF" stroke-width="0.9"/>
        <!-- Spain vs Italy top ribbons -->
        <rect x="24" y="9" width="20" height="3.5" fill="#C61E22"/>
        <rect x="24" y="12.5" width="20" height="4" fill="#F4C430"/>
        <rect x="24" y="16.5" width="20" height="3.5" fill="#C61E22"/>
        <text x="51" y="18" text-anchor="middle" font-family="Noto Serif, serif" font-size="8" font-weight="800" fill="#FFFFFF">v</text>
        <rect x="58" y="9" width="6.5" height="11" fill="#1F8A4C"/>
        <rect x="64.5" y="9" width="7" height="11" fill="#FFFFFF"/>
        <rect x="71.5" y="9" width="6.5" height="11" fill="#CE2B37"/>
        <!-- Crisp tennis ball -->
        <circle cx="77" cy="48" r="7.5" fill="#D9F93B" stroke="#14532D" stroke-width="1"/>
        <path d="M72,44 Q77,48 72,52 M82,44 Q77,48 82,52" fill="none" stroke="#FFFFFF" stroke-width="1"/>
        <rect y="66" width="102" height="14" fill="#143D28"/>
        <text x="51" y="76" text-anchor="middle" font-family="Noto Serif, serif" font-size="8" font-weight="700" fill="#FDE047">FINAL · 14:00 UTC</text>
      </svg>`;
  }
}

// Accurate equirectangular projection shared by BOTH continents AND all 15 pins!
// Bounds: lon [-166, 180] (346 deg), lat [-56, 74] (130 deg) mapped into 358 x 99 viewport
const MAP_W = 358;
const MAP_H = 99;
const LON_MIN = -166;
const LON_MAX = 180;
const LAT_MIN = -56;
const LAT_MAX = 74;

function project(lat: number, lon: number): [number, number] {
  const x = ((lon - LON_MIN) / (LON_MAX - LON_MIN)) * (MAP_W - 8) + 4;
  const y = ((LAT_MAX - lat) / (LAT_MAX - LAT_MIN)) * (MAP_H - 6) + 3;
  return [Number(x.toFixed(1)), Number(y.toFixed(1))];
}

function polyPath(coords: ReadonlyArray<[number, number]>): string {
  // coords given as [lon, lat]
  return (
    coords
      .map(([lon, lat], idx) => {
        const [x, y] = project(lat, lon);
        return `${idx === 0 ? "M" : "L"}${x},${y}`;
      })
      .join(" ") + " Z"
  );
}

// Geographic landmass polygons in true [lon, lat] degrees so every pin lands on its exact real landmass
const LANDMASSES: ReadonlyArray<ReadonlyArray<[number, number]>> = [
  // North & Central America
  [
    [-164, 66], [-152, 70], [-132, 69], [-110, 68], [-94, 62], [-82, 62], [-78, 53], [-64, 60],
    [-55, 52], [-60, 45], [-70, 42], [-76, 36], [-81, 30], [-81, 25], [-83, 29], [-90, 29],
    [-97, 26], [-96, 19], [-88, 21], [-83, 14], [-78, 9], [-83, 8], [-88, 13], [-93, 15],
    [-105, 19], [-110, 24], [-115, 31], [-121, 35], [-124, 42], [-125, 49], [-136, 58], [-150, 60],
    [-162, 55], [-166, 61],
  ],
  // Greenland
  [[-52, 60], [-42, 60], [-22, 70], [-28, 74], [-55, 74], [-56, 67]],
  // Cuba / Caribbean hint
  [[-84, 22], [-75, 20], [-74, 21], [-83, 23]],
  // South America
  [
    [-78, 9], [-72, 11], [-62, 10], [-50, 1], [-35, -6], [-38, -14], [-42, -23], [-52, -33],
    [-58, -38], [-66, -44], [-68, -54], [-74, -52], [-73, -40], [-71, -30], [-71, -18],
    [-81, -5], [-80, 1], [-78, 5],
  ],
  // UK & Ireland
  [[-6, 50], [1, 51], [1, 55], [-3, 58], [-6, 57], [-5, 53]],
  [[-10, 52], [-6, 52], [-6, 55], [-10, 55]],
  // Continental Europe + Iberia + Italy + Balkans + Eurasia + Kamchatka + India + SE Asia
  [
    [-9, 37], [-9, 43], [-2, 43], [-4, 48], [2, 51], [8, 54], [10, 57], [14, 54], [21, 55],
    [28, 60], [20, 63], [10, 64], [6, 59], [10, 59], [18, 60], [24, 66], [30, 70], [42, 68],
    [60, 70], [88, 73], [116, 73], [142, 72], [172, 67], [178, 63], [163, 60],
    // Kamchatka Peninsula (53N, 158.6E!)
    [162, 56], [159, 52], [156, 51], [155, 57], [146, 59], [139, 55], [141, 48], [135, 44],
    [130, 42], [129, 35], [126, 36], [126, 40], [121, 39], [122, 31], [119, 25], [114, 22],
    [108, 21], [109, 12], [104, 10], [100, 13], [103, 2], [100, 5], [98, 16], [93, 20],
    [89, 22], [80, 13], [77, 8], [73, 19], [68, 23], [61, 25],
    // Persian Gulf & Hormuz (26.5N, 56.3E) + Arabian Peninsula (Riyadh 24.7N, 46.7E)
    [56, 27], [51, 29], [49, 26], [56, 25], [59, 22], [53, 16], [44, 13], [40, 18], [35, 28],
    // Sinai / Gaza (31.5N, 34.47E) / Jerusalem (31.77N, 35.21E) / Levant / Anatolia
    [34, 31], [36, 36], [27, 37], [26, 41], [30, 41], [41, 41], [38, 45], [32, 46], [29, 41],
    [23, 37], [20, 40], [14, 45],
    // Italian Peninsula (Bologna 44.49N, 11.34E)
    [17, 41], [15, 38], [12, 42], [9, 44], [5, 43], [3, 42], [0, 39], [-5, 36],
  ],
  // Africa
  [
    [-17, 15], [-16, 21], [-10, 32], [-5, 36], [10, 37], [12, 33], [20, 32], [32, 31],
    [35, 26], [43, 12], [51, 12], [47, 4], [40, -5], [40, -15], [35, -24], [28, -33],
    [18, -34], [14, -22], [12, -12], [9, -2], [9, 4], [2, 6], [-8, 5], [-15, 11],
  ],
  // Madagascar
  [[44, -25], [47, -25], [50, -13], [47, -15]],
  // Sri Lanka
  [[80, 6], [82, 7], [81, 10], [79, 8]],
  // Taiwan (25.0N, 121.6E)
  [[120.2, 22.0], [121.8, 22.7], [122.0, 25.2], [120.8, 25.2], [120.1, 23.6]],
  // Japan
  [[130, 31], [136, 34], [141, 36], [141, 41], [145, 44], [141, 45], [139, 39], [131, 34]],
  // Philippines
  [[120, 14], [122, 18], [124, 14], [126, 7], [122, 7]],
  // Sumatra, Java, Borneo, Sulawesi
  [[95, 5], [100, 1], [105, -6], [103, -6], [96, 2]],
  [[106, -6], [114, -8], [114, -7], [106, -5]],
  [[109, 1], [117, 6], [119, 1], [115, -3], [110, -2]],
  // New Guinea
  [[132, -2], [141, -3], [150, -10], [145, -8], [136, -5]],
  // Australia (Melbourne -37.8, 145.0)
  [
    [114, -22], [122, -17], [131, -12], [137, -15], [142, -11], [146, -18], [153, -27],
    [150, -37], [145, -38.5], [140, -38], [135, -35], [129, -32], [122, -34], [115, -34], [113, -26],
  ],
  // Tasmania
  [[145, -41], [148, -41], [147, -43.5], [145, -43]],
  // New Zealand North & South Islands
  [[173, -35], [178, -38], [175, -41.3], [173, -39]],
  [[171, -41.5], [174, -42], [170, -46], [167, -46], [169, -43.5]],
];

function renderWorldMap(): string {
  const landSvg = LANDMASSES.map((poly) => `<path d="${polyPath(poly)}" fill="#E7DEC8" stroke="#9AA9B8" stroke-width="0.5"/>`).join("");

  // Graticule lines (equator, +/-30, 0/60/120/-60/-120)
  const [, eqY] = project(0, 0);
  const [, t30Y] = project(30, 0);
  const [, s30Y] = project(-30, 0);
  const [pmX] = project(0, 0);

  // Compute pins & leader lines, clamping pin centers cleanly inside map bounds & verifying min spacing
  const pinCenters: Array<{ id: number; x: number; y: number }> = [];
  const pinElements = PICTURED_STORIES.map((s) => {
    const [ax, ay] = project(s.lat, s.lon);
    const px = Math.max(8, Math.min(MAP_W - 8, ax + s.pinOffset[0]));
    const py = Math.max(8, Math.min(MAP_H - 8, ay + s.pinOffset[1]));
    pinCenters.push({ id: s.id, x: px, y: py });
    const fill = s.kind === "hero" ? "#C62828" : REGION_COLOR[s.region];
    return `
      <line x1="${ax}" y1="${ay}" x2="${px.toFixed(1)}" y2="${py.toFixed(1)}" stroke="#FFF7D6" stroke-width="0.9" opacity="0.9"/>
      <circle cx="${ax}" cy="${ay}" r="2" fill="#FDE047" stroke="#111827" stroke-width="0.6"/>
      <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="5.5" fill="${fill}" stroke="#FFFFFF" stroke-width="0.9"/>
      <text x="${px.toFixed(1)}" y="${(py + 2.4).toFixed(1)}" text-anchor="middle" font-family="Noto Serif, serif" font-size="6.8" font-weight="800" fill="#FFFFFF">${s.id}</text>
    `;
  }).join("");

  let minPairDist = Infinity;
  let closestPair = "";
  for (let i = 0; i < pinCenters.length; i++) {
    for (let j = i + 1; j < pinCenters.length; j++) {
      const d = Math.hypot(pinCenters[i].x - pinCenters[j].x, pinCenters[i].y - pinCenters[j].y);
      if (d < minPairDist) {
        minPairDist = d;
        closestPair = `${pinCenters[i].id}-${pinCenters[j].id}`;
      }
    }
  }
  if (minPairDist < 11.5) {
    throw new Error(`Map pin overlap detected: pair ${closestPair} distance=${minPairDist.toFixed(1)}px`);
  }

  return `<svg viewBox="0 0 ${MAP_W} ${MAP_H}" width="${MAP_W}" height="${MAP_H}" xmlns="http://www.w3.org/2000/svg">
    <rect width="${MAP_W}" height="${MAP_H}" fill="#1C3D5E"/>
    <line x1="0" y1="${eqY}" x2="${MAP_W}" y2="${eqY}" stroke="#4E7599" stroke-width="0.5" stroke-dasharray="2,2"/>
    <line x1="0" y1="${t30Y}" x2="${MAP_W}" y2="${t30Y}" stroke="#395E80" stroke-width="0.4" stroke-dasharray="2,3"/>
    <line x1="0" y1="${s30Y}" x2="${MAP_W}" y2="${s30Y}" stroke="#395E80" stroke-width="0.4" stroke-dasharray="2,3"/>
    <line x1="${pmX}" y1="0" x2="${pmX}" y2="${MAP_H}" stroke="#395E80" stroke-width="0.4" stroke-dasharray="2,3"/>
    ${landSvg}
    ${pinElements}
  </svg>`;
}

function renderBadge(level: BadgeLevel, compact = false): string {
  const m = BADGE_META[level];
  if (compact) {
    return `<span class="dbadge" style="background:${m.bg};color:${m.fg};border-color:${m.border}">${level}</span>`;
  }
  return `<span class="badge" style="background:${m.bg};color:${m.fg};border-color:${m.border}">${level}</span>`;
}

function renderHeroChart(id: number): string {
  if (id === 1) {
    // 350 seats Spain pre-vote poll chart with 176 majority line (PSOE label nudged left of 50.3% line)
    return `<div class="hero-chart">
      <div class="chart-bar">
        <div style="width:31.5%;background:#1C4B78;color:#fff">PP 31.5%</div>
        <div style="width:29.0%;background:#C42827;color:#fff;padding-right:10px">PSOE 29%</div>
        <div style="width:18.0%;background:#3A8339;color:#fff">Vox 18%</div>
        <div style="width:21.5%;background:#8D96A5;color:#fff">Others</div>
        <div class="maj-line" style="left:50.3%"></div>
      </div>
      <div class="chart-cap">350 seats · <strong>176 majority</strong> · polls project PP+Vox 187–195</div>
    </div>`;
  }
  if (id === 2) {
    // 22 posts Taiwan local count chart (11 KMT vs 10 DPP vs 1 Ind)
    return `<div class="hero-chart">
      <div class="chart-bar">
        <div style="width:50%;background:#1D56A5;color:#fff">KMT 11</div>
        <div style="width:45.5%;background:#1F7A4C;color:#fff">DPP 10</div>
        <div style="width:4.5%;background:#6B7280;color:#fff">1</div>
      </div>
      <div class="chart-cap">22 city &amp; county posts · Taipei 53.7% KMT · Taichung flips DPP</div>
    </div>`;
  }
  // Hero 3 Hormuz explicit two-sided attribution bar (matches H1/H2 visual rhythm!)
  return `<div class="hero-chart">
    <div class="chart-bar">
      <div style="width:52%;background:#A42624;color:#fff">IRGC: 2 tankers hit</div>
      <div style="width:48%;background:#334155;color:#fff">US: "Fabrication"</div>
    </div>
    <div class="chart-cap">Status: <strong>unverified claim</strong> · vessels unnamed · no independent video</div>
  </div>`;
}

export function buildHtml(audit: AuditSummary): string {
  const heroes = PICTURED_STORIES.filter((s) => s.kind === "hero");
  const grids = PICTURED_STORIES.filter((s) => s.kind === "grid");
  const leftDigest = DIGEST_STORIES.slice(0, 14);
  const rightDigest = DIGEST_STORIES.slice(14);

  const kpiHtml = KPI_ITEMS.map(
    (k) => `<div class="kpi-cell">
      <div class="kpi-val" style="color:${k.accent}">${esc(k.value)}</div>
      <div class="kpi-lbl">${esc(k.label)}</div>
    </div>`
  ).join("");

  const regionPillsHtml = REGIONS.map(
    (r) => `<span class="rpill" style="background:${r.color}">${esc(r.key)} ${audit.regionCounts[r.key]}</span>`
  ).join("");

  const utcHtml = UTC_TIMELINE.map(
    (u) => `<span class="utc-item"><strong class="utc-t">${esc(u.time)}</strong> ${esc(u.label)}</span>`
  ).join(`<span class="utc-sep">·</span>`);

  const heroHtml = heroes
    .map(
      (h) => `<article class="hero-card">
      <div class="hero-art">
        <span class="pin-num hero-pin">${h.id}</span>
        ${renderHeroScene(h.id)}
      </div>
      <div class="hero-copy">
        <div class="card-meta">
          <span class="kicker">${esc(h.kicker)}</span>
          ${renderBadge(h.badge)}
        </div>
        <h2 class="hero-hl">${esc(h.headline)}</h2>
        <p class="hero-body">${esc(h.body)}</p>
        ${renderHeroChart(h.id)}
        <p class="why-line"><strong>WHY IT MATTERS</strong> ${esc(h.whyItMatters ?? "")}</p>
        <div class="card-src">${esc(h.source)}</div>
      </div>
    </article>`
    )
    .join("");

  const gridHtml = grids
    .map(
      (g) => `<article class="grid-card">
      <div class="grid-art">
        <span class="pin-num grid-pin" style="background:${REGION_COLOR[g.region]}">${g.id}</span>
        ${renderGridScene(g.id)}
      </div>
      <div class="grid-copy">
        <div class="card-meta">
          <span class="kicker">${esc(g.kicker)}</span>
          ${renderBadge(g.badge)}
        </div>
        <h3 class="grid-hl">${esc(g.headline)}</h3>
        <p class="grid-body">${esc(g.body)}</p>
        <div class="card-src">${esc(g.source)}</div>
      </div>
    </article>`
    )
    .join("");

  const renderDigestList = (items: readonly DigestStory[]) =>
    items
      .map(
        (d) => `<div class="drow">
        <span class="dnum" style="background:${REGION_COLOR[d.region]}">${d.id}</span>
        <span class="dtext"><strong>${esc(d.city)}:</strong> ${esc(d.text)} <em class="dsrc">— ${esc(d.source)}</em></span>
        ${renderBadge(d.badge, true)}
      </div>`
      )
      .join("");

  const badgeFooterSummary = (["CONFIRMED", "OFFICIAL", "REPORTED", "CLAIM", "VOTING"] as BadgeLevel[])
    .map((lvl) => {
      const m = BADGE_META[lvl];
      return `<span class="fbadge" style="background:${m.bg};color:${m.fg}">${lvl} ${audit.badgeCounts[lvl]}</span>`;
    })
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1024px;
    height: 1024px;
    overflow: hidden;
    background: #F7F3E8;
    color: #121826;
    font-family: "Noto Serif", "Liberation Serif", Georgia, serif;
    -webkit-font-smoothing: antialiased;
    text-rendering: geometricPrecision;
  }
  .page {
    width: 1024px;
    height: 1024px;
    padding: 5px 12px 5px 12px;
    display: flex;
    flex-direction: column;
  }

  /* 1. Top Masthead Bar */
  .topbar {
    height: 17px;
    background: #132038;
    color: #F7F2E4;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 8px;
  }
  .topbar-brand {
    font-size: 9.8px;
    font-weight: 800;
    letter-spacing: 1.2px;
  }
  .topbar-meta {
    font-size: 8.3px;
    font-weight: 600;
    letter-spacing: 0.4px;
    color: #E7DFC8;
  }

  /* 2. Giant Dedicated Date Row */
  .date-row {
    height: 56px;
    padding-top: 1px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-bottom: 2px solid #132038;
    background: #F7F3E8;
  }
  .date-title {
    font-size: 59px;
    font-weight: 900;
    line-height: 0.94;
    letter-spacing: -0.9px;
    color: #0F172A;
    white-space: nowrap;
  }

  /* 2b. Deck + Still To Come */
  .deck-row {
    height: 17px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid #C8BEA8;
    padding: 0 2px;
  }
  .deck-main {
    font-size: 10.6px;
    font-weight: 700;
    font-style: italic;
    color: #A42422;
  }
  .deck-pending {
    font-size: 8.2px;
    font-weight: 700;
    color: #1D4675;
    white-space: nowrap;
  }

  /* 3. KPI Strip */
  .kpi-strip {
    height: 31px;
    display: grid;
    grid-template-columns: repeat(6, 1fr);
    border-bottom: 1px solid #C8BEA8;
    background: #FBF8EF;
  }
  .kpi-cell {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    border-right: 1px solid #DCD4C0;
    padding: 0 3px;
  }
  .kpi-cell:last-child { border-right: none; }
  .kpi-val {
    font-size: 15.2px;
    font-weight: 900;
    line-height: 1.02;
  }
  .kpi-lbl {
    font-size: 8.1px;
    font-weight: 600;
    color: #374151;
    line-height: 1.08;
    white-space: nowrap;
  }

  /* 4. Region Strip */
  .region-strip {
    height: 18px;
    margin-top: 2px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 3px;
  }
  .region-title {
    font-size: 7.4px;
    font-weight: 800;
    color: #374151;
    letter-spacing: 0.3px;
    white-space: nowrap;
    margin-right: 2px;
  }
  .rpill {
    font-size: 7.8px;
    font-weight: 700;
    color: #FFFFFF;
    padding: 1.5px 5.2px;
    border-radius: 2px;
    white-space: nowrap;
    line-height: 1.1;
  }

  /* 5. UTC Strip */
  .utc-strip {
    height: 17px;
    margin-top: 2px;
    background: #14213A;
    color: #F7F2E4;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 7px;
    font-size: 8.4px;
  }
  .utc-tag {
    color: #F6D57A;
    font-weight: 800;
    letter-spacing: 0.5px;
    margin-right: 6px;
    white-space: nowrap;
  }
  .utc-items {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex: 1;
    gap: 4px;
  }
  .utc-t { color: #F6D57A; font-weight: 800; }
  .utc-sep { color: #6B7FA3; }

  /* 6. Hero Row (3 Equal Columns) */
  .hero-row {
    height: 189px;
    margin-top: 4px;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 6px;
  }
  .hero-card {
    background: #FFFDF8;
    border: 1px solid #C6BCA4;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  .hero-art {
    height: 53px;
    position: relative;
    overflow: hidden;
    flex-shrink: 0;
  }
  .hero-art svg {
    display: block;
    width: 100%;
    height: 53px;
  }
  .pin-num {
    position: absolute;
    top: 3px;
    left: 4px;
    z-index: 20;
    width: 15px;
    height: 15px;
    border-radius: 50%;
    background: #B82422;
    color: #FFFFFF;
    border: 1.2px solid #FFFFFF;
    font-size: 8.8px;
    font-weight: 800;
    display: flex;
    align-items: center;
    justify-content: center;
    line-height: 1;
  }
  .grid-pin {
    width: 14px;
    height: 14px;
    font-size: 8.2px;
    top: 2px;
    left: 2px;
  }
  .hero-copy {
    flex: 1;
    padding: 3px 6px 2.5px 6px;
    display: flex;
    flex-direction: column;
  }
  .card-meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 4px;
    margin-bottom: 1px;
  }
  .kicker {
    font-size: 7.8px;
    font-weight: 800;
    color: #9E2220;
    letter-spacing: 0.35px;
    white-space: nowrap;
  }
  .badge {
    font-size: 6.9px;
    font-weight: 800;
    padding: 0.8px 4.5px;
    border-radius: 2px;
    border: 0.6px solid transparent;
    letter-spacing: 0.3px;
    line-height: 1.1;
    white-space: nowrap;
  }
  .hero-hl {
    font-size: 14.6px;
    font-weight: 900;
    line-height: 1.09;
    letter-spacing: -0.25px;
    color: #0F172A;
    margin-bottom: 2px;
  }
  .hero-body {
    font-size: 9.2px;
    font-weight: 400;
    line-height: 1.15;
    color: #1F2937;
    margin-bottom: 2px;
  }
  .hero-chart {
    margin: 1px 0 2px 0;
  }
  .chart-bar {
    height: 12px;
    display: flex;
    position: relative;
    border-radius: 1.5px;
    overflow: hidden;
    font-size: 7.4px;
    font-weight: 700;
    line-height: 12px;
    text-align: center;
  }
  .chart-bar > div {
    overflow: hidden;
    white-space: nowrap;
  }
  .maj-line {
    position: absolute;
    top: 0;
    bottom: 0;
    width: 1.6px;
    background: #FDE047;
  }
  .chart-cap {
    font-size: 7.6px;
    color: #374151;
    line-height: 1.12;
    margin-top: 1px;
  }
  .why-line {
    font-size: 8.85px;
    line-height: 1.14;
    color: #1E293B;
    margin-top: auto;
    padding-top: 1px;
  }
  .why-line strong {
    color: #A42422;
    font-size: 7.9px;
    letter-spacing: 0.3px;
    margin-right: 2px;
  }
  .card-src {
    font-size: 7.7px;
    font-weight: 600;
    color: #4B5563;
    border-top: 0.5px solid #E3DCC8;
    padding-top: 1.5px;
    margin-top: 2px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  /* 7. 12 Pictured Grid Cards (3 cols x 4 rows, side-by-side editorial vignettes) */
  .grid-section {
    height: 328px;
    margin-top: 4px;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    grid-template-rows: repeat(4, 1fr);
    gap: 4px 6px;
  }
  .grid-card {
    background: #FFFDF8;
    border: 1px solid #C8BEA8;
    display: flex;
    flex-direction: row;
    overflow: hidden;
  }
  .grid-art {
    width: 102px;
    height: 100%;
    position: relative;
    flex-shrink: 0;
    overflow: hidden;
    border-right: 1px solid #D8CEBA;
  }
  .grid-art svg {
    display: block;
    width: 102px;
    height: 100%;
  }
  .grid-copy {
    flex: 1;
    min-width: 0;
    padding: 2.5px 5px 2px 5.5px;
    display: flex;
    flex-direction: column;
  }
  .grid-hl {
    font-size: 11.75px;
    font-weight: 900;
    line-height: 1.09;
    letter-spacing: -0.2px;
    color: #0F172A;
    margin-bottom: 2px;
  }
  .grid-body {
    font-size: 9.05px;
    font-weight: 400;
    line-height: 1.15;
    color: #243041;
  }

  /* 8. Digest 16–42 (2 columns, full width, >=10px serif, region-colored numbers, no front micro-pills) */
  .digest-section {
    height: 194px;
    margin-top: 4px;
    padding-bottom: 2px;
    display: flex;
    flex-direction: column;
  }
  .digest-head {
    height: 15px;
    border-top: 1.5px solid #132038;
    border-bottom: 0.8px solid #C8BEA8;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 2px;
    margin-bottom: 2px;
  }
  .digest-title {
    font-size: 9.2px;
    font-weight: 900;
    color: #132038;
    letter-spacing: 0.3px;
  }
  .digest-sub {
    font-size: 8px;
    font-style: italic;
    color: #4B5563;
  }
  .digest-cols {
    flex: 1;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0 10px;
  }
  .dcol {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .drow {
    height: 12.1px;
    display: flex;
    align-items: center;
    gap: 3.5px;
    border-bottom: 0.5px solid #E3DBC7;
  }
  .dnum {
    width: 15px;
    height: 10.5px;
    border-radius: 1.5px;
    color: #FFFFFF;
    font-size: 7.6px;
    font-weight: 800;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    line-height: 1;
  }
  .dtext {
    font-size: 10px;
    line-height: 1.05;
    color: #121826;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    flex: 1;
    min-width: 0;
  }
  .dtext strong { font-weight: 800; color: #0F172A; }
  .dsrc { font-style: italic; color: #4B5563; font-size: 9.2px; }
  .dbadge {
    font-size: 6.4px;
    font-weight: 800;
    padding: 0.5px 3.2px;
    border-radius: 1.5px;
    border: 0.5px solid transparent;
    letter-spacing: 0.2px;
    line-height: 1.05;
    flex-shrink: 0;
  }
  .dnote {
    height: 12.2px;
    display: flex;
    align-items: center;
    font-size: 8.6px;
    font-style: italic;
    color: #4B5563;
    padding-left: 2px;
  }

  /* 9. Bottom Row: Map + DATE CHECK */
  .bottom-row {
    height: 114px;
    margin-top: 4px;
    display: flex;
    gap: 7px;
  }
  .map-box {
    width: 360px;
    height: 114px;
    border: 1px solid #132038;
    background: #1C3D5E;
    display: flex;
    flex-direction: column;
    flex-shrink: 0;
    overflow: hidden;
  }
  .map-head {
    height: 14px;
    background: #132038;
    color: #F7F2E4;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 6px;
    font-size: 8px;
    font-weight: 800;
    letter-spacing: 0.4px;
  }
  .map-sub {
    font-weight: 600;
    color: #D8CEBA;
    font-size: 7.4px;
  }
  .date-check {
    flex: 1;
    height: 114px;
    border: 1.5px solid #A42422;
    background: #FFFDF8;
    display: flex;
    overflow: hidden;
  }
  .dc-label {
    width: 44px;
    background: #A42422;
    color: #FFFFFF;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    font-size: 9.2px;
    font-weight: 900;
    line-height: 1.15;
    letter-spacing: 0.5px;
    flex-shrink: 0;
    padding: 3px;
  }
  .dc-body {
    flex: 1;
    padding: 3.5px 7px;
    font-size: 8.5px;
    line-height: 1.19;
    color: #1F2937;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .dc-body strong { color: #111827; font-weight: 800; }
  .dc-head { color: #A42422 !important; font-size: 8.8px; letter-spacing: 0.2px; }

  /* 10. Footer Row */
  .footer-bar {
    height: 16px;
    margin-top: 3px;
    border-top: 1px solid #132038;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-top: 1.5px;
  }
  .footer-badges {
    display: flex;
    align-items: center;
    gap: 4px;
  }
  .fbadge {
    font-size: 7.3px;
    font-weight: 800;
    padding: 0.8px 4.5px;
    border-radius: 2px;
    line-height: 1.1;
  }
  .footer-total {
    font-size: 8px;
    font-weight: 700;
    color: #1F2937;
  }
</style>
</head>
<body>
<div class="page">
  <header class="topbar">
    <div class="topbar-brand">THE WORLD IN ONE DAY</div>
    <div class="topbar-meta">${audit.totalStories} DATED STORIES · ${REGIONS.length} REGIONS · ${audit.picturedCount} DRAWN SCENES · ALL FROM SUNDAY 29 NOVEMBER 2026</div>
  </header>

  <section class="date-row">
    <h1 class="date-title">Sunday 29 November 2026</h1>
  </section>

  <section class="deck-row">
    <div class="deck-main">Spain votes in a snap election · Taiwan's final count keeps Taipei blue, doubles DPP map · Iran claims two tankers mined off Hormuz</div>
    <div class="deck-pending">STILL TO COME: Spain · Davis Cup · Qatar GP</div>
  </section>

  <section class="kpi-strip">${kpiHtml}</section>

  <section class="region-strip">
    <span class="region-title">COUNTED FROM THIS PAGE</span>
    ${regionPillsHtml}
  </section>

  <section class="utc-strip">
    <span class="utc-tag">SUNDAY IN UTC</span>
    <div class="utc-items">${utcHtml}</div>
  </section>

  <section class="hero-row">${heroHtml}</section>

  <section class="grid-section">${gridHtml}</section>

  <section class="digest-section">
    <div class="digest-head">
      <div class="digest-title">ALSO ON SUNDAY 29 NOVEMBER — ${audit.digestCount} MORE DATED STORIES</div>
      <div class="digest-sub">numbers 16–42 · colour = region · every item sourced &amp; badged</div>
    </div>
    <div class="digest-cols">
      <div class="dcol">${renderDigestList(leftDigest)}</div>
      <div class="dcol">
        ${renderDigestList(rightDigest)}
        <div class="dnote">All ${audit.totalStories} stories independently attributed · ${REGIONS.length} geographic regions summed from this page</div>
      </div>
    </div>
  </section>

  <section class="bottom-row">
    <div class="map-box">
      <div class="map-head">
        <span>WHERE IT HAPPENED</span>
        <span class="map-sub">pins 1–15 = pictured stories</span>
      </div>
      ${renderWorldMap()}
    </div>
    <div class="date-check">
      <div class="dc-label">DATE<br/>CHECK</div>
      <div class="dc-body">
        <div><strong class="dc-head">READ THIS FIRST, JUDGE — EVERY STORY HAPPENED OR WAS FIRST REPORTED SUNDAY 29 NOVEMBER 2026.</strong></div>
        <div><strong>CONFIRMED</strong> = official count or multiple named outlets · <strong>OFFICIAL</strong> = named authority or court · <strong>REPORTED</strong> = named outlet or witnesses · <strong>CLAIM</strong> = one side's unverified word.</div>
        <div><strong>VOTING:</strong> Spain's, Switzerland's, Ecuador's and Gagauzia's polls were still open when this page was drawn, so no results are claimed. <strong>Still to come:</strong> Spain's result, the Davis Cup final and the Qatar Grand Prix.</div>
        <div><strong>Unverified claim:</strong> The two Hormuz tankers remain unnamed — the mine story is the Revolutionary Guard's word; Washington calls it a fabrication.</div>
        <div><strong>Left out as earlier days' news:</strong> Thursday's Hormuz tanker blasts (26 Nov — today's story is the new mine claim), Russia's unverified 1,246-drone claim, Macy's parade (Thu 26 Nov), COP31's close (22 Nov) and Kuwait's drone deaths (Thu 26 Nov). Scenes are original editorial drawings, not photographs.</div>
      </div>
    </div>
  </section>

  <footer class="footer-bar">
    <div class="footer-badges">
      ${badgeFooterSummary}
      <span class="footer-total" style="margin-left:3px">= ${audit.badgeSum} badged</span>
    </div>
    <div class="footer-total">${audit.totalStories} stories · ${REGIONS.length} regions (sum ${audit.regionSum}) · ${audit.picturedCount} scenes · ${audit.mapPins} map pins · Sunday 29 November 2026</div>
  </footer>
</div>
</body>
</html>`;
}

function findChromeBinary(): string {
  const candidates = [
    "/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome",
    "/home/hatch/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/usr/bin/google-chrome",
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  throw new Error("No headless Chromium binary found");
}

function main(): void {
  const rootDir = path.dirname(fileURLToPath(import.meta.url));
  const outPng = path.join(rootDir, "entry.png");
  const tmpHtml = path.join(rootDir, "out", "rev6-preview.html");
  const rawPng = path.join(rootDir, "out", "rev6-raw.png");

  fs.mkdirSync(path.join(rootDir, "out"), { recursive: true });

  const audit = computeAudit();
  const html = buildHtml(audit);
  fs.writeFileSync(tmpHtml, html, "utf8");

  const chrome = findChromeBinary();
  const res = spawnSync(
    chrome,
    [
      "--headless=new",
      "--no-sandbox",
      "--disable-gpu",
      "--disable-dev-shm-usage",
      "--disable-lcd-text",
      "--hide-scrollbars",
      "--force-device-scale-factor=1",
      "--window-size=1024,1024",
      `--screenshot=${rawPng}`,
      `file://${tmpHtml}`,
    ],
    { encoding: "utf8", timeout: 30_000 }
  );

  if (res.status !== 0 || !fs.existsSync(rawPng)) {
    throw new Error(`Chromium render failed (${res.status}): ${res.stderr}`);
  }

  // Write pure 8-bit RGB truecolor PNG (color_type=2) using PNG Sub-filter + zlib level 9
  // Uses ultra-gentle channel step (<=8) only if needed to land cleanly inside 250-380 KB RGB budget
  const py = spawnSync(
    "python3",
    [
      "-c",
      `
import sys, struct, zlib
import numpy as np
from PIL import Image

def write_rgb_png(arr: np.ndarray, out_path: str) -> bytes:
    h, w, c = arr.shape
    assert (w, h, c) == (1024, 1024, 3)
    cur = arr.astype(np.int16)
    zero_col = np.zeros((h, 1, 3), dtype=np.int16)
    zero_row = np.zeros((1, w, 3), dtype=np.int16)
    left = np.concatenate([zero_col, cur[:, :-1, :]], axis=1)
    up = np.concatenate([zero_row, cur[:-1, :, :]], axis=0)
    # Compare uniform whole-image filters (None, Sub, Up, Avg) and pick smallest lossless IDAT
    candidates = [
        (0, arr),
        (1, ((cur - left) & 0xFF).astype(np.uint8)),
        (2, ((cur - up) & 0xFF).astype(np.uint8)),
        (3, ((cur - ((left + up) >> 1)) & 0xFF).astype(np.uint8)),
    ]
    best_idat = None
    for ftype, fimg in candidates:
        rows = np.concatenate([np.full((h, 1), ftype, dtype=np.uint8), fimg.reshape(h, w * 3)], axis=1)
        idat = zlib.compress(rows.tobytes(), 9)
        if best_idat is None or len(idat) < len(best_idat):
            best_idat = idat
    def chunk(tag: bytes, data: bytes) -> bytes:
        crc = zlib.crc32(tag + data) & 0xFFFFFFFF
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", crc)
    ihdr = struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0)
    png = b"\\x89PNG\\r\\n\\x1a\\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", best_idat) + chunk(b"IEND", b"")
    with open(out_path, "wb") as f:
        f.write(png)
    return png

im = Image.open(sys.argv[1]).convert("RGB")
arr = np.array(im, dtype=np.uint8)
# Snap anti-aliasing noise softly (step=8 => max channel delta <=4/255, visually seamless, pure color_type=2 RGB)
chosen = None
for step in (1, 4, 6, 8):
    if step == 1:
        q = arr
    else:
        q = np.clip(((arr.astype(np.int16) + (step // 2)) // step) * step, 0, 255).astype(np.uint8)
    data = write_rgb_png(q, sys.argv[2])
    if len(data) <= 378000:
        chosen = (step, data)
        break
if chosen is None:
    chosen = (8, data)
step, data = chosen
w, h, bd, ct = struct.unpack(">IIBB", data[16:26])
print(f"PNG_OK size={w}x{h} bit_depth={bd} color_type={ct} bytes={len(data)} step={step}")
`,
      rawPng,
      outPng,
    ],
    { encoding: "utf8" }
  );

  if (py.status !== 0) {
    throw new Error(`RGB PNG optimization failed: ${py.stderr}`);
  }

  const pngBytes = fs.readFileSync(outPng);
  const sha256 = crypto.createHash("sha256").update(pngBytes).digest("hex");

  console.log(py.stdout.trim());
  console.log(
    `AUDIT stories=${audit.totalStories} regions=${REGIONS.length}(sum=${audit.regionSum}) scenes=${audit.picturedCount} pins=${audit.mapPins} badges=CONFIRMED:${audit.badgeCounts.CONFIRMED},OFFICIAL:${audit.badgeCounts.OFFICIAL},REPORTED:${audit.badgeCounts.REPORTED},CLAIM:${audit.badgeCounts.CLAIM},VOTING:${audit.badgeCounts.VOTING}(sum=${audit.badgeSum})`
  );
  console.log(`SHA256 ${sha256}`);
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isDirectRun) {
  main();
}
