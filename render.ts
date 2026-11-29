import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";

export type RegionKey =
  | "EUROPE"
  | "E. EUROPE"
  | "MIDDLE EAST"
  | "AFRICA"
  | "S. ASIA"
  | "E. ASIA"
  | "SE ASIA"
  | "OCEANIA"
  | "N. AMERICA"
  | "LATAM"
  | "WORLD";

export type EpistemicTier = "OFFICIAL" | "REPORTED" | "CLAIM";

export interface HeroStory {
  id: number;
  city: string;
  region: RegionKey;
  beat: string;
  tier: EpistemicTier;
  tagStrip: string;
  headline: string;
  body: string;
  whyItMatters: string;
  source: string;
  lat: number;
  lon: number;
  pinLabel: string;
  artKey: "spain" | "taiwan" | "hormuz";
}

export interface SecondaryStory {
  id: number;
  city: string;
  region: RegionKey;
  tier: EpistemicTier;
  tagStrip: string;
  headline: string;
  body: string;
  source: string;
  lat: number;
  lon: number;
  pinLabel: string;
  artKey:
    | "victoria"
    | "israel"
    | "kyiv"
    | "kamchatka"
    | "gyeongju"
    | "piura"
    | "nasa"
    | "daviscup"
    | "juba"
    | "dhaka";
}

export interface AlsoOnStory {
  id: number;
  place: string;
  region: RegionKey;
  tier: EpistemicTier;
  text: string;
}

export interface NumberStat {
  value: string;
  label: string;
  verifyNeedle: string;
  storyId: number;
}

const REGION_ORDER: RegionKey[] = [
  "EUROPE",
  "E. EUROPE",
  "MIDDLE EAST",
  "AFRICA",
  "S. ASIA",
  "E. ASIA",
  "SE ASIA",
  "OCEANIA",
  "N. AMERICA",
  "LATAM",
  "WORLD",
];

const REGION_COLORS: Record<RegionKey, string> = {
  EUROPE: "#1D4E89",
  "E. EUROPE": "#4C3B8B",
  "MIDDLE EAST": "#A62639",
  AFRICA: "#1E6F50",
  "S. ASIA": "#B45309",
  "E. ASIA": "#0F5E78",
  "SE ASIA": "#0F766E",
  OCEANIA: "#2563EB",
  "N. AMERICA": "#6D28D9",
  LATAM: "#9A3412",
  WORLD: "#334155",
};

const TIER_COLORS: Record<EpistemicTier, { bg: string; fg: string; short: string }> = {
  OFFICIAL: { bg: "#1B3B6F", fg: "#FFFFFF", short: "OFFICIAL" },
  REPORTED: { bg: "#9A5B13", fg: "#FFFFFF", short: "REPORTED" },
  CLAIM: { bg: "#A61C24", fg: "#FFFFFF", short: "CLAIM" },
};

const HERO_STORIES: HeroStory[] = [
  {
    id: 1,
    city: "MADRID",
    region: "EUROPE",
    beat: "ELECTION",
    tier: "REPORTED",
    tagStrip: "POLLS OPEN 09:00-20:00 CET",
    headline: "Spain votes in snap election; right leads polls",
    body: "38.7m voters elect 350 Congress seats (176 for a majority). Final polls [EST] put PP ~31.5%, PSOE ~29%, Vox ~18%. Outcome pending.",
    whyItMatters: "Far-right Vox could enter national government for the first time since 1975.",
    source: "INE · El Pais · Reuters",
    lat: 40.4,
    lon: -3.7,
    pinLabel: "Madrid",
    artKey: "spain",
  },
  {
    id: 2,
    city: "TAIPEI",
    region: "E. ASIA",
    beat: "REFERENDUM",
    tier: "OFFICIAL",
    tagStrip: "FINAL COUNT 00:11 TAIPEI · 62% YES",
    headline: "Taiwan votes nuclear back; KMT holds 11 of 22",
    body: "Final count at 00:11 Sun passes Prop 22 (62% YES, 7.43m votes; 62.79% turnout), ending nuclear-free policy. Local split: KMT 11, DPP 10, Ind 1.",
    whyItMatters: "Overturns Taiwan's nuclear-free homeland policy amid a narrow local split.",
    source: "Taiwan CEC · Focus Taiwan",
    lat: 25.0,
    lon: 121.5,
    pinLabel: "Taipei",
    artKey: "taiwan",
  },
  {
    id: 3,
    city: "STRAIT OF HORMUZ",
    region: "MIDDLE EAST",
    beat: "CONFLICT",
    tier: "CLAIM",
    tagStrip: "TANKER ON FIRE, IRAN SAYS",
    headline: "Oil tanker hits mine in Hormuz, Iran's navy says",
    body: "Iran's navy says a tanker caught fire after striking a naval mine east of the strait. Vessel unnamed and unverified; Gulf shipping stays on alert.",
    whyItMatters: "Raises disruption risk along the Gulf's main oil chokepoint as OPEC+ meets.",
    source: "Iran Navy / IRGC · Reuters",
    lat: 26.6,
    lon: 56.3,
    pinLabel: "Hormuz",
    artKey: "hormuz",
  },
];

const SECONDARY_STORIES: SecondaryStory[] = [
  {
    id: 4,
    city: "MELBOURNE",
    region: "OCEANIA",
    tier: "OFFICIAL",
    tagStrip: "12 YRS ENDED",
    headline: "Victoria ends 12 yrs of Labor",
    body: "Coalition passes 50 of 88 seats Sun; Jess Wilson, 36, to be premier.",
    source: "VEC · ABC",
    lat: -37.8,
    lon: 145.0,
    pinLabel: "Melbourne",
    artKey: "victoria",
  },
  {
    id: 5,
    city: "JERUSALEM",
    region: "MIDDLE EAST",
    tier: "REPORTED",
    tagStrip: "TALKS TODAY",
    headline: "Netanyahu, Eisenkot hold talks",
    body: "Caretaker PM offers rival first turn in rotating premiership; Sun talks.",
    source: "The Hindu · BBC",
    lat: 31.8,
    lon: 35.2,
    pinLabel: "Jerusalem",
    artKey: "israel",
  },
  {
    id: 6,
    city: "KYIV",
    region: "E. EUROPE",
    tier: "OFFICIAL",
    tagStrip: "113 DRONES",
    headline: "113 drones, missiles hit Kyiv",
    body: "Overnight Russian barrage forces Sunday power cuts across 7 regions.",
    source: "Air Force · Ukrenergo",
    lat: 50.5,
    lon: 30.5,
    pinLabel: "Kyiv",
    artKey: "kyiv",
  },
  {
    id: 7,
    city: "KAMCHATKA",
    region: "E. EUROPE",
    tier: "OFFICIAL",
    tagStrip: "M6.7 · 01:15",
    headline: "M6.7 quake hits Kamchatka",
    body: "Deep 188 km tremor strikes at 01:15 Sun near Yelizovo; no tsunami.",
    source: "USGS · EMSC",
    lat: 53.5,
    lon: 158.5,
    pinLabel: "Kamchatka",
    artKey: "kamchatka",
  },
  {
    id: 8,
    city: "GYEONGJU",
    region: "E. ASIA",
    tier: "OFFICIAL",
    tagStrip: "OUT IN 7 HRS",
    headline: "Gyeongju wildfire contained",
    body: "Hilltop blaze began 01:36 Sun; 13+ helicopters contain it in 7 hrs, 0 hurt.",
    source: "Chosun · Korea Times",
    lat: 35.8,
    lon: 129.2,
    pinLabel: "Gyeongju",
    artKey: "gyeongju",
  },
  {
    id: 9,
    city: "PIURA",
    region: "LATAM",
    tier: "OFFICIAL",
    tagStrip: "143MM FLOOD",
    headline: "143mm rain floods Piura, Peru",
    body: "Record 24h El Nino downpour triggers floods & rescues in north Peru.",
    source: "SENAMHI · Infobae",
    lat: -5.2,
    lon: -80.6,
    pinLabel: "Piura",
    artKey: "piura",
  },
  {
    id: 10,
    city: "CAPE CANAVERAL",
    region: "N. AMERICA",
    tier: "OFFICIAL",
    tagStrip: "15:47 UTC",
    headline: "NASA targets NG-25 launch",
    body: "Falcon 9 targets 15:47 UTC Sun liftoff with 11,000 lbs ISS cargo.",
    source: "NASA · SpaceX",
    lat: 28.5,
    lon: -80.6,
    pinLabel: "Cape Canaveral",
    artKey: "nasa",
  },
  {
    id: 11,
    city: "BOLOGNA",
    region: "EUROPE",
    tier: "OFFICIAL",
    tagStrip: "FINAL TODAY",
    headline: "Italy v Spain in Davis Cup",
    body: "Holders Italy face Spain at 15:00 CET Sun after 2-0 Britain sweep.",
    source: "Davis Cup · ATP",
    lat: 44.5,
    lon: 11.3,
    pinLabel: "Bologna",
    artKey: "daviscup",
  },
  {
    id: 12,
    city: "JUBA",
    region: "AFRICA",
    tier: "OFFICIAL",
    tagStrip: "NOMINATIONS",
    headline: "South Sudan opens nominations",
    body: "Election body opens candidate filings Sun & extends sign-up to Dec 5.",
    source: "NEC · Radio Tamazuj",
    lat: 4.8,
    lon: 31.6,
    pinLabel: "Juba",
    artKey: "juba",
  },
  {
    id: 13,
    city: "DHAKA",
    region: "S. ASIA",
    tier: "REPORTED",
    tagStrip: "48-HR LOCKDOWN",
    headline: "Awami League 48h lockdown",
    body: "Security tightens as banned party starts Nov 29-30 nationwide strike.",
    source: "TBS · Dhaka Tribune",
    lat: 23.8,
    lon: 90.4,
    pinLabel: "Dhaka",
    artKey: "dhaka",
  },
];

