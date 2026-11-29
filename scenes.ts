// Flat vector scenes, viewBox 200x100 (slice). Deterministic, no randomness.
const S = (w: number, h: number) => `width="100%" height="100%" viewBox="0 0 200 100" preserveAspectRatio="xMidYMid slice"`;
const sv = (body: string, bg: string) => `<svg ${S(200, 100)}><rect width="200" height="100" fill="${bg}"/>${body}</svg>`;
const dots = (n: number, x0: number, y0: number, step: number, r: number, color: string) => Array.from({length: n}, (_, i) => `<circle cx="${x0 + i*step}" cy="${y0}" r="${r}" fill="${color}"/>`).join('');

export const scene: Record<string, () => string> = {
  spain: () => sv(`
    <rect x="0" y="0" width="200" height="100" fill="#f0c14b"/>
    <rect x="0" y="62" width="200" height="38" fill="#b3222f"/>
    <rect x="56" y="16" width="88" height="54" fill="#e8dcc0"/>
    <polygon points="48,16 100,2 152,16" fill="#9a8a6a"/>
    ${[0,1,2,3,4,5].map(i=>`<rect x="${62+i*14}" y="22" width="7" height="44" fill="#cbbda0"/><rect x="${58+i*14}" y="18" width="15" height="5" fill="#b3a382"/>`).join('')}
    <rect x="92" y="40" width="16" height="26" fill="#5d4b32"/>
    <rect x="34" y="58" width="30" height="22" fill="#f6efdf" stroke="#8c1b28" stroke-width="2"/>
    <rect x="39" y="52" width="20" height="7" fill="#8c1b28"/>
    <rect x="48" y="63" width="3" height="10" fill="#333"/>
    <circle cx="164" cy="52" r="7" fill="#3b2a18"/><rect x="158" y="59" width="12" height="20" fill="#2f3f6b"/>
    <circle cx="180" cy="58" r="6" fill="#3b2a18"/><rect x="175" y="64" width="11" height="16" fill="#7a2f3b"/>`, '#f0c14b'),
  taiwan: () => sv(`
    <rect width="200" height="100" fill="#0f7f8a"/>
    <rect x="0" y="0" width="200" height="100" fill="#0b6b74"/>
    <polygon points="86,74 92,20 108,18 112,74" fill="#e8f2f2"/>
    <polygon points="92,20 100,6 108,18 92,20" fill="#7fd0d6"/>
    <rect x="96" y="2" width="8" height="18" fill="#cfeff2"/><rect x="99" y="24" width="2" height="46" fill="#0b6b74"/>
    <path d="M128 22 L164 32 L156 62 L136 74 L124 52 Z" fill="#f4f7ef" stroke="#0b6b74" stroke-width="1.5"/>
    <path d="M128 22 L164 32 L150 42 Z" fill="#1f9d8a"/><path d="M136 74 L124 52 L146 58 Z" fill="#1f9d8a"/>
    <rect x="140" y="44" width="10" height="8" fill="#0b6b74"/>
    <rect x="12" y="14" width="10" height="20" fill="#f4f7ef"/><rect x="9" y="10" width="16" height="5" fill="#d9e8e4"/>`, '#0b6b74'),
  hormuz: () => sv(`
    <rect width="200" height="100" fill="#e4570f"/>
    <rect x="0" y="0" width="200" height="46" fill="#c23f16"/>
    <circle cx="150" cy="40" r="17" fill="#f7a63b"/>
    <rect x="0" y="56" width="200" height="44" fill="#8e2a2a"/>
    ${[0,1,2,3,4,5].map(i=>`<rect x="${i*36}" y="${60+((i*7)%10)}" width="16" height="3" fill="#b7452f"/>`).join('')}
    <rect x="40" y="38" width="86" height="18" fill="#22313a"/><polygon points="126,38 144,46 126,56" fill="#22313a"/>
    <rect x="40" y="30" width="22" height="9" fill="#38505c"/>
    ${[0,1,2,3,4,5,6].map(i=>`<rect x="${46+i*12}" y="42" width="8" height="5" fill="#8fb0bd"/>`).join('')}
    <circle cx="72" cy="77" r="8" fill="#141d22"/><rect x="63" y="74" width="18" height="6" fill="#141d22"/>${[0,1,2,3,4,5].map(i=>`<line x1="${68+i*2}" y1="70" x2="${66+i*2}" y2="62" stroke="#141d22" stroke-width="1.6"/>`).join('')}
    <path d="M30 84 L70 84 M152 84 L190 84" stroke="#f7a63b" stroke-width="2"/>`, '#e4570f'),
  tbilisi: () => sv(`
    <rect width="200" height="100" fill="#3a3160"/>
    <rect x="0" y="0" width="200" height="42" fill="#2b2450"/>
    <rect x="0" y="42" width="200" height="58" fill="#4a3f74"/>
    <rect x="18" y="26" width="96" height="36" fill="#5d5288"/><polygon points="66,14 120,26 66,26" fill="#7a6ea6"/>
    ${[0,1,2,3,4,5].map(i=>`<rect x="${26+i*15}" y="34" width="8" height="28" fill="#3b3364"/>`).join('')}
    <rect x="130" y="18" width="4" height="44" fill="#e8cf76"/>
    <rect x="150" y="10" width="40" height="28" fill="#1f4fa0"/>
    ${[0,1,2,4,5,6,7,8].map(i=>{const a=(i/8)*Math.PI*2;return `<circle cx="${170+9*Math.cos(a)}" cy="${24+9*Math.sin(a)}" r="2" fill="#f2d149"/>`}).join('')}
    <path d="M0 76 L30 66 L60 78 L90 68 L120 80 L150 70 L180 80 L200 72 L200 100 L0 100 Z" fill="#201c3a"/>
    ${[0,1,2,3,4,5,6,7,8,9,10].map(i=>`<circle cx="${10+i*18}" cy="${84+(i%3)*5}" r="4" fill="#141127"/>`).join('')}`, '#3a3160'),
  moebye: () => sv(`
    <rect width="200" height="100" fill="#e8721c"/>
    <rect x="0" y="0" width="200" height="40" fill="#a8370e"/>
    <polygon points="100,8 128,44 116,44 140,74 108,74 118,100 82,100 92,74 60,74 84,44 72,44" fill="#f7c948"/>
    <polygon points="100,26 116,50 108,50 122,70 100,70 100,26" fill="#fff3c4"/>
    <path d="M0 82 L34 68 L62 84 L96 70 L128 86 L166 72 L200 84 L200 100 L0 100 Z" fill="#6b2410"/>
    <rect x="140" y="58" width="30" height="16" fill="#3a1a0c"/><polygon points="136,58 155,44 174,58" fill="#2c1309"/>`, '#e8721c'),
  melbourne: () => sv(`
    <rect width="200" height="100" fill="#f2d33b"/>
    <rect x="0" y="0" width="200" height="34" fill="#e0bd25"/>
    <rect x="40" y="16" width="120" height="40" fill="#faf3d6"/><polygon points="34,16 100,0 166,16" fill="#8c7a12"/>
    ${[0,1,2,3,4,5,6,7].map(i=>`<rect x="${48+i*14}" y="24" width="8" height="32" fill="#c9b445"/>`).join('')}
    <rect x="0" y="60" width="200" height="40" fill="#6b5f10"/>
    <path d="M20 92 A80 44 0 0 1 180 92" fill="none" stroke="#faf3d6" stroke-width="7"/>
    ${[0,1,2,3,4,5,6,7,8,9].map(i=>`<circle cx="${28+i*16}" cy="${88-Math.sin(i/9*Math.PI)*30}" r="3" fill="#1f4e8c"/>`).join('')}
    <text x="100" y="90" font-size="13" font-weight="700" font-family="Noto Serif, serif" text-anchor="middle" fill="#faf3d6">49+ / 88</text>`, '#f2d33b'),
kyiv: () => sv(`
    <circle cx="28" cy="20" r="9" fill="#e8e2b8" opacity="0.75"/>
    ${[62,92,122].map(x=>`<polygon points="${x},22 ${x+10},54 ${x},42 ${x-10},54" fill="#f2c14a"/>`).join('')}
    <rect x="40" y="54" width="120" height="46" fill="#252a5c"/>
    <rect x="92" y="64" width="12" height="36" fill="#12132e"/><polygon points="88,64 98,48 108,64" fill="#f2c14a"/>
    ${[0,1,2].map(i=>`<path d="M${14+i*30} 100 Q${22+i*30} 74 ${30+i*30} 100 Z" fill="#2e346e"/>`).join('')}
    <rect x="0" y="88" width="200" height="12" fill="#101127"/>
    <circle cx="150" cy="18" r="4" fill="#8fd6ff"/><path d="M136 18 L164 18" stroke="#8fd6ff" stroke-width="1.4"/>${dots(3, 16, 16, 14, 3, '#e05a4a')}
    <path d="M140 2 L178 42 M178 2 L140 42" stroke="#bfe6ff" stroke-width="1.1" opacity="0.55"/>`, '#1a1d44'),
  jerusalem: () => sv(`
    <rect width="200" height="100" fill="#3fa8dd"/>
    <rect x="0" y="0" width="200" height="52" fill="#2f95cb"/>
    <rect x="20" y="22" width="160" height="34" fill="#f2ecdc"/>
    <rect x="12" y="16" width="176" height="8" fill="#e2d9c4"/>
    ${[0,1,2,3,4,5,6,7,8].map(i=>`<rect x="${26+i*18}" y="26" width="9" height="30" fill="#c9bfa8"/>`).join('')}
    <rect x="76" y="6" width="48" height="14" fill="#f7f3e6"/><polygon points="72,6 100,-2 128,6" fill="#d8cfb6"/>
    <rect x="0" y="56" width="200" height="44" fill="#6fae7c"/>
    <circle cx="100" cy="76" r="20" fill="#f7f3e6" stroke="#1f4e8c" stroke-width="3"/>
    <path d="M100 56 A20 20 0 0 1 100 96" fill="#1f4e8c" opacity="0.25"/>
    <path d="M100 62 L100 90 M88 76 L112 76" stroke="#1f4e8c" stroke-width="3"/>
    <path d="M84 70 A16 16 0 0 1 116 70" fill="none" stroke="#1f4e8c" stroke-width="2.5"/>`, '#3fa8dd'),
  laquake: () => sv(`
    <rect width="200" height="100" fill="#e0567a"/>
    <rect x="0" y="0" width="200" height="56" fill="#f0708f"/>
    <circle cx="40" cy="34" r="16" fill="#fbbf5c"/>
    <rect x="0" y="56" width="200" height="44" fill="#7a2b4a"/>
    ${[[26,30,12,34],[42,18,14,46],[60,38,10,26],[74,24,13,40],[90,44,9,20],[116,20,16,48],[136,36,12,32],[152,26,14,42]].map(([x,y,w,h])=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#4b1a33"/>`).join('')}
    <path d="M118 66 L124 54 L128 64 L134 50 L138 64 L142 52" stroke="#f6e7a1" stroke-width="2" fill="none"/>
    <rect x="150" y="60" width="3" height="30" fill="#2f1020"/><path d="M153 60 Q162 48 170 60 M162 60 L162 46" stroke="#2f1020" stroke-width="3" fill="none"/>
    <path d="M0 82 L20 78 L34 88 L52 80 L70 90 L90 82 L108 92 L128 84 L148 92 L168 82 L186 90 L200 84 L200 100 L0 100 Z" fill="#4b1a33" stroke="#f6e7a1" stroke-width="1.4"/>`, '#e0567a'),
  kunar: () => sv(`
    <rect width="200" height="100" fill="#7d9b4e"/>
    <rect x="0" y="0" width="200" height="40" fill="#6b8941"/>
    <rect x="34" y="24" width="132" height="46" fill="#cdc9ae"/>
    <polygon points="26,24 100,2 174,24" fill="#8e8a6d"/>
    ${[0,1,2,3,4,5,6,7].map(i=>`<rect x="${42+i*16}" y="34" width="9" height="24" fill="#41718a"/>`).join('')}
    <path d="M96 70 L96 30 L108 34 L108 70" fill="#a8a487"/>
    <path d="M262 34" fill="none"/>
    <path d="M82 30 L120 44 M120 30 L84 46" stroke="#8e8a6d" stroke-width="4"/>
    <rect x="0" y="70" width="200" height="30" fill="#5c7a36"/>
    <rect x="146" y="52" width="26" height="26" fill="#f6f2e4"/><rect x="157" y="44" width="4" height="10" fill="#c0392b"/><rect x="153" y="52" width="12" height="10" fill="#c0392b"/>`, '#7d9b4e'),
  piura: () => sv(`
    <rect width="200" height="100" fill="#2a9fc4"/>
    <rect x="0" y="0" width="200" height="48" fill="#54bcd8"/>
    <rect x="0" y="48" width="200" height="52" fill="#1b7fa3"/>
    ${[[12,34,34,26],[52,26,40,34],[100,38,30,22],[136,28,44,32]].map(([x,y,w,h])=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#e8e4d8"/>`).join('')}
    ${[[12,34,34,26],[52,26,40,34],[100,38,30,22],[136,28,44,32]].map(([x,y,w])=>`<polygon points="${x},${y} ${x+w/2},${y-10} ${x+w},${y}" fill="#a8452b"/>`).join('')}
    ${[0,1,2,3,4,5,6,7,8,9,10,11].map(i=>`<line x1="${i*18}" y1="62" x2="${i*18+14}" y2="62" stroke="#8fd6e8" stroke-width="2"/>`).join('')}
    <path d="M0 70 Q50 62 100 70 Q150 78 200 70 L200 82 Q150 90 100 82 Q50 74 0 82 Z" fill="#125d7a"/>
    <path d="M118 62 L150 62 L146 70 L122 70 Z" fill="#8c3b1f"/><rect x="130" y="48" width="3" height="14" fill="#5a2512"/>`, '#2a9fc4'),
  bern: () => sv(`
    <rect width="200" height="100" fill="#c8102e"/>
    <rect x="0" y="0" width="200" height="100" fill="#a80d26"/>
    <rect x="78" y="10" width="44" height="44" fill="#c8102e"/><rect x="92" y="16" width="16" height="32" fill="#f6f2e4"/><rect x="84" y="24" width="32" height="16" fill="#f6f2e4"/>
    ${[0,1,2,3].map(i=>`<rect x="${20+i*44}" y="64" width="34" height="28" fill="#f6f2e4" stroke="#7a0a1c" stroke-width="2"/><path d="M${26+i*44} 78 L${32+i*44} 84 L${46+i*44} 70" stroke="#0f5c3a" stroke-width="3" fill="none"/>`).join('')}`, '#c8102e'),
  kamchatka: () => sv(`
    <rect width="200" height="100" fill="#8f7ad0"/>
    <rect x="0" y="0" width="200" height="52" fill="#a991e0"/>
    <polygon points="58,100 100,20 142,100" fill="#6a52a8"/>
    <polygon points="92,34 100,20 108,34 102,42 96,42" fill="#f2e7c8"/>
    <path d="M96 18 Q84 6 96 0 Q112 6 104 18" fill="#d9cbf0"/>
    <path d="M104 18 Q118 4 130 12 Q120 20 106 24" fill="#cdbde8"/>
    <rect x="0" y="64" width="200" height="36" fill="#3f6fa8"/>
    <path d="M0 72 Q30 62 60 74 Q90 84 120 72 Q150 60 200 74 L200 100 L0 100 Z" fill="#2f5a8c"/>
    <path d="M150 58 Q166 64 178 58 Q192 52 200 58" stroke="#f2e7c8" stroke-width="2.4" fill="none"/>
    <path d="M14 88 L30 88 L36 78 L42 96 L48 84 L54 88 L86 88" stroke="#f7f2d8" stroke-width="2" fill="none"/>`, '#8f7ad0'),
  tennis: () => sv(`
    <rect width="200" height="100" fill="#1f5fbf"/>
    <rect x="0" y="0" width="200" height="100" fill="#2a6fd2"/>
    <rect x="16" y="12" width="168" height="76" fill="none" stroke="#f6f2e4" stroke-width="2"/>
    <rect x="30" y="20" width="140" height="60" fill="none" stroke="#f6f2e4" stroke-width="1.5"/>
    <rect x="16" y="12" width="84" height="76" fill="#c8102e" opacity="0.55"/>
    <rect x="100" y="12" width="84" height="76" fill="#0f7a3d" opacity="0.55"/>
    <line x1="100" y1="12" x2="100" y2="88" stroke="#f6f2e4" stroke-width="2"/>
    <path d="M24 12 L48 12 L24 34 Z" fill="#f2d149"/>`, '#2a6fd2'),
};

