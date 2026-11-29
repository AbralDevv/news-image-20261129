const svg=(bg:string,inner:string,w=260,h=150)=>`<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><rect width="${w}" height="${h}" fill="${bg}"/>${inner}</svg>`;
const txt=(x:number,y:number,s:string,c:string,size:number,weight=700)=>`<text x="${x}" y="${y}" fill="${c}" font-family="Noto Serif,serif" font-size="${size}" font-weight="${weight}">${s}</text>`;

export function scene(name:string):string{
switch(name){
case 'spain':{
 // horizontal bars: no overlap with the 350 circle (kept top-right, above the rows)
 const d:[string,number,string][]=[['PP',31.5,'#1f3f8a'],['PSOE',29,'#c9302c'],['Vox',18,'#2e7d32'],['OTH',21.5,'#8a8a8a']];
 const rows=[58,84,110,136];let bars='';
 d.forEach(([n,v,c],i)=>{const w=Math.round(v*4.3),y=rows[i];
  bars+=txt(8,y,n,'#3b2a08',11)+`<rect x="50" y="${y-12}" width="${w}" height="14" fill="${c}"/>`+txt(50+w+4,y-1,v+'%','#3b2a08',10,500);});
 return svg('#e8b923',`<circle cx="232" cy="24" r="20" fill="#fff5cf" stroke="#8a6a00" stroke-width="3"/>`+txt(223,29,'350','#5a4200',13)+`<path d="M186 40 l0 -14 l34 0 0 14 z" fill="#f7f2e2" stroke="#5a4200" stroke-width="2"/>`+bars);}
case 'taiwan':{
 // 101 circle lifted so it clears the KMT 11 box
 return svg('#0f8f8a',`<path d="M120 12 h34 v104 h-34 z" fill="#0b6f6b"/>`+`<path d="M158 12 l22 8 -6 26 -18 -4 z" fill="#7fd8d3"/>`+`<circle cx="60" cy="40" r="26" fill="#0b4f4a"/>`+txt(70,50,'101','#c9fbf7',14)+`<rect x="22" y="96" width="88" height="34" fill="#e9f8f6"/>`+txt(28,118,'KMT 11','#0b4f4a',15)+`<rect x="116" y="96" width="76" height="34" fill="#0b4f4a"/>`+txt(122,118,'DPP 10','#c9fbf7',15)+`<rect x="198" y="96" width="56" height="34" fill="#f2d16b"/>`+txt(204,118,'+1 IND','#5a4500',12));}
case 'hormuz':{
 return svg('#c0392b',`<circle cx="200" cy="44" r="26" fill="#f6b352"/>`+`<rect x="0" y="92" width="260" height="58" fill="#8e2b1f"/>`+`<path d="M30 92 h150 l-16 24 h-134 z" fill="#3b2a24"/><rect x="58" y="74" width="46" height="20" fill="#3b2a24"/><rect x="112" y="74" width="18" height="20" fill="#3b2a24"/>`+`<circle cx="196" cy="104" r="12" fill="#222" stroke="#f6b352" stroke-width="3"/><path d="M188 96 l-8 -8 M204 96 l8 -8 M196 88 v-8" stroke="#f6b352" stroke-width="3"/>`+txt(158,134,'MINE','#ffd9a0',14)+txt(28,120,'TANKER','#ffd9a0',12,500));}
case 'moebye':{
 return svg('#e8720c',`<circle cx="130" cy="70" r="46" fill="#ffd24a"/><circle cx="130" cy="70" r="30" fill="#fff0b0"/>`+`<path d="M0 120 l40 -26 30 12 34 -22 40 20 34 -14 42 26 v34 H0 z" fill="#7a2d05"/>`+`<path d="M60 120 l18 -30 18 30 z" fill="#a83c06"/>`+txt(88,140,'21 KILLED','#3a1200',17));}
case 'melbourne':{
 return svg('#f2d024',`<path d="M20 96 h100 v-30 h50 v60 h-150 z" fill="#5a4a05"/>`+`<path d="M150 40 l30 34 h-60 z" fill="#8a6a05"/>`+`<path d="M0 126 h260 v24 h-260 z" fill="#2f2a05"/>`+`<path d="M30 118 a60 34 0 0 1 120 0" fill="none" stroke="#8a6a05" stroke-width="12"/>`+txt(48,110,'49+','#fffbe0',20)+txt(48,132,'88','#fffbe0',14)+txt(176,128,'LANDSLIDE','#fffbe0',14));}
case 'kyiv':{
 return svg('#161b47',`<circle cx="130" cy="140" r="96" fill="#232a63"/>`+`<rect x="112" y="46" width="36" height="66" fill="#0b0f2e"/><path d="M104 46 q26 -26 52 0 z" fill="#f2d16b"/><rect x="126" y="24" width="8" height="22" fill="#f2d16b"/>`+`<path d="M20 0 l26 90 h-16 z" fill="#c9d6ff" opacity=".35"/><path d="M230 0 l-26 90 h16 z" fill="#c9d6ff" opacity=".35"/>`+`<path d="M40 34 l14 -6 12 6 -12 6 z M200 60 l14 -6 12 6 -12 6 z" fill="#e8ecff"/>`+txt(30,142,'162 DRONES','#ffe9a8',15));}
case 'jerusalem':{
 return svg('#2f8fd0',`<rect x="24" y="60" width="212" height="66" fill="#f4f0e2"/><path d="M24 60 l106 -28 106 28 z" fill="#dcd3b8"/>`+`<rect x="52" y="80" width="24" height="46" fill="#a9c4d8"/><rect x="92" y="80" width="24" height="46" fill="#a9c4d8"/><rect x="132" y="80" width="24" height="46" fill="#a9c4d8"/><rect x="172" y="80" width="24" height="46" fill="#a9c4d8"/>`+`<circle cx="216" cy="40" r="22" fill="#fff" stroke="#1d5a86" stroke-width="3"/><path d="M206 40 a10 10 0 0 1 20 0 M216 30 v20" stroke="#1d5a86" stroke-width="3" fill="none"/>`+txt(28,142,'ROTATION','#123a56',15));}
case 'la':{
 return svg('#d94f7a',`<circle cx="196" cy="46" r="30" fill="#ffd8a8"/>`+`<path d="M0 96 h44 v-30 h30 v30 h26 v-46 h34 v46 h30 v-20 h28 v20 h68 v54 H0 z" fill="#4a1a33"/>`+`<path d="M0 118 l40 12 34 -14 42 16 36 -12 48 14 60 -10" stroke="#2b0a1c" stroke-width="5" fill="none"/>`+`<path d="M22 60 q10 -18 20 0 q10 -18 20 0" stroke="#2b6b3a" stroke-width="5" fill="none"/>`+`<path d="M12 132 h60 M20 138 h40 M28 144 h24" stroke="#ffd8a8" stroke-width="2"/>`+txt(180,138,'M5.0','#fff0e0',15));}
case 'kunar':{
 return svg('#6b7d2a',`<rect x="40" y="58" width="180" height="72" fill="#d8d2b0"/><path d="M40 58 l90 -26 90 26 z" fill="#a8a074"/>`+`<rect x="70" y="86" width="30" height="30" fill="#3f4a12"/><rect x="160" y="86" width="30" height="30" fill="#3f4a12"/>`+`<path d="M126 64 l14 22 -14 22 -14 -22 z" fill="#c0392b"/><path d="M118 76 h16 v4 h-16 z M124 70 h4 v16 h-4 z" fill="#fff"/>`+`<path d="M100 134 l28 -18 28 18" stroke="#3f4a12" stroke-width="4" fill="none"/>`+txt(22,142,'10 DEAD','#243000',15));}
case 'piura':{
 return svg('#1d9fc4',`<path d="M0 104 q60 -12 120 0 t140 -6 v52 H0 z" fill="#0d6f8a"/>`+`<rect x="30" y="58" width="54" height="48" fill="#f2ecd8"/><path d="M22 58 l35 -20 35 20 z" fill="#b5352a"/>`+`<rect x="106" y="66" width="50" height="40" fill="#f2ecd8"/><path d="M100 66 l31 -18 31 18 z" fill="#b5352a"/>`+`<rect x="182" y="60" width="48" height="46" fill="#f2ecd8"/><path d="M176 60 l30 -18 30 18 z" fill="#b5352a"/>`+`<path d="M40 122 q22 -10 44 0 z" fill="#5a3a1a"/><path d="M84 122 l10 -18 v18 z" fill="#5a3a1a"/>`+txt(140,140,'143MM RAIN','#eafaff',14));}
case 'bern':{
 return svg('#c0272d',`<rect x="26" y="36" width="86" height="62" fill="#a11a20"/><path d="M69 42 v50 M44 67 h50" stroke="#fff" stroke-width="10"/>`+[0,1,2,3].map(i=>`<rect x="134" y="${30+i*24}" width="104" height="20" fill="#f7f3e8"/><path d="M140 ${40+i*24} l8 8 14 -16" stroke="#0f7a3a" stroke-width="4" fill="none"/>`).join('')+txt(26,126,'4 BALLOTS','#ffe9c9',14));}
case 'kamchatka':{
 return svg('#7a5bbf',`<path d="M40 130 l50 -96 46 96 z" fill="#4a3387"/><path d="M86 34 l-8 18 12 0 z" fill="#e8e0ff"/>`+`<path d="M150 130 l40 -70 44 70 z" fill="#5c44a0"/>`+`<circle cx="86" cy="40" r="14" fill="none" stroke="#e0d4ff" stroke-width="2"/><circle cx="86" cy="40" r="24" fill="none" stroke="#e0d4ff" stroke-width="2"/><circle cx="86" cy="40" r="34" fill="none" stroke="#e0d4ff" stroke-width="2"/>`+txt(150,142,'M6.7 DEEP','#efe8ff',14));}
case 'bologna':{
 return svg('#1f5fbf',`<rect x="0" y="86" width="260" height="64" fill="#1a4a94"/><rect x="20" y="34" width="220" height="52" fill="#2f7ad6"/><path d="M20 60 h220" stroke="#fff" stroke-width="3"/><path d="M130 34 v52" stroke="#fff" stroke-width="3"/>`+`<rect x="36" y="108" width="40" height="26" fill="#c9302c"/><rect x="40" y="112" width="32" height="6" fill="#f2d024"/>`+`<rect x="182" y="108" width="40" height="26" fill="#f7f3e8"/><rect x="186" y="112" width="12" height="18" fill="#0f7a3a"/><rect x="202" y="112" width="12" height="18" fill="#c9302c"/>`+`<circle cx="130" cy="60" r="9" fill="#f2e04a"/>`+txt(62,134,'SPAIN','#eaf2ff',13)+txt(174,134,'ITALY','#eaf2ff',13));}
}
return svg('#888','');}
