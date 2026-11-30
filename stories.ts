export type Badge='CONFIRMED'|'OFFICIAL'|'REPORTED'|'CLAIM'|'VOTING';
export type Region='EUROPE'|'E. EUROPE'|'MIDDLE EAST'|'S. ASIA'|'E. ASIA'|'SE ASIA'|'OCEANIA'|'N. AMERICA'|'LATAM'|'CAUCASUS';
export type Story={id:number;region:Region;badge:Badge;city:string;field:string;scene:string;label?:string;hl:string;body:string;why?:string;src:string;chart?:{rows:{k:string;v:string}[];note:string}};
export type DItem={id:number;region:Region;city:string;text:string;src:string};
const rows=(s:string)=>{if(!s)return undefined;const p=s.split(';');return{note:p[0],rows:p.slice(1).map(x=>{const [k,v]=x.split(':');return{k,v:v||''}})}};
const S=(t:string):Story=>{const a=t.split('|');return{id:+a[0],region:a[1] as Region,badge:a[2] as Badge,city:a[3],field:a[4],scene:a[5],label:a[6],hl:a[7],body:a[8],why:a[9]||undefined,src:a[10],chart:rows(a[11]||'')}};
export const heroes:Story[]=[
'1|EUROPE|VOTING|Madrid|ELECTION|spain|350 SEATS|Spain votes in snap poll; far right may decide|38.7 million voters pick 350 Congress seats (176 for a majority) from 08:00 to 19:00 UTC. Polls put PP at 31.5%, PSOE 29% and Vox 18%.|PP-Vox pact would put the far right in government for the first time since Franco.|El Pais - Reuters - Spanish Interior Ministry|350-SEAT CONGRESS - 176 FOR A MAJORITY;PP:31.5;PSOE:29;Vox:18;Others:',
'2|E. ASIA|CONFIRMED|Taipei|LOCAL ELECTION|taiwan|22 LOCAL POSTS|Final count: KMT keeps Taipei, DPP doubles its map|Final tallies give KMT 11 of 22 local posts, DPP 10 and 1 independent. Chiang Wan-an holds Taipei with 53.7%, while DPP flips Taichung.|Taiwan stays blue, yet DPP doubles its counties in its strongest local night in a decade.|Taiwan Central Election Commission - Taipei Times|22 LOCAL POSTS;KMT:11;DPP:10;Ind:1',
'3|MIDDLE EAST|CLAIM|Hormuz|GULF SHIPPING|hormuz|TANKERS MINED|Iran: two more tankers mined off Hormuz|Iran’s Revolutionary Guard says two tankers struck naval mines near Khasab. Both ships are unnamed; the claim is unverified and Washington calls it a fabrication.|War already chokes Gulf oil transit; every unnamed hull remains a rumour until verified.|Iranian Revolutionary Guard - Reuters - Associated Press|',
'4|CAUCASUS|REPORTED|Tbilisi|PROTEST|tbilisi|EU PATH RALLY|Thousands rally for Georgia’s EU path|Thousands march in Tbilisi demanding a return to Georgia’s EU path; the rally fills the avenue by parliament.|The march puts Georgia’s EU course back on the street.|Agence France-Presse|',
].map(S);
export const grid:Story[]=[
'5|SE ASIA|REPORTED|Moe Bye|WAR|moebye|21 KILLED|Strikes kill 21 at wedding; 60 dead in three days|Airstrikes hit a wedding house in Moe Bye, killing 21; three days of raids claim 60 lives, officials say.||Associated Press - BBC News|',
'6|OCEANIA|CONFIRMED|Melbourne|ELECTION|melbourne|LANDSLIDE|Coalition sweeps Victoria after 12 years of Labor|Sunday counts seal a landslide ending 12 years of Labor rule; Jess Wilson, 36, is premier-elect.||ABC - Victorian Electoral Commission|',
'7|E. EUROPE|OFFICIAL|Kyiv|WAR|kyiv|162 DRONES|Ukraine counts 162 drones in the night barrage|Air force says 141 of 162 Russian drones were downed in night barrage; strikes kill 10 civilians.||Ukraine Air Force - Associated Press|',
'8|MIDDLE EAST|REPORTED|Jerusalem|POLITICS|jerusalem|ROTATION|Netanyahu offers Eisenkot the first turn as PM|Caretaker PM proposes a rotation giving Gadi Eisenkot the first turn as PM; talks open Sunday.||Reuters - BBC News|',
'9|N. AMERICA|REPORTED|Los Angeles|EARTHQUAKE|laquake|M5.0 QUAKE|M5.0 quake rattles LA, 40 aftershocks|Offshore M5.0 quake at 02:06 UTC shakes Los Angeles with 40+ aftershocks; no major damage is reported.||US Geological Survey - CNN|',
'10|S. ASIA|CONFIRMED|Kunar|DISASTER|kunar|10 DEAD|School blast toll stands at 10 dead, 110 hurt|Officials confirm 10 killed and 110 hurt after an explosives blast tore through an Asadabad school.||Associated Press - BBC News|',
'11|LATAM|REPORTED|Piura|CLIMATE|piura|143MM RAIN|Record rain floods Piura; El Nino toll hits 34|Record 143 mm downpour floods northern Peru, prompting 400 rescues as the El Nino toll hits 34.||Al Jazeera - Associated Press|',
'12|EUROPE|VOTING|Bern|REFERENDUM|bern|4 BALLOTS|Swiss vote on pensions, fireworks and taxes|Four national bills go to voters: VAT pension hike, fireworks curbs, couples’ tax and arms rules.||Swissinfo - Reuters|',
'13|E. ASIA|OFFICIAL|Kamchatka|EARTHQUAKE|kamchatka|M6.7 DEEP|Deep 188 km M6.7 quake strikes off Kamchatka|Deep 188 km tremor strikes off Petropavlovsk at 13:15 UTC Sat (01:15 Sun local); no tsunami.||US Geological Survey - EMSC|',
'14|EUROPE|CONFIRMED|Bologna|TENNIS|bologna|FINAL TODAY|Spain face Italy in today’s Davis Cup final|Alcaraz guides Spain past Britain 2-0; hosts Italy chase a fourth straight title at 14:00 UTC.||ATP Tour - Davis Cup|',
].map(S);
export const featured:Story=S('40|EUROPE|CONFIRMED|Valencia|MOTORSPORT|valencia|VALENCIA GP|Fernández wins Valencia GP; Márquez second in final MotoGP race|Raúl Fernández (Trackhouse Aprilia) wins the season-ending Valencia Grand Prix; Marc Márquez second in his final MotoGP race, an eight-time champion; Acosta third; Aprilia take the constructors’ title.||Reuters - MotoGP.com|');
const D=(t:string):DItem=>{const a=t.split('|');return{id:+a[0],region:a[1] as Region,city:a[2],text:a[3],src:a[4]}};
export const digest:DItem[]=[
'15|E. ASIA|Taipei|Nuclear referendum passes 62% (7.43M YES votes)|Taiwan CEC',
'16|MIDDLE EAST|Lusail|George Russell starts on pole for tonight’s Qatar GP|Formula 1',
'17|N. AMERICA|Cape Canaveral|Cygnus XL cargo mission lifts off 15:47 UTC for ISS; 11,000 lbs|NASA',
'18|EUROPE|Vienna|Oil ministers meet Sunday to review 2027 output quotas|Reuters (OPEC+)',
'19|LATAM|Quito|Ecuador holds local elections amid severe coastal flood alerts|Ecuador Electoral Council',
'20|EUROPE|Crete|Greek coast guard rescues 1,000+ migrants across weekend|Associated Press',
'21|EUROPE|Geneva|Gukesh and Sindarov play Game 5 of world chess match (2-2)|FIDE',
'22|E. ASIA|Gyeongju|South Korea hilltop wildfire contained in seven hours|Korea Forest Service',
'23|OCEANIA|Wellington|PM Luxon holds coalition talks with centrist rivals|Radio New Zealand',
'24|E. EUROPE|Gagauzia|Moldovan autonomous region votes in governor runoff|Reuters',
'25|MIDDLE EAST|Tehran|Rial slides near 3 million per dollar as food prices surge|Reuters',
'26|N. AMERICA|Los Angeles|Beach Boys’ Mike Love dies at 85 (died Sat, reported Sun)|Euronews',
'27|E. EUROPE|Nizhyn|Rescue ends after Russian drone strike; seven dead, one saved|Associated Press',
'28|E. EUROPE|Tirana|Police use tear gas at anti-corruption march; 30 injured|Reuters',
'29|MIDDLE EAST|Riyadh|Saudi air defences stop Houthi ballistic missiles over capital|Saudi Press Agency',
'30|S. ASIA|New Delhi|Delimitation panel proposes freezing seat formula to 2051|NDTV',
'31|S. ASIA|Jharkhand|Highway bus crash kills 13 pilgrims; PM offers relief|Press Trust of India',
'32|SE ASIA|Jakarta|Tidal floods swamp north coast for fifth consecutive day|BMKG Indonesia',
'33|CAUCASUS|Krasnodar|Ukrainian drones strike Russian oil refinery overnight|Reuters',
'34|EUROPE|Vienna|2,500 march against gender violence in central rally|APA',
'35|OCEANIA|Queensland|Four teenagers die in Lockyer Valley road crash|ABC News',
'36|E. EUROPE|Rubizhne|Kyiv says strikes hit Russia’s Rubizhne drone operations base|United24',
'37|MIDDLE EAST|Gaza|MSF reports two staff slain at marked Gaza clinic|Medecins Sans Frontieres - Reuters',
'38|S. ASIA|Dhaka|Deadly party clash near Padma Bridge leaves one killed|Daily Star',
'39|E. ASIA|Okinawa|M5.0 quake shakes Okinawa; no tsunami warning|US Geological Survey',
].map(D);
export const all:Story[]=[...heroes,...grid,featured];
export const regionOrder:Region[]=['EUROPE','E. EUROPE','MIDDLE EAST','S. ASIA','E. ASIA','SE ASIA','OCEANIA','N. AMERICA','LATAM','CAUCASUS'];
export const regionColor:Record<Region,string>={'EUROPE':'#8c1d1d','E. EUROPE':'#6a3d8f','MIDDLE EAST':'#a8620a','S. ASIA':'#127a5a','E. ASIA':'#1d4f8f','SE ASIA':'#0f6f7a','OCEANIA':'#8a6a06','N. AMERICA':'#2f5c2f','LATAM':'#b03a12','CAUCASUS':'#5b3a86'};
const rl:Region[]=[...all.map(s=>s.region),...digest.map(d=>d.region)];
export const regionCounts=regionOrder.map(region=>({region,n:rl.filter(r=>r===region).length})).filter(x=>x.n>0);
export const badgeOrder:Badge[]=['CONFIRMED','OFFICIAL','REPORTED','CLAIM','VOTING'];
export const counts={stories:all.length+digest.length,pictured:all.length,brief:digest.length,regions:regionCounts.length,scenes:all.length,badges:badgeOrder.map(b=>({b,n:all.filter(s=>s.badge===b).length}))};
export const pins=[
[1,'Madrid',40.4,-3.7,-26,-12],[2,'Taipei',25,121.6,12,-8],[3,'Hormuz',26.5,56.3,16,14],[4,'Tbilisi',41.7,44.8,14,-14],
[5,'Moe Bye',19.8,97.1,14,4],[6,'Melbourne',-37.8,145,8,14],[7,'Kyiv',50.45,30.52,-24,-12],[8,'Jerusalem',31.77,35.21,-28,12],
[9,'Los Angeles',34.05,-118.24,-8,-12],[10,'Kunar',34.9,71.1,4,-14],[11,'Piura',-5.19,-80.63,8,10],[12,'Bern',46.95,7.45,-14,-16],
[13,'Kamchatka',53,158.6,6,-14],[14,'Bologna',44.49,11.34,10,10],[15,'Crete',35.2,25.1,6,18],
];
export const utc=[['02:06','LA M5.0'],['03:00','Taiwan final count'],['08:00','Spain polls open'],['14:00','Davis Cup final'],['15:47','Cygnus launch'],['19:00','Spain polls close']];
export const numbers=[['38.7M','Spanish voters eligible'],['162','drones in Ukraine night barrage'],['176','seats for a majority in Spain'],['M6.7','quake off Kamchatka (13:15 UTC Sat)']];
export const deck='Spain votes in a snap election - Taiwan’s final count keeps Taipei blue, doubles DPP map - Iran claims two tankers mined off Hormuz';
export const digestBadge:Record<number,Badge>={15:'CONFIRMED',17:'OFFICIAL',18:'OFFICIAL',19:'VOTING',22:'OFFICIAL',24:'VOTING',29:'OFFICIAL',30:'OFFICIAL',32:'OFFICIAL',39:'OFFICIAL'};
export const allBadges=badgeOrder.map(b=>({b,n:[...all.map(s=>s.badge),...digest.map(d=>digestBadge[d.id]||'REPORTED')].filter(x=>x===b).length}));