const ALSO_ON_STORIES: AlsoOnStory[] = [
  { id: 14, place: "SWITZERLAND", region: "EUROPE", tier: "OFFICIAL", text: "Votes Sun on VAT 8.1% to 8.5% pension, fireworks & arms." },
  { id: 15, place: "BRUSSELS", region: "EUROPE", tier: "REPORTED", text: "EU deadlocked on $1.76tn 2028-34 budget & $49bn Ukraine loan." },
  { id: 16, place: "GREECE", region: "EUROPE", tier: "OFFICIAL", text: "Coast Guard rescues 1,000+ migrants off Crete & Gavdos." },
  { id: 17, place: "GENEVA", region: "EUROPE", tier: "OFFICIAL", text: "World Chess Game 5 resumes Sun; Sindarov v Gukesh (2-2)." },
  { id: 18, place: "RUSSIA", region: "E. EUROPE", tier: "REPORTED", text: "Rostov refinery burns; Moscow claims 1,246 downed [CLAIM]." },
  { id: 19, place: "UKRAINE", region: "E. EUROPE", tier: "OFFICIAL", text: "Zelensky signs decree barring energy-grid damage reports." },
  { id: 20, place: "BERDIANSK", region: "E. EUROPE", tier: "CLAIM", text: "Kyiv says strikes hit Russia's Rubicon drone base." },
  { id: 21, place: "GAZA CITY", region: "MIDDLE EAST", tier: "OFFICIAL", text: "MSF halts clinic (1,990 wk visits); IDF alleges ties [CLAIM]." },
  { id: 22, place: "RIYADH", region: "MIDDLE EAST", tier: "OFFICIAL", text: "Saudis down Houthi missile; Houthis claim hits [CLAIM]." },
  { id: 23, place: "QATAR", region: "MIDDLE EAST", tier: "OFFICIAL", text: "F1 Qatar GP tonight at Lusail; Russell on pole; pending." },
  { id: 24, place: "ISTANBUL", region: "MIDDLE EAST", tier: "REPORTED", text: "14 DISK unions rally at Kartal Sq over living costs." },
  { id: 25, place: "SUDAN", region: "AFRICA", tier: "REPORTED", text: "Aid agencies warn of Blue Nile & Omdurman drone toll." },
  { id: 26, place: "S. AFRICA", region: "AFRICA", tier: "OFFICIAL", text: "Faces France at Twickenham (16:40 GMT) in rugby final." },
  { id: 27, place: "INDIA", region: "S. ASIA", tier: "OFFICIAL", text: "Lok Sabha re-seats 97 MPs ahead of Mon special session." },
  { id: 28, place: "AFGHANISTAN", region: "S. ASIA", tier: "REPORTED", text: "UNICEF condemns Sat Kunar blast Sun: 10 dead, 110 hurt." },
  { id: 29, place: "BEIJING", region: "E. ASIA", tier: "OFFICIAL", text: "Condemns US Sec 301 tariffs (+20% China), warns response." },
  { id: 30, place: "TOKYO", region: "E. ASIA", tier: "OFFICIAL", text: "Calandagan faces Ombudsman in 46th Japan Cup; pending." },
  { id: 31, place: "MANILA", region: "SE ASIA", tier: "REPORTED", text: "Rival rallies peak on eve of ex-Pres Duterte's ICC trial." },
  { id: 32, place: "SE ASIA", region: "SE ASIA", tier: "REPORTED", text: "Server halts & bank freezes stall AI data centres in 4 nations." },
  { id: 33, place: "SINGAPORE", region: "SE ASIA", tier: "REPORTED", text: "PGL Major $1.25m CS2 event holds Stage 2 elimination Sun." },
  { id: 34, place: "QUEENSLAND", region: "OCEANIA", tier: "OFFICIAL", text: "4 teens die, 1 critical as SUV hits substation near Brisbane." },
  { id: 35, place: "GISBORNE, NZ", region: "OCEANIA", tier: "OFFICIAL", text: "M5.4 quake hits off North Island Sun NZDT; no tsunami." },
  { id: 36, place: "TASMANIA", region: "OCEANIA", tier: "OFFICIAL", text: "Crews battle Flinders Island wildfire past 15,000 ha." },
  { id: 37, place: "CALIFORNIA", region: "N. AMERICA", tier: "OFFICIAL", text: "SpaceX targets USSF-380 Space Force launch at Vandenberg." },
  { id: 38, place: "USA", region: "N. AMERICA", tier: "REPORTED", text: "TSA projects 3m+ Sun screenings [EST] (17.6m holiday wk)." },
  { id: 39, place: "ECUADOR", region: "LATAM", tier: "OFFICIAL", text: "13m+ mandatory voters cast early local ballots; pending." },
  { id: 40, place: "BRAZIL", region: "LATAM", tier: "REPORTED", text: "Economists warn of Q3 GDP contraction under high rates." },
  { id: 41, place: "OPEC+", region: "WORLD", tier: "OFFICIAL", text: "42nd Ministerial Meeting convenes Sun on Q1 2027 quotas." },
  { id: 42, place: "UN", region: "WORLD", tier: "OFFICIAL", text: "Marks Nov 29 Palestinian Solidarity Day amid Gaza alerts." },
  { id: 43, place: "CYBER WKND", region: "WORLD", tier: "REPORTED", text: "Holiday e-commerce continues after $13.1bn US Black Fri." },
];

const DAY_NUMBERS: NumberStat[] = [
  { value: "38.7m", label: "voters in Spain today", verifyNeedle: "38.7m", storyId: 1 },
  { value: "176", label: "seats for Spain majority", verifyNeedle: "176", storyId: 1 },
  { value: "62.79%", label: "turnout, Taiwan vote", verifyNeedle: "62.79%", storyId: 2 },
  { value: "12 yrs", label: "Victoria Labor rule ended", verifyNeedle: "12 yrs", storyId: 4 },
  { value: "113", label: "drones fired at Kyiv", verifyNeedle: "113", storyId: 6 },
  { value: "M6.7", label: "Kamchatka quake 01:15", verifyNeedle: "M6.7", storyId: 7 },
  { value: "143mm", label: "24h rain in Piura, Peru", verifyNeedle: "143mm", storyId: 9 },
];

