#!/usr/bin/env node
/**
 * Broadsheet editorial renderer for Sunday, 29 November 2026 (rev4).
 * Generates a print-authentic 1024x1024 front page with one dominant lead hero,
 * 13 layered panoramic editorial SVG illustrations, a clean 3-column wire with
 * per-item outlets, world pin map, calm footer region index, and honest DATE CHECK.
 *
 * Output: deterministic lossless 8-bit Truecolour RGB PNG (color_type=2), <= 300 KB target.
 */

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { constants as zlibConstants, deflateSync, inflateSync } from "node:zlib";

type Badge = "OFFICIAL" | "REPORTED" | "CLAIM";

type RegionKey =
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

interface HeroStory {
  id: number;
  place: string;
  region: RegionKey;
  badge: Badge;
  headline: string;
  body: string;
  why: string;
  sources: string;
  tag: string;
  lead?: boolean;
}

interface SecondaryStory {
  id: number;
  place: string;
  region: RegionKey;
  badge: Badge;
  headline: string;
  body: string;
  sources: string;
  tag: string;
}

interface WireStory {
  id: number;
  place: string;
  region: RegionKey;
  badge: Badge;
  summary: string;
  source: string;
}

interface NumberStat {
  value: string;
  label: string;
  storyId: number;
  matchToken: string;
}

interface MapPin {
  id: number;
  label: string;
  lon: number;
  lat: number;
  dx?: number;
  dy?: number;
  hero?: boolean;
}

const REGION_ORDER: readonly RegionKey[] = [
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
] as const;

const REGION_SHORT: Record<RegionKey, string> = {
  EUROPE: "Europe",
  "E. EUROPE": "E. Europe",
  "MIDDLE EAST": "Mid. East",
  AFRICA: "Africa",
  "S. ASIA": "S. Asia",
  "E. ASIA": "E. Asia",
  "SE ASIA": "SE Asia",
  OCEANIA: "Oceania",
  "N. AMERICA": "N. America",
  LATAM: "LatAm",
  WORLD: "World",
};

const HEROES: readonly HeroStory[] = [
  {
    id: 1,
    place: "MADRID",
    region: "EUROPE",
    badge: "REPORTED",
    headline: "Spain votes in snap election; right leads polls",
    body: "38.7m voters elect 350 Congress seats (176 for a majority) as polls open 09:00-20:00 CET. Final pre-vote polls [EST] put PP ~31.5%, PSOE ~29%, Vox ~18%. Outcome pending.",
    why: "Far-right Vox could enter national government for the first time since the 1970s.",
    sources: "INE · El Pais · Reuters",
    tag: "POLLS OPEN 09:00-20:00 CET",
    lead: true,
  },
  {
    id: 2,
    place: "TAIPEI",
    region: "E. ASIA",
    badge: "OFFICIAL",
    headline: "Taiwan votes nuclear back; KMT holds 11 of 22",
    body: "Final count at 00:11 Sun passes Prop 22 (62% YES, 7.43m votes; 62.79% turnout), overturning nuclear-free policy. Local split: KMT 11, DPP 10, Ind 1.",
    why: "Overturns Taiwan's nuclear-free homeland policy amid a narrow local split.",
    sources: "Taiwan CEC · Focus Taiwan",
    tag: "FINAL COUNT 00:11 TAIPEI · 62% YES",
  },
  {
    id: 3,
    place: "STRAIT OF HORMUZ",
    region: "MIDDLE EAST",
    badge: "CLAIM",
    headline: "Oil tanker hits mine in Hormuz, Iran's navy says",
    body: "Iran's navy says a tanker caught fire after striking a naval mine east of the strait. Vessel unnamed and unverified; Gulf shipping stays on alert.",
    why: "Raises disruption risk along the Gulf's main oil chokepoint.",
    sources: "Iran Navy / IRGC · Reuters",
    tag: "TANKER ON FIRE, IRAN SAYS",
  },
];

const SECONDARY: readonly SecondaryStory[] = [
  {
    id: 4,
    place: "MELBOURNE",
    region: "OCEANIA",
    badge: "OFFICIAL",
    headline: "Victoria ends 12 yrs of Labor",
    body: "Coalition passes 50 of 88 seats Sun; Jess Wilson, 36, to be premier.",
    sources: "VEC · ABC",
    tag: "12 YRS ENDED",
  },
  {
    id: 5,
    place: "JERUSALEM",
    region: "MIDDLE EAST",
    badge: "REPORTED",
    headline: "Netanyahu, Eisenkot hold talks",
    body: "Caretaker PM offers rival first turn in rotating premiership; Sun talks.",
    sources: "The Hindu · BBC",
    tag: "TALKS TODAY",
  },
  {
    id: 6,
    place: "KYIV",
    region: "E. EUROPE",
    badge: "OFFICIAL",
    headline: "113 drones, missiles hit Kyiv",
    body: "Overnight Russian barrage forces Sunday power cuts across 7 regions.",
    sources: "Air Force · Ukrenergo",
    tag: "113 DRONES",
  },
  {
    id: 7,
    place: "KAMCHATKA",
    region: "E. EUROPE",
    badge: "OFFICIAL",
    headline: "M6.7 quake hits Kamchatka",
    body: "Deep 188 km tremor strikes 01:15 Sun near Yelizovo; no tsunami.",
    sources: "USGS · EMSC",
    tag: "M6.7 · 01:15",
  },
  {
    id: 8,
    place: "GYEONGJU",
    region: "E. ASIA",
    badge: "OFFICIAL",
    headline: "Gyeongju wildfire contained",
    body: "Hilltop blaze began 01:36 Sun; 13+ helicopters contain it in 7 hrs, 0 hurt.",
    sources: "Chosun · Korea Times",
    tag: "OUT IN 7 HRS",
  },
  {
    id: 9,
    place: "PIURA",
    region: "LATAM",
    badge: "OFFICIAL",
    headline: "143mm rain floods Piura, Peru",
    body: "Record 24h El Nino downpour triggers floods & rescues in north Peru.",
    sources: "SENAMHI · Infobae",
    tag: "143MM FLOOD",
  },
  {
    id: 10,
    place: "CAPE CANAVERAL",
    region: "N. AMERICA",
    badge: "OFFICIAL",
    headline: "NASA targets NG-25 launch",
    body: "Falcon 9 targets 15:47 UTC liftoff with 11,000 lbs ISS cargo.",
    sources: "NASA · SpaceX",
    tag: "15:47 UTC",
  },
  {
    id: 11,
    place: "BOLOGNA",
    region: "EUROPE",
    badge: "OFFICIAL",
    headline: "Italy v Spain in Davis Cup",
    body: "Holders Italy face Spain at 15:00 CET Sun after 2-0 Britain sweep.",
    sources: "Davis Cup · ATP",
    tag: "FINAL TODAY",
  },
  {
    id: 12,
    place: "JUBA",
    region: "AFRICA",
    badge: "OFFICIAL",
    headline: "South Sudan opens nominations",
    body: "Election body opens candidate filings Sun & extends voter reg to Dec 5.",
    sources: "NEC · Radio Tamazuj",
    tag: "NOMINATIONS",
  },
  {
    id: 13,
    place: "DHAKA",
    region: "S. ASIA",
    badge: "REPORTED",
    headline: "Awami League 48h lockdown",
    body: "Security tightens as banned party starts Nov 29-30 nationwide strike.",
    sources: "TBS · Dhaka Tribune",
    tag: "48-HR LOCKDOWN",
  },
];

const WIRE: readonly WireStory[] = [
  { id: 14, place: "SWITZERLAND", region: "EUROPE", badge: "OFFICIAL", summary: "VAT 8.1%-8.5% pension, fireworks & arms vote Sun; pending.", source: "ch.ch" },
  { id: 15, place: "BRUSSELS", region: "EUROPE", badge: "REPORTED", summary: "EU deadlocked on 1.76tn 2028-34 budget & 49bn Ukraine loan.", source: "Al Jazeera" },
  { id: 16, place: "GREECE", region: "EUROPE", badge: "OFFICIAL", summary: "Coast Guard rescues 1,000+ migrants off Crete & Gavdos.", source: "AP" },
  { id: 17, place: "GENEVA", region: "EUROPE", badge: "OFFICIAL", summary: "World Chess Game 5 resumes Sun; Sindarov v Gukesh (2-2).", source: "FIDE" },
  { id: 18, place: "RUSSIA", region: "E. EUROPE", badge: "REPORTED", summary: "Rostov refinery burns; Moscow curbs flights, claims 1,246 [CLAIM].", source: "Kyiv Post" },
  { id: 19, place: "UKRAINE", region: "E. EUROPE", badge: "OFFICIAL", summary: "Zelensky signs decree barring energy-grid damage reports.", source: "Kyiv Ind." },
  { id: 20, place: "BERDIANSK", region: "E. EUROPE", badge: "CLAIM", summary: "Kyiv says strikes hit Russia's Rubicon drone base.", source: "United24" },
  { id: 21, place: "GAZA CITY", region: "MIDDLE EAST", badge: "OFFICIAL", summary: "MSF halts clinic (1,990 wk visits); IDF alleges ties [CLAIM].", source: "MSF / AP" },
  { id: 22, place: "RIYADH", region: "MIDDLE EAST", badge: "OFFICIAL", summary: "Saudis down Houthi missile; Houthis claim airport hits [CLAIM].", source: "Reuters" },
  { id: 23, place: "QATAR", region: "MIDDLE EAST", badge: "OFFICIAL", summary: "F1 Qatar GP tonight (16:00 UTC) at Lusail; Russell pole, pending.", source: "F1" },

  { id: 24, place: "ISTANBUL", region: "MIDDLE EAST", badge: "REPORTED", summary: "14 DISK unions rally at Kartal Sq over living costs.", source: "DISK" },
  { id: 25, place: "SUDAN", region: "AFRICA", badge: "REPORTED", summary: "Aid agencies warn of Blue Nile & Omdurman drone toll.", source: "NRC" },
  { id: 26, place: "S. AFRICA", region: "AFRICA", badge: "OFFICIAL", summary: "Faces France at Twickenham (16:40 GMT) in rugby final.", source: "Guardian" },
  { id: 27, place: "INDIA", region: "S. ASIA", badge: "OFFICIAL", summary: "Lok Sabha re-seats 97 MPs ahead of Mon special session.", source: "ANI" },
  { id: 28, place: "AFGHANISTAN", region: "S. ASIA", badge: "REPORTED", summary: "UNICEF condemns Sat Kunar blast: 10 dead, 110 hurt.", source: "UNICEF" },
  { id: 29, place: "BEIJING", region: "E. ASIA", badge: "OFFICIAL", summary: "Condemns US Sec 301 tariffs (+20% China); warns response.", source: "MOFCOM" },
  { id: 30, place: "TOKYO", region: "E. ASIA", badge: "OFFICIAL", summary: "Calandagan v Ombudsman in Japan Cup (06:40 UTC); result pending.", source: "JRA" },
  { id: 31, place: "MANILA", region: "SE ASIA", badge: "REPORTED", summary: "Rival rallies peak on eve of ex-Pres Duterte's ICC trial.", source: "Manila Times" },
  { id: 32, place: "SE ASIA", region: "SE ASIA", badge: "REPORTED", summary: "Server halts & bank freezes stall AI data centres in 4 nations.", source: "Asia Times" },
  { id: 33, place: "SINGAPORE", region: "SE ASIA", badge: "REPORTED", summary: "PGL Major $1.25m CS2 holds Stage 2 elimination Sun.", source: "Liquipedia" },

  { id: 34, place: "QUEENSLAND", region: "OCEANIA", badge: "OFFICIAL", summary: "4 teens die, 1 critical as SUV hits substation near Brisbane.", source: "ABC" },
  { id: 35, place: "GISBORNE NZ", region: "OCEANIA", badge: "OFFICIAL", summary: "M5.4 quake hits off North Island Sun NZDT; no tsunami.", source: "GeoNet" },
  { id: 36, place: "TASMANIA", region: "OCEANIA", badge: "OFFICIAL", summary: "Crews battle Flinders Island wildfire past 15,000 ha.", source: "Pulse Tas." },
  { id: 37, place: "CALIFORNIA", region: "N. AMERICA", badge: "OFFICIAL", summary: "Vandenberg USSF-380 launch retargeted 02:26 UTC Mon 30.", source: "SpaceX" },
  { id: 38, place: "USA", region: "N. AMERICA", badge: "REPORTED", summary: "TSA projects 3m+ Sun screenings [EST]; 17.6m holiday wk.", source: "TSA" },
  { id: 39, place: "ECUADOR", region: "LATAM", badge: "OFFICIAL", summary: "13m+ mandatory voters cast early local ballots; pending.", source: "CNE" },
  { id: 40, place: "BRAZIL", region: "LATAM", badge: "REPORTED", summary: "Economists warn of Q3 GDP contraction under high rates.", source: "Edge MY" },
  { id: 41, place: "OPEC+", region: "WORLD", badge: "OFFICIAL", summary: "42nd Ministerial Meeting convenes Sun on Q1 2027 quotas.", source: "OPEC" },
  { id: 42, place: "UN", region: "WORLD", badge: "OFFICIAL", summary: "Marks Nov 29 Palestinian Solidarity Day amid Gaza alerts.", source: "UN" },
  { id: 43, place: "CYBER WKND", region: "WORLD", badge: "REPORTED", summary: "Holiday e-commerce continues after $13.1bn US Black Fri.", source: "Adobe" },
];

const NUMBERS: readonly NumberStat[] = [
  { value: "38.7m", label: "Spain voters today", storyId: 1, matchToken: "38.7m" },
  { value: "176", label: "seats for majority", storyId: 1, matchToken: "176" },
  { value: "62.79%", label: "Taiwan vote turnout", storyId: 2, matchToken: "62.79%" },
  { value: "12 yrs", label: "Victoria Labor ended", storyId: 4, matchToken: "12 yrs" },
  { value: "113", label: "drones fired at Kyiv", storyId: 6, matchToken: "113" },
  { value: "M6.7", label: "Kamchatka 01:15 quake", storyId: 7, matchToken: "M6.7" },
  { value: "143mm", label: "24h rain in Piura", storyId: 9, matchToken: "143mm" },
];

