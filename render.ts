import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import zlib from "node:zlib";
import crypto from "node:crypto";
import { spawn } from "node:child_process";

// ============================================================================
// news-image-20261129 — REV5 Editorial Broadsheet Renderer (From-Scratch)
// Sunday, 29 November 2026 · 1024x1024 · Target <= 220 KB · Deterministic
// ============================================================================

type Badge = "OFFICIAL" | "REPORTED" | "CLAIM";
type Region =
  | "EUROPE"
  | "E. EUROPE"
  | "M. EAST"
  | "AFRICA"
  | "S. ASIA"
  | "E. ASIA"
  | "SE ASIA"
  | "OCEANIA"
  | "N. AMERICA"
  | "LATAM"
  | "WORLD";

type Beat =
  | "Politics"
  | "Conflict"
  | "Economy"
  | "Disaster"
  | "Tech/Space"
  | "Sport"
  | "Humanitarian"
  | "Justice/Labour"
  | "Diplomacy";

interface HeroStory {
  id: number;
  place: string;
  region: Region;
  beat: Beat;
  badge: Badge;
  headline: string;
  body: string;
  why?: string;
  source: string;
  lat: number;
  lon: number;
  pinLabel: string;
  pinOffset?: [number, number];
}

interface CardStory {
  id: number;
  place: string;
  region: Region;
  beat: Beat;
  badge: Badge;
  headline: string;
  body: string;
  source: string;
  lat: number;
  lon: number;
  pinLabel: string;
  pinOffset?: [number, number];
  artKey: string;
}

interface DigestStory {
  id: number;
  place: string;
  region: Region;
  beat: Beat;
  badge: Badge;
  text: string;
  source: string;
}

// ============================================================================
// VERIFIED SUNDAY 29 NOVEMBER 2026 DATA ROSTER (41 STORIES · 11 REGIONS · 9 BEATS)
// ============================================================================

const HEROES: HeroStory[] = [
  {
    id: 1,
    place: "MADRID · EUROPE",
    region: "EUROPE",
    beat: "Politics",
    badge: "REPORTED",
    headline: "Spain votes in snap election; result pending",
    body: "38.7m eligible voters choose 350 Congress seats (176 for a majority) as polls run 09:00–20:00 CET. Final pre-vote polls [EST] put PP ~31.5%, PSOE ~29% and Vox ~18%.",
    source: "INE · El País · Reuters",
    lat: 40.4,
    lon: -3.7,
    pinLabel: "Madrid",
  },
  {
    id: 2,
    place: "TAIPEI · E. ASIA",
    region: "E. ASIA",
    beat: "Politics",
    badge: "OFFICIAL",
    headline: "Taiwan backs nuclear; KMT wins 11",
    body: "Voted Sat; CEC count ended 00:11 Sun local. Prop. 22 passes 61.99% (7,434,677 yes / 4,557,768 no; 62.79% turnout). Chiang holds Taipei 53.7%; KMT 11, DPP 10 (flips Taichung), Ind. 1.",
    source: "Taiwan CEC · Taipei Times",
    lat: 25.0,
    lon: 121.5,
    pinLabel: "Taipei",
    pinOffset: [2, 3],
  },
  {
    id: 3,
    place: "HORMUZ · M. EAST",
    region: "M. EAST",
    beat: "Conflict",
    badge: "CLAIM",
    headline: "Tanker burns off Hormuz; mine claim",
    body: "An oil tanker is reported ablaze east of the Strait of Hormuz after striking a mine [CLAIM]. Vessel details and attribution remain unconfirmed as Gulf shipping warnings tighten.",
    source: "Reuters · Al Jazeera",
    lat: 26.5,
    lon: 56.5,
    pinLabel: "Hormuz",
    pinOffset: [-2, 2],
  },
];

const CARDS: CardStory[] = [
  {
    id: 4,
    place: "MELBOURNE · OCEANIA",
    region: "OCEANIA",
    beat: "Politics",
    badge: "OFFICIAL",
    headline: "Coalition sweeps Victoria; Labor out",
    body: "Sat vote; Sun VEC count confirms Jess Wilson's landslide after 12 yrs of Labor.",
    source: "VEC · The Guardian",
    lat: -37.8,
    lon: 145.0,
    pinLabel: "Melbourne",
    artKey: "melbourne",
  },
  {
    id: 5,
    place: "GAZA CITY · M. EAST",
    region: "M. EAST",
    beat: "Humanitarian",
    badge: "REPORTED",
    headline: "MSF halts Gaza clinic after 2 killed",
    body: "Suspends Sun (1,990 wk visits) after Fri strike killed 2 guards; IDF alleges Hamas [CLAIM].",
    source: "MSF · AP",
    lat: 31.5,
    lon: 34.5,
    pinLabel: "Gaza",
    pinOffset: [0, 3],
    artKey: "gaza",
  },
  {
    id: 6,
    place: "KYIV · E. EUROPE",
    region: "E. EUROPE",
    beat: "Conflict",
    badge: "OFFICIAL",
    headline: "Kyiv cuts power after night strikes",
    body: "Ukrenergo sets hourly Sun outages after Sat–Sun strikes; Russia claims 1,246 drones [CLAIM].",
    source: "Ukrenergo · Kyiv Ind.",
    lat: 50.4,
    lon: 30.5,
    pinLabel: "Kyiv",
    pinOffset: [4, -1],
    artKey: "kyiv",
  },
  {
    id: 7,
    place: "SE ASIA · TECH",
    region: "SE ASIA",
    beat: "Tech/Space",
    badge: "REPORTED",
    headline: "AI data centres stall across SE Asia",
    body: "Server shipment halts and bank funding freezes stall sites in MY, SG, TH and ID.",
    source: "Asia Times",
    lat: 1.3,
    lon: 103.8,
    pinLabel: "SE Asia",
    artKey: "seasia",
  },
  {
    id: 8,
    place: "VIENNA · WORLD",
    region: "WORLD",
    beat: "Economy",
    badge: "OFFICIAL",
    headline: "OPEC+ meets on 2027 oil quotas",
    body: "42nd Ministerial & JMMC convene Sun with Brent at $95.44/bbl amid audit rows.",
    source: "OPEC · Reuters",
    lat: 48.2,
    lon: 16.4,
    pinLabel: "Vienna",
    pinOffset: [-2, -2],
    artKey: "opec",
  },
  {
    id: 9,
    place: "QUITO · LATAM",
    region: "LATAM",
    beat: "Politics",
    badge: "OFFICIAL",
    headline: "Ecuador votes early amid floods",
    body: "13m+ vote Sun for 222 mayors & 23 prefects; CNE shifts flooded sites in 368 zones.",
    source: "CNE · AS/COA",
    lat: -0.2,
    lon: -78.5,
    pinLabel: "Quito",
    artKey: "quito",
  },
  {
    id: 10,
    place: "CAPE CANAVERAL · USA",
    region: "N. AMERICA",
    beat: "Tech/Space",
    badge: "OFFICIAL",
    headline: "NASA targets Cygnus ISS launch",
    body: "Falcon 9 aims for 15:47 UTC Sun liftoff with 11,000 lbs of NG-25 ISS science cargo.",
    source: "NASA · SpaceX",
    lat: 28.5,
    lon: -80.6,
    pinLabel: "Canaveral",
    artKey: "nasa",
  },
  {
    id: 11,
    place: "KAMCHATKA · E. EUROPE",
    region: "E. EUROPE",
    beat: "Disaster",
    badge: "OFFICIAL",
    headline: "M6.7 quake hits off Kamchatka",
    body: "Deep quake strikes 01:15 Sun local (188 km deep); green alert, no tsunami warning.",
    source: "USGS · EMSC",
    lat: 53.0,
    lon: 158.6,
    pinLabel: "Kamchatka",
    artKey: "kamchatka",
  },
  {
    id: 12,
    place: "BEIJING · E. ASIA",
    region: "E. ASIA",
    beat: "Economy",
    badge: "OFFICIAL",
    headline: "China slams proposed US tariffs",
    body: "MOFCOM rejects Sec. 301 levies (+20% China, up to 35% Vietnam); reserves response.",
    source: "MOFCOM · Guardian",
    lat: 39.9,
    lon: 116.4,
    pinLabel: "Beijing",
    pinOffset: [-2, -3],
    artKey: "beijing",
  },
  {
    id: 13,
    place: "DHAKA · S. ASIA",
    region: "S. ASIA",
    beat: "Politics",
    badge: "REPORTED",
    headline: "Awami League starts 48h lockdown",
    body: "Security tightens across districts as banned party calls Sun–Mon nationwide protest.",
    source: "TBS News · Dhaka Trib.",
    lat: 23.8,
    lon: 90.4,
    pinLabel: "Dhaka",
    pinOffset: [0, 2],
    artKey: "dhaka",
  },
  {
    id: 14,
    place: "JUBA · AFRICA",
    region: "AFRICA",
    beat: "Politics",
    badge: "OFFICIAL",
    headline: "South Sudan opens nominations",
    body: "NEC opens Sun nominations and extends registration to Dec 5 ahead of Feb 2027 polls.",
    source: "South Sudan NEC",
    lat: 4.9,
    lon: 31.6,
    pinLabel: "Juba",
    artKey: "juba",
  },
  {
    id: 15,
    place: "KUNAR · S. ASIA",
    region: "S. ASIA",
    beat: "Disaster",
    badge: "REPORTED",
    headline: "Kunar blast: 10 dead, 110 hurt",
    body: "Sat school-area depot blast; Sun wires confirm toll as UNICEF condemns casualties.",
    source: "AP · BBC · UNICEF",
    lat: 34.9,
    lon: 71.1,
    pinLabel: "Kunar",
    pinOffset: [3, -2],
    artKey: "kunar",
  },
];

const DIGEST: DigestStory[] = [
  // Left Column (16-28)
  {
    id: 16,
    place: "Switzerland",
    region: "EUROPE",
    beat: "Politics",
    badge: "OFFICIAL",
    text: "Votes Sun on VAT 8.1% to 8.5% pension hike & 3 bills",
    source: "ch.ch",
  },
  {
    id: 17,
    place: "Brussels",
    region: "EUROPE",
    beat: "Diplomacy",
    badge: "REPORTED",
    text: "EU summit deadlocked on $1.76tn budget & Ukraine loan",
    source: "Al Jazeera",
  },
  {
    id: 18,
    place: "Greece",
    region: "EUROPE",
    beat: "Humanitarian",
    badge: "OFFICIAL",
    text: "Coast Guard rescues 1,000+ migrants off Crete Sat–Sun",
    source: "AP",
  },
  {
    id: 19,
    place: "Bologna",
    region: "EUROPE",
    beat: "Sport",
    badge: "OFFICIAL",
    text: "Spain faces Italy in Sun Davis Cup Final; pending",
    source: "ATP · Guardian",
  },
  {
    id: 20,
    place: "Geneva",
    region: "EUROPE",
    beat: "Sport",
    badge: "OFFICIAL",
    text: "World Chess Game 5 Sun; Gukesh–Sindarov tied 2–2",
    source: "FIDE",
  },
  {
    id: 21,
    place: "Russia",
    region: "E. EUROPE",
    beat: "Conflict",
    badge: "REPORTED",
    text: "Overnight drones hit Rostov refinery; airport curbs",
    source: "Kyiv Ind.",
  },
  {
    id: 22,
    place: "Ukraine",
    region: "E. EUROPE",
    beat: "Justice/Labour",
    badge: "OFFICIAL",
    text: "Zelensky bars media reports on grid damage & repairs",
    source: "Kyiv Ind.",
  },
  {
    id: 23,
    place: "Berdiansk",
    region: "E. EUROPE",
    beat: "Conflict",
    badge: "CLAIM",
    text: "Kyiv claims strike hit Russia's Rubicon drone base",
    source: "United24",
  },
  {
    id: 24,
    place: "Jerusalem",
    region: "M. EAST",
    beat: "Politics",
    badge: "REPORTED",
    text: "Netanyahu & Eisenkot meet Sun on PM talks (Sat offer)",
    source: "The Hindu",
  },
  {
    id: 25,
    place: "Riyadh",
    region: "M. EAST",
    beat: "Conflict",
    badge: "REPORTED",
    text: "Saudi defences stop missiles; Houthis claim hits [CLAIM]",
    source: "Reuters",
  },
  {
    id: 26,
    place: "Istanbul",
    region: "M. EAST",
    beat: "Justice/Labour",
    badge: "REPORTED",
    text: "14 DISK unions rally Sun at Kartal Sq on living costs",
    source: "DISK",
  },
  {
    id: 27,
    place: "Qatar",
    region: "M. EAST",
    beat: "Sport",
    badge: "OFFICIAL",
    text: "F1 Qatar GP runs Sun at Lusail; Russell pole, pending",
    source: "Formula1",
  },
  {
    id: 28,
    place: "Sudan",
    region: "AFRICA",
    beat: "Conflict",
    badge: "REPORTED",
    text: "Aid groups warn of drone tolls in Blue Nile & Omdurman",
    source: "NRC",
  },
  // Right Column (29-41) — tightly tuned so zero lines clip on the right
  {
    id: 29,
    place: "South Africa",
    region: "AFRICA",
    beat: "Sport",
    badge: "OFFICIAL",
    text: "Faces France 16:40 UTC in rugby final; pending",
    source: "Guardian",
  },
  {
    id: 30,
    place: "India",
    region: "S. ASIA",
    beat: "Politics",
    badge: "OFFICIAL",
    text: "Lok Sabha re-seats 97 MPs for Mon expansion session",
    source: "ANI",
  },
  {
    id: 31,
    place: "Tokyo",
    region: "E. ASIA",
    beat: "Sport",
    badge: "OFFICIAL",
    text: "Calandagan heads 46th Japan Cup (06:40 UTC); pending",
    source: "JRA",
  },
  {
    id: 32,
    place: "Manila",
    region: "SE ASIA",
    beat: "Justice/Labour",
    badge: "REPORTED",
    text: "Rival rallies peak on eve of Duterte ICC Trial III",
    source: "ICC · M. Times",
  },
  {
    id: 33,
    place: "Singapore",
    region: "SE ASIA",
    beat: "Sport",
    badge: "OFFICIAL",
    text: "PGL Major $1.25m CS2 holds Sun Stage 2 rounds",
    source: "Liquipedia",
  },
  {
    id: 34,
    place: "Gisborne, NZ",
    region: "OCEANIA",
    beat: "Disaster",
    badge: "OFFICIAL",
    text: "M5.4 quake hits off North Island Sun; no tsunami",
    source: "GeoNet",
  },
  {
    id: 35,
    place: "Tasmania",
    region: "OCEANIA",
    beat: "Disaster",
    badge: "OFFICIAL",
    text: "Crews battle 15,000+ ha Flinders Island bushfire",
    source: "Pulse Tas.",
  },
  {
    id: 36,
    place: "Queensland",
    region: "OCEANIA",
    beat: "Disaster",
    badge: "REPORTED",
    text: "Four teens killed in ~04:00 Sun crash near Brisbane",
    source: "ABC",
  },
  {
    id: 37,
    place: "USA",
    region: "N. AMERICA",
    beat: "Economy",
    badge: "REPORTED",
    text: "TSA projects 3m+ Sun screenings [EST] (17.6m wk)",
    source: "TSA.gov",
  },
  {
    id: 38,
    place: "Piura, Peru",
    region: "LATAM",
    beat: "Disaster",
    badge: "REPORTED",
    text: "Record 143mm El Niño rains spark northern rescues",
    source: "Inquirer",
  },
  {
    id: 39,
    place: "Brazil",
    region: "LATAM",
    beat: "Economy",
    badge: "REPORTED",
    text: "Economists brace for Q3 GDP dip under high rates",
    source: "The Edge",
  },
  {
    id: 40,
    place: "UN",
    region: "WORLD",
    beat: "Diplomacy",
    badge: "OFFICIAL",
    text: "Marks Nov 29 Palestinian Solidarity Day amid alerts",
    source: "UN.org",
  },
  {
    id: 41,
    place: "Retail",
    region: "WORLD",
    beat: "Economy",
    badge: "REPORTED",
    text: "Cyber Weekend continues after $13.1bn Black Friday",
    source: "Adobe",
  },
];

