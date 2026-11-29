// rev9 data layer — 39 stories, 10 regions, 14 pictured, 25 digest, 15 pins.
export type Badge = 'CONFIRMED' | 'OFFICIAL' | 'REPORTED' | 'CLAIM' | 'VOTING';
export type Kind = 'hero' | 'grid' | 'digest';
export type Chart = { rows: [string, number][]; note: string };
export type Story = {
  n: number; city: string; region: string; badge: Badge; kind: Kind;
  hl: string; body: string; why?: string; source: string;
  scene: string; art: string; chart?: Chart; short?: string;
};

export const REGIONS = ['EUROPE','E. EUROPE','MIDDLE EAST','S. ASIA','E. ASIA','SE ASIA','OCEANIA','N. AMERICA','LATAM','CAUCASUS'] as const;

export const RCOL: Record<string, string> = {
  'EUROPE': '#8c1d2b', 'E. EUROPE': '#0f5c8c', 'MIDDLE EAST': '#a35a05',
  'S. ASIA': '#7a3f8f', 'E. ASIA': '#0d6b58', 'SE ASIA': '#b03a2e',
  'OCEANIA': '#1f6f3d', 'N. AMERICA': '#1d3f8c', 'LATAM': '#a8442a', 'CAUCASUS': '#6b4a8f' };

