// All page data. Program-computed region and badge totals.
export type Badge = 'CONFIRMED' | 'OFFICIAL' | 'REPORTED' | 'CLAIM' | 'VOTING';
export type Region = 'EUROPE' | 'E. EUROPE' | 'MIDDLE EAST' | 'S. ASIA' | 'E. ASIA' | 'SE ASIA' | 'OCEANIA' | 'N. AMERICA' | 'LATAM' | 'CAUCASUS';

export const REGION_COLOR: Record<Region, string> = {
  EUROPE: '#a3182b', 'E. EUROPE': '#1f4e8c', 'MIDDLE EAST': '#a85a06', 'S. ASIA': '#6b3fa0',
  'E. ASIA': '#0b6b6b', 'SE ASIA': '#0f7a3d', OCEANIA: '#9c6b00', 'N. AMERICA': '#7a1f5c',
  LATAM: '#1b6e9c', CAUCASUS: '#4a5d23'
};

export const BADGE_COLOR: Record<Badge, string> = {
  CONFIRMED: '#0f5c3a', OFFICIAL: '#1f4e8c', REPORTED: '#5a5348', CLAIM: '#a3182b', VOTING: '#8a5a00'
};

export interface Hero { n: number; city: string; region: Region; badge: Badge; headline: string; body: string; why: string; source: string; scene: string; label: string; chart?: 'spain' | 'taiwan'; }
export interface Grid { n: number; city: string; region: Region; badge: Badge; headline: string; body: string; source: string; scene: string; label: string; }
export interface Digest { n: number; city: string; region: Region; badge: Badge; text: string; source: string; }

export const HEROES: Hero[] = [
  { n: 1, city: 'Madrid', region: 'EUROPE', badge: 'VOTING', scene: 'spain', label: '350 SEATS', chart: 'spain',
    headline: 'Spain votes in snap poll; the far right may decide',
    body: '38.7 million voters pick 350 Congress seats (176 for a majority) from 08:00 to 19:00 UTC. Polls put PP at 31.5%, PSOE 29% and Vox 18%.',
    why: 'PP-Vox pact would put the far right in government for the first time since Franco.',
    source: 'El Pais - Reuters - Spanish Interior Ministry' },
  { n: 2, city: 'Taipei', region: 'E. ASIA', badge: 'CONFIRMED', scene: 'taiwan', label: '22 LOCAL POSTS', chart: 'taiwan',
    headline: 'KMT keeps Taipei; DPP doubles its county map',
    body: 'Final tallies give KMT 11 of 22 local posts, DPP 10 and 1 independent. Chiang Wan-an holds Taipei with 53.7%, while DPP flips Taichung.',
    why: 'Taiwan stays blue, yet DPP doubles its counties in its strongest local night in a decade.',
    source: 'Taiwan Central Election Commission - Taipei Times' },
  { n: 3, city: 'Hormuz', region: 'MIDDLE EAST', badge: 'CLAIM', scene: 'hormuz', label: 'TANKERS MINED',
    headline: 'Iran: two more tankers mined in Hormuz waters',
    body: "Iran's Guards say two tankers struck mines near Khasab; both are unnamed and Washington calls it a fabrication.",
    why: 'War already chokes Gulf oil transit; every unnamed hull remains a rumour until verified.',
    source: 'Iranian Revolutionary Guard - Reuters - Associated Press' },
  { n: 4, city: 'Tbilisi', region: 'CAUCASUS', badge: 'REPORTED', scene: 'tbilisi', label: 'EU PATH RALLY',
    headline: "As thousands march, Georgia seeks EU path",
    body: "Thousands march in Tbilisi demanding a return to Georgia's EU path; the rally fills the avenue by parliament.",
    why: "The march puts Georgia's EU course back on the street.",
    source: 'Agence France-Presse' }
];

