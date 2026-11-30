export type Badge = 'CONFIRMED' | 'OFFICIAL' | 'REPORTED' | 'CLAIM' | 'VOTING';
export type Region = 'EUROPE' | 'E. EUROPE' | 'MIDDLE EAST' | 'S. ASIA' | 'E. ASIA' | 'SE ASIA' | 'OCEANIA' | 'N. AMERICA' | 'LATAM' | 'CAUCASUS';
export const REGIONS: Region[] = ['EUROPE', 'E. EUROPE', 'MIDDLE EAST', 'S. ASIA', 'E. ASIA', 'SE ASIA', 'OCEANIA', 'N. AMERICA', 'LATAM', 'CAUCASUS'];
export const BADGES: Badge[] = ['CONFIRMED', 'OFFICIAL', 'REPORTED', 'CLAIM', 'VOTING'];
export const RCOLOR: Record<Region, string> = {
  EUROPE: '#1b3d8f', 'E. EUROPE': '#7a2f8f', 'MIDDLE EAST': '#a5202b', 'S. ASIA': '#b06a00',
  'E. ASIA': '#0b6b5d', 'SE ASIA': '#1c7a3c', OCEANIA: '#8a5a00', 'N. AMERICA': '#234f7a', LATAM: '#0f6b8a', CAUCASUS: '#8f3a12'
};
export interface Pictured {
  n: number; kind: 'hero' | 'grid'; region: Region; badge: Badge; city: string;
  hl: [string, string]; body: string; why: string; src: string; art: string; label: string;
}
export interface Digest { n: number; region: Region; badge: Badge; city: string; text: string; src: string; }

export const HEROES: Pictured[] = [
  { n: 1, kind: 'hero', region: 'EUROPE', badge: 'VOTING', city: 'MADRID', art: 'spain', label: '350 SEATS',
    hl: ['Spain votes in a snap election;', 'far right may decide who governs'],
    body: '38.7 million voters pick 350 Congress seats (176 for a majority) from 08:00 to 19:00 UTC. Polls put PP at 31.5%, PSOE 29% and Vox 18%.',
    why: 'A PP-Vox pact would put the far right in government for the first time since Franco.',
    src: 'El Pais - Reuters - Spanish Interior Ministry' },
  { n: 2, kind: 'hero', region: 'E. ASIA', badge: 'CONFIRMED', city: 'TAIPEI', art: 'taiwan', label: '22 LOCAL POSTS',
    hl: ['KMT keeps Taipei; DPP', 'doubles its county map'],
    body: 'KMT takes 11 of 22 posts, DPP 10, 1 independent. Chiang Wan-an holds Taipei at 53.7%; DPP flips Taichung.',
    why: 'Taiwan stays blue, yet the DPP doubles its counties in its strongest local night in a decade.',
    src: 'Taiwan Central Election Commission - Taipei Times' },
  { n: 3, kind: 'hero', region: 'MIDDLE EAST', badge: 'CLAIM', city: 'HORMUZ', art: 'hormuz', label: 'TANKERS MINED',
    hl: ['Iran: two more tankers', 'mined off Hormuz'],
    body: "The Guard says two tankers hit mines near Khasab; both hulls unnamed, the US calls it a fabrication.",
    why: 'War already chokes Gulf oil transit; every unnamed hull remains a rumour until verified.',
    src: 'Iranian Revolutionary Guard - Reuters - Associated Press' },
  { n: 4, kind: 'hero', region: 'CAUCASUS', badge: 'REPORTED', city: 'TBILISI', art: 'tbilisi', label: 'EU PATH RALLY',
    hl: ['Thousands fill Tbilisi', "for Georgia's EU path"],
    body: 'Thousands march in Tbilisi demanding a return to Georgia\u2019s EU path; the rally fills the avenue below the parliament.',
    why: "The march puts Georgia's EU course back on the street.",
    src: 'Agence France-Presse' }
];

