// 15 flat editorial scenes, one dominant saturated hue each. Only Ukraine is a dark sky.
const S = (parts: string[]) => '<svg viewBox=\'0 0 120 60\' preserveAspectRatio=\'xMidYMid slice\' width=\'100%\' height=\'100%\' style=\'display:block\'>' + parts.join('') + '</svg>';

export function spain(): string { return S([
  '<rect width=\'120\' height=\'60\' fill=\'#e0a92c\'/>',
  '<rect y=\'38\' width=\'120\' height=\'22\' fill=\'#c0272d\'/>',
  '<g fill=\'#fbf3e0\'><rect x=\'26\' y=\'20\' width=\'68\' height=\'22\'/><polygon points=\'22,20 98,20 62,6\'/></g>',
  '<g fill=\'#d9c9a4\'><rect x=\'31\' y=\'24\' width=\'5\' height=\'18\'/><rect x=\'42\' y=\'24\' width=\'5\' height=\'18\'/><rect x=\'53\' y=\'24\' width=\'5\' height=\'18\'/><rect x=\'64\' y=\'24\' width=\'5\' height=\'18\'/><rect x=\'75\' y=\'24\' width=\'5\' height=\'18\'/><rect x=\'86\' y=\'24\' width=\'5\' height=\'18\'/></g>',
  '<rect x=\'8\' y=\'42\' width=\'30\' height=\'18\' fill=\'#a82832\'/><rect x=\'10\' y=\'41\' width=\'26\' height=\'3\' fill=\'#3a0d12\'/>',
  '<rect x=\'82\' y=\'42\' width=\'30\' height=\'18\' fill=\'#8f1d26\'/><rect x=\'84\' y=\'41\' width=\'26\' height=\'3\' fill=\'#3a0d12\'/>',
  '<g fill=\'#5f1019\'><circle cx=\'14\' cy=\'45\' r=\'4\'/><rect x=\'10\' y=\'48\' width=\'9\' height=\'12\'/><circle cx=\'96\' cy=\'45\' r=\'4\'/><rect x=\'92\' y=\'48\' width=\'9\' height=\'12\'/></g>'
]); }

export function taiwan(): string { return S([
  '<rect width=\'120\' height=\'60\' fill=\'#0e6b62\'/>',
  '<polygon points=\'58,4 62,0 66,4 68,14 66,24 62,34 58,34 56,24 54,14\' fill=\'#f2efe4\'/>',
  '<g fill=\'#0a4f49\'><rect x=\'58\' y=\'36\' width=\'5\' height=\'8\'/><rect x=\'54\' y=\'44\' width=\'7\' height=\'6\'/></g>',
  '<polygon points=\'58,4 68,14 66,24 58,22\' fill=\'#2f9ad4\'/>',
  '<g fill=\'#9fe0d4\'><rect x=\'20\' y=\'8\' width=\'24\' height=\'12\'/><rect x=\'20\' y=\'24\' width=\'14\' height=\'12\'/></g>',
  '<g fill=\'#7fd0c2\'><rect x=\'78\' y=\'10\' width=\'20\' height=\'10\'/><rect x=\'78\' y=\'24\' width=\'26\' height=\'10\'/><rect x=\'78\' y=\'38\' width=\'16\' height=\'8\'/></g>',
  '<circle cx=\'58\' cy=\'26\' r=\'2\' fill=\'#c8102e\'/>'
]); }