export const GRID: Grid[] = [
  { n: 5, city: 'Moe Bye', region: 'SE ASIA', badge: 'REPORTED', scene: 'moebye', label: '21 KILLED',
    headline: 'Wedding strike kills 21; 60 dead in three days', body: 'Airstrikes hit a wedding house in Moe Bye, killing 21; three days of raids claim 60 lives.', source: 'Associated Press - BBC News' },
  { n: 6, city: 'Melbourne', region: 'OCEANIA', badge: 'CONFIRMED', scene: 'melbourne', label: 'LANDSLIDE',
    headline: 'Coalition ousts Labor in Victoria after 12 years', body: 'Sunday counts seal a landslide ending 12 years of Labor rule; Jess Wilson, 36, is premier-elect.', source: 'ABC - Victorian Electoral Commission' },
  { n: 7, city: 'Kyiv', region: 'E. EUROPE', badge: 'OFFICIAL', scene: 'kyiv', label: '162 DRONES',
    headline: '162 drones counted in Ukraine night barrage', body: 'Air force says 141 of 162 Russian drones were downed in night barrage; strikes kill 10 civilians.', source: 'Ukraine Air Force - Associated Press' },
  { n: 8, city: 'Jerusalem', region: 'MIDDLE EAST', badge: 'REPORTED', scene: 'jerusalem', label: 'ROTATION',
    headline: 'Netanyahu: Eisenkot offered first PM turn', body: 'Caretaker PM proposes a rotation giving Gadi Eisenkot the first turn as PM; talks open Sunday.', source: 'Reuters - BBC News' },
  { n: 9, city: 'Los Angeles', region: 'N. AMERICA', badge: 'REPORTED', scene: 'laquake', label: 'M5.0 QUAKE',
    headline: 'M5.0 quake shakes Los Angeles; 40 aftershocks', body: 'Offshore tremor at 02:06 UTC shakes Los Angeles with 40+ aftershocks; no major damage reported.', source: 'US Geological Survey - CNN' },
  { n: 10, city: 'Kunar', region: 'S. ASIA', badge: 'CONFIRMED', scene: 'kunar', label: '10 DEAD',
    headline: 'School blast toll climbs to 10 dead and 110 hurt', body: 'Officials confirm 10 killed and 110 hurt after an explosives blast tore through an Asadabad school.', source: 'Associated Press - BBC News' },
  { n: 11, city: 'Piura', region: 'LATAM', badge: 'REPORTED', scene: 'piura', label: '143MM RAIN',
    headline: 'Record Piura rain; El Nino death toll hits 34', body: 'Record 143 mm downpour swamps northern Peru, prompting 400 rescues as El Nino toll hits 34.', source: 'Al Jazeera - Associated Press' },
  { n: 12, city: 'Bern', region: 'EUROPE', badge: 'VOTING', scene: 'bern', label: '4 BALLOTS',
    headline: 'Swiss vote: pensions, fireworks and the tax', body: "Four national bills go to voters: VAT pension hike, fireworks curbs, couples' tax and arms rules.", source: 'Swissinfo - Reuters' },
  { n: 13, city: 'Kamchatka', region: 'E. ASIA', badge: 'OFFICIAL', scene: 'kamchatka', label: 'M6.7 DEEP',
    headline: 'Deep M6.7 earthquake strikes off Kamchatka', body: 'Deep 188 km tremor strikes off Petropavlovsk at 13:15 UTC Sat (01:15 Sun local); no tsunami.', source: 'US Geological Survey - EMSC' },
  { n: 14, city: 'Bologna', region: 'EUROPE', badge: 'CONFIRMED', scene: 'tennis', label: 'FINAL TODAY',
    headline: "Davis Cup final: Spain and Italy meet today", body: 'Alcaraz guides Spain past Britain 2-0; hosts Italy chase a fourth straight title at 14:00 UTC.', source: 'ATP Tour - Davis Cup' }
];