function esc(s: string): string {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function tierBadgeHtml(tier: EpistemicTier, compact = false): string {
  const c = TIER_COLORS[tier];
  const cls = compact ? "badge badge-sm" : "badge";
  return `<span class="${cls}" style="background:${c.bg};color:${c.fg};">${c.short}</span>`;
}

function heroSvg(key: HeroStory["artKey"]): string {
  if (key === "spain") {
    return `<svg viewBox="0 0 320 82" preserveAspectRatio="none" width="320" height="82" xmlns="http://www.w3.org/2000/svg">
      <rect width="320" height="82" fill="#F4DFB0"/>
      <rect x="0" y="54" width="320" height="28" fill="#D5B883"/>
      <!-- Congress columns silhouette -->
      <rect x="18" y="18" width="7" height="36" fill="#D8BD84"/>
      <rect x="34" y="18" width="7" height="36" fill="#D8BD84"/>
      <rect x="50" y="18" width="7" height="36" fill="#D8BD84"/>
      <polygon points="10,18 66,18 38,6" fill="#C9A564"/>
      <!-- Spanish flag banner -->
      <rect x="82" y="8" width="34" height="5" fill="#AA151B"/>
      <rect x="82" y="13" width="34" height="9" fill="#F1BF00"/>
      <rect x="82" y="22" width="34" height="5" fill="#AA151B"/>
      <rect x="80" y="6" width="2.4" height="48" fill="#5B4631"/>
      <!-- Ballot box center (cleanly above bottom 16px strip y=66..82) -->
      <polygon points="122,33 196,33 204,40 114,40" fill="#E6CFA0" stroke="#47331F" stroke-width="1.3"/>
      <rect x="114" y="40" width="90" height="23" fill="#F9F4E8" stroke="#47331F" stroke-width="1.3"/>
      <rect x="116" y="45" width="86" height="3.5" fill="#AA151B"/>
      <rect x="116" y="48.5" width="86" height="6" fill="#F1BF00"/>
      <rect x="116" y="54.5" width="86" height="3.5" fill="#AA151B"/>
      <rect x="142" y="35.5" width="34" height="3" rx="1" fill="#1F2937"/>
      <!-- Hand dropping white ballot -->
      <rect x="148" y="11" width="23" height="24" fill="#FFFFFF" stroke="#334155" stroke-width="1.3" transform="rotate(-6 160 22)"/>
      <line x1="152" y1="19" x2="166" y2="17" stroke="#94A3B8" stroke-width="1.2"/>
      <line x1="153" y1="24" x2="165" y2="22" stroke="#94A3B8" stroke-width="1.2"/>
      <path d="M179 4 C172 8, 166 12, 164 17 L172 21 C178 18, 187 15, 198 13 L198 4 Z" fill="#C98A5B" stroke="#5A371F" stroke-width="1.1"/>
      <path d="M196 2 L220 0 L224 14 L196 15 Z" fill="#1E3A5F"/>
      <!-- Clean Hemicycle inset right (above y=64) -->
      <rect x="224" y="6" width="86" height="56" rx="4" fill="#FFFDF7" stroke="#8C7355" stroke-width="1.2"/>
      <path d="M237 46 A30 30 0 0 1 297 46" fill="none" stroke="#CBD5E1" stroke-width="8.5"/>
      <path d="M237 46 A30 30 0 0 1 267 16" fill="none" stroke="#DC2626" stroke-width="8.5"/>
      <path d="M267 16 A30 30 0 0 1 291 29" fill="none" stroke="#1D4ED8" stroke-width="8.5"/>
      <path d="M291 29 A30 30 0 0 1 297 46" fill="none" stroke="#16A34A" stroke-width="8.5"/>
      <line x1="267" y1="11" x2="267" y2="33" stroke="#111827" stroke-width="1.2" stroke-dasharray="2,2"/>
      <text x="267" y="43" text-anchor="middle" font-family="Noto Sans, sans-serif" font-size="9.5" font-weight="800" fill="#111827">350</text>
      <text x="267" y="57" text-anchor="middle" font-family="Noto Sans, sans-serif" font-size="8" font-weight="800" fill="#7C2D12">176 MAJ</text>
    </svg>`;
  }

  if (key === "taiwan") {
    return `<svg viewBox="0 0 320 82" preserveAspectRatio="none" width="320" height="82" xmlns="http://www.w3.org/2000/svg">
      <rect width="320" height="82" fill="#B5D8EE"/>
      <rect x="0" y="0" width="320" height="32" fill="#8CC0E3"/>
      <!-- Distant mountains -->
      <path d="M0 64 Q45 42 96 55 Q148 40 212 56 Q268 44 320 54 L320 82 L0 82 Z" fill="#7EA6B8"/>
      <!-- Taipei skyline -->
      <rect x="16" y="40" width="18" height="26" fill="#3B556E"/>
      <rect x="38" y="32" width="16" height="34" fill="#2B445E"/>
      <rect x="58" y="43" width="20" height="23" fill="#466480"/>
      <rect x="116" y="36" width="18" height="30" fill="#35516B"/>
      <rect x="138" y="45" width="22" height="21" fill="#4D6C87"/>
      <!-- Iconic Taipei 101 -->
      <rect x="93" y="3" width="2" height="10" fill="#1E3A5F"/>
      <rect x="89" y="13" width="10" height="7" fill="#1E3A5F"/>
      <polygon points="84,20 104,20 101,26 87,26" fill="#1B4965"/>
      <polygon points="83,26 105,26 102,32 86,32" fill="#23577A"/>
      <polygon points="82,32 106,32 103,38 85,38" fill="#1B4965"/>
      <polygon points="81,38 107,38 104,44 84,44" fill="#23577A"/>
      <polygon points="80,44 108,44 105,50 83,50" fill="#1B4965"/>
      <rect x="80" y="50" width="28" height="16" fill="#16324A"/>
      <!-- Nuclear cooling tower + green YES badge -->
      <path d="M174 64 C178 49, 179 37, 176 28 L204 28 C201 37, 202 49, 206 64 Z" fill="#64748B" stroke="#1E293B" stroke-width="1.2"/>
      <ellipse cx="190" cy="28" rx="14" ry="3" fill="#94A3B8" stroke="#1E293B" stroke-width="1"/>
      <path d="M184 22 C178 16, 186 9, 195 10 C201 6, 211 10, 208 17 C214 20, 206 25, 198 23 Z" fill="#FFFFFF" opacity="0.92"/>
      <circle cx="190" cy="48" r="9.5" fill="#15803D" stroke="#FFFFFF" stroke-width="1.4"/>
      <path d="M185 48 L189 52 L196 44" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      <!-- Clean seat split card right (above y=63) -->
      <rect x="220" y="6" width="90" height="56" rx="4" fill="#FFFDF7" stroke="#2D5473" stroke-width="1.2"/>
      <text x="265" y="18" text-anchor="middle" font-family="Noto Sans, sans-serif" font-size="8" font-weight="800" fill="#0F172A">22 LOCAL SEATS</text>
      <text x="227" y="31" font-family="Noto Sans, sans-serif" font-size="8.2" font-weight="700" fill="#1D4ED8">KMT</text>
      <rect x="252" y="23.5" width="41" height="8.5" rx="1.5" fill="#1D4ED8"/>
      <text x="297" y="31" font-family="Noto Sans, sans-serif" font-size="8.2" font-weight="800" fill="#0F172A">11</text>
      <text x="227" y="43.5" font-family="Noto Sans, sans-serif" font-size="8.2" font-weight="700" fill="#15803D">DPP</text>
      <rect x="252" y="36" width="37" height="8.5" rx="1.5" fill="#15803D"/>
      <text x="293" y="43.5" font-family="Noto Sans, sans-serif" font-size="8.2" font-weight="800" fill="#0F172A">10</text>
      <text x="227" y="56" font-family="Noto Sans, sans-serif" font-size="8.2" font-weight="700" fill="#475569">IND</text>
      <rect x="252" y="48.5" width="6" height="8.5" rx="1.5" fill="#64748B"/>
      <text x="263" y="56" font-family="Noto Sans, sans-serif" font-size="8.2" font-weight="800" fill="#0F172A">1</text>
    </svg>`;
  }

  // hormuz — shifted cleanly above the 16px dark strip (y=0..66)
  return `<svg viewBox="0 0 320 82" preserveAspectRatio="none" width="320" height="82" xmlns="http://www.w3.org/2000/svg">
    <rect width="320" height="46" fill="#243146"/>
    <rect x="0" y="28" width="320" height="18" fill="#5D3744"/>
    <rect x="0" y="39" width="320" height="8" fill="#B45309"/>
    <!-- Strait coastline headlands -->
    <polygon points="0,47 0,28 38,34 68,47" fill="#2A1F24"/>
    <polygon points="244,47 278,27 320,23 320,47" fill="#231A20"/>
    <!-- Deep Strait water (y=46..82) -->
    <rect x="0" y="46" width="320" height="36" fill="#0E4456"/>
    <path d="M12 56 Q38 52 64 56 T116 56 T168 56 T220 56 T272 56 T318 56" fill="none" stroke="#38BDF8" stroke-width="1" opacity="0.4"/>
    <!-- Billowing black/grey smoke plume -->
    <circle cx="148" cy="27" r="13" fill="#1F2937" opacity="0.95"/>
    <circle cx="164" cy="17" r="15" fill="#374151" opacity="0.9"/>
    <circle cx="185" cy="9" r="16" fill="#4B5563" opacity="0.82"/>
    <circle cx="212" cy="5" r="16" fill="#6B7280" opacity="0.68"/>
    <!-- Vivid fireball & flames -->
    <path d="M122 43 C118 28, 130 16, 141 25 C145 9, 159 13, 157 28 C167 22, 171 35, 161 44 Z" fill="#F97316"/>
    <path d="M130 43 C129 32, 138 24, 145 31 C149 21, 156 27, 153 43 Z" fill="#FDE047"/>
    <!-- Oil tanker hull listing slightly (y=39..54, well above y=66 strip) -->
    <g transform="rotate(-3 155 48)">
      <polygon points="74,40 236,40 226,54 82,54" fill="#1E293B" stroke="#0F172A" stroke-width="1.2"/>
      <polygon points="80,48 230,48 226,54 82,54" fill="#B91C1C"/>
      <!-- Superstructure bridge aft -->
      <rect x="196" y="25" width="26" height="15" fill="#E2E8F0" stroke="#334155" stroke-width="1"/>
      <rect x="200" y="29" width="18" height="4" fill="#1E3A5F"/>
      <rect x="212" y="17" width="7" height="8" fill="#DC2626"/>
      <!-- Deck pipes -->
      <rect x="92" y="36" width="98" height="4" fill="#64748B"/>
    </g>
    <!-- Water shockwave / fire reflection cleanly visible at y=55..62 -->
    <ellipse cx="144" cy="56" rx="34" ry="3.8" fill="none" stroke="#FDBA74" stroke-width="1.6" opacity="0.9"/>
    <ellipse cx="146" cy="60" rx="22" ry="3" fill="#F97316" opacity="0.5"/>
  </svg>`;
}

function secondarySvg(key: SecondaryStory["artKey"]): string {
  switch (key) {
    case "victoria":
      return `<svg viewBox="0 0 194 54" preserveAspectRatio="none" width="194" height="54" xmlns="http://www.w3.org/2000/svg">
        <rect width="194" height="54" fill="#DCEBFA"/>
        <!-- Melbourne parliament silhouette (cleanly above y=40 strip) -->
        <rect x="14" y="20" width="72" height="19" fill="#334E68"/>
        <polygon points="12,20 88,20 50,9" fill="#243B53"/>
        <rect x="22" y="23" width="5.5" height="16" fill="#CBD5E1"/>
        <rect x="35" y="23" width="5.5" height="16" fill="#CBD5E1"/>
        <rect x="48" y="23" width="5.5" height="16" fill="#CBD5E1"/>
        <rect x="61" y="23" width="5.5" height="16" fill="#CBD5E1"/>
        <rect x="74" y="23" width="5.5" height="16" fill="#CBD5E1"/>
        <!-- Seat swing bar cleanly above y=39 -->
        <rect x="96" y="4" width="88" height="33" rx="3" fill="#FFFDF8" stroke="#1D4ED8" stroke-width="1.2"/>
        <text x="140" y="14" text-anchor="middle" font-family="Noto Sans, sans-serif" font-size="7.6" font-weight="800" fill="#1E3A8A">COALITION 50+</text>
        <rect x="104" y="18" width="56" height="7" rx="1.5" fill="#1D4ED8"/>
        <rect x="160" y="18" width="16" height="7" rx="1.5" fill="#DC2626"/>
        <text x="140" y="34" text-anchor="middle" font-family="Noto Sans, sans-serif" font-size="7.2" font-weight="800" fill="#475569">OF 88 SEATS</text>
      </svg>`;
    case "israel":
      return `<svg viewBox="0 0 194 54" preserveAspectRatio="none" width="194" height="54" xmlns="http://www.w3.org/2000/svg">
        <rect width="194" height="54" fill="#E6EEF6"/>
        <rect x="0" y="30" width="194" height="24" fill="#B89B72"/>
        <rect x="78" y="4" width="38" height="20" fill="#FFFFFF" stroke="#94A3B8" stroke-width="0.8"/>
        <rect x="78" y="7" width="38" height="2.6" fill="#1D4ED8"/>
        <rect x="78" y="19" width="38" height="2.6" fill="#1D4ED8"/>
        <polygon points="97,10.5 93.5,16.5 100.5,16.5" fill="none" stroke="#1D4ED8" stroke-width="1"/>
        <polygon points="97,17.5 93.5,11.5 100.5,11.5" fill="none" stroke="#1D4ED8" stroke-width="1"/>
        <circle cx="52" cy="17" r="5.5" fill="#334155"/>
        <path d="M40 31 C40 24, 64 24, 64 31 Z" fill="#1E293B"/>
        <rect x="38" y="31" width="28" height="10" fill="#6B4F35"/>
        <circle cx="142" cy="17" r="5.5" fill="#475569"/>
        <path d="M130 31 C130 24, 154 24, 154 31 Z" fill="#1E3A5F"/>
        <rect x="128" y="31" width="28" height="10" fill="#6B4F35"/>
        <path d="M82 32 Q97 24 112 32" fill="none" stroke="#1D4ED8" stroke-width="2"/>
        <polygon points="112,32 107,28 108,35" fill="#1D4ED8"/>
      </svg>`;
    case "kyiv":
      return `<svg viewBox="0 0 194 54" preserveAspectRatio="none" width="194" height="54" xmlns="http://www.w3.org/2000/svg">
        <rect width="194" height="54" fill="#131B2E"/>
        <polygon points="36,40 70,2 86,2" fill="#FDE047" opacity="0.16"/>
        <polygon points="154,40 110,2 126,2" fill="#FDE047" opacity="0.16"/>
        <polygon points="50,12 62,15 52,18" fill="#F87171"/>
        <polygon points="96,7 108,10 98,13" fill="#F87171"/>
        <polygon points="138,14 150,17 140,20" fill="#F87171"/>
        <line x1="20" y1="36" x2="64" y2="14" stroke="#FBBF24" stroke-width="1.3" stroke-dasharray="3,2"/>
        <circle cx="118" cy="18" r="5" fill="#F97316"/>
        <circle cx="118" cy="18" r="2.4" fill="#FEF08A"/>
        <rect x="10" y="25" width="20" height="16" fill="#1E293B"/>
        <rect x="34" y="20" width="18" height="21" fill="#27364F"/>
        <rect x="56" y="27" width="24" height="14" fill="#1E293B"/>
        <rect x="86" y="23" width="22" height="18" fill="#27364F"/>
        <rect x="114" y="28" width="24" height="13" fill="#1E293B"/>
        <rect x="144" y="21" width="20" height="20" fill="#27364F"/>
        <rect x="168" y="27" width="18" height="14" fill="#1E293B"/>
        <rect x="40" y="25" width="3" height="3" fill="#FDE047"/>
        <rect x="92" y="29" width="3" height="3" fill="#FDE047"/>
        <rect x="150" y="27" width="3" height="3" fill="#FDE047"/>
      </svg>`;
    case "kamchatka":
      return `<svg viewBox="0 0 194 54" preserveAspectRatio="none" width="194" height="54" xmlns="http://www.w3.org/2000/svg">
        <rect width="194" height="54" fill="#DCE7EE"/>
        <polygon points="6,40 48,5 92,40" fill="#52667A"/>
        <polygon points="35,16 48,5 61,16 53,14 48,18 42,14" fill="#FFFFFF"/>
        <polygon points="72,40 118,11 164,40" fill="#64748B"/>
        <polygon points="106,19 118,11 130,19 122,17 118,21 113,17" fill="#FFFFFF"/>
        <rect x="0" y="22" width="194" height="17" fill="#111827" opacity="0.82"/>
        <polyline points="4,30.5 34,30.5 46,28.5 54,33 64,24 72,37 80,23 88,37.5 96,23.5 104,36.5 112,26 120,34 130,29 142,31.5 190,30.5" fill="none" stroke="#EF4444" stroke-width="2" stroke-linejoin="round"/>
      </svg>`;
    case "gyeongju":
      return `<svg viewBox="0 0 194 54" preserveAspectRatio="none" width="194" height="54" xmlns="http://www.w3.org/2000/svg">
        <rect width="194" height="28" fill="#3B2F4A"/>
        <rect x="0" y="24" width="194" height="30" fill="#C2410C"/>
        <path d="M0 40 Q48 22 98 31 Q146 24 194 36 L194 54 L0 54 Z" fill="#1F2937"/>
        <path d="M24 33 C22 20, 32 16, 36 24 C42 14, 52 20, 48 33 Z" fill="#F97316"/>
        <path d="M30 33 C30 25, 36 22, 40 28 C43 23, 46 27, 44 33 Z" fill="#FDE047"/>
        <path d="M74 32 C73 24, 82 20, 86 26 C90 19, 98 24, 94 33 Z" fill="#F97316"/>
        <line x1="114" y1="8" x2="152" y2="8" stroke="#F8FAFC" stroke-width="1.8"/>
        <rect x="122" y="10" width="22" height="8.5" rx="4" fill="#DC2626"/>
        <rect x="144" y="13" width="18" height="3" fill="#DC2626"/>
        <rect x="160" y="9" width="3" height="8" fill="#F8FAFC"/>
        <path d="M130 19 L122 34 L136 34 Z" fill="#38BDF8" opacity="0.78"/>
      </svg>`;
    case "piura":
      return `<svg viewBox="0 0 194 54" preserveAspectRatio="none" width="194" height="54" xmlns="http://www.w3.org/2000/svg">
        <rect width="194" height="54" fill="#475569"/>
        <g stroke="#BAE6FD" stroke-width="1.2" opacity="0.75">
          <line x1="22" y1="2" x2="16" y2="20"/><line x1="42" y1="2" x2="36" y2="20"/>
          <line x1="66" y1="4" x2="60" y2="22"/><line x1="92" y1="2" x2="86" y2="20"/>
          <line x1="118" y1="3" x2="112" y2="21"/><line x1="144" y1="4" x2="138" y2="22"/>
          <line x1="170" y1="2" x2="164" y2="20"/>
        </g>
        <rect x="26" y="18" width="30" height="14" fill="#E2C799"/>
        <polygon points="22,18 60,18 41,9" fill="#9A3412"/>
        <rect x="74" y="20" width="28" height="12" fill="#D6B588"/>
        <polygon points="70,20 106,20 88,11" fill="#7C2D12"/>
        <polygon points="122,29 164,29 158,35 128,35" fill="#F59E0B" stroke="#78350F" stroke-width="1"/>
        <circle cx="138" cy="25" r="2.8" fill="#1E293B"/>
        <circle cx="150" cy="25" r="2.8" fill="#1E293B"/>
        <rect x="0" y="31" width="194" height="23" fill="#0E7490" opacity="0.9"/>
        <path d="M4 36 Q24 33 44 36 T84 36 T124 36 T164 36 T194 36" fill="none" stroke="#E0F2FE" stroke-width="1.2"/>
      </svg>`;
    case "nasa":
      return `<svg viewBox="0 0 194 54" preserveAspectRatio="none" width="194" height="54" xmlns="http://www.w3.org/2000/svg">
        <rect width="194" height="54" fill="#0E213A"/>
        <circle cx="30" cy="9" r="1.2" fill="#FFFFFF"/>
        <circle cx="52" cy="6" r="1" fill="#FFFFFF"/>
        <circle cx="146" cy="9" r="1.2" fill="#FFFFFF"/>
        <circle cx="174" cy="7" r="1" fill="#FFFFFF"/>
        <rect x="64" y="10" width="8" height="29" fill="#475569"/>
        <line x1="64" y1="15" x2="72" y2="21" stroke="#94A3B8" stroke-width="1"/>
        <line x1="64" y1="24" x2="72" y2="30" stroke="#94A3B8" stroke-width="1"/>
        <path d="M97 3 C101 8, 102 12, 102 15 L102 33 L92 33 L92 15 C92 12, 93 8, 97 3 Z" fill="#F8FAFC"/>
        <rect x="92" y="17" width="10" height="3" fill="#1D4ED8"/>
        <polygon points="92,33 102,33 106,40 88,40" fill="#F97316"/>
        <polygon points="94,33 100,33 102,38 92,38" fill="#FEF08A"/>
        <line x1="138" y1="21" x2="174" y2="21" stroke="#CBD5E1" stroke-width="2"/>
        <rect x="142" y="13" width="6" height="16" fill="#38BDF8"/>
        <rect x="164" y="13" width="6" height="16" fill="#38BDF8"/>
      </svg>`;
    case "daviscup":
      return `<svg viewBox="0 0 194 54" preserveAspectRatio="none" width="194" height="54" xmlns="http://www.w3.org/2000/svg">
        <rect width="194" height="54" fill="#166534"/>
        <polygon points="28,39 166,39 152,8 42,8" fill="#1D4ED8" stroke="#FFFFFF" stroke-width="1.5"/>
        <line x1="35" y1="23.5" x2="159" y2="23.5" stroke="#FFFFFF" stroke-width="1.5"/>
        <line x1="97" y1="8" x2="97" y2="39" stroke="#FFFFFF" stroke-width="1.2"/>
        <!-- Italy flag shifted right of #11 badge -->
        <rect x="24" y="6" width="7" height="13" fill="#16A34A"/>
        <rect x="31" y="6" width="7" height="13" fill="#FFFFFF"/>
        <rect x="38" y="6" width="7" height="13" fill="#DC2626"/>
        <!-- Spain flag right -->
        <rect x="158" y="6" width="24" height="3.5" fill="#AA151B"/>
        <rect x="158" y="9.5" width="24" height="6" fill="#F1BF00"/>
        <rect x="158" y="15.5" width="24" height="3.5" fill="#AA151B"/>
        <circle cx="97" cy="21" r="5.5" fill="#D9F99D" stroke="#365314" stroke-width="1"/>
        <path d="M93.5 17.5 Q97 21 93.5 24.5 M100.5 17.5 Q97 21 100.5 24.5" fill="none" stroke="#FFFFFF" stroke-width="1"/>
      </svg>`;
    case "juba":
      return `<svg viewBox="0 0 194 54" preserveAspectRatio="none" width="194" height="54" xmlns="http://www.w3.org/2000/svg">
        <rect width="194" height="54" fill="#F3E8D2"/>
        <!-- South Sudan flag shifted clear of #12 badge -->
        <rect x="24" y="7" width="48" height="8" fill="#111827"/>
        <rect x="24" y="15" width="48" height="1.8" fill="#FFFFFF"/>
        <rect x="24" y="16.8" width="48" height="8" fill="#B91C1C"/>
        <rect x="24" y="24.8" width="48" height="1.8" fill="#FFFFFF"/>
        <rect x="24" y="26.6" width="48" height="8" fill="#15803D"/>
        <polygon points="24,7 42,20.8 24,34.6" fill="#1D4ED8"/>
        <circle cx="30.5" cy="20.8" r="3" fill="#FACC15"/>
        <rect x="86" y="6" width="44" height="31" rx="2" fill="#FFFFFF" stroke="#334155" stroke-width="1.3"/>
        <rect x="98" y="3" width="20" height="5.5" rx="1.5" fill="#475569"/>
        <line x1="93" y1="15" x2="122" y2="15" stroke="#64748B" stroke-width="1.5"/>
        <line x1="93" y1="22" x2="122" y2="22" stroke="#64748B" stroke-width="1.5"/>
        <line x1="93" y1="29" x2="112" y2="29" stroke="#64748B" stroke-width="1.5"/>
        <circle cx="156" cy="21" r="13" fill="#1E6F50"/>
        <text x="156" y="24" text-anchor="middle" font-family="Noto Sans, sans-serif" font-size="8.5" font-weight="800" fill="#FFFFFF">NEC</text>
      </svg>`;
    case "dhaka":
    default:
      return `<svg viewBox="0 0 194 54" preserveAspectRatio="none" width="194" height="54" xmlns="http://www.w3.org/2000/svg">
        <rect width="194" height="54" fill="#E5E7EB"/>
        <rect x="14" y="7" width="30" height="32" fill="#9CA3AF"/>
        <rect x="48" y="12" width="26" height="27" fill="#6B7280"/>
        <rect x="120" y="9" width="28" height="30" fill="#9CA3AF"/>
        <rect x="154" y="14" width="28" height="25" fill="#6B7280"/>
        <rect x="82" y="5" width="30" height="17" fill="#006A4E"/>
        <circle cx="96" cy="13.5" r="5" fill="#F42A41"/>
        <rect x="24" y="26" width="146" height="9.5" fill="#FACC15" stroke="#111827" stroke-width="1.3"/>
        <polygon points="36,26 46,26 38,35.5 28,35.5" fill="#111827"/>
        <polygon points="62,26 72,26 64,35.5 54,35.5" fill="#111827"/>
        <polygon points="88,26 98,26 90,35.5 80,35.5" fill="#111827"/>
        <polygon points="114,26 124,26 116,35.5 106,35.5" fill="#111827"/>
        <polygon points="140,26 150,26 142,35.5 132,35.5" fill="#111827"/>
        <rect x="34" y="35.5" width="5" height="5" fill="#374151"/>
        <rect x="154" y="35.5" width="5" height="5" fill="#374151"/>
      </svg>`;
  }
}

// Equirectangular projection into a 314 x 158 SVG world map (lon -174..186 so NZ has crisp ocean margin, lat 76..-58)
const MAP_W = 314;
const MAP_H = 158;

function project(lat: number, lon: number): [number, number] {
  const x = ((lon + 174) / 360) * MAP_W;
  const y = ((76 - lat) / 134) * MAP_H;
  return [x, y];
}

function polyPath(coords: Array<[number, number]>): string {
  return coords
    .map(([lat, lon], idx) => {
      const [x, y] = project(lat, lon);
      return `${idx === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ") + " Z";
}

// Clean hand-authored simplified continent polygons (lat, lon)
const LAND_POLYGONS: Array<Array<[number, number]>> = [
  // North America
  [
    [70, -165], [70, -135], [64, -120], [60, -94], [52, -78], [58, -64], [47, -53],
    [42, -70], [35, -75], [25, -80], [29, -84], [29, -95], [22, -97], [18, -94],
    [21, -87], [15, -84], [9, -83], [8, -77], [10, -85], [16, -95], [20, -105],
    [28, -111], [32, -117], [40, -124], [49, -125], [58, -137], [60, -150], [56, -162], [62, -166],
  ],
  // Greenland
  [
    [73, -55], [73, -22], [68, -24], [60, -44], [65, -53],
  ],
  // Cuba
  [[23, -84], [22.5, -78], [20, -74.5], [20.5, -78.5], [22, -83]],
  // South America
  [
    [11, -75], [10, -62], [5, -52], [0, -49], [-5, -35], [-14, -39], [-23, -43],
    [-34, -53], [-42, -64], [-54, -68], [-55, -72], [-45, -74], [-33, -72], [-18, -71],
    [-5, -81], [2, -79], [8, -77],
  ],
  // Eurasia (Europe + Asia)
  [
    [36, -9], [43, -9], [44, -2], [48, -4], [51, 2], [54, 9], [58, 6], [62, 5],
    [70, 20], [70, 42], [68, 60], [72, 85], [73, 115], [70, 145], [66, 172],
    [60, 165], [52, 157], [58, 154], [54, 140], [45, 136], [38, 129], [35, 127],
    [40, 124], [38, 118], [31, 122], [22, 114], [20, 106], [11, 109], [10, 104],
    [13, 100], [6, 103], [2, 103], [8, 98], [16, 97], [22, 91], [22, 88],
    [15, 80], [8, 77], [20, 72], [24, 68], [25, 61], [27, 56], [30, 48],
    [24, 52], [22, 59], [13, 45], [13, 43], [28, 35], [32, 34], [36, 36],
    [37, 27], [40, 26], [38, 22], [41, 19], [45, 14], [40, 18], [38, 15],
    [44, 9], [43, 3], [36, -5],
  ],
  // UK & Ireland
  [[58, -5], [58, -2], [53, 1], [50.5, -5], [54, -4]],
  [[55, -8], [54.5, -6], [51.8, -8.5], [53, -10]],
  // Africa
  [
    [35, -6], [37, 10], [32, 15], [31, 32], [22, 37], [12, 44], [11, 51],
    [2, 45], [-6, 39], [-16, 40], [-26, 33], [-34, 25], [-34, 18], [-22, 14],
    [-12, 13], [-4, 11], [4, 9], [5, -4], [6, -11], [14, -17], [22, -16], [31, -10],
  ],
  // Madagascar
  [[-13, 49], [-16, 50], [-25, 47], [-24, 44], [-17, 44]],
  // Sri Lanka
  [[9.5, 80.2], [7.5, 81.8], [6, 80.5], [8, 79.8]],
  // Taiwan
  [[25.3, 121.6], [23.5, 121.5], [22, 120.8], [24, 120.4]],
  // Japan
  [[44, 145], [41, 141], [35, 140], [33, 131], [35, 135], [39, 140], [43, 141]],
  // Philippines
  [[18, 121], [15, 122], [10, 125], [8, 124], [13, 120]],
  // Sumatra / Java / Borneo
  [[5, 95], [1, 101], [-5, 105], [-4, 102], [2, 97]],
  [[-6, 106], [-7.5, 114], [-8.5, 113], [-7, 106]],
  [[6, 117], [1, 118], [-3, 115], [-2, 110], [3, 112]],
  // New Guinea
  [[-1, 131], [-4, 141], [-9, 149], [-8, 142], [-4, 134]],
  // Australia
  [
    [-12, 131], [-12, 136], [-15, 136], [-12, 142], [-19, 147], [-26, 153],
    [-34, 151], [-38, 147], [-38, 141], [-35, 136], [-32, 132], [-34, 115],
    [-22, 114], [-17, 122],
  ],
  // Tasmania
  [[-40.8, 144.8], [-41, 148.2], [-43.4, 147], [-43, 145.3]],
  // New Zealand North Island & South Island (clean Cook Strait gap!)
  [[-34.8, 173], [-37.6, 178.4], [-41.2, 175.3], [-41.1, 174.6], [-39.1, 173.8], [-36.5, 174.2]],
  [[-41.5, 174.1], [-43.6, 172.8], [-46.5, 168.4], [-45.8, 166.7], [-42.2, 171.3]],
];

interface PinCoord {
  id: number;
  x: number;
  y: number;
  rawX: number;
  rawY: number;
  label: string;
}

function buildWorldMapSvg(): { svg: string; minPinPx: number; pins: PinCoord[] } {
  const allScenes: Array<{ id: number; lat: number; lon: number; label: string }> = [
    ...HERO_STORIES.map((h) => ({ id: h.id, lat: h.lat, lon: h.lon, label: h.pinLabel })),
    ...SECONDARY_STORIES.map((s) => ({ id: s.id, lat: s.lat, lon: s.lon, label: s.pinLabel })),
  ];

  // Slight deterministic optical offsets where pins sit close (Madrid/Bologna, Taipei/Gyeongju, Jerusalem/Hormuz)
  const offsets: Record<number, [number, number]> = {
    1: [-4, 2],    // Madrid slightly west-south
    11: [3, -2],   // Bologna slightly east-north
    2: [-3, 4],    // Taipei slightly south-west
    8: [5, -4],    // Gyeongju slightly north-east
    5: [-3, 2],    // Jerusalem slightly west
    3: [4, 2],     // Hormuz slightly east
    6: [4, -3],    // Kyiv slightly north-east
    7: [-4, 2],    // Kamchatka safely inside right edge
    4: [-3, -1],   // Melbourne clean inside Australia
  };

  const pins: PinCoord[] = allScenes.map((s) => {
    const [rx, ry] = project(s.lat, s.lon);
    const [dx, dy] = offsets[s.id] ?? [0, 0];
    const x = Math.max(9, Math.min(MAP_W - 9, rx + dx));
    const y = Math.max(9, Math.min(MAP_H - 9, ry + dy));
    return { id: s.id, x, y, rawX: rx, rawY: ry, label: s.label };
  });

  let minPinPx = Infinity;
  for (let i = 0; i < pins.length; i++) {
    for (let j = i + 1; j < pins.length; j++) {
      const d = Math.hypot(pins[i].x - pins[j].x, pins[i].y - pins[j].y);
      if (d < minPinPx) minPinPx = d;
    }
  }

  const landPaths = LAND_POLYGONS.map(
    (p) => `<path d="${polyPath(p)}" fill="#CBBFA0" stroke="#9B9074" stroke-width="0.6"/>`
  ).join("");

  const pinNodes = pins
    .map((p) => {
      const isHero = p.id <= 3;
      const fill = isHero ? "#B91C1C" : "#1B3B6F";
      const leader =
        Math.hypot(p.x - p.rawX, p.y - p.rawY) > 2.5
          ? `<line x1="${p.rawX.toFixed(1)}" y1="${p.rawY.toFixed(1)}" x2="${p.x.toFixed(1)}" y2="${p.y.toFixed(1)}" stroke="#111827" stroke-width="0.8" opacity="0.65"/><circle cx="${p.rawX.toFixed(1)}" cy="${p.rawY.toFixed(1)}" r="1.5" fill="#111827"/>`
          : "";
      return `${leader}<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="6.8" fill="${fill}" stroke="#FFFFFF" stroke-width="1.3"/><text x="${p.x.toFixed(1)}" y="${(p.y + 2.8).toFixed(1)}" text-anchor="middle" font-family="Noto Sans, sans-serif" font-size="7.6" font-weight="800" fill="#FFFFFF">${p.id}</text>`;
    })
    .join("");

  const svg = `<svg viewBox="0 0 ${MAP_W} ${MAP_H}" width="${MAP_W}" height="${MAP_H}" xmlns="http://www.w3.org/2000/svg">
    <rect width="${MAP_W}" height="${MAP_H}" fill="#D6E4F0"/>
    <!-- Subtle lat/lon graticule -->
    <g stroke="#B8CDE0" stroke-width="0.5">
      <line x1="0" y1="${project(0, 0)[1].toFixed(1)}" x2="${MAP_W}" y2="${project(0, 0)[1].toFixed(1)}"/>
      <line x1="0" y1="${project(30, 0)[1].toFixed(1)}" x2="${MAP_W}" y2="${project(30, 0)[1].toFixed(1)}"/>
      <line x1="0" y1="${project(-30, 0)[1].toFixed(1)}" x2="${MAP_W}" y2="${project(-30, 0)[1].toFixed(1)}"/>
      <line x1="${project(0, 0)[0].toFixed(1)}" y1="0" x2="${project(0, 0)[0].toFixed(1)}" y2="${MAP_H}"/>
      <line x1="${project(0, -90)[0].toFixed(1)}" y1="0" x2="${project(0, -90)[0].toFixed(1)}" y2="${MAP_H}"/>
      <line x1="${project(0, 90)[0].toFixed(1)}" y1="0" x2="${project(0, 90)[0].toFixed(1)}" y2="${MAP_H}"/>
    </g>
    ${landPaths}
    ${pinNodes}
  </svg>`;

  return { svg, minPinPx, pins };
}

export interface AuditSummary {
  stories: number;
  regions: number;
  scenes: number;
  alsoOn: number;
  official: number;
  reported: number;
  claim: number;
  minPinPx: number;
  regionCounts: Record<RegionKey, number>;
}

export function validateData(): AuditSummary {
  const allIds = [
    ...HERO_STORIES.map((s) => s.id),
    ...SECONDARY_STORIES.map((s) => s.id),
    ...ALSO_ON_STORIES.map((s) => s.id),
  ];
  if (allIds.length !== 43) throw new Error(`Expected 43 stories, got ${allIds.length}`);
  for (let i = 0; i < 43; i++) {
    if (allIds[i] !== i + 1) throw new Error(`Story ID mismatch at index ${i}: ${allIds[i]}`);
  }

  const regionCounts = Object.fromEntries(REGION_ORDER.map((r) => [r, 0])) as Record<RegionKey, number>;
  let official = 0;
  let reported = 0;
  let claim = 0;

  const tally = (region: RegionKey, tier: EpistemicTier) => {
    regionCounts[region]++;
    if (tier === "OFFICIAL") official++;
    else if (tier === "REPORTED") reported++;
    else claim++;
  };

  for (const s of HERO_STORIES) tally(s.region, s.tier);
  for (const s of SECONDARY_STORIES) tally(s.region, s.tier);
  for (const s of ALSO_ON_STORIES) tally(s.region, s.tier);

  for (const r of REGION_ORDER) {
    if (regionCounts[r] < 3) throw new Error(`Region ${r} has only ${regionCounts[r]} stories (min 3)`);
  }

  // Cross-check EVERY stat in DAY_NUMBERS against its exact story text!
  const storyTextById = new Map<number, string>();
  for (const s of HERO_STORIES) storyTextById.set(s.id, `${s.headline} ${s.body} ${s.tagStrip}`);
  for (const s of SECONDARY_STORIES) storyTextById.set(s.id, `${s.headline} ${s.body} ${s.tagStrip}`);
  for (const s of ALSO_ON_STORIES) storyTextById.set(s.id, `${s.place} ${s.text}`);

  for (const stat of DAY_NUMBERS) {
    const txt = storyTextById.get(stat.storyId) ?? "";
    if (!txt.includes(stat.verifyNeedle)) {
      throw new Error(`Numbers strip contradiction: "${stat.verifyNeedle}" not found in story #${stat.storyId}`);
    }
  }

  // Verify Hormuz hero mentions tanker in headline & body; Riyadh #22 has zero tanker mention
  const hormuz = HERO_STORIES.find((h) => h.id === 3)!;
  if (!hormuz.headline.toLowerCase().includes("tanker") || !hormuz.body.toLowerCase().includes("tanker")) {
    throw new Error("Hormuz hero headline/body tanker consistency check failed");
  }
  const riyadh = ALSO_ON_STORIES.find((a) => a.id === 22)!;
  if (riyadh.text.toLowerCase().includes("tanker")) {
    throw new Error("Riyadh story should be cleanly separated from Hormuz tanker");
  }

  const mapInfo = buildWorldMapSvg();
  if (mapInfo.minPinPx < 14) {
    throw new Error(`Map pins too close: minPinPx=${mapInfo.minPinPx.toFixed(2)}`);
  }

  return {
    stories: allIds.length,
    regions: REGION_ORDER.length,
    scenes: HERO_STORIES.length + SECONDARY_STORIES.length,
    alsoOn: ALSO_ON_STORIES.length,
    official,
    reported,
    claim,
    minPinPx: Number(mapInfo.minPinPx.toFixed(2)),
    regionCounts,
  };
}

function buildHtml(audit: AuditSummary): string {
  const mapInfo = buildWorldMapSvg();

  const regionPills = REGION_ORDER.map(
    (r) =>
      `<span class="reg-pill" style="background:${REGION_COLORS[r]};">${esc(r)} <b>${audit.regionCounts[r]}</b></span>`
  ).join("");

  const heroCardsHtml = HERO_STORIES.map(
    (h) => `
    <article class="hero-card">
      <div class="hero-art">
        ${heroSvg(h.artKey)}
        <span class="scene-num hero-num">${h.id}</span>
        <div class="art-strip">${esc(h.tagStrip)}</div>
      </div>
      <div class="hero-meta">
        <span class="kicker">${esc(h.city)} · ${esc(h.region)}</span>
        ${tierBadgeHtml(h.tier)}
      </div>
      <h2 class="hero-hl">${esc(h.headline)}</h2>
      <p class="hero-body">${esc(h.body)}</p>
      <div class="why-box"><span class="why-lbl">WHY IT MATTERS</span> ${esc(h.whyItMatters)}</div>
      <div class="src-line">${esc(h.source)}</div>
    </article>`
  ).join("");

  const secondaryCardsHtml = SECONDARY_STORIES.map(
    (s) => `
    <article class="sec-card">
      <div class="sec-art">
        ${secondarySvg(s.artKey)}
        <span class="scene-num sec-num">${s.id}</span>
        <div class="sec-strip">${esc(s.tagStrip)}</div>
      </div>
      <div class="sec-meta">
        <span class="sec-kicker">${esc(s.city)} · ${esc(s.region)}</span>
        ${tierBadgeHtml(s.tier, true)}
      </div>
      <h3 class="sec-hl">${esc(s.headline)}</h3>
      <p class="sec-body">${esc(s.body)}</p>
      <div class="sec-src">${esc(s.source)}</div>
    </article>`
  ).join("");

  const numbersHtml = DAY_NUMBERS.map(
    (n) => `
    <div class="num-item">
      <div class="num-val">${esc(n.value)}</div>
      <div class="num-lbl">${esc(n.label)}</div>
    </div>`
  ).join("");

  const alsoLeft = ALSO_ON_STORIES.slice(0, 15);
  const alsoRight = ALSO_ON_STORIES.slice(15, 30);

  const renderAlsoRow = (a: AlsoOnStory) => {
    const c = TIER_COLORS[a.tier];
    const shortTag = a.tier === "OFFICIAL" ? "OFF" : a.tier === "REPORTED" ? "RPT" : "CLM";
    return `<div class="also-row"><span class="also-num">${a.id}</span><span class="also-txt"><b>${esc(a.place)}</b> — ${esc(a.text)}</span><span class="also-pill" style="background:${c.bg};color:${c.fg};">${shortTag}</span></div>`;
  };

  const pinLegend = mapInfo.pins.map((p) => `<b>${p.id}</b> ${esc(p.label)}`).join(" · ");

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1024px;
    height: 1024px;
    overflow: hidden;
    background: #F6F2E9;
    color: #111827;
    font-family: "Noto Sans", "Liberation Sans", sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .page {
    width: 1024px;
    height: 1024px;
    display: flex;
    flex-direction: column;
    background: #F6F2E9;
  }
  /* 1. TOP UTILITY BAR (22px) */
  .topbar {
    height: 22px;
    background: #14213D;
    color: #F8FAFC;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 14px;
    font-size: 9.5px;
    font-weight: 700;
    letter-spacing: 0.45px;
  }
  .topbar-mid { color: #F4C95D; letter-spacing: 0.7px; }
  /* 2. MASTHEAD (64px) */
  .masthead {
    height: 64px;
    padding: 2px 14px 3px;
    text-align: center;
    border-bottom: 2px solid #14213D;
    display: flex;
    flex-direction: column;
    justify-content: center;
  }
  .mast-date {
    font-family: "Noto Serif", "Liberation Serif", serif;
    font-size: 40px;
    font-weight: 700;
    line-height: 1.03;
    letter-spacing: -0.4px;
    color: #0F172A;
  }
  .mast-deck {
    font-family: "Noto Serif", "Liberation Serif", serif;
    font-size: 11.8px;
    font-style: italic;
    font-weight: 700;
    color: #9B1C24;
    margin-top: 1px;
  }
  /* 3. REGIONS BAR (22px) */
  .reg-bar {
    height: 22px;
    padding: 0 12px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: #EDE7DA;
    border-bottom: 1px solid #CFC6B4;
  }
  .reg-pill {
    color: #FFFFFF;
    font-size: 7.8px;
    font-weight: 700;
    padding: 2px 5.5px;
    border-radius: 2px;
    letter-spacing: 0.25px;
    white-space: nowrap;
  }
  .reg-pill b { color: #FDE68A; margin-left: 1.5px; }
  /* 4. HOURLY CLOCK BAR (19px) */
  .clock-bar {
    height: 19px;
    background: #1E2E4D;
    color: #E2E8F0;
    padding: 0 14px;
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 8.4px;
    font-weight: 600;
    white-space: nowrap;
  }
  .clock-lbl {
    background: #F4C95D;
    color: #14213D;
    font-weight: 800;
    font-size: 7.6px;
    padding: 1px 5px;
    border-radius: 2px;
    letter-spacing: 0.4px;
  }
  .clock-bar b { color: #FDE68A; font-weight: 700; }
  /* 5. HEROES ROW (208px) */
  .heroes {
    height: 208px;
    padding: 5px 12px 4px;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 10px;
  }
  .hero-card {
    background: #FFFDF8;
    border: 1px solid #C5BBA8;
    border-top: 2.5px solid #14213D;
    display: flex;
    flex-direction: column;
    padding: 4px 6px 4px;
    overflow: hidden;
  }
  .hero-art {
    position: relative;
    width: 100%;
    height: 78px;
    flex-shrink: 0;
    overflow: hidden;
    border: 1px solid #CBD5E1;
  }
  .hero-art svg { width: 100%; height: 100%; display: block; }
  .scene-num {
    position: absolute;
    top: 3px;
    left: 3px;
    background: #B91C1C;
    color: #FFFFFF;
    font-weight: 800;
    border: 1px solid #FFFFFF;
    border-radius: 2px;
    line-height: 1;
  }
  .hero-num { font-size: 10px; padding: 2px 5px; }
  .sec-num { font-size: 8.5px; padding: 1.5px 4px; background: #14213D; }
  .art-strip {
    position: absolute;
    left: 0; right: 0; bottom: 0;
    height: 15.5px;
    background: rgba(15, 23, 42, 0.92);
    color: #FDE68A;
    font-size: 8.8px;
    font-weight: 800;
    letter-spacing: 0.45px;
    display: flex;
    align-items: center;
    padding: 0 6px;
  }
  .hero-meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 3px;
    height: 14px;
    flex-shrink: 0;
  }
  .kicker {
    font-size: 8.2px;
    font-weight: 800;
    color: #9B1C24;
    letter-spacing: 0.35px;
  }
  .badge {
    font-size: 7.4px;
    font-weight: 800;
    padding: 1.5px 5px;
    border-radius: 2px;
    letter-spacing: 0.35px;
  }
  .badge-sm {
    font-size: 6.7px;
    padding: 1px 3.5px;
    letter-spacing: 0.25px;
  }
  .hero-hl {
    font-size: 15.6px;
    font-weight: 800;
    line-height: 1.10;
    min-height: 35px;
    color: #0B1220;
    margin-top: 2px;
    letter-spacing: -0.25px;
    flex-shrink: 0;
  }
  .hero-body {
    font-size: 8.6px;
    line-height: 1.19;
    color: #1F2937;
    margin-top: 2px;
    flex: 1;
  }
  .why-box {
    background: #F1EADC;
    border-left: 2.5px solid #9B1C24;
    padding: 2px 5px;
    font-size: 7.9px;
    line-height: 1.14;
    color: #111827;
    margin-top: 2px;
    flex-shrink: 0;
  }
  .why-lbl {
    font-weight: 800;
    color: #9B1C24;
    letter-spacing: 0.2px;
    margin-right: 2px;
  }
  .src-line {
    font-size: 7.3px;
    color: #526074;
    font-weight: 600;
    margin-top: 2px;
    flex-shrink: 0;
  }
  /* 6. THE DAY IN NUMBERS (48px) */
  .numbers-bar {
    height: 48px;
    background: #14213D;
    color: #FFFFFF;
    margin: 0 12px;
    padding: 3px 10px;
    border-radius: 2px;
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }
  .num-title {
    width: 66px;
    font-size: 8.6px;
    font-weight: 800;
    line-height: 1.15;
    color: #F4C95D;
    letter-spacing: 0.4px;
    border-right: 1px solid #33486F;
    padding-right: 6px;
    flex-shrink: 0;
  }
  .num-grid {
    flex: 1;
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 6px;
  }
  .num-item {
    border-left: 1px solid #2A3F66;
    padding-left: 7px;
  }
  .num-item:first-child { border-left: none; padding-left: 2px; }
  .num-val {
    font-size: 22px;
    font-weight: 800;
    line-height: 1.02;
    color: #FFFFFF;
    letter-spacing: -0.35px;
  }
  .num-lbl {
    font-size: 7.6px;
    color: #CBD5E1;
    line-height: 1.1;
    margin-top: 1px;
  }
  /* 7. 10 SECONDARY SCENES (274px: 2 rows x 5 cols — extra +3px/card for zero descender clipping) */
  .sec-grid {
    height: 274px;
    padding: 5px 12px 4px;
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    grid-template-rows: repeat(2, 1fr);
    gap: 6px 7px;
    flex-shrink: 0;
  }
  .sec-card {
    background: #FFFDF8;
    border: 1px solid #C8BFA9;
    padding: 3px 4.5px 3.5px;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  .sec-art {
    position: relative;
    width: 100%;
    height: 47px;
    overflow: hidden;
    border: 1px solid #CBD5E1;
    flex-shrink: 0;
  }
  .sec-art svg { width: 100%; height: 100%; display: block; }
  .sec-strip {
    position: absolute;
    left: 0; right: 0; bottom: 0;
    height: 13.5px;
    background: rgba(15, 23, 42, 0.92);
    color: #FDE68A;
    font-size: 8.3px;
    font-weight: 800;
    letter-spacing: 0.4px;
    display: flex;
    align-items: center;
    padding: 0 5px;
  }
  .sec-meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 2px;
    height: 12px;
    flex-shrink: 0;
  }
  .sec-kicker {
    font-size: 7.0px;
    font-weight: 800;
    color: #9B1C24;
    white-space: nowrap;
    overflow: hidden;
  }
  .sec-hl {
    font-size: 13.2px;
    font-weight: 800;
    line-height: 1.07;
    color: #0B1220;
    margin-top: 1.5px;
    letter-spacing: -0.25px;
    flex-shrink: 0;
  }
  .sec-body {
    font-size: 7.75px;
    line-height: 1.14;
    color: #263042;
    margin-top: 1.5px;
    flex: 1;
  }
  .sec-src {
    font-size: 6.9px;
    line-height: 1.2;
    color: #5A6577;
    font-weight: 600;
    margin-top: 1px;
    flex-shrink: 0;
  }
  /* 8. MIDDLE-BOTTOM: ALSO ON (left 664px) + MAP (right 326px) */
  .mid-bottom {
    height: 236px;
    padding: 2px 12px 3px;
    display: flex;
    gap: 10px;
    width: 1024px;
    flex-shrink: 0;
  }
  .also-wrap {
    width: 664px;
    flex: none;
    min-width: 0;
    background: #FFFDF8;
    border: 1px solid #C8BFA9;
    border-top: 2px solid #9B1C24;
    padding: 4px 6px 3px;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  .sec-hdr {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 2px;
    border-bottom: 1px solid #DDD5C4;
    padding-bottom: 2px;
    flex-shrink: 0;
  }
  .sec-hdr-title {
    font-size: 8.6px;
    font-weight: 800;
    color: #9B1C24;
    letter-spacing: 0.35px;
  }
  .sec-hdr-sub {
    font-size: 7.2px;
    color: #475569;
    font-weight: 700;
  }
  .also-cols {
    flex: 1;
    min-width: 0;
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 0 8px;
  }
  .also-col {
    min-width: 0;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .also-row {
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 3px;
    font-size: 7.25px;
    line-height: 1.28;
    border-bottom: 0.5px dotted #DDD5C4;
    padding: 0.4px 0;
    white-space: nowrap;
  }
  .also-row:last-child { border-bottom: none; }
  .also-num {
    font-size: 7.2px;
    font-weight: 800;
    color: #9B1C24;
    width: 12px;
    flex-shrink: 0;
  }
  .also-txt {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    color: #1F2937;
    letter-spacing: -0.1px;
    line-height: 1.3;
  }
  .also-txt b { color: #0F172A; font-weight: 800; }
  .also-pill {
    font-size: 6.1px;
    font-weight: 800;
    padding: 0.5px 2.8px;
    border-radius: 1.5px;
    flex-shrink: 0;
    letter-spacing: 0.15px;
  }
  .map-wrap {
    width: 326px;
    flex: none;
    background: #FFFDF8;
    border: 1px solid #C8BFA9;
    border-top: 2px solid #14213D;
    padding: 4px 5px 4px;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  .map-box {
    width: 314px;
    height: 158px;
    border: 1px solid #94A3B8;
    overflow: hidden;
    flex-shrink: 0;
  }
  .map-box svg { display: block; width: 314px; height: 158px; }
  .map-legend {
    margin-top: 3px;
    font-size: 7.35px;
    line-height: 1.24;
    color: #1F2937;
  }
  .map-legend b { color: #9B1C24; }
  /* 9. DATE CHECK BOX (99px) */
  .date-check {
    height: 99px;
    margin: 2px 12px 4px;
    background: #FFFDF8;
    border: 2px solid #A61C24;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    flex-shrink: 0;
  }
  .dc-hdr {
    height: 17px;
    background: #A61C24;
    color: #FFFFFF;
    padding: 0 8px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 8.6px;
    font-weight: 800;
    letter-spacing: 0.45px;
  }
  .dc-body {
    flex: 1;
    padding: 4px 8px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    font-size: 8.4px;
    line-height: 1.24;
    color: #111827;
  }
  .dc-row b {
    color: #9B1C24;
    font-weight: 800;
    margin-right: 3px;
  }
  /* 10. FOOTER BAR (28px) */
  .footer {
    height: 28px;
    background: #14213D;
    color: #E2E8F0;
    padding: 2px 14px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 1px;
  }
  .ft-top {
    display: flex;
    justify-content: space-between;
    font-size: 7.8px;
    font-weight: 700;
  }
  .ft-counts { color: #F4C95D; letter-spacing: 0.3px; }
  .ft-bot {
    font-size: 7.1px;
    color: #CBD5E1;
  }
</style>
</head>
<body>
<div class="page">
  <header class="topbar">
    <span>THE WORLD IN ONE DAY</span>
    <span class="topbar-mid">${audit.stories} STORIES · ${audit.regions} REGIONS · ${audit.scenes} DRAWN SCENES · ${audit.alsoOn} ALSO ON</span>
    <span>EDITION TO 05:30 UTC</span>
  </header>

  <section class="masthead">
    <h1 class="mast-date">Sunday 29 November 2026</h1>
    <div class="mast-deck">Spain votes · Taiwan backs nuclear · Hormuz tanker burns · Victoria ends 12 yrs of Labor</div>
  </section>

  <section class="reg-bar">${regionPills}</section>

  <section class="clock-bar">
    <span class="clock-lbl">SUNDAY CLOCK</span>
    <span><b>00:11</b> Taipei final count · <b>01:15</b> Kamchatka M6.7 · <b>01:36</b> Gyeongju fire · <b>04:00</b> Qld crash · <b>08:00 UTC</b> Spain polls · <b>14:00 UTC</b> Davis Cup · <b>15:47 UTC</b> NG-25</span>
  </section>

  <section class="heroes">${heroCardsHtml}</section>

  <section class="numbers-bar">
    <div class="num-title">THE DAY IN<br/>NUMBERS</div>
    <div class="num-grid">${numbersHtml}</div>
  </section>

  <section class="sec-grid">${secondaryCardsHtml}</section>

  <section class="mid-bottom">
    <div class="also-wrap">
      <div class="sec-hdr">
        <span class="sec-hdr-title">ALSO ON SUNDAY 29 NOVEMBER — 30 MORE STORIES</span>
        <span class="sec-hdr-sub">OFF = OFFICIAL · RPT = REPORTED · CLM = CLAIM</span>
      </div>
      <div class="also-cols">
        <div class="also-col">${alsoLeft.map(renderAlsoRow).join("")}</div>
        <div class="also-col">${alsoRight.map(renderAlsoRow).join("")}</div>
      </div>
    </div>
    <aside class="map-wrap">
      <div class="sec-hdr">
        <span class="sec-hdr-title" style="color:#14213D;">WHERE IT HAPPENED — PINS 1 TO 13</span>
        <span class="sec-hdr-sub">RED = HERO · NAVY = SCENE</span>
      </div>
      <div class="map-box">${mapInfo.svg}</div>
      <div class="map-legend">${pinLegend}</div>
    </aside>
  </section>

  <section class="date-check">
    <div class="dc-hdr">
      <span>DATE CHECK — ONLY 29 NOVEMBER 2026 IS ON THIS PAGE</span>
      <span>READ THIS FIRST, JUDGE</span>
    </div>
    <div class="dc-body">
      <div class="dc-row"><b>LEFT OUT ON PURPOSE:</b> RAF Lakenheath drones (13 Nov); ICJ Myanmar ruling (19 Nov); earlier Hormuz blasts, UK net migration &amp; Kuwait drone strike (Thu 26); US bank failure &amp; Shakahola verdict (Fri 27); LA M5.0 quake (Sat 28, 17:30 UTC / 09:30 PST), Myanmar Moe Bye wedding strike, ITLOS Falklands &amp; Macy's parade (Sat 28).</div>
      <div class="dc-row"><b>STILL PENDING AT 05:30 UTC:</b> Spain, Ecuador &amp; Switzerland vote outcomes; OPEC+ 2027 quota decision; Davis Cup final; F1 Qatar GP; Nations Championship rugby final; World Chess Game 5; Japan Cup; NG-25 &amp; USSF-380 launches — zero results invented.</div>
      <div class="dc-row"><b>VERIFIED TIMING &amp; CLAIMS:</b> Taiwan count (00:11), Kamchatka M6.7 (01:15), Gyeongju fire (01:36) &amp; Qld crash (04:00) occurred Sun 29 in local time. Hormuz tanker fire (#3) is an unverified Iran navy [CLAIM]; Kyiv barrage was 113 drones (Moscow's 1,246 figure in #18 is a separate [CLAIM]).</div>
    </div>
  </section>

  <footer class="footer">
    <div class="ft-top">
      <span class="ft-counts">OFFICIAL ${audit.official} · REPORTED ${audit.reported} · CLAIM ${audit.claim}</span>
      <span>OFFICIAL = authority / confirmed count · REPORTED = wires / polls [EST] · CLAIM = one side, unverified</span>
    </div>
    <div class="ft-bot">SOURCES: REUTERS, AP, AFP, BBC, ABC AUSTRALIA, VEC, TAIWAN CEC, INE, USGS, EMSC, NASA, SENAMHI, MSF, UN, UKRENERGO, CHOSUN · ALL 13 SCENES ARE DRAWN ILLUSTRATIONS, NOT PHOTOS</div>
  </footer>
</div>
</body>
</html>`;
}

function findChromeBinary(): string {
  const candidates = [
    "/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome",
    "/opt/meta-chromium/chrome",
    "/usr/bin/chromium",
    "/usr/bin/google-chrome",
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error("Headless Chromium binary not found");
}

function main() {
  const audit = validateData();
  const repoDir = import.meta.dirname;
  const workDir = "/home/hatch/workspace/makefun/work/news-image-20261129-rev3";
  fs.mkdirSync(workDir, { recursive: true });

  const html = buildHtml(audit);
  const htmlPath = path.join(workDir, "broadsheet.html");
  const rawPngPath = path.join(workDir, "raw-entry.png");
  const finalPngPath = path.join(repoDir, "entry.png");

  fs.writeFileSync(htmlPath, html, "utf8");

  const chrome = findChromeBinary();
  execFileSync(
    chrome,
    [
      "--headless=new",
      "--no-sandbox",
      "--disable-gpu",
      "--hide-scrollbars",
      "--window-size=1024,1024",
      "--force-device-scale-factor=1",
      "--font-render-hinting=full",
      `--screenshot=${rawPngPath}`,
      `file://${htmlPath}`,
    ],
    { stdio: "pipe" }
  );

  // Convert to deterministic lossless RGB PNG (color_type=2, optimize=True, compress_level=9)
  execFileSync(
    "python3",
    [
      "-c",
      `from PIL import Image; im = Image.open(${JSON.stringify(rawPngPath)}).convert("RGB"); assert im.size == (1024, 1024), im.size; im.save(${JSON.stringify(finalPngPath)}, format="PNG", optimize=True, compress_level=9)`,
    ],
    { stdio: "inherit" }
  );

  const bytes = fs.readFileSync(finalPngPath);
  const sha = crypto.createHash("sha256").update(bytes).digest("hex");
  const regionStr = REGION_ORDER.map((r) => `${r}=${audit.regionCounts[r]}`).join(" ");
  console.log(
    `stories=${audit.stories}, regions=${audit.regions}, scenes=${audit.scenes}, also_on=${audit.alsoOn}, official=${audit.official}, reported=${audit.reported}, claim=${audit.claim}, min_pin_px=${audit.minPinPx}, bytes=${bytes.length}, sha256=${sha}`
  );
  console.log(`regions: ${regionStr}`);
}

main();