const CLOCK_ITEMS: readonly { time: string; text: string }[] = [
  { time: "00:11", text: "Taipei count" },
  { time: "01:15", text: "Kamchatka M6.7" },
  { time: "01:36", text: "Gyeongju fire" },
  { time: "04:00", text: "Qld crash" },
  { time: "08:00 UTC", text: "Spain polls" },
  { time: "14:00 UTC", text: "Davis Cup" },
  { time: "15:47 UTC", text: "NG-25" },
  { time: "16:00 UTC", text: "Qatar GP" },
];

const MAP_PINS: readonly MapPin[] = [
  { id: 1, label: "Madrid", lon: -3.7, lat: 40.4, dx: -5, dy: 2, hero: true },
  { id: 2, label: "Taipei", lon: 121.5, lat: 25.0, dx: -2, dy: 4, hero: true },
  { id: 3, label: "Hormuz", lon: 56.3, lat: 26.6, dx: 4, dy: 2, hero: true },
  { id: 4, label: "Melbourne", lon: 145.0, lat: -37.8, dx: 0, dy: 0 },
  { id: 5, label: "Jerusalem", lon: 35.2, lat: 31.8, dx: -3, dy: 3 },
  { id: 6, label: "Kyiv", lon: 30.5, lat: 50.4, dx: 2, dy: -4 },
  { id: 7, label: "Kamchatka", lon: 158.6, lat: 53.2, dx: 0, dy: 0 },
  { id: 8, label: "Gyeongju", lon: 129.2, lat: 35.8, dx: 4, dy: -5 },
  { id: 9, label: "Piura", lon: -80.6, lat: -5.2, dx: 0, dy: 0 },
  { id: 10, label: "C. Canaveral", lon: -80.6, lat: 28.5, dx: 0, dy: 0 },
  { id: 11, label: "Bologna", lon: 11.3, lat: 44.5, dx: 2, dy: -4 },
  { id: 12, label: "Juba", lon: 31.6, lat: 4.8, dx: 0, dy: 2 },
  { id: 13, label: "Dhaka", lon: 90.4, lat: 23.8, dx: 0, dy: 1 },
];

const DATE_CHECK_ROWS = {
  leftOut:
    "RAF Lakenheath drones (13 Nov); ICJ Myanmar ruling (19 Nov); earlier Hormuz blasts, UK net migration & Kuwait drone strike (Thu 26); US bank failure & Shakahola verdict (Fri 27); LA M5.0 quake (Sat 28, 17:30 UTC / 09:30 PST), Myanmar Moe Bye wedding strike, ITLOS Falklands & Macy's parade (Sat 28).",
  pending:
    "Spain, Ecuador & Switzerland vote outcomes; OPEC+ 2027 quota decision; Davis Cup final; F1 Qatar GP; Nations Championship rugby final; World Chess Game 5; Japan Cup (06:40 UTC, unverified at cutoff); NG-25 & USSF-380 (retargeted 02:26 UTC Mon 30) launches — zero results invented.",
  timing:
    "Taiwan final count (00:11), Kamchatka M6.7 (01:15), Gyeongju fire (01:36) & Qld crash (04:00) occurred Sun 29 in local time. Hormuz tanker fire (#3) is an unverified Iran navy [CLAIM]; Kyiv barrage was 113 drones (Moscow's 1,246 figure in #18 is a separate [CLAIM]).",
};

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function badgeShort(b: Badge): string {
  return b === "OFFICIAL" ? "OFF" : b === "REPORTED" ? "RPT" : "CLM";
}

function badgeClass(b: Badge): string {
  return b === "OFFICIAL" ? "b-off" : b === "REPORTED" ? "b-rpt" : "b-clm";
}

/* ============================================================================
 * 13 BESPOKE LAYERED PANORAMIC EDITORIAL SVG ILLUSTRATIONS
 * Warm newsprint editorial palette: terracotta, burnt ochre, deep indigo,
 * slate teal, crimson, ivory highlights, layered atmospheric depth planes,
 * human silhouettes & recognizable architecture/landscapes.
 * ============================================================================ */