export function ukraine(): string { return S([
  '<rect width=\'120\' height=\'60\' fill=\'#080d24\'/>',
  '<g stroke=\'#2c3f7c\' stroke-width=\'5\' opacity=\'0.55\'><line x1=\'14\' y1=\'0\' x2=\'2\' y2=\'60\'/><line x1=\'96\' y1=\'0\' x2=\'110\' y2=\'60\'/><line x1=\'60\' y1=\'0\' x2=\'44\' y2=\'60\'/></g>',
  '<g fill=\'#141c3e\'><rect x=\'0\' y=\'36\' width=\'120\' height=\'24\'/><rect x=\'4\' y=\'24\' width=\'12\' height=\'20\'/><rect x=\'20\' y=\'18\' width=\'10\' height=\'26\'/><rect x=\'34\' y=\'28\' width=\'14\' height=\'16\'/><rect x=\'54\' y=\'14\' width=\'12\' height=\'30\'/><rect x=\'70\' y=\'22\' width=\'10\' height=\'22\'/><rect x=\'84\' y=\'16\' width=\'14\' height=\'28\'/><rect x=\'102\' y=\'28\' width=\'12\' height=\'16\'/></g>',
  '<g fill=\'#233059\'><circle cx=\'24\' cy=\'10\' r=\'7\'/><rect x=\'21\' y=\'14\' width=\'6\' height=\'10\'/><circle cx=\'90\' cy=\'8\' r=\'5\'/></g>',
  '<g fill=\'#8fa4d8\'><polygon points=\'56,10 64,12 64,17 56,15\'/><polygon points=\'30,20 38,22 38,27 30,25\'/></g>',
  '<g fill=\'#ff6a2b\'><polygon points=\'46,20 52,13 55,22 48,26\'/><polygon points=\'104,12 110,7 112,15 106,18\'/><circle cx=\'76\' cy=\'39\' r=\'2\'/></g>',
  '<g fill=\'#ffb32c\'><circle cx=\'22\' cy=\'31\' r=\'2\'/><circle cx=\'90\' cy=\'23\' r=\'2\'/><circle cx=\'62\' cy=\'46\' r=\'2\'/></g>'
]); }

export function hormuz(): string { return S([
  '<rect width=\'120\' height=\'60\' fill=\'#d9a13a\'/>',
  '<rect y=\'18\' width=\'120\' height=\'16\' fill=\'#e0692a\'/>',
  '<rect y=\'34\' width=\'120\' height=\'26\' fill=\'#7d2818\'/>',
  '<circle cx=\'88\' cy=\'18\' r=\'9\' fill=\'#f7d98a\'/>',
  '<g fill=\'#3a1a12\'><polygon points=\'10,44 96,44 88,54 18,54\'/><rect x=\'26\' y=\'30\' width=\'18\' height=\'14\'/><rect x=\'56\' y=\'34\' width=\'24\' height=\'10\'/><rect x=\'60\' y=\'22\' width=\'10\' height=\'12\'/></g>',
  '<rect x=\'10\' y=\'42\' width=\'86\' height=\'3\' fill=\'#c0392b\'/>',
  '<g fill=\'#151515\'><circle cx=\'104\' cy=\'52\' r=\'6\'/><g stroke=\'#151515\' stroke-width=\'2\'><line x1=\'98\' y1=\'52\' x2=\'92\' y2=\'52\'/><line x1=\'104\' y1=\'46\' x2=\'104\' y2=\'40\'/><line x1=\'110\' y1=\'52\' x2=\'116\' y2=\'52\'/></g></g>'
]); }

export function tbilisi(): string { return S([
  '<rect width=\'120\' height=\'60\' fill=\'#3f3a86\'/>',
  '<rect y=\'36\' width=\'120\' height=\'24\' fill=\'#2e2a66\'/>',
  '<rect x=\'6\' y=\'14\' width=\'108\' height=\'22\' fill=\'#4a4596\'/>',
  '<g fill=\'#6a63b8\'><rect x=\'14\' y=\'18\' width=\'6\' height=\'18\'/><rect x=\'28\' y=\'18\' width=\'6\' height=\'18\'/><rect x=\'42\' y=\'18\' width=\'6\' height=\'18\'/><rect x=\'56\' y=\'18\' width=\'6\' height=\'18\'/><rect x=\'70\' y=\'18\' width=\'6\' height=\'18\'/><rect x=\'84\' y=\'18\' width=\'6\' height=\'18\'/><rect x=\'98\' y=\'18\' width=\'6\' height=\'18\'/></g>',
  '<g fill=\'#1b1840\'><circle cx=\'10\' cy=\'46\' r=\'3\'/><circle cx=\'20\' cy=\'47\' r=\'3\'/><circle cx=\'30\' cy=\'45\' r=\'3\'/><circle cx=\'40\' cy=\'47\' r=\'3\'/><circle cx=\'50\' cy=\'45\' r=\'3\'/><circle cx=\'60\' cy=\'47\' r=\'3\'/><circle cx=\'70\' cy=\'45\' r=\'3\'/><circle cx=\'80\' cy=\'47\' r=\'3\'/><circle cx=\'90\' cy=\'45\' r=\'3\'/><circle cx=\'100\' cy=\'47\' r=\'3\'/><circle cx=\'110\' cy=\'45\' r=\'3\'/><rect x=\'2\' y=\'49\' width=\'116\' height=\'11\'/></g>',
  '<rect x=\'46\' y=\'2\' width=\'28\' height=\'13\' fill=\'#0a3b8f\'/>',
  '<g fill=\'#f0c332\'><circle cx=\'52\' cy=\'7\' r=\'1\'/><circle cx=\'57\' cy=\'7\' r=\'1\'/><circle cx=\'62\' cy=\'7\' r=\'1\'/><circle cx=\'67\' cy=\'7\' r=\'1\'/><circle cx=\'59\' cy=\'11\' r=\'1\'/><circle cx=\'64\' cy=\'11\' r=\'1\'/></g>'
]); }

