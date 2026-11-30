type S = (w: number, h: number) => string;
const sv = (w: number, h: number, inner: string) => `<svg viewBox="0 0 ${w} ${h}" width="100%" height="100%" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
const col = (x: number, y: number, h: number, c: string) => `<rect x="${x}" y="${y}" width="4" height="${h}" fill="${c}"/>`;
const bars = (n: number, x0: number, dx: number, y: number, h: number, c: string) =>
  Array.from({ length: n }, (_v, i) => col(x0 + i * dx, y, h, c)).join('');

export const SCENES: Record<string, S> = {
  spain: (w, h) => sv(w, h, `
<rect width="${w}" height="${h}" fill="#b8252c"/>
<rect y="${h * 0.6}" width="${w}" height="${h * 0.4}" fill="#7d1620"/>
<circle cx="${w * 0.12}" cy="${h * 0.16}" r="${h * 0.09}" fill="#f5c94a"/>
<path d="M${w * 0.18} ${h * 0.36} L${w * 0.5} ${h * 0.08} L${w * 0.82} ${h * 0.36} Z" fill="#e6c48d"/>
<rect x="${w * 0.18}" y="${h * 0.34}" width="${w * 0.64}" height="${h * 0.34}" fill="#f0d6a8"/>
${bars(6, w * 0.22, w * 0.098, h * 0.37, h * 0.28, '#e8ddc8')}
<rect x="${w * 0.36}" y="${h * 0.66}" width="${w * 0.28}" height="${h * 0.26}" fill="#20222a"/>
<rect x="${w * 0.375}" y="${h * 0.68}" width="${w * 0.25}" height="${h * 0.07}" fill="#f5c94a"/>
<rect x="${w * 0.44}" y="${h * 0.68}" width="${w * 0.11}" height="${h * 0.09}" fill="#b8252c"/>
<rect x="${w * 0.47}" y="${h * 0.75}" width="${w * 0.06}" height="${h * 0.09}" fill="#f7f3e6"/>
<circle cx="${w * 0.78}" cy="${h * 0.78}" r="${h * 0.07}" fill="#f7f3e6"/>
<circle cx="${w * 0.9}" cy="${h * 0.86}" r="${h * 0.06}" fill="#f7f3e6"/>
`),

  taiwan: (w, h) => sv(w, h, `
<rect width="${w}" height="${h}" fill="#0d7a72"/>
<rect y="${h * 0.72}" width="${w}" height="${h * 0.28}" fill="#095a55"/>
${[0, 1, 2, 3].map(i => `<rect x="${w * (0.52 + i * 0.045)}" y="${h * (0.12 + i * 0.085)}" width="${w * 0.09}" height="${h * 0.13}" fill="#e8f4f1"/>`).join('')}
<rect x="${w * 0.63}" y="${h * 0.03}" width="${w * 0.025}" height="${h * 0.15}" fill="#e8f4f1"/>
<path d="M${w * 0.06} ${h * 0.55} Q${w * 0.19} ${h * 0.3} ${w * 0.34} ${h * 0.5} Q${w * 0.24} ${h * 0.74} ${w * 0.06} ${h * 0.55} Z" fill="#7fd8cc"/>
<path d="M${w * 0.09} ${h * 0.53} Q${w * 0.19} ${h * 0.4} ${w * 0.3} ${h * 0.52} Q${w * 0.19} ${h * 0.63} ${w * 0.09} ${h * 0.53} Z" fill="#0b6b63"/>
<text x="${w * 0.2}" y="${h * 0.57}" font-family="Noto Serif, serif" font-size="${h * 0.11}" font-weight="bold" fill="#e8f4f1" text-anchor="middle">11-10</text>
`),

  hormuz: (w, h) => sv(w, h, `