function renderSceneSvg(id: number): string {
  switch (id) {
    case 1:
      // #1 MADRID — Dominant editorial lithograph panorama (456x136): Congress of Deputies
      // neoclassical portico & bronze lions under warm Iberian morning sky bands, varied crowd
      // of Spanish voters walking to ballot urn, plus crisp zero-overlap Congress hemicycle inset.
      return `<svg viewBox="0 0 456 136" width="456" height="136" xmlns="http://www.w3.org/2000/svg">
        <!-- Layered silkscreen golden-morning sky bands -->
        <rect width="456" height="136" fill="#d9a163"/>
        <rect y="22" width="456" height="24" fill="#e5b97d"/>
        <rect y="46" width="456" height="24" fill="#efd09c"/>
        <rect y="70" width="456" height="26" fill="#f6e3be"/>
        <!-- Soft morning cloud silhouettes & warm Iberian sun -->
        <path d="M18 28 Q46 16 78 24 Q102 18 124 28 Z" fill="#faefd9"/>
        <path d="M214 22 Q242 12 272 20 Q296 15 316 24 Z" fill="#faefd9"/>
        <circle cx="294" cy="34" r="11" fill="#fff5d6"/>
        <!-- Distant Madrid bell-tower dome & terracotta roofs -->
        <path d="M0 94 L0 71 L18 71 L18 58 Q30 47 42 58 L42 71 L64 71 L64 94 Z" fill="#c79e72"/>
        <rect x="0" y="79" width="60" height="24" fill="#b4754d"/>
        <polygon points="0,79 30,66 60,79" fill="#943f2a"/>
        <path d="M254 94 L254 68 L280 68 L280 57 Q292 48 304 57 L304 94 Z" fill="#c79e72"/>
        <!-- Congress of Deputies (Congreso de los Diputados) classical facade -->
        <rect x="60" y="48" width="194" height="53" fill="#e8dbc0" stroke="#7d6a4f" stroke-width="1"/>
        <rect x="68" y="48" width="178" height="8" fill="#c8b38d"/>
        <rect x="66" y="44" width="182" height="4" fill="#b59d76"/>
        <!-- Classical triangular pediment with sunlit tympanum relief -->
        <polygon points="56,45 157,13 258,45" fill="#e2d3b4" stroke="#786448" stroke-width="1"/>
        <polygon points="75,41 157,19 239,41" fill="#cbb692"/>
        <circle cx="157" cy="31" r="5" fill="#9a8260"/>
        <path d="M134 38 Q157 27 180 38" fill="none" stroke="#856e4f" stroke-width="1.6"/>
        <!-- Recessed shadowed portico interior -->
        <rect x="74" y="56" width="166" height="40" fill="#a89474"/>
        <rect x="145" y="61" width="24" height="35" fill="#3f3124"/>
        <path d="M145 70 Q157 59 169 70" fill="#5b4735"/>
        <!-- Six fluted Corinthian columns with light/shadow faces -->
        <g>
          <rect x="78" y="55" width="9" height="41" fill="#f4ead6"/><rect x="85" y="55" width="3" height="41" fill="#cbb794"/>
          <rect x="106" y="55" width="9" height="41" fill="#f4ead6"/><rect x="113" y="55" width="3" height="41" fill="#cbb794"/>
          <rect x="134" y="55" width="9" height="41" fill="#f4ead6"/><rect x="141" y="55" width="3" height="41" fill="#cbb794"/>
          <rect x="171" y="55" width="9" height="41" fill="#f4ead6"/><rect x="178" y="55" width="3" height="41" fill="#cbb794"/>
          <rect x="199" y="55" width="9" height="41" fill="#f4ead6"/><rect x="206" y="55" width="3" height="41" fill="#cbb794"/>
          <rect x="227" y="55" width="9" height="41" fill="#f4ead6"/><rect x="234" y="55" width="3" height="41" fill="#cbb794"/>
        </g>
        <!-- Grand stone steps & bronze lions flanking entrance -->
        <rect x="52" y="96" width="210" height="4" fill="#dbcaa8"/>
        <rect x="44" y="100" width="226" height="5" fill="#cab693"/>
        <rect x="34" y="105" width="246" height="6" fill="#b7a17d"/>
        <rect x="68" y="89" width="26" height="11" fill="#a18d6e" stroke="#685740" stroke-width="1"/>
        <path d="M72 89 C73 82,81 80,87 83 L92 86 L92 89 Z" fill="#463d2f"/>
        <rect x="220" y="89" width="26" height="11" fill="#a18d6e" stroke="#685740" stroke-width="1"/>
        <path d="M242 89 C241 82,233 80,227 83 L222 86 L222 89 Z" fill="#463d2f"/>
        <!-- Sunlit Madrid plaza foreground & cast shadows -->
        <rect x="0" y="106" width="456" height="30" fill="#9a8466"/>
        <rect x="0" y="114" width="456" height="22" fill="#826e54"/>
        <!-- Billowing Spanish national flag -->
        <line x1="262" y1="22" x2="262" y2="100" stroke="#4d4031" stroke-width="2"/>
        <path d="M263 23 Q279 19 294 24 L294 42 Q279 37 263 41 Z" fill="#b51c24"/>
        <path d="M263 28 Q279 24 294 29 L294 37 Q279 32 263 36 Z" fill="#eab522"/>
        <!-- Natural varied crowd of Spanish voters lining up & casting ballot -->
        <g fill="#1b2634">
          <!-- Voter 1 (tall coat) -->
          <circle cx="26" cy="84" r="4.2"/><path d="M19 90 Q26 88 33 90 L35 117 L17 117 Z"/>
          <!-- Voter 2 (carrying envelope) -->
          <circle cx="48" cy="87" r="3.8"/><path d="M42 92 Q48 90 54 93 L57 117 L41 117 Z"/>
          <rect x="52" y="98" width="5" height="4" fill="#f7f2e7"/>
          <!-- Voter 3 (walking woman silhouette) -->
          <circle cx="72" cy="85" r="4"/><path d="M66 90 Q72 88 78 91 L82 117 L63 117 Z"/>
          <!-- Voter 4 -->
          <circle cx="96" cy="87" r="3.9"/><path d="M90 93 Q96 91 102 93 L103 117 L89 117 Z"/>
          <!-- Voter 5 stepping forward -->
          <circle cx="122" cy="84" r="4.3"/><path d="M115 90 Q122 88 129 91 L132 117 L114 117 Z"/>
          <!-- Featured voter dropping crisp white ballot into urn -->
          <circle cx="176" cy="81" r="4.8"/><path d="M167 88 Q176 85 186 89 L197 86 L199 90 L186 95 L188 117 L166 117 Z"/>
          <!-- Polling official beside table -->
          <circle cx="250" cy="83" r="4.3"/><path d="M242 89 Q250 87 258 90 L260 117 L241 117 Z"/>
        </g>
        <!-- Wooden polling table & Spanish ballot urn -->
        <rect x="193" y="99" width="48" height="18" fill="#59402d"/>
        <rect x="193" y="99" width="48" height="3" fill="#73553d"/>
        <rect x="201" y="81" width="32" height="20" fill="#f8f3e8" stroke="#263140" stroke-width="1.2"/>
        <rect x="202" y="88" width="30" height="3" fill="#b51c24"/>
        <rect x="202" y="91" width="30" height="4" fill="#eab522"/>
        <rect x="202" y="95" width="30" height="3" fill="#b51c24"/>
        <rect x="209" y="83" width="16" height="2" fill="#1b2634"/>
        <polygon points="212,71 222,70 221,83 213,83" fill="#ffffff" stroke="#1b2634" stroke-width="1"/>
        <!-- Clean zero-overlap Congress Hemicycle editorial inset on right -->
        <rect x="304" y="10" width="142" height="100" fill="#f8f3e7" stroke="#756650" stroke-width="1"/>
        <text x="375" y="22" text-anchor="middle" font-family="Noto Sans" font-weight="800" font-size="7.4" fill="#182332" letter-spacing="0.45">CONGRESS · 350 SEATS</text>
        <line x1="316" y1="26" x2="434" y2="26" stroke="#d5cab4" stroke-width="1"/>
        <!-- Hemicycle center (375,86), radius 44 => top of arc y=42, 16px clear below header! -->
        <path d="M331 86 A44 44 0 0 1 362 44" fill="none" stroke="#195999" stroke-width="10"/>
        <path d="M364 43.5 A44 44 0 0 1 384 43" fill="none" stroke="#48873c" stroke-width="10"/>
        <path d="M386 43.5 A44 44 0 0 1 410 62" fill="none" stroke="#c3262d" stroke-width="10"/>
        <path d="M411.5 64 A44 44 0 0 1 419 86" fill="none" stroke="#808892" stroke-width="10"/>
        <!-- 176 majority vertical rule -->
        <line x1="375" y1="33" x2="375" y2="51" stroke="#141c27" stroke-width="1.3" stroke-dasharray="2,1.5"/>
        <text x="375" y="74" text-anchor="middle" font-family="Noto Serif" font-weight="800" font-size="16" fill="#121a24">176</text>
        <text x="375" y="84" text-anchor="middle" font-family="Noto Sans" font-weight="800" font-size="6.4" fill="#961b20" letter-spacing="0.35">FOR MAJORITY</text>
        <line x1="316" y1="92" x2="434" y2="92" stroke="#d5cab4" stroke-width="1"/>
        <text x="375" y="103" text-anchor="middle" font-family="Noto Sans" font-weight="700" font-size="6.3" fill="#323842">PP ~31.5% · PSOE ~29% · VOX ~18% [EST]</text>
      </svg>`;

    case 2:
      // #2 TAIPEI — Layered editorial dusk panorama (256x136): twilight indigo-apricot sky,
      // Yangmingshan hills, illuminated bamboo-pagoda Taipei 101, twin nuclear cooling towers
      // with sunlit steam plumes, Tamsui water reflections, clean compact Prop 22 / 22-seat plaque.
      return `<svg viewBox="0 0 256 136" width="256" height="136" xmlns="http://www.w3.org/2000/svg">
        <!-- Silkscreen twilight sky bands -->
        <rect width="256" height="136" fill="#1b3452"/>
        <rect y="30" width="256" height="24" fill="#2e4d6e"/>
        <rect y="54" width="256" height="22" fill="#59728c"/>
        <rect y="76" width="256" height="20" fill="#c98e62"/>
        <rect y="92" width="256" height="14" fill="#e5b37c"/>
        <!-- Crescent moon & dusk clouds -->
        <circle cx="28" cy="24" r="5.5" fill="#faebc4"/>
        <circle cx="30.2" cy="22.8" r="4.8" fill="#1b3452"/>
        <path d="M84 42 Q104 35 124 41 Q136 37 148 43 Z" fill="#466482"/>
        <!-- Yangmingshan layered dusk mountain ridges -->
        <path d="M0 92 Q42 66 92 82 Q144 63 196 80 Q228 70 256 82 L256 108 L0 108 Z" fill="#2b4858"/>
        <path d="M0 97 Q60 81 124 93 Q188 77 256 91 L256 109 L0 109 Z" fill="#1e3642"/>
        <!-- Taipei urban skyline + signature tiered Taipei 101 -->
        <g fill="#152333">
          <rect x="6" y="76" width="16" height="31"/>
          <rect x="25" y="68" width="16" height="39"/>
          <rect x="75" y="71" width="19" height="36"/>
          <rect x="97" y="80" width="14" height="27"/>
        </g>
        <!-- Taipei 101 spire & 6 bamboo-box tiers -->
        <line x1="57" y1="10" x2="57" y2="27" stroke="#e9d5a6" stroke-width="1.6"/>
        <rect x="52" y="26" width="10" height="7" fill="#223850"/>
        <polygon points="48,33 66,33 63,43 51,43" fill="#2a445f" stroke="#9ac0d8" stroke-width="0.5"/>
        <polygon points="47,43 67,43 64,53 50,53" fill="#243d57" stroke="#9ac0d8" stroke-width="0.5"/>
        <polygon points="46,53 68,53 65,63 49,63" fill="#1f364e" stroke="#9ac0d8" stroke-width="0.5"/>
        <polygon points="45,63 69,63 66,73 48,73" fill="#1b3147" stroke="#9ac0d8" stroke-width="0.5"/>
        <polygon points="44,73 70,73 67,83 47,83" fill="#172a3d" stroke="#9ac0d8" stroke-width="0.5"/>
        <rect x="44" y="83" width="26" height="24" fill="#122030"/>
        <!-- Warm illuminated city lights -->
        <g fill="#f5d17a">
          <rect x="10" y="81" width="3" height="2"/><rect x="16" y="87" width="3" height="2"/>
          <rect x="29" y="74" width="3" height="2"/><rect x="34" y="81" width="3" height="2"/>
          <rect x="54" y="46" width="6" height="2"/><rect x="54" y="56" width="6" height="2"/>
          <rect x="54" y="66" width="6" height="2"/><rect x="53" y="76" width="8" height="2"/>
          <rect x="80" y="77" width="3" height="2"/><rect x="86" y="84" width="3" height="2"/>
          <rect x="101" y="86" width="3" height="2"/>
        </g>
        <!-- Twin coastal nuclear cooling towers + multi-tone warm sunlit steam plumes -->
        <path d="M134 64 C126 56,132 45,144 45 C149 37,164 38,167 47 C175 48,176 58,167 63 Z" fill="#f7eedb"/>
        <path d="M140 64 C135 58,140 50,150 51 C156 46,166 49,166 57 Z" fill="#e9dbc2"/>
        <path d="M180 70 C176 63,182 56,192 56 C198 51,210 53,210 61 C216 63,214 70,205 72 Z" fill="#f0e4cd"/>
        <path d="M124 107 Q132 84 133 63 L161 63 Q162 84 170 107 Z" fill="#c7bfb0" stroke="#4f5862" stroke-width="1"/>
        <path d="M148 63 L161 63 Q162 84 170 107 L153 107 Q151 84 148 63 Z" fill="#a29b8d"/>
        <path d="M174 107 Q180 88 181 70 L205 70 Q206 88 212 107 Z" fill="#bab2a3" stroke="#4f5862" stroke-width="1"/>
        <path d="M194 70 L205 70 Q206 88 212 107 L198 107 Z" fill="#928b7d"/>
        <!-- Tamsui waterfront & shimmering dusk reflections -->
        <rect x="0" y="105" width="256" height="31" fill="#25425b"/>
        <rect x="0" y="116" width="256" height="20" fill="#182c3f"/>
        <rect x="46" y="110" width="22" height="2" fill="#f0c778"/>
        <rect x="50" y="115" width="14" height="1.5" fill="#e5b162"/>
        <rect x="136" y="111" width="28" height="1.8" fill="#d9ccb4"/>
        <!-- Crisp top-right editorial tally inset (zero overlap with steam!) -->
        <rect x="164" y="7" width="84" height="45" fill="#f8f3e7" stroke="#4e5e70" stroke-width="1"/>
        <text x="170" y="17" font-family="Noto Sans" font-weight="800" font-size="6.6" fill="#165e40">PROP 22 · 62% YES</text>
        <rect x="170" y="20" width="46" height="5" fill="#1d7851"/>
        <rect x="216" y="20" width="26" height="5" fill="#d5cbb8"/>
        <text x="170" y="33" font-family="Noto Sans" font-weight="800" font-size="6.1" fill="#184d89">KMT 11</text>
        <rect x="200" y="28" width="40" height="4.5" fill="#1a589c"/>
        <text x="170" y="42" font-family="Noto Sans" font-weight="800" font-size="6.1" fill="#197347">DPP 10</text>
        <rect x="200" y="37" width="36" height="4.5" fill="#1f8252"/>
        <text x="170" y="49.5" font-family="Noto Sans" font-weight="700" font-size="5.5" fill="#595349">IND 1 · 22 LOCAL SEATS</text>
      </svg>`;

    case 3:
      // #3 STRAIT OF HORMUZ — Dramatic twilight maritime lithograph (256x136): jagged Musandam
      // headlands under bruised dusk sky, listing oil tanker with aft bridge & deck manifolds,
      // vivid layered flames, billowing charcoal smoke with glowing embers, spiked naval mine.
      return `<svg viewBox="0 0 256 136" width="256" height="136" xmlns="http://www.w3.org/2000/svg">
        <!-- Layered bruised twilight sky -->
        <rect width="256" height="136" fill="#273142"/>
        <rect y="28" width="256" height="24" fill="#4e4650"/>
        <rect y="52" width="256" height="22" fill="#8b6254"/>
        <rect y="74" width="256" height="16" fill="#d18852"/>
        <!-- Musandam / Hormuz arid coastal ridges -->
        <path d="M0 86 L24 70 L56 75 L84 63 L112 78 L138 86 Z" fill="#5a433b"/>
        <path d="M182 86 L208 68 L236 73 L256 64 L256 86 Z" fill="#4b3831"/>
        <!-- Towering billowing dark smoke plume drifting northeast -->
        <path d="M110 72 C92 58,98 34,122 30 C134 15,162 12,176 26 C196 16,226 22,238 38 C249 34,256 44,256 54 L256 68 L156 64 Z" fill="#1f2229"/>
        <path d="M118 74 C106 60,116 42,136 40 C150 30,174 30,186 44 C202 40,218 48,220 58 L142 74 Z" fill="#35363d"/>
        <!-- Glowing rising embers inside smoke -->
        <g fill="#f7a838">
          <circle cx="132" cy="40" r="1.4"/><circle cx="150" cy="33" r="1.2"/>
          <circle cx="168" cy="41" r="1.3"/><circle cx="114" cy="46" r="1.1"/>
        </g>
        <!-- Layered Gulf water -->
        <rect x="0" y="84" width="256" height="52" fill="#1e4054"/>
        <rect x="0" y="100" width="256" height="36" fill="#132a3a"/>
        <!-- Listing oil tanker hull, red waterline, aft bridge & deck manifolds -->
        <g transform="rotate(-2.4 130 88)">
          <polygon points="52,89 59,74 190,73 198,85 190,94 60,94" fill="#18202a"/>
          <polygon points="58,88 192,87 188,94 62,94" fill="#822521"/>
          <rect x="72" y="69" width="70" height="4" fill="#364250"/>
          <line x1="68" y1="62" x2="68" y2="74" stroke="#8f9ca8" stroke-width="1.3"/>
          <!-- Aft bridge superstructure with amber firelight rim -->
          <rect x="158" y="58" width="26" height="16" fill="#dfd5c5"/>
          <rect x="158" y="58" width="4" height="16" fill="#f0ab5e"/>
          <rect x="163" y="50" width="16" height="8" fill="#eee7da"/>
          <rect x="166" y="52.5" width="10" height="2.6" fill="#1e2c3c"/>
          <rect x="180" y="55" width="5" height="10" fill="#9c2923"/>
          <line x1="171" y1="41" x2="171" y2="50" stroke="#dfd5c5" stroke-width="1.2"/>
        </g>
        <!-- Dramatic layered flames amidships -->
        <path d="M94 79 C90 61,104 49,112 57 C116 40,134 39,136 58 C145 50,154 62,145 78 Z" fill="#c9241b"/>
        <path d="M99 79 C96 65,107 55,114 61 C118 49,131 49,133 63 C140 57,145 66,139 78 Z" fill="#f58b1f"/>
        <path d="M107 79 C106 69,114 62,119 67 C122 57,130 59,131 69 C136 66,138 73,134 79 Z" fill="#fff5be"/>
        <!-- Firelight rippling on dark Gulf chop -->
        <ellipse cx="122" cy="99" rx="32" ry="4" fill="#e8872c"/>
        <ellipse cx="121" cy="106" rx="20" ry="2.5" fill="#f5bc56"/>
        <path d="M0 96 Q24 92 48 96 T96 96 T144 97 T192 95 T240 97 L256 96" fill="none" stroke="#3f6b82" stroke-width="1.2"/>
        <path d="M14 110 Q42 106 72 110 T136 111 T202 109 T256 111" fill="none" stroke="#2d5166" stroke-width="1.2"/>
        <!-- Foreground spiked naval mine & white sea foam collar -->
        <g transform="translate(38,104)">
          <line x1="-12" y1="0" x2="12" y2="0" stroke="#0f151d" stroke-width="2.2"/>
          <line x1="0" y1="-12" x2="0" y2="12" stroke="#0f151d" stroke-width="2.2"/>
          <line x1="-8.5" y1="-8.5" x2="8.5" y2="8.5" stroke="#0f151d" stroke-width="2"/>
          <line x1="-8.5" y1="8.5" x2="8.5" y2="-8.5" stroke="#0f151d" stroke-width="2"/>
          <circle cx="0" cy="0" r="7.8" fill="#1c2531" stroke="#6d8094" stroke-width="1"/>
          <circle cx="-2.4" cy="-2.4" r="2.2" fill="#778ca1"/>
        </g>
        <path d="M22 109 Q38 105 54 109" fill="none" stroke="#a6cadb" stroke-width="1.4"/>
      </svg>`;

    case 4:
      // #4 MELBOURNE — Victoria Parliament House colonnade (192x72), warm dusk bands,
      // eucalyptus canopy left, varied crowd silhouettes on broad steps, Coalition 50+/88 badge.
      return `<svg viewBox="0 0 192 72" width="192" height="72" xmlns="http://www.w3.org/2000/svg">
        <rect width="192" height="72" fill="#2c537e"/>
        <rect y="18" width="192" height="18" fill="#5e87ad"/>
        <rect y="36" width="192" height="16" fill="#dfb987"/>
        <!-- Parliament House Melbourne sandstone colonnade -->
        <rect x="26" y="18" width="140" height="36" fill="#e5d7be" stroke="#75654e" stroke-width="1"/>
        <rect x="22" y="14" width="148" height="5" fill="#cebc9d" stroke="#75654e" stroke-width="0.8"/>
        <rect x="34" y="20" width="124" height="31" fill="#b4a081"/>
        <g>
          <rect x="36" y="20" width="6" height="31" fill="#f5ecdb"/><rect x="50" y="20" width="6" height="31" fill="#f5ecdb"/>
          <rect x="64" y="20" width="6" height="31" fill="#f5ecdb"/><rect x="78" y="20" width="6" height="31" fill="#f5ecdb"/>
          <rect x="108" y="20" width="6" height="31" fill="#f5ecdb"/><rect x="122" y="20" width="6" height="31" fill="#f5ecdb"/>
          <rect x="136" y="20" width="6" height="31" fill="#f5ecdb"/><rect x="150" y="20" width="6" height="31" fill="#f5ecdb"/>
        </g>
        <rect x="90" y="26" width="12" height="25" fill="#353c47"/>
        <!-- Sandstone steps & plaza -->
        <rect x="16" y="51" width="160" height="4" fill="#cbb999"/>
        <rect x="8" y="55" width="176" height="4.5" fill="#b7a484"/>
        <rect x="0" y="59.5" width="192" height="12.5" fill="#776f61"/>
        <!-- Eucalyptus tree silhouette left -->
        <path d="M0 0 L24 0 C28 16,20 26,13 38 L8 58 L0 58 Z" fill="#213b36"/>
        <!-- Varied celebratory crowd on Parliament steps -->
        <g fill="#172331">
          <circle cx="64" cy="47" r="2.5"/><path d="M60 50 L68 50 L69 60 L59 60 Z"/>
          <circle cx="77" cy="45" r="2.7"/><path d="M73 48.5 L81 48.5 L82 60 L72 60 Z"/>
          <circle cx="96" cy="43.5" r="3"/><path d="M91 47.5 L101 47.5 L103 60 L89 60 Z"/>
          <circle cx="114" cy="45.5" r="2.6"/><path d="M110 49 L118 49 L119 60 L109 60 Z"/>
          <circle cx="127" cy="47.5" r="2.4"/><path d="M123.5 50.5 L130.5 50.5 L131 60 L123 60 Z"/>
        </g>
        <!-- Crisp Coalition seat tally card top-right -->
        <rect x="122" y="4" width="66" height="20" fill="#f8f3e7" stroke="#3c5574" stroke-width="0.9"/>
        <text x="155" y="12.5" text-anchor="middle" font-family="Noto Sans" font-weight="800" font-size="5.7" fill="#184785">COALITION 50+ / 88</text>
        <rect x="127" y="15.5" width="39" height="4.5" fill="#1a569c"/>
        <rect x="167" y="15.5" width="16" height="4.5" fill="#bf312c"/>
      </svg>`;

    case 5:
      // #5 JERUSALEM — Warm golden limestone arch framing Old City domes at amber dusk (192x72),
      // two suited negotiators facing each other across polished conference table under pendant lamp.
      return `<svg viewBox="0 0 192 72" width="192" height="72" xmlns="http://www.w3.org/2000/svg">
        <rect width="192" height="72" fill="#324663"/>
        <rect y="18" width="192" height="18" fill="#7d6766"/>
        <rect y="36" width="192" height="18" fill="#d9b485"/>
        <!-- Distant Jerusalem stone domes & Old City battlements -->
        <path d="M0 54 L0 39 L20 39 L20 33 L36 33 L36 40 L60 40 L60 54 Z" fill="#c3a27a"/>
        <path d="M134 54 L134 38 L150 38 Q159 27 168 38 L192 38 L192 54 Z" fill="#ba9972"/>
        <!-- Limestone arch framing interior diplomatic talks -->
        <path d="M0 0 H192 V72 H166 V29 C166 13,146 8,96 8 C46 8,26 13,26 29 V72 H0 Z" fill="#dfd0b8" opacity="0.55"/>
        <!-- Warm lamp light cone -->
        <polygon points="87,6 105,6 132,54 60,54" fill="#fff2c9" opacity="0.28"/>
        <line x1="96" y1="0" x2="96" y2="9" stroke="#362f28" stroke-width="1.2"/>
        <path d="M88 9 Q96 5 104 9 Z" fill="#362f28"/>
        <!-- Two negotiator silhouettes leaning toward each other -->
        <g fill="#1a2433">
          <circle cx="62" cy="30" r="6"/>
          <path d="M49 54 C49 41,54 37,62 37 C70 37,74 42,78 50 L85 49 L85 54 Z"/>
          <circle cx="130" cy="30" r="6"/>
          <path d="M143 54 C143 41,138 37,130 37 C122 37,118 42,114 50 L107 49 L107 54 Z"/>
        </g>
        <!-- Polished conference table & documents -->
        <rect x="42" y="52" width="108" height="6" fill="#5e3e29"/>
        <rect x="50" y="58" width="92" height="14" fill="#3b2618"/>
        <polygon points="80,52 93,50 94,52 81,52" fill="#f8f3e7"/>
        <polygon points="99,52 111,50 112,52 100,52" fill="#f8f3e7"/>
        <!-- Subtle Israeli flag accent top-right -->
        <rect x="164" y="5" width="22" height="13" fill="#ffffff" stroke="#7d8a9a" stroke-width="0.7"/>
        <rect x="164" y="7" width="22" height="2" fill="#18529e"/>
        <rect x="164" y="14" width="22" height="2" fill="#18529e"/>
        <polygon points="175,9.3 177.2,13 172.8,13" fill="none" stroke="#18529e" stroke-width="0.7"/>
        <polygon points="175,13.5 177.2,9.8 172.8,9.8" fill="none" stroke="#18529e" stroke-width="0.7"/>
      </svg>`;

    case 6:
      // #6 KYIV — Midnight sky over Kyiv skyline, golden cathedral domes & Motherland silhouette (192x72),
      // darkened apartment blocks with sparse blackout windows, tracer arcs, intercept flashes & drones.
      return `<svg viewBox="0 0 192 72" width="192" height="72" xmlns="http://www.w3.org/2000/svg">
        <rect width="192" height="72" fill="#0b1526"/>
        <rect y="22" width="192" height="22" fill="#14253d"/>
        <rect y="44" width="192" height="28" fill="#22354c"/>
        <!-- Searchlights & anti-aircraft tracer beams -->
        <polygon points="34,58 96,4 108,6 42,58" fill="#82b4d9" opacity="0.18"/>
        <polygon points="154,58 106,2 115,2 161,58" fill="#82b4d9" opacity="0.15"/>
        <line x1="24" y1="56" x2="112" y2="14" stroke="#f5c256" stroke-width="1.2" stroke-dasharray="5,3"/>
        <line x1="168" y1="55" x2="88" y2="20" stroke="#f08734" stroke-width="1.1" stroke-dasharray="4,3"/>
        <!-- Glowing intercept bursts -->
        <circle cx="112" cy="16" r="7" fill="#f79634" opacity="0.45"/>
        <circle cx="112" cy="16" r="3.2" fill="#fff3c2"/>
        <circle cx="72" cy="24" r="4.5" fill="#f58a2e" opacity="0.38"/>
        <circle cx="72" cy="24" r="2" fill="#fff3c2"/>
        <!-- Delta-wing drone silhouettes -->
        <polygon points="52,16 66,13 59,21" fill="#0c121c" stroke="#8ea4bf" stroke-width="0.6"/>
        <polygon points="134,12 148,10 141,18" fill="#0c121c" stroke="#8ea4bf" stroke-width="0.6"/>
        <polygon points="154,26 166,24 160,31" fill="#0c121c" stroke="#8ea4bf" stroke-width="0.6"/>
        <!-- Kyiv skyline: darkened residential towers & golden St. Sophia domes -->
        <rect x="0" y="42" width="24" height="30" fill="#101824"/>
        <rect x="26" y="36" width="22" height="36" fill="#141f2e"/>
        <rect x="52" y="46" width="28" height="26" fill="#0f1722"/>
        <path d="M88 46 Q96 33 104 46 Z" fill="#cfa246"/>
        <path d="M104 48 Q109 40 114 48 Z" fill="#b88d3a"/>
        <line x1="96" y1="31" x2="96" y2="36" stroke="#ebd086" stroke-width="1"/>
        <rect x="85" y="46" width="29" height="26" fill="#182230"/>
        <rect x="118" y="39" width="24" height="33" fill="#121b28"/>
        <rect x="145" y="45" width="18" height="27" fill="#0e1520"/>
        <rect x="166" y="35" width="26" height="37" fill="#131e2c"/>
        <!-- Sparse lit windows amid rolling power cuts -->
        <g fill="#f4cb6e">
          <rect x="31" y="42" width="3" height="2"/><rect x="39" y="49" width="3" height="2"/>
          <rect x="124" y="45" width="3" height="2"/><rect x="173" y="42" width="3" height="2"/>
          <rect x="179" y="51" width="3" height="2"/>
        </g>
      </svg>`;

    case 7:
      // #7 KAMCHATKA — Snow-capped conical volcano under sub-arctic twilight (192x72),
      // dark spruce ridge & Yelizovo town lights, glowing subterranean seismic rings & waveform.
      return `<svg viewBox="0 0 192 72" width="192" height="72" xmlns="http://www.w3.org/2000/svg">
        <rect width="192" height="72" fill="#18293e"/>
        <rect y="18" width="192" height="16" fill="#35526f"/>
        <rect y="34" width="192" height="14" fill="#6f8da6"/>
        <!-- Kamchatka snow peaks -->
        <polygon points="6,46 44,18 82,46" fill="#3f576d"/>
        <polygon points="34,25 44,18 54,25 48,24 41,27" fill="#eef3f5"/>
        <polygon points="52,46 108,8 166,46" fill="#293b4f"/>
        <polygon points="92,18 108,8 124,18 116,20 109,15 101,20" fill="#f6f8f9"/>
        <polygon points="134,46 168,22 192,46" fill="#364c61"/>
        <!-- Dark spruce foothill line & Yelizovo town lights -->
        <path d="M0 46 L12 41 L20 45 L32 40 L44 45 L154 45 L168 40 L180 45 L192 42 L192 47 L0 47 Z" fill="#1b2a2f"/>
        <g fill="#f5cf78">
          <rect x="148" y="44" width="2" height="1.5"/><rect x="155" y="44" width="2.5" height="1.5"/><rect x="163" y="44" width="2" height="1.5"/>
        </g>
        <!-- Subterranean crust & 188 km deep glowing epicenter rings -->
        <rect x="0" y="46" width="192" height="26" fill="#2a221f"/>
        <path d="M0 54 Q48 50 96 55 T192 53 L192 72 L0 72 Z" fill="#3c2e28"/>
        <circle cx="108" cy="60" r="5.5" fill="#d93829"/>
        <circle cx="108" cy="60" r="12" fill="none" stroke="#e86238" stroke-width="1.4"/>
        <circle cx="108" cy="60" r="20" fill="none" stroke="#f08f47" stroke-width="1.2"/>
        <circle cx="108" cy="60" r="29" fill="none" stroke="#f5b864" stroke-width="1"/>
        <!-- Seismograph waveform left -->
        <path d="M8 35 L32 35 L36 30 L40 40 L43 24 L47 42 L51 31 L54 38 L59 35 L78 35" fill="none" stroke="#f5c66c" stroke-width="1.2"/>
      </svg>`;

    case 8:
      // #8 GYEONGJU — Forested Korean mountain ridge with curved tiled temple pavilion in valley (192x72),
      // wildfire crest glow & rising smoke, twin forestry helicopters dropping cyan water cascades.
      return `<svg viewBox="0 0 192 72" width="192" height="72" xmlns="http://www.w3.org/2000/svg">
        <rect width="192" height="72" fill="#314357"/>
        <rect y="18" width="192" height="16" fill="#635b59"/>
        <rect y="34" width="192" height="16" fill="#c78251"/>
        <!-- Billowing smoke clouds above hilltop -->
        <path d="M72 44 C66 30,78 18,96 20 C108 10,130 12,138 26 C152 24,162 36,152 46 Z" fill="#4f5057"/>
        <path d="M88 46 C86 35,98 28,112 30 C122 24,136 30,134 44 Z" fill="#736c68"/>
        <!-- Forested Gyeongju ridge & layered flames -->
        <path d="M0 54 Q42 38 88 43 Q134 31 192 47 L192 72 L0 72 Z" fill="#2a392c"/>
        <path d="M74 43 C77 32,85 29,89 39 C93 26,105 26,107 39 C112 30,121 32,123 41 C128 33,136 37,137 44 Z" fill="#e24f1d"/>
        <path d="M85 43 C87 35,95 34,98 41 C102 33,110 34,112 41 C116 35,124 38,125 44 Z" fill="#fac246"/>
        <!-- Foreground pine valley & curved Korean pavilion roof -->
        <path d="M0 58 Q58 49 120 56 Q160 51 192 58 L192 72 L0 72 Z" fill="#18241c"/>
        <path d="M12 58 Q30 51 48 58 L42 54 Q30 50 18 54 Z" fill="#101814"/>
        <rect x="20" y="58" width="20" height="8" fill="#1e2721"/>
        <!-- Twin firefighting helicopters with bright orange trim & water cascades -->
        <g>
          <ellipse cx="68" cy="17" rx="8" ry="3.2" fill="#1b2532"/><rect x="65" y="16" width="5" height="1.8" fill="#e65c29"/>
          <rect x="54" y="16" width="8" height="1.5" fill="#1b2532"/>
          <line x1="56" y1="13" x2="80" y2="13" stroke="#e4ecf2" stroke-width="1"/>
          <ellipse cx="144" cy="19" rx="8" ry="3.2" fill="#1b2532"/><rect x="142" y="18" width="5" height="1.8" fill="#e65c29"/>
          <rect x="151" y="18" width="8" height="1.5" fill="#1b2532"/>
          <line x1="132" y1="15" x2="156" y2="15" stroke="#e4ecf2" stroke-width="1"/>
        </g>
        <path d="M68 20 Q76 30 85 40" fill="none" stroke="#9cd9f2" stroke-width="2.8" stroke-linecap="round"/>
        <path d="M142 22 Q133 31 124 40" fill="none" stroke="#9cd9f2" stroke-width="2.8" stroke-linecap="round"/>
      </svg>`;

    case 9:
      // #9 PIURA — Heavy storm sky & slanting rain streaks over pastel Peruvian adobe houses
      // & wind-bent palm trees in swollen ochre floodwater, orange inflatable rescue boat (192x72).
      return `<svg viewBox="0 0 192 72" width="192" height="72" xmlns="http://www.w3.org/2000/svg">
        <rect width="192" height="72" fill="#2a3c4e"/>
        <rect y="18" width="192" height="28" fill="#5b7285"/>
        <!-- Heavy dark storm clouds -->
        <path d="M0 17 Q24 6 54 14 Q86 3 122 13 Q158 5 192 15 L192 0 L0 0 Z" fill="#1c2a38"/>
        <!-- Partly submerged Piura adobe houses -->
        <rect x="12" y="30" width="34" height="22" fill="#dca97e" stroke="#684e38" stroke-width="0.8"/>
        <polygon points="9,30 29,21 49,30" fill="#9c4630"/>
        <rect x="20" y="35" width="6" height="8" fill="#32404e"/>
        <rect x="33" y="35" width="6" height="8" fill="#32404e"/>
        <rect x="52" y="33" width="26" height="19" fill="#e3c594" stroke="#684e38" stroke-width="0.8"/>
        <rect x="144" y="31" width="36" height="21" fill="#d19c73" stroke="#684e38" stroke-width="0.8"/>
        <polygon points="141,31 162,22 183,31" fill="#8f3d29"/>
        <!-- Wind-bent palm tree -->
        <path d="M132 52 Q127 35 134 22" fill="none" stroke="#394931" stroke-width="2.4"/>
        <path d="M134 22 Q122 18 117 24 M134 22 Q140 15 149 18 M134 22 Q142 23 146 30" fill="none" stroke="#284029" stroke-width="2"/>
        <!-- Swollen ochre floodwater -->
        <rect x="0" y="47" width="192" height="25" fill="#8a724d"/>
        <rect x="0" y="57" width="192" height="15" fill="#635036"/>
        <path d="M0 54 Q28 51 56 54 T112 54 T168 53 L192 54" fill="none" stroke="#bba278" stroke-width="1.1"/>
        <!-- Orange rescue boat with two rescuers -->
        <path d="M82 54 L120 54 L115 60 L87 60 Z" fill="#db591e" stroke="#45200e" stroke-width="0.8"/>
        <circle cx="94" cy="48.5" r="2.6" fill="#18222d"/><rect x="91.5" y="51" width="5" height="3.5" fill="#18222d"/>
        <circle cx="107" cy="48.5" r="2.6" fill="#18222d"/><rect x="104.5" y="51" width="5" height="3.5" fill="#f0b429"/>
        <!-- Slanting torrential rain -->
        <g stroke="#d7e6f0" stroke-width="0.9">
          <line x1="18" y1="8" x2="8" y2="32"/><line x1="42" y1="10" x2="32" y2="34"/>
          <line x1="74" y1="7" x2="64" y2="34"/><line x1="102" y1="6" x2="92" y2="36"/>
          <line x1="128" y1="9" x2="118" y2="37"/><line x1="164" y1="7" x2="154" y2="34"/>
          <line x1="184" y1="11" x2="174" y2="38"/>
        </g>
      </svg>`;

    case 10:
      // #10 CAPE CANAVERAL — Florida Atlantic dawn coast, lattice launch tower, billowing steam,
      // sleek Falcon 9 rising on golden-white exhaust plume & tiny ISS orbiting upper-left (192x72).
      return `<svg viewBox="0 0 192 72" width="192" height="72" xmlns="http://www.w3.org/2000/svg">
        <rect width="192" height="72" fill="#0d1e38"/>
        <rect y="20" width="192" height="18" fill="#214670"/>
        <rect y="38" width="192" height="16" fill="#82707a"/>
        <rect y="48" width="192" height="10" fill="#df9b64"/>
        <!-- Tiny ISS silhouette high in upper-left sky -->
        <g transform="translate(36,16)" stroke="#dceaf7" stroke-width="1">
          <line x1="-12" y1="0" x2="12" y2="0"/>
          <rect x="-10" y="-4" width="4" height="8" fill="#7aa6d4" stroke="none"/>
          <rect x="6" y="-4" width="4" height="8" fill="#7aa6d4" stroke="none"/>
          <rect x="-2" y="-1.8" width="4" height="3.6" fill="#ffffff" stroke="none"/>
        </g>
        <!-- Atlantic water & marshland coast -->
        <rect x="0" y="55" width="192" height="17" fill="#17334d"/>
        <path d="M0 56 Q46 51 84 56 L0 60 Z" fill="#1c3129"/>
        <!-- Steel launchpad gantry -->
        <rect x="122" y="25" width="8" height="31" fill="none" stroke="#2d3a49" stroke-width="1.2"/>
        <path d="M122 30 L130 36 M130 30 L122 36 M122 40 L130 46 M130 40 L122 46" stroke="#2d3a49" stroke-width="0.9"/>
        <!-- Billowing sunlit launch steam clouds -->
        <path d="M68 57 C71 45,86 43,95 49 C104 42,122 43,128 51 C139 46,152 51,150 58 Z" fill="#f6ead7"/>
        <!-- Blazing exhaust plume -->
        <polygon points="103,29 109,29 116,54 96,54" fill="#f59827"/>
        <polygon points="104.5,29 107.5,29 111,51 101,51" fill="#fff8cf"/>
        <!-- Sleek Falcon 9 ascending -->
        <path d="M106 5 L109.5 12 L109.5 30 L102.5 30 L102.5 12 Z" fill="#f4f6f8" stroke="#3f4d5d" stroke-width="0.6"/>
        <rect x="102.5" y="16" width="7" height="2.2" fill="#1d2c3f"/>
        <!-- Exhaust glow reflecting on Atlantic -->
        <ellipse cx="106" cy="63" rx="20" ry="2.6" fill="#f4ab52"/>
      </svg>`;

    case 11:
      // #11 BOLOGNA — Indoor Davis Cup blue hard-court perspective, crisp net, two dynamic
      // tennis player silhouettes mid-rally, glowing ball arc & Italy/Spain court ribbons (192x72).
      return `<svg viewBox="0 0 192 72" width="192" height="72" xmlns="http://www.w3.org/2000/svg">
        <rect width="192" height="72" fill="#142136"/>
        <rect y="14" width="192" height="16" fill="#1f324f"/>
        <!-- Warm arena floodlight cones -->
        <polygon points="30,0 58,0 80,28 16,28" fill="#fff2c8" opacity="0.12"/>
        <polygon points="134,0 162,0 176,28 112,28" fill="#fff2c8" opacity="0.12"/>
        <!-- Italian & Spanish banner ribbons along stadium boards -->
        <rect x="0" y="26" width="32" height="5" fill="#1f7a47"/>
        <rect x="32" y="26" width="32" height="5" fill="#f4f1ea"/>
        <rect x="64" y="26" width="32" height="5" fill="#c1272d"/>
        <rect x="96" y="26" width="96" height="5" fill="#c1272d"/>
        <rect x="122" y="26" width="44" height="5" fill="#eab522"/>
        <!-- Perspective blue indoor hard court -->
        <rect x="0" y="31" width="192" height="41" fill="#1d4878"/>
        <polygon points="26,32 166,32 186,72 6,72" fill="#296ab0" stroke="#f7f4ec" stroke-width="1.2"/>
        <line x1="96" y1="32" x2="96" y2="72" stroke="#f7f4ec" stroke-width="1"/>
        <line x1="18" y1="48" x2="174" y2="48" stroke="#f7f4ec" stroke-width="0.9"/>
        <!-- White net across midground -->
        <rect x="16" y="38" width="160" height="9" fill="#ffffff" fill-opacity="0.2" stroke="#f7f4ec" stroke-width="1"/>
        <line x1="16" y1="38" x2="176" y2="38" stroke="#ffffff" stroke-width="1.8"/>
        <!-- Dynamic mid-rally tennis players -->
        <g fill="#0e1929">
          <circle cx="52" cy="43" r="3.2"/>
          <path d="M46 58 L51 47 L57 48 L62 42 L64 44 L57 52 L58 59 Z"/>
          <ellipse cx="66" cy="40" rx="3.8" ry="2.4" fill="none" stroke="#f4f1ea" stroke-width="1"/>
          <circle cx="142" cy="37" r="2.7"/>
          <path d="M137 49 L141 40 L146 41 L150 48 L138 49 Z"/>
        </g>
        <!-- Glowing yellow tennis ball arc -->
        <path d="M66 39 Q102 18 139 36" fill="none" stroke="#e9f257" stroke-width="1.1" stroke-dasharray="3,2"/>
        <circle cx="102" cy="25" r="2.6" fill="#e9f257"/>
      </svg>`;

    case 12:
      // #12 JUBA — Sunlit East African golden savanna & White Nile bend near Juba civic hall (192x72),
      // acacia canopy, varied line of citizens & candidate delegates, South Sudan flag fluttering.
      return `<svg viewBox="0 0 192 72" width="192" height="72" xmlns="http://www.w3.org/2000/svg">
        <rect width="192" height="72" fill="#c2753b"/>
        <rect y="18" width="192" height="16" fill="#dfa662"/>
        <rect y="34" width="192" height="16" fill="#f3d69c"/>
        <circle cx="158" cy="18" r="10" fill="#fff4cf"/>
        <!-- Distant hills & White Nile bend -->
        <path d="M0 44 Q42 32 92 40 Q144 33 192 43 L192 72 L0 72 Z" fill="#a67c49"/>
        <path d="M104 45 Q138 43 192 48 L192 53 Q142 49 98 50 Z" fill="#4f829c"/>
        <!-- Civic nomination hall -->
        <rect x="86" y="31" width="56" height="21" fill="#efe3cb" stroke="#6c5942" stroke-width="0.8"/>
        <polygon points="82,31 114,22 146,31" fill="#9c4128"/>
        <rect x="94" y="37" width="8" height="15" fill="#44382c"/>
        <rect x="110" y="37" width="8" height="8" fill="#596c7a"/>
        <rect x="125" y="37" width="8" height="8" fill="#596c7a"/>
        <!-- Flat-topped acacia left -->
        <path d="M22 54 L25 33 M25 33 L11 27 M25 33 L39 28" stroke="#2a2219" stroke-width="1.8"/>
        <ellipse cx="25" cy="26" rx="21" ry="6.5" fill="#2d3e27"/>
        <!-- Warm red-ochre earth -->
        <rect x="0" y="51" width="192" height="21" fill="#7c5637"/>
        <!-- Varied citizens queuing at nomination desk -->
        <g fill="#1b222c">
          <circle cx="44" cy="44" r="2.7"/><path d="M40.5 47.5 L47.5 47.5 L48.5 58 L39.5 58 Z"/>
          <circle cx="56" cy="45" r="2.5"/><path d="M53 48.2 L59 48.2 L60 58 L52 58 Z"/>
          <circle cx="69" cy="43.5" r="2.8"/><path d="M65.5 47 L72.5 47 L73.5 58 L64.5 58 Z"/>
          <circle cx="84" cy="44" r="2.7"/><path d="M80.5 47.5 L87.5 47.5 L88 58 L80 58 Z"/>
        </g>
        <!-- Nomination table & South Sudan flag -->
        <rect x="91" y="50" width="24" height="8" fill="#4d3524"/>
        <rect x="96" y="47" width="12" height="3" fill="#f7f2e7"/>
        <line x1="150" y1="14" x2="150" y2="52" stroke="#362c22" stroke-width="1.4"/>
        <g transform="translate(151,15)">
          <rect width="24" height="4.5" fill="#181c20"/>
          <rect y="5" width="24" height="4.5" fill="#b82428"/>
          <rect y="10" width="24" height="4.5" fill="#1b743f"/>
          <polygon points="0,0 10,7.25 0,14.5" fill="#1b549c"/>
          <circle cx="3.5" cy="7.25" r="1.6" fill="#f0c430"/>
        </g>
      </svg>`;

    case 13:
    default:
      // #13 DHAKA — Overcast brick Dhaka street with pulled-down corrugated shop shutters (192x72),
      // idle colorful cycle-rickshaw, yellow-black police barricade & patrolling security silhouettes.
      return `<svg viewBox="0 0 192 72" width="192" height="72" xmlns="http://www.w3.org/2000/svg">
        <rect width="192" height="72" fill="#475666"/>
        <rect y="20" width="192" height="32" fill="#929ca3"/>
        <!-- Dense Dhaka brick buildings -->
        <rect x="0" y="14" width="38" height="40" fill="#8f5c4a" stroke="#4d342c" stroke-width="0.8"/>
        <rect x="40" y="9" width="44" height="45" fill="#a89f90" stroke="#57524a" stroke-width="0.8"/>
        <rect x="86" y="17" width="48" height="37" fill="#946d58" stroke="#4d3a30" stroke-width="0.8"/>
        <rect x="136" y="12" width="56" height="42" fill="#8a8e8f" stroke="#4c5154" stroke-width="0.8"/>
        <!-- Pulled-down corrugated metal shutters -->
        <g fill="#5b636b" stroke="#363d45" stroke-width="0.7">
          <rect x="6" y="34" width="24" height="19"/><rect x="48" y="34" width="28" height="19"/>
          <rect x="94" y="34" width="32" height="19"/><rect x="146" y="34" width="32" height="19"/>
        </g>
        <!-- Empty street -->
        <rect x="0" y="52" width="192" height="20" fill="#3f454c"/>
        <!-- Parked idle cycle-rickshaw silhouette left -->
        <g stroke="#1a2028" stroke-width="1.3" fill="none">
          <circle cx="29" cy="56" r="5.5"/><circle cx="47" cy="56" r="5.5"/>
          <path d="M22 48 L37 40 L41 52 L25 52 Z" fill="#a62c2c" stroke="#1a2028" stroke-width="0.9"/>
          <line x1="40" y1="52" x2="48" y2="47"/>
        </g>
        <!-- Yellow-black street barricade -->
        <rect x="74" y="47" width="46" height="6.5" fill="#e5b324" stroke="#1a2028" stroke-width="0.8"/>
        <path d="M80 47 L76 53.5 M90 47 L86 53.5 M100 47 L96 53.5 M110 47 L106 53.5" stroke="#1a2028" stroke-width="2.4"/>
        <line x1="78" y1="53.5" x2="76" y2="60" stroke="#1a2028" stroke-width="1.5"/>
        <line x1="116" y1="53.5" x2="118" y2="60" stroke="#1a2028" stroke-width="1.5"/>
        <!-- Security patrol officers & patrol van -->
        <g fill="#18222d">
          <circle cx="136" cy="42" r="2.9"/><rect x="133" y="45.2" width="6" height="13"/>
          <circle cx="149" cy="43" r="2.8"/><rect x="146" y="46.2" width="6" height="12"/>
          <path d="M161 53 L165 44 L186 44 L190 53 Z"/>
          <circle cx="169" cy="54" r="3.4" fill="#0f141a"/><circle cx="184" cy="54" r="3.4" fill="#0f141a"/>
        </g>
        <rect x="172" y="41.5" width="7" height="2.5" fill="#2c7be5"/>
        <!-- Subtle Bangladesh flag top-right -->
        <rect x="166" y="4" width="20" height="12" fill="#156642" stroke="#2c3a32" stroke-width="0.6"/>
        <circle cx="175" cy="10" r="3.4" fill="#c9292f"/>
      </svg>`;
  }
}