export function moebye(): string { return S([
  '<rect width=\'120\' height=\'60\' fill=\'#8a3a12\'/>',
  '<rect y=\'42\' width=\'120\' height=\'18\' fill=\'#5c230c\'/>',
  '<g fill=\'#3a1a0a\'><rect x=\'0\' y=\'34\' width=\'20\' height=\'10\'/><rect x=\'98\' y=\'32\' width=\'22\' height=\'12\'/><polygon points=\'24,44 32,28 40,44\'/></g>',
  '<g fill=\'#f0872a\'><polygon points=\'54,44 62,8 70,44\'/><polygon points=\'44,44 52,22 60,44\'/></g>',
  '<g fill=\'#ffd34a\'><polygon points=\'58,44 62,16 66,44\'/><circle cx=\'62\' cy=\'40\' r=\'5\'/></g>',
  '<g fill=\'#4a2410\'><circle cx=\'86\' cy=\'36\' r=\'4\'/><rect x=\'82\' y=\'40\' width=\'9\' height=\'12\'/></g>',
  '<g fill=\'#2b1408\'><rect x=\'72\' y=\'18\' width=\'14\' height=\'13\'/><polygon points=\'70,18 88,18 79,9\'/></g>',
  '<g fill=\'#1f0d05\'><circle cx=\'26\' cy=\'50\' r=\'3\'/><circle cx=\'96\' cy=\'48\' r=\'3\'/></g>'
]); }

export function melbourne(): string { return S([
  '<rect width=\'120\' height=\'60\' fill=\'#f0cf3a\'/>',
  '<rect y=\'46\' width=\'120\' height=\'14\' fill=\'#c9a81f\'/>',
  '<g fill=\'#fdf8e6\'><rect x=\'20\' y=\'20\' width=\'80\' height=\'26\'/><polygon points=\'16,20 104,20 60,6\'/></g>',
  '<g fill=\'#d8c98a\'><rect x=\'26\' y=\'24\' width=\'6\' height=\'22\'/><rect x=\'38\' y=\'24\' width=\'6\' height=\'22\'/><rect x=\'50\' y=\'24\' width=\'6\' height=\'22\'/><rect x=\'62\' y=\'24\' width=\'6\' height=\'22\'/><rect x=\'74\' y=\'24\' width=\'6\' height=\'22\'/><rect x=\'86\' y=\'24\' width=\'6\' height=\'22\'/></g>',
  '<path d=\'M24 56 a26 20 0 0 1 72 0\' stroke=\'#123f8f\' stroke-width=\'3\' fill=\'none\'/>',
  '<g fill=\'#123f8f\'><circle cx=\'30\' cy=\'52\' r=\'3\'/><circle cx=\'40\' cy=\'48\' r=\'3\'/><circle cx=\'52\' cy=\'45\' r=\'3\'/><circle cx=\'68\' cy=\'45\' r=\'3\'/><circle cx=\'80\' cy=\'48\' r=\'3\'/><circle cx=\'90\' cy=\'52\' r=\'3\'/></g>',
  '<g fill=\'#c0272d\'><circle cx=\'14\' cy=\'12\' r=\'3\'/><circle cx=\'106\' cy=\'14\' r=\'3\'/></g>'
]); }