export const DIGEST: Digest[] = [
  { n: 15, city: 'Taipei', region: 'E. ASIA', badge: 'OFFICIAL', text: 'Nuclear referendum passes 62% (7.43M YES votes)', source: 'Taiwan Central Election Commission' },
  { n: 16, city: 'Lusail', region: 'MIDDLE EAST', badge: 'OFFICIAL', text: "George Russell starts on pole for tonight's Qatar Grand Prix", source: 'Formula 1' },
  { n: 17, city: 'Cape Canaveral', region: 'N. AMERICA', badge: 'OFFICIAL', text: 'NASA Cygnus XL cargo mission lifts off 15:47 UTC for ISS; 11,000 lbs aboard', source: 'NASA' },
  { n: 18, city: 'Vienna', region: 'EUROPE', badge: 'REPORTED', text: 'Oil ministers meet Sunday to review 2027 output quotas', source: 'Reuters (OPEC+)' },
  { n: 19, city: 'Quito', region: 'LATAM', badge: 'VOTING', text: 'Ecuador holds local elections amid severe coastal flood alerts', source: 'Ecuador Electoral Council' },
  { n: 20, city: 'Crete', region: 'EUROPE', badge: 'REPORTED', text: 'Greek coast guard rescues 1,000+ migrants across weekend', source: 'Associated Press' },
  { n: 21, city: 'Geneva', region: 'EUROPE', badge: 'OFFICIAL', text: 'Gukesh and Sindarov play Game 5 of world chess match (2-2)', source: 'FIDE' },
  { n: 22, city: 'Gyeongju', region: 'E. ASIA', badge: 'REPORTED', text: 'South Korea hilltop wildfire contained in seven hours', source: 'Korea Forest Service' },
  { n: 23, city: 'Wellington', region: 'OCEANIA', badge: 'REPORTED', text: 'PM Luxon holds coalition talks with centrist rivals', source: 'Radio New Zealand' },
  { n: 24, city: 'Gagauzia', region: 'E. EUROPE', badge: 'VOTING', text: 'Moldovan autonomous region votes in governor runoff', source: 'Reuters' },
  { n: 25, city: 'Tehran', region: 'MIDDLE EAST', badge: 'REPORTED', text: 'Rial slides near 3 million per dollar as food prices surge', source: 'Reuters' },
  { n: 26, city: 'Los Angeles', region: 'N. AMERICA', badge: 'CONFIRMED', text: "Beach Boys' Mike Love dies at 85 (died Sat, reported Sun)", source: 'Euronews' },
  { n: 27, city: 'Nizhyn', region: 'E. EUROPE', badge: 'REPORTED', text: 'Rescue ends after Russian drone strike; seven dead, one saved', source: 'Associated Press' },
  { n: 28, city: 'Tirana', region: 'E. EUROPE', badge: 'REPORTED', text: 'Police use tear gas at anti-corruption march; 30 injured', source: 'Reuters' },
  { n: 29, city: 'Riyadh', region: 'MIDDLE EAST', badge: 'OFFICIAL', text: 'Saudi air defences stop Houthi ballistic missiles over capital', source: 'Saudi Press Agency' },
  { n: 30, city: 'New Delhi', region: 'S. ASIA', badge: 'REPORTED', text: 'Delimitation panel proposes freezing seat formula to 2051', source: 'NDTV' },
  { n: 31, city: 'Jharkhand', region: 'S. ASIA', badge: 'REPORTED', text: 'Highway bus crash kills 13 pilgrims; PM offers relief', source: 'Press Trust of India' },
  { n: 32, city: 'Jakarta', region: 'SE ASIA', badge: 'OFFICIAL', text: 'Tidal floods swamp north coast for fifth consecutive day', source: 'BMKG Indonesia' },
  { n: 33, city: 'Krasnodar', region: 'CAUCASUS', badge: 'REPORTED', text: 'Ukrainian drones strike Russian oil refinery overnight', source: 'Reuters' },
  { n: 34, city: 'Vienna', region: 'EUROPE', badge: 'REPORTED', text: '2,500 march against gender violence in central rally', source: 'APA' },
  { n: 35, city: 'Queensland', region: 'OCEANIA', badge: 'REPORTED', text: 'Four teenagers die in Lockyer Valley road crash', source: 'ABC News' },
  { n: 36, city: 'Rubizhne', region: 'E. EUROPE', badge: 'REPORTED', text: "Kyiv says strikes hit Russia's Rubizhne drone operations base", source: 'United24' },
  { n: 37, city: 'Gaza', region: 'MIDDLE EAST', badge: 'REPORTED', text: 'MSF reports two staff slain at marked Gaza clinic', source: 'Medecins Sans Frontieres - Reuters' },
  { n: 38, city: 'Dhaka', region: 'S. ASIA', badge: 'REPORTED', text: 'Deadly party clash near Padma Bridge leaves one killed', source: 'Daily Star' },
  { n: 39, city: 'Okinawa', region: 'E. ASIA', badge: 'OFFICIAL', text: 'M5.0 quake shakes Okinawa; no tsunami warning', source: 'US Geological Survey' },
  { n: 40, city: 'Valencia', region: 'EUROPE', badge: 'CONFIRMED', text: 'Fernández wins Valencia GP; Márquez second in final MotoGP race', source: 'Reuters - MotoGP.com' }
];