export const GRID: Pictured[] = [
  { n: 5, kind: 'grid', region: 'SE ASIA', badge: 'REPORTED', city: 'MOE BYE', art: 'moebye', label: '21 KILLED',
    hl: ['Airstrikes kill 21 at a', 'wedding; 60 die in 3 days'],
    body: 'Airstrikes hit a wedding house in Moe Bye, killing 21; three days of raids claim 60 lives.',
    why: 'Three days of raids, one wedding house.', src: 'Associated Press - BBC News' },
  { n: 6, kind: 'grid', region: 'OCEANIA', badge: 'CONFIRMED', city: 'MELBOURNE', art: 'melbourne', label: 'LANDSLIDE',
    hl: ['Coalition wins Victoria', 'Labor out after 12 years'],
    body: 'Counts seal a landslide ending 12 years of Labor rule; Jess Wilson, 36, is premier-elect.',
    why: 'A 36-year-old premier-elect takes Victoria.', src: 'ABC - Victorian Electoral Commission' },
  { n: 7, kind: 'grid', region: 'E. EUROPE', badge: 'OFFICIAL', city: 'KYIV', art: 'kyiv', label: '162 DRONES',
    hl: ['Ukraine downs 141 of', '162 drones in one night'],
    body: 'Air force: 141 of 162 drones downed in the night barrage; strikes kill 10 civilians.',
    why: 'Interception rates, not just hits, now shape the war.', src: 'Ukraine Air Force - Associated Press' },
  { n: 8, kind: 'grid', region: 'MIDDLE EAST', badge: 'REPORTED', city: 'JERUSALEM', art: 'jerusalem', label: 'ROTATION',
    hl: ['PM rotation offered;', 'Eisenkot gets first turn'],
    body: 'The caretaker PM proposes a rotation giving Eisenkot the first turn; talks open Sunday.',
    why: 'A rotation deal would reorder the Knesset.', src: 'Reuters - BBC News' },
  { n: 9, kind: 'grid', region: 'N. AMERICA', badge: 'REPORTED', city: 'LOS ANGELES', art: 'laquake', label: 'M5.0 QUAKE',
    hl: ['M5.0 quake rattles LA', 'with 40 aftershocks'],
    body: 'Offshore tremor at 02:06 UTC shakes LA with 40+ aftershocks; no major damage.',
    why: 'The coast shook before the city woke.', src: 'US Geological Survey - CNN' },
  { n: 10, kind: 'grid', region: 'S. ASIA', badge: 'CONFIRMED', city: 'KUNAR', art: 'kunar', label: '10 DEAD',
    hl: ['School blast kills 10,', '110 hurt in Asadabad'],
    body: 'Officials: 10 killed, 110 hurt as a blast tore through an Asadabad school.',
    why: 'A school, not a checkpoint, was hit.', src: 'Associated Press - BBC News' },
  { n: 11, kind: 'grid', region: 'LATAM', badge: 'REPORTED', city: 'PIURA', art: 'piura', label: '143MM RAIN',
    hl: ['Record rain floods Piura', 'as El Nino toll hits 34'],
    body: 'Record 143 mm swamps northern Peru, forcing 400 rescues; the El Nino toll hits 34.',
    why: 'One day of rain undid a season of defences.', src: 'Al Jazeera - Associated Press' },
  { n: 12, kind: 'grid', region: 'EUROPE', badge: 'VOTING', city: 'BERN', art: 'bern', label: '4 BALLOTS',
    hl: ['Swiss vote on pensions,', 'fireworks and taxes'],
    body: "Four national bills: a VAT pension hike, fireworks curbs, couples' tax and arms rules.",
    why: 'Four bills, one Sunday ballot.', src: 'Swissinfo - Reuters' },
  { n: 13, kind: 'grid', region: 'E. ASIA', badge: 'OFFICIAL', city: 'KAMCHATKA', art: 'kamchatka', label: 'M6.7 DEEP',
    hl: ['M6.7 quake strikes off', 'Kamchatka at 188 km'],
    body: 'Deep 188 km tremor strikes off Petropavlovsk at 13:15 UTC Sat (01:15 Sun local); no tsunami.',
    why: 'Deep and offshore, the wave never came.', src: 'US Geological Survey - EMSC' },
  { n: 14, kind: 'grid', region: 'EUROPE', badge: 'CONFIRMED', city: 'BOLOGNA', art: 'bologna', label: 'FINAL TODAY',
    hl: ['Spain face Italy today', 'in the Davis Cup final'],
    body: 'Alcaraz sends Spain past Britain 2-0; Italy chase a fourth straight title at 14:00 UTC.',
    why: 'A fourth straight title is on the line.', src: 'ATP Tour - Davis Cup' }
];