export function knesset(): string { return S([
  '<rect width=\'120\' height=\'60\' fill=\'#5aa8dc\'/>',
  '<rect y=\'46\' width=\'120\' height=\'14\' fill=\'#c8b38a\'/>',
  '<g fill=\'#f2efe4\'><rect x=\'30\' y=\'22\' width=\'60\' height=\'24\'/><rect x=\'52\' y=\'12\' width=\'16\' height=\'10\'/><polygon points=\'28,22 92,22 96,26 24,26\'/></g>',
  '<g fill=\'#d6d2c2\'><rect x=\'36\' y=\'30\' width=\'4\' height=\'16\'/><rect x=\'46\' y=\'30\' width=\'4\' height=\'16\'/><rect x=\'56\' y=\'30\' width=\'4\' height=\'16\'/><rect x=\'66\' y=\'30\' width=\'4\' height=\'16\'/><rect x=\'76\' y=\'30\' width=\'4\' height=\'16\'/><rect x=\'84\' y=\'30\' width=\'4\' height=\'16\'/></g>',
  '<rect x=\'50\' y=\'14\' width=\'20\' height=\'3\' fill=\'#123f8f\'/>',
  '<g stroke=\'#a32b1e\' stroke-width=\'3\' fill=\'none\'><path d=\'M12 34 a8 8 0 0 1 0 12\'/><path d=\'M30 40 a8 8 0 0 1 -8 8\'/><path d=\'M104 30 a9 9 0 0 0 0 14\'/><path d=\'M112 44 a9 9 0 0 0 -8 6\' stroke-dasharray=\'3 3\'/></g>'
]); }

export function laquake(): string { return S([
  '<rect width=\'120\' height=\'60\' fill=\'#f2698a\'/>',
  '<rect y=\'16\' width=\'120\' height=\'16\' fill=\'#f09a6a\'/>',
  '<rect y=\'32\' width=\'120\' height=\'28\' fill=\'#c2446c\'/>',
  '<circle cx=\'36\' cy=\'22\' r=\'8\' fill=\'#ffd9a0\'/>',
  '<g fill=\'#4a1a34\'><rect x=\'0\' y=\'40\' width=\'20\' height=\'20\'/><rect x=\'24\' y=\'32\' width=\'14\' height=\'28\'/><rect x=\'42\' y=\'38\' width=\'18\' height=\'22\'/><rect x=\'64\' y=\'28\' width=\'12\' height=\'32\'/><rect x=\'80\' y=\'36\' width=\'16\' height=\'24\'/><rect x=\'100\' y=\'30\' width=\'14\' height=\'30\'/></g>',
  '<g stroke=\'#ffd9a0\' stroke-width=\'1.4\' fill=\'none\'><path d=\'M28 46 l4 -8 3 6 4 -10 3 7\'/><path d=\'M52 44 l4 -7 3 5\'/></g>',
  '<rect x=\'66\' y=\'44\' width=\'2\' height=\'16\' fill=\'#2a1020\'/>',
  '<g stroke=\'#2a1020\' stroke-width=\'2\' fill=\'none\'><path d=\'M56 50 q10 -10 22 0\'/><path d=\'M58 54 q10 -10 20 0\'/></g>',
  '<g stroke=\'#ffffff\' stroke-width=\'1.2\' fill=\'none\'><path d=\'M4 58 l4 -4 4 4 4 -4 4 4 4 -4 4 4 4 -4 4 4 4 -4 4 4 4 -4 4 4 4 -4 4 4 4 -4 4 4 4 -4 4 4\'/></g>'
]); }

export function kunar(): string { return S([
  '<rect width=\'120\' height=\'60\' fill=\'#6b7a34\'/>',
  '<rect y=\'44\' width=\'120\' height=\'16\' fill=\'#4f5c22\'/>',
  '<g fill=\'#8c9a4a\'><rect x=\'26\' y=\'14\' width=\'68\' height=\'30\'/><polygon points=\'22,14 98,14 60,4\'/></g>',
  '<g fill=\'#3f4a18\'><rect x=\'38\' y=\'20\' width=\'12\' height=\'12\'/><rect x=\'56\' y=\'20\' width=\'12\' height=\'12\'/><rect x=\'74\' y=\'20\' width=\'12\' height=\'12\'/><rect x=\'56\' y=\'36\' width=\'10\' height=\'8\'/></g>',
  '<g stroke=\'#2c340f\' stroke-width=\'1.4\' fill=\'none\'><path d=\'M30 14 l6 10 -4 8 8 8\'/><path d=\'M92 16 l-6 10 4 8 -6 8\'/></g>',
  '<circle cx=\'98\' cy=\'46\' r=\'9\' fill=\'#c0272d\'/>',
  '<g fill=\'none\' stroke=\'#f6f2e0\' stroke-width=\'2.6\'><circle cx=\'98\' cy=\'46\' r=\'6\' stroke-dasharray=\'9 9\'/></g>'
]); }