const REGION_ORDER: Region[] = [
  "EUROPE",
  "E. EUROPE",
  "M. EAST",
  "E. ASIA",
  "S. ASIA",
  "SE ASIA",
  "OCEANIA",
  "AFRICA",
  "LATAM",
  "N. AMERICA",
  "WORLD",
];

const REGION_COLORS: Record<Region, string> = {
  EUROPE: "#285580",
  "E. EUROPE": "#47597a",
  "M. EAST": "#9e4626",
  "E. ASIA": "#8c2b32",
  "S. ASIA": "#8c5b1f",
  "SE ASIA": "#246e5d",
  OCEANIA: "#1f687a",
  AFRICA: "#6a4c7a",
  LATAM: "#386e42",
  "N. AMERICA": "#2d4c73",
  WORLD: "#4f4c46",
};

const NUMBERS_STRIP = [
  { val: "38.7M", label: "Spain eligible voters" },
  { val: "61.99%", label: "Taiwan Prop. 22 YES" },
  { val: "11 · 10 · 1", label: "Taiwan KMT·DPP·Ind" },
  { val: "12 yrs", label: "Victoria Labor rule ends" },
  { val: "M6.7", label: "Kamchatka Sun quake" },
  { val: "143mm", label: "Piura 24h flood rain" },
];

const UTC_EVENTS = [
  { t: "00:00", d: "MSF Gaza halt" },
  { t: "06:40", d: "Japan Cup" },
  { t: "08:00", d: "Spain polls open" },
  { t: "14:00", d: "Davis Cup final" },
  { t: "15:47", d: "NASA Cygnus" },
  { t: "16:00", d: "Qatar GP" },
  { t: "16:40", d: "SA–France rugby" },
  { t: "19:00", d: "Spain polls close" },
];

// ============================================================================
// EDITORIAL SVG ILLUSTRATIONS (FLAT SILKSCREEN LITHOGRAPH — ZERO GRADIENTS)
// ============================================================================

function svgSpainHero(): string {
  // 298 x 124 grand architectural scene: Palacio de las Cortes (Congress of Deputies, Madrid)
  return `<svg viewBox="0 0 298 124" width="298" height="124" xmlns="http://www.w3.org/2000/svg">
    <!-- Clear Madrid sky bands -->
    <rect width="298" height="72" fill="#7ba6cc"/>
    <rect y="50" width="298" height="38" fill="#b7d3e8"/>
    <circle cx="268" cy="22" r="11" fill="#f3c95b"/>
    <!-- Distant Madrid boulevard facades -->
    <rect x="0" y="54" width="58" height="44" fill="#ddd0b6"/>
    <rect x="4" y="60" width="8" height="10" fill="#a8987d"/>
    <rect x="16" y="60" width="8" height="10" fill="#a8987d"/>
    <rect x="28" y="60" width="8" height="10" fill="#a8987d"/>
    <rect x="40" y="60" width="8" height="10" fill="#a8987d"/>
    <rect x="248" y="56" width="50" height="42" fill="#ddd0b6"/>
    <rect x="256" y="62" width="8" height="10" fill="#a8987d"/>
    <rect x="268" y="62" width="8" height="10" fill="#a8987d"/>
    <rect x="280" y="62" width="8" height="10" fill="#a8987d"/>
    <!-- Plaza & road -->
    <rect y="94" width="298" height="30" fill="#c9bca3"/>
    <rect y="94" width="298" height="3" fill="#a99a80"/>
    <!-- Palacio de las Cortes main wings -->
    <rect x="52" y="44" width="202" height="50" fill="#e6dcc6"/>
    <rect x="52" y="44" width="202" height="4" fill="#c4b59a"/>
    <!-- Side wing classical windows -->
    <rect x="58" y="54" width="11" height="15" fill="#4f5866"/>
    <rect x="58" y="73" width="11" height="14" fill="#4f5866"/>
    <rect x="237" y="54" width="11" height="15" fill="#4f5866"/>
    <rect x="237" y="73" width="11" height="14" fill="#4f5866"/>
    <!-- Central Portico Shadow Recess -->
    <rect x="76" y="42" width="154" height="52" fill="#463e35"/>
    <!-- Grand Bronze Doors in Center -->
    <rect x="139" y="58" width="28" height="36" fill="#705136"/>
    <line x1="153" y1="58" x2="153" y2="94" stroke="#3b2919" stroke-width="2"/>
    <rect x="142" y="62" width="9" height="12" fill="#8b6746"/>
    <rect x="155" y="62" width="9" height="12" fill="#8b6746"/>
    <!-- 6 Fluted Limestone Columns -->
    <g fill="#f2ead9">
      <rect x="82" y="44" width="10" height="50"/>
      <rect x="108" y="44" width="10" height="50"/>
      <rect x="132" y="44" width="10" height="50"/>
      <rect x="164" y="44" width="10" height="50"/>
      <rect x="188" y="44" width="10" height="50"/>
      <rect x="214" y="44" width="10" height="50"/>
    </g>
    <!-- Column shading & capitals -->
    <g fill="#cfc2a9">
      <rect x="89" y="44" width="3" height="50"/>
      <rect x="115" y="44" width="3" height="50"/>
      <rect x="139" y="44" width="3" height="50"/>
      <rect x="171" y="44" width="3" height="50"/>
      <rect x="195" y="44" width="3" height="50"/>
      <rect x="221" y="44" width="3" height="50"/>
      <rect x="80" y="43" width="14" height="3"/>
      <rect x="106" y="43" width="14" height="3"/>
      <rect x="130" y="43" width="14" height="3"/>
      <rect x="162" y="43" width="14" height="3"/>
      <rect x="186" y="43" width="14" height="3"/>
      <rect x="212" y="43" width="14" height="3"/>
    </g>
    <!-- Entablature & Grand Triangular Pediment -->
    <rect x="72" y="36" width="162" height="7" fill="#efe6d3"/>
    <rect x="72" y="42" width="162" height="2" fill="#b7a78a"/>
    <polygon points="68,36 153,8 238,36" fill="#efe6d3"/>
    <polygon points="82,34 153,13 224,34" fill="#b82e24"/>
    <!-- Golden Heraldic Crest in Pediment -->
    <circle cx="153" cy="25" r="6" fill="#efb93c"/>
    <rect x="150" y="22" width="6" height="6" fill="#b82e24"/>
    <circle cx="153" cy="25" r="2" fill="#efb93c"/>
    <!-- Wide Stepped Entrance Staircase -->
    <rect x="74" y="94" width="158" height="4" fill="#e6dcc6"/>
    <rect x="68" y="98" width="170" height="4" fill="#d9ceb6"/>
    <rect x="62" y="102" width="182" height="4" fill="#e6dcc6"/>
    <rect x="56" y="106" width="194" height="4" fill="#d4c7ad"/>
    <!-- Flanking Bronze Lion Statues on Pedestals -->
    <rect x="64" y="88" width="18" height="14" fill="#c4b59a"/>
    <rect x="66" y="81" width="13" height="7" rx="2" fill="#7c5e34"/>
    <circle cx="77" cy="81" r="4" fill="#7c5e34"/>
    <rect x="224" y="88" width="18" height="14" fill="#c4b59a"/>
    <rect x="227" y="81" width="13" height="7" rx="2" fill="#7c5e34"/>
    <circle cx="229" cy="81" r="4" fill="#7c5e34"/>
    <!-- Tall Spanish Flag on Left Plaza -->
    <rect x="20" y="24" width="3" height="76" fill="#3a3d42"/>
    <circle cx="21.5" cy="23" r="2.5" fill="#e5b13a"/>
    <rect x="23" y="26" width="32" height="6" fill="#c22622"/>
    <rect x="23" y="32" width="32" height="10" fill="#f2bf27"/>
    <rect x="23" y="42" width="32" height="6" fill="#c22622"/>
    <rect x="30" y="34" width="5" height="6" fill="#a82a24"/>
    <!-- Foreground Voters & Ballot Box (Election Day Narrative) -->
    <g>
      <!-- Voter 1 walking toward steps -->
      <circle cx="108" cy="99" r="3" fill="#2c3e50"/>
      <path d="M104,103 h8 l2,10 h-3 l-1,6 h-3 l-1,-6 h-2 z" fill="#2d4c73"/>
      <rect x="112" y="106" width="4" height="3" fill="#fbf8f1"/>
      <!-- Voter 2 dropping ballot envelope -->
      <circle cx="141" cy="98" r="3.1" fill="#24292e"/>
      <path d="M137,102 h8 l4,3 v2 l-4,-1 l1,13 h-3 l-1,-6 l-1,6 h-3 l1,-10 z" fill="#8c2b32"/>
      <!-- Voter 3 standing near box -->
      <circle cx="187" cy="99" r="3.1" fill="#24292e"/>
      <path d="M183,103 h8 l1,9 h-2 l-1,7 h-3 l-1,-7 h-2 z" fill="#1f3552"/>
      <!-- Voter 4 arriving right -->
      <circle cx="205" cy="100" r="2.9" fill="#3a332b"/>
      <path d="M201,104 h8 l1,9 h-2 l-1,6 h-3 l-1,-6 h-2 z" fill="#386e42"/>
    </g>
    <!-- Crisp Ballot Box & White Ballot Envelope -->
    <rect x="154" y="102" width="22" height="17" fill="#fbf8f1" stroke="#1b2c42" stroke-width="1.5"/>
    <rect x="160" y="105" width="10" height="2" fill="#1b2c42"/>
    <polygon points="161,96 169,96 167,105 163,105" fill="#ffffff" stroke="#b82820" stroke-width="1"/>
    <rect x="158" y="110" width="14" height="4" fill="#e6dcc6"/>
    <!-- Pin Badge #1 -->
    <circle cx="13" cy="13" r="9" fill="#b82820" stroke="#fbf8f1" stroke-width="1.5"/>
    <text x="13" y="16.5" text-anchor="middle" fill="#ffffff" font-family="Noto Sans, sans-serif" font-size="10.5" font-weight="800">1</text>
  </svg>`;
}