export const STORIES: Story[] = [
  { n:1, city:'Madrid', region:'EUROPE', badge:'VOTING', kind:'hero', scene:'spain', art:'350 SEATS',
    hl:'Spain votes in snap poll; far right may decide',
    body:'38.7 million voters pick 350 Congress seats (176 for a majority) from 08:00 to 19:00 UTC. Polls put PP at 31.5%, PSOE 29% and Vox 18%.',
    why:'PP-Vox pact would put the far right in government for the first time since Franco.',
    source:'El Pais - Reuters - Spanish Interior Ministry',
    chart:{ rows:[['PP',31.5],['PSOE',29],['Vox',18],['Others',21.5]], note:'350-SEAT CONGRESS - 176 FOR A MAJORITY' } },
  { n:2, city:'Taipei', region:'E. ASIA', badge:'CONFIRMED', kind:'hero', scene:'taiwan', art:'22 LOCAL POSTS',
    hl:'Final count: KMT keeps Taipei, DPP doubles its map',
    body:'Final tallies give KMT 11 of 22 local posts, DPP 10 and 1 independent. Chiang Wan-an holds Taipei with 53.7%, while DPP flips Taichung.',
    why:'Taiwan stays blue, yet DPP doubles its counties in its strongest local night in a decade.',
    source:'Taiwan Central Election Commission - Taipei Times',
    chart:{ rows:[['KMT',11],['DPP',10],['IND',1]], note:'22 LOCAL POSTS' } },
  { n:3, city:'Hormuz', region:'MIDDLE EAST', badge:'CLAIM', kind:'hero', scene:'hormuz', art:'TANKERS MINED',
    hl:'Iran: two more tankers mined off Hormuz',
    body:"Iran's Revolutionary Guard says two tankers struck naval mines near Khasab. Both ships are unnamed; the claim is unverified and Washington calls it a fabrication.",
    why:'War already chokes Gulf oil transit; every unnamed hull remains a rumour until verified.',
    source:'Iranian Revolutionary Guard - Reuters - Associated Press',
    chart:{ rows:[['IRGC: 2 tankers hit',1],['US: Fabrication',1]], note:'UNVERIFIED CLAIM - KHASAB WATERS' } },
  { n:4, city:'Tbilisi', region:'CAUCASUS', badge:'REPORTED', kind:'hero', scene:'tbilisi', art:'EU PATH RALLY',
    hl:"Thousands rally for Georgia's EU path",
    body:"Thousands march in Tbilisi demanding a return to Georgia's EU path; the rally fills the avenue by parliament.",
    why:"The march puts Georgia's EU course back on the street.",
    source:'Agence France-Presse' },

  { n:5, city:'Moe Bye', region:'SE ASIA', badge:'REPORTED', kind:'grid', scene:'moebye', art:'21 KILLED',
    hl:'Strikes kill 21 at wedding; 60 dead in three days',
    body:'Airstrikes hit a wedding house in Moe Bye, killing 21; three days of raids claim 60 lives.',
    source:'Associated Press - BBC News' },
  { n:6, city:'Melbourne', region:'OCEANIA', badge:'CONFIRMED', kind:'grid', scene:'melbourne', art:'LANDSLIDE',
    hl:'Coalition sweeps Victoria; Labor out after 12 years',
    body:'Sunday counts seal a landslide ending 12 years of Labor rule; Jess Wilson, 36, is premier-elect.',
    source:'ABC - Victorian Electoral Commission' },
  { n:7, city:'Kyiv', region:'E. EUROPE', badge:'OFFICIAL', kind:'grid', scene:'kyiv', art:'162 DRONES',
    hl:'Ukraine counts 162 drones in the night barrage',
    body:'Air force says 141 of 162 Russian drones were downed in night barrage; strikes kill 10 civilians.',
    source:'Ukraine Air Force - Associated Press' },
  { n:8, city:'Jerusalem', region:'MIDDLE EAST', badge:'REPORTED', kind:'grid', scene:'jerusalem', art:'ROTATION',
    hl:'Netanyahu offers Eisenkot the first turn as PM',
    body:'Caretaker PM proposes a rotation giving Gadi Eisenkot the first turn as PM; talks open Sunday.',
    source:'Reuters - BBC News' },
  { n:9, city:'Los Angeles', region:'N. AMERICA', badge:'REPORTED', kind:'grid', scene:'la', art:'M5.0 QUAKE',
    hl:'M5.0 quake rattles LA, 40 aftershocks',
    body:'Offshore tremor at 02:06 UTC shakes Los Angeles with 40+ aftershocks; no major damage reported.',
    source:'US Geological Survey - CNN' },
  { n:10, city:'Kunar', region:'S. ASIA', badge:'CONFIRMED', kind:'grid', scene:'kunar', art:'10 DEAD',
    hl:'School blast toll stands at 10 dead, 110 hurt',
    body:'Officials confirm 10 killed and 110 hurt after an explosives blast tore through an Asadabad school.',
    source:'Associated Press - BBC News' },
  { n:11, city:'Piura', region:'LATAM', badge:'REPORTED', kind:'grid', scene:'piura', art:'143MM RAIN',
    hl:'Record rain floods Piura; El Nino toll hits 34',
    body:'Record 143 mm downpour swamps northern Peru, prompting 400 rescues as El Nino toll hits 34.',
    source:'Al Jazeera - Associated Press' },
  { n:12, city:'Bern', region:'EUROPE', badge:'VOTING', kind:'grid', scene:'bern', art:'4 BALLOTS',
    hl:'Swiss vote on pensions, fireworks and taxes',
    body:"Four national bills go to voters: VAT pension hike, fireworks curbs, couples' tax and arms rules.",
    source:'Swissinfo - Reuters' },
  { n:13, city:'Kamchatka', region:'E. ASIA', badge:'OFFICIAL', kind:'grid', scene:'kamchatka', art:'M6.7 DEEP',
    hl:'M6.7 quake strikes off Kamchatka',
    body:'Deep 188 km tremor strikes off Petropavlovsk at 13:15 UTC Sat (01:15 Sun local); no tsunami.',
    source:'US Geological Survey - EMSC' },
  { n:14, city:'Bologna', region:'EUROPE', badge:'CONFIRMED', kind:'grid', scene:'bologna', art:'FINAL TODAY',
    hl:"Spain face Italy in today's Davis Cup final",
    body:'Alcaraz guides Spain past Britain 2-0; hosts Italy chase a fourth straight title at 14:00 UTC.',
    source:'ATP Tour - Davis Cup' },

  { n:15, city:'Taipei', region:'E. ASIA', badge:'CONFIRMED', kind:'digest', scene:'', art:'',
    short:'Nuclear referendum passes 62% (7.43M YES votes)', source:'Taiwan Central Election Commission' },
  { n:16, city:'Lusail', region:'MIDDLE EAST', badge:'REPORTED', kind:'digest', scene:'', art:'',
    short:"George Russell starts on pole for tonight's Qatar Grand Prix", source:'Formula 1' },
  { n:17, city:'Cape Canaveral', region:'N. AMERICA', badge:'OFFICIAL', kind:'digest', scene:'', art:'',
    short:'NASA Cygnus XL cargo mission lifts off 15:47 UTC for ISS; 11,000 lbs aboard', source:'NASA' },
  { n:18, city:'Vienna', region:'EUROPE', badge:'OFFICIAL', kind:'digest', scene:'', art:'',
    short:'Oil ministers meet Sunday to review 2027 output quotas', source:'Reuters (OPEC+)' },
  { n:19, city:'Quito', region:'LATAM', badge:'VOTING', kind:'digest', scene:'', art:'',
    short:'Ecuador holds local elections amid severe coastal flood alerts', source:'Ecuador Electoral Council' },
  { n:20, city:'Crete', region:'EUROPE', badge:'REPORTED', kind:'digest', scene:'', art:'',
    short:'Greek coast guard rescues 1,000+ migrants across weekend', source:'Associated Press' },
  { n:21, city:'Geneva', region:'EUROPE', badge:'REPORTED', kind:'digest', scene:'', art:'',
    short:'Gukesh and Sindarov play Game 5 of world chess match (2-2)', source:'FIDE' },
  { n:22, city:'Gyeongju', region:'E. ASIA', badge:'OFFICIAL', kind:'digest', scene:'', art:'',
    short:'South Korea hilltop wildfire contained in seven hours', source:'Korea Forest Service' },
  { n:23, city:'Wellington', region:'OCEANIA', badge:'REPORTED', kind:'digest', scene:'', art:'',
    short:'PM Luxon holds coalition talks with centrist rivals', source:'Radio New Zealand' },
  { n:24, city:'Gagauzia', region:'E. EUROPE', badge:'VOTING', kind:'digest', scene:'', art:'',
    short:'Moldovan autonomous region votes in governor runoff', source:'Reuters' },
  { n:25, city:'Tehran', region:'MIDDLE EAST', badge:'REPORTED', kind:'digest', scene:'', art:'',
    short:'Rial slides near 3 million per dollar as food prices surge', source:'Reuters' },
  { n:26, city:'Los Angeles', region:'N. AMERICA', badge:'REPORTED', kind:'digest', scene:'', art:'',
    short:"Beach Boys' Mike Love dies at 85 (died Sat, reported Sun)", source:'Euronews' },
  { n:27, city:'Nizhyn', region:'E. EUROPE', badge:'REPORTED', kind:'digest', scene:'', art:'',
    short:'Rescue ends after Russian drone strike; seven dead, one saved', source:'Associated Press' },
  { n:28, city:'Tirana', region:'E. EUROPE', badge:'REPORTED', kind:'digest', scene:'', art:'',
    short:'Police use tear gas at anti-corruption march; 30 injured', source:'Reuters' },
  { n:29, city:'Riyadh', region:'MIDDLE EAST', badge:'OFFICIAL', kind:'digest', scene:'', art:'',
    short:'Saudi air defences stop Houthi ballistic missiles over capital', source:'Saudi Press Agency' },
  { n:30, city:'New Delhi', region:'S. ASIA', badge:'OFFICIAL', kind:'digest', scene:'', art:'',
    short:'Delimitation panel proposes freezing seat formula to 2051', source:'NDTV' },
  { n:31, city:'Jharkhand', region:'S. ASIA', badge:'REPORTED', kind:'digest', scene:'', art:'',
    short:'Highway bus crash kills 13 pilgrims; PM offers relief', source:'Press Trust of India' },
  { n:32, city:'Jakarta', region:'SE ASIA', badge:'OFFICIAL', kind:'digest', scene:'', art:'',
    short:'Tidal floods swamp north coast for fifth consecutive day', source:'BMKG Indonesia' },
  { n:33, city:'Krasnodar', region:'CAUCASUS', badge:'REPORTED', kind:'digest', scene:'', art:'',
    short:'Ukrainian drones strike Russian oil refinery overnight', source:'Reuters' },
  { n:34, city:'Vienna', region:'EUROPE', badge:'REPORTED', kind:'digest', scene:'', art:'',
    short:'2,500 march against gender violence in central rally', source:'APA' },
  { n:35, city:'Queensland', region:'OCEANIA', badge:'REPORTED', kind:'digest', scene:'', art:'',
    short:'Four teenagers die in Lockyer Valley road crash', source:'ABC News' },
  { n:36, city:'Rubizhne', region:'E. EUROPE', badge:'REPORTED', kind:'digest', scene:'', art:'',
    short:"Kyiv says strikes hit Russia's Rubizhne drone operations base", source:'United24' },
  { n:37, city:'Gaza', region:'MIDDLE EAST', badge:'REPORTED', kind:'digest', scene:'', art:'',
    short:'MSF reports two staff slain at marked Gaza clinic', source:'Medecins Sans Frontieres - Reuters' },
  { n:38, city:'Dhaka', region:'S. ASIA', badge:'REPORTED', kind:'digest', scene:'', art:'',
    short:'Deadly party clash near Padma Bridge leaves one killed', source:'Daily Star' },
  { n:39, city:'Okinawa', region:'E. ASIA', badge:'OFFICIAL', kind:'digest', scene:'', art:'',
    short:'M5.0 quake shakes Okinawa; no tsunami warning', source:'US Geological Survey' },
];

