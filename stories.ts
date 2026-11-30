// stories.ts — every dated story on the page. Sunday 29 November 2026.
export type Badge = 'CONFIRMED' | 'OFFICIAL' | 'REPORTED' | 'CLAIM' | 'VOTING';
export type Region = 'EUR' | 'EAS' | 'EEU' | 'MEA' | 'CAU' | 'SEA' | 'OCE' | 'NAM' | 'SAS' | 'LAT' | 'AFR' | 'SSA' | 'CAS';

export const REGION_ORDER: Region[] = ['EUR', 'EAS', 'EEU', 'MEA', 'CAU', 'SEA', 'OCE', 'NAM', 'SAS', 'LAT', 'AFR', 'SSA', 'CAS'];

export const REGION_NAME: Record<Region, string> = {
  EUR: 'EUROPE',
  EAS: 'E. ASIA',
  EEU: 'E. EUROPE',
  MEA: 'MIDDLE EAST',
  CAU: 'CAUCASUS',
  SEA: 'SE ASIA',
  OCE: 'OCEANIA',
  NAM: 'N. AMERICA',
  SAS: 'S. ASIA',
  LAT: 'LATAM',
  AFR: 'AFRICA',
  SSA: 'SUB-SAHARAN',
  CAS: 'CENTRAL ASIA',
};

export const REGION_COLOR: Record<Region, string> = {
  EUR: '#1d3f7a',
  EAS: '#9a3418',
  EEU: '#6b2f6b',
  MEA: '#a35b00',
  CAU: '#2f6b2f',
  SEA: '#0f5b8a',
  OCE: '#7a2b5a',
  NAM: '#3f3f8a',
  SAS: '#6b6b1f',
  LAT: '#b04a2a',
  AFR: '#8a5a20',
  SSA: '#5a3a8a',
  CAS: '#0f6b5a',
};

export const BADGE_ORDER: Badge[] = ['CONFIRMED', 'OFFICIAL', 'REPORTED', 'CLAIM', 'VOTING'];

export const BADGE_COLOR: Record<Badge, string> = {
  CONFIRMED: '#0b6b3a',
  OFFICIAL: '#123f8f',
  REPORTED: '#5c5c5c',
  CLAIM: '#a32b1e',
  VOTING: '#8a5a00',
};

export type Pictured = {
  n: number;
  region: Region;
  badge: Badge;
  city: string;
  hl: string;
  body: string;
  why: string;
  src: string;
  scene: string;
  label: string;
  chart: string;
  lat: number;
  lon: number;
};

export type Brief = { n: number; region: Region; badge: Badge; city: string; line: string; src: string };