function svgTaiwanHero(): string {
  // 238 x 90 scene: Taipei 101 skyline + nuclear cooling towers + 61.99% YES + KMT/DPP/Ind bar
  return `<svg viewBox="0 0 238 90" width="238" height="90" xmlns="http://www.w3.org/2000/svg">
    <rect width="238" height="76" fill="#274666"/>
    <rect y="36" width="238" height="40" fill="#517e9e"/>
    <rect y="56" width="238" height="20" fill="#a8c7d9"/>
    <!-- Misty Yangmingshan hills -->
    <polygon points="0,76 34,54 78,66 130,50 185,64 238,52 238,76" fill="#466873"/>
    <!-- Nuclear Cooling Towers (Left) -->
    <path d="M24,76 Q29,56 27,44 L47,44 Q45,56 50,76 Z" fill="#dcd5c5"/>
    <path d="M52,76 Q56,60 55,50 L71,50 Q70,60 74,76 Z" fill="#cbc2b0"/>
    <!-- Clean Steam Plumes -->
    <circle cx="37" cy="39" r="6" fill="#edf2f5"/>
    <circle cx="44" cy="34" r="7" fill="#edf2f5"/>
    <circle cx="63" cy="45" r="5" fill="#edf2f5"/>
    <!-- Taipei Urban Skyline -->
    <rect x="82" y="52" width="16" height="24" fill="#243a52"/>
    <rect x="102" y="46" width="18" height="30" fill="#1e3147"/>
    <rect x="150" y="48" width="18" height="28" fill="#243a52"/>
    <rect x="172" y="56" width="16" height="20" fill="#2e4963"/>
    <!-- Iconic Taipei 101 Segmented Tower -->
    <rect x="133" y="4" width="2" height="12" fill="#e5eef4"/>
    <rect x="129" y="14" width="10" height="8" fill="#2b7480"/>
    <polygon points="124,22 144,22 141,30 127,30" fill="#22626e"/>
    <polygon points="124,30 144,30 141,38 127,38" fill="#2b7480"/>
    <polygon points="124,38 144,38 141,46 127,46" fill="#22626e"/>
    <polygon points="124,46 144,46 141,54 127,54" fill="#2b7480"/>
    <polygon points="123,54 145,54 143,64 125,64" fill="#1c505b"/>
    <rect x="121" y="64" width="26" height="12" fill="#18424c"/>
    <!-- Golden lit floors on Taipei 101 -->
    <rect x="130" y="25" width="8" height="2" fill="#f3c95b"/>
    <rect x="130" y="33" width="8" height="2" fill="#f3c95b"/>
    <rect x="130" y="41" width="8" height="2" fill="#f3c95b"/>
    <rect x="130" y="49" width="8" height="2" fill="#f3c95b"/>
    <!-- Referendum YES Check Medallion -->
    <circle cx="206" cy="34" r="19" fill="#1c7352" stroke="#fbf8f1" stroke-width="2"/>
    <polyline points="197,34 203,40 216,27" fill="none" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="184" y="56" width="44" height="13" rx="2" fill="#16283b"/>
    <text x="206" y="65.5" text-anchor="middle" fill="#f5d061" font-family="Noto Sans, sans-serif" font-size="8.2" font-weight="800">61.99% YES</text>
    <!-- Bottom 14px Integrated Seat Split Bar: KMT 11 | DPP 10 | Ind 1 -->
    <rect x="0" y="76" width="119" height="14" fill="#1d5da8"/>
    <rect x="119" y="76" width="108" height="14" fill="#227a4d"/>
    <rect x="227" y="76" width="11" height="14" fill="#646a73"/>
    <text x="59" y="86" text-anchor="middle" fill="#ffffff" font-family="Noto Sans, sans-serif" font-size="8.5" font-weight="800">KMT 11 SEATS</text>
    <text x="173" y="86" text-anchor="middle" fill="#ffffff" font-family="Noto Sans, sans-serif" font-size="8.5" font-weight="800">DPP 10 SEATS</text>
    <text x="232.5" y="86" text-anchor="middle" fill="#ffffff" font-family="Noto Sans, sans-serif" font-size="7.5" font-weight="800">1</text>
    <!-- Pin Badge #2 -->
    <circle cx="13" cy="13" r="9" fill="#b82820" stroke="#fbf8f1" stroke-width="1.5"/>
    <text x="13" y="16.5" text-anchor="middle" fill="#ffffff" font-family="Noto Sans, sans-serif" font-size="10.5" font-weight="800">2</text>
  </svg>`;
}

function svgHormuzHero(): string {
  // 238 x 90 scene: Strait of Hormuz headlands, burning crude tanker, billowing smoke, sea mine cue
  return `<svg viewBox="0 0 238 90" width="238" height="90" xmlns="http://www.w3.org/2000/svg">
    <!-- Ochre Gulf Haze Sky -->
    <rect width="238" height="58" fill="#d9b27c"/>
    <rect y="30" width="238" height="28" fill="#e8cca0"/>
    <!-- Rocky Strait Headlands -->
    <polygon points="0,58 0,38 26,44 54,50 76,58" fill="#6b5845"/>
    <polygon points="168,58 194,46 218,36 238,40 238,58" fill="#5e4d3d"/>
    <!-- Billowing Dark Smoke Plume -->
    <path d="M116,44 C108,32 122,22 138,18 C154,14 172,8 206,6 L220,18 C192,22 170,28 152,32 C136,36 128,42 126,48 Z" fill="#41444a"/>
    <path d="M126,38 C134,26 154,20 184,14 L194,22 C168,26 148,32 134,42 Z" fill="#61656c"/>
    <!-- Strait Sea -->
    <rect y="58" width="238" height="32" fill="#234966"/>
    <rect y="58" width="238" height="4" fill="#356282"/>
    <rect x="14" y="72" width="38" height="2" fill="#497999"/>
    <rect x="172" y="78" width="44" height="2" fill="#497999"/>
    <!-- Oil Tanker Hull & Superstructure -->
    <polygon points="54,56 176,59 170,69 60,69" fill="#282f38"/>
    <polygon points="57,65 173,66 170,69 60,69" fill="#a82d24"/>
    <!-- Aft Bridge & Funnel -->
    <rect x="150" y="45" width="17" height="13" fill="#e8e2d5"/>
    <rect x="153" y="48" width="11" height="3" fill="#28384a"/>
    <rect x="160" y="40" width="5" height="6" fill="#b82820"/>
    <!-- Midship Fire & Explosion Flame Layers -->
    <polygon points="94,58 106,36 116,47 124,30 134,48 142,41 146,58" fill="#c22920"/>
    <polygon points="102,58 112,41 119,50 125,37 132,51 138,58" fill="#eb7124"/>
    <polygon points="110,58 118,47 124,44 130,58" fill="#f7d354"/>
    <!-- Fire Reflection on Sea -->
    <rect x="100" y="71" width="38" height="3" fill="#d96a26"/>
    <rect x="108" y="76" width="22" height="2" fill="#eb9d34"/>
    <!-- Sea Mine Hazard Buoy (Left) -->
    <circle cx="34" cy="74" r="5" fill="#1e2228"/>
    <line x1="27" y1="74" x2="41" y2="74" stroke="#1e2228" stroke-width="1.6"/>
    <line x1="34" y1="67" x2="34" y2="81" stroke="#1e2228" stroke-width="1.6"/>
    <line x1="29" y1="69" x2="39" y2="79" stroke="#1e2228" stroke-width="1.4"/>
    <line x1="39" y1="69" x2="29" y2="79" stroke="#1e2228" stroke-width="1.4"/>
    <!-- Claim Tag Overlay -->
    <rect x="172" y="7" width="59" height="14" rx="2" fill="#b82820"/>
    <text x="201.5" y="16.5" text-anchor="middle" fill="#ffffff" font-family="Noto Sans, sans-serif" font-size="8" font-weight="800">MINE CLAIM</text>
    <!-- Pin Badge #3 -->
    <circle cx="13" cy="13" r="9" fill="#b82820" stroke="#fbf8f1" stroke-width="1.5"/>
    <text x="13" y="16.5" text-anchor="middle" fill="#ffffff" font-family="Noto Sans, sans-serif" font-size="10.5" font-weight="800">3</text>
  </svg>`;
}

