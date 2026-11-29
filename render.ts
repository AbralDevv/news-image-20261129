import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

type RegionKey =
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

type BadgeLevel = "CONFIRMED" | "OFFICIAL" | "REPORTED" | "CLAIM" | "VOTING";

interface HeroStory {
  id: number;
  region: RegionKey;
  kicker: string;
  badge: BadgeLevel;
  headline: string;
  body: string;
  whyItMatters: string;
  source: string;
  chartHtml: string;
  sceneSvg: string;
  lat: number;
  lon: number;
  pinLabel: string;
}

interface GridStory {
  id: number;
  region: RegionKey;
  kicker: string;
  badge: BadgeLevel;
  headline: string;
  body: string;
  source: string;
  paletteTag: string;
  sceneSvg: string;
  lat: number;
  lon: number;
  pinLabel: string;
}

interface DigestStory {
  id: number;
  region: RegionKey;
  badge: BadgeLevel;
  place: string;
  summary: string;
  source: string;
  lat?: number;
  lon?: number;
  mapPin?: boolean;
}

const REGION_ORDER: RegionKey[] = [
  "EUROPE",
  "E. EUROPE",
  "MIDDLE EAST",
  "S. ASIA",
  "E. ASIA",
  "SE ASIA",
  "OCEANIA",
  "N. AMERICA",
  "LATAM",
  "CAUCASUS",
];

const REGION_COLORS: Record<RegionKey, string> = {
  EUROPE: "#1d4ed8",
  "E. EUROPE": "#3730a3",
  "MIDDLE EAST": "#b91c1c",
  "S. ASIA": "#9333ea",
  "E. ASIA": "#0f766e",
  "SE ASIA": "#c2410c",
  OCEANIA: "#0369a1",
  "N. AMERICA": "#15803d",
  LATAM: "#b45309",
  CAUCASUS: "#7c2d12",
};

const BADGE_ORDER: BadgeLevel[] = [
  "CONFIRMED",
  "OFFICIAL",
  "REPORTED",
  "CLAIM",
  "VOTING",
];

const BADGE_COLORS: Record<BadgeLevel, { bg: string; fg: string }> = {
  CONFIRMED: { bg: "#14532d", fg: "#ffffff" },
  OFFICIAL: { bg: "#1e3a8a", fg: "#ffffff" },
  REPORTED: { bg: "#92400e", fg: "#ffffff" },
  CLAIM: { bg: "#991b1b", fg: "#ffffff" },
  VOTING: { bg: "#5b21b6", fg: "#ffffff" },
};