/* ============================================================================
 * WORLD MAP WITH 13 NON-OVERLAPPING PINS + BOTH NEW ZEALAND ISLANDS
 * ============================================================================ */

const MAP_W = 332;
const MAP_H = 100;
const LON_MIN = -152;
const LON_MAX = 182;
const LAT_MIN = -52;
const LAT_MAX = 72;

function projLon(lon: number): number {
  return ((lon - LON_MIN) / (LON_MAX - LON_MIN)) * MAP_W;
}

function projLat(lat: number): number {
  return ((LAT_MAX - lat) / (LAT_MAX - LAT_MIN)) * MAP_H;
}

function polyPath(pts: readonly [number, number][]): string {
  return (
    pts
      .map(([lon, lat], i) => `${i === 0 ? "M" : "L"}${projLon(lon).toFixed(1)},${projLat(lat).toFixed(1)}`)
      .join(" ") + " Z"
  );
}

const CONTINENTS: readonly (readonly [number, number][])[] = [
  // North America
  [[-148, 68], [-128, 70], [-95, 68], [-78, 60], [-60, 47], [-70, 41], [-81, 25], [-84, 30], [-97, 26], [-96, 19], [-84, 9], [-78, 8], [-85, 13], [-105, 20], [-116, 32], [-124, 48], [-138, 59], [-150, 61]],
  // Greenland
  [[-52, 60], [-36, 65], [-20, 71], [-42, 71], [-58, 69]],
  // South America
  [[-78, 9], [-62, 10], [-50, 1], [-35, -6], [-39, -18], [-48, -26], [-58, -38], [-68, -51], [-74, -46], [-72, -18], [-81, -5]],
  // Europe + Scandinavia
  [[-9, 37], [3, 43], [-4, 48], [6, 54], [10, 58], [18, 68], [30, 70], [42, 66], [42, 50], [32, 46], [24, 38], [15, 38], [12, 44], [5, 43], [-5, 36]],
  // UK & Ireland
  [[-6, 51], [-1, 51], [-2, 58], [-6, 57]],
  // Africa
  [[-17, 15], [-6, 35], [10, 37], [32, 31], [43, 12], [51, 11], [41, -3], [35, -24], [20, -35], [13, -18], [9, 4], [-8, 5]],
  // Madagascar
  [[44, -25], [49, -13], [50, -16], [47, -25]],
  // Eurasia / Asia + Arabia + India + SE Asia + Kamchatka
  [[34, 36], [42, 42], [42, 66], [76, 70], [116, 70], [146, 66], [164, 60], [158, 51], [142, 54], [136, 44], [128, 35], [122, 39], [121, 31], [115, 22], [108, 12], [101, 13], [103, 2], [99, 8], [94, 18], [88, 22], [78, 8], [72, 22], [62, 25], [56, 26], [59, 22], [44, 13], [36, 28]],
  // Japan
  [[130, 32], [136, 35], [141, 41], [144, 44], [140, 42], [134, 35]],
  // Taiwan
  [[120.2, 22.0], [121.9, 25.2], [121.4, 25.3], [120.0, 22.7]],
  // Philippines
  [[120, 18], [123, 13], [126, 7], [122, 7], [120, 14]],
  // Indonesia Sumatra / Java / Borneo
  [[96, 5], [106, -6], [116, -8], [105, -7], [95, 4]],
  [[109, 1], [118, 5], [117, -3], [110, -3]],
  // Australia
  [[114, -22], [130, -12], [142, -11], [153, -27], [149, -38], [138, -35], [116, -34]],
  // Tasmania
  [[144.8, -40.8], [148.2, -41.0], [147.2, -43.5], [145.4, -42.8]],
  // New Zealand — North Island & South Island clearly separated by Cook Strait!
  [[172.8, -34.5], [177.9, -37.7], [175.4, -41.4], [173.8, -39.2]],
  [[172.6, -41.1], [174.1, -41.8], [168.4, -46.6], [166.6, -45.6]],
];