function svgCardArt(artKey: string, id: number): string {
  // All 12 secondary card scenes: 243 x 62 px — crisp flat editorial scenes
  let inner = "";
  switch (artKey) {
    case "melbourne":
      inner = `
        <rect width="243" height="62" fill="#6f9ec7"/>
        <rect y="36" width="243" height="26" fill="#b7d2e8"/>
        <!-- Melbourne Skyline Silhouette -->
        <rect x="168" y="18" width="14" height="32" fill="#3a526b"/>
        <rect x="185" y="12" width="12" height="38" fill="#2c4157"/>
        <rect x="200" y="24" width="16" height="26" fill="#46607a"/>
        <rect x="219" y="20" width="14" height="30" fill="#3a526b"/>
        <!-- Victorian Parliament Classical Colonnade -->
        <rect x="28" y="20" width="128" height="32" fill="#e8dfc8"/>
        <rect x="24" y="16" width="136" height="5" fill="#d4c7ac"/>
        <rect x="34" y="24" width="116" height="24" fill="#4c535c"/>
        <g fill="#f2ead9">
          <rect x="38" y="24" width="6" height="24"/><rect x="52" y="24" width="6" height="24"/>
          <rect x="66" y="24" width="6" height="24"/><rect x="80" y="24" width="6" height="24"/>
          <rect x="94" y="24" width="6" height="24"/><rect x="108" y="24" width="6" height="24"/>
          <rect x="122" y="24" width="6" height="24"/><rect x="136" y="24" width="6" height="24"/>
        </g>
        <!-- Blue Coalition Swing Band -->
        <rect y="50" width="243" height="12" fill="#1d5da8"/>
        <rect x="188" y="50" width="55" height="12" fill="#b82820"/>
        <text x="94" y="58.5" text-anchor="middle" fill="#ffffff" font-family="Noto Sans, sans-serif" font-size="8" font-weight="800">COALITION SWEEP · 12 YRS ENDED</text>
      `;
      break;
    case "gaza":
      inner = `
        <rect width="243" height="62" fill="#d89d79"/>
        <rect y="30" width="243" height="32" fill="#e9c4a4"/>
        <!-- Damaged Horizon Buildings -->
        <polygon points="0,52 0,24 22,24 28,32 42,26 42,52" fill="#73665c"/>
        <polygon points="184,52 184,22 206,22 212,30 226,18 243,24 243,52" fill="#695d54"/>
        <!-- Street -->
        <rect y="50" width="243" height="12" fill="#a89884"/>
        <!-- MSF Clinic Building -->
        <rect x="64" y="18" width="102" height="34" fill="#f3eee3" stroke="#9e9280" stroke-width="1"/>
        <rect x="64" y="18" width="102" height="5" fill="#b82820"/>
        <!-- Closed Iron Gate & Shutters -->
        <rect x="74" y="30" width="20" height="14" fill="#6b727a"/>
        <rect x="136" y="30" width="20" height="14" fill="#6b727a"/>
        <rect x="103" y="30" width="24" height="22" fill="#4e555e"/>
        <line x1="109" y1="30" x2="109" y2="52" stroke="#8c939c" stroke-width="1"/>
        <line x1="115" y1="30" x2="115" y2="52" stroke="#8c939c" stroke-width="1"/>
        <line x1="121" y1="30" x2="121" y2="52" stroke="#8c939c" stroke-width="1"/>
        <!-- Red Medical Cross Sign -->
        <rect x="107" y="9" width="16" height="14" fill="#ffffff" stroke="#b82820" stroke-width="1"/>
        <rect x="113" y="11" width="4" height="10" fill="#b82820"/>
        <rect x="110" y="14" width="10" height="4" fill="#b82820"/>
        <!-- Two Medic Silhouettes -->
        <circle cx="52" cy="41" r="2.6" fill="#2c333b"/><rect x="49" y="44" width="6" height="10" fill="#fbf8f1"/>
        <circle cx="176" cy="41" r="2.6" fill="#2c333b"/><rect x="173" y="44" width="6" height="10" fill="#fbf8f1"/>
      `;
      break;
    case "kyiv":
      inner = `
        <rect width="243" height="62" fill="#1a293d"/>
        <rect y="36" width="243" height="26" fill="#2a3e57"/>
        <!-- Distant Orange Strike Glow -->
        <circle cx="196" cy="42" r="14" fill="#c25224"/>
        <circle cx="196" cy="44" r="7" fill="#f0a83a"/>
        <!-- Kyiv Skyline & Golden Domes Silhouette -->
        <rect x="0" y="42" width="243" height="20" fill="#131d2b"/>
        <rect x="28" y="28" width="20" height="18" fill="#1e2d40"/>
        <path d="M33,28 Q38,18 43,28 Z" fill="#d9aa3f"/>
        <rect x="54" y="24" width="26" height="22" fill="#182536"/>
        <rect x="150" y="30" width="24" height="16" fill="#182536"/>
        <rect x="210" y="26" width="22" height="20" fill="#182536"/>
        <!-- Steel Power Pylon Foreground -->
        <polygon points="104,62 114,10 120,10 130,62" fill="none" stroke="#93a5b8" stroke-width="2"/>
        <line x1="94" y1="20" x2="140" y2="20" stroke="#93a5b8" stroke-width="2"/>
        <line x1="98" y1="32" x2="136" y2="32" stroke="#93a5b8" stroke-width="1.8"/>
        <line x1="108" y1="32" x2="126" y2="54" stroke="#93a5b8" stroke-width="1.2"/>
        <line x1="126" y1="32" x2="108" y2="54" stroke="#93a5b8" stroke-width="1.2"/>
        <!-- Broken Power Wires & Sparks -->
        <path d="M0,24 Q48,34 94,20" fill="none" stroke="#64788c" stroke-width="1.2"/>
        <path d="M140,20 Q162,28 172,44" fill="none" stroke="#64788c" stroke-width="1.2"/>
        <polygon points="139,17 146,13 142,21 149,21 140,28 142,21" fill="#f7cf4d"/>
      `;
      break;
    case "seasia":
      inner = `
        <rect width="243" height="62" fill="#3a5570"/>
        <rect y="36" width="243" height="26" fill="#6b89a3"/>
        <rect y="50" width="243" height="12" fill="#4c555e"/>
        <!-- Hyperscale AI Data Centre Hall -->
        <rect x="34" y="18" width="132" height="34" fill="#d8dfe6" stroke="#2c3e50" stroke-width="1.2"/>
        <rect x="42" y="24" width="26" height="22" fill="#1c3042"/>
        <rect x="74" y="24" width="26" height="22" fill="#1c3042"/>
        <rect x="106" y="24" width="26" height="22" fill="#1c3042"/>
        <!-- Glowing Teal Server Rack Rows -->
        <g fill="#32a89c">
          <rect x="45" y="27" width="20" height="2"/><rect x="45" y="32" width="20" height="2"/><rect x="45" y="37" width="20" height="2"/>
          <rect x="77" y="27" width="20" height="2"/><rect x="77" y="32" width="20" height="2"/><rect x="77" y="37" width="20" height="2"/>
          <rect x="109" y="27" width="20" height="2"/><rect x="109" y="32" width="20" height="2"/><rect x="109" y="37" width="20" height="2"/>
        </g>
        <!-- Halted Yellow Tower Crane -->
        <rect x="192" y="8" width="5" height="44" fill="#d99d34"/>
        <rect x="150" y="10" width="76" height="4" fill="#d99d34"/>
        <line x1="158" y1="14" x2="158" y2="30" stroke="#1d2833" stroke-width="1.2"/>
        <rect x="151" y="30" width="14" height="8" fill="#b82820"/>
        <!-- Stop / Freeze Barrier -->
        <rect x="138" y="42" width="38" height="10" rx="2" fill="#b82820"/>
        <text x="157" y="49.5" text-anchor="middle" fill="#ffffff" font-family="Noto Sans, sans-serif" font-size="7.5" font-weight="800">HALTED</text>
      `;
      break;
    case "opec":
      inner = `
        <rect width="243" height="62" fill="#1f344d"/>
        <rect y="38" width="243" height="24" fill="#2b4563"/>
        <!-- Oil Pumpjack Silhouette Left -->
        <polygon points="34,56 43,26 52,56" fill="none" stroke="#c89f54" stroke-width="2"/>
        <line x1="22" y1="30" x2="64" y2="18" stroke="#e5b85c" stroke-width="3"/>
        <path d="M60,15 Q69,20 62,27" fill="none" stroke="#e5b85c" stroke-width="2.8"/>
        <line x1="63" y1="26" x2="63" y2="56" stroke="#c89f54" stroke-width="1.5"/>
        <!-- Vienna Ministerial Conference Room Table (Perspective Trapezoid) -->
        <rect x="86" y="10" width="96" height="16" fill="#2e4a6b" stroke="#5c7b9e" stroke-width="0.8"/>
        <text x="134" y="20.5" text-anchor="middle" fill="#dce7f2" font-family="Noto Sans, sans-serif" font-size="7.5" font-weight="800" letter-spacing="0.8">42ND OPEC+ VIENNA</text>
        <!-- Delegates Behind Table -->
        <g fill="#f0e8d8">
          <circle cx="100" cy="35" r="3"/><rect x="96" y="38" width="8" height="5" fill="#d9ceb8"/>
          <circle cx="117" cy="34" r="3"/><rect x="113" y="37" width="8" height="6" fill="#d9ceb8"/>
          <circle cx="134" cy="34" r="3.2"/><rect x="130" y="37" width="8" height="6" fill="#f5cc5c"/>
          <circle cx="151" cy="34" r="3"/><rect x="147" y="37" width="8" height="6" fill="#d9ceb8"/>
          <circle cx="168" cy="35" r="3"/><rect x="164" y="38" width="8" height="5" fill="#d9ceb8"/>
        </g>
        <!-- Mahogany Ministerial Table -->
        <polygon points="84,42 184,42 192,56 76,56" fill="#8f5c38"/>
        <rect x="76" y="54" width="116" height="8" fill="#6b4226"/>
        <g fill="#f7f3e9">
          <rect x="97" y="45" width="7" height="2.5"/><rect x="114" y="45" width="7" height="2.5"/>
          <rect x="131" y="45" width="7" height="2.5"/><rect x="148" y="45" width="7" height="2.5"/>
          <rect x="165" y="45" width="7" height="2.5"/>
        </g>
        <!-- Crisp Brent Price Callout Barrel -->
        <rect x="197" y="13" width="38" height="38" rx="3" fill="#b82820"/>
        <line x1="197" y1="23" x2="235" y2="23" stroke="#851c16" stroke-width="2"/>
        <line x1="197" y1="41" x2="235" y2="41" stroke="#851c16" stroke-width="2"/>
        <text x="216" y="35" text-anchor="middle" fill="#f7d354" font-family="Noto Sans, sans-serif" font-size="8.2" font-weight="800">$95.44</text>
      `;
      break;
    case "quito":
      inner = `
        <rect width="243" height="62" fill="#5e7182"/>
        <!-- Andean Pichincha Peaks -->
        <polygon points="0,46 38,16 78,34 128,14 176,34 214,20 243,38 243,46" fill="#465c52"/>
        <!-- Quito Terracotta Roofs -->
        <rect x="20" y="32" width="36" height="14" fill="#e6dcc6"/>
        <polygon points="16,32 38,22 60,32" fill="#b84a32"/>
        <rect x="174" y="30" width="46" height="16" fill="#e6dcc6"/>
        <polygon points="170,30 197,20 224,30" fill="#b84a32"/>
        <!-- Floodwater -->
        <rect y="45" width="243" height="17" fill="#3a6680"/>
        <rect x="16" y="53" width="42" height="2" fill="#7aa4bd"/>
        <rect x="156" y="55" width="54" height="2" fill="#7aa4bd"/>
        <!-- Elevated Wooden Walkway & Dry Polling Booth -->
        <rect x="64" y="46" width="110" height="4" fill="#8f6542"/>
        <rect x="74" y="50" width="4" height="8" fill="#5e4129"/>
        <rect x="116" y="50" width="4" height="8" fill="#5e4129"/>
        <rect x="158" y="50" width="4" height="8" fill="#5e4129"/>
        <rect x="92" y="20" width="54" height="26" fill="#fbf8f1" stroke="#2c3e50" stroke-width="1.2"/>
        <rect x="92" y="20" width="54" height="6" fill="#f0c430"/>
        <rect x="92" y="26" width="54" height="3" fill="#1d5da8"/>
        <rect x="92" y="29" width="54" height="3" fill="#b82820"/>
        <rect x="112" y="35" width="14" height="11" fill="#2c4a6b"/>
        <!-- Voters Crossing Plank -->
        <circle cx="78" cy="36" r="2.6" fill="#1f2933"/><rect x="75.5" y="39" width="5" height="7" fill="#b82820"/>
        <circle cx="158" cy="36" r="2.6" fill="#1f2933"/><rect x="155.5" y="39" width="5" height="7" fill="#1d5da8"/>
        <!-- Diagonal El Nino Rain Streaks -->
        <g stroke="#c6dbe8" stroke-width="1.1">
          <line x1="28" y1="4" x2="20" y2="18"/><line x1="68" y1="6" x2="60" y2="20"/>
          <line x1="112" y1="4" x2="104" y2="18"/><line x1="158" y1="6" x2="150" y2="20"/>
          <line x1="204" y1="4" x2="196" y2="18"/><line x1="230" y1="8" x2="222" y2="22"/>
        </g>
      `;
      break;
    case "nasa":
      inner = `
        <rect width="243" height="62" fill="#386a99"/>
        <rect y="32" width="243" height="30" fill="#89b5d6"/>
        <!-- Atlantic Coast & Cape Scrub -->
        <rect y="50" width="243" height="12" fill="#265475"/>
        <polygon points="0,62 0,48 92,48 118,54 118,62" fill="#3c6b49"/>
        <!-- SLC-40 Launch Tower -->
        <rect x="88" y="16" width="10" height="34" fill="none" stroke="#4b5563" stroke-width="1.8"/>
        <line x1="88" y1="24" x2="98" y2="32" stroke="#4b5563" stroke-width="1.2"/>
        <line x1="98" y1="24" x2="88" y2="32" stroke="#4b5563" stroke-width="1.2"/>
        <line x1="98" y1="20" x2="114" y2="20" stroke="#4b5563" stroke-width="1.6"/>
        <!-- Falcon 9 + Cygnus XL Liftoff -->
        <path d="M124,6 L128,14 L128,40 L120,40 L120,14 Z" fill="#f7f5f0"/>
        <rect x="120" y="24" width="8" height="3" fill="#1b2c42"/>
        <!-- Bright Ignition Exhaust Plume -->
        <polygon points="120,40 128,40 135,58 113,58" fill="#eb6c24"/>
        <polygon points="122,40 126,40 130,54 118,54" fill="#f7d354"/>
        <!-- Steam Clouds -->
        <circle cx="104" cy="56" r="8" fill="#f2efe8"/>
        <circle cx="144" cy="56" r="9" fill="#f2efe8"/>
        <circle cx="158" cy="59" r="7" fill="#e6e1d5"/>
        <!-- Orbital Arc -->
        <path d="M138,14 Q188,8 228,24" fill="none" stroke="#f7d354" stroke-width="1.2" stroke-dasharray="3,3"/>
        <rect x="218" y="21" width="12" height="5" fill="#f7f5f0"/>
      `;
      break;
    case "kamchatka":
      inner = `
        <rect width="243" height="62" fill="#5b7f9c"/>
        <rect y="30" width="243" height="32" fill="#9bb8ce"/>
        <!-- Twin Snow-Capped Kamchatka Volcanoes -->
        <polygon points="8,44 64,10 120,44" fill="#415263"/>
        <polygon points="48,20 64,10 80,20 72,22 64,17 56,22" fill="#f5f4f0"/>
        <polygon points="88,44 134,16 180,44" fill="#324150"/>
        <polygon points="121,24 134,16 147,24 140,26 134,22 128,26" fill="#f5f4f0"/>
        <!-- Deep Pacific Bay -->
        <rect y="43" width="243" height="19" fill="#214461"/>
        <!-- Concentric Seismic Epicenter Rings -->
        <circle cx="198" cy="48" r="16" fill="none" stroke="#e86248" stroke-width="1.4"/>
        <circle cx="198" cy="48" r="10" fill="none" stroke="#f5b841" stroke-width="1.5"/>
        <circle cx="198" cy="48" r="4" fill="#b82820"/>
        <!-- Crisp White Seismograph Trace -->
        <polyline points="8,54 58,54 66,48 72,59 78,44 84,60 90,48 96,56 104,54 166,54" fill="none" stroke="#f7f3e9" stroke-width="1.6"/>
      `;
      break;
    case "beijing":
      inner = `
        <rect width="243" height="62" fill="#8fa6ba"/>
        <rect y="46" width="243" height="16" fill="#2c4c66"/>
        <!-- Quay Deck -->
        <rect y="42" width="243" height="6" fill="#636970"/>
        <!-- Towering Crimson Gantry Cranes -->
        <g stroke="#b82820" stroke-width="2.2" fill="none">
          <line x1="58" y1="42" x2="66" y2="10"/><line x1="78" y1="42" x2="70" y2="10"/>
          <line x1="42" y1="14" x2="112" y2="14"/>
          <line x1="158" y1="42" x2="166" y2="10"/><line x1="178" y1="42" x2="170" y2="10"/>
          <line x1="142" y1="14" x2="212" y2="14"/>
        </g>
        <!-- Stacked Cargo Containers -->
        <rect x="26" y="30" width="24" height="12" fill="#c24832"/>
        <rect x="52" y="30" width="24" height="12" fill="#2a4d6e"/>
        <rect x="78" y="30" width="24" height="12" fill="#d99a36"/>
        <rect x="38" y="19" width="24" height="11" fill="#2f7365"/>
        <rect x="128" y="30" width="24" height="12" fill="#2a4d6e"/>
        <rect x="154" y="30" width="24" height="12" fill="#c24832"/>
        <rect x="180" y="30" width="24" height="12" fill="#2f7365"/>
        <rect x="142" y="19" width="24" height="11" fill="#d99a36"/>
        <!-- Tariff Callout Badge -->
        <rect x="190" y="8" width="46" height="14" rx="2" fill="#1b2c42"/>
        <text x="213" y="17.5" text-anchor="middle" fill="#f7d354" font-family="Noto Sans, sans-serif" font-size="8" font-weight="800">+20–35%</text>
      `;
      break;
    case "dhaka":
      inner = `
        <rect width="243" height="62" fill="#deb985"/>
        <rect y="44" width="243" height="18" fill="#7d766b"/>
        <!-- Jatiya Sangsad (National Parliament) Geometric Silhouette -->
        <rect x="52" y="14" width="138" height="32" fill="#8f897e"/>
        <rect x="84" y="8" width="74" height="38" fill="#a8a296"/>
        <circle cx="121" cy="24" r="9" fill="#524e47"/>
        <polygon points="62,36 72,20 82,36" fill="#524e47"/>
        <polygon points="160,36 170,20 180,36" fill="#524e47"/>
        <!-- Bangladesh Flag Accent -->
        <rect x="198" y="14" width="26" height="16" fill="#1d6a49"/>
        <circle cx="210" cy="22" r="5" fill="#c22920"/>
        <rect x="196" y="12" width="2" height="34" fill="#3a3d42"/>
        <!-- Security Barricades on Avenue -->
        <g fill="#c22920" stroke="#f7f3e9" stroke-width="1">
          <rect x="34" y="45" width="34" height="8"/>
          <rect x="98" y="45" width="44" height="8"/>
          <rect x="168" y="45" width="38" height="8"/>
        </g>
        <g fill="#1b2c42">
          <circle cx="80" cy="43" r="3"/><rect x="77" y="46" width="6" height="11"/>
          <circle cx="154" cy="43" r="3"/><rect x="151" y="46" width="6" height="11"/>
        </g>
      `;
      break;
    case "juba":
      inner = `
        <rect width="243" height="62" fill="#8bb7d4"/>
        <rect y="38" width="243" height="24" fill="#bf7a4b"/>
        <!-- Civic Registration Hall -->
        <rect x="56" y="20" width="114" height="26" fill="#efe6d3" stroke="#8c7a62" stroke-width="1"/>
        <polygon points="50,20 113,8 176,20" fill="#a34730"/>
        <rect x="98" y="30" width="24" height="16" fill="#3d4c5c"/>
        <!-- South Sudan Flag Banner -->
        <rect x="64" y="25" width="24" height="4" fill="#1a1a1a"/>
        <rect x="64" y="29" width="24" height="4" fill="#b82820"/>
        <rect x="64" y="33" width="24" height="4" fill="#227a4d"/>
        <polygon points="64,25 74,31 64,37" fill="#1d5da8"/>
        <!-- Acacia / Palm Silhouettes -->
        <rect x="28" y="24" width="3" height="24" fill="#5c4532"/>
        <ellipse cx="29.5" cy="22" rx="14" ry="5" fill="#386e46"/>
        <rect x="206" y="22" width="3" height="26" fill="#5c4532"/>
        <ellipse cx="207.5" cy="20" rx="16" ry="5" fill="#386e46"/>
        <!-- Citizens Queuing -->
        <g fill="#1d2c3f">
          <circle cx="144" cy="41" r="2.8"/><rect x="141" y="44" width="6" height="12"/>
          <circle cx="158" cy="41" r="2.8"/><rect x="155" y="44" width="6" height="12"/>
          <circle cx="172" cy="41" r="2.8"/><rect x="169" y="44" width="6" height="12"/>
          <circle cx="186" cy="41" r="2.8"/><rect x="183" y="44" width="6" height="12"/>
        </g>
      `;
      break;
    case "kunar":
      inner = `
        <rect width="243" height="62" fill="#d4c0a3"/>
        <!-- Hindu Kush Mountain Ridges -->
        <polygon points="0,42 42,14 96,34 152,12 204,30 243,18 243,42" fill="#827059"/>
        <polygon points="0,46 68,26 128,40 192,24 243,38 243,46" fill="#695a47"/>
        <!-- Valley Road -->
        <rect y="45" width="243" height="17" fill="#b39f84"/>
        <!-- Mud-brick School & Damaged Depot -->
        <rect x="28" y="28" width="68" height="18" fill="#e6d6bc" stroke="#8f7c62" stroke-width="1"/>
        <rect x="36" y="34" width="8" height="7" fill="#4f483e"/>
        <rect x="50" y="34" width="8" height="7" fill="#4f483e"/>
        <rect x="64" y="34" width="8" height="7" fill="#4f483e"/>
        <rect x="78" y="34" width="10" height="12" fill="#5e4b3a"/>
        <!-- Damaged Adjacent Depot & Rising Dust Cloud -->
        <polygon points="104,46 104,34 122,38 134,32 146,46" fill="#9c8b73"/>
        <circle cx="122" cy="24" r="9" fill="#82807d"/>
        <circle cx="134" cy="18" r="11" fill="#9c9995"/>
        <!-- Humanitarian Aid / Ambulance Vehicle -->
        <rect x="166" y="38" width="34" height="13" rx="2" fill="#f7f5f0" stroke="#2c4a6b" stroke-width="1"/>
        <rect x="190" y="40" width="8" height="5" fill="#5d8cb3"/>
        <rect x="176" y="41" width="3" height="7" fill="#b82820"/>
        <rect x="174" y="43" width="7" height="3" fill="#b82820"/>
        <circle cx="174" cy="52" r="3" fill="#2c333b"/>
        <circle cx="192" cy="52" r="3" fill="#2c333b"/>
        <!-- Explicit Day Marker Chip on Kunar -->
        <rect x="161" y="6" width="76" height="13" rx="2" fill="#4f4236"/>
        <text x="199" y="15" text-anchor="middle" fill="#f7e4b5" font-family="Noto Sans, sans-serif" font-size="7.1" font-weight="800">SAT BLAST · SUN</text>
      `;
      break;
  }
  return `<svg viewBox="0 0 243 62" width="243" height="62" xmlns="http://www.w3.org/2000/svg">
    ${inner}
    <circle cx="12" cy="12" r="8.5" fill="#b82820" stroke="#fbf8f1" stroke-width="1.3"/>
    <text x="12" y="15.2" text-anchor="middle" fill="#ffffff" font-family="Noto Sans, sans-serif" font-size="9.5" font-weight="800">${id}</text>
  </svg>`;
}