export function piura(): string { return S([
  '<rect width=\'120\' height=\'60\' fill=\'#2a8fc4\'/>',
  '<rect y=\'20\' width=\'120\' height=\'40\' fill=\'#7fd3d8\'/>',
  '<g fill=\'#1d6a8f\'><rect x=\'0\' y=\'26\' width=\'16\' height=\'34\'/><rect x=\'34\' y=\'30\' width=\'18\' height=\'30\'/><rect x=\'62\' y=\'10\' width=\'20\' height=\'50\'/><rect x=\'94\' y=\'30\' width=\'26\' height=\'30\'/></g>',
  '<g fill=\'#c8b38a\'><polygon points=\'0,26 8,18 16,26\'/><polygon points=\'34,30 43,20 52,30\'/><polygon points=\'62,10 72,2 82,10\'/><polygon points=\'94,30 104,20 114,30\'/></g>',
  '<g fill=\'#0f5a7a\'><rect x=\'4\' y=\'40\' width=\'5\' height=\'6\'/><rect x=\'40\' y=\'42\' width=\'5\' height=\'6\'/><rect x=\'68\' y=\'30\' width=\'5\' height=\'6\'/><rect x=\'102\' y=\'42\' width=\'5\' height=\'6\'/></g>',
  '<rect x=\'0\' y=\'52\' width=\'120\' height=\'8\' fill=\'#1a5f80\'/>',
  '<g fill=\'#3a2a12\'><polygon points=\'44,50 82,50 76,58 50,58\'/><rect x=\'60\' y=\'44\' width=\'6\' height=\'6\'/></g>',
  '<g stroke=\'#cfeef6\' stroke-width=\'1.2\'><line x1=\'20\' y1=\'6\' x2=\'16\' y2=\'14\'/><line x1=\'50\' y1=\'4\' x2=\'46\' y2=\'12\'/><line x1=\'90\' y1=\'2\' x2=\'86\' y2=\'10\'/></g>'
]); }

export function bern(): string { return S([
  '<rect width=\'120\' height=\'60\' fill=\'#c8102e\'/>',
  '<g fill=\'#ffffff\'><rect x=\'54\' y=\'4\' width=\'12\' height=\'30\'/><rect x=\'46\' y=\'12\' width=\'26\' height=\'12\'/></g>',
  '<g fill=\'#fdf6e6\'><rect x=\'6\' y=\'30\' width=\'22\' height=\'28\'/><rect x=\'92\' y=\'32\' width=\'22\' height=\'26\'/><rect x=\'34\' y=\'34\' width=\'22\' height=\'24\'/><rect x=\'64\' y=\'36\' width=\'22\' height=\'22\'/></g>',
  '<g stroke=\'#123f8f\' stroke-width=\'1.6\' fill=\'none\'><path d=\'M11 38 l3 5 6 -8\'/><path d=\'M39 42 l3 5 6 -8\'/><path d=\'M69 44 l3 5 6 -8\'/><path d=\'M97 40 l3 5 6 -8\'/></g>',
  '<g stroke=\'#8a1020\' stroke-width=\'1\'><line x1=\'11\' y1=\'48\' x2=\'25\' y2=\'48\'/><line x1=\'39\' y1=\'52\' x2=\'53\' y2=\'52\'/><line x1=\'69\' y1=\'52\' x2=\'81\' y2=\'52\'/><line x1=\'97\' y1=\'52\' x2=\'111\' y2=\'52\'/></g>'
]); }

