/* Layered editorial SVG scenes. Deterministic strings only. */

type SceneFn = () => string;

function frame(inner: string, id: string): string {
  return `<svg viewBox="0 0 400 170" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
<defs><linearGradient id="sky${id}" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#c9d6d8"/><stop offset="1" stop-color="#eadfc4"/>
</linearGradient></defs>
${inner}
</svg>`;
}

function ballot(): string {
  return `<rect width="400" height="170" fill="url(#skyA)"/>
<circle cx="338" cy="38" r="23" fill="#e8cf8e" opacity="0.55"/>
<path d="M0 132 H400 V170 H0 Z" fill="#d8c9a6"/>
<g fill="#7c8a8b" opacity="0.55">
 <rect x="10" y="88" width="46" height="44"/><rect x="64" y="76" width="36" height="56"/>
 <rect x="108" y="94" width="44" height="38"/><rect x="308" y="82" width="42" height="50"/>
 <rect x="360" y="96" width="34" height="36"/>
</g>
<g fill="#252c30">
 <rect x="166" y="64" width="70" height="9"/>
 <path d="M158 73 H242 L236 139 H164 Z"/>
 <path d="M164 73 L178 51 H228 L242 73 Z" fill="#39444a"/>
 <rect x="181" y="53" width="44" height="5" fill="#e4d9bd"/>
 <rect x="193" y="88" width="16" height="36" fill="#e4d9bd"/>
 <path d="M180 126 l20 11 22-24 -7-7 -16 17 -10-6 z" fill="#b23b32"/>
</g>
<g fill="#4b5556"><circle cx="278" cy="118" r="8"/><rect x="272" y="126" width="12" height="22"/>
 <path d="M269 138 l-8 17 h6 l9-15z M279 138 l9 17 h-6 l-10-15z"/></g>
<path d="M0 152 H400" stroke="#9d8d6e" stroke-width="2"/>`;
}

function nuclear(): string {
  return `<rect width="400" height="170" fill="url(#skyA)"/>
<path d="M0 134 H400 V170 H0 Z" fill="#c9c4ab"/>
<g fill="#44525a"><path d="M28 132 L40 54 L86 54 L98 132 Z"/><path d="M126 132 L135 68 L173 68 L182 132 Z"/></g>
<g fill="#e2d6ba" opacity="0.7"><ellipse cx="63" cy="46" rx="18" ry="7"/><ellipse cx="42" cy="32" rx="12" ry="6"/>
 <ellipse cx="154" cy="59" rx="13" ry="5"/></g>
<g stroke="#b23b32" fill="none" stroke-width="3"><circle cx="63" cy="93" r="14"/><path d="M63 79 v28 M49 93 h28"/></g>
<g fill="#273336">
 <rect x="212" y="120" width="9" height="32"/><rect x="232" y="104" width="9" height="48"/>
 <rect x="252" y="88" width="9" height="64"/><rect x="272" y="66" width="9" height="86"/>
 <rect x="292" y="82" width="9" height="70"/><rect x="312" y="108" width="9" height="44"/>
 <rect x="332" y="122" width="9" height="30"/>
</g>
<path d="M207 152 H345" stroke="#8b7f65" stroke-width="2"/>
<text x="272" y="60" font-family="Noto Sans" font-size="11" fill="#b23b32" text-anchor="middle">62% YES</text>`;
}

function tanker(): string {
  return `<rect width="400" height="170" fill="#cfd4cb"/>
<path d="M0 106 Q60 96 120 106 T240 106 T400 102 V170 H0 Z" fill="#526c70"/>
<g fill="#27343a"><path d="M74 110 l14 26 h202 l18-26 z"/><rect x="98" y="88" width="150" height="22"/>
 <rect x="246" y="68" width="34" height="42"/><rect x="120" y="66" width="26" height="22"/></g>
<g fill="#dfd2b8" opacity="0.85"><rect x="106" y="92" width="130" height="5"/></g>
<path d="M254 66 q-10-24 4-38 q16 16 6 38z" fill="#c45a2e"/>
<path d="M266 62 q-6-30 12-48 q10 26-4 48z" fill="#e09a3e"/>
<path d="M280 58 q2-18 14-26 q0 20-8 28z" fill="#5b5142" opacity="0.7"/>
<g stroke="#33474b" stroke-width="2" fill="none" opacity="0.65">
 <path d="M0 124 q40-5 80 0 M100 132 q60-6 120 0 M260 128 q60-5 140 0"/></g>
<circle cx="350" cy="34" r="9" fill="none" stroke="#b23b32" stroke-width="2"/>
<path d="M350 25 v18 M341 34 h18" stroke="#b23b32" stroke-width="2"/>`;
}