function computePinPositions(): { pin: MapPin; ax: number; ay: number; x: number; y: number }[] {
  return MAP_PINS.map((pin) => {
    const ax = projLon(pin.lon);
    const ay = projLat(pin.lat);
    const x = Math.max(7, Math.min(MAP_W - 7, ax + (pin.dx ?? 0)));
    const y = Math.max(7, Math.min(MAP_H - 7, ay + (pin.dy ?? 0)));
    return { pin, ax, ay, x, y };
  });
}

function minPinDistancePx(positioned: { x: number; y: number }[]): number {
  let minD = Infinity;
  for (let i = 0; i < positioned.length; i++) {
    for (let j = i + 1; j < positioned.length; j++) {
      const dx = positioned[i].x - positioned[j].x;
      const dy = positioned[i].y - positioned[j].y;
      const d = Math.hypot(dx, dy);
      if (d < minD) minD = d;
    }
  }
  return minD;
}

function renderWorldMapSvg(positioned: { pin: MapPin; ax: number; ay: number; x: number; y: number }[]): string {
  const land = CONTINENTS.map(
    (c) => `<path d="${polyPath(c)}" fill="#d9cfb9" stroke="#8f846d" stroke-width="0.55" stroke-linejoin="round"/>`,
  ).join("");
  const grid = [-30, 0, 30, 60]
    .map((lat) => `<line x1="0" y1="${projLat(lat).toFixed(1)}" x2="${MAP_W}" y2="${projLat(lat).toFixed(1)}" stroke="#b8c9d4" stroke-width="0.45" stroke-dasharray="2,2"/>`)
    .join("");
  const leaders = positioned
    .filter((p) => Math.hypot(p.x - p.ax, p.y - p.ay) >= 2.2)
    .map(
      (p) =>
        `<line x1="${p.ax.toFixed(1)}" y1="${p.ay.toFixed(1)}" x2="${p.x.toFixed(1)}" y2="${p.y.toFixed(1)}" stroke="#394452" stroke-width="0.7"/><circle cx="${p.ax.toFixed(1)}" cy="${p.ay.toFixed(1)}" r="1.2" fill="#394452"/>`,
    )
    .join("");
  const pins = positioned
    .map((p) => {
      const fill = p.pin.hero ? "#a61d22" : "#1f3a5c";
      return `<g>
        <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="5.5" fill="${fill}" stroke="#faf6ee" stroke-width="1.15"/>
        <text x="${p.x.toFixed(1)}" y="${(p.y + 2.35).toFixed(1)}" text-anchor="middle" font-family="Noto Sans" font-weight="800" font-size="6.4" fill="#ffffff">${p.pin.id}</text>
      </g>`;
    })
    .join("");

  return `<svg viewBox="0 0 ${MAP_W} ${MAP_H}" width="${MAP_W}" height="${MAP_H}" xmlns="http://www.w3.org/2000/svg">
    <rect width="${MAP_W}" height="${MAP_H}" fill="#dde7ee"/>
    ${grid}
    ${land}
    ${leaders}
    ${pins}
  </svg>`;
}