export const PINS: [number, string, number, number][] = [
  [1,'Madrid',40.4,-3.7],[2,'Taipei',25.0,121.6],[3,'Hormuz',26.5,56.3],[4,'Tbilisi',41.7,44.8],
  [5,'Moe Bye',19.8,97.1],[6,'Melbourne',-37.8,145.0],[7,'Kyiv',50.45,30.52],[8,'Jerusalem',31.77,35.21],
  [9,'Los Angeles',34.05,-118.24],[10,'Kunar',34.9,71.1],[11,'Piura',-5.19,-80.63],[12,'Bern',46.95,7.45],
  [13,'Kamchatka',53.0,158.6],[14,'Bologna',44.49,11.34],[15,'Crete',35.2,25.1],
];

export const heroes = () => STORIES.filter(s => s.kind === 'hero');
export const grid = () => STORIES.filter(s => s.kind === 'grid');
export const digest = () => STORIES.filter(s => s.kind === 'digest');
export const pictured = () => STORIES.filter(s => s.kind !== 'digest');
export const regionCounts = () => REGIONS.map(r => [r, STORIES.filter(s => s.region === r).length] as [string, number]);
export const badgeCounts = () => {
  const out: Record<string, number> = {};
  for (const s of STORIES) out[s.badge] = (out[s.badge] || 0) + 1;
  return out;
};
export const audit = () => {
  const b = badgeCounts();
  return `stories=${STORIES.length} regions=${REGIONS.length} pictured=${pictured().length} digest=${digest().length} pins=${PINS.length} ` +
    `CONFIRMED=${b.CONFIRMED || 0} OFFICIAL=${b.OFFICIAL || 0} REPORTED=${b.REPORTED || 0} CLAIM=${b.CLAIM || 0} VOTING=${b.VOTING || 0}`;
};
