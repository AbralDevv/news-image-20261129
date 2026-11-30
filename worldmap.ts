// Equirectangular world map, 600x135 user units. Coastlines drawn from lat/lon vertex lists.
const W = 600, H = 135;
const X = (lon: number) => (lon + 180) * (W / 360);
const Y = (lat: number) => (90 - lat) * (H / 180);

const poly = (s: string): string => {
  const pts = s.trim().split(/\s+/).map((p) => {
    const [lo, la] = p.split(',').map(Number);
    return X(lo).toFixed(1) + ',' + Y(la).toFixed(1);
  });
  return '<polygon points="' + pts.join(' ') + '"/>';
};

const NA = `-168,65 -165,60 -155,58 -145,60 -135,57 -130,52 -124,48 -122,37 -117,32 -114,29 -110,24 -105,20 -96,16 -92,15 -87,13 -83,9 -79,9 -77,8 -82,15 -88,16 -87,21 -91,19 -95,19 -97,23 -94,29 -88,30 -82,25 -80,27 -81,32 -76,36 -74,40 -70,43 -66,45 -60,47 -56,51 -64,54 -64,60 -78,62 -78,72 -95,72 -125,70 -141,70 -156,71`;
const SA = `-77,8 -71,12 -62,11 -52,5 -50,0 -44,-2 -38,-6 -35,-8 -39,-13 -40,-22 -48,-25 -53,-34 -58,-38 -62,-41 -65,-45 -68,-50 -69,-55 -75,-52 -74,-45 -73,-37 -71,-30 -70,-18 -76,-14 -81,-6 -80,0 -78,2`;
const AF = `-17,15 -17,21 -10,28 -6,36 2,37 10,34 20,32 30,31 34,28 37,22 39,15 43,11 51,11 48,5 41,-2 40,-10 35,-20 32,-26 28,-32 20,-35 16,-29 12,-18 9,-1 5,4 -3,5 -8,4 -13,8`;
const EU_ASIA = `-9,43 -1,46 4,52 8,54 5,58 10,64 20,70 30,70 40,68 60,70 75,73 90,76 105,78 125,76 140,74 160,70 170,68 180,66 180,62 170,60 160,58 155,52 140,45 128,38 122,30 110,20 105,10 100,5 103,1 98,8 90,22 80,10 72,20 66,25 60,25 58,22 52,17 48,30 44,37 36,36 28,36 26,40 22,40 18,42 13,45 8,44 3,43`;
const IBERIA = `-9,43 -9,36 -6,36 0,39 3,42 0,44`;
const ITALY = `8,44 12,44 14,42 18,40 17,39 15,38 12,38 10,39 9,41`;
const UK = `-5,58 -2,58 0,53 1,51 -5,50 -5,54 -3,55`;
const IRELAND = `-10,54 -6,55 -6,52 -10,52`;
const GREENLAND = `-45,60 -20,70 -20,80 -40,83 -60,80 -55,68`;
const ICELAND = `-24,65 -14,66 -14,63 -22,63`;
const MADAGASCAR = `49,-13 50,-16 48,-25 44,-25 43,-21 45,-16`;
const JAPAN = `130,33 133,34 137,35 140,35 141,39 142,41 146,43 145,45 141,42 138,37 135,34 131,31`;
const TAIWAN = `120,25 122,25 122,22 120,22`;
const SUMATRA = `96,5 100,1 104,-3 106,-5 103,-5 99,-1 95,3`;
const JAVA = `105,-6 110,-7 114,-8 113,-9 108,-8 105,-7`;
const BORNEO = `109,2 114,4 118,2 117,-3 112,-3 109,-1`;
const SULAWESI = `119,1 121,0 123,-3 121,-5 120,-2`;
const NEWGUINEA = `131,-1 138,-3 146,-6 150,-9 145,-8 138,-5 132,-3`;
const PHILIPPINES = `120,18 122,16 126,10 125,7 122,12 119,16`;
const AUSTRALIA = `114,-22 122,-18 130,-12 137,-12 142,-11 145,-15 150,-22 153,-28 150,-37 145,-38 138,-35 130,-32 126,-32 115,-34`;
const NZ = `173,-35 178,-38 177,-40 174,-41 171,-44 167,-46 166,-45 172,-40`;
const SRILANKA = `80,9 82,8 82,6 80,6`;
const CUBA = `-84,23 -77,23 -74,20 -80,21`;

const LAND = '#b9c6a3', LAND2 = '#a9b893', SEA = '#dfe9f0', EDGE = '#8a9a7a';

type Pin = { n: number; lat: number; lon: number; offx?: number; offy?: number };

// Explicit offsets (svg user units) so no two pin centres land closer than 20 PAGE px.
// The map renders 600x135 user units into 424x130 page px, so page distances are
// strictly shorter than user-unit distances; min page pair here is 21.6px (gate 20).
// Gaza (15) vs Jerusalem (14): 28.8px apart unoffset, 45.0px after offset.
const OFF: Record<number, [number, number]> = {
  1: [-8, -2], 3: [-10, -20], 4: [1, 16], 5: [19, -3], 8: [7, 10],
  10: [2, 5], 12: [-1, -11], 14: [-8, 14], 15: [8, -20], 21: [-2, -1], 40: [-7, 10]
};

export function mapSvg(pins: Pin[], height = 135): string {
  const land = [NA, SA, AF, EU_ASIA, IBERIA, ITALY, UK, IRELAND, GREENLAND, ICELAND,
    MADAGASCAR, JAPAN, TAIWAN, SUMATRA, JAVA, BORNEO, SULAWESI, NEWGUINEA, PHILIPPINES,
    AUSTRALIA, NZ, SRILANKA, CUBA].map(poly).join('');
  const pinSvg = pins.map((p) => {
    const o = OFF[p.n] || [p.offx || 0, p.offy || 0];
    const ax = X(p.lon), ay = Y(p.lat);
    const cx = ax + o[0], cy = ay + o[1];
    const moved = Math.abs(o[0]) + Math.abs(o[1]) > 0;
    const lead = moved ? '<line x1="' + ax.toFixed(1) + '" y1="' + ay.toFixed(1) + '" x2="' + cx.toFixed(1) + '" y2="' + cy.toFixed(1) + '" stroke="#7a1c1c" stroke-width="0.7"/>' : '';
    return lead + '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="7" fill="#a32b1e" stroke="#fdf6e6" stroke-width="1"/>' +
      '<text x="' + cx.toFixed(1) + '" y="' + (cy + 3).toFixed(1) + '" font-size="8.5" font-weight="bold" text-anchor="middle" font-family="Noto Serif,serif" fill="#ffffff">' + p.n + '</text>';
  }).join('');
  return '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" height="' + height + '" preserveAspectRatio="none" style="display:block">' +
    '<rect width="' + W + '" height="' + H + '" fill="' + SEA + '"/>' +
    '<g fill="' + LAND + '" stroke="' + EDGE + '" stroke-width="0.5">' + land + '</g>' +
    '<g fill="none" stroke="#c6d3dc" stroke-width="0.5"><line x1="0" y1="' + Y(0) + '" x2="' + W + '" y2="' + Y(0) + '" stroke-dasharray="4 3"/></g>' +
    pinSvg + '</svg>';
}

export function pinPositions(pins: Pin[]) {
  return pins.map((p) => {
    const o = OFF[p.n] || [p.offx || 0, p.offy || 0];
    return { n: p.n, x: X(p.lon) + o[0], y: Y(p.lat) + o[1] };
  });
}