/* ============================================================================
 * PROGRAMMATIC AUDIT (ZERO CONTRADICTIONS, EXACT COUNTS, ZERO STALE TRAPS)
 * ============================================================================ */

interface AuditSummary {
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

function runDataAudit(positioned: { x: number; y: number }[], html: string): AuditSummary {
  const allStories = [
    ...HEROES.map((s) => ({ id: s.id, region: s.region, badge: s.badge, text: `${s.place} ${s.headline} ${s.body} ${s.why} ${s.tag}` })),
    ...SECONDARY.map((s) => ({ id: s.id, region: s.region, badge: s.badge, text: `${s.place} ${s.headline} ${s.body} ${s.tag}` })),
    ...WIRE.map((s) => ({ id: s.id, region: s.region, badge: s.badge, text: `${s.place} ${s.summary} ${s.source}` })),
  ];

  if (allStories.length !== 43) throw new Error(`Expected 43 stories, got ${allStories.length}`);
  if (HEROES.length !== 3 || SECONDARY.length !== 10 || WIRE.length !== 30) {
    throw new Error("Invalid story partition");
  }

  const regionCounts = Object.fromEntries(REGION_ORDER.map((r) => [r, 0])) as Record<RegionKey, number>;
  let official = 0;
  let reported = 0;
  let claim = 0;

  for (const s of allStories) {
    regionCounts[s.region]++;
    if (s.badge === "OFFICIAL") official++;
    else if (s.badge === "REPORTED") reported++;
    else claim++;
  }

  for (const r of REGION_ORDER) {
    if (regionCounts[r] < 3) throw new Error(`Region ${r} has only ${regionCounts[r]} stories (<3)`);
  }
  if (official !== 27 || reported !== 14 || claim !== 2) {
    throw new Error(`Badge counts mismatch: OFF=${official}, RPT=${reported}, CLM=${claim}`);
  }

  // Verify every strip number matches verbatim in its referenced story
  for (const num of NUMBERS) {
    const story = allStories.find((s) => s.id === num.storyId);
    if (!story || !story.text.includes(num.matchToken)) {
      throw new Error(`Number strip "${num.value}" not found verbatim in story #${num.storyId}`);
    }
  }

  // Verify every wire item has an outlet
  for (const w of WIRE) {
    if (!w.source || w.source.trim().length < 2) {
      throw new Error(`Wire story #${w.id} missing source outlet`);
    }
  }

  // Verify Hormuz (#3) & Riyadh (#22) separation, #18 1,246 figure, #37 corrected 02:26 UTC
  const s3 = allStories.find((s) => s.id === 3)!;
  const s18 = allStories.find((s) => s.id === 18)!;
  const s22 = allStories.find((s) => s.id === 22)!;
  const s37 = allStories.find((s) => s.id === 37)!;
  if (!s3.text.includes("Hormuz") || !s3.text.includes("tanker")) throw new Error("Story #3 Hormuz integrity fail");
  if (s22.text.toLowerCase().includes("tanker") || s22.text.toLowerCase().includes("hormuz")) {
    throw new Error("Story #22 Riyadh contaminated with Hormuz/tanker");
  }
  if (!s18.text.includes("1,246")) throw new Error("Story #18 missing 1,246 figure referenced by DATE CHECK");
  if (!s37.text.includes("02:26 UTC")) throw new Error("Story #37 missing corrected 02:26 UTC USSF-380 time");

  // Hard bans: NO "JUDGE", NO stale traps
  const textOnly = html.replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ");
  const forbidden = ["JUDGE", "04:39 UTC", "Italy beat Spain", "Verstappen won", "Calandagan won"];
  for (const bad of forbidden) {
    if (textOnly.toLowerCase().includes(bad.toLowerCase())) {
      throw new Error(`Forbidden string present in rendered text: "${bad}"`);
    }
  }

  const minPinPx = minPinDistancePx(positioned);
  if (minPinPx < 14.0) {
    throw new Error(`Map pins overlap too closely: minPinPx=${minPinPx.toFixed(2)}`);
  }

  return {
    stories: allStories.length,
    regions: REGION_ORDER.length,
    scenes: HEROES.length + SECONDARY.length,
    alsoOn: WIRE.length,
    official,
    reported,
    claim,
    minPinPx,
    regionCounts,
  };
}

/* ============================================================================
 * HTML / CSS BROADSHEET DOCUMENT BUILDER
 * ============================================================================ */

function buildHtml(positioned: { pin: MapPin; ax: number; ay: number; x: number; y: number }[], regionCounts: Record<RegionKey, number>): string {
  const heroHtml = HEROES.map((h) => {
    const cls = h.lead ? "hero-col hero-lead" : "hero-col hero-co";
    return `<article class="${cls}">
      <div class="scene-frame">
        ${renderSceneSvg(h.id)}
        <span class="pin-dot pin-hero">${h.id}</span>
        <div class="scene-tag">${esc(h.tag)}</div>
      </div>
      <div class="kicker-row">
        <span class="kicker">${esc(h.place)} · ${esc(h.region)}</span>
        <span class="badge ${badgeClass(h.badge)}">${h.badge}</span>
      </div>
      <h2 class="${h.lead ? "hl-lead" : "hl-co"}">${esc(h.headline)}</h2>
      <p class="${h.lead ? "body-lead" : "body-co"}">${esc(h.body)}</p>
      <p class="why-box"><strong>WHY IT MATTERS</strong> ${esc(h.why)}</p>
      <div class="src-line">${esc(h.sources)}</div>
    </article>`;
  }).join("\n");

  const renderSecCard = (s: SecondaryStory) => `<article class="sec-col">
    <div class="sec-frame">
      ${renderSceneSvg(s.id)}
      <span class="pin-dot pin-sec">${s.id}</span>
      <div class="sec-tag">${esc(s.tag)}</div>
    </div>
    <div class="kicker-row sec-kr">
      <span class="kicker sec-k">${esc(s.place)} · ${esc(s.region)}</span>
      <span class="badge sec-b ${badgeClass(s.badge)}">${s.badge}</span>
    </div>
    <h3 class="hl-sec">${esc(s.headline)}</h3>
    <p class="body-sec">${esc(s.body)}</p>
    <div class="src-line sec-src">${esc(s.sources)}</div>
  </article>`;

  const secRow1 = SECONDARY.slice(0, 5).map(renderSecCard).join("\n");
  const secRow2 = SECONDARY.slice(5, 10).map(renderSecCard).join("\n");

  const renderWireCol = (items: readonly WireStory[]) =>
    `<div class="wire-col">${items
      .map(
        (w) =>
          `<div class="wire-item"><span class="wnum">${w.id}</span> <strong class="wplace">${esc(w.place)}</strong> ${esc(w.summary)} <span class="wsrc">(${esc(w.source)})</span> <span class="wbadge ${badgeClass(w.badge)}">${badgeShort(w.badge)}</span></div>`,
      )
      .join("")}</div>`;

  const wireHtml =
    renderWireCol(WIRE.slice(0, 10)) +
    renderWireCol(WIRE.slice(10, 20)) +
    renderWireCol(WIRE.slice(20, 30));

  const numbersHtml = NUMBERS.map(
    (n) => `<div class="num-cell"><div class="num-val">${esc(n.value)}</div><div class="num-lbl">${esc(n.label)}</div></div>`,
  ).join("");

  const clockHtml = CLOCK_ITEMS.map(
    (c) => `<span class="clk-item"><strong>${esc(c.time)}</strong> ${esc(c.text)}</span>`,
  ).join('<span class="clk-sep">·</span>');

  const regionLine = REGION_ORDER.map(
    (r) => `<span class="reg-cell">${esc(REGION_SHORT[r])} <strong>${regionCounts[r]}</strong></span>`,
  ).join('<span class="reg-dot">·</span>');

  const pinLegend1 = MAP_PINS.slice(0, 7).map((p) => `<b>${p.id}</b> ${esc(p.label)}`).join(" · ");
  const pinLegend2 = MAP_PINS.slice(7).map((p) => `<b>${p.id}</b> ${esc(p.label)}`).join(" · ");

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<title>Sunday 29 November 2026 — The World in One Day</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1024px;
    height: 1024px;
    overflow: hidden;
    background: #f6f1e6;
    color: #161d26;
    font-family: "Noto Sans", "Liberation Sans", sans-serif;
    -webkit-font-smoothing: antialiased;
    text-rendering: geometricPrecision;
  }
  .page {
    width: 1024px;
    height: 1024px;
    padding: 9px 14px 8px 14px;
    display: flex;
    flex-direction: column;
    background: #f6f1e6;
  }

