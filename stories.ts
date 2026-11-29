export type Badge='CONFIRMED'|'OFFICIAL'|'REPORTED'|'CLAIM'|'VOTING';
export type Story={id:number;city:string;region:string;field:string;badge:Badge;headline:string;body:string;source:string;why?:string;scene:string;label?:string};

export const heroes:Story[]=[
{id:1,city:'Madrid',region:'EUROPE',field:'VOTING',badge:'VOTING',headline:'Spain votes in a snap election; far right may decide',body:'38.7M voters pick 350 seats from 08:00–19:00 UTC; PP 31.5, PSOE 29, Vox 18.',source:'El Pais - Reuters - Spanish Interior Ministry',why:'A PP-Vox pact would put the far right in power, a first since Franco.',scene:'spain',label:'350 SEATS'},
{id:2,city:'Taipei',region:'E. ASIA',field:'CONFIRMED',badge:'CONFIRMED',headline:'Final count: KMT keeps Taipei, DPP doubles its map',body:'Final tally: KMT 11, DPP 10, 1 ind. Chiang holds Taipei (53.7%); DPP flips Taichung.',source:'Taiwan Central Election Commission - Taipei Times',why:'Taiwan stays blue, yet the DPP doubles its counties.',scene:'taiwan',label:'22 LOCAL POSTS'},
{id:3,city:'Hormuz',region:'MIDDLE EAST',field:'CLAIM',badge:'CLAIM',headline:'Iran says two more tankers struck mines off Hormuz',body:'IRGC says two unnamed tankers hit mines near Khasab; US calls it a fabrication.',source:'Iranian Revolutionary Guard - Reuters - Associated Press',why:'Gulf oil transit is already choked; an unnamed hull stays a rumour.',scene:'hormuz',label:'TANKERS MINED'}
];

export const grid:Story[]=[
{id:4,city:'Moe Bye',region:'SE ASIA',field:'WAR',badge:'REPORTED',headline:'Strikes kill 21 at wedding; 60 dead',body:'21 killed at a wedding in Moe Bye; 60 dead in three days of raids.',source:'Associated Press - BBC News',scene:'moebye',label:'21 KILLED'},
{id:5,city:'Melbourne',region:'OCEANIA',field:'ELECTION',badge:'CONFIRMED',headline:'Coalition sweeps Victoria; Labor out',body:'Landslide ends 12 years of Labor; Jess Wilson, 36, premier-elect.',source:'ABC - Victorian Electoral Commission',scene:'melbourne',label:'LANDSLIDE'},
{id:6,city:'Kyiv',region:'E. EUROPE',field:'WAR',badge:'OFFICIAL',headline:'Ukraine counts 162 drones overnight',body:'Air force says 141 of 162 drones downed; strikes kill 10 civilians.',source:'Ukraine Air Force - Associated Press',scene:'kyiv',label:'162 DRONES'},
{id:7,city:'Jerusalem',region:'MIDDLE EAST',field:'POLITICS',badge:'REPORTED',headline:'Netanyahu offers Eisenkot PM turn',body:'Caretaker PM offers Gadi Eisenkot the first turn; talks open Sunday.',source:'Reuters - BBC News',scene:'jerusalem',label:'ROTATION'},
{id:8,city:'Los Angeles',region:'N. AMERICA',field:'QUAKE',badge:'REPORTED',headline:'M5.0 quake rattles LA, 40 aftershocks',body:'Offshore tremor at 02:06 UTC shakes LA; no damage reported.',source:'US Geological Survey - CNN',scene:'la',label:'M5.0 QUAKE'},
{id:9,city:'Kunar',region:'S. ASIA',field:'DISASTER',badge:'CONFIRMED',headline:'School blast toll: 10 dead, 110 hurt',body:'Officials confirm 10 killed, 110 hurt at an Asadabad school.',source:'Associated Press - BBC News',scene:'kunar',label:'10 DEAD'},
{id:10,city:'Piura',region:'LATAM',field:'CLIMATE',badge:'REPORTED',headline:'Record rain floods Piura; toll hits 34',body:'Record 143 mm downpour; 400 rescues as El Nino toll hits 34.',source:'Al Jazeera - Associated Press',scene:'piura',label:'143MM RAIN'},
{id:11,city:'Bern',region:'EUROPE',field:'REFERENDUM',badge:'VOTING',headline:'Swiss vote on pensions, taxes, arms',body:'Four national bills: VAT pension hike, fireworks, taxes, arms.',source:'Swissinfo - Reuters',scene:'bern',label:'4 BALLOTS'},
{id:12,city:'Kamchatka',region:'E. ASIA',field:'EARTHQUAKE',badge:'OFFICIAL',headline:'M6.7 quake strikes off Kamchatka',body:'Deep 188 km tremor off Petropavlovsk at 13:15 UTC Sat; no tsunami.',source:'US Geological Survey - EMSC',scene:'kamchatka',label:'M6.7 DEEP'},
{id:13,city:'Bologna',region:'EUROPE',field:'TENNIS',badge:'CONFIRMED',headline:'Spain face Italy in Davis Cup final',body:'Alcaraz sends Spain past Britain 2-0; Italy chase fourth title.',source:'ATP Tour - Davis Cup',scene:'bologna',label:'FINAL TODAY'}
];

