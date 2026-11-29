export type Badge = "OFFICIAL" | "REPORTED" | "CLAIM";

export type Story = {
  id: number;
  region: string;
  beat: string;
  badge: Badge;
  outlet: string;
  kicker: string;
  headline: string;
  body: string;
};

export const STORIES: Story[] = [
  {
    id: 1,
    region: "EUROPE",
    beat: "Politics / Elections",
    badge: "REPORTED",
    outlet: "INE / El Pais / Reuters",
    kicker: "SPAIN / SNAP GENERAL ELECTION",
    headline: "Spain votes in snap election",
    body: "Polls run 09:00-20:00 CET for 350 Congress seats; 176 is the majority. Final surveys [EST]: PP ~31.5%, PSOE ~29%, Vox ~18%. Result PENDING at 19:00 UTC. 38.7m eligible voters."
  },
  {
    id: 2,
    region: "E. ASIA",
    beat: "Politics / Elections",
    badge: "OFFICIAL",
    outlet: "Taiwan CEC / Focus Taiwan",
    kicker: "TAIWAN / REFERENDUM",
    headline: "Taiwan votes nuclear back",
    body: "Count complete at 00:11 Taipei time across 18,248 stations: Proposal 22 passes with 62% YES and 62.79% turnout. Local races: KMT 11, DPP 10, Independent 1."
  },
  {
    id: 3,
    region: "MIDDLE EAST",
    beat: "Conflict / Security",
    badge: "CLAIM",
    outlet: "Al Jazeera / Reuters",
    kicker: "STRAIT OF HORMUZ / SHIPPING",
    headline: "Tanker burns east of Hormuz",
    body: "A tanker hits a mine east of the strait and burns while Saudi defences report missile intercepts near Riyadh. Houthi claims on Jazan and King Khalid Airport remain CLAIM."
  },
  {
    id: 4,
    region: "OCEANIA",
    beat: "Politics / Elections",
    badge: "OFFICIAL",
    outlet: "VEC / The Guardian",
    kicker: "VICTORIA / STATE ELECTION",
    headline: "Labor rule ends after 12 years",
    body: "Jess Wilson's Liberal/National Coalition wins in a landslide; preference and postal counting continues Sunday under the VEC."
  },
  {
    id: 5,
    region: "MIDDLE EAST",
    beat: "Conflict / Security",
    badge: "REPORTED",
    outlet: "The Hindu",
    kicker: "ISRAEL / COALITION TALKS",
    headline: "Netanyahu, Eisenkot in unity talks",
    body: "Caretaker PM Benjamin Netanyahu and rival Gadi Eisenkot discuss a proposed rotating unity premiership. No agreement announced by edition time."
  },
  {
    id: 6,
    region: "E. EUROPE",
    beat: "Conflict / Security",
    badge: "OFFICIAL",
    outlet: "Ukrenergo / Kyiv Independent",
    kicker: "UKRAINE / GRID",
    headline: "Kyiv cuts power after strikes",
    body: "Rolling hourly cuts hit Kyiv and several oblasts. Kyiv reports 113 drones in the overnight wave; Moscow claims 1,246 were downed [CLAIM]."
  },
  {
    id: 7,
    region: "E. ASIA",
    beat: "Disaster / Climate",
    badge: "OFFICIAL",
    outlet: "GFZ",
    kicker: "KAMCHATKA / QUAKE",
    headline: "M6.7 quake shakes Kamchatka",
    body: "A magnitude 6.7 earthquake registers at 01:15 Sunday local time. No tsunami alert was issued in the first reports."
  },
  {
    id: 8,
    region: "E. ASIA",
    beat: "Disaster / Climate",
    badge: "OFFICIAL",
    outlet: "Yonhap / Fire Service",
    kicker: "GYEONGJU / WILDFIRE",
    headline: "Wildfire contained after seven hours",
    body: "Crews stop the Gyeongju blaze sparked at 01:36 Sunday local time. No injuries were reported in the final update."
  },
  {
    id: 9,
    region: "LATAM",
    beat: "Disaster / Climate",
    badge: "REPORTED",
    outlet: "Inquirer / teleSUR",
    kicker: "PERU / EL NINO FLOODS",
    headline: "Piura floods after 143mm of rain",
    body: "Extraordinary rains trigger severe flooding and mass rescues across northern Piura. Emergency shelters are reported in the worst-hit districts."
  },
  {
    id: 10,
    region: "N. AMERICA",
    beat: "Tech / Science / Space",
    badge: "OFFICIAL",
    outlet: "NASA / SpaceX",
    kicker: "FLORIDA / NG-25",
    headline: "NG-25 Cygnus launch set for 15:47",
    body: "Falcon 9 targets 15:47 UTC from SLC-40 with the Cygnus XL S.S. James A. Lovell carrying 11,000 lbs of ISS cargo. Liftoff PENDING."
  },
  {
    id: 11,
    region: "EUROPE",
    beat: "Sport / Culture",
    badge: "OFFICIAL",
    outlet: "Davis Cup / The Guardian",
    kicker: "BOLOGNA / DAVIS CUP",
    headline: "Spain meets Italy in final",
    body: "Spain reaches the final after a 2-0 win over Great Britain. The decider against defending champions Italy is PENDING at 14:00 UTC."
  },
  {
    id: 12,
    region: "WORLD",
    beat: "Economy / Trade / Energy",
    badge: "OFFICIAL",
    outlet: "OPEC / Reuters",
    kicker: "VIENNA / OPEC+",
    headline: "OPEC+ weighs 2027 quotas",
    body: "The 42nd ministerial meeting and JMMC convene Sunday on Q1 2027 rollovers amid Iraq-Kazakhstan capacity-audit disputes."
  },
  {
    id: 13,
    region: "LATAM",
    beat: "Politics / Elections",
    badge: "OFFICIAL",
    outlet: "CNE / AS-COA",
    kicker: "ECUADOR / LOCAL VOTE",
    headline: "Ecuador votes early on mayors",
    body: "More than 13m mandatory voters cast ballots for 222 mayors and 23 prefects, moved forward because of El Nino floods."
  },
  {
    id: 14,
    region: "AFRICA",
    beat: "Politics / Elections",
    badge: "OFFICIAL",
    outlet: "South Sudan NEC",
    kicker: "JUBA / NOMINATIONS",
    headline: "South Sudan opens nominations",
    body: "The commission starts candidate nominations Sunday and extends voter registration to Dec 5 ahead of the Feb 2027 general election."
  },
  {
    id: 15,
    region: "S. ASIA",
    beat: "Conflict / Security",
    badge: "REPORTED",
    outlet: "TBS News / Dhaka Tribune",
    kicker: "BANGLADESH / LOCKDOWN",
    headline: "Awami League starts 48-hour shutdown",
    body: "Security tightens across districts as the banned party begins a Nov 29-30 lockdown demanding lifted curbs and prisoner releases."
  },
  {
    id: 16,
    region: "SE ASIA",
    beat: "Justice / Labour",
    badge: "REPORTED",
    outlet: "ICC / Manila Times",
    kicker: "PHILIPPINES / ICC",
    headline: "Manila braces for Duterte trial eve",
    body: "Legal teams and rival crowds gather in Manila, Davao and The Hague ahead of Trial Chamber III proceedings."
  },
  {
    id: 17,
    region: "E. ASIA",
    beat: "Economy / Trade / Energy",
    badge: "OFFICIAL",
    outlet: "MOFCOM / The Guardian",
    kicker: "CHINA / TRADE",
    headline: "Beijing condemns US tariff plan",
    body: "Commerce Ministry rejects proposed Section 301 excess-capacity duties and reserves the right to retaliate."
  },
  {
    id: 18,
    region: "MIDDLE EAST",
    beat: "Justice / Labour",
    badge: "REPORTED",
    outlet: "DISK / NetNewsTR",
    kicker: "ISTANBUL / UNIONS",
    headline: "Fourteen unions march on costs",
    body: "DISK-affiliated unions rally at Kartal Square over living costs and corruption."
  },
  {
    id: 19,
    region: "MIDDLE EAST",
    beat: "Conflict / Security",
    badge: "CLAIM",
    outlet: "Arab American News",
    kicker: "KUWAIT / DRONE STRIKE",
    headline: "Kuwait, Italy blame Tehran",
    body: "Both governments blame Iran for a strike killing two Italian civilians. Tehran denies involvement; attribution remains CLAIM."
  },
  {
    id: 20,
    region: "MIDDLE EAST",
    beat: "Sport / Culture",
    badge: "OFFICIAL",
    outlet: "Formula1.com / The Race",
    kicker: "QATAR / FORMULA 1",
    headline: "Russell on pole at Lusail",
    body: "George Russell starts ahead of teammate Kimi Antonelli. The race is PENDING at 16:00 UTC."
  },
  {
    id: 21,
    region: "EUROPE",
    beat: "Humanitarian / Migration",
    badge: "OFFICIAL",
    outlet: "AP",
    kicker: "CRETE / RESCUE",
    headline: "Coast guard rescues 1,000+",
    body: "More than 1,000 migrants are rescued off Crete and Gavdos over the weekend; several bodies are recovered."
  },
  {
    id: 22,
    region: "EUROPE",
    beat: "Economy / Trade / Energy",
    badge: "REPORTED",
    outlet: "Al Jazeera",
    kicker: "BRUSSELS / BUDGET",
    headline: "EU budget talks stay deadlocked",
    body: "Leaders remain divided on the 2028-34 long-term budget and a $49bn Ukraine loan package."
  },
  {
    id: 23,
    region: "E. EUROPE",
    beat: "Conflict / Security",
    badge: "REPORTED",
    outlet: "Kyiv Post / Kyiv Independent",
    kicker: "RUSSIA / REFINERY",
    headline: "Fire hits Rostov refinery",
    body: "Novoshakhtinsk burns after an overnight drone wave; Moscow airports face flight restrictions."
  },
  {
    id: 24,
    region: "AFRICA",
    beat: "Conflict / Security",
    badge: "REPORTED",
    outlet: "NRC / The New Arab",
    kicker: "SUDAN / DRONES",
    headline: "Aid groups warn on drone strikes",
    body: "Civilian casualties mount in Blue Nile state and Omdurman as drone attacks escalate."
  },
  {
    id: 25,
    region: "S. ASIA",
    beat: "Politics / Elections",
    badge: "OFFICIAL",
    outlet: "ANI / New Indian Express",
    kicker: "INDIA / LOK SABHA",
    headline: "97 MPs re-seated",
    body: "The Secretariat re-seats 97 MPs after DMK backs a 50% seat expansion and a 2051 freeze."
  },
  {
    id: 26,
    region: "S. ASIA",
    beat: "Humanitarian / Migration",
    badge: "REPORTED",
    outlet: "AP / BBC / UNICEF",
    kicker: "AFGHANISTAN / BLAST",
    headline: "Kunar blast kills 10, wounds 110",
    body: "UNICEF condemns the school-area mining-depot blast; wires confirm the toll on Sunday."
  },
  {
    id: 27,
    region: "SE ASIA",
    beat: "Economy / Trade / Energy",
    badge: "REPORTED",
    outlet: "Asia Times",
    kicker: "AI BUILD-OUT / SE ASIA",
    headline: "Data-centre builds stall",
    body: "Server shipment halts and bank financing freezes hit projects in Malaysia, Singapore, Thailand and Indonesia."
  },
  {
    id: 28,
    region: "N. AMERICA",
    beat: "Tech / Science / Space",
    badge: "OFFICIAL",
    outlet: "SpaceX / Spaceflight Now",
    kicker: "VANDENBERG / USSF-380",
    headline: "USSF-380 scrubbed Saturday",
    body: "The Space Force satellite launch is stood down; next target is 02:26 UTC Monday 30 Nov. No Sunday launch."
  },
  {
    id: 29,
    region: "OCEANIA",
    beat: "Disaster / Climate",
    badge: "OFFICIAL",
    outlet: "GeoNet / GFZ",
    kicker: "NEW ZEALAND / QUAKE",
    headline: "M5.4 quake off East Coast",
    body: "GeoNet and GFZ log the quake off the North Island on Sunday NZDT; no tsunami alert or major damage."
  },
  {
    id: 30,
    region: "WORLD",
    beat: "World / Institutions",
    badge: "OFFICIAL",
    outlet: "UN.org / OCHA",
    kicker: "UNITED NATIONS / SOLIDARITY",
    headline: "UN marks Palestine solidarity day",
    body: "The annual Nov 29 observance is held amid winter Gaza shelter alerts."
  }
];