// ============================================================================
// WORLD MAP GENERATOR (300 x 122 · CLEAN CONTINENTS + 15 NON-OVERLAPPING PINS)
// ============================================================================

const MAP_W = 286;
const MAP_H = 118;

function project(lat: number, lon: number): [number, number] {
  // Lon -168..+185 -> 0..286, Lat +75..-56 -> 0..118
  const x = ((lon + 168) / 353) * MAP_W;
  const y = ((75 - lat) / 131) * MAP_H;
  return [x, y];
}

function polyPath(coords: Array<[number, number]>): string {
  return (
    coords
      .map(([lat, lon], idx) => {
        const [x, y] = project(lat, lon);
        return `${idx === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ") + " Z"
  );
}

// Accurate simplified landmass outlines (Greenland capped <=73N; NZ North & South distinct!)
const LANDMASSES: Array<Array<[number, number]>> = [
  // North America
  [
    [70, -162], [70, -135], [64, -120], [60, -94], [62, -77], [53, -56], [44, -64],
    [35, -75], [25, -80], [29, -85], [26, -97], [19, -96], [21, -87], [15, -84],
    [9, -78], [8, -83], [16, -95], [23, -106], [32, -117], [48, -125], [60, -148], [60, -164],
  ],
  // Greenland (capped <= 73N so zero top-edge clip)
  [[72.5, -52], [73, -24], [67, -28], [60, -44], [66, -54]],
  // Cuba / Caribbean
  [[22.5, -84], [21.5, -74], [20, -76], [21.5, -83]],
  // South America
  [
    [11, -74], [10, -62], [4, -51], [-5, -35], [-22, -41], [-35, -54], [-53, -68],
    [-54, -73], [-38, -73], [-18, -71], [-4, -81], [6, -78],
  ],
  // Europe + Scandinavia
  [
    [36, -9], [43, -9], [44, -2], [49, -4], [51, 2], [54, 9], [58, 5], [69, 17],
    [70, 29], [66, 33], [60, 29], [54, 19], [47, 36], [42, 28], [37, 23], [40, 18],
    [45, 13], [44, 8], [38, 15], [38, 12], [43, 5], [36, -5],
  ],
  // Great Britain & Ireland
  [[58.5, -5], [57, -2], [51, 1.5], [50.5, -5], [55, -5]],
  [[55, -10], [55, -6], [51.5, -6.5], [52, -10]],
  // Africa
  [
    [35, -6], [37, 10], [31, 16], [31, 32], [22, 37], [12, 44], [11, 51], [2, 45],
    [-10, 40], [-25, 34], [-34, 20], [-34, 18], [-18, 12], [-5, 12], [4, 9], [5, -4],
    [15, -17], [28, -13],
  ],
  // Madagascar
  [[-12, 49], [-16, 50], [-25, 47], [-25, 44], [-15, 46]],
  // Asia (mainland + Arabia + India + SE Asia + Kamchatka)
  [
    [66, 33], [72, 70], [72, 115], [68, 150], [66, 178], [60, 166], [51, 156],
    [59, 154], [54, 138], [43, 134], [38, 128], [35, 129], [39, 121], [31, 122],
    [22, 114], [20, 106], [10, 109], [12, 102], [2, 103], [8, 98], [17, 96],
    [22, 90], [16, 81], [8, 77], [22, 69], [25, 62], [26, 56], [22, 59], [13, 45],
    [28, 35], [36, 36], [41, 29], [42, 41], [47, 38], [56, 38],
  ],
  // Japan
  [[44, 144], [41, 141], [35, 140], [32, 131], [35, 132], [41, 140]],
  // Taiwan
  [[25.3, 121.5], [22.0, 120.8], [22.4, 120.2], [25.0, 121.0]],
  // Philippines
  [[18.5, 121], [14, 123], [7, 126], [7, 122], [15, 120]],
  // Indonesia (Sumatra, Java, Borneo)
  [[5, 95], [-5, 105], [-6, 104], [4, 94]],
  [[-6, 106], [-8, 115], [-9, 114], [-7, 106]],
  [[6, 117], [1, 118], [-3, 116], [-3, 110], [2, 109]],
  // New Guinea
  [[-1, 131], [-5, 141], [-10, 150], [-8, 142], [-4, 133]],
  // Australia
  [
    [-12, 131], [-11, 142], [-19, 147], [-28, 153], [-38, 150], [-38, 141],
    [-34, 135], [-32, 128], [-34, 115], [-22, 114], [-15, 124],
  ],
  // Tasmania
  [[-41, 145], [-41, 148], [-43.5, 147], [-43, 145]],
  // New Zealand North Island (distinct from South Island across Cook Strait!)
  [[-34.5, 173], [-37.5, 178.5], [-41.2, 175.3], [-41.1, 174.7], [-39.0, 174.0]],
  // New Zealand South Island
  [[-41.5, 173.8], [-44.0, 172.0], [-46.6, 168.5], [-45.8, 166.6], [-42.2, 171.2]],
];

interface MapPin {
  id: number;
  label: string;
  x: number;
  y: number;
  isHero: boolean;
}

function buildMapPins(): { pins: MapPin[]; minPinPx: number; minPair: string } {
  const raw: MapPin[] = [
    ...HEROES.map((h) => {
      const [px, py] = project(h.lat, h.lon);
      const [ox, oy] = h.pinOffset || [0, 0];
      return { id: h.id, label: h.pinLabel, x: px + ox, y: py + oy, isHero: true };
    }),
    ...CARDS.map((c) => {
      const [px, py] = project(c.lat, c.lon);
      const [ox, oy] = c.pinOffset || [0, 0];
      return { id: c.id, label: c.pinLabel, x: px + ox, y: py + oy, isHero: false };
    }),
  ];

  let minPinPx = Infinity;
  let minPair = "";
  for (let i = 0; i < raw.length; i++) {
    for (let j = i + 1; j < raw.length; j++) {
      const dx = raw[i].x - raw[j].x;
      const dy = raw[i].y - raw[j].y;
      const d = Math.hypot(dx, dy);
      if (d < minPinPx) {
        minPinPx = d;
        minPair = `#${raw[i].id}(${raw[i].label})-#${raw[j].id}(${raw[j].label})`;
      }
    }
  }
  return { pins: raw, minPinPx, minPair };
}

function svgWorldMap(pins: MapPin[]): string {
  const landSvg = LANDMASSES.map(
    (poly) => `<path d="${polyPath(poly)}" fill="#d6ceb9" stroke="#a69d88" stroke-width="0.65"/>`
  ).join("");

  // Subtle equator & tropics reference lines
  const [, eqY] = project(0, 0);
  const [, tNY] = project(30, 0);
  const [, tSY] = project(-30, 0);

  const pinSvg = pins
    .map((p) => {
      const r = p.isHero ? 6.0 : 5.4;
      const fill = p.isHero ? "#b82820" : "#1f3552";
      const fs = p.id >= 10 ? 6.6 : 7.2;
      return `<g>
        <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${r}" fill="${fill}" stroke="#fbf8f1" stroke-width="1.25"/>
        <text x="${p.x.toFixed(1)}" y="${(p.y + 2.4).toFixed(1)}" text-anchor="middle" fill="#ffffff" font-family="Noto Sans, sans-serif" font-size="${fs}" font-weight="800">${p.id}</text>
      </g>`;
    })
    .join("");

  return `<svg viewBox="0 0 ${MAP_W} ${MAP_H}" width="${MAP_W}" height="${MAP_H}" xmlns="http://www.w3.org/2000/svg">
    <rect width="${MAP_W}" height="${MAP_H}" fill="#dde8ef"/>
    <line x1="0" y1="${eqY.toFixed(1)}" x2="${MAP_W}" y2="${eqY.toFixed(1)}" stroke="#c2d4e0" stroke-width="0.7" stroke-dasharray="2,2"/>
    <line x1="0" y1="${tNY.toFixed(1)}" x2="${MAP_W}" y2="${tNY.toFixed(1)}" stroke="#cbdae4" stroke-width="0.5"/>
    <line x1="0" y1="${tSY.toFixed(1)}" x2="${MAP_W}" y2="${tSY.toFixed(1)}" stroke="#cbdae4" stroke-width="0.5"/>
    ${landSvg}
    ${pinSvg}
  </svg>`;
}

// ============================================================================
// HTML COMPOSITION (WITH OPTIONAL MODULE MASKING FOR BYTE-BUDGET AUDITING)
// ============================================================================

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function badgeClass(b: Badge): string {
  if (b === "OFFICIAL") return "b-off";
  if (b === "REPORTED") return "b-rpt";
  return "b-clm";
}

function badgeShort(b: Badge): string {
  if (b === "OFFICIAL") return "OFF";
  if (b === "REPORTED") return "RPT";
  return "CLM";
}

interface AuditStats {
  totalStories: number;
  regionCounts: Record<Region, number>;
  badgeCounts: Record<Badge, number>;
  beatCounts: Record<string, number>;
  scenes: number;
  digestCount: number;
  minPinPx: number;
  minPair: string;
}

function computeStats(): { stats: AuditStats; pins: MapPin[] } {
  const all = [
    ...HEROES.map((h) => ({ region: h.region, badge: h.badge, beat: h.beat })),
    ...CARDS.map((c) => ({ region: c.region, badge: c.badge, beat: c.beat })),
    ...DIGEST.map((d) => ({ region: d.region, badge: d.badge, beat: d.beat })),
  ];

  const regionCounts = {} as Record<Region, number>;
  for (const r of REGION_ORDER) regionCounts[r] = 0;
  const badgeCounts: Record<Badge, number> = { OFFICIAL: 0, REPORTED: 0, CLAIM: 0 };
  const beatCounts: Record<string, number> = {};

  for (const item of all) {
    regionCounts[item.region] = (regionCounts[item.region] || 0) + 1;
    badgeCounts[item.badge] += 1;
    beatCounts[item.beat] = (beatCounts[item.beat] || 0) + 1;
  }

  const { pins, minPinPx, minPair } = buildMapPins();
  return {
    pins,
    stats: {
      totalStories: all.length,
      regionCounts,
      badgeCounts,
      beatCounts,
      scenes: HEROES.length + CARDS.length,
      digestCount: DIGEST.length,
      minPinPx,
      minPair,
    },
  };
}