export const PICTURED: Pictured[] = [
  {
    n: 1, region: 'EUR', badge: 'CONFIRMED', city: 'Madrid', scene: 'spain', label: '186 SEATS', chart: 'seats350',
    lat: 40.4, lon: -3.7,
    hl: 'PP and Vox win 186 of 350 seats; Sánchez concedes defeat',
    body: 'PP takes 132 seats, Vox 52 and 2 UPN allies — 186 of 350, ten over the 176 majority. Sánchez concedes after eight years; Feijóo is to lead a right-wing cabinet.',
    why: 'Vox enters national government for the first time since Spain’s return to democracy.',
    src: 'Reuters · El País · Spanish Interior Ministry',
  },
  {
    n: 2, region: 'EAS', badge: 'CONFIRMED', city: 'Taipei', scene: 'taiwan', label: '22 LOCAL POSTS', chart: 'taiwan',
    lat: 25.0, lon: 121.6,
    hl: 'KMT keeps Taipei; DPP doubles county wins',
    body: 'Final tally: KMT 11 local posts, DPP 10 and 1 independent. Chiang Wan-an holds Taipei with 53.7%.',
    why: 'Taiwan stays blue, yet DPP doubles its counties in its strongest local night in a decade.',
    src: 'Taiwan Central Election Commission · Taipei Times',
  },
  {
    n: 3, region: 'EEU', badge: 'REPORTED', city: 'Kyiv', scene: 'ukraine', label: '140 DRONES', chart: 'drone',
    lat: 50.45, lon: 30.52,
    hl: 'Russia fires 140 drones overnight; 101 downed',
    body: '140 drones fired from Saturday evening; 101 downed by 07:30 Sunday. Glide bombs hit Zaporizhzhia homes.',
    why: 'The nightly drone war now kills in daylight too — markets, homes and tower blocks.',
    src: 'Ukraine Air Force · Associated Press',
  },
  {
    n: 4, region: 'MEA', badge: 'CLAIM', city: 'Hormuz', scene: 'hormuz', label: 'TANKERS MINED', chart: 'mine',
    lat: 26.5, lon: 56.3,
    hl: 'Two more tankers mined near Hormuz, Iran says',
    body: 'IRGC says two tankers struck mines near Khasab; both unnamed, Washington calls it a fabrication.',
    why: 'War already chokes Gulf oil transit; every unnamed hull remains a rumour until verified.',
    src: 'Iranian Revolutionary Guard · Reuters · AP',
  },
  {
    n: 5, region: 'CAU', badge: 'REPORTED', city: 'Tbilisi', scene: 'tbilisi', label: 'EU PATH RALLY', chart: 'none',
    lat: 41.7, lon: 44.8,
    hl: 'Thousands march for Georgia’s EU path',
    body: 'Thousands march for Georgia’s EU path. The rally fills the avenue by parliament.',
    why: 'The march puts Georgia’s EU course back on the street.',
    src: 'Agence France-Presse',
  },
  {
    n: 6, region: 'SEA', badge: 'REPORTED', city: 'Moe Bye', scene: 'moebye', label: '21 KILLED', chart: 'none',
    lat: 19.8, lon: 97.1,
    hl: 'Wedding strike kills 21; 60 dead in 3 days',
    body: 'Airstrikes kill 21 at a wedding in Moe Bye. Three days of raids claim 60 lives.',
    why: 'Civilians are dying in the villages the war has reached.',
    src: 'Associated Press · BBC News',
  },
  {
    n: 7, region: 'OCE', badge: 'CONFIRMED', city: 'Melbourne', scene: 'melbourne', label: 'LANDSLIDE', chart: 'vic',
    lat: -37.8, lon: 145.0,
    hl: 'Coalition sweeps Victoria; Labor out',
    body: 'Counts seal a landslide ending 12 years of Labor. Jess Wilson, 36, is premier-elect.',
    why: 'A generational swing puts a 36-year-old in charge of Australia’s second state.',
    src: 'ABC · Victorian Electoral Commission',
  },
  {
    n: 8, region: 'MEA', badge: 'REPORTED', city: 'Jerusalem', scene: 'knesset', label: 'TALKS END', chart: 'none',
    lat: 31.77, lon: 35.21,
    hl: 'Unity talks end as Eisenkot says no',
    body: 'Eisenkot rejects the caretaker PM’s unity offer. Talks end on Sunday.',
    why: 'No unity cabinet means Israel’s deadlock runs on into the winter.',
    src: 'Reuters · Associated Press',
  },
  {
    n: 9, region: 'NAM', badge: 'REPORTED', city: 'Los Angeles', scene: 'laquake', label: 'M5.0 QUAKE', chart: 'none',
    lat: 34.05, lon: -118.24,
    hl: 'M5.0 quake rattles LA, 40 aftershocks',
    body: 'Offshore M5.0 quake shakes Los Angeles at 02:06 UTC. Forty aftershocks follow.',
    why: 'A shallow offshore fault woke the city — and the aftershocks kept coming.',
    src: 'US Geological Survey · CNN',
  },
  {
    n: 10, region: 'SAS', badge: 'CONFIRMED', city: 'Kunar', scene: 'kunar', label: '10 DEAD', chart: 'none',
    lat: 34.9, lon: 71.1,
    hl: 'School blast toll: 10 dead, 110 hurt',
    body: 'Officials confirm 10 dead and 110 hurt in a blast at a school in Asadabad.',
    why: 'The deadliest school attack in the province this year.',
    src: 'Associated Press · BBC News',
  },
  {
    n: 11, region: 'LAT', badge: 'REPORTED', city: 'Piura', scene: 'piura', label: '143MM RAIN', chart: 'none',
    lat: -5.19, lon: -80.63,
    hl: 'Record rain floods Piura; El Niño toll hits 34',
    body: 'Record 143 mm downpour swamps northern Peru. Four hundred rescues; toll 34.',
    why: 'A single day’s rain fell on the desert coast — and the rivers answered.',
    src: 'Al Jazeera · Associated Press',
  },
  {
    n: 12, region: 'EUR', badge: 'VOTING', city: 'Bern', scene: 'bern', label: '4 BALLOTS', chart: 'none',
    lat: 46.95, lon: 7.45,
    hl: 'Switzerland votes on pensions, fireworks',
    body: 'Four national bills go to voters. Pension hike, fireworks curbs, couples’ tax, arms rules.',
    why: 'Four separate national questions decided on one ballot paper.',
    src: 'Swissinfo · Reuters',
  },
  {
    n: 13, region: 'EAS', badge: 'OFFICIAL', city: 'Kamchatka', scene: 'kamchatka', label: 'M6.7 DEEP', chart: 'none',
    lat: 53.0, lon: 158.6,
    hl: 'M6.7 quake strikes deep off Kamchatka',
    body: 'Deep 188 km quake off Petropavlovsk at 13:15 UTC Sat (01:15 Sun local); no tsunami.',
    why: 'A deep quake under a volcano belt, felt but not dangerous.',
    src: 'US Geological Survey · EMSC',
  },
  {
    n: 14, region: 'EUR', badge: 'CONFIRMED', city: 'Bologna', scene: 'daviscup', label: '2-1 FINAL', chart: 'none',
    lat: 44.49, lon: 11.34,
    hl: 'Italy beat Spain 2-1 to win 4th straight Davis Cup',
    body: 'Musetti beat Jodar, Alcaraz levelled against Cobolli, then Musetti and Vavassori beat Alcaraz and Granollers 6-2 7-5 in the deciding doubles — Italy’s fourth straight title, fifth overall.',
    why: 'Italy are the first nation to win four straight Davis Cup titles since the United States in 1968-72.',
    src: 'ATP Tour · Davis Cup',
  },
  {
    n: 15, region: 'MEA', badge: 'REPORTED', city: 'Gaza', scene: 'gaza', label: 'FIRST FORCE IN', chart: 'none',
    lat: 31.5, lon: 34.47,
    hl: 'Foreign force enters Gaza to disarm Hamas',
    body: 'First troops from Morocco and Uganda; a US general commands the 20,000-strong force.',
    why: 'The first foreign troops on Gaza soil since the war began.',
    src: 'Reuters · Associated Press',
  },
];

