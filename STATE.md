# Build State — `news-image-20261129` (Sunday, 29 November 2026)

## 1. Session & Freshness Metadata

- **Build Type:** Clean post-opening rebuild from scratch (`main.ts` written fresh in this session; zero code read or copied from any prior `main.ts` or starter).
- **Competition Window:** Opens `2026-11-29T00:00:00Z` · Deadline `2026-12-01T00:00:00Z`.
- **Session Start:** Post-opening (`2026-11-29T00:57:15Z`, ~07:57 WIB Sunday).
- **Beacon Init:** Executed BEFORE first file write — `makefun anchor 0690ffb49fd2d1691747f46fb0fdcd52af807608 round 34370288` (`0690ffb` root commit + `5f35770` MIT `LICENSE`).
- **Owner Claim:** `.makefun/owner.json` → `{"wallet": "3WXPLbR4WGs3SeVHDeiiZNQ3EvRtBhNfXXudhnMFawuB"}`.
- **GitHub Repo:** `https://github.com/AbralDevv/news-image-20261129` (created `2026-11-29T00:54:28Z`, post-opening).

---

## 2. Programmatic Counts & Render Verification

- **Renderer:** Standalone `/home/hatch/bounties/news-image-20261129/main.ts` (Node 22+ native TypeScript, stdlib only: `node:fs`, `node:path`, `node:zlib`; zero external packages, zero network, zero randomness).
- **Output Format:** `1024 × 1024`, 8-bit indexed-color PNG (`color_type=3`, 256-color deterministic exact-48 + median-cut palette, non-interlaced), verified via `file` and Python `PIL`.
- **File Size:** **`165,299` bytes** (`161.4 KiB`, well under `350 KB` target and `1 MiB` cap; smaller than current Top 1's `225,555` bytes for tie-break advantage).
- **Determinism (2× runs: `out1/entry.png` vs `out2/entry.png`):**
  - `cmp -s out1/entry.png out2/entry.png` → **exit 0 (byte-identical)**
  - `entry.png` SHA-256: `5674ac3b6e3d5cefeef53c569451c2b3e15bb888d8a99eb3641f64b17cdfd918`
  - `entry-300px.png` (PIL LANCZOS) SHA-256: `165a39eec4c37810a8e0f1464f585b60a63b203d3f06033c534ad32d7ff5708f` (`133 KiB`)
- **Stdout Audit Line:**
  ```text
  stories=43, regions=11, scenes=13, also_on=30, official=29, reported=11, claim=3, min_pin_px=17.38, clipped=0, bytes=165299
  regions: EUROPE=7 E. EUROPE=4 MIDDLE EAST=6 AFRICA=4 S. ASIA=3 E. ASIA=4 SE ASIA=3 OCEANIA=3 N. AMERICA=3 LATAM=3 WORLD=3
  ```
- **Region Balance (11 regions, minimum 3 stories per region):**
  `EUROPE=7`, `E. EUROPE=4`, `MIDDLE EAST=6`, `AFRICA=4`, `S. ASIA=3`, `E. ASIA=4`, `SE ASIA=3`, `OCEANIA=3`, `N. AMERICA=3`, `LATAM=3`, `WORLD=3` (total `43`).
- **Beat Breadth (9 major fields):**
  Politics/Elections (`9`), Conflict/Security (`8`), Economy/Trade/Energy (`6`), Sport/Culture (`7`), Humanitarian/Migration (`3`), Tech/Science/Space (`3`), Disaster/Climate (`3`), Justice/Labour (`2`), Health/Transport (`2`) (total `43`).

---

## 3. Verified Stories Roster (All 43 Stories — Sunday, 29 November 2026)

### Heroes (1–3)
1. **Madrid, Spain (`EUROPE` · `OFFICIAL`):** Spain holds snap general election ("29N"), polls `09:00–20:00 CET`, `38.7m` eligible voters, `350` Congress seats (`176` majority); final pre-vote polls PP `~31.5%`, PSOE `~29%`, Vox `~18%` `[EST]`. Outcome pending. (*Sources: INE, El Pais, Reuters, Al Jazeera*)
2. **Taipei, Taiwan (`E. ASIA` · `OFFICIAL`):** Taiwan CEC completes progressive count across all `18,248` polling stations at `00:11` Sun 29 Nov Taipei time: nuclear referendum (Proposal 22) passes `62%` YES (`7.4m+` votes, `62.79%` turnout) overturning nuclear-free homeland policy; local races split KMT `11` (holding Taipei under Chiang Wan-an), DPP `10` (flipping Taichung), Independent `1`. (*Sources: Taiwan CEC, Focus Taiwan, Taipei Times*)
3. **Gaza City, Gaza (`MIDDLE EAST` · `OFFICIAL`, inline IDF `[CLAIM]`):** MSF suspends medical activities at its Gaza City clinic effective Sunday 29 Nov (`1,990` weekly consultations) after a drone strike killed two unarmed MSF watchmen (total `17` MSF staff killed since Oct 2023). IDF alleges Hamas links `[CLAIM]`; MSF rejects the allegation. (*Sources: MSF, AP, CNN, Times of Israel*)

### Pictured Secondary Stories (4–13)
4. **Vienna, OPEC+ (`WORLD` · `OFFICIAL`):** 42nd OPEC+ Ministerial Meeting & JMMC convene Sunday with front-month Brent at `$95.44/bbl`, weighing Q1 2027 quota rollovers amid Iraq–Kazakhstan capacity-audit disputes. (*Sources: OPEC, Reuters, ICIS*)
5. **Kyiv, Ukraine (`E. EUROPE` · `OFFICIAL`, inline Russia `[CLAIM]`):** Ukrenergo enforces rolling hourly Sunday power cuts across Kyiv and multiple oblasts following heavy strikes; Moscow claims `1,246` Ukrainian drones downed `[CLAIM]`. (*Sources: Ukrenergo, Ukrainska Pravda, Kyiv Independent*)
6. **Quito, Ecuador (`LATAM` · `OFFICIAL`):** Over `13m` mandatory voters cast ballots in early local and CPCCS elections (`222` mayors, `23` prefects) moved forward due to El Nino floods; CNE shifts flooded precincts among `368` risk-zone sites. (*Sources: CNE, AS/COA, IDEA*)
7. **Cape Canaveral, Florida, USA (`N. AMERICA` · `OFFICIAL`):** NASA and SpaceX target `15:47 UTC` Sunday liftoff for NG-25 Northrop Grumman Cygnus XL (*S.S. James A. Lovell*) carrying `11,000 lbs` of ISS science & supplies aboard Falcon 9 from SLC-40. (*Sources: NASA, SpaceX*)
8. **Dhaka, Bangladesh (`S. ASIA` · `REPORTED`):** Security tightens across districts as the banned Awami League launches a 48-hour nationwide lockdown (`Nov 29–30`) demanding lifted curbs and prisoner releases. (*Sources: TBS News, Dhaka Tribune*)
9. **Juba, South Sudan (`AFRICA` · `OFFICIAL`):** National Elections Commission opens candidate nominations Sunday while extending voter registration to Dec 5 ahead of the Feb 2027 general election. (*Sources: South Sudan NEC, Radio Tamazuj*)
10. **Manila, Philippines (`SE ASIA` · `REPORTED`):** Legal preparations and rival mobilizations peak in Manila, Davao and The Hague on the eve of former President Rodrigo Duterte's ICC Trial Chamber III proceedings. (*Sources: ICC, Manila Times*)
11. **Gisborne, New Zealand (`OCEANIA` · `OFFICIAL`):** GeoNet and GFZ log a moderate `M5.4` earthquake off the North Island East Coast on Sunday NZDT; no tsunami alert or major damage reported. (*Sources: GeoNet, GFZ, Xinhua*)
12. **Riyadh, Saudi Arabia (`MIDDLE EAST` · `CLAIM`):** Saudi air defences intercept missiles aimed at Riyadh while Houthis claim strikes on King Khalid Airport and Jazan refinery; an oil tanker burns after hitting a mine east of Hormuz. (*Sources: Saudi Coalition, Al Jazeera, Reuters*)
13. **Beijing, China (`E. ASIA` · `OFFICIAL`):** China's Commerce Ministry condemns proposed US Section 301 excess-capacity tariffs (additional `20%` on China, up to `35%` Vietnam, `18%` Indonesia/Malaysia, `15%` Japan/S. Korea/EU) and reserves the right to retaliate. (*Sources: MOFCOM, The Guardian, Japan Times*)

### Also On Sunday (14–43)
14. **SWITZERLAND (`EUROPE` · `OFFICIAL`):** Votes Sunday on raising standard VAT `8.1% → 8.5%` to fund the 13th pension, plus fireworks, marriage tax and War Materiel Act. (*ch.ch, AA*)
15. **BRUSSELS (`EUROPE` · `REPORTED`):** EU leaders remain deadlocked on the `$1.76tn` 2028–34 long-term budget and `$49bn` Ukraine loan package after extraordinary summit talks. (*Al Jazeera*)
16. **GREECE (`EUROPE` · `OFFICIAL`):** Greek Coast Guard rescues `1,000+` migrants off Crete and Gavdos over the Nov 28–29 weekend; multiple bodies recovered. (*AP, News4JAX*)
17. **BRITAIN (`EUROPE` · `OFFICIAL`):** BBC One premieres *Heal*, Princess Kate's documentary on life after cancer and the National Three Peaks Challenge. (*BBC, The Independent*)
18. **BOLOGNA (`EUROPE` · `OFFICIAL`):** Spain faces defending champions Italy in Sunday's Davis Cup Final after sweeping Great Britain `2–0`. (*Davis Cup, The Guardian*)
19. **GENEVA (`EUROPE` · `OFFICIAL`):** World Chess Championship resumes with Game 5; Javokhir Sindarov plays white with defending champion D. Gukesh level `2–2`. (*FIDE, Rediff*)
20. **RUSSIA (`E. EUROPE` · `REPORTED`):** Fire hits Rostov's Novoshakhtinsk oil refinery and Moscow airports face flight restrictions following overnight Ukrainian drone wave. (*Kyiv Post, Kyiv Independent, 1News*)
21. **UKRAINE (`E. EUROPE` · `OFFICIAL`):** President Zelensky signs NSDC decree barring media reporting of critical energy-grid damage and restoration timelines. (*Kyiv Independent*)
22. **BERDIANSK (`E. EUROPE` · `CLAIM`):** Ukrainian forces say precision strikes hit Russia's elite Rubicon drone unit base in occupied Zaporizhzhia Oblast. (*Kyiv Independent, United24*)
23. **ISRAEL (`MIDDLE EAST` · `REPORTED`):** Caretaker PM Netanyahu and rival Gadi Eisenkot hold coalition talks on a proposed rotating unity premiership. (*The Hindu*)
24. **ISTANBUL (`MIDDLE EAST` · `OFFICIAL`):** Fourteen DISK-affiliated trade unions hold a mass rally at Kartal Square protesting living costs and corruption. (*DISK, NetNewsTR*)
25. **KUWAIT (`MIDDLE EAST` · `CLAIM`):** Kuwait and Italy blame Tehran for a deadly drone strike killing two Italian civilians; Iran denies involvement. (*Arab American News*)
26. **QATAR (`MIDDLE EAST` · `OFFICIAL`):** Formula 1 Qatar GP runs at Lusail with Mercedes' George Russell on pole ahead of teammate Kimi Antonelli. (*Formula1.com, The Race*)
27. **EGYPT (`AFRICA` · `OFFICIAL`):** Forbes Middle East opens its two-day Building the Future infrastructure and real-estate summit in Giza (`Nov 29–30`). (*Forbes ME*)
28. **SUDAN (`AFRICA` · `REPORTED`):** Aid agencies warn of mounting civilian casualties from escalating drone strikes in Blue Nile state and Omdurman. (*NRC, The New Arab*)
29. **SOUTH AFRICA (`AFRICA` · `OFFICIAL`):** Faces France at Twickenham (`16:40 GMT`) in the inaugural Nations Championship rugby grand final. (*The Guardian, AllBlacks.com*)
30. **INDIA (`S. ASIA` · `OFFICIAL`):** Lok Sabha Secretariat re-seats `97` MPs after DMK backs the `50%` seat expansion (850-seat ceiling) and 2051 freeze ahead of Monday's special session. (*ANI, New Indian Express*)
31. **AFGHANISTAN (`S. ASIA` · `REPORTED`):** UNICEF condemns the Kunar (Asadabad) school-area mining-depot blast as Sunday wires confirm `10` dead and `110` wounded (Sat 28 blast timing noted in `DATE CHECK`). (*AP, BBC, UNICEF*)
32. **TOKYO (`E. ASIA` · `OFFICIAL`):** Defending winner Calandagan headlines the 46th Grade 1 Japan Cup over `2,400m` on turf at Tokyo Racecourse. (*JRA, Racing TV*)
33. **SEOUL (`E. ASIA` · `OFFICIAL`):** K League 2 wraps up its 34th-round regular-season finale as FIBA 2027 Asian Qualifiers close Window 5 across Asia. (*Chosun, FIBA*)
34. **SE ASIA (`SE ASIA` · `REPORTED`):** Server shipment halts and global bank financing freezes stall AI data-centre builds across Malaysia, Singapore, Thailand and Indonesia. (*Asia Times*)
35. **SINGAPORE (`SE ASIA` · `OFFICIAL`):** PGL Major Singapore `$1.25m` Counter-Strike 2 championship holds decisive Stage 2 Sunday advancement and elimination rounds. (*Liquipedia, Strafe*)
36. **VICTORIA (`OCEANIA` · `OFFICIAL`):** VEC preference and postal counting continues Sunday after Jess Wilson's Liberal/National Coalition ends 12 years of Labor rule in a landslide. (*The Guardian, VEC*)
37. **TASMANIA (`OCEANIA` · `OFFICIAL`):** Fire crews battle a lightning-sparked Flinders Island bushfire that has burned `15,000+` hectares (~10% of the island). (*Pulse Tasmania, Wildfire Today*)
38. **USA (`N. AMERICA` · `OFFICIAL`):** TSA projects a record `3m+` single-day air screenings `[EST]` Sunday, capping the `17.6m` Thanksgiving travel week. (*TSA.gov*)
39. **CALIFORNIA (`N. AMERICA` · `OFFICIAL`):** SpaceX Falcon 9 targets USSF-380 Space Force Space Data Network satellite launch from Vandenberg SLC-4E (`04:39 UTC` / Sunday backup). (*SpaceX, Spaceflight Now*)
40. **PERU (`LATAM` · `REPORTED`):** Extraordinary El Nino rains trigger severe flooding and mass rescues across northern Piura. (*Inquirer, teleSUR*)
41. **BRAZIL (`LATAM` · `REPORTED`):** Economists brace for third-quarter GDP contraction under high interest rates and tight borrowing conditions. (*The Edge Malaysia*)
42. **UN (`WORLD` · `OFFICIAL`):** United Nations marks its annual Nov 29 International Day of Solidarity with the Palestinian People amid winter Gaza shelter alerts. (*UN.org, OCHA*)
43. **RETAIL (`WORLD` · `REPORTED`):** Cyber Weekend continues Sunday following Adobe's confirmed record `$13.1bn` US Black Friday online spend. (*Adobe Analytics*)

---

## 4. Excluded Earlier-Day Events (Explicitly Listed in `DATE CHECK`)

- **13 Nov 2026:** US forces repelled drones at RAF Lakenheath (dropped — would violate Criterion #1 pre-13-Nov rule!).
- **19 Nov 2026:** ICJ genocide ruling on Myanmar (background only, not 29 Nov news).
- **26 Nov 2026:** UK ONS net migration (`77,000`), Magway school airstrike, NYT Brazil–Russia recruitment report.
- **Fri 27 Nov 2026:** US `$5.9bn` United Fidelity Bank closure (OCC/FDIC), Reuters USAF Cloud One cloud hack report, Kenya Shakahola cult manslaughter verdict (`123` victims), Japan `¥56.3tn` defence spending leak, Peru Mi-17 helicopter crash (`8` killed), WHO global measles report.
- **Sat 28 Nov 2026:** Los Angeles / Manhattan Beach `M5.0` quake (`17:30 UTC`), ITLOS Falklands Sea Lion ruling, Myanmar Moe Bye wedding airstrike, Macy's 100th parade, Algeria local elections.

---

## 5. Visual Audit & Revision Log (Render 1 → Render 4)

1. **Render 1 (`393,155` B, `min_pin_px=7.81`):** Caught Pin `#2` (Taipei) & Pin `#10` (Manila) touching, Greenland extending 4px above map border, small-font stroke bloat (`1.18px` floor + `1.38` inkBoost), tight spacing in `THE DAY IN NUMBERS` and Hero #3 plaque, and zebra-band PNG bloat.
2. **Render 2 (`378,194` B, `min_pin_px=13.13`):** Recalibrated smooth optical stroke weights (`0.62px` regular / `0.86px` bold floor, wider tracking), clipped Greenland cleanly inside `lat <= 77N`, added clean ocean leader dots for `#2`, `#10`, `#11`, `#13`, boosted Hero headlines to `14.8px`, removed zebra strips, expanded `THE DAY IN NUMBERS` to `58px`.
3. **Render 3 (`165,581` B, `min_pin_px=17.38`):** Nudged Pin `#5` (Kyiv) and Pin `#3` (Gaza) cleanly apart (`min_pin_px=17.38 > 13.6` halo diameter across all 78 pin pairs), boosted secondary headlines (`11.4px`) and hero body (`9.0px`), and added deterministic 256-color indexed PNG encoder (`color_type=3`, exact top 48 broadsheet colours + median-cut over AA blends), slashing size from `378 KB` → `165 KB`.
4. **Render 4 Final (`165,299` B, `min_pin_px=17.38`, `clipped=0`):** Inspected `crop-nz6x.png` — widened Cook Strait cleanly between NZ North & South Islands, removed `'11': -5` kerning so Pin `#11` renders two razor-distinct `1`s, and tightened 6 secondary descriptions to eliminate orphan 1-word line wraps.
5. **Render-Based Badge Audit (43/43 PASS):** Visually counted all 43 pills across `crop-top.png` (3 OFF), `crop-mid.png` (7 OFF, 2 RPT, 1 CLM), and `crop-bot.png` (19 OFF, 9 RPT, 2 CLM) → **OFFICIAL 29 · REPORTED 11 · CLAIM 3**, matching footer bar and stdout identically.