function buildHtml(stage: number = 5): { html: string; stats: AuditStats } {
  const { stats, pins } = computeStats();
  const [spain, taiwan, hormuz] = HEROES;

  const regionPills = REGION_ORDER.map(
    (r) =>
      `<div class="reg-pill" style="background:${REGION_COLORS[r]}"><span>${esc(r)}</span> <b>${stats.regionCounts[r]}</b></div>`
  ).join("");

  const numbersHtml = NUMBERS_STRIP.map(
    (n) => `<div class="num-cell"><div class="num-val">${esc(n.val)}</div><div class="num-lbl">${esc(n.label)}</div></div>`
  ).join("");

  const utcHtml = UTC_EVENTS.map(
    (e) => `<span class="utc-item"><b>${esc(e.t)}</b> ${esc(e.d)}</span>`
  ).join("");

  const heroSection =
    stage >= 2
      ? `<section class="hero-row">
      <!-- HERO #1: DOMINANT SPAIN LEAD WITH ~300px ARCHITECTURAL SCENE + BAR CHART -->
      <article class="hero-spain">
        <div class="spain-top">
          <div class="spain-art">${svgSpainHero()}</div>
          <div class="spain-chart">
            <div class="chart-hdr">CONGRESS OF DEPUTIES · 350 SEATS</div>
            <div class="chart-sub">176 for majority · Pre-vote polls [EST]</div>
            <div class="bar-row">
              <span class="bar-lbl">PP</span>
              <div class="bar-track"><div class="bar-fill" style="width:79%;background:#1d5da8"></div></div>
              <span class="bar-pct">31.5%</span>
            </div>
            <div class="bar-row">
              <span class="bar-lbl">PSOE</span>
              <div class="bar-track"><div class="bar-fill" style="width:73%;background:#b82820"></div></div>
              <span class="bar-pct">29.0%</span>
            </div>
            <div class="bar-row">
              <span class="bar-lbl">Vox</span>
              <div class="bar-track"><div class="bar-fill" style="width:45%;background:#2e7a47"></div></div>
              <span class="bar-pct">18.0%</span>
            </div>
            <div class="maj-box">
              <div class="maj-lbl"><span>0</span><span class="maj-mid">176 majority</span><span>350</span></div>
              <div class="maj-bar">
                <div class="maj-left"></div>
                <div class="maj-line"></div>
              </div>
            </div>
            <div class="pending-chip">OUTCOME PENDING · Polls 09–20 CET</div>
          </div>
        </div>
        <div class="spain-text">
          <div class="kicker-row">
            <span class="kicker">${esc(spain.place)}</span>
            <span class="badge ${badgeClass(spain.badge)}">${spain.badge}</span>
          </div>
          <h2 class="hl-spain check-clip">${esc(spain.headline)}</h2>
          <p class="body-hero check-clip">${esc(spain.body)}</p>
          <div class="src-line">${esc(spain.source)}</div>
        </div>
      </article>

      <!-- HERO #2: TAIWAN -->
      <article class="hero-co">
        <div class="co-art">${svgTaiwanHero()}</div>
        <div class="co-text">
          <div class="kicker-row">
            <span class="kicker">${esc(taiwan.place)}</span>
            <span class="badge ${badgeClass(taiwan.badge)}">${taiwan.badge}</span>
          </div>
          <h2 class="hl-co check-clip">${esc(taiwan.headline)}</h2>
          <p class="body-co check-clip">${esc(taiwan.body)}</p>
          <div class="src-line">${esc(taiwan.source)}</div>
        </div>
      </article>

      <!-- HERO #3: HORMUZ -->
      <article class="hero-co">
        <div class="co-art">${svgHormuzHero()}</div>
        <div class="co-text">
          <div class="kicker-row">
            <span class="kicker">${esc(hormuz.place)}</span>
            <span class="badge ${badgeClass(hormuz.badge)}">${hormuz.badge}</span>
          </div>
          <h2 class="hl-co check-clip">${esc(hormuz.headline)}</h2>
          <p class="body-co check-clip">${esc(hormuz.body)}</p>
          <div class="src-line">${esc(hormuz.source)}</div>
        </div>
      </article>
    </section>`
      : "";

  const cardsSection =
    stage >= 3
      ? `<section class="cards-grid">
      ${CARDS.map(
        (c) => `<article class="card">
          <div class="card-art">${svgCardArt(c.artKey, c.id)}</div>
          <div class="card-body">
            <div class="kicker-row">
              <span class="kicker">${esc(c.place)}</span>
              <span class="badge ${badgeClass(c.badge)}">${c.badge}</span>
            </div>
            <h3 class="hl-card check-clip">${esc(c.headline)}</h3>
            <p class="txt-card check-clip">${esc(c.body)}</p>
            <div class="src-line">${esc(c.source)}</div>
          </div>
        </article>`
      ).join("")}
    </section>`
      : "";

  const leftDigest = DIGEST.slice(0, 13);
  const rightDigest = DIGEST.slice(13);

  const renderDigestList = (items: DigestStory[]) =>
    items
      .map(
        (d) => `<div class="dig-row check-clip">
          <span class="dig-num">${d.id}</span>
          <span class="dig-pill ${badgeClass(d.badge)}">${badgeShort(d.badge)}</span>
          <span class="dig-txt"><b>${esc(d.place)}:</b> ${esc(d.text)} <span class="dig-src">(${esc(d.source)})</span></span>
        </div>`
      )
      .join("");

  const pinLegend = pins.map((p) => `<b>${p.id}</b> ${esc(p.label)}`).join(" · ");

  const bottomSection =
    stage >= 4
      ? `<section class="bottom-band">
      <div class="digest-box">
        <div class="sec-hdr">
          <span>ALSO ON SUNDAY 29 NOVEMBER — ${stats.digestCount} MORE DATED STORIES</span>
          <span class="sec-sub">every item complete &amp; sourced</span>
        </div>
        <div class="dig-cols">
          <div class="dig-col">${renderDigestList(leftDigest)}</div>
          <div class="dig-col dig-col-r">${renderDigestList(rightDigest)}</div>
        </div>
      </div>
      <div class="map-box">
        <div class="sec-hdr">
          <span>WHERE IT HAPPENED</span>
          <span class="sec-sub">pins 1–15 match scenes</span>
        </div>
        <div class="map-wrap">${svgWorldMap(pins)}</div>
        <div class="pin-key check-clip">${pinLegend}</div>
      </div>
    </section>`
      : "";

  const footerSection =
    stage >= 5
      ? `<footer class="footer-wrap">
      <div class="date-check">
        <div class="dc-tag">DATE<br/>CHECK</div>
        <div class="dc-lines">
          <div class="dc-line check-clip"><b>29 Nov scope &amp; Sat markers:</b> All stories happened/first reported Sun 29 Nov 2026. Sat origins marked: Taiwan (Sat vote/Sun 00:11 tally), Victoria (Sat vote/Sun count), Kunar (Sat blast/Sun toll), Gaza (Fri strike/Sun halt), Jerusalem (Sat offer/Sun talks).</div>
          <div class="dc-line check-clip"><b>Excluded (not 29 Nov):</b> Mon 30: SpaceX USSF-380 (02:26 UTC Mon). Sat 28: LA M5.0 quake (17:30 UTC), Moe Bye strike, Macy's parade, ITLOS Falklands. Fri 27: USAF Cloud One, Shakahola, $5.9bn bank. Earlier: 26 Nov UK migration, 19 Nov ICJ, 13 Nov Lakenheath.</div>
          <div class="dc-line check-clip"><b>Pending outcomes (never guessed):</b> Undecided at press time: Spain 29N result, Davis Cup final, F1 Qatar GP, SA–France rugby final, World Chess Game 5, Japan Cup. All 15 scenes are drawn editorial illustrations, not photographs.</div>
        </div>
      </div>
      <div class="legend-bar">
        <div class="leg-left">
          <span class="badge b-off">OFFICIAL / OFF</span><span>official count, agency or authority (${stats.badgeCounts.OFFICIAL})</span>
          <span class="badge b-rpt">REPORTED / RPT</span><span>day's wires, poll or forecast (${stats.badgeCounts.REPORTED})</span>
          <span class="badge b-clm">CLAIM / CLM</span><span>unverified party claim (${stats.badgeCounts.CLAIM})</span>
          <span class="est-chip">[EST]</span><span>poll / forecast</span>
        </div>
        <div class="leg-right">${stats.totalStories} stories · ${REGION_ORDER.length} regions · ${Object.keys(stats.beatCounts).length} beats · 29 Nov 2026</div>
      </div>
    </footer>`
      : "";

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1024px;
    height: 1024px;
    overflow: hidden;
    background: #f7f3e9;
    color: #151412;
    font-family: "Noto Sans", "Liberation Sans", sans-serif;
    -webkit-font-smoothing: antialiased;
    text-rendering: geometricPrecision;
  }
  .page {
    width: 1024px;
    height: 1024px;
    padding: 6px 12px 5px 12px;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  /* MASTHEAD */
  .top-meta {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 8.4px;
    font-weight: 700;
    letter-spacing: 0.6px;
    color: #5c574d;
    border-bottom: 2px solid #151412;
    padding-bottom: 2px;
  }
  .top-meta .brand { color: #151412; letter-spacing: 1px; }
  .masthead {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    padding: 0;
  }
  .masthead h1 {
    font-family: "Noto Serif Display", "Noto Serif", "Liberation Serif", serif;
    font-size: 31px;
    font-weight: 800;
    line-height: 1.04;
    letter-spacing: -0.4px;
    color: #12110f;
  }
  .mast-deck {
    font-size: 10.4px;
    font-weight: 600;
    color: #9e241d;
    letter-spacing: -0.1px;
  }

  /* NUMBERS STRIP */
  .num-strip {
    display: grid;
    grid-template-columns: repeat(6, 1fr);
    border-top: 1px solid #bfb6a3;
    border-bottom: 1px solid #bfb6a3;
    background: #fbf8f1;
    height: 32px;
  }
  .num-cell {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    border-right: 1px solid #dcd3c1;
    padding: 1px 4px;
  }
  .num-cell:last-child { border-right: none; }
  .num-val {
    font-size: 15.5px;
    font-weight: 800;
    line-height: 1.05;
    color: #9e241d;
    letter-spacing: -0.2px;
  }
  .num-lbl {
    font-size: 7.7px;
    font-weight: 600;
    color: #4f4b43;
    line-height: 1.1;
  }

  /* REGION BAR */
  .reg-bar {
    display: flex;
    gap: 3px;
    height: 17px;
  }
  .reg-pill {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 3px;
    color: #ffffff;
    font-size: 7.4px;
    font-weight: 700;
    letter-spacing: 0.15px;
    border-radius: 2px;
    white-space: nowrap;
  }
  .reg-pill b { font-weight: 800; color: #f9dfa0; }

  /* UTC STRIP */
  .utc-bar {
    display: flex;
    align-items: center;
    gap: 8px;
    background: #1b2c42;
    color: #f4efe4;
    height: 17px;
    padding: 0 7px;
    font-size: 7.9px;
    border-radius: 2px;
    overflow: hidden;
  }
  .utc-tag {
    font-weight: 800;
    color: #f5cc5c;
    letter-spacing: 0.4px;
    white-space: nowrap;
    padding-right: 5px;
    border-right: 1px solid #49607d;
  }
  .utc-list {
    display: flex;
    justify-content: space-between;
    flex: 1;
    white-space: nowrap;
  }
  .utc-item b { color: #f5cc5c; font-weight: 800; }

  /* HERO ROW (3 HEROES) */
  .hero-row {
    display: grid;
    grid-template-columns: 508px 240px 240px;
    gap: 6px;
    height: 207px;
  }
  .hero-spain, .hero-co {
    background: #fbf8f1;
    border: 1px solid #cfc5b0;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  .spain-top {
    display: flex;
    height: 120px;
    border-bottom: 1px solid #dcd3c1;
  }
  .spain-art {
    width: 298px;
    height: 120px;
    flex-shrink: 0;
    border-right: 1px solid #dcd3c1;
  }
  .spain-art svg { display: block; width: 298px; height: 120px; }
  .spain-chart {
    flex: 1;
    padding: 4px 7px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    background: #f5f0e4;
  }
  .chart-hdr {
    font-size: 7.8px;
    font-weight: 800;
    color: #1b2c42;
    letter-spacing: 0.25px;
  }
  .chart-sub {
    font-size: 7.2px;
    font-weight: 600;
    color: #615b50;
    margin-top: -2px;
  }
  .bar-row {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 8.2px;
    font-weight: 700;
  }
  .bar-lbl { width: 25px; color: #151412; }
  .bar-track { flex: 1; height: 9px; background: #e3dac8; border-radius: 1px; overflow: hidden; }
  .bar-fill { height: 100%; }
  .bar-pct { width: 28px; text-align: right; color: #151412; font-weight: 800; }
  .maj-box { margin-top: 1px; }
  .maj-lbl {
    display: flex;
    justify-content: space-between;
    font-size: 7px;
    font-weight: 700;
    color: #5c574d;
  }
  .maj-mid { color: #b82820; font-weight: 800; }
  .maj-bar {
    position: relative;
    height: 7px;
    background: #dcd3c1;
    margin-top: 1px;
    border-radius: 1px;
  }
  .maj-left {
    width: 50.3%;
    height: 100%;
    background: #b9c8d8;
  }
  .maj-line {
    position: absolute;
    left: 50.3%;
    top: -1px;
    width: 2px;
    height: 9px;
    background: #b82820;
  }
  .pending-chip {
    background: #1b2c42;
    color: #f5cc5c;
    font-size: 7.2px;
    font-weight: 800;
    text-align: center;
    padding: 2px 4px;
    border-radius: 2px;
    letter-spacing: 0.2px;
  }
  .spain-text {
    padding: 4px 8px 4px 8px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    flex: 1;
  }
  .hl-spain {
    font-family: "Noto Serif", "Liberation Serif", serif;
    font-size: 19px;
    font-weight: 800;
    line-height: 1.15;
    color: #0e0d0b;
    letter-spacing: 0px;
  }
  .body-hero {
    font-size: 8.6px;
    line-height: 1.22;
    color: #2e2c28;
  }

  .co-art {
    width: 238px;
    height: 85px;
    border-bottom: 1px solid #dcd3c1;
    flex-shrink: 0;
  }
  .co-art svg { display: block; width: 238px; height: 85px; }
  .co-text {
    padding: 3px 7px 4px 7px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    flex: 1;
  }
  .hl-co {
    font-family: "Noto Sans", "Liberation Sans", sans-serif;
    font-size: 15.6px;
    font-weight: 800;
    line-height: 1.14;
    color: #0e0d0b;
    letter-spacing: 0px;
  }
  .body-co {
    font-size: 7.9px;
    line-height: 1.18;
    color: #2e2c28;
  }

  /* SHARED KICKER, BADGE & SOURCE */
  .kicker-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 4px;
  }
  .kicker {
    font-size: 7.3px;
    font-weight: 800;
    color: #9e241d;
    letter-spacing: 0.25px;
    white-space: nowrap;
  }
  .badge {
    display: inline-block;
    font-size: 6.7px;
    font-weight: 800;
    color: #ffffff;
    padding: 1px 4px;
    border-radius: 2px;
    letter-spacing: 0.3px;
    white-space: nowrap;
  }
  .b-off { background: #1c5e4b; }
  .b-rpt { background: #a86512; }
  .b-clm { background: #b82820; }
  .src-line {
    font-size: 7.2px;
    font-weight: 700;
    color: #645f55;
    letter-spacing: 0.1px;
    line-height: 1.15;
  }

  /* 12 SECONDARY CARDS (4 x 3 GRID) — 140px tall so zero clipping */
  .cards-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    grid-template-rows: repeat(3, 141px);
    gap: 5px 6px;
  }
  .card {
    background: #fbf8f1;
    border: 1px solid #cfc5b0;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  .card-art {
    width: 100%;
    height: 60px;
    border-bottom: 1px solid #dcd3c1;
    flex-shrink: 0;
  }
  .card-art svg { display: block; width: 100%; height: 60px; }
  .card-body {
    padding: 3px 6px 4px 6px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    flex: 1;
  }
  .hl-card {
    font-family: "Noto Sans", "Liberation Sans", sans-serif;
    font-size: 15.2px;
    font-weight: 800;
    line-height: 1.13;
    color: #0e0d0b;
    letter-spacing: 0px;
  }
  .txt-card {
    font-size: 7.8px;
    line-height: 1.16;
    color: #34312c;
  }

  /* BOTTOM BAND: 2-COL DIGEST (700px) + WORLD MAP (294px) */
  .bottom-band {
    display: grid;
    grid-template-columns: 700px 294px;
    gap: 6px;
    height: 174px;
  }
  .digest-box, .map-box {
    background: #fbf8f1;
    border: 1px solid #cfc5b0;
    padding: 4px 6px;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  .map-box { padding: 4px 2px 3px 2px; }
  .map-box .sec-hdr { padding: 0 4px; }
  .sec-hdr {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    font-size: 8.3px;
    font-weight: 800;
    color: #151412;
    letter-spacing: 0.3px;
    border-bottom: 1.5px solid #151412;
    padding-bottom: 2px;
    margin-bottom: 3px;
  }
  .sec-sub {
    font-size: 7.3px;
    font-weight: 600;
    color: #645f55;
    letter-spacing: 0;
  }
  .dig-cols {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0;
    flex: 1;
  }
  .dig-col {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding-right: 6px;
    min-width: 0;
  }
  .dig-col-r {
    border-left: 1px solid #dcd3c1;
    padding-left: 6px;
    padding-right: 0;
  }
  .dig-row {
    display: flex;
    align-items: center;
    gap: 3px;
    font-size: 7.9px;
    line-height: 1.18;
    white-space: nowrap;
    overflow: hidden;
  }
  .dig-num {
    width: 13px;
    font-size: 7.4px;
    font-weight: 800;
    color: #9e241d;
    text-align: right;
    flex-shrink: 0;
  }
  .dig-pill {
    width: 20px;
    text-align: center;
    font-size: 6.1px;
    font-weight: 800;
    color: #ffffff;
    padding: 0.5px 0;
    border-radius: 1.5px;
    flex-shrink: 0;
  }
  .dig-txt { color: #24221e; }
  .dig-txt b { color: #11100e; font-weight: 800; }
  .dig-src { color: #645f55; font-weight: 600; font-size: 7.3px; }

  .map-wrap {
    width: 286px;
    height: 118px;
    margin: 0 auto;
    border: 1px solid #c5bca7;
  }
  .map-wrap svg { display: block; }
  .pin-key {
    font-size: 7.1px;
    line-height: 1.24;
    color: #3a3731;
    padding: 3px 4px 0 4px;
  }
  .pin-key b { color: #9e241d; font-weight: 800; }

  /* FOOTER: DATE CHECK + BADGE LEGEND */
  .footer-wrap {
    display: flex;
    flex-direction: column;
    gap: 3px;
    height: 59px;
  }
  .date-check {
    display: flex;
    border: 1.5px solid #b82820;
    background: #fbf8f1;
    height: 41px;
    overflow: hidden;
  }
  .dc-tag {
    width: 50px;
    background: #b82820;
    color: #ffffff;
    font-size: 8.5px;
    font-weight: 800;
    line-height: 1.1;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    letter-spacing: 0.4px;
    flex-shrink: 0;
  }
  .dc-lines {
    flex: 1;
    padding: 2px 6px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    min-width: 0;
  }
  .dc-line {
    font-size: 7.45px;
    line-height: 1.2;
    color: #262420;
    white-space: nowrap;
    overflow: hidden;
  }
  .dc-line b { color: #11100e; font-weight: 800; }

  .legend-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    height: 15px;
    font-size: 7.35px;
    color: #4a463f;
    padding: 0 2px;
  }
  .leg-left {
    display: flex;
    align-items: center;
    gap: 5px;
  }
  .est-chip {
    font-weight: 800;
    color: #1b2c42;
    background: #e3dac8;
    padding: 0.5px 4px;
    border-radius: 2px;
    font-size: 6.9px;
  }
  .leg-right {
    font-weight: 700;
    color: #151412;
  }
</style>
</head>
<body>
  <div class="page">
    <header>
      <div class="top-meta">
        <span class="brand">THE WORLD IN ONE DAY</span>
        <span>${stats.totalStories} DATED STORIES · ${REGION_ORDER.length} REGIONS · ${stats.scenes} DRAWN SCENES · ALL FROM SUNDAY 29 NOVEMBER 2026</span>
      </div>
      <div class="masthead">
        <h1>Sunday 29 November 2026</h1>
        <div class="mast-deck">Spain votes in snap election · Taiwan backs nuclear 62% · Tanker ablaze off Hormuz</div>
      </div>
    </header>
    <div class="num-strip">${numbersHtml}</div>
    <div class="reg-bar">${regionPills}</div>
    <div class="utc-bar">
      <span class="utc-tag">SUNDAY IN UTC</span>
      <div class="utc-list">${utcHtml}</div>
    </div>
    ${heroSection}
    ${cardsSection}
    ${bottomSection}
    ${footerSection}
  </div>
</body>
</html>`;

  return { html, stats };
}

// ============================================================================
// DETERMINISTIC PNG ENCODER (MULTI-FILTER ZLIB LEVEL 9 + OPTIONAL INDEXED)
// ============================================================================

const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = (c & 1) ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  CRC_TABLE[n] = c >>> 0;
}

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function paeth(a: number, b: number, c: number): number {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

function decodePngToRgb(pngBuf: Buffer): { width: number; height: number; rgb: Uint8Array } {
  let pos = 8;
  let width = 0;
  let height = 0;
  let colorType = 0;
  const idatParts: Buffer[] = [];
  while (pos < pngBuf.length) {
    const len = pngBuf.readUInt32BE(pos);
    const type = pngBuf.subarray(pos + 4, pos + 8).toString("ascii");
    const data = pngBuf.subarray(pos + 8, pos + 8 + len);
    if (type === "IHDR") {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      colorType = data[9];
    } else if (type === "IDAT") {
      idatParts.push(data);
    }
    pos += 12 + len;
  }
  const bpp = colorType === 6 ? 4 : colorType === 2 ? 3 : 0;
  if (!bpp) throw new Error(`Unsupported source PNG colorType=${colorType}`);
  const raw = zlib.inflateSync(Buffer.concat(idatParts));
  const stride = width * bpp;
  const prev = new Uint8Array(stride);
  const cur = new Uint8Array(stride);
  const rgb = new Uint8Array(width * height * 3);

  for (let y = 0; y < height; y++) {
    const f = raw[y * (stride + 1)];
    const rowOff = y * (stride + 1) + 1;
    for (let i = 0; i < stride; i++) {
      const x = raw[rowOff + i];
      const a = i >= bpp ? cur[i - bpp] : 0;
      const b = prev[i];
      const c = i >= bpp ? prev[i - bpp] : 0;
      let val = x;
      if (f === 1) val = (x + a) & 0xff;
      else if (f === 2) val = (x + b) & 0xff;
      else if (f === 3) val = (x + ((a + b) >> 1)) & 0xff;
      else if (f === 4) val = (x + paeth(a, b, c)) & 0xff;
      cur[i] = val;
    }
    for (let x = 0; x < width; x++) {
      const dst = (y * width + x) * 3;
      rgb[dst] = cur[x * bpp];
      rgb[dst + 1] = cur[x * bpp + 1];
      rgb[dst + 2] = cur[x * bpp + 2];
    }
    prev.set(cur);
  }
  return { width, height, rgb };
}

function filterScanlines(pixels: Uint8Array, width: number, height: number, bpp: number, mode: number): Buffer {
  const stride = width * bpp;
  const out = Buffer.alloc(height * (stride + 1));
  const rowBuf = new Uint8Array(stride);
  for (let y = 0; y < height; y++) {
    const curOff = y * stride;
    const prevOff = (y - 1) * stride;
    let bestF = mode;
    if (mode === -1) {
      let bestScore = Infinity;
      for (let f = 0; f <= 4; f++) {
        let score = 0;
        for (let i = 0; i < stride; i++) {
          const x = pixels[curOff + i];
          const a = i >= bpp ? pixels[curOff + i - bpp] : 0;
          const b = y > 0 ? pixels[prevOff + i] : 0;
          const c = y > 0 && i >= bpp ? pixels[prevOff + i - bpp] : 0;
          let d = x;
          if (f === 1) d = (x - a) & 0xff;
          else if (f === 2) d = (x - b) & 0xff;
          else if (f === 3) d = (x - ((a + b) >> 1)) & 0xff;
          else if (f === 4) d = (x - paeth(a, b, c)) & 0xff;
          score += d < 128 ? d : 256 - d;
        }
        if (score < bestScore) {
          bestScore = score;
          bestF = f;
        }
      }
    }
    for (let i = 0; i < stride; i++) {
      const x = pixels[curOff + i];
      const a = i >= bpp ? pixels[curOff + i - bpp] : 0;
      const b = y > 0 ? pixels[prevOff + i] : 0;
      const c = y > 0 && i >= bpp ? pixels[prevOff + i - bpp] : 0;
      let d = x;
      if (bestF === 1) d = (x - a) & 0xff;
      else if (bestF === 2) d = (x - b) & 0xff;
      else if (bestF === 3) d = (x - ((a + b) >> 1)) & 0xff;
      else if (bestF === 4) d = (x - paeth(a, b, c)) & 0xff;
      rowBuf[i] = d;
    }
    out[y * (stride + 1)] = bestF;
    out.set(rowBuf, y * (stride + 1) + 1);
  }
  return out;
}

function encodeBestRgbPng(width: number, height: number, rgb: Uint8Array): Buffer {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // Truecolour RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  let bestIdat: Buffer | null = null;
  for (const mode of [-1, 1, 2, 4]) {
    const filtered = filterScanlines(rgb, width, height, 3, mode);
    for (const strategy of [zlib.constants.Z_DEFAULT_STRATEGY, zlib.constants.Z_FILTERED]) {
      const idat = zlib.deflateSync(filtered, { level: 9, strategy });
      if (!bestIdat || idat.length < bestIdat.length) bestIdat = idat;
    }
  }
  return Buffer.concat([sig, makeChunk("IHDR", ihdr), makeChunk("IDAT", bestIdat!), makeChunk("IEND", Buffer.alloc(0))]);
}

function encodeBestIndexedPng(width: number, height: number, rgb: Uint8Array): Buffer {
  // Deterministic exact-top-64 + weighted median-cut 256-color palette (ZERO dithering!)
  const counts = new Map<number, number>();
  const totalPx = width * height;
  for (let i = 0; i < totalPx; i++) {
    const k = (rgb[i * 3] << 16) | (rgb[i * 3 + 1] << 8) | rgb[i * 3 + 2];
    counts.set(k, (counts.get(k) || 0) + 1);
  }

  // Sort deterministically by descending count, then ascending RGB key
  const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0]);

  const palette: Array<[number, number, number]> = [];
  if (sorted.length <= 256) {
    for (const [k] of sorted) palette.push([(k >> 16) & 255, (k >> 8) & 255, k & 255]);
  } else {
    // Preserve top 48 most frequent exact colors (paper, ink, flat editorial surfaces)
    const exactN = 48;
    const exactSet = new Set<number>();
    for (let i = 0; i < exactN; i++) {
      const k = sorted[i][0];
      exactSet.add(k);
      palette.push([(k >> 16) & 255, (k >> 8) & 255, k & 255]);
    }
    // Median-cut remaining colors into 256 - exactN = 208 buckets
    type Entry = { r: number; g: number; b: number; w: number };
    const rem: Entry[] = [];
    for (let i = exactN; i < sorted.length; i++) {
      const [k, w] = sorted[i];
      rem.push({ r: (k >> 16) & 255, g: (k >> 8) & 255, b: k & 255, w });
    }
    const boxes: Entry[][] = [rem];
    const targetBoxes = 256 - exactN;
    while (boxes.length < targetBoxes) {
      let bestIdx = -1;
      let bestMetric = -1;
      let bestAxis: "r" | "g" | "b" = "r";
      for (let i = 0; i < boxes.length; i++) {
        const box = boxes[i];
        if (box.length < 2) continue;
        let minR = 255, maxR = 0, minG = 255, maxG = 0, minB = 255, maxB = 0;
        let wSum = 0;
        for (const e of box) {
          if (e.r < minR) minR = e.r;
          if (e.r > maxR) maxR = e.r;
          if (e.g < minG) minG = e.g;
          if (e.g > maxG) maxG = e.g;
          if (e.b < minB) minB = e.b;
          if (e.b > maxB) maxB = e.b;
          wSum += e.w;
        }
        const rR = maxR - minR;
        const rG = maxG - minG;
        const rB = maxB - minB;
        const maxRange = Math.max(rR, rG, rB);
        if (maxRange === 0) continue;
        const metric = maxRange * Math.log2(wSum + 2);
        if (metric > bestMetric) {
          bestMetric = metric;
          bestIdx = i;
          bestAxis = rR >= rG && rR >= rB ? "r" : rG >= rB ? "g" : "b";
        }
      }
      if (bestIdx === -1) break;
      const box = boxes.splice(bestIdx, 1)[0];
      box.sort((a, b) => a[bestAxis] - b[bestAxis] || a.r - b.r || a.g - b.g || a.b - b.b);
      let totalW = 0;
      for (const e of box) totalW += e.w;
      let acc = 0;
      let split = 1;
      for (let i = 0; i < box.length - 1; i++) {
        acc += box[i].w;
        if (acc >= totalW / 2) {
          split = i + 1;
          break;
        }
      }
      boxes.push(box.slice(0, split), box.slice(split));
    }
    for (const box of boxes) {
      let sw = 0, sr = 0, sg = 0, sb = 0;
      for (const e of box) {
        sw += e.w;
        sr += e.r * e.w;
        sg += e.g * e.w;
        sb += e.b * e.w;
      }
      palette.push([Math.round(sr / sw), Math.round(sg / sw), Math.round(sb / sw)]);
    }
  }

  // Nearest-color lookup with cache (ZERO dithering!)
  const cache = new Map<number, number>();
  const indexed = new Uint8Array(totalPx);
  for (let i = 0; i < totalPx; i++) {
    const r = rgb[i * 3];
    const g = rgb[i * 3 + 1];
    const b = rgb[i * 3 + 2];
    const k = (r << 16) | (g << 8) | b;
    let idx = cache.get(k);
    if (idx === undefined) {
      let best = 0;
      let bestD = Infinity;
      for (let p = 0; p < palette.length; p++) {
        const dr = r - palette[p][0];
        const dg = g - palette[p][1];
        const db = b - palette[p][2];
        const d = dr * dr * 2 + dg * dg * 4 + db * db * 3;
        if (d < bestD) {
          bestD = d;
          best = p;
          if (d === 0) break;
        }
      }
      idx = best;
      cache.set(k, idx);
    }
    indexed[i] = idx;
  }

  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 3; // Indexed-color PNG
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const plte = Buffer.alloc(palette.length * 3);
  for (let i = 0; i < palette.length; i++) {
    plte[i * 3] = palette[i][0];
    plte[i * 3 + 1] = palette[i][1];
    plte[i * 3 + 2] = palette[i][2];
  }

  let bestIdat: Buffer | null = null;
  for (const mode of [0, 1, 2, -1]) {
    const filtered = filterScanlines(indexed, width, height, 1, mode);
    for (const strategy of [zlib.constants.Z_DEFAULT_STRATEGY, zlib.constants.Z_FILTERED]) {
      const idat = zlib.deflateSync(filtered, { level: 9, strategy });
      if (!bestIdat || idat.length < bestIdat.length) bestIdat = idat;
    }
  }

  return Buffer.concat([
    sig,
    makeChunk("IHDR", ihdr),
    makeChunk("PLTE", plte),
    makeChunk("IDAT", bestIdat!),
    makeChunk("IEND", Buffer.alloc(0)),
  ]);
}

// ============================================================================
// HEADLESS CHROMIUM CDP RENDERER + DOM OVERFLOW / CLIP AUDIT
// ============================================================================

const CHROME_CANDIDATES = [
  "/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome",
  "/opt/meta-chromium/chrome",
  "/usr/bin/chromium",
  "/usr/bin/google-chrome",
];

function findChrome(): string {
  for (const p of CHROME_CANDIDATES) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error("No Chromium binary found");
}

interface DomAudit {
  clippedCount: number;
  clippedSamples: string[];
  judgeWordCount: number;
  pageOverflowX: number;
  pageOverflowY: number;
  bottomEdgeY: number;
}

async function renderWithCdp(html: string): Promise<{ rawPng: Buffer; domAudit: DomAudit }> {
  const chromePath = findChrome();
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "rev5-"));
  const htmlPath = path.join(tmpDir, "page.html");
  fs.writeFileSync(htmlPath, html, "utf8");

  const proc = spawn(
    chromePath,
    [
      "--headless=new",
      "--disable-gpu",
      "--no-sandbox",
      "--disable-dev-shm-usage",
      "--hide-scrollbars",
      "--force-device-scale-factor=1",
      "--window-size=1024,1024",
      "--remote-debugging-port=0",
      "--user-data-dir=" + path.join(tmpDir, "profile"),
      "about:blank",
    ],
    { stdio: ["ignore", "pipe", "pipe"] }
  );

  try {
    const wsUrl = await new Promise<string>((resolve, reject) => {
      let stderr = "";
      const timeout = setTimeout(() => reject(new Error("Chrome startup timeout: " + stderr)), 15000);
      proc.stderr.on("data", (chunk: Buffer) => {
        stderr += chunk.toString("utf8");
        const m = stderr.match(/DevTools listening on (ws:\/\/[^\s]+)/);
        if (m) {
          clearTimeout(timeout);
          resolve(m[1]);
        }
      });
      proc.on("exit", (code) => {
        clearTimeout(timeout);
        reject(new Error(`Chrome exited early (${code}): ${stderr}`));
      });
    });

    const hostPort = wsUrl.match(/ws:\/\/([^/]+)/)![1];
    const targetsResp = await fetch(`http://${hostPort}/json/list`);
    const targets = (await targetsResp.json()) as Array<{ type: string; webSocketDebuggerUrl: string }>;
    const pageTarget = targets.find((t) => t.type === "page");
    if (!pageTarget) throw new Error("No page target in Chrome");

    const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
    await new Promise<void>((res, rej) => {
      ws.addEventListener("open", () => res());
      ws.addEventListener("error", (e) => rej(e));
    });

    let msgId = 0;
    const pending = new Map<number, { resolve: (v: any) => void; reject: (e: Error) => void }>();
    const listeners = new Map<string, Array<(p: any) => void>>();

    ws.addEventListener("message", (ev) => {
      const msg = JSON.parse(String(ev.data));
      if (msg.id && pending.has(msg.id)) {
        const p = pending.get(msg.id)!;
        pending.delete(msg.id);
        if (msg.error) p.reject(new Error(msg.error.message));
        else p.resolve(msg.result);
      } else if (msg.method && listeners.has(msg.method)) {
        for (const fn of listeners.get(msg.method)!) fn(msg.params);
      }
    });

    const send = (method: string, params: Record<string, unknown> = {}) =>
      new Promise<any>((resolve, reject) => {
        const id = ++msgId;
        pending.set(id, { resolve, reject });
        ws.send(JSON.stringify({ id, method, params }));
      });

    await send("Page.enable");
    await send("Emulation.setDeviceMetricsOverride", {
      width: 1024,
      height: 1024,
      deviceScaleFactor: 1,
      mobile: false,
    });

    const loadDone = new Promise<void>((res) => {
      listeners.set("Page.loadEventFired", [() => res()]);
    });
    await send("Page.navigate", { url: `file://${htmlPath}` });
    await loadDone;

    // Wait for fonts
    await send("Runtime.evaluate", {
      expression: "document.fonts.ready.then(() => true)",
      awaitPromise: true,
    });

    // DOM overflow + clipping + JUDGE word audit (STRICT: checks every clipping container & child bounding rect)
    const evalRes = await send("Runtime.evaluate", {
      returnByValue: true,
      expression: `(() => {
        const clipped = [];
        // 1. Check all single-line overflow:hidden elements (digest rows, DATE CHECK lines, UTC bar)
        for (const el of document.querySelectorAll('.dig-row, .dc-line, .utc-bar')) {
          const sw = el.scrollWidth, cw = el.clientWidth;
          const sh = el.scrollHeight, ch = el.clientHeight;
          if (sw > cw + 0.5 || sh > ch + 0.5) {
            clipped.push(el.className + ' [' + sw + 'x' + sh + ' > ' + cw + 'x' + ch + ']: ' + el.textContent.trim().slice(0, 80));
          }
          const rr = el.getBoundingClientRect();
          const last = el.lastElementChild;
          if (last) {
            const lr = last.getBoundingClientRect();
            if (lr.right > rr.right + 0.5) {
              clipped.push('RECT:' + el.className + ' [right ' + lr.right.toFixed(1) + ' > ' + rr.right.toFixed(1) + ']: ' + el.textContent.trim().slice(0, 80));
            }
          }
        }
        // 2. Check all card/panel clipping containers and verify every text child stays inside its container rect
        for (const box of document.querySelectorAll('.card, .hero-spain, .hero-co, .digest-box, .map-box, .date-check')) {
          const sw = box.scrollWidth, cw = box.clientWidth;
          const sh = box.scrollHeight, ch = box.clientHeight;
          if (sw > cw + 0.5 || sh > ch + 0.5) {
            clipped.push('BOX:' + box.className + ' [' + sw + 'x' + sh + ' > ' + cw + 'x' + ch + ']');
          }
          const br = box.getBoundingClientRect();
          for (const child of box.querySelectorAll('.check-clip, .src-line, .kicker-row')) {
            const cr = child.getBoundingClientRect();
            if (cr.right > br.right - 0.5 || cr.bottom > br.bottom - 0.5 || cr.left < br.left + 0.5) {
              clipped.push('CHILD_CLIP:' + child.className + ' in ' + box.className + ' [' + cr.bottom.toFixed(1) + '>' + br.bottom.toFixed(1) + ']: ' + child.textContent.trim().slice(0, 60));
            }
          }
        }
        const page = document.querySelector('.page');
        const txt = document.body.innerText || '';
        const judgeMatches = (txt.match(/\\bjudge\\b/gi) || []).length;
        const lastEl = page.lastElementChild;
        const bottomEdgeY = lastEl ? Math.round(lastEl.getBoundingClientRect().bottom) : 0;
        return {
          clippedCount: clipped.length,
          clippedSamples: clipped,
          judgeWordCount: judgeMatches,
          pageOverflowX: page.scrollWidth - page.clientWidth,
          pageOverflowY: page.scrollHeight - page.clientHeight,
          bottomEdgeY,
        };
      })()`,
    });
    const domAudit = evalRes.result.value as DomAudit;

    const shot = await send("Page.captureScreenshot", {
      format: "png",
      fromSurface: true,
    });
    ws.close();
    return { rawPng: Buffer.from(shot.data, "base64"), domAudit };
  } finally {
    proc.kill("SIGKILL");
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

// ============================================================================
// MAIN EXECUTION
// ============================================================================

async function main() {
  const args = process.argv.slice(2);
  const auditModules = args.includes("--audit-modules");
  const modeArg = args.find((a) => a.startsWith("--mode="))?.split("=")[1] || "auto";
  const outArg = args.find((a) => a.startsWith("--out="))?.split("=")[1] || "entry.png";
  const outPath = path.resolve(outArg);

  if (auditModules) {
    const names = [
      "1:Header+Numbers+Regions+UTC",
      "2:+3 Heroes (Spain/Taiwan/Hormuz)",
      "3:+12 Cards (4x3 grid)",
      "4:+2-Col Digest + World Map",
      "5:+DATE CHECK + Legend (Full)",
    ];
    let prevRgb = 0;
    let prevIdx = 0;
    console.log("=== PER-MODULE PNG BYTE BUDGET AUDIT ===");
    for (let s = 1; s <= 5; s++) {
      const { html } = buildHtml(s);
      const { rawPng } = await renderWithCdp(html);
      const { width, height, rgb } = decodePngToRgb(rawPng);
      const rgbPng = encodeBestRgbPng(width, height, rgb);
      const idxPng = encodeBestIndexedPng(width, height, rgb);
      console.log(
        `Stage ${names[s - 1].padEnd(36)} | RGB=${String(rgbPng.length).padStart(7)} B (+${String(rgbPng.length - prevRgb).padStart(6)}) | IDX256=${String(idxPng.length).padStart(7)} B (+${String(idxPng.length - prevIdx).padStart(6)})`
      );
      prevRgb = rgbPng.length;
      prevIdx = idxPng.length;
    }
    return;
  }

  const { html, stats } = buildHtml(5);
  const { rawPng, domAudit } = await renderWithCdp(html);
  const { width, height, rgb } = decodePngToRgb(rawPng);

  const rgbPng = encodeBestRgbPng(width, height, rgb);
  const idxPng = encodeBestIndexedPng(width, height, rgb);

  let finalPng: Buffer;
  let fmt: string;
  if (modeArg === "rgb") {
    finalPng = rgbPng;
    fmt = "RGB24";
  } else if (modeArg === "indexed") {
    finalPng = idxPng;
    fmt = "IDX256";
  } else {
    // Auto: prefer lossless RGB24 if <= 220 KB, otherwise clean non-dithered IDX256
    if (rgbPng.length <= 220_000) {
      finalPng = rgbPng;
      fmt = "RGB24";
    } else {
      finalPng = idxPng;
      fmt = "IDX256";
    }
  }

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, finalPng);

  const sha = crypto.createHash("sha256").update(finalPng).digest("hex");
  const regStr = REGION_ORDER.map((r) => `${r}=${stats.regionCounts[r]}`).join(" ");

  console.log(
    `format=${fmt}, rgb_bytes=${rgbPng.length}, idx_bytes=${idxPng.length}, final_bytes=${finalPng.length}, sha256=${sha}`
  );
  console.log(
    `stories=${stats.totalStories}, regions=${REGION_ORDER.length}, beats=${Object.keys(stats.beatCounts).length}, scenes=${stats.scenes}, also_on=${stats.digestCount}, official=${stats.badgeCounts.OFFICIAL}, reported=${stats.badgeCounts.REPORTED}, claim=${stats.badgeCounts.CLAIM}, min_pin_px=${stats.minPinPx.toFixed(2)} (${stats.minPair}), clipped=${domAudit.clippedCount}, judge_words=${domAudit.judgeWordCount}, overflow=${domAudit.pageOverflowX}x${domAudit.pageOverflowY}, bottom_y=${domAudit.bottomEdgeY}`
  );
  console.log(`regions: ${regStr}`);
  if (domAudit.clippedSamples.length > 0) {
    console.log("CLIPPED SAMPLES:");
    for (const s of domAudit.clippedSamples) console.log("  - " + s);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