export const BRIEF: Brief[] = [
  { n: 16, region: 'EAS', badge: 'CONFIRMED', city: 'Taipei', line: 'Nuclear referendum passes with 62% (7.43M YES votes)', src: 'Taiwan CEC' },
  { n: 17, region: 'MEA', badge: 'CONFIRMED', city: 'Lusail', line: 'Verstappen wins Qatar Grand Prix from pole', src: 'Formula 1' },
  { n: 18, region: 'NAM', badge: 'CONFIRMED', city: 'Cape Canaveral', line: 'Cygnus XL cargo lifts off 15:47 UTC for ISS; 11,000 lbs aboard', src: 'NASA' },
  { n: 19, region: 'EUR', badge: 'OFFICIAL', city: 'Vienna', line: 'Oil ministers meet Sunday to review 2027 output quotas', src: 'Reuters' },
  { n: 20, region: 'LAT', badge: 'VOTING', city: 'Quito', line: 'Ecuador holds local elections amid severe coastal flood alerts', src: 'Ecuador EC' },
  { n: 21, region: 'EUR', badge: 'REPORTED', city: 'Crete', line: 'Greek coast guard rescues 1,000+ migrants across weekend', src: 'AP' },
  { n: 22, region: 'EUR', badge: 'REPORTED', city: 'Geneva', line: 'Gukesh and Sindarov play Game 5 of world chess match (2-2)', src: 'FIDE' },
  { n: 23, region: 'EAS', badge: 'OFFICIAL', city: 'Gyeongju', line: 'South Korea hilltop wildfire contained in seven hours', src: 'Korea Forest Service' },
  { n: 24, region: 'OCE', badge: 'REPORTED', city: 'Wellington', line: 'PM Luxon holds coalition talks with centrist rivals', src: 'Radio NZ' },
  { n: 25, region: 'EEU', badge: 'VOTING', city: 'Gagauzia', line: 'Moldovan autonomous region votes in governor runoff', src: 'Reuters' },
  { n: 26, region: 'MEA', badge: 'REPORTED', city: 'Tehran', line: 'Rial slides near 3 million per dollar as food prices surge', src: 'Reuters' },
  { n: 27, region: 'NAM', badge: 'REPORTED', city: 'Los Angeles', line: 'Beach Boys’ Mike Love dies at 85 (died Sat, reported Sun)', src: 'Euronews' },
  { n: 28, region: 'EEU', badge: 'REPORTED', city: 'Tirana', line: 'Police use tear gas at anti-corruption march; 30 injured', src: 'Reuters' },
  { n: 29, region: 'MEA', badge: 'OFFICIAL', city: 'Riyadh', line: 'Saudi air defences stop Houthi ballistic missiles over capital', src: 'Saudi Press Agency' },
  { n: 30, region: 'SAS', badge: 'OFFICIAL', city: 'New Delhi', line: 'Delimitation panel proposes freezing seat formula to 2051', src: 'NDTV' },
  { n: 31, region: 'SAS', badge: 'REPORTED', city: 'Jharkhand', line: 'Highway bus crash kills 13 pilgrims; PM offers relief', src: 'Press Trust of India' },
  { n: 32, region: 'SEA', badge: 'OFFICIAL', city: 'Jakarta', line: 'Tidal floods swamp north coast for fifth consecutive day', src: 'BMKG Indonesia' },
  { n: 33, region: 'CAU', badge: 'REPORTED', city: 'Krasnodar', line: 'Ukrainian drones strike Russian oil refinery overnight', src: 'Reuters' },
  { n: 34, region: 'EUR', badge: 'REPORTED', city: 'Vienna', line: '2,500 march against gender violence in central rally', src: 'APA' },
  { n: 35, region: 'OCE', badge: 'REPORTED', city: 'Queensland', line: 'Four teenagers die in Lockyer Valley road crash', src: 'ABC News' },
  { n: 36, region: 'EEU', badge: 'REPORTED', city: 'Rubizhne', line: 'Kyiv says strikes hit Russia’s Rubizhne drone operations base', src: 'United24' },
  { n: 37, region: 'MEA', badge: 'REPORTED', city: 'Gaza', line: 'MSF reports two staff slain at marked Gaza clinic', src: 'MSF · Reuters' },
  { n: 38, region: 'SAS', badge: 'REPORTED', city: 'Dhaka', line: 'Deadly party clash near Padma Bridge leaves one killed', src: 'Daily Star' },
  { n: 39, region: 'EAS', badge: 'OFFICIAL', city: 'Okinawa', line: 'M5.0 quake shakes Okinawa; no tsunami warning', src: 'USGS' },
  { n: 40, region: 'AFR', badge: 'REPORTED', city: 'W. Kordofan', line: 'Two drone strikes kill 14 civilians at market and restaurant', src: 'AFP' },
  { n: 41, region: 'SAS', badge: 'REPORTED', city: 'Kohlu', line: 'Gunmen abduct and kill 11 coal miners in Balochistan', src: 'AFP' },
  { n: 42, region: 'MEA', badge: 'REPORTED', city: 'Jeddah', line: 'Pakistan sends troops to Saudi Arabia after Houthi attacks', src: 'Reuters' },
  { n: 43, region: 'EUR', badge: 'OFFICIAL', city: 'Geneva', line: 'Measles deaths at historic low; vaccines saved 60M since 2000', src: 'WHO' },
  { n: 44, region: 'EUR', badge: 'REPORTED', city: 'Narva', line: 'Estonia says last bus link to Russia closes Dec 1', src: 'Reuters' },
  { n: 45, region: 'EUR', badge: 'REPORTED', city: 'London', line: 'Welfare dept takes systems offline after cyberattack', src: 'Reuters' },
  { n: 46, region: 'EUR', badge: 'REPORTED', city: 'Paris', line: 'S&P cuts France’s credit outlook to negative', src: 'Reuters' },
  { n: 47, region: 'SSA', badge: 'REPORTED', city: 'Kinshasa', line: 'Ebola deaths pass 6,000; 12,254 cases in 8 provinces', src: 'Reuters · DRC Health Ministry' },
  { n: 48, region: 'CAS', badge: 'OFFICIAL', city: 'Astana', line: 'Kazakhstan snap local vote; turnout 58.55% at poll close', src: 'Central Election Commission · Qazinform' },
];