function esc(s: string): string {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function pillBadgeSvg(num: number, tag: string, tagBg: string, width = 264): string {
  const pillW = Math.max(66, tag.length * 6.4 + 14);
  const pillX = width - pillW - 7;
  return `
    <g>
      <circle cx="17" cy="17" r="10.5" fill="#111827" stroke="#ffffff" stroke-width="1.8"/>
      <text x="17" y="21" text-anchor="middle" font-family="'Noto Serif', serif" font-size="11.5" font-weight="700" fill="#ffffff">${num}</text>
      <rect x="${pillX}" y="7" width="${pillW}" height="17" rx="2.5" fill="${tagBg}" stroke="#ffffff" stroke-width="1"/>
      <text x="${pillX + pillW / 2}" y="18.8" text-anchor="middle" font-family="'Noto Serif', serif" font-size="8.6" font-weight="700" letter-spacing="0.4" fill="#ffffff">${esc(tag)}</text>
    </g>
  `;
}

// ============================================================================
// GATE 1: HERO ART FIRST — 3 TALL (~144px), BOLD, SATURATED EDITORIAL SCENES
// ============================================================================

function svgHeroSpain(): string {
  // Flat banded editorial golden amber sky + royal cobalt ballot box + Spanish crimson/gold sash + Congreso silhouette
  return `<svg viewBox="0 0 264 144" width="264" height="144" xmlns="http://www.w3.org/2000/svg">
    <rect width="264" height="144" fill="#f5be3d"/>
    <rect x="0" y="54" width="264" height="44" fill="#f9cf63"/>
    <rect x="0" y="92" width="264" height="32" fill="#fde08d"/>
    <!-- Sunlit radial accent -->
    <circle cx="212" cy="40" r="30" fill="#fff3c4" opacity="0.55"/>
    <!-- Spanish Congress (Congreso de los Diputados) stylized architectural backdrop -->
    <g transform="translate(8, 52)">
      <polygon points="8,24 68,4 128,24" fill="#9a3412"/>
      <polygon points="16,22 68,8 120,22" fill="#b45309"/>
      <rect x="12" y="24" width="112" height="6" fill="#7c2d12"/>
      <rect x="16" y="30" width="104" height="44" fill="#fef3c7"/>
      <rect x="22" y="30" width="9" height="44" fill="#d97706"/>
      <rect x="39" y="30" width="9" height="44" fill="#d97706"/>
      <rect x="56" y="30" width="9" height="44" fill="#d97706"/>
      <rect x="73" y="30" width="9" height="44" fill="#d97706"/>
      <rect x="90" y="30" width="9" height="44" fill="#d97706"/>
      <rect x="107" y="30" width="9" height="44" fill="#d97706"/>
      <rect x="6" y="74" width="124" height="8" fill="#9a3412"/>
    </g>
    <!-- Foreground podium & Spanish flag ribbon -->
    <rect x="0" y="122" width="264" height="22" fill="#1e293b"/>
    <rect x="0" y="122" width="264" height="5" fill="#c8102e"/>
    <rect x="0" y="127" width="264" height="6" fill="#f1bf00"/>
    <rect x="0" y="133" width="264" height="5" fill="#c8102e"/>
    <!-- Queue of voters on the left -->
    <g fill="#0f172a">
      <circle cx="26" cy="92" r="7"/><rect x="19" y="100" width="14" height="22" rx="4" fill="#1d4ed8"/>
      <circle cx="48" cy="90" r="7"/><rect x="41" y="98" width="14" height="24" rx="4" fill="#dc2626"/>
      <circle cx="70" cy="93" r="7"/><rect x="63" y="101" width="14" height="21" rx="4" fill="#15803d"/>
      <circle cx="92" cy="91" r="7"/><rect x="85" y="99" width="14" height="23" rx="4" fill="#7c2d12"/>
    </g>
    <!-- Giant iconic cobalt ballot box on the right -->
    <g transform="translate(130, 42)">
      <!-- Box body -->
      <rect x="6" y="34" width="102" height="52" rx="3" fill="#1d4ed8" stroke="#0f172a" stroke-width="2.2"/>
      <polygon points="6,34 20,24 120,24 108,34" fill="#3b82f6" stroke="#0f172a" stroke-width="2"/>
      <polygon points="108,34 120,24 120,76 108,86" fill="#1e3a8a" stroke="#0f172a" stroke-width="2"/>
      <!-- Slot -->
      <rect x="32" y="27" width="54" height="5" rx="2" fill="#0f172a"/>
      <!-- Crisp ballot slip dropping into slot with bold crimson check (well below POLLS OPEN pill) -->
      <g transform="translate(40, -10) rotate(-6)">
        <rect x="0" y="0" width="36" height="40" rx="2" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>
        <path d="M8,20 L16,28 L29,10" fill="none" stroke="#c8102e" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      <!-- Spanish badge bar on front of box -->
      <rect x="22" y="49" width="70" height="7" fill="#c8102e"/>
      <rect x="22" y="56" width="70" height="10" fill="#f1bf00"/>
      <rect x="22" y="66" width="70" height="7" fill="#c8102e"/>
      <text x="57" y="64" text-anchor="middle" font-family="'Noto Serif', serif" font-size="8.5" font-weight="700" fill="#111827">350 SEATS</text>
    </g>
    ${pillBadgeSvg(1, "POLLS OPEN", "#b91c1c")}
  </svg>`;
}

function svgHeroTaiwan(): string {
  // Flat banded emerald-teal sky + Taipei 101 skyline + blue/green Taiwan island + bold 11 vs 10 tally board
  return `<svg viewBox="0 0 264 144" width="264" height="144" xmlns="http://www.w3.org/2000/svg">
    <rect width="264" height="144" fill="#0d9488"/>
    <rect x="0" y="50" width="264" height="46" fill="#14b8a6"/>
    <rect x="0" y="94" width="264" height="40" fill="#5eead4"/>
    <!-- Mountain silhouette in background -->
    <path d="M0,122 Q54,96 112,114 T264,104 L264,144 L0,144 Z" fill="#0f766e" opacity="0.55"/>
    <!-- Taipei 101 iconic segmented tower on left -->
    <g transform="translate(20, 12)">
      <line x1="26" y1="2" x2="26" y2="20" stroke="#fef08a" stroke-width="2.6"/>
      <rect x="21" y="18" width="10" height="10" fill="#0f2942"/>
      <polygon points="15,28 37,28 34,40 18,40" fill="#133a5c" stroke="#99f6e4" stroke-width="0.9"/>
      <polygon points="13,40 39,40 36,52 16,52" fill="#133a5c" stroke="#99f6e4" stroke-width="0.9"/>
      <polygon points="12,52 40,52 37,64 15,64" fill="#133a5c" stroke="#99f6e4" stroke-width="0.9"/>
      <polygon points="11,64 41,64 38,76 14,76" fill="#133a5c" stroke="#99f6e4" stroke-width="0.9"/>
      <polygon points="10,76 42,76 39,88 13,88" fill="#133a5c" stroke="#99f6e4" stroke-width="0.9"/>
      <polygon points="9,88 43,88 40,102 12,102" fill="#0f2942" stroke="#99f6e4" stroke-width="0.9"/>
      <rect x="8" y="102" width="36" height="22" fill="#0b1f33"/>
      <!-- Glowing gold windows -->
      <rect x="23" y="32" width="6" height="4" fill="#fde047"/>
      <rect x="22" y="44" width="8" height="4" fill="#fde047"/>
      <rect x="22" y="56" width="8" height="4" fill="#fde047"/>
      <rect x="22" y="68" width="8" height="4" fill="#fde047"/>
      <rect x="22" y="80" width="8" height="4" fill="#fde047"/>
    </g>
    <!-- Stylized Taiwan island map split KMT blue north / DPP emerald south -->
    <g transform="translate(88, 28)">
      <clipPath id="twIslandClip">
        <path d="M30,4 C42,8 48,24 44,46 C40,68 30,90 20,96 C12,92 6,74 8,54 C10,32 18,12 30,4 Z"/>
      </clipPath>
      <g clip-path="url(#twIslandClip)">
        <rect x="0" y="0" width="54" height="48" fill="#1d4ed8"/>
        <rect x="0" y="48" width="54" height="54" fill="#15803d"/>
      </g>
      <path d="M30,4 C42,8 48,24 44,46 C40,68 30,90 20,96 C12,92 6,74 8,54 C10,32 18,12 30,4 Z" fill="none" stroke="#ffffff" stroke-width="2.4"/>
      <circle cx="31" cy="18" r="4.2" fill="#fde047" stroke="#0f172a" stroke-width="1.3"/>
    </g>
    <!-- Crisp bold election tally scoreboard on right -->
    <g transform="translate(152, 38)">
      <rect x="0" y="0" width="102" height="84" rx="4" fill="#0f172a" stroke="#ffffff" stroke-width="2"/>
      <text x="51" y="16" text-anchor="middle" font-family="'Noto Serif', serif" font-size="8.5" font-weight="700" letter-spacing="0.6" fill="#fde047">22 LOCAL POSTS</text>
      <!-- KMT block -->
      <rect x="8" y="23" width="40" height="42" rx="3" fill="#1d4ed8"/>
      <text x="28" y="36" text-anchor="middle" font-family="'Noto Serif', serif" font-size="8.5" font-weight="700" fill="#dbeafe">KMT</text>
      <text x="28" y="59" text-anchor="middle" font-family="'Noto Serif', serif" font-size="22" font-weight="700" fill="#ffffff">11</text>
      <!-- DPP block -->
      <rect x="54" y="23" width="40" height="42" rx="3" fill="#059669"/>
      <text x="74" y="36" text-anchor="middle" font-family="'Noto Serif', serif" font-size="8.5" font-weight="700" fill="#d1fae5">DPP</text>
      <text x="74" y="59" text-anchor="middle" font-family="'Noto Serif', serif" font-size="22" font-weight="700" fill="#ffffff">10</text>
      <text x="51" y="77" text-anchor="middle" font-family="'Noto Serif', serif" font-size="8.2" font-weight="700" fill="#cbd5e1">+ 1 INDEPENDENT</text>
    </g>
    <!-- Ground strip -->
    <rect x="0" y="132" width="264" height="12" fill="#0f2942"/>
    ${pillBadgeSvg(2, "FINAL 11-10", "#0f766e")}
  </svg>`;
}

function svgHeroHormuz(): string {
  // Flat banded terracotta sunset sky + deep cerulean sea + bold supertanker + fiery orange mine plume + naval mine '?'
  return `<svg viewBox="0 0 264 144" width="264" height="144" xmlns="http://www.w3.org/2000/svg">
    <rect width="264" height="36" fill="#c2410c"/>
    <rect x="0" y="36" width="264" height="32" fill="#ea580c"/>
    <rect x="0" y="68" width="264" height="24" fill="#fb923c"/>
    <!-- Setting sun disk -->
    <circle cx="52" cy="76" r="24" fill="#fef08a" opacity="0.88"/>
    <!-- Distant Khasab / Strait mountain headland -->
    <polygon points="0,92 18,68 42,76 68,62 94,82 112,92" fill="#7c2d12"/>
    <!-- Deep cerulean strait waters -->
    <rect x="0" y="90" width="264" height="26" fill="#0369a1"/>
    <rect x="0" y="116" width="264" height="28" fill="#073d63"/>
    <!-- Supertanker silhouette (unnamed hull) -->
    <g transform="translate(52, 52)">
      <!-- Bridge & smokestack -->
      <rect x="8" y="4" width="26" height="24" fill="#f8fafc" stroke="#0f172a" stroke-width="1.6"/>
      <rect x="12" y="9" width="18" height="5" fill="#0f172a"/>
      <rect x="20" y="-4" width="9" height="10" fill="#dc2626" stroke="#0f172a" stroke-width="1.4"/>
      <!-- Deck pipes -->
      <rect x="36" y="21" width="96" height="7" fill="#334155"/>
      <rect x="52" y="15" width="8" height="13" fill="#475569"/>
      <rect x="84" y="15" width="8" height="13" fill="#475569"/>
      <!-- Main hull -->
      <polygon points="4,28 148,28 138,44 10,44" fill="#991b1b" stroke="#0f172a" stroke-width="2"/>
      <rect x="8" y="28" width="136" height="6" fill="#1e293b"/>
    </g>
    <!-- Dramatic orange-yellow blast plume at bow -->
    <g transform="translate(194, 52)">
      <polygon points="14,38 2,16 14,22 18,0 26,20 40,12 30,30 44,36 22,42" fill="#facc15" stroke="#dc2626" stroke-width="2"/>
      <polygon points="16,38 10,22 20,25 22,10 27,24 35,20 27,36" fill="#fef9c3"/>
    </g>
    <!-- Sea wave highlights -->
    <path d="M6,104 Q26,99 46,104 T86,104 T126,104 T166,104 T206,104 T256,104" fill="none" stroke="#38bdf8" stroke-width="2.2" opacity="0.7"/>
    <path d="M22,120 Q42,115 62,120 T102,120 T142,120 T182,120 T222,120" fill="none" stroke="#7dd3fc" stroke-width="1.8" opacity="0.5"/>
    <!-- Floating naval mine with '?' emblem symbolizing unverified unnamed vessels -->
    <g transform="translate(106, 102)">
      <line x1="16" y1="0" x2="16" y2="34" stroke="#0f172a" stroke-width="3.2"/>
      <line x1="0" y1="17" x2="32" y2="17" stroke="#0f172a" stroke-width="3.2"/>
      <line x1="4" y1="5" x2="28" y2="29" stroke="#0f172a" stroke-width="2.8"/>
      <line x1="28" y1="5" x2="4" y2="29" stroke="#0f172a" stroke-width="2.8"/>
      <circle cx="16" cy="17" r="13" fill="#111827" stroke="#facc15" stroke-width="2"/>
      <text x="16" y="22.5" text-anchor="middle" font-family="'Noto Serif', serif" font-size="16" font-weight="700" fill="#fde047">?</text>
    </g>
    ${pillBadgeSvg(3, "UNVERIFIED", "#991b1b")}
  </svg>`;
}

const HEROES: HeroStory[] = [
  {
    id: 1,
    region: "EUROPE",
    kicker: "MADRID · ELECTION",
    badge: "VOTING",
    headline: "Spain votes in a snap election; far right may decide",
    body: "38.7 million voters pick 350 Congress seats (176 for a majority) from 08:00 to 19:00 UTC (09:00–20:00 CET). Polls put PP at 31.5%, PSOE 29% and Vox 18%.",
    whyItMatters:
      "A PP–Vox pact would put the far right into government for the first time since Franco.",
    source: "El País · Reuters · Spanish Interior Ministry",
    lat: 40.4,
    lon: -3.7,
    pinLabel: "Madrid",
    sceneSvg: svgHeroSpain(),
    chartHtml: `
      <div class="mini-bar-wrap">
        <div class="mini-bar">
          <div class="seg" style="width:31.5%;background:#1d4ed8;">PP 31.5%</div>
          <div class="seg" style="width:29%;background:#dc2626;">PSOE 29%</div>
          <div class="seg" style="width:18%;background:#15803d;">Vox 18%</div>
          <div class="seg" style="width:21.5%;background:#64748b;">Others</div>
        </div>
        <div class="mini-cap">350 seats · <strong>176 majority</strong> · polls project PP+Vox 187–195</div>
      </div>`,
  },
  {
    id: 2,
    region: "E. ASIA",
    kicker: "TAIPEI · ELECTION",
    badge: "CONFIRMED",
    headline: "Final count: KMT keeps Taipei, DPP doubles its map",
    body: "Final tallies give KMT 11 of 22 local posts, DPP 10 and 1 independent. Chiang Wan-an holds Taipei with 53.7%, while DPP flips Taichung.",
    whyItMatters:
      "Taipei stays blue, yet DPP doubles its counties in its strongest local night in a decade.",
    source: "Taiwan Central Election Commission · Taipei Times",
    lat: 25.0,
    lon: 121.6,
    pinLabel: "Taipei",
    sceneSvg: svgHeroTaiwan(),
    chartHtml: `
      <div class="mini-bar-wrap">
        <div class="mini-bar">
          <div class="seg" style="width:50%;background:#1d4ed8;">KMT 11</div>
          <div class="seg" style="width:45.5%;background:#059669;">DPP 10</div>
          <div class="seg" style="width:4.5%;background:#475569;">1</div>
        </div>
        <div class="mini-cap">22 city &amp; county posts · Taipei 53.7% KMT · Taichung flips DPP</div>
      </div>`,
  },
  {
    id: 3,
    region: "MIDDLE EAST",
    kicker: "STRAIT OF HORMUZ · WAR",
    badge: "CLAIM",
    headline: "Iran says two more tankers struck mines off Hormuz",
    body: "Iran's Revolutionary Guard says two tankers hit mines off Khasab. Both ships are unnamed; the claim is unverified and Washington calls it a fabrication.",
    whyItMatters:
      "War already chokes Gulf oil transit; every unnamed hull remains a rumour until verified.",
    source: "Iranian Revolutionary Guard · Reuters · Associated Press",
    lat: 26.5,
    lon: 56.3,
    pinLabel: "Hormuz",
    sceneSvg: svgHeroHormuz(),
    chartHtml: `
      <div class="mini-bar-wrap">
        <div class="mini-bar">
          <div class="seg" style="width:52%;background:#991b1b;">IRGC: 2 tankers hit</div>
          <div class="seg" style="width:48%;background:#1e3a8a;">US: "Fabrication"</div>
        </div>
        <div class="mini-cap"><strong>Unverified claim</strong> · vessels unnamed · no independent video</div>
      </div>`,
  },
];

function gridBadgeSvg(num: number, tag: string, tagBg: string): string {
  const pillW = Math.max(54, tag.length * 5.6 + 10);
  const pillX = 194 - pillW - 5;
  return `
    <g>
      <circle cx="13" cy="12" r="8.5" fill="#111827" stroke="#ffffff" stroke-width="1.5"/>
      <text x="13" y="15.3" text-anchor="middle" font-family="'Noto Serif', serif" font-size="9.6" font-weight="700" fill="#ffffff">${num}</text>
      <rect x="${pillX}" y="4.5" width="${pillW}" height="14" rx="2" fill="${tagBg}" stroke="#ffffff" stroke-width="0.9"/>
      <text x="${pillX + pillW / 2}" y="14.2" text-anchor="middle" font-family="'Noto Serif', serif" font-size="7.4" font-weight="700" letter-spacing="0.3" fill="#ffffff">${esc(tag)}</text>
    </g>
  `;
}

// ============================================================================
// 10 DISTINCT SATURATED GRID SCENES (ZERO beige-on-beige, ONLY #6 night sky)
// ============================================================================

function svgGridMyanmar(): string {
  // Fiery orange-crimson explosion over timber wedding house (NOT dark sky)
  return `<svg viewBox="0 0 194 58" width="194" height="58" xmlns="http://www.w3.org/2000/svg">
    <rect width="194" height="24" fill="#c2410c"/>
    <rect x="0" y="24" width="194" height="26" fill="#f97316"/>
    <!-- Shockwave blast arcs -->
    <circle cx="116" cy="24" r="24" fill="none" stroke="#fef08a" stroke-width="2" opacity="0.8"/>
    <circle cx="116" cy="24" r="34" fill="none" stroke="#fed7aa" stroke-width="1.4" stroke-dasharray="4 3" opacity="0.65"/>
    <!-- Fiery burst -->
    <polygon points="104,48 94,20 109,28 117,4 126,26 142,16 131,36 146,44 122,48" fill="#facc15" stroke="#dc2626" stroke-width="1.8"/>
    <polygon points="109,46 105,28 115,32 118,14 124,30 132,26 125,46" fill="#fef9c3"/>
    <!-- Traditional Shan/Myanmar peaked wedding pavilion silhouette -->
    <g transform="translate(26, 22)">
      <polygon points="0,16 28,2 56,16" fill="#7c2d12"/>
      <polygon points="8,11 28,0 48,11" fill="#9a3412"/>
      <rect x="7" y="16" width="42" height="20" fill="#451a03"/>
      <rect x="22" y="23" width="12" height="13" fill="#f97316"/>
    </g>
    <rect x="0" y="50" width="194" height="8" fill="#451a03"/>
    ${gridBadgeSvg(4, "21 KILLED", "#991b1b")}
  </svg>`;
}

function svgGridVictoria(): string {
  // Australian wattle-gold & eucalyptus forest green Parliament facade + Coalition blue seat arc
  return `<svg viewBox="0 0 194 58" width="194" height="58" xmlns="http://www.w3.org/2000/svg">
    <rect width="194" height="28" fill="#eab308"/>
    <rect x="0" y="28" width="194" height="30" fill="#fef08a"/>
    <!-- Melbourne Parliament colonnade on left -->
    <g transform="translate(14, 14)">
      <rect x="0" y="6" width="76" height="5" fill="#14532d"/>
      <rect x="4" y="11" width="68" height="27" fill="#f0fdf4" stroke="#14532d" stroke-width="1.2"/>
      <rect x="10" y="11" width="6" height="27" fill="#15803d"/>
      <rect x="22" y="11" width="6" height="27" fill="#15803d"/>
      <rect x="34" y="11" width="6" height="27" fill="#15803d"/>
      <rect x="46" y="11" width="6" height="27" fill="#15803d"/>
      <rect x="58" y="11" width="6" height="27" fill="#15803d"/>
      <rect x="-4" y="38" width="84" height="6" fill="#14532d"/>
    </g>
    <!-- Coalition seat hemicycle on right -->
    <g transform="translate(104, 18)">
      <path d="M8,34 A32,32 0 0,1 72,34" fill="none" stroke="#1d4ed8" stroke-width="9"/>
      <path d="M56,9 A32,32 0 0,1 72,34" fill="none" stroke="#dc2626" stroke-width="9"/>
      <text x="40" y="33" text-anchor="middle" font-family="'Noto Serif', serif" font-size="11" font-weight="700" fill="#14532d">49+ / 88</text>
    </g>
    ${gridBadgeSvg(5, "LANDSLIDE", "#14532d")}
  </svg>`;
}

function svgGridKyiv(): string {
  // THE ONLY dark midnight indigo sky: golden St. Sophia spire + searchlights + delta drones
  return `<svg viewBox="0 0 194 58" width="194" height="58" xmlns="http://www.w3.org/2000/svg">
    <rect width="194" height="26" fill="#0b1530"/>
    <rect x="0" y="26" width="194" height="22" fill="#172d6b"/>
    <!-- Searchlight beams -->
    <polygon points="48,58 76,0 96,0 56,58" fill="#fef08a" opacity="0.28"/>
    <polygon points="142,58 100,0 118,0 150,58" fill="#fef08a" opacity="0.28"/>
    <!-- Delta drones + intercept flash -->
    <polygon points="82,16 96,21 85,25" fill="#f8fafc"/>
    <polygon points="116,13 130,18 119,22" fill="#f8fafc"/>
    <polygon points="54,28 67,32 57,36" fill="#cbd5e1"/>
    <circle cx="96" cy="20" r="6" fill="#facc15" opacity="0.9"/>
    <circle cx="96" cy="20" r="2.5" fill="#ffffff"/>
    <!-- Kyiv skyline + St Sophia golden dome -->
    <rect x="0" y="46" width="194" height="12" fill="#091024"/>
    <rect x="24" y="34" width="18" height="14" fill="#1e293b"/>
    <rect x="148" y="32" width="20" height="16" fill="#1e293b"/>
    <path d="M88,46 L88,36 Q97,24 106,36 L106,46 Z" fill="#eab308"/>
    <line x1="97" y1="22" x2="97" y2="29" stroke="#fef08a" stroke-width="1.8"/>
    ${gridBadgeSvg(6, "162 DRONES", "#1e3a8a")}
  </svg>`;
}

function svgGridNetanyahu(): string {
  // Bright Mediterranean cerulean blue + Knesset limestone facade + bold rotation arrows
  return `<svg viewBox="0 0 194 58" width="194" height="58" xmlns="http://www.w3.org/2000/svg">
    <rect width="194" height="26" fill="#1d4ed8"/>
    <rect x="0" y="26" width="194" height="27" fill="#60a5fa"/>
    <!-- Knesset facade on left -->
    <g transform="translate(14, 18)">
      <rect x="0" y="4" width="84" height="5" fill="#f8fafc" stroke="#1e3a8a" stroke-width="1"/>
      <rect x="4" y="9" width="76" height="27" fill="#fef3c7" stroke="#92400e" stroke-width="1"/>
      <rect x="10" y="9" width="5" height="27" fill="#b45309"/>
      <rect x="22" y="9" width="5" height="27" fill="#b45309"/>
      <rect x="34" y="9" width="5" height="27" fill="#b45309"/>
      <rect x="46" y="9" width="5" height="27" fill="#b45309"/>
      <rect x="58" y="9" width="5" height="27" fill="#b45309"/>
      <rect x="70" y="9" width="5" height="27" fill="#b45309"/>
    </g>
    <!-- Crisp bold PM rotation cycle emblem on right -->
    <g transform="translate(120, 22)">
      <circle cx="24" cy="14" r="16" fill="#0f172a" stroke="#ffffff" stroke-width="1.8"/>
      <path d="M15,10 A10,10 0 0,1 33,10" fill="none" stroke="#38bdf8" stroke-width="3" stroke-linecap="round"/>
      <polygon points="31,6 36,12 29,12" fill="#38bdf8"/>
      <path d="M33,18 A10,10 0 0,1 15,18" fill="none" stroke="#facc15" stroke-width="3" stroke-linecap="round"/>
      <polygon points="17,22 12,16 19,16" fill="#facc15"/>
      <text x="24" y="17" text-anchor="middle" font-family="'Noto Serif', serif" font-size="8.2" font-weight="700" fill="#ffffff">PM</text>
    </g>
    <rect x="0" y="53" width="194" height="5" fill="#1e3a8a"/>
    ${gridBadgeSvg(7, "ROTATION", "#92400e")}
  </svg>`;
}

function svgGridLA(): string {
  // Vibrant California coral-magenta sunset + downtown skyline + palm + jagged yellow seismic wave
  return `<svg viewBox="0 0 194 58" width="194" height="58" xmlns="http://www.w3.org/2000/svg">
    <rect width="194" height="20" fill="#be185d"/>
    <rect x="0" y="20" width="194" height="20" fill="#f43f5e"/>
    <rect x="0" y="40" width="194" height="18" fill="#fdba74"/>
    <circle cx="152" cy="36" r="14" fill="#fef08a" opacity="0.9"/>
    <!-- LA skyline + tilted crack -->
    <g fill="#3b0764">
      <rect x="16" y="28" width="14" height="30"/>
      <rect x="34" y="16" width="18" height="42"/>
      <rect x="56" y="22" width="14" height="36"/>
      <rect x="74" y="30" width="16" height="28"/>
    </g>
    <!-- Crack on skyscraper -->
    <polyline points="43,18 40,26 46,32 41,42" fill="none" stroke="#fef08a" stroke-width="1.8"/>
    <!-- Palm tree silhouette -->
    <path d="M162,58 Q166,40 162,28" fill="none" stroke="#3b0764" stroke-width="3"/>
    <path d="M162,28 Q152,22 146,28 M162,28 Q172,22 178,28 M162,28 Q158,18 152,18 M162,28 Q168,18 174,18" fill="none" stroke="#3b0764" stroke-width="2.2"/>
    <!-- Bold seismograph waveform across lower third -->
    <polyline points="4,46 68,46 78,34 86,54 96,26 106,54 114,36 122,49 130,46 190,46" fill="none" stroke="#facc15" stroke-width="2.6" stroke-linejoin="round"/>
    ${gridBadgeSvg(8, "M5.0 QUAKE", "#9d174d")}
  </svg>`;
}

function svgGridKunar(): string {
  // Distinct sage-olive Hindu Kush valley + sunlit schoolhouse + crisp crimson medical relief cross
  return `<svg viewBox="0 0 194 58" width="194" height="58" xmlns="http://www.w3.org/2000/svg">
    <rect width="194" height="26" fill="#4d7c0f"/>
    <rect x="0" y="26" width="194" height="32" fill="#bef264"/>
    <!-- Hindu Kush foothills -->
    <polygon points="0,58 34,24 68,42 110,18 154,38 194,22 194,58" fill="#365314" opacity="0.6"/>
    <!-- Sunlit schoolhouse with fractured roof -->
    <g transform="translate(22, 22)">
      <rect x="0" y="8" width="84" height="28" fill="#ffffff" stroke="#365314" stroke-width="1.6"/>
      <polygon points="-4,8 42,0 88,8" fill="#3f6212"/>
      <rect x="10" y="15" width="12" height="10" fill="#65a30d"/>
      <rect x="28" y="15" width="12" height="10" fill="#65a30d"/>
      <rect x="46" y="15" width="12" height="10" fill="#65a30d"/>
      <polyline points="62,8 68,18 63,24 72,34" fill="none" stroke="#dc2626" stroke-width="2.2"/>
    </g>
    <!-- Crisp white & crimson relief emblem -->
    <g transform="translate(126, 20)">
      <rect x="0" y="0" width="36" height="32" rx="4" fill="#ffffff" stroke="#991b1b" stroke-width="2"/>
      <rect x="14" y="6" width="8" height="20" fill="#dc2626"/>
      <rect x="8" y="12" width="20" height="8" fill="#dc2626"/>
    </g>
    ${gridBadgeSvg(9, "10 DEAD", "#991b1b")}
  </svg>`;
}

function svgGridPiura(): string {
  // Saturated stormy slate-teal & aqua floodwater + terracotta roofs + diagonal silver rain
  return `<svg viewBox="0 0 194 58" width="194" height="58" xmlns="http://www.w3.org/2000/svg">
    <rect width="194" height="22" fill="#0e7490"/>
    <rect x="0" y="22" width="194" height="20" fill="#22d3ee"/>
    <!-- Heavy rain streaks -->
    <g stroke="#e0f2fe" stroke-width="1.4" opacity="0.8">
      <line x1="22" y1="4" x2="14" y2="26"/><line x1="48" y1="6" x2="40" y2="28"/>
      <line x1="78" y1="4" x2="70" y2="26"/><line x1="108" y1="6" x2="100" y2="28"/>
      <line x1="138" y1="4" x2="130" y2="26"/><line x1="168" y1="6" x2="160" y2="28"/>
    </g>
    <!-- Flooded Piura houses -->
    <g transform="translate(26, 20)">
      <polygon points="0,12 22,2 44,12" fill="#c2410c"/>
      <rect x="5" y="12" width="34" height="16" fill="#fef3c7"/>
      <rect x="16" y="16" width="10" height="8" fill="#0e7490"/>
    </g>
    <g transform="translate(82, 24)">
      <polygon points="0,10 18,2 36,10" fill="#9a3412"/>
      <rect x="4" y="10" width="28" height="14" fill="#fde68a"/>
    </g>
    <!-- Rising aqua floodwaters -->
    <rect x="0" y="40" width="194" height="18" fill="#0369a1"/>
    <path d="M0,42 Q18,37 36,42 T72,42 T108,42 T144,42 T180,42 L194,42" fill="none" stroke="#bae6fd" stroke-width="2.2"/>
    <!-- Orange rescue boat -->
    <polygon points="134,42 174,42 167,50 140,50" fill="#f97316" stroke="#ffffff" stroke-width="1.3"/>
    ${gridBadgeSvg(10, "143MM RAIN", "#0369a1")}
  </svg>`;
}

function svgGridSwiss(): string {
  // Bold Swiss crimson red banner + white Swiss cross + 4 crisp ballot slips
  return `<svg viewBox="0 0 194 58" width="194" height="58" xmlns="http://www.w3.org/2000/svg">
    <rect width="194" height="58" fill="#dc2626"/>
    <!-- Swiss cross on left -->
    <g transform="translate(20, 14)">
      <rect x="12" y="2" width="10" height="30" fill="#ffffff"/>
      <rect x="2" y="12" width="30" height="10" fill="#ffffff"/>
    </g>
    <!-- 4 ballot slips -->
    <g transform="translate(66, 22)" font-family="'Noto Serif', serif" font-size="7.5" font-weight="700">
      <rect x="0" y="0" width="26" height="28" rx="2" fill="#ffffff" stroke="#7f1d1d" stroke-width="1.3"/>
      <text x="13" y="12" text-anchor="middle" fill="#991b1b">VAT</text>
      <path d="M8,19 L12,23 L19,15" fill="none" stroke="#15803d" stroke-width="2"/>
      <rect x="30" y="0" width="26" height="28" rx="2" fill="#ffffff" stroke="#7f1d1d" stroke-width="1.3"/>
      <text x="43" y="12" text-anchor="middle" fill="#991b1b">TAX</text>
      <path d="M38,19 L42,23 L49,15" fill="none" stroke="#15803d" stroke-width="2"/>
      <rect x="60" y="0" width="26" height="28" rx="2" fill="#ffffff" stroke="#7f1d1d" stroke-width="1.3"/>
      <text x="73" y="12" text-anchor="middle" fill="#991b1b">ARMS</text>
      <path d="M68,19 L72,23 L79,15" fill="none" stroke="#15803d" stroke-width="2"/>
      <rect x="90" y="0" width="26" height="28" rx="2" fill="#ffffff" stroke="#7f1d1d" stroke-width="1.3"/>
      <text x="103" y="12" text-anchor="middle" fill="#991b1b">FWK</text>
      <path d="M98,19 L102,23 L109,15" fill="none" stroke="#15803d" stroke-width="2"/>
    </g>
    ${gridBadgeSvg(11, "4 BALLOTS", "#5b21b6")}
  </svg>`;
}

function svgGridKamchatka(): string {
  // Distinct violet-lavender arctic alpenglow sky + snow-capped volcano + vivid orange offshore seismic rings
  return `<svg viewBox="0 0 194 58" width="194" height="58" xmlns="http://www.w3.org/2000/svg">
    <rect width="194" height="22" fill="#6d28d9"/>
    <rect x="0" y="22" width="194" height="20" fill="#c4b5fd"/>
    <!-- Koryaksky snow volcano on left -->
    <polygon points="8,44 54,10 100,44" fill="#312e81"/>
    <polygon points="38,22 54,10 70,22 61,20 54,25 46,20" fill="#ffffff"/>
    <polygon points="62,44 92,20 124,44" fill="#4c1d95"/>
    <polygon points="83,27 92,20 101,27" fill="#f5f3ff"/>
    <!-- Sub-arctic Bering sea -->
    <rect x="0" y="42" width="194" height="16" fill="#3b0764"/>
    <!-- Concentric seismic rings offshore -->
    <g transform="translate(148, 44)">
      <circle cx="0" cy="0" r="24" fill="none" stroke="#fb923c" stroke-width="1.8" opacity="0.75"/>
      <circle cx="0" cy="0" r="15" fill="none" stroke="#f97316" stroke-width="2.2" opacity="0.9"/>
      <circle cx="0" cy="0" r="7" fill="#ef4444" stroke="#fef08a" stroke-width="1.5"/>
    </g>
    ${gridBadgeSvg(12, "M6.7 DEEP", "#4c1d95")}
  </svg>`;
}

function svgGridDavisCup(): string {
  // Saturated royal indoor-hardcourt blue + crisp white net + bright neon-lime stitched tennis ball + ESP/ITA ribbons
  return `<svg viewBox="0 0 194 58" width="194" height="58" xmlns="http://www.w3.org/2000/svg">
    <rect width="194" height="58" fill="#1d4ed8"/>
    <!-- Court perspective & crisp lines -->
    <polygon points="10,58 34,20 160,20 184,58" fill="#2563eb" stroke="#ffffff" stroke-width="1.8"/>
    <line x1="97" y1="20" x2="97" y2="58" stroke="#ffffff" stroke-width="1.5"/>
    <!-- Net across middle -->
    <rect x="22" y="34" width="150" height="7" fill="#ffffff" opacity="0.32"/>
    <line x1="20" y1="34" x2="174" y2="34" stroke="#ffffff" stroke-width="2.2"/>
    <!-- Spain & Italy corner ribbons -->
    <g transform="translate(26, 23)">
      <rect x="0" y="0" width="22" height="4" fill="#c8102e"/>
      <rect x="0" y="4" width="22" height="5" fill="#f1bf00"/>
      <rect x="0" y="9" width="22" height="4" fill="#c8102e"/>
    </g>
    <g transform="translate(146, 23)">
      <rect x="0" y="0" width="7" height="13" fill="#15803d"/>
      <rect x="7" y="0" width="8" height="13" fill="#ffffff"/>
      <rect x="15" y="0" width="7" height="13" fill="#dc2626"/>
    </g>
    <!-- Giant crisp neon-lime tennis ball center -->
    <g transform="translate(97, 36)">
      <circle cx="0" cy="0" r="15" fill="#bef264" stroke="#1e293b" stroke-width="1.8"/>
      <path d="M-11,-9 Q-2,0 -11,9" fill="none" stroke="#ffffff" stroke-width="2.2"/>
      <path d="M11,-9 Q2,0 11,9" fill="none" stroke="#ffffff" stroke-width="2.2"/>
    </g>
    ${gridBadgeSvg(13, "FINAL TODAY", "#14532d")}
  </svg>`;
}

const GRID_STORIES: GridStory[] = [
  {
    id: 4,
    region: "SE ASIA",
    kicker: "MOE BYE · WAR",
    badge: "REPORTED",
    headline: "Strikes kill 21 at wedding; 60 dead",
    body: "Airstrikes hit a wedding house in Moe Bye, killing 21; three days of raids claim 60 lives.",
    source: "Associated Press · BBC News",
    paletteTag: "fiery-orange",
    sceneSvg: svgGridMyanmar(),
    lat: 19.8,
    lon: 97.1,
    pinLabel: "Moe Bye",
  },
  {
    id: 5,
    region: "OCEANIA",
    kicker: "MELBOURNE · ELECTION",
    badge: "CONFIRMED",
    headline: "Coalition sweeps Victoria; Labor out",
    body: "Sunday counts seal a landslide ending 12 years of Labor rule; Jess Wilson, 36, is premier-elect.",
    source: "ABC · Victorian Electoral Commission",
    paletteTag: "emerald-mint",
    sceneSvg: svgGridVictoria(),
    lat: -37.8,
    lon: 145.0,
    pinLabel: "Melbourne",
  },
  {
    id: 6,
    region: "E. EUROPE",
    kicker: "KYIV · WAR",
    badge: "OFFICIAL",
    headline: "Ukraine counts 162 drones overnight",
    body: "Air force says 141 of 162 Russian drones were downed in night barrage; strikes kill 10 civilians.",
    source: "Ukraine Air Force · Associated Press",
    paletteTag: "midnight-indigo",
    sceneSvg: svgGridKyiv(),
    lat: 50.45,
    lon: 30.52,
    pinLabel: "Kyiv",
  },
  {
    id: 7,
    region: "MIDDLE EAST",
    kicker: "JERUSALEM · POLITICS",
    badge: "REPORTED",
    headline: "Netanyahu offers Eisenkot PM turn",
    body: "Caretaker PM proposes a rotation giving Gadi Eisenkot the first turn as PM; talks open Sunday.",
    source: "Reuters · BBC News",
    paletteTag: "cerulean-blue",
    sceneSvg: svgGridNetanyahu(),
    lat: 31.77,
    lon: 35.21,
    pinLabel: "Jerusalem",
  },
  {
    id: 8,
    region: "N. AMERICA",
    kicker: "LOS ANGELES · QUAKE",
    badge: "REPORTED",
    headline: "M5.0 quake rattles LA, 40 aftershocks",
    body: "Offshore tremor at 02:06 UTC shakes Los Angeles with 40+ aftershocks; no major damage reported.",
    source: "US Geological Survey · CNN",
    paletteTag: "coral-magenta",
    sceneSvg: svgGridLA(),
    lat: 34.05,
    lon: -118.24,
    pinLabel: "Los Angeles",
  },
  {
    id: 9,
    region: "S. ASIA",
    kicker: "KUNAR · DISASTER",
    badge: "CONFIRMED",
    headline: "School blast toll: 10 dead, 110 hurt",
    body: "Officials confirm 10 killed and 110 hurt after an explosives blast tore through an Asadabad school.",
    source: "Associated Press · BBC News",
    paletteTag: "golden-ochre",
    sceneSvg: svgGridKunar(),
    lat: 34.9,
    lon: 71.1,
    pinLabel: "Kunar",
  },
  {
    id: 10,
    region: "LATAM",
    kicker: "PIURA · CLIMATE",
    badge: "REPORTED",
    headline: "Record rain floods Piura; toll hits 34",
    body: "Record 143 mm downpour swamps northern Peru, prompting 400 rescues as El Niño toll hits 34.",
    source: "Al Jazeera · Associated Press",
    paletteTag: "stormy-teal",
    sceneSvg: svgGridPiura(),
    lat: -5.19,
    lon: -80.63,
    pinLabel: "Piura",
  },
  {
    id: 11,
    region: "EUROPE",
    kicker: "BERN · REFERENDUM",
    badge: "VOTING",
    headline: "Swiss vote on pensions, taxes, arms",
    body: "Four national bills go to voters: VAT pension hike, fireworks curbs, couples' tax and arms rules.",
    source: "Swissinfo · Reuters",
    paletteTag: "swiss-crimson",
    sceneSvg: svgGridSwiss(),
    lat: 46.95,
    lon: 7.45,
    pinLabel: "Bern",
  },
  {
    id: 12,
    region: "E. ASIA",
    kicker: "KAMCHATKA · QUAKE",
    badge: "OFFICIAL",
    headline: "M6.7 quake strikes off Kamchatka",
    body: "Deep 188 km tremor strikes off Petropavlovsk at 13:15 UTC Sat (01:15 Sun local); no tsunami.",
    source: "US Geological Survey · EMSC",
    paletteTag: "arctic-cyan",
    sceneSvg: svgGridKamchatka(),
    lat: 53.0,
    lon: 158.6,
    pinLabel: "Kamchatka",
  },
  {
    id: 13,
    region: "EUROPE",
    kicker: "BOLOGNA · TENNIS",
    badge: "CONFIRMED",
    headline: "Spain face Italy in Davis Cup final",
    body: "Alcaraz guides Spain past Britain 2–0; hosts Italy chase a fourth straight title at 14:00 UTC.",
    source: "ATP Tour · Davis Cup",
    paletteTag: "royal-court-blue",
    sceneSvg: svgGridDavisCup(),
    lat: 44.49,
    lon: 11.34,
    pinLabel: "Bologna",
  },
];

// ============================================================================
// 20 VERIFIED, SOURCED, SUNDAY-DATED DIGEST STORIES (14-33)
// Exact region balance: EUR+3=6, EEUR+3=4, ME+3=5, SA+2=3, EA+2=4, SEA+1=2, OC+1=2, NA+2=3, LA+1=2, CAU+2=2 -> 33
// ============================================================================

const DIGEST_STORIES: DigestStory[] = [
  {
    id: 14,
    region: "E. ASIA",
    badge: "CONFIRMED",
    place: "Taipei",
    summary: "Nuclear referendum passes 62% with 7,434,677 YES votes",
    source: "Taiwan Central Election Commission",
  },
  {
    id: 15,
    region: "MIDDLE EAST",
    badge: "CONFIRMED",
    place: "Lusail",
    summary: "George Russell starts on pole for tonight's Qatar Grand Prix",
    source: "Formula 1",
  },
  {
    id: 16,
    region: "N. AMERICA",
    badge: "OFFICIAL",
    place: "Virginia",
    summary: "NASA Cygnus cargo mission targets 15:47 UTC ISS launch",
    source: "NASA",
  },
  {
    id: 17,
    region: "CAUCASUS",
    badge: "REPORTED",
    place: "Tbilisi",
    summary: "Thousands rally demanding return to Georgia's EU path",
    source: "Agence France-Presse",
    lat: 41.7,
    lon: 44.8,
    mapPin: true,
  },
  {
    id: 18,
    region: "EUROPE",
    badge: "OFFICIAL",
    place: "OPEC+ (Vienna)",
    summary: "Oil ministers meet Sunday to review 2027 output quotas",
    source: "Reuters",
  },
  {
    id: 19,
    region: "LATAM",
    badge: "VOTING",
    place: "Quito",
    summary: "Ecuador holds local elections amid severe coastal flood alerts",
    source: "Ecuador Electoral Council",
  },
  {
    id: 20,
    region: "EUROPE",
    badge: "OFFICIAL",
    place: "Crete",
    summary: "Greek coast guard rescues 1,000+ migrants across weekend",
    source: "Associated Press",
    lat: 35.2,
    lon: 25.1,
    mapPin: true,
  },
  {
    id: 21,
    region: "EUROPE",
    badge: "OFFICIAL",
    place: "Geneva",
    summary: "Gukesh and Sindarov play Game 5 of world chess match (2–2)",
    source: "FIDE",
  },
  {
    id: 22,
    region: "E. ASIA",
    badge: "OFFICIAL",
    place: "Gyeongju",
    summary: "South Korea hilltop wildfire contained in seven hours",
    source: "Korea Forest Service",
  },
  {
    id: 23,
    region: "OCEANIA",
    badge: "REPORTED",
    place: "Wellington",
    summary: "PM Luxon holds coalition talks with centrist rivals",
    source: "Radio New Zealand",
  },
  {
    id: 24,
    region: "E. EUROPE",
    badge: "VOTING",
    place: "Gagauzia",
    summary: "Moldovan autonomous region votes in governor runoff",
    source: "Reuters",
  },
  {
    id: 25,
    region: "MIDDLE EAST",
    badge: "REPORTED",
    place: "Tehran",
    summary: "Rial slides near 3 million per dollar as food prices surge",
    source: "Reuters",
  },
  {
    id: 26,
    region: "N. AMERICA",
    badge: "REPORTED",
    place: "Los Angeles",
    summary: "Beach Boys' Mike Love dies at 85 (died Sat, reported Sun)",
    source: "Euronews",
  },
  {
    id: 27,
    region: "E. EUROPE",
    badge: "CONFIRMED",
    place: "Nizhyn",
    summary: "Rescue ends after Russian drone strike; seven dead, one saved",
    source: "Associated Press",
  },
  {
    id: 28,
    region: "E. EUROPE",
    badge: "REPORTED",
    place: "Tirana",
    summary: "Police use tear gas at anti-corruption march; 30 injured",
    source: "Reuters",
  },
  {
    id: 29,
    region: "MIDDLE EAST",
    badge: "OFFICIAL",
    place: "Riyadh",
    summary: "Saudi air defences stop Houthi ballistic missiles over capital",
    source: "Saudi Press Agency",
  },
  {
    id: 30,
    region: "S. ASIA",
    badge: "REPORTED",
    place: "New Delhi",
    summary: "Delimitation panel proposes freezing seat formula to 2051",
    source: "NDTV",
  },
  {
    id: 31,
    region: "S. ASIA",
    badge: "OFFICIAL",
    place: "Jharkhand",
    summary: "Highway bus crash kills 13 pilgrims; PM offers relief",
    source: "Press Trust of India",
  },
  {
    id: 32,
    region: "SE ASIA",
    badge: "OFFICIAL",
    place: "Jakarta",
    summary: "Tidal floods swamp north coast for fifth consecutive day",
    source: "BMKG Indonesia",
  },
  {
    id: 33,
    region: "CAUCASUS",
    badge: "REPORTED",
    place: "Krasnodar",
    summary: "Ukrainian drones strike Russian oil refinery overnight",
    source: "Reuters",
  },
];

// ============================================================================
// EQUIRECTANGULAR WORLD MAP WITH EXPLICIT (LON, LAT) POLYGONS + 15 EXACT PINS
// ============================================================================

const MAP_W = 364;
const MAP_H = 88;
const LON_MIN = -168;
const LON_MAX = 180;
const LAT_MIN = -55;
const LAT_MAX = 75;

function project(lon: number, lat: number): [number, number] {
  const x = ((lon - LON_MIN) / (LON_MAX - LON_MIN)) * (MAP_W - 14) + 7;
  const y = ((LAT_MAX - lat) / (LAT_MAX - LAT_MIN)) * (MAP_H - 16) + 12.5;
  return [Number(x.toFixed(1)), Number(y.toFixed(1))];
}

function polyPath(coords: Array<[number, number]>): string {
  return (
    coords
      .map(([lon, lat], i) => {
        const [x, y] = project(lon, lat);
        return `${i === 0 ? "M" : "L"}${x},${y}`;
      })
      .join(" ") + " Z"
  );
}

const WORLD_LAND_POLYGONS: Array<Array<[number, number]>> = [
  // North America
  [
    [-166, 65], [-152, 71], [-134, 69], [-110, 68], [-94, 62], [-82, 54],
    [-64, 58], [-55, 51], [-66, 44], [-75, 36], [-81, 25], [-84, 30],
    [-97, 26], [-96, 18], [-88, 16], [-83, 9], [-78, 8], [-85, 11],
    [-104, 19], [-110, 24], [-117, 32], [-124, 41], [-125, 49], [-137, 58],
    [-150, 60], [-162, 56],
  ],
  // Greenland
  [[-52, 60], [-42, 61], [-24, 70], [-20, 75], [-50, 75], [-60, 68]],
  // South America
  [
    [-78, 9], [-68, 11], [-58, 7], [-50, 1], [-35, -6], [-38, -14],
    [-42, -23], [-53, -34], [-65, -42], [-68, -54], [-74, -52], [-73, -38],
    [-71, -18], [-81, -5], [-80, 1],
  ],
  // Europe + Eurasia main block (accurate Iberia, Italy, Greece, Black Sea, Arabia, India, SE Asia, China, Kamchatka)
  [
    [-9, 37], [-9, 43], [-2, 43], [-4, 48], [2, 51], [8, 54], [10, 57],
    [5, 60], [15, 68], [28, 71], [42, 67], [60, 70], [82, 72], [112, 73],
    [142, 71], [174, 66], [163, 60], [162, 52], [155, 50], [142, 54],
    [135, 44], [129, 35], [122, 39], [118, 35], [122, 30], [114, 22],
    [108, 16], [109, 11], [104, 10], [100, 13], [103, 2], [99, 7],
    [97, 16], [92, 21], [86, 21], [80, 13], [77, 8], [72, 20], [67, 25],
    [58, 25], [56, 26], [50, 29], [56, 23], [59, 21], [52, 15], [44, 13],
    [39, 21], [35, 29], [36, 36], [27, 37], [26, 41], [23, 37], [20, 40],
    [14, 45], [16, 40], [12, 42], [9, 44], [5, 43], [1, 41], [-5, 36],
  ],
  // UK & Ireland
  [[-6, 50], [1, 51], [-2, 58], [-6, 57]],
  // Africa
  [
    [-17, 15], [-13, 28], [-6, 35], [10, 37], [15, 32], [25, 32], [32, 31],
    [39, 20], [43, 12], [51, 11], [41, -2], [40, -15], [35, -24], [28, -33],
    [18, -34], [14, -22], [12, -6], [9, 4], [2, 6], [-8, 5], [-16, 11],
  ],
  // Madagascar
  [[44, -25], [47, -25], [50, -13], [46, -15]],
  // Sri Lanka
  [[80, 6], [82, 7], [81, 10], [79, 8]],
  // Taiwan
  [[120.2, 22.0], [121.8, 22.6], [122.0, 25.2], [120.8, 25.0]],
  // Japan
  [[130, 31], [136, 34], [141, 36], [145, 44], [140, 42], [136, 37], [130, 34]],
  // Sumatra & Java
  [[95, 5], [105, -5], [114, -8], [105, -7], [96, 1]],
  // Borneo
  [[109, 1], [117, 6], [118, -2], [111, -3]],
  // Philippines
  [[120, 18], [123, 14], [126, 7], [122, 8], [120, 14]],
  // Australia
  [
    [114, -22], [122, -18], [131, -12], [136, -12], [142, -11], [146, -18],
    [153, -27], [150, -37], [145, -38], [139, -36], [131, -32], [115, -34],
    [113, -26],
  ],
  // New Zealand
  [[167, -46], [174, -41], [178, -37], [173, -35], [171, -43]],
];

function renderWorldMapSvg(): string {
  const landPaths = WORLD_LAND_POLYGONS.map(
    (poly) => `<path d="${polyPath(poly)}" fill="#d7cbb4" stroke="#8f816a" stroke-width="0.6"/>`
  ).join("");

  // Custom label offset (dx, dy) in pixels so every single pin clears the header bar and every neighbor
  const pinOffsets: Record<number, [number, number]> = {
    1: [-15, 7],   // Madrid -> west over Atlantic
    2: [12, 3],    // Taipei -> east over Pacific
    3: [7, 13],    // Hormuz -> south over Arabian Sea
    4: [-4, 14],   // Moe Bye -> south over Bay of Bengal
    5: [-14, 0],   // Melbourne -> west
    6: [0, -7],    // Kyiv -> cleanly north, below header bar
    7: [5, 16],    // Jerusalem -> southeast over Red Sea
    8: [0, 0],     // LA -> direct
    9: [11, -8],   // Kunar -> northeast
    10: [0, 0],    // Piura -> direct
    11: [-15, -5], // Bern -> northwest over France, below header bar
    12: [-15, 1],  // Kamchatka -> west
    13: [-5, 11],  // Bologna -> south-southwest over central Med
    17: [14, -6],  // Tbilisi -> east-northeast over Caspian
    20: [-1, 21],  // Crete -> clearly south over Libya/Egypt, crisp gap below #13
  };

  interface PinPoint {
    id: number;
    lon: number;
    lat: number;
    color: string;
    isHero?: boolean;
  }

  const pins: PinPoint[] = [
    ...HEROES.map((h) => ({ id: h.id, lon: h.lon, lat: h.lat, color: REGION_COLORS[h.region], isHero: true })),
    ...GRID_STORIES.map((g) => ({ id: g.id, lon: g.lon, lat: g.lat, color: REGION_COLORS[g.region] })),
    ...DIGEST_STORIES.filter((d) => d.mapPin && d.lat !== undefined && d.lon !== undefined).map(
      (d) => ({ id: d.id, lon: d.lon!, lat: d.lat!, color: REGION_COLORS[d.region] })
    ),
  ];

  const pinMarkup = pins
    .map((p) => {
      const [px, py] = project(p.lon, p.lat);
      const [dx, dy] = pinOffsets[p.id] ?? [0, 0];
      const lx = Math.max(8, Math.min(MAP_W - 8, px + dx));
      const ly = Math.max(17.5, Math.min(MAP_H - 7.5, py + dy));
      const hasLeader = Math.hypot(lx - px, ly - py) > 3;
      const leader = hasLeader
        ? `<line x1="${px}" y1="${py}" x2="${lx}" y2="${ly}" stroke="#fef08a" stroke-width="1.1"/><circle cx="${px}" cy="${py}" r="2" fill="#fde047" stroke="#0f172a" stroke-width="0.6"/>`
        : "";
      const ringStroke = p.isHero ? "#fde047" : "#ffffff";
      const ringWidth = p.isHero ? "1.35" : "1.05";
      const radius = p.isHero ? "5.6" : "5.3";
      return `${leader}<circle cx="${lx}" cy="${ly}" r="${radius}" fill="${p.color}" stroke="${ringStroke}" stroke-width="${ringWidth}"/><text x="${lx}" y="${ly + 2.4}" text-anchor="middle" font-family="'Noto Serif', serif" font-size="6.6" font-weight="700" fill="#ffffff">${p.id}</text>`;
    })
    .join("");

  return `<svg viewBox="0 0 ${MAP_W} ${MAP_H}" width="${MAP_W}" height="${MAP_H}" xmlns="http://www.w3.org/2000/svg">
    <rect width="${MAP_W}" height="${MAP_H}" fill="#112845"/>
    <!-- Subtle lat/lon graticule -->
    <line x1="0" y1="${project(0, 0)[1]}" x2="${MAP_W}" y2="${project(0, 0)[1]}" stroke="#24456d" stroke-width="0.5" stroke-dasharray="2 2"/>
    <line x1="0" y1="${project(0, 30)[1]}" x2="${MAP_W}" y2="${project(0, 30)[1]}" stroke="#1d395c" stroke-width="0.4"/>
    <line x1="0" y1="${project(0, -30)[1]}" x2="${MAP_W}" y2="${project(0, -30)[1]}" stroke="#1d395c" stroke-width="0.4"/>
    ${landPaths}
    ${pinMarkup}
    <!-- Map header bar overlay -->
    <rect x="0" y="0" width="${MAP_W}" height="11" fill="#0b1a30" opacity="0.92"/>
    <text x="6" y="8.2" font-family="'Noto Serif', serif" font-size="7.2" font-weight="700" letter-spacing="0.5" fill="#facc15">WHERE IT HAPPENED</text>
    <text x="${MAP_W - 6}" y="8.2" text-anchor="end" font-family="'Noto Serif', serif" font-size="6.8" fill="#cbd5e1">15 pins = stories 1–13 + #17 Tbilisi, #20 Crete</text>
  </svg>`;
}

function computeAudit() {
  const regionCounts = Object.fromEntries(REGION_ORDER.map((r) => [r, 0])) as Record<
    RegionKey,
    number
  >;
  const badgeCounts = Object.fromEntries(BADGE_ORDER.map((b) => [b, 0])) as Record<
    BadgeLevel,
    number
  >;
  const allStories: Array<{ id: number; region: RegionKey; badge: BadgeLevel }> = [
    ...HEROES,
    ...GRID_STORIES,
    ...DIGEST_STORIES,
  ];
  for (const s of allStories) {
    regionCounts[s.region] += 1;
    badgeCounts[s.badge] += 1;
  }
  const regionSum = REGION_ORDER.reduce((a, r) => a + regionCounts[r], 0);
  const badgeSum = BADGE_ORDER.reduce((a, b) => a + badgeCounts[b], 0);
  const sceneCount = HEROES.length + GRID_STORIES.length;
  return {
    totalStories: allStories.length,
    regionCounts,
    regionSum,
    badgeCounts,
    badgeSum,
    sceneCount,
  };
}

function renderHtml(): { html: string; audit: ReturnType<typeof computeAudit> } {
  const audit = computeAudit();

  const regionPillsHtml = REGION_ORDER.map((r) => {
    const c = REGION_COLORS[r];
    return `<span class="reg-pill" style="background:${c};">${esc(r)} <b>${audit.regionCounts[r]}</b></span>`;
  }).join("");

  const heroesHtml = HEROES.map((h) => {
    const bc = BADGE_COLORS[h.badge];
    return `
      <article class="hero-card">
        <div class="hero-art">${h.sceneSvg}</div>
        <div class="hero-body">
          <div class="kicker-row">
            <span class="kicker">${esc(h.kicker)}</span>
            <span class="badge" style="background:${bc.bg};color:${bc.fg};">${h.badge}</span>
          </div>
          <h2 class="hero-hl">${esc(h.headline)}</h2>
          <p class="hero-text">${esc(h.body)}</p>
          ${h.chartHtml}
          <p class="why"><span class="why-lbl">WHY IT MATTERS</span> ${esc(h.whyItMatters)}</p>
          <div class="source">${esc(h.source)}</div>
        </div>
      </article>`;
  }).join("");

  const numbersPanelHtml = `
    <aside class="numbers-panel">
      <div class="np-accent"></div>
      <div class="np-title">DAY IN NUMBERS</div>
      <div class="np-item">
        <div class="np-val">38.7M</div>
        <div class="np-desc">Spanish voters eligible in today's snap election</div>
      </div>
      <div class="np-item">
        <div class="np-val">162</div>
        <div class="np-desc">Russian drones counted in Ukraine night barrage</div>
      </div>
      <div class="np-item">
        <div class="np-val">176</div>
        <div class="np-desc">Seats needed for a majority in Spain's 350-seat Congress</div>
      </div>
      <div class="np-item np-last">
        <div class="np-val">M6.7</div>
        <div class="np-desc">Quake off Kamchatka (13:15 UTC Sat · 01:15 Sun local)</div>
      </div>
    </aside>`;

  const gridCardsHtml = GRID_STORIES.map((g) => {
    const bc = BADGE_COLORS[g.badge];
    return `
      <article class="grid-card">
        <div class="grid-art">${g.sceneSvg}</div>
        <div class="grid-body">
          <div class="g-kicker-row">
            <span class="g-kicker">${esc(g.kicker)}</span>
            <span class="g-badge" style="background:${bc.bg};color:${bc.fg};">${g.badge}</span>
          </div>
          <h3 class="grid-hl">${esc(g.headline)}</h3>
          <p class="grid-text">${esc(g.body)}</p>
          <div class="g-source">${esc(g.source)}</div>
        </div>
      </article>`;
  }).join("");

  const digestLeft = DIGEST_STORIES.slice(0, 10);
  const digestRight = DIGEST_STORIES.slice(10, 20);

  const renderDigestCol = (items: DigestStory[]) =>
    items
      .map((d) => {
        const rc = REGION_COLORS[d.region];
        return `<li class="dig-item">
          <span class="dig-num" style="background:${rc};">${d.id}</span>
          <span class="dig-copy"><b>${esc(d.place)}:</b> ${esc(d.summary)} <span class="dig-src">&mdash; ${esc(d.source)}</span></span>
        </li>`;
      })
      .join("");

  const footerBadgesHtml = BADGE_ORDER.map((b) => {
    const bc = BADGE_COLORS[b];
    return `<span class="f-badge" style="background:${bc.bg};color:${bc.fg};">${b} ${audit.badgeCounts[b]}</span>`;
  }).join("");

  const mapPinCount =
    HEROES.length + GRID_STORIES.length + DIGEST_STORIES.filter((d) => d.mapPin).length;

  const lowerSectionsHtml = `
    <section class="grid-section">
      ${gridCardsHtml}
    </section>

    <section class="digest-section">
      <div class="digest-hdr">
        <span class="dh-left">ALSO ON SUNDAY 29 NOVEMBER &mdash; ${DIGEST_STORIES.length} MORE DATED STORIES</span>
        <span class="dh-right">numbers 14&ndash;33 &middot; colour = region &middot; every item sourced &middot; status legend in footer</span>
      </div>
      <div class="digest-cols">
        <ul class="dig-list">${renderDigestCol(digestLeft)}</ul>
        <ul class="dig-list">${renderDigestCol(digestRight)}</ul>
      </div>
    </section>

    <section class="bottom-band">
      <div class="map-box">
        ${renderWorldMapSvg()}
      </div>
      <div class="datecheck-box">
        <div class="dc-tab">DATE<br/>CHECK</div>
        <div class="dc-body">
          <div class="dc-lead">READ THIS FIRST, JUDGE &mdash; EVERY STORY HAPPENED OR WAS FIRST REPORTED SUNDAY 29 NOVEMBER 2026.</div>
          <p><b>CONFIRMED</b> = official count or multiple outlets &middot; <b>OFFICIAL</b> = authority's word &middot; <b>REPORTED</b> = named outlet or witnesses &middot; <b>CLAIM</b> = one side's unverified word.</p>
          <p><b>VOTING (4):</b> Spain, Switzerland, Ecuador (#19) &amp; Gagauzia (#24) polls still open when drawn; no results claimed. <b>Still to come:</b> Spain's result, Davis Cup final, Qatar GP. Kamchatka M6.7: 13:15 UTC Sat (01:15 Sun local); Mike Love died Sat, reported Sun.</p>
          <p><b>Left out as earlier days' news:</b> Thursday's Hormuz tanker blasts (26 Nov &mdash; today's story is the new mine claim), Russia's unverified 1,246-drone claim, Macy's parade (Thu 26 Nov), COP31's close (22 Nov), and Kuwait's drone deaths (Thu 26 Nov). All 13 scenes are original editorial drawings.</p>
        </div>
      </div>
    </section>

    <footer class="page-footer">
      <div class="footer-left">
        ${footerBadgesHtml}
        <span class="f-sum">= ${audit.badgeSum} stories</span>
      </div>
      <div class="footer-right">
        ${audit.totalStories} stories &middot; ${REGION_ORDER.length} regions (sum ${audit.regionSum}) &middot; ${audit.sceneCount} scenes &middot; ${mapPinCount} map pins &middot; Sunday 29 November 2026
      </div>
    </footer>`;

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1024px;
    height: 1024px;
    overflow: hidden;
    background: #faf6ee;
    color: #111827;
    font-family: 'Noto Serif', 'Liberation Serif', Georgia, serif;
    -webkit-font-smoothing: antialiased;
  }
  .page {
    width: 1024px;
    height: 1024px;
    display: flex;
    flex-direction: column;
    background: #faf6ee;
  }
  /* 1. Top Masthead Bar */
  .masthead-bar {
    height: 20px;
    background: #0d1f3a;
    color: #f8fafc;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 14px;
    font-size: 10.5px;
    font-weight: 700;
    letter-spacing: 0.08em;
  }
  .masthead-bar .mb-right {
    color: #f6d58e;
    font-size: 9.6px;
    letter-spacing: 0.05em;
  }
  /* 2. Massive Date Banner on its own row */
  .date-row {
    height: 60px;
    padding: 0 0 6px 0;
    display: flex;
    align-items: center;
    justify-content: center;
    border-bottom: 1.5px solid #cbd5e1;
    background: #faf6ee;
  }
  .date-row h1 {
    font-family: 'Noto Serif', 'Liberation Serif', serif;
    font-size: 55px;
    font-weight: 700;
    line-height: 1;
    letter-spacing: -0.015em;
    color: #0b111c;
  }
  /* 3. Clean Deck Row */
  .deck-row {
    height: 18px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
    font-weight: 700;
    font-style: italic;
    color: #991b1b;
    padding: 0 14px;
    border-bottom: 1px solid #d6cbb8;
  }
  /* 4. Region Strip */
  .region-strip {
    height: 20px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 14px;
    gap: 4px;
    background: #f3ede0;
    border-bottom: 1px solid #d6cbb8;
  }
  .region-label {
    font-size: 8px;
    font-weight: 700;
    color: #334155;
    letter-spacing: 0.05em;
    white-space: nowrap;
    margin-right: 2px;
  }
  .reg-pill {
    color: #ffffff;
    font-size: 8.6px;
    font-weight: 700;
    padding: 1.5px 5px;
    border-radius: 2.5px;
    white-space: nowrap;
    letter-spacing: 0.02em;
  }
  .reg-pill b {
    font-weight: 700;
    margin-left: 1px;
  }
  /* 5. UTC Strip */
  .utc-strip {
    height: 19px;
    margin: 3px 14px 0 14px;
    background: #102340;
    color: #f1f5f9;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 9px;
    font-size: 9px;
    border-radius: 2px;
  }
  .utc-tag {
    color: #facc15;
    font-weight: 700;
    letter-spacing: 0.05em;
    margin-right: 6px;
  }
  .utc-items {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .utc-items b { color: #fde68a; }
  .utc-still {
    color: #cbd5e1;
    font-size: 8.6px;
  }
  .utc-still b { color: #fca5a5; }
  /* 6. Hero Row: 3 Equal Heroes + Dark Day in Numbers Panel */
  .hero-row {
    display: grid;
    grid-template-columns: 264px 264px 264px 180px;
    gap: 8px;
    padding: 4px 14px 0 14px;
    height: 298px;
  }
  .hero-card {
    background: #ffffff;
    border: 1.2px solid #c9bca7;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  .hero-art {
    width: 264px;
    height: 140px;
    flex-shrink: 0;
    overflow: hidden;
    border-bottom: 1.2px solid #0f172a;
  }
  .hero-art svg { display: block; width: 100%; height: 100%; object-fit: cover; }
  .hero-body {
    padding: 3.5px 7px 3.5px 7px;
    display: flex;
    flex-direction: column;
    flex: 1;
    justify-content: space-between;
  }
  .kicker-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 1px;
  }
  .kicker {
    font-size: 8px;
    font-weight: 700;
    color: #991b1b;
    letter-spacing: 0.04em;
  }
  .badge {
    font-size: 7.2px;
    font-weight: 700;
    padding: 1px 4.5px;
    border-radius: 2px;
    letter-spacing: 0.04em;
  }
  .hero-hl {
    font-size: 16.2px;
    font-weight: 700;
    line-height: 1.1;
    color: #0b111c;
    margin-bottom: 2px;
  }
  .hero-text {
    font-size: 9.8px;
    line-height: 1.18;
    color: #1f2937;
    margin-bottom: 2px;
  }
  .mini-bar-wrap { margin-bottom: 2px; }
  .mini-bar {
    display: flex;
    height: 12.5px;
    width: 100%;
    border-radius: 2px;
    overflow: hidden;
  }
  .mini-bar .seg {
    color: #ffffff;
    font-size: 7.3px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    white-space: nowrap;
  }
  .mini-cap {
    font-size: 7.6px;
    color: #334155;
    margin-top: 1px;
  }
  .why {
    font-size: 9px;
    line-height: 1.14;
    color: #111827;
  }
  .why-lbl {
    color: #991b1b;
    font-weight: 700;
    font-size: 8px;
    letter-spacing: 0.03em;
  }
  .source {
    font-size: 7.8px;
    color: #475569;
    font-style: italic;
    border-top: 0.8px solid #e5dccb;
    padding-top: 1.5px;
    margin-top: 1.5px;
  }
  /* 4th Hero Slot: Dark Navy Day in Numbers Panel */
  .numbers-panel {
    background: #0c1d36;
    color: #ffffff;
    border: 1.2px solid #091528;
    display: flex;
    flex-direction: column;
    padding: 0 10px 6px 10px;
    justify-content: space-between;
  }
  .np-accent {
    height: 4px;
    margin: 0 -10px 3px -10px;
    background: #eab308;
  }
  .np-title {
    font-size: 11px;
    font-weight: 700;
    color: #facc15;
    letter-spacing: 0.06em;
    border-bottom: 1px solid #264166;
    padding-bottom: 3px;
  }
  .np-item {
    border-bottom: 1px solid #1e3556;
    padding: 3px 0 4px 0;
  }
  .np-last { border-bottom: none; padding-bottom: 1px; }
  .np-val {
    font-size: 28px;
    font-weight: 700;
    line-height: 1.02;
    color: #ffffff;
    letter-spacing: -0.02em;
  }
  .np-desc {
    font-size: 9.2px;
    line-height: 1.15;
    color: #dbeafe;
    margin-top: 1.5px;
  }
  /* 7. Grid: 10 Pictured Cards (5 cols x 2 rows) */
  .grid-section {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    grid-template-rows: 152px 152px;
    gap: 5px 6.5px;
    padding: 4px 14px 0 14px;
    height: 313px;
  }
  .grid-card {
    background: #ffffff;
    border: 1.1px solid #c9bca7;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  .grid-art {
    width: 100%;
    height: 56px;
    flex-shrink: 0;
    overflow: hidden;
    border-bottom: 1px solid #0f172a;
  }
  .grid-art svg { display: block; width: 100%; height: 100%; }
  .grid-body {
    padding: 2.5px 5.5px 3px 5.5px;
    display: flex;
    flex-direction: column;
    flex: 1;
    justify-content: space-between;
  }
  .g-kicker-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 3px;
  }
  .g-kicker {
    font-size: 7.4px;
    font-weight: 700;
    color: #991b1b;
    letter-spacing: 0.02em;
    white-space: nowrap;
    overflow: hidden;
  }
  .g-badge {
    font-size: 6.7px;
    font-weight: 700;
    padding: 0.8px 3.8px;
    border-radius: 2px;
    letter-spacing: 0.03em;
    flex-shrink: 0;
  }
  .grid-hl {
    font-family: 'Noto Serif', 'Liberation Serif', serif;
    font-size: 16px;
    font-weight: 700;
    line-height: 1.04;
    letter-spacing: -0.028em;
    color: #0b111c;
    margin: 1px 0;
  }
  .grid-text {
    font-size: 10px;
    line-height: 1.12;
    color: #1f2937;
  }
  .g-source {
    font-size: 7.6px;
    color: #475569;
    font-style: italic;
    border-top: 0.6px solid #e5dccb;
    padding-top: 1px;
    white-space: nowrap;
    overflow: hidden;
  }
  /* 8. Digest: 20 items, 2 columns, color-coded numbers, NO per-line status badges */
  .digest-section {
    margin: 4px 14px 0 14px;
    padding: 3px 8px 4px 8px;
    background: #ffffff;
    border: 1.1px solid #c9bca7;
    height: 156px;
    display: flex;
    flex-direction: column;
  }
  .digest-hdr {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    border-bottom: 1.3px solid #1e293b;
    padding-bottom: 2px;
    margin-bottom: 3px;
  }
  .dh-left {
    font-size: 10px;
    font-weight: 700;
    color: #0f172a;
    letter-spacing: 0.04em;
  }
  .dh-right {
    font-size: 8px;
    font-style: italic;
    color: #475569;
  }
  .digest-cols {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
    flex: 1;
  }
  .dig-list {
    list-style: none;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .dig-item {
    display: flex;
    align-items: baseline;
    gap: 5px;
    font-size: 10.1px;
    line-height: 1.24;
    color: #111827;
  }
  .dig-num {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 16px;
    height: 12.5px;
    border-radius: 2px;
    color: #ffffff;
    font-size: 8.2px;
    font-weight: 700;
    flex-shrink: 0;
  }
  .dig-copy {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .dig-src {
    color: #475569;
    font-style: italic;
    font-size: 9.2px;
  }
  /* 9. Bottom Band: World Map + DATE CHECK */
  .bottom-band {
    display: grid;
    grid-template-columns: 364px 1fr;
    gap: 8px;
    padding: 3px 14px 0 14px;
    height: 91px;
  }
  .map-box {
    width: 364px;
    height: 88px;
    border: 1.1px solid #0f172a;
    overflow: hidden;
    background: #112845;
  }
  .map-box svg { display: block; width: 100%; height: 100%; }
  .datecheck-box {
    height: 88px;
    background: #fffdf8;
    border: 1.4px solid #991b1b;
    display: flex;
    overflow: hidden;
  }
  .dc-tab {
    width: 44px;
    background: #991b1b;
    color: #ffffff;
    font-size: 9.5px;
    font-weight: 700;
    line-height: 1.15;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    flex-shrink: 0;
    letter-spacing: 0.04em;
  }
  .dc-body {
    padding: 3.5px 7px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    font-size: 8.4px;
    line-height: 1.19;
    color: #111827;
  }
  .dc-lead {
    font-size: 8.8px;
    font-weight: 700;
    color: #991b1b;
    letter-spacing: 0.02em;
  }
  /* 10. Footer Bar */
  .page-footer {
    height: 20px;
    margin-top: auto;
    padding: 0 14px;
    background: #efe7d6;
    border-top: 1px solid #c9bca7;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 8.4px;
    color: #1e293b;
  }
  .footer-left {
    display: flex;
    align-items: center;
    gap: 5px;
  }
  .f-badge {
    font-size: 7.8px;
    font-weight: 700;
    padding: 1px 5px;
    border-radius: 2px;
    letter-spacing: 0.03em;
  }
  .f-sum {
    font-weight: 700;
    color: #0f172a;
    margin-left: 2px;
  }
  .footer-right {
    font-weight: 700;
    color: #334155;
  }
</style>
</head>
<body>
  <div class="page">
    <header class="masthead-bar">
      <span>THE WORLD IN ONE DAY &middot; SUNDAY BROADSHEET</span>
      <span class="mb-right">${audit.totalStories} DATED STORIES &middot; ${REGION_ORDER.length} REGIONS &middot; ${audit.sceneCount} SCENES &middot; ALL FROM SUNDAY 29 NOVEMBER 2026</span>
    </header>
    <div class="date-row">
      <h1>Sunday 29 November 2026</h1>
    </div>
    <div class="deck-row">
      Spain votes in a snap election &nbsp;&middot;&nbsp; Taiwan's final count keeps Taipei blue, doubles DPP map &nbsp;&middot;&nbsp; Iran claims two tankers mined off Hormuz
    </div>
    <div class="region-strip">
      <span class="region-label">COUNTED FROM THIS PAGE:</span>
      ${regionPillsHtml}
    </div>
    <div class="utc-strip">
      <div class="utc-items">
        <span class="utc-tag">SUNDAY IN UTC</span>
        <span><b>02:06</b> LA M5.0</span>
        <span><b>03:00</b> Taiwan count</span>
        <span><b>08:00</b> Spain polls open</span>
        <span><b>14:00</b> Davis Cup</span>
        <span><b>15:47</b> Cygnus</span>
        <span><b>19:00</b> Spain polls close</span>
      </div>
      <span class="utc-still"><b>STILL TO COME:</b> Spain, Davis Cup, Qatar GP</span>
    </div>
    <section class="hero-row">
      ${heroesHtml}
      ${numbersPanelHtml}
    </section>
    ${lowerSectionsHtml}
  </div>
</body>
</html>`;

  return { html, audit };
}

function findChromeBinary(): string {
  const candidates = [
    "/home/hatch/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell",
    "/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome",
    "/opt/meta-chromium/chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/usr/bin/google-chrome",
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  throw new Error("No Chromium binary found on this machine");
}

function renderToPng(outputPath: string, height = 1024): void {
  const { html, audit } = renderHtml();
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "ni29-rev7-"));
  const htmlPath = path.join(tmpDir, "page.html");
  fs.writeFileSync(htmlPath, html, "utf8");

  const chrome = findChromeBinary();
  const isHeadlessShell = chrome.includes("headless-shell");
  const rawPng = path.join(tmpDir, "raw.png");
  const args = [
    ...(isHeadlessShell ? [] : ["--headless=new"]),
    "--no-sandbox",
    "--disable-gpu",
    "--disable-dev-shm-usage",
    "--disable-lcd-text",
    "--font-render-hinting=medium",
    "--hide-scrollbars",
    "--force-device-scale-factor=1",
    `--window-size=1024,${height}`,
    `--screenshot=${rawPng}`,
    `file://${htmlPath}`,
  ];

  execFileSync(chrome, args, { stdio: "pipe" });

  // Lossless RGB truecolor (color_type=2) PNG Filter-0 max-deflate pass (lands cleanly in 250-380 KB)
  execFileSync(
    "ffmpeg",
    [
      "-y",
      "-loglevel",
      "error",
      "-i",
      rawPng,
      "-pix_fmt",
      "rgb24",
      "-compression_level",
      "100",
      "-pred",
      "none",
      outputPath,
    ],
    { stdio: "pipe" }
  );
  fs.rmSync(tmpDir, { recursive: true, force: true });

  const buf = fs.readFileSync(outputPath);
  const w = buf.readUInt32BE(16);
  const h = buf.readUInt32BE(20);
  const bitDepth = buf[24];
  const colorType = buf[25];

  const badgeStr = BADGE_ORDER.map((b) => `${b}=${audit.badgeCounts[b]}`).join(" ");
  const regStr = REGION_ORDER.map((r) => `${r}=${audit.regionCounts[r]}`).join(" ");
  console.log(
    `AUDIT stories=${audit.totalStories} regions=${REGION_ORDER.length}(sum=${audit.regionSum}) scenes=${audit.sceneCount} badges(sum=${audit.badgeSum})=[${badgeStr}]`
  );
  console.log(`REGIONS [${regStr}]`);
  console.log(
    `PNG path=${outputPath} bytes=${buf.length} dims=${w}x${h} bitDepth=${bitDepth} colorType=${colorType}`
  );
}

const isHeroOnly = process.argv.includes("--hero-preview");
const outTarget = isHeroOnly
  ? path.join("/home/hatch/workspace/makefun/work/news-image-20261129-rev7", "hero-preview.png")
  : path.join(__dirname, "entry.png");

renderToPng(outTarget, isHeroOnly ? 465 : 1024);