function parliament(): string {
  return `<rect width="400" height="170" fill="url(#skyA)"/>
<path d="M0 142 H400 V170 H0 Z" fill="#d6c9a8"/>
<g fill="#3b4648"><rect x="28" y="42" width="344" height="12"/>
 <rect x="40" y="54" width="14" height="88"/><rect x="94" y="54" width="14" height="88"/>
 <rect x="148" y="54" width="14" height="88"/><rect x="238" y="54" width="14" height="88"/>
 <rect x="292" y="54" width="14" height="88"/><rect x="346" y="54" width="14" height="88"/>
 <rect x="188" y="66" width="24" height="76"/></g>
<path d="M28 42 q172-38 344 0z" fill="#8e3b35"/>
<g fill="#b23b32"><circle cx="62" cy="105" r="5"/><circle cx="78" cy="105" r="5"/><circle cx="94" cy="105" r="5"/></g>
<g fill="#3c5a72"><circle cx="306" cy="105" r="5"/><circle cx="322" cy="105" r="5"/><circle cx="338" cy="105" r="5"/></g>
<g fill="#4e5a5b"><circle cx="196" cy="122" r="5"/><circle cx="210" cy="122" r="5"/></g>
<path d="M0 148 H400" stroke="#988b6b" stroke-width="2"/>`;
}

function grid(): string {
  return `<rect width="400" height="170" fill="#d7d4c6"/>
<g stroke="#42545a" stroke-width="1" opacity="0.45">
 <path d="M0 40 H400 M0 80 H400 M0 120 H400 M60 0 V170 M120 0 V170 M180 0 V170 M240 0 V170 M300 0 V170 M360 0 V170"/></g>
<g fill="#243137">
 <rect x="24" y="132" width="12" height="20"/><rect x="44" y="122" width="12" height="30"/>
 <rect x="64" y="106" width="12" height="46"/><rect x="84" y="92" width="12" height="60"/>
 <rect x="104" y="70" width="12" height="82"/><rect x="124" y="56" width="12" height="96"/>
 <rect x="144" y="76" width="12" height="76"/><rect x="164" y="102" width="12" height="50"/>
 <rect x="184" y="118" width="12" height="34"/><rect x="204" y="128" width="12" height="24"/></g>
<g fill="#b23b32"><rect x="228" y="116" width="12" height="36"/><rect x="248" y="98" width="12" height="54"/>
 <rect x="268" y="82" width="12" height="70"/></g>
<g fill="#42545a"><rect x="292" y="112" width="12" height="40"/><rect x="312" y="94" width="12" height="58"/>
 <rect x="332" y="110" width="12" height="42"/><rect x="352" y="126" width="12" height="26"/></g>
<path d="M20 152 H380" stroke="#27343a" stroke-width="2"/>
<path d="M224 76 l20-16 16 10 22-30" stroke="#b23b32" stroke-width="2" fill="none"/>`;
}

function mountains(water: boolean): string {
  return `<rect width="400" height="170" fill="url(#skyA)"/>
<path d="M0 130 L72 52 L128 110 L190 38 L276 124 L334 68 L400 132 V170 H0 Z" fill="#6f7d7b"/>
<path d="M190 38 L214 68 L204 74 L190 64 L176 72 L166 66 Z" fill="#eae3d0"/>
<path d="M72 52 L92 76 L82 80 L72 73 L62 78 L54 72 Z" fill="#eae3d0"/>
${water ? `<path d="M0 134 Q60 128 120 134 T240 134 T400 130 V170 H0 Z" fill="#47666e"/>
<g stroke="#d9d2b9" fill="none" opacity="0.6"><path d="M20 148 h60 M120 154 h70 M250 146 h90"/></g>` : `<path d="M0 136 H400 V170 H0 Z" fill="#c3b99d"/>`}
<g stroke="#b23b32" fill="none" stroke-width="2"><path d="M170 64 l22 22 -12 12 -14-14"/><path d="M182 76 l-16 18"/></g>
<circle cx="184" cy="100" r="14" fill="none" stroke="#b23b32" stroke-width="2" opacity="0.75"/>`;
}

function rocket(): string {
  return `<rect width="400" height="170" fill="#1e2c38"/>
<g fill="#dcd6c2" opacity="0.8"><circle cx="38" cy="28" r="1.5"/><circle cx="92" cy="56" r="1"/>
 <circle cx="342" cy="30" r="1.5"/><circle cx="300" cy="74" r="1"/><circle cx="156" cy="22" r="1"/><circle cx="252" cy="44" r="1"/></g>
<path d="M0 158 Q100 132 200 158 T400 156 V170 H0 Z" fill="#4b5c62"/>
<g transform="rotate(28 200 90)">
 <path d="M188 42 q12-16 24 0 l-4 72 h-16z" fill="#e6e0cf"/>
 <path d="M196 30 q4-8 8 0 v10 h-8z" fill="#b23b32"/>
 <path d="M188 100 l-12 22 12-6z M212 100 l12 22 -12-6z" fill="#b23b32"/>
 <path d="M192 114 q8 32 16 0 l-8 12z" fill="#e7a447"/>
</g>
<g stroke="#d9d3bf" stroke-width="1" opacity="0.5"><path d="M26 130 h90 M286 142 h92"/></g>`;
}