export type Digest={n:number;city:string;region:string;badge:Badge;text:string;source:string};
export const digest:Digest[]=[
{n:14,city:'Taipei',region:'E. ASIA',badge:'CONFIRMED',text:'Nuclear referendum passes 62% with 7,434,677 YES votes',source:'Taiwan Central Election Commission'},
{n:15,city:'Lusail',region:'MIDDLE EAST',badge:'REPORTED',text:"George Russell starts on pole for tonight's Qatar Grand Prix",source:'Formula 1'},
{n:16,city:'Cape Canaveral',region:'N. AMERICA',badge:'OFFICIAL',text:'NASA Cygnus XL cargo mission lifts off 15:47 UTC for ISS; 11,000 lbs aboard',source:'NASA'},
{n:17,city:'Tbilisi',region:'CAUCASUS',badge:'REPORTED',text:"Thousands rally demanding return to Georgia's EU path",source:'Agence France-Presse'},
{n:18,city:'Vienna',region:'EUROPE',badge:'OFFICIAL',text:'Oil ministers meet Sunday to review 2027 output quotas',source:'Reuters (OPEC+)'},
{n:19,city:'Quito',region:'LATAM',badge:'VOTING',text:'Ecuador holds local elections amid severe coastal flood alerts',source:'Ecuador Electoral Council'},
{n:20,city:'Crete',region:'EUROPE',badge:'REPORTED',text:'Greek coast guard rescues 1,000+ migrants across weekend',source:'Associated Press'},
{n:21,city:'Geneva',region:'EUROPE',badge:'REPORTED',text:'Gukesh and Sindarov play Game 5 of world chess match (2-2)',source:'FIDE'},
{n:22,city:'Gyeongju',region:'E. ASIA',badge:'OFFICIAL',text:'South Korea hilltop wildfire contained in seven hours',source:'Korea Forest Service'},
{n:23,city:'Wellington',region:'OCEANIA',badge:'REPORTED',text:'PM Luxon holds coalition talks with centrist rivals',source:'Radio New Zealand'},
{n:24,city:'Gagauzia',region:'E. EUROPE',badge:'VOTING',text:'Moldovan autonomous region votes in governor runoff',source:'Reuters'},
{n:25,city:'Tehran',region:'MIDDLE EAST',badge:'REPORTED',text:'Rial slides near 3 million per dollar as food prices surge',source:'Reuters'},
{n:26,city:'Los Angeles',region:'N. AMERICA',badge:'REPORTED',text:"Beach Boys' Mike Love dies at 85 (died Sat, reported Sun)",source:'Euronews'},
{n:27,city:'Nizhyn',region:'E. EUROPE',badge:'REPORTED',text:'Rescue ends after Russian drone strike; seven dead, one saved',source:'Associated Press'},
{n:28,city:'Tirana',region:'E. EUROPE',badge:'REPORTED',text:'Police use tear gas at anti-corruption march; 30 injured',source:'Reuters'},
{n:29,city:'Riyadh',region:'MIDDLE EAST',badge:'OFFICIAL',text:'Saudi air defences stop Houthi ballistic missiles over capital',source:'Saudi Press Agency'},
{n:30,city:'New Delhi',region:'S. ASIA',badge:'OFFICIAL',text:'Delimitation panel proposes freezing seat formula to 2051',source:'NDTV'},
{n:31,city:'Jharkhand',region:'S. ASIA',badge:'REPORTED',text:'Highway bus crash kills 13 pilgrims; PM offers relief',source:'Press Trust of India'},
{n:32,city:'Jakarta',region:'SE ASIA',badge:'OFFICIAL',text:'Tidal floods swamp north coast for fifth consecutive day',source:'BMKG Indonesia'},
{n:33,city:'Krasnodar',region:'CAUCASUS',badge:'REPORTED',text:'Ukrainian drones strike Russian oil refinery overnight',source:'Reuters'},
{n:34,city:'Vienna',region:'EUROPE',badge:'REPORTED',text:'2,500 march against gender violence in central rally',source:'APA'},
{n:35,city:'Queensland',region:'OCEANIA',badge:'REPORTED',text:'Four teenagers die in Lockyer Valley road crash',source:'ABC News'},
{n:36,city:'Rubizhne',region:'E. EUROPE',badge:'REPORTED',text:"Kyiv says strikes hit Russia's Rubizhne drone operations base",source:'United24'},
{n:37,city:'Gaza',region:'MIDDLE EAST',badge:'REPORTED',text:'MSF reports two staff slain at marked Gaza clinic; Israel alleges militant links without proof',source:'Medecins Sans Frontieres - Reuters'},
{n:38,city:'Dhaka',region:'S. ASIA',badge:'REPORTED',text:'Deadly party clash near Padma Bridge leaves one killed',source:'Daily Star'},
{n:39,city:'Okinawa',region:'E. ASIA',badge:'OFFICIAL',text:'M5.0 quake shakes Okinawa; no tsunami warning',source:'US Geological Survey'}
];

export const allStories=[...heroes,...grid,...digest.map(d=>({id:d.n,city:d.city,region:d.region,badge:d.badge}))];
export const regionOrder=['EUROPE','E. EUROPE','MIDDLE EAST','S. ASIA','E. ASIA','SE ASIA','OCEANIA','N. AMERICA','LATAM','CAUCASUS'];
export const regionColors:Record<string,string>={'EUROPE':'#7a1f1f','E. EUROPE':'#1f3f8a','MIDDLE EAST':'#8a4b00','S. ASIA':'#6b1f6b','E. ASIA':'#0f6b5a','SE ASIA':'#8a2b00','OCEANIA':'#1f5f8a','N. AMERICA':'#3a3a8a','LATAM':'#7a5a00','CAUCASUS':'#5a1f4a'};
export const regionCounts=()=>regionOrder.map(r=>({region:r,count:allStories.filter(s=>s.region===r).length}));
export const badgeCounts=()=>{const c:Record<string,number>={CONFIRMED:0,OFFICIAL:0,REPORTED:0,CLAIM:0,VOTING:0};for(const s of allStories)c[s.badge]++;return c;};
export const TOTALS={stories:allStories.length,regions:new Set(allStories.map(s=>s.region)).size,scenes:heroes.length+grid.length,pins:15};