export function kamchatka(): string { return S([
  '<rect width=\'120\' height=\'60\' fill=\'#8a5ab0\'/>',
  '<rect y=\'30\' width=\'120\' height=\'30\' fill=\'#6a3f96\'/>',
  '<g fill=\'#4a2a70\'><polygon points=\'20,48 46,16 72,48\'/><polygon points=\'64,48 88,24 110,48\'/></g>',
  '<polygon points=\'42,22 46,16 50,22 47,26\' fill=\'#f0e6f8\'/>',
  '<g fill=\'#b9a2d4\'><ellipse cx=\'46\' cy=\'10\' rx=\'16\' ry=\'6\'/><ellipse cx=\'52\' cy=\'4\' rx=\'11\' ry=\'4\'/></g>',
  '<rect x=\'0\' y=\'52\' width=\'120\' height=\'8\' fill=\'#3f7fb0\'/>',
  '<g stroke=\'#e8d8f8\' stroke-width=\'1.4\' fill=\'none\'><path d=\'M0 56 q6 -4 12 0 q6 4 12 0 q6 -4 12 0 q6 4 12 0 q6 -4 12 0 q6 4 12 0 q6 -4 12 0 q6 4 12 0 q6 -4 12 0\'/></g>',
  '<g stroke=\'#ffd34a\' stroke-width=\'1.6\' fill=\'none\'><path d=\'M84 58 l3 -8 3 6 3 -9 3 5\'/></g>'
]); }

export function daviscup(): string { return S([
  '<rect width=\'120\' height=\'60\' fill=\'#1a4fa0\'/>',
  '<rect x=\'6\' y=\'8\' width=\'108\' height=\'44\' fill=\'#1e5cb8\'/>',
  '<g stroke=\'#e8f0ff\' stroke-width=\'1.2\' fill=\'none\'><rect x=\'6\' y=\'8\' width=\'108\' height=\'44\'/><line x1=\'60\' y1=\'8\' x2=\'60\' y2=\'52\'/><line x1=\'6\' y1=\'30\' x2=\'114\' y2=\'30\'/></g>',
  '<g fill=\'#c8102e\'><rect x=\'14\' y=\'12\' width=\'12\' height=\'8\'/><rect x=\'14\' y=\'20\' width=\'12\' height=\'8\'/></g>',
  '<rect x=\'14\' y=\'16\' width=\'12\' height=\'4\' fill=\'#f0c332\'/>',
  '<g><rect x=\'94\' y=\'34\' width=\'8\' height=\'16\' fill=\'#0b6b3a\'/><rect x=\'102\' y=\'34\' width=\'8\' height=\'16\' fill=\'#f6f2e0\'/></g>',
  '<circle cx=\'60\' cy=\'44\' r=\'3\' fill=\'#e8f04a\'/>'
]); }

export function gaza(): string { return S([
  '<rect width=\'120\' height=\'60\' fill=\'#e0a94a\'/>',
  '<rect y=\'22\' width=\'120\' height=\'18\' fill=\'#c87a3a\'/>',
  '<rect y=\'40\' width=\'120\' height=\'20\' fill=\'#8a5a2a\'/>',
  '<g fill=\'#5c3a1a\'><rect x=\'4\' y=\'30\' width=\'16\' height=\'16\'/><rect x=\'26\' y=\'34\' width=\'14\' height=\'12\'/><rect x=\'48\' y=\'24\' width=\'18\' height=\'22\'/><rect x=\'72\' y=\'32\' width=\'14\' height=\'14\'/><rect x=\'92\' y=\'26\' width=\'22\' height=\'20\'/></g>',
  '<g fill=\'#3a2410\'><rect x=\'48\' y=\'16\' width=\'4\' height=\'8\'/><rect x=\'92\' y=\'18\' width=\'3\' height=\'8\'/></g>',
  '<g fill=\'#3f5f9f\'><rect x=\'10\' y=\'34\' width=\'14\' height=\'12\'/><circle cx=\'17\' cy=\'31\' r=\'4\'/><rect x=\'34\' y=\'36\' width=\'14\' height=\'10\'/><circle cx=\'41\' cy=\'33\' r=\'4\'/></g>',
  '<g><rect x=\'76\' y=\'26\' width=\'2\' height=\'14\' fill=\'#f6f2e0\'/><polygon points=\'78,26 92,30 78,34\' fill=\'#f6f2e0\'/></g>',
  '<g stroke=\'#4a6b1e\' stroke-width=\'1.6\' fill=\'none\'><path d=\'M60 34 q6 -6 12 0\'/><path d=\'M62 38 q5 -4 9 0\'/></g>'
]); }

export const GRID_SCENES: Record<string, () => string> = {
  tbilisi, moebye, melbourne, knesset, laquake, kunar, piura, bern, kamchatka, daviscup, gaza
};

export function gridScene(name: string): string {
  const f = GRID_SCENES[name];
  return f ? f() : S(['<rect width=\'120\' height=\'60\' fill=\'#8a8a8a\'/>']);
}