<rect width="${w}" height="${h}" fill="#c2410c"/>
<rect y="${h * 0.5}" width="${w}" height="${h * 0.5}" fill="#7c2d12"/>
<circle cx="${w * 0.74}" cy="${h * 0.4}" r="${h * 0.16}" fill="#fbbf24"/>
<path d="M0 ${h * 0.62} Q${w * 0.3} ${h * 0.56} ${w * 0.6} ${h * 0.64} T${w} ${h * 0.62} L${w} ${h} L0 ${h} Z" fill="#9a3412"/>
<rect x="${w * 0.08}" y="${h * 0.5}" width="${w * 0.44}" height="${h * 0.13}" fill="#1c1917"/>
<rect x="${w * 0.34}" y="${h * 0.38}" width="${w * 0.11}" height="${h * 0.12}" fill="#1c1917"/>
<rect x="${w * 0.47}" y="${h * 0.55}" width="${w * 0.02}" height="${h * 0.16}" fill="#1c1917"/>
<circle cx="${w * 0.64}" cy="${h * 0.76}" r="${h * 0.075}" fill="#292524"/>
${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<rect x="${(w * 0.64 - w * 0.012).toFixed(1)}" y="${(h * 0.62).toFixed(1)}" width="${(w * 0.03).toFixed(1)}" height="${(h * 0.018).toFixed(1)}" transform="rotate(${i * 45} ${w * 0.64} ${h * 0.76})" fill="#292524"/>`).join('')}
<circle cx="${w * 0.26}" cy="${h * 0.88}" r="${h * 0.05}" fill="#fbbf24"/>
`),

  tbilisi: (w, h) => sv(w, h, `
<rect width="${w}" height="${h}" fill="#4338ca"/>
<rect y="${h * 0.55}" width="${w}" height="${h * 0.45}" fill="#312e81"/>
<rect x="${w * 0.06}" y="${h * 0.3}" width="${w * 0.88}" height="${h * 0.26}" fill="#1e1b4b"/>
${bars(7, w * 0.1, w * 0.12, h * 0.33, h * 0.2, '#4c46a8')}
<rect x="${w * 0.44}" y="${h * 0.4}" width="${w * 0.12}" height="${h * 0.16}" fill="#facc15"/>
<rect x="${w * 0.15}" y="${h * 0.5}" width="${w * 0.03}" height="${h * 0.34}" fill="#e5e7eb"/>
<rect x="${w * 0.15}" y="${h * 0.5}" width="${w * 0.2}" height="${h * 0.12}" fill="#2563eb"/>
${[0, 1, 2, 3, 4, 5].map(i => `<circle cx="${w * (0.185 + (i % 3) * 0.05)}" cy="${h * (0.53 + Math.floor(i / 3) * 0.05)}" r="${h * 0.011}" fill="#facc15"/>`).join('')}
${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => `<circle cx="${w * (0.32 + (i % 5) * 0.13)}" cy="${h * (0.8 + Math.floor(i / 5) * 0.1)}" r="${h * 0.05}" fill="#1e1b4b"/>`).join('')}
`),

  moebye: (w, h) => sv(w, h, `
<rect width="${w}" height="${h}" fill="#7c1d1d"/>
<path d="M${w * 0.5} ${h * 0.12} L${w * 0.8} ${h * 0.62} L${w * 0.2} ${h * 0.62} Z" fill="#f97316"/>
<path d="M${w * 0.5} ${h * 0.3} L${w * 0.7} ${h * 0.62} L${w * 0.3} ${h * 0.62} Z" fill="#fde047"/>
<path d="M${w * 0.5} ${h * 0.45} L${w * 0.61} ${h * 0.62} L${w * 0.39} ${h * 0.62} Z" fill="#fef9c3"/>
<rect y="${h * 0.62}" width="${w}" height="${h * 0.38}" fill="#450a0a"/>
<path d="M${w * 0.06} ${h * 0.62} L${w * 0.24} ${h * 0.4} L${w * 0.32} ${h * 0.62} Z" fill="#3f0f0f"/>
<path d="M${w * 0.68} ${h * 0.62} L${w * 0.8} ${h * 0.36} L${w * 0.92} ${h * 0.62} Z" fill="#3f0f0f"/>
`),

  melbourne: (w, h) => sv(w, h, `
<rect width="${w}" height="${h}" fill="#fde047"/>
<rect y="${h * 0.72}" width="${w}" height="${h * 0.28}" fill="#eab308"/>
<rect x="${w * 0.12}" y="${h * 0.28}" width="${w * 0.76}" height="${h * 0.28}" fill="#1c1917"/>
<path d="M${w * 0.1} ${h * 0.28} L${w * 0.5} ${h * 0.06} L${w * 0.9} ${h * 0.28} Z" fill="#292524"/>
${bars(7, w * 0.16, w * 0.11, h * 0.3, h * 0.24, '#44403c')}
<path d="M${w * 0.26} ${h * 0.74} A${w * 0.24} ${h * 0.18} 0 0 1 ${w * 0.74} ${h * 0.74} Z" fill="#1c1917"/>
${bars(4, w * 0.38, w * 0.08, h * 0.64, h * 0.08, '#fde047')}
<text x="${w * 0.5}" y="${h * 0.96}" font-family="Noto Serif, serif" font-size="${h * 0.13}" font-weight="bold" fill="#1c1917" text-anchor="middle">49+ / 88</text>
`),

  kyiv: (w, h) => sv(w, h, `
<rect width="${w}" height="${h}" fill="#141b33"/>
${[0, 1, 2].map(i => `<path d="M${w * (0.16 + i * 0.28)} ${h * 0.74} L${w * (0.24 + i * 0.28)} ${h * 0.34} L${w * (0.32 + i * 0.28)} ${h * 0.74} Z" fill="#fbbf24"/>`).join('')}
${[0, 1, 2].map(i => `<rect x="${w * (0.16 + i * 0.28)}" y="${h * 0.54}" width="${w * 0.16}" height="${h * 0.2}" fill="#1e2a4a"/>`).join('')}
<rect x="${w * 0.04}" y="${h * 0.72}" width="${w * 0.92}" height="${h * 0.09}" fill="#0b1226"/>
<path d="M${w * 0.04} ${h * 0.3} L${w} ${h * 0.02} L${w} ${h * 0.13} L${w * 0.04} ${h * 0.41} Z" fill="#7dd3fc" opacity="0.3"/>
<path d="M${w * 0.28} ${h * 0.2} L${w * 0.6} ${h * 0.02} L${w * 0.65} ${h * 0.1} L${w * 0.33} ${h * 0.28} Z" fill="#7dd3fc" opacity="0.24"/>
<circle cx="${w * 0.78}" cy="${h * 0.2}" r="${h * 0.045}" fill="#fb7185"/>
<circle cx="${w * 0.5}" cy="${h * 0.15}" r="${h * 0.035}" fill="#fb7185"/>
<path d="M${w * 0.4} ${h * 0.3} l${w * 0.07} 0 l-${w * 0.035} ${h * 0.035} Z" fill="#e2e8f0"/>
<path d="M${w * 0.62} ${h * 0.24} l${w * 0.07} 0 l-${w * 0.035} ${h * 0.035} Z" fill="#e2e8f0"/>
`),

  jerusalem: (w, h) => sv(w, h, `
<rect width="${w}" height="${h}" fill="#0ea5e9"/>
<rect y="${h * 0.72}" width="${w}" height="${h * 0.28}" fill="#0369a1"/>
<rect x="${w * 0.1}" y="${h * 0.32}" width="${w * 0.8}" height="${h * 0.42}" fill="#e0f2fe"/>
<rect x="${w * 0.1}" y="${h * 0.26}" width="${w * 0.8}" height="${h * 0.07}" fill="#bae6fd"/>
${bars(8, w * 0.14, w * 0.1, h * 0.34, h * 0.38, '#7dd3fc')}
<circle cx="${w * 0.5}" cy="${h * 0.17}" r="${h * 0.09}" fill="#fbbf24"/>
<path d="M${w * 0.42} ${h * 0.17} a${w * 0.08} ${h * 0.08} 0 0 1 ${w * 0.16} 0" stroke="#0369a1" stroke-width="3" fill="none"/>
`),

  laquake: (w, h) => sv(w, h, `
<rect width="${w}" height="${h}" fill="#f43f5e"/>
<rect y="${h * 0.6}" width="${w}" height="${h * 0.4}" fill="#be123c"/>
<circle cx="${w * 0.8}" cy="${h * 0.26}" r="${h * 0.14}" fill="#fde68a"/>
${[0, 1, 2, 3, 4].map(i => `<rect x="${w * (0.06 + i * 0.11)}" y="${h * (0.34 + (i % 2) * 0.06)}" width="${w * 0.09}" height="${h * (0.34 - (i % 2) * 0.06)}" fill="#881337"/>`).join('')}
<path d="M${w * 0.64} ${h * 0.66} L${w * 0.7} ${h * 0.28} M${w * 0.7} ${h * 0.28} L${w * 0.62} ${h * 0.34} M${w * 0.7} ${h * 0.28} L${w * 0.8} ${h * 0.32}" stroke="#4c0519" stroke-width="4" fill="none"/>
<path d="M${w * 0.04} ${h * 0.84} l${w * 0.09} ${-h * 0.08} l${w * 0.09} ${h * 0.08} l${w * 0.09} ${-h * 0.08} l${w * 0.09} ${h * 0.08} l${w * 0.09} ${-h * 0.08} l${w * 0.09} ${h * 0.08} l${w * 0.09} ${-h * 0.08}" stroke="#fde68a" stroke-width="3" fill="none"/>
`),

  kunar: (w, h) => sv(w, h, `
<rect width="${w}" height="${h}" fill="#4d7c0f"/>
<rect y="${h * 0.74}" width="${w}" height="${h * 0.26}" fill="#3f6212"/>
<rect x="${w * 0.16}" y="${h * 0.3}" width="${w * 0.68}" height="${h * 0.44}" fill="#ecfccb"/>
<path d="M${w * 0.14} ${h * 0.3} L${w * 0.5} ${h * 0.1} L${w * 0.86} ${h * 0.3} Z" fill="#365314"/>
<path d="M${w * 0.5} ${h * 0.34} l${w * 0.05} ${h * 0.1} l${w * 0.11} ${h * 0.02} l${-w * 0.08} ${h * 0.08} l${w * 0.03} ${h * 0.11} l${-w * 0.11} ${-h * 0.07} l${-w * 0.11} ${h * 0.07} l${w * 0.03} ${-h * 0.11} l${-w * 0.08} ${-h * 0.08} l${w * 0.11} ${-h * 0.02} Z" fill="#b91c1c"/>
${bars(4, w * 0.2, w * 0.17, h * 0.46, h * 0.1, '#a3e635')}
`),

  piura: (w, h) => sv(w, h, `
<rect width="${w}" height="${h}" fill="#0ea5e9"/>
<rect y="${h * 0.42}" width="${w}" height="${h * 0.58}" fill="#0891b2"/>
<path d="M0 ${h * 0.42} q${w * 0.15} ${-h * 0.05} ${w * 0.3} 0 t${w * 0.3} 0 t${w * 0.3} 0 t${w * 0.3} 0 L${w} ${h * 0.52} L0 ${h * 0.52} Z" fill="#22d3ee"/>
${[0, 1, 2, 3].map(i => `<rect x="${w * (0.06 + i * 0.24)}" y="${h * (0.48 + (i % 2) * 0.04)}" width="${w * 0.18}" height="${h * 0.28}" fill="#fef3c7"/>`).join('')}
${[0, 1, 2, 3].map(i => `<path d="M${w * (0.06 + i * 0.24)} ${h * (0.48 + (i % 2) * 0.04)} L${w * (0.15 + i * 0.24)} ${h * (0.36 + (i % 2) * 0.04)} L${w * (0.24 + i * 0.24)} ${h * (0.48 + (i % 2) * 0.04)} Z" fill="#b45309"/>`).join('')}
<path d="M${w * 0.08} ${h * 0.88} q${w * 0.2} ${-h * 0.06} ${w * 0.44} 0 l${w * 0.1} ${h * 0.06} l${-w * 0.14} ${h * 0.04} l${-w * 0.3} 0 Z" fill="#1c1917"/>
<rect x="${w * 0.3}" y="${h * 0.8}" width="${w * 0.02}" height="${h * 0.12}" fill="#78350f"/>
`),

  bern: (w, h) => sv(w, h, `
<rect width="${w}" height="${h}" fill="#b91c1c"/>
<rect x="${w * 0.06}" y="${h * 0.12}" width="${w * 0.24}" height="${h * 0.76}" fill="#dc2626"/>
<rect x="${w * 0.14}" y="${h * 0.3}" width="${w * 0.08}" height="${h * 0.4}" fill="#fef2f2"/>
<rect x="${w * 0.12}" y="${h * 0.36}" width="${w * 0.12}" height="${h * 0.08}" fill="#fef2f2"/>
<rect x="${w * 0.36}" y="${h * 0.24}" width="${w * 0.56}" height="${h * 0.5}" fill="#7f1d1d"/>
${[0, 1, 2].map(r => [0, 1].map(c => `<rect x="${w * (0.4 + c * 0.24)}" y="${h * (0.3 + r * 0.15)}" width="${w * 0.18}" height="${h * 0.11}" fill="#fef2f2"/><path d="M${w * (0.4 + c * 0.24)} ${h * (0.41 + r * 0.15)} l${w * 0.06} ${-h * 0.05} l${w * 0.06} ${h * 0.05} l${w * 0.06} ${-h * 0.05}" stroke="#b91c1c" stroke-width="2.5" fill="none"/>`).join('')).join('')}
`),

  kamchatka: (w, h) => sv(w, h, `
<rect width="${w}" height="${h}" fill="#a78bfa"/>
<rect y="${h * 0.68}" width="${w}" height="${h * 0.32}" fill="#6d28d9"/>
<path d="M${w * 0.16} ${h * 0.68} L${w * 0.5} ${h * 0.14} L${w * 0.84} ${h * 0.68} Z" fill="#4c1d95"/>
<path d="M${w * 0.43} ${h * 0.3} L${w * 0.5} ${h * 0.14} L${w * 0.57} ${h * 0.3} L${w * 0.5} ${h * 0.27} Z" fill="#ddd6fe"/>
<path d="M${w * 0.5} ${h * 0.14} q${-w * 0.05} ${-h * 0.1} ${-w * 0.15} ${-h * 0.07} q${w * 0.05} ${h * 0.04} ${w * 0.07} ${h * 0.06}" fill="#c4b5fd"/>
<path d="M${w * 0.5} ${h * 0.14} q${w * 0.07} ${-h * 0.09} ${w * 0.15} ${-h * 0.05} q${-w * 0.06} ${h * 0.03} ${-w * 0.07} ${h * 0.05}" fill="#ddd6fe"/>
<path d="M0 ${h * 0.88} q${w * 0.25} ${-h * 0.07} ${w * 0.5} 0 t${w * 0.5} 0 L${w} ${h} L0 ${h} Z" fill="#312e81"/>
<path d="M${w * 0.04} ${h * 0.95} l${w * 0.07} ${-h * 0.05} l${w * 0.07} ${h * 0.05} l${w * 0.07} ${-h * 0.05} l${w * 0.07} ${h * 0.05} l${w * 0.07} ${-h * 0.05} l${w * 0.07} ${h * 0.05}" stroke="#c4b5fd" stroke-width="2.5" fill="none"/>
`),

  bologna: (w, h) => sv(w, h, `
<rect width="${w}" height="${h}" fill="#1d4ed8"/>
<rect x="${w * 0.08}" y="${h * 0.18}" width="${w * 0.84}" height="${h * 0.64}" fill="#1e40af"/>
<rect x="${w * 0.08}" y="${h * 0.2}" width="${w * 0.84}" height="${h * 0.035}" fill="#f8fafc"/>
<rect x="${w * 0.08}" y="${h * 0.6}" width="${w * 0.84}" height="${h * 0.035}" fill="#f8fafc"/>
<rect x="${w * 0.46}" y="${h * 0.2}" width="${w * 0.03}" height="${h * 0.44}" fill="#f8fafc"/>
<circle cx="${w * 0.22}" cy="${h * 0.1}" r="${h * 0.09}" fill="#facc15"/>
<rect x="${w * 0.66}" y="${h * 0.04}" width="${w * 0.24}" height="${h * 0.13}" fill="#15803d"/>
<rect x="${w * 0.68}" y="${h * 0.06}" width="${w * 0.07}" height="${h * 0.09}" fill="#f8fafc"/>
<rect x="${w * 0.8}" y="${h * 0.06}" width="${w * 0.07}" height="${h * 0.09}" fill="#dc2626"/>
`)
};

export function scene(name: string, w: number, h: number): string {
  const f = SCENES[name];
  return f ? f(w, h) : sv(w, h, `<rect width="${w}" height="${h}" fill="#333"/>`);
}