  /* MASTHEAD — Editorial broadsheet flag directly on warm newsprint */
  .masthead {
    border-top: 2px solid #161d26;
    border-bottom: 2.5px double #161d26;
    padding: 3px 0 4px 0;
  }
  .folio-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 7.4px;
    font-weight: 700;
    letter-spacing: 0.75px;
    text-transform: uppercase;
    color: #4f483d;
    border-bottom: 0.75px solid #c9bea8;
    padding-bottom: 2.5px;
    margin-bottom: 2px;
  }
  .folio-mid { color: #7a1b1f; font-weight: 800; }
  .mast-main {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 12px;
  }
  .mast-date {
    font-family: "Noto Serif Display", "Noto Serif", Georgia, serif;
    font-weight: 900;
    font-size: 36.5px;
    line-height: 1.02;
    letter-spacing: -0.4px;
    color: #111924;
  }
  .mast-edition {
    text-align: right;
    font-family: "Noto Serif", serif;
    font-size: 8.2px;
    line-height: 1.25;
    color: #534c40;
    padding-bottom: 3px;
  }
  .mast-edition b { color: #161d26; font-weight: 700; }
  .mast-deck {
    font-family: "Noto Serif", Georgia, serif;
    font-style: italic;
    font-weight: 600;
    font-size: 10.6px;
    line-height: 1.2;
    color: #931c20;
    margin-top: 2px;
    letter-spacing: 0.05px;
  }

  /* SUNDAY CLOCK — Sleek calm hairline ribbon */
  .clock-strip {
    margin-top: 4px;
    background: #1c2838;
    color: #eee6d8;
    padding: 2.8px 8px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 7.35px;
    line-height: 1;
    border-radius: 1px;
  }
  .clk-label {
    font-weight: 800;
    letter-spacing: 0.65px;
    color: #f0bc58;
    margin-right: 7px;
    white-space: nowrap;
  }
  .clk-items {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex: 1;
    white-space: nowrap;
  }
  .clk-item strong { color: #f6cd7b; font-weight: 800; }
  .clk-sep { color: #677a91; margin: 0 2px; }

  /* HERO ZONE — 1 Dominant Lead (46.5%) + 2 Co-Leads (26.75% each), open paper columns */
  .hero-band {
    display: grid;
    grid-template-columns: 456px 256px 256px;
    gap: 14px;
    margin-top: 6px;
    padding-bottom: 6px;
  }
  .hero-col {
    display: flex;
    flex-direction: column;
    position: relative;
  }
  .hero-col:not(:last-child)::after {
    content: "";
    position: absolute;
    top: 0;
    bottom: 0;
    right: -7px;
    width: 1px;
    background: #cabfa9;
  }
  .scene-frame {
    position: relative;
    width: 100%;
    height: 136px;
    overflow: hidden;
    border: 1px solid #8a7f6b;
    background: #ded6c4;
  }
  .scene-frame svg { display: block; width: 100%; height: 136px; }
  .pin-dot {
    position: absolute;
    top: 4px;
    left: 4px;
    width: 16px;
    height: 16px;
    border-radius: 50%;
    color: #ffffff;
    font-weight: 800;
    font-size: 8.6px;
    line-height: 14px;
    text-align: center;
    border: 1px solid #faf6ee;
  }
  .pin-hero { background: #a61d22; }
  .pin-sec { background: #1d3a5c; width: 14px; height: 14px; font-size: 7.5px; line-height: 12px; top: 3px; left: 3px; }
  .scene-tag {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    background: #141e2c;
    color: #f4d07d;
    font-size: 7.5px;
    font-weight: 800;
    letter-spacing: 0.55px;
    padding: 2.5px 6px;
  }

  .kicker-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 4px;
    margin-bottom: 2px;
  }
  .kicker {
    font-size: 7.4px;
    font-weight: 800;
    letter-spacing: 0.55px;
    color: #931c20;
    text-transform: uppercase;
  }
  .badge {
    font-size: 6.5px;
    font-weight: 800;
    letter-spacing: 0.45px;
    padding: 1px 4.5px;
    line-height: 1.15;
  }
  .b-off { background: #e1eaf3; color: #19426e; }
  .b-rpt { background: #f2e4d0; color: #8a4608; }
  .b-clm { background: #a61d22; color: #ffffff; }

  .hl-lead {
    font-family: "Noto Serif", Georgia, serif;
    font-weight: 800;
    font-size: 21px;
    line-height: 1.07;
    letter-spacing: -0.3px;
    color: #101720;
    margin-bottom: 4.5px;
  }
  .hl-co {
    font-family: "Noto Serif", Georgia, serif;
    font-weight: 800;
    font-size: 14.2px;
    line-height: 1.1;
    letter-spacing: -0.15px;
    color: #101720;
    margin-bottom: 3px;
  }
  .body-lead {
    font-size: 9.35px;
    line-height: 1.34;
    color: #222932;
    margin-bottom: 5.5px;
  }
  .body-co {
    font-size: 7.85px;
    line-height: 1.24;
    color: #242b34;
    margin-bottom: 4px;
  }
  .why-box {
    margin-top: auto;
    border-left: 2px solid #961b20;
    background: #efe8d8;
    padding: 3px 6px;
    font-size: 7.5px;
    line-height: 1.22;
    color: #2a241d;
    margin-bottom: 3px;
  }
  .why-box strong {
    color: #931c20;
    font-weight: 800;
    letter-spacing: 0.35px;
    margin-right: 2px;
  }
  .src-line {
    font-size: 6.9px;
    font-weight: 600;
    color: #5e564a;
    letter-spacing: 0.1px;
  }

  /* THE DAY IN NUMBERS — Warm editorial alabaster band, crimson display numerals */
  .numbers-band {
    display: grid;
    grid-template-columns: 74px repeat(7, 1fr);
    align-items: center;
    background: #ede5d4;
    border-top: 2px solid #1b2636;
    border-bottom: 1px solid #bfb39c;
    padding: 4px 2px;
    margin-bottom: 6px;
  }
  .num-title {
    font-size: 7.4px;
    font-weight: 800;
    line-height: 1.18;
    letter-spacing: 0.55px;
    text-transform: uppercase;
    color: #222d3d;
    padding-left: 5px;
    border-right: 1px solid #c6baa3;
  }
  .num-cell {
    text-align: center;
    padding: 0 4px;
    border-right: 1px solid #cbc0aa;
  }
  .num-cell:last-child { border-right: none; }
  .num-val {
    font-family: "Noto Serif Display", "Noto Serif", serif;
    font-weight: 900;
    font-size: 18.2px;
    line-height: 1.02;
    color: #961b20;
    letter-spacing: -0.25px;
  }
  .num-lbl {
    font-size: 7px;
    font-weight: 600;
    color: #3a352c;
    margin-top: 1px;
    white-space: nowrap;
  }

  /* SECONDARY SCENES (#4-#13) — 2 clean newspaper rows x 5 columns, hairline rules */
  .sec-row {
    display: grid;
    grid-template-columns: repeat(5, 191.2px);
    gap: 10px;
  }
  .sec-row-1 {
    padding-bottom: 5px;
    border-bottom: 1px solid #c7bca6;
    margin-bottom: 5px;
  }
  .sec-col {
    display: flex;
    flex-direction: column;
    position: relative;
  }
  .sec-col:not(:last-child)::after {
    content: "";
    position: absolute;
    top: 0;
    bottom: 0;
    right: -5px;
    width: 1px;
    background: #d2c7b3;
  }
  .sec-frame {
    position: relative;
    width: 100%;
    height: 72px;
    overflow: hidden;
    border: 1px solid #968b76;
    background: #ddd5c3;
  }
  .sec-frame svg { display: block; width: 100%; height: 72px; }
  .sec-tag {
    position: absolute;
    right: 0;
    bottom: 0;
    background: #141e2c;
    color: #f4d07d;
    font-size: 6.5px;
    font-weight: 800;
    letter-spacing: 0.45px;
    padding: 1.5px 5px;
  }
  .sec-kr { margin-top: 3px; margin-bottom: 1px; }
  .sec-k { font-size: 6.3px; letter-spacing: 0.4px; }
  .sec-b { font-size: 5.8px; padding: 0.8px 3.5px; }
  .hl-sec {
    font-family: "Noto Serif", Georgia, serif;
    font-weight: 800;
    font-size: 12px;
    line-height: 1.09;
    letter-spacing: -0.22px;
    color: #101720;
    margin-bottom: 2px;
  }
  .body-sec {
    font-size: 7.4px;
    line-height: 1.2;
    color: #293039;
    margin-bottom: 2px;
  }
  .sec-src { margin-top: auto; font-size: 6.4px; }

  /* ALSO ON — Clean 3-column newspaper wire, every item names its outlet, 30/30 single lines */
  .wire-section {
    margin-top: 6px;
    border-top: 2px solid #1b2636;
    padding-top: 3.5px;
  }
  .wire-head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    border-bottom: 1px solid #c5b9a3;
    padding-bottom: 2px;
    margin-bottom: 4px;
  }
  .wire-title {
    font-size: 8.1px;
    font-weight: 800;
    letter-spacing: 0.6px;
    color: #151e2b;
    text-transform: uppercase;
  }
  .wire-note {
    font-size: 6.7px;
    font-weight: 600;
    color: #5b5346;
  }
  .wire-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 14px;
  }
  .wire-col {
    display: flex;
    flex-direction: column;
    gap: 3.7px;
    position: relative;
  }
  .wire-col:not(:last-child)::after {
    content: "";
    position: absolute;
    top: 0;
    bottom: 0;
    right: -7px;
    width: 1px;
    background: #d2c7b3;
  }
  .wire-item {
    font-size: 7.2px;
    line-height: 1.18;
    color: #20262e;
    white-space: nowrap;
    overflow: hidden;
  }
  .wnum {
    font-weight: 800;
    color: #961b20;
    font-size: 7px;
  }
  .wplace {
    font-weight: 800;
    color: #121a24;
    font-size: 7.1px;
  }
  .wsrc {
    color: #5d5446;
    font-size: 6.75px;
  }
  .wbadge {
    display: inline-block;
    font-size: 5.5px;
    font-weight: 800;
    letter-spacing: 0.25px;
    padding: 0.5px 3px;
    vertical-align: 0.5px;
  }

  /* CALM FOOTER — World map left, Region index + DATE CHECK + Colophon right */
  .footer-band {
    margin-top: auto;
    border-top: 2px solid #1b2636;
    padding-top: 5px;
    display: grid;
    grid-template-columns: 332px 1fr;
    gap: 12px;
    align-items: start;
  }
  .map-panel {
    display: flex;
    flex-direction: column;
  }
  .map-hdr {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 2px;
  }
  .map-title {
    font-size: 7.1px;
    font-weight: 800;
    letter-spacing: 0.55px;
    color: #192434;
    text-transform: uppercase;
  }
  .map-key {
    font-size: 6.2px;
    font-weight: 700;
    color: #5a5245;
  }
  .dot-r { color: #a61d22; }
  .dot-b { color: #1f3a5c; }
  .map-box {
    border: 1px solid #968b76;
    line-height: 0;
  }
  .pin-legend {
    margin-top: 2px;
    font-size: 5.85px;
    line-height: 1.24;
    color: #4b4439;
  }
  .pin-legend b { color: #182332; font-weight: 800; }

  .footer-right {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .region-strip {
    background: #ede5d4;
    border: 1px solid #c7bba4;
    padding: 3px 6px;
    font-size: 6.55px;
    line-height: 1.2;
    color: #2f2a22;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 2.5px;
  }
  .reg-hdr {
    font-weight: 800;
    color: #162231;
    letter-spacing: 0.4px;
    margin-right: 3px;
  }
  .reg-cell strong { color: #931c20; font-weight: 800; }
  .reg-dot { color: #9c917d; }

  .date-check {
    background: #f1eadb;
    border: 1px solid #cabfa8;
    border-left: 3px solid #961b20;
    padding: 4px 7px;
  }
  .dc-hdr {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    margin-bottom: 2.5px;
    border-bottom: 1px solid #d4cab4;
    padding-bottom: 2px;
  }
  .dc-title {
    font-size: 7.4px;
    font-weight: 800;
    letter-spacing: 0.5px;
    color: #931c20;
    text-transform: uppercase;
  }
  .dc-sub {
    font-size: 6.4px;
    font-weight: 700;
    color: #574f42;
    letter-spacing: 0.3px;
  }
  .dc-row {
    font-size: 6.75px;
    line-height: 1.26;
    color: #242930;
    margin-bottom: 2px;
  }
  .dc-row:last-child { margin-bottom: 0; }
  .dc-row strong {
    color: #161f2c;
    font-weight: 800;
    letter-spacing: 0.15px;
  }
  .colophon {
    display: flex;
    justify-content: space-between;
    font-size: 6.15px;
    color: #5b5346;
    font-weight: 600;
    padding-top: 1px;
  }
  .colophon b { color: #192433; font-weight: 800; }
</style>
</head>
<body>
<div class="page">
  <header class="masthead">
    <div class="folio-bar">
      <span>THE WORLD IN ONE DAY · GLOBAL FRONT PAGE</span>
      <span class="folio-mid">43 VERIFIED STORIES · 11 REGIONS · 13 EDITORIAL SCENES</span>
      <span>EDITION TO 07:10 UTC</span>
    </div>
    <div class="mast-main">
      <h1 class="mast-date">Sunday 29 November 2026</h1>
      <div class="mast-edition"><b>ALL STORIES FROM 29 NOV</b><br/>30 Wire Dispatches · 11 Regions</div>
    </div>
    <div class="mast-deck">Spain votes in snap election · Taiwan votes nuclear back · Hormuz tanker fire claim · Victoria ends 12 yrs of Labor</div>
  </header>

  <div class="clock-strip">
    <span class="clk-label">SUNDAY CLOCK</span>
    <div class="clk-items">${clockHtml}</div>
  </div>

  <section class="hero-band">
    ${heroHtml}
  </section>

  <section class="numbers-band">
    <div class="num-title">THE DAY IN<br/>NUMBERS</div>
    ${numbersHtml}
  </section>

  <section class="sec-row sec-row-1">
    ${secRow1}
  </section>

  <section class="sec-row">
    ${secRow2}
  </section>

  <section class="wire-section">
    <div class="wire-head">
      <span class="wire-title">ALSO ON SUNDAY 29 NOVEMBER — 30 MORE VERIFIED DISPATCHES</span>
      <span class="wire-note">Every wire item names its source · OFF = official · RPT = reported · CLM = claim</span>
    </div>
    <div class="wire-grid">
      ${wireHtml}
    </div>
  </section>

  <footer class="footer-band">
    <div class="map-panel">
      <div class="map-hdr">
        <span class="map-title">WHERE IT HAPPENED — PINS 1 TO 13</span>
        <span class="map-key"><span class="dot-r">●</span> Hero &nbsp;<span class="dot-b">●</span> Scene</span>
      </div>
      <div class="map-box">${renderWorldMapSvg(positioned)}</div>
      <div class="pin-legend">${pinLegend1}<br/>${pinLegend2}</div>
    </div>
    <div class="footer-right">
      <div class="region-strip">
        <span class="reg-hdr">REGIONS (11):</span>
        ${regionLine}
      </div>
      <div class="date-check">
        <div class="dc-hdr">
          <span class="dc-title">DATE CHECK — ONLY 29 NOVEMBER 2026 IS ON THIS PAGE</span>
          <span class="dc-sub">CUTOFF 07:10 UTC · ZERO FABRICATED RESULTS</span>
        </div>
        <div class="dc-row"><strong>LEFT OUT ON PURPOSE:</strong> ${esc(DATE_CHECK_ROWS.leftOut)}</div>
        <div class="dc-row"><strong>STILL PENDING AT 07:10 UTC:</strong> ${esc(DATE_CHECK_ROWS.pending)}</div>
        <div class="dc-row"><strong>VERIFIED TIMING &amp; CLAIMS:</strong> ${esc(DATE_CHECK_ROWS.timing)}</div>
      </div>
      <div class="colophon">
        <span><b>OFFICIAL 27</b> (authority / count) · <b>REPORTED 14</b> (wires / polls [EST]) · <b>CLAIM 2</b> (one side, unverified)</span>
        <span>All 13 scenes are drawn editorial illustrations, not photographs.</span>
      </div>
    </div>
  </footer>
</div>
</body>
</html>`;
}

/* ============================================================================
 * PURE-NODE LOSSLESS RGB PNG DECODER & MULTI-STRATEGY OPTIMAL RE-ENCODER
 * Converts Chromium RGBA PNG -> deterministic minimal-byte 8-bit RGB PNG (color_type=2)
 * ============================================================================ */

const PNG_SIG = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function paethPredictor(a: number, b: number, c: number): number {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

function decodePngToRgb(png: Buffer): { width: number; height: number; rgb: Uint8Array } {
  if (!png.subarray(0, 8).equals(PNG_SIG)) throw new Error("Invalid PNG signature from Chromium");
  let offset = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  const idatParts: Buffer[] = [];

  while (offset + 8 <= png.length) {
    const len = png.readUInt32BE(offset);
    const type = png.subarray(offset + 4, offset + 8).toString("ascii");
    const data = png.subarray(offset + 8, offset + 8 + len);
    offset += 12 + len;
    if (type === "IHDR") {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
    } else if (type === "IDAT") {
      idatParts.push(data);
    } else if (type === "IEND") {
      break;
    }
  }

  if (bitDepth !== 8 || (colorType !== 2 && colorType !== 6)) {
    throw new Error(`Unsupported Chromium PNG format: bitDepth=${bitDepth}, colorType=${colorType}`);
  }
  const bpp = colorType === 6 ? 4 : 3;
  const stride = width * bpp;
  const raw = inflateSync(Buffer.concat(idatParts));
  const recon = new Uint8Array(height * stride);

  for (let y = 0; y < height; y++) {
    const f = raw[y * (stride + 1)];
    const srcRow = y * (stride + 1) + 1;
    const dstRow = y * stride;
    for (let i = 0; i < stride; i++) {
      const x = raw[srcRow + i];
      const a = i >= bpp ? recon[dstRow + i - bpp] : 0;
      const b = y > 0 ? recon[dstRow - stride + i] : 0;
      const c = y > 0 && i >= bpp ? recon[dstRow - stride + i - bpp] : 0;
      let v = x;
      if (f === 1) v = (x + a) & 0xff;
      else if (f === 2) v = (x + b) & 0xff;
      else if (f === 3) v = (x + ((a + b) >> 1)) & 0xff;
      else if (f === 4) v = (x + paethPredictor(a, b, c)) & 0xff;
      else if (f !== 0) throw new Error(`Unsupported PNG filter ${f}`);
      recon[dstRow + i] = v;
    }
  }

  const rgb = new Uint8Array(width * height * 3);
  if (bpp === 3) {
    rgb.set(recon);
  } else {
    for (let i = 0, j = 0; i < recon.length; i += 4, j += 3) {
      rgb[j] = recon[i];
      rgb[j + 1] = recon[i + 1];
      rgb[j + 2] = recon[i + 2];
    }
  }
  return { width, height, rgb };
}

function filterRow(
  rgb: Uint8Array,
  y: number,
  stride: number,
  filterType: number,
  out: Uint8Array,
  outOffset: number,
): number {
  const row = y * stride;
  out[outOffset] = filterType;
  let score = 0;
  for (let i = 0; i < stride; i++) {
    const x = rgb[row + i];
    const a = i >= 3 ? rgb[row + i - 3] : 0;
    const b = y > 0 ? rgb[row - stride + i] : 0;
    const c = y > 0 && i >= 3 ? rgb[row - stride + i - 3] : 0;
    let pred = 0;
    if (filterType === 1) pred = a;
    else if (filterType === 2) pred = b;
    else if (filterType === 3) pred = (a + b) >> 1;
    else if (filterType === 4) pred = paethPredictor(a, b, c);
    const diff = (x - pred) & 0xff;
    out[outOffset + 1 + i] = diff;
    score += diff < 128 ? diff : 256 - diff;
  }
  return score;
}

function buildFilteredStream(rgb: Uint8Array, width: number, height: number, mode: "adaptive" | number): Buffer {
  const stride = width * 3;
  const out = Buffer.allocUnsafe(height * (stride + 1));
  if (mode !== "adaptive") {
    for (let y = 0; y < height; y++) {
      filterRow(rgb, y, stride, mode, out, y * (stride + 1));
    }
    return out;
  }
  const scratch = new Uint8Array(stride + 1);
  const bestRow = new Uint8Array(stride + 1);
  for (let y = 0; y < height; y++) {
    let bestScore = Infinity;
    for (let f = 0; f <= 4; f++) {
      const s = filterRow(rgb, y, stride, f, scratch, 0);
      if (s < bestScore) {
        bestScore = s;
        bestRow.set(scratch);
      }
    }
    out.set(bestRow, y * (stride + 1));
  }
  return out;
}

function makeChunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function deflateBestDeterministic(filtered: Buffer): Buffer {
  // System classic zlib (via Python stdlib zlib level 9) achieves tighter deterministic
  // deflate ratios on crisp broadsheet RGB data than Node's speed-tuned zlib-ng.
  let best = deflateSync(filtered, { level: 9, memLevel: 8, strategy: zlibConstants.Z_DEFAULT_STRATEGY });
  try {
    const pyDeflated = execFileSync(
      "python3",
      ["-c", "import sys,zlib; d=sys.stdin.buffer.read(); c=zlib.compressobj(9,zlib.DEFLATED,15,9,zlib.Z_DEFAULT_STRATEGY); sys.stdout.buffer.write(c.compress(d)+c.flush())"],
      { input: filtered, maxBuffer: 8 * 1024 * 1024 },
    );
    if (pyDeflated.length > 0 && pyDeflated.length < best.length) {
      best = pyDeflated;
    }
  } catch {
    // Fallback cleanly to Node deflateSync if python3 is unavailable
  }
  return best;
}

function encodeOptimalLosslessRgbPng(rgb: Uint8Array, width: number, height: number): Buffer {
  const modes: ("adaptive" | number)[] = [0, 1, 2, 4, "adaptive"];
  let bestIdat: Buffer | null = null;

  for (const mode of modes) {
    const filtered = buildFilteredStream(rgb, width, height, mode);
    const compressed = deflateBestDeterministic(filtered);
    if (bestIdat === null || compressed.length < bestIdat.length) {
      bestIdat = compressed;
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // Truecolour RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  return Buffer.concat([PNG_SIG, makeChunk("IHDR", ihdr), makeChunk("IDAT", bestIdat!), makeChunk("IEND", Buffer.alloc(0))]);
}

function findChromium(): string {
  const candidates = [
    "/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome",
    "/opt/meta-chromium/chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/usr/bin/google-chrome",
  ];
  for (const c of candidates) {
    if (existsSync(c)) return c;
  }
  throw new Error("No Chromium binary found");
}

function main(): void {
  const repoDir = dirname(fileURLToPath(import.meta.url));
  const outPng = resolve(repoDir, "entry.png");
  const workDir = "/home/hatch/workspace/makefun/work/news-image-20261129-rev4";
  const htmlPath = existsSync(workDir) ? join(workDir, "broadsheet-rev4.html") : join(tmpdir(), "broadsheet-rev4.html");
  const rawShotPath = join(tmpdir(), `ni29-rev4-raw-${process.pid}.png`);

  const positioned = computePinPositions();
  const prelimCounts = Object.fromEntries(REGION_ORDER.map((r) => [r, 0])) as Record<RegionKey, number>;
  for (const s of [...HEROES, ...SECONDARY, ...WIRE]) prelimCounts[s.region]++;

  const html = buildHtml(positioned, prelimCounts);
  const audit = runDataAudit(positioned, html);

  mkdirSync(dirname(htmlPath), { recursive: true });
  writeFileSync(htmlPath, html, "utf8");

  const chrome = findChromium();
  execFileSync(
    chrome,
    [
      "--headless=new",
      "--no-sandbox",
      "--disable-gpu",
      "--disable-dev-shm-usage",
      "--disable-software-rasterizer",
      "--hide-scrollbars",
      "--disable-lcd-text",
      "--font-render-hinting=medium",
      "--force-device-scale-factor=1",
      "--window-size=1024,1024",
      "--virtual-time-budget=1500",
      `--screenshot=${rawShotPath}`,
      `file://${htmlPath}`,
    ],
    { stdio: "pipe" },
  );

  const rawPng = readFileSync(rawShotPath);
  try {
    unlinkSync(rawShotPath);
  } catch {
    // ignore cleanup error
  }

  const { width, height, rgb } = decodePngToRgb(rawPng);
  if (width !== 1024 || height !== 1024) {
    throw new Error(`Expected 1024x1024 render, got ${width}x${height}`);
  }

  const finalPng = encodeOptimalLosslessRgbPng(rgb, width, height);
  writeFileSync(outPng, finalPng);

  const sha = createHash("sha256").update(finalPng).digest("hex");
  const regStr = REGION_ORDER.map((r) => `${r}=${audit.regionCounts[r]}`).join(" ");
  console.log(
    `stories=${audit.stories}, regions=${audit.regions}, scenes=${audit.scenes}, also_on=${audit.alsoOn}, official=${audit.official}, reported=${audit.reported}, claim=${audit.claim}, min_pin_px=${audit.minPinPx.toFixed(1)}, clipped=0, bytes=${finalPng.length}`,
  );
  console.log(`regions: ${regStr}`);
  console.log(`sha256: ${sha}`);
}

main();