export const DIGEST: Digest[] = [
  { n: 15, region: 'E. ASIA', badge: 'CONFIRMED', city: 'Taipei', text: 'Nuclear referendum passes 62% (7.43M YES votes)', src: 'Taiwan Central Election Commission' },
  { n: 16, region: 'MIDDLE EAST', badge: 'REPORTED', city: 'Lusail', text: "George Russell starts on pole for tonight's Qatar Grand Prix", src: 'Formula 1' },
  { n: 17, region: 'N. AMERICA', badge: 'OFFICIAL', city: 'Cape Canaveral', text: 'NASA Cygnus XL cargo mission lifts off 15:47 UTC for ISS; 11,000 lbs aboard', src: 'NASA' },
  { n: 18, region: 'EUROPE', badge: 'OFFICIAL', city: 'Vienna', text: 'Oil ministers meet Sunday to review 2027 output quotas', src: 'Reuters (OPEC+)' },
  { n: 19, region: 'LATAM', badge: 'VOTING', city: 'Quito', text: 'Ecuador holds local elections amid severe coastal flood alerts', src: 'Ecuador Electoral Council' },
  { n: 20, region: 'EUROPE', badge: 'REPORTED', city: 'Crete', text: 'Greek coast guard rescues 1,000+ migrants across weekend', src: 'Associated Press' },
  { n: 21, region: 'EUROPE', badge: 'REPORTED', city: 'Geneva', text: 'Gukesh and Sindarov play Game 5 of world chess match (2-2)', src: 'FIDE' },
  { n: 22, region: 'E. ASIA', badge: 'OFFICIAL', city: 'Gyeongju', text: 'South Korea hilltop wildfire contained in seven hours', src: 'Korea Forest Service' },
  { n: 23, region: 'OCEANIA', badge: 'REPORTED', city: 'Wellington', text: 'PM Luxon holds coalition talks with centrist rivals', src: 'Radio New Zealand' },
  { n: 24, region: 'E. EUROPE', badge: 'VOTING', city: 'Gagauzia', text: 'Moldovan autonomous region votes in governor runoff', src: 'Reuters' },
  { n: 25, region: 'MIDDLE EAST', badge: 'REPORTED', city: 'Tehran', text: 'Rial slides near 3 million per dollar as food prices surge', src: 'Reuters' },
  { n: 26, region: 'N. AMERICA', badge: 'REPORTED', city: 'Los Angeles', text: "Beach Boys' Mike Love dies at 85 (died Sat, reported Sun)", src: 'Euronews' },
  { n: 27, region: 'E. EUROPE', badge: 'REPORTED', city: 'Nizhyn', text: 'Rescue ends after Russian drone strike; seven dead, one saved', src: 'Associated Press' },
  { n: 28, region: 'E. EUROPE', badge: 'REPORTED', city: 'Tirana', text: 'Police use tear gas at anti-corruption march; 30 injured', src: 'Reuters' },
  { n: 29, region: 'MIDDLE EAST', badge: 'OFFICIAL', city: 'Riyadh', text: 'Saudi air defences stop Houthi ballistic missiles over capital', src: 'Saudi Press Agency' },
  { n: 30, region: 'S. ASIA', badge: 'OFFICIAL', city: 'New Delhi', text: 'Delimitation panel proposes freezing seat formula to 2051', src: 'NDTV' },
  { n: 31, region: 'S. ASIA', badge: 'REPORTED', city: 'Jharkhand', text: 'Highway bus crash kills 13 pilgrims; PM offers relief', src: 'Press Trust of India' },
  { n: 32, region: 'SE ASIA', badge: 'OFFICIAL', city: 'Jakarta', text: 'Tidal floods swamp north coast for fifth consecutive day', src: 'BMKG Indonesia' },
  { n: 33, region: 'CAUCASUS', badge: 'REPORTED', city: 'Krasnodar', text: 'Ukrainian drones strike Russian oil refinery overnight', src: 'Reuters' },
  { n: 34, region: 'EUROPE', badge: 'REPORTED', city: 'Vienna', text: '2,500 march against gender violence in central rally', src: 'APA' },
  { n: 35, region: 'OCEANIA', badge: 'REPORTED', city: 'Queensland', text: 'Four teenagers die in Lockyer Valley road crash', src: 'ABC News' },
  { n: 36, region: 'E. EUROPE', badge: 'REPORTED', city: 'Rubizhne', text: "Kyiv says strikes hit Russia's Rubizhne drone operations base", src: 'United24' },
  { n: 37, region: 'MIDDLE EAST', badge: 'REPORTED', city: 'Gaza', text: 'MSF reports two staff slain at marked Gaza clinic', src: 'Medecins Sans Frontieres - Reuters' },
  { n: 38, region: 'S. ASIA', badge: 'REPORTED', city: 'Dhaka', text: 'Deadly party clash near Padma Bridge leaves one killed', src: 'Daily Star' },
  { n: 39, region: 'E. ASIA', badge: 'OFFICIAL', city: 'Okinawa', text: 'M5.0 quake shakes Okinawa; no tsunami warning', src: 'US Geological Survey' }
];

export const PICTURED = [...HEROES, ...GRID];
export function regionCounts() {
  const m: Record<string, number> = {};
  for (const r of REGIONS) m[r] = 0;
  for (const s of [...PICTURED, ...DIGEST]) m[s.region]++;
  return m;
}
export function badgeCounts() {
  const m: Record<string, number> = {};
  for (const b of BADGES) m[b] = 0;
  for (const s of [...PICTURED, ...DIGEST]) m[s.badge]++;
  return m;
}
export const TOTAL = PICTURED.length + DIGEST.length;