export const EXTRA_PINS: { n: number; lat: number; lon: number }[] = [
  { n: 21, lat: 35.2, lon: 25.1 },
  { n: 40, lat: 12.0, lon: 28.3 },
  { n: 47, lat: -4.3, lon: 15.3 },
  { n: 48, lat: 51.1, lon: 71.4 },
];

export const HEROES = PICTURED.filter(s => s.n <= 4);
export const GRID = PICTURED.filter(s => s.n >= 5);

export function pinList() {
  const pins: { n: number; lat: number; lon: number }[] = PICTURED.map(s => ({ n: s.n, lat: s.lat, lon: s.lon }));
  for (const e of EXTRA_PINS) pins.push({ n: e.n, lat: e.lat, lon: e.lon });
  return pins;
}

export function tally() {
  const all = [...PICTURED.map(p => ({ region: p.region, badge: p.badge })), ...BRIEF.map(b => ({ region: b.region, badge: b.badge }))];
  const badges: Record<string, number> = {};
  const regions: Record<string, number> = {};
  for (const s of all) {
    badges[s.badge] = (badges[s.badge] || 0) + 1;
    regions[s.region] = (regions[s.region] || 0) + 1;
  }
  return {
    stories: all.length,
    pictured: PICTURED.length,
    brief: BRIEF.length,
    badges,
    regions,
    regionCount: Object.keys(regions).length,
    pins: pinList().length,
  };
}