function tennis(): string {
  return `<rect width="400" height="170" fill="#b7c4b5"/>
<path d="M0 28 H400 V142 H0 Z" fill="#486b62"/>
<path d="M22 34 H378 V136 H22 Z" fill="none" stroke="#e6e0cc" stroke-width="2"/>
<path d="M200 34 V136 M22 85 H378" stroke="#e6e0cc" stroke-width="2"/>
<g fill="#26343a"><circle cx="112" cy="72" r="9"/><circle cx="288" cy="98" r="9"/></g>
<path d="M112 79 l-8 40 M288 105 l10 32" stroke="#26343a" stroke-width="4"/>
<path d="M122 68 l36-14 -4 10z M278 102 l-34 12 4-10z" fill="#c7bda3" stroke="#26343a" stroke-width="2"/>
<circle cx="200" cy="84" r="6" fill="#e4d870" stroke="#f2eedb" stroke-width="1"/>
<path d="M200 44 q-8-22 8-30" stroke="#b23b32" stroke-width="2" fill="none"/>`;
}

function barrel(): string {
  return `<rect width="400" height="170" fill="url(#skyA)"/>
<path d="M0 142 H400 V170 H0 Z" fill="#c1b99b"/>
<g fill="#354449"><rect x="46" y="54" width="58" height="88"/>
 <rect x="118" y="76" width="54" height="66"/><rect x="286" y="66" width="62" height="76"/></g>
<g fill="#b23b32"><path d="M58 54 q22-24 34 0z"/><path d="M300 66 q16-18 34 0z"/></g>
<g fill="#26343a"><circle cx="214" cy="120" r="10"/><rect x="208" y="130" width="12" height="22"/>
 <path d="M206 142 l-10 14 h6 l9-12z M220 142 l10 14 h-6 l-9-12z"/></g>
<g stroke="#b23b32" stroke-width="2" fill="none"><path d="M214 106 l16-18 M234 84 l-8-12"/></g>
<g fill="#5a6a69"><rect x="170" y="138" width="30" height="4"/><rect x="248" y="148" width="42" height="4"/></g>`;
}

function ballotBoxes(): string {
  return `<rect width="400" height="170" fill="url(#skyA)"/>
<path d="M0 142 H400 V170 H0 Z" fill="#c7bda0"/>
<g fill="#3a484c"><rect x="30" y="86" width="80" height="56"/>
 <rect x="126" y="96" width="72" height="46"/><rect x="294" y="88" width="80" height="54"/></g>
<g fill="#b23b32"><path d="M30 86 h80 l-10-12 h-60z"/><path d="M294 88 h80 l-10-12 h-60z"/></g>
<g fill="#e6dec8"><rect x="62" y="106" width="18" height="14"/><rect x="320" y="106" width="18" height="14"/></g>
<g fill="#253238"><circle cx="228" cy="122" r="9"/><rect x="222" y="131" width="12" height="21"/></g>
<path d="M212 106 l16-14 16 14" fill="none" stroke="#b23b32" stroke-width="2"/>`;
}

function seaRescue(): string {
  return `<rect width="400" height="170" fill="#c7d3d2"/>
<path d="M0 92 Q60 82 120 92 T240 92 T400 86 V170 H0 Z" fill="#4b6b73"/>
<g stroke="#d8d2bb" fill="none" opacity="0.55"><path d="M0 116 q40-6 80 0 M110 132 q50-7 100 0 M260 122 q60-6 120 0"/></g>
<g fill="#d7d0bc"><path d="M148 100 l86 0 -14 22 -58 0z"/><path d="M180 100 v-18 h30 v18z"/></g>
<g fill="#b23b32"><path d="M160 96 q20-14 32 0z"/></g>
<g fill="#253238"><circle cx="92" cy="78" r="7"/><rect x="87" y="85" width="10" height="22"/></g>
<path d="M104 92 l44 6" stroke="#253238" stroke-width="2"/>`;
}

function city(): string {
  return `<rect width="400" height="170" fill="url(#skyA)"/>
<g fill="#47565a"><rect x="20" y="78" width="40" height="64"/>
 <rect x="68" y="58" width="34" height="84"/><rect x="110" y="88" width="52" height="54"/>
 <rect x="172" y="48" width="30" height="94"/><rect x="212" y="72" width="44" height="70"/>
 <rect x="266" y="60" width="36" height="82"/><rect x="312" y="90" width="66" height="52"/></g>
<g fill="#dfd6bd" opacity="0.7"><rect x="28" y="88" width="5" height="7"/><rect x="42" y="88" width="5" height="7"/>
 <rect x="78" y="70" width="5" height="7"/><rect x="92" y="70" width="5" height="7"/>
 <rect x="182" y="60" width="5" height="7"/><rect x="274" y="72" width="5" height="7"/></g>
<path d="M0 146 H400 V170 H0 Z" fill="#c0b79a"/>
<g fill="#b23b32"><circle cx="124" cy="124" r="4"/><circle cx="232" cy="110" r="4"/></g>`;
}

export const SCENES: Record<string, SceneFn> = {
  ballot, nuclear, tanker, parliament, grid, mountains: () => mountains(false),
  flood: () => mountains(true), rocket, tennis, barrel, ballotBoxes, seaRescue, city
};

export function scene(name: string): string {
  const fn = SCENES[name] || city;
  return frame(fn(), 'A');
}