export const PINS: { n: number; name: string; lat: number; lon: number; dx: number; dy: number }[] = [
  { n: 1, name: 'Madrid', lat: 40.4, lon: -3.7, dx: -26, dy: 14 },
  { n: 2, name: 'Taipei', lat: 25.0, lon: 121.6, dx: 14, dy: 4 },
  { n: 3, name: 'Hormuz', lat: 26.5, lon: 56.3, dx: 12, dy: 14 },
  { n: 4, name: 'Tbilisi', lat: 41.7, lon: 44.8, dx: 14, dy: -10 },
  { n: 5, name: 'Moe Bye', lat: 19.8, lon: 97.1, dx: 12, dy: 16 },
  { n: 6, name: 'Melbourne', lat: -37.8, lon: 145.0, dx: 12, dy: 12 },
  { n: 7, name: 'Kyiv', lat: 50.45, lon: 30.52, dx: -4, dy: -16 },
  { n: 8, name: 'Jerusalem', lat: 31.77, lon: 35.21, dx: -24, dy: 16 },
  { n: 9, name: 'Los Angeles', lat: 34.05, lon: -118.24, dx: -6, dy: 18 },
  { n: 10, name: 'Kunar', lat: 34.9, lon: 71.1, dx: 12, dy: -12 },
  { n: 11, name: 'Piura', lat: -5.19, lon: -80.63, dx: -26, dy: 4 },
  { n: 12, name: 'Bern', lat: 46.95, lon: 7.45, dx: -30, dy: -12 },
  { n: 13, name: 'Kamchatka', lat: 53.0, lon: 158.6, dx: 13, dy: -6 },
  { n: 14, name: 'Bologna', lat: 44.49, lon: 11.34, dx: 10, dy: 20 },
  { n: 15, name: 'Crete', lat: 35.2, lon: 25.1, dx: 12, dy: 20 }
];

export function counts() {
  const all = [...HEROES, ...GRID, ...DIGEST];
  const regions: Record<string, number> = {};
  const badges: Record<string, number> = {};
  for (const s of all) regions[s.region] = (regions[s.region] || 0) + 1;
  for (const s of all) badges[s.badge] = (badges[s.badge] || 0) + 1;
  return { total: all.length, regions, badges, pictured: HEROES.length + GRID.length, digest: DIGEST.length, pins: PINS.length, scenes: HEROES.length + GRID.length };
}

export const UTC_STRIP = ['02:06 LA M5.0', '03:00 Taiwan count', '08:00 Spain polls open', '14:00 Davis Cup', '15:47 Cygnus', '19:00 Spain polls close'];
