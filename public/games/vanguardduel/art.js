// Small, reusable pieces of heraldry. All portraits are drawn in the same
// 200-unit space so the order medallions, cards and banner share a likeness.
const marks = {
  crest: 'M2 4l5 2 5-4 5 4 5-2-3 12-7 6-7-6z M6 8l6 9 6-9-6 4z',
  fight: 'M3 3l4 1 13 15-1 1L4 7zM14 18l4-4M3 20l6-6M6 14l4 4M14 9l4-5 3-1-1 4-4 4',
  atk: 'M3 21l5-5M4 12l8 8M7 15L17 4l5-2-2 5-11 10',
  shield: 'M12 2l9 4-1 9-8 7-8-7-1-9zM12 6v11',
  speed: 'M3 12l8-8h5l-8 8 8 0-8 8H3l8-8zM16 12l5-5M16 18l5-5',
  heart: 'M12 21S2 14 2 8c0-6 7-7 10-2 3-5 10-4 10 2 0 6-10 13-10 13z',
  star: 'M12 2l3 7 7 .6-5.5 5L18 22l-6-4-6 4 1.5-7.4-5.5-5L9 9z',
  coin: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 6l5 6-5 6-5-6z',
  gem: 'M2 9l5-6h10l5 6-10 12zM2 9h20M12 3L8 9l4 12 4-12z',
  energy: 'M14 2L4 14h7l-1 8 10-13h-8z',
  deck: 'M4 8l5-5 5 2M6 20l-4-9 3-1M9 8h12v13H9zM15 11l2.5 3.5L15 18l-2.5-3.5z',
  squad: 'M4 12V9a8 7 0 0 1 16 0v3M4 11h16v9l-6 2v-7l4-3M4 11v9l6 2v-7zM12 2v6',
  market: 'M3 10l2-7h14l2 7a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0z M5 14v7h14v-7M10 21v-5h4v5',
  bounty: 'M4 3h16l-2 11-6 4-6-4zM12 6l2 3-2 3-2-3zM12 18v4M8 22h8',
  settings: 'M9 5l1-3h4l1 3 3 1 3 .5 1 4-2 2v2l1 3-3 3-3-1-3 2-3-2-3 1-3-3 1-3v-2l-2-2 1-4L6 6zM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  crown: 'M2 6l6 5 4-8 4 8 6-5-3 11H5zM6 21h12',
  check: 'M3 12l6 6L21 5', lock: 'M5 10h14v11H5z M8 10V7a4 4 0 1 1 8 0v3M12 14v3',
  close: 'M5 5l14 14M19 5L5 19', left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7',
  up: 'M5 12l7-7 7 7M12 6v14', pause: 'M8 5v14M16 5v14', play: 'M6 3l14 9-14 9z',
  undo: 'M3 10h12a5 5 0 0 1 0 10h-4M9 4l-6 6 6 6',
  fast: 'M3 5l9 7-9 7zM13 5l9 7-9 7z', info: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 7v1M12 11v6',
  flag: 'M5 22V3h14l-4 5 4 5H5', patrol: 'M3 19l6-13 4 7 3-5 5 11z M12 3h2',
  refresh: 'M21 11a9 9 0 0 0-16-5L3 9m0-6v6h6M3 13a9 9 0 0 0 16 5l2-3m0 6v-6h-6',
  chest: 'M2 10l2-5h16l2 5v10H2zM2 12h8M14 12h8M10 10h4v5h-4zM7 5v6M17 5v6',
  hourglass: 'M6 2h12M6 22h12M7 2v3c0 4 10 5 10 7s-10 3-10 7v3M17 2v3c0 4-10 5-10 7s10 3 10 7v3M9 19h6',
  burn: 'M12 2c7 5 1 6 6 9l2-2c5 16-21 17-16 2l3-5 1 5c5-2 1-6 4-9z',
  drop: 'M12 2Q5 11 5 15a7 7 0 0 0 14 0Q19 11 12 2z',
  skull: 'M8 21v-4C0 17 1 3 12 3s12 14 4 14v4zM7 11l2 2M17 11l-2 2M12 18v3',
  eye: 'M2 12Q12-2 22 12 12 26 2 12zM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  plus: 'M5 12h14M12 5v14', starburst: 'M12 1l2 8 8-3-6 6 6 6-8-3-2 8-2-8-8 3 6-6-6-6 8 3z',
};
export function icon(name, size = 20) {
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="${marks[name]}"/></svg>`;
}
// One to three gold stars with dimmed placeholders. A celebrating row pops
// its stars in one after another (STAR_POP timings, shared with the chimes).
export const STAR_POP = Object.freeze({ start: .45, gap: .32 });
export function starRow(earned, size = 18, celebrate = false) {
  return `<span class="star-row ${celebrate ? 'celebrate' : ''} ${earned === 3 ? 'perfect' : ''}" role="img" aria-label="${earned} of 3 stars"
    style="--start:${STAR_POP.start}s;--gap:${STAR_POP.gap}s">${[0, 1, 2].map(i =>
    `<i class="${i < earned ? 'won' : ''}" style="--i:${i}">${icon('star', size)}</i>`).join('')}</span>`;
}

// Light, midtone, shadow, eye light.
const palettes = {
  swd: ['#fa6250', '#be2735', '#5d142b', '#ffb43f'],
  tnk: ['#5eaeff', '#2860ac', '#16376a', '#7aeaff'],
  arc: ['#70e2bb', '#168883', '#0a4457', '#baffdc'],
  spr: ['#ffbc49', '#ce5e25', '#812535', '#fff1b2'],
  mag: ['#c68aff', '#8948cb', '#46297b', '#ffe0ff'],
  char_healer: ['#fff4c9', '#43cfa1', '#086253', '#d9fff1'],
  asn: ['#df6089', '#9c2563', '#451b4d', '#ff677a'],
  snp: ['#c7dd74', '#639045', '#284439', '#e7ff67'],
  xbow: ['#eb9a5e', '#a95534', '#522d31', '#ffdb7f'],
  due: ['#6de0ff', '#2877ac', '#193a68', '#64e2ff'],
};
const path = (fill, d) => `<path fill="${fill}" d="${d}"/>`;
const mirrored = content => content + `<g transform="translate(200 0) scale(-1 1)">${content}</g>`;

function knight(id, [light, main, dark, eye]) {
  const plume = id === 'swd' || id === 'spr', great = id === 'tnk';
  return (plume ? path(dark, 'M90 63Q84 36 49 39L18 66 26 45Q13 50 2 65 11 23 48 12L34 11Q90-6 107 32L109 58Z') +
    path(main, 'M102 46Q80 16 47 32L15 49 31 31 8 46Q30 13 64 12L49 8Q92 7 102 34Z') +
    path(light, 'M105 39Q82 10 56 15L69 18Q39 17 14 41 28 17 57 12L46 8Q98 4 105 39') +
    path('#ffb672', 'M44 12Q86-4 100 23 73 2 44 12') : '') +
    path('#0b1629', 'M51 73L65 49 98 35 137 47 151 76 143 131 100 160 55 130Z') +
    mirrored(path('#375078', 'M100 39L71 50 55 74 59 91 100 105Z') +
      path('#8ba1be', 'M98 42L77 52 57 78 84 72Z') +
      path('#ffe2ab', 'M98 41L71 49 56 76 75 52Z') +
      path('#151d35', 'M56 78L86 70 100 30 100 89 60 91Z') +
      path('#d29947', 'M100 35L88 63 64 73 53 69 57 85 92 91 100 110Z') +
      path('#ffedab', 'M54 70L66 76 91 65 100 39 100 58 92 78 59 80Z') +
      path('#060e1e', 'M54 83L100 93 100 113 64 107Z') +
      path(eye, 'M64 88L91 95 92 100 77 99Z') + path('#fffceb', 'M70 91L88 95 90 98 78 97Z') +
      path('#212f49', 'M57 91L81 105 100 109 100 155 62 129Z') +
      path('#627c9a', 'M58 96L76 113 100 116 100 147 69 123Z') +
      path('#bac9d0', 'M58 94L77 108 100 111 100 121 75 114Z') +
      path('#0f1b31', 'M72 118L77 122 79 132 74 128ZM82 123L87 125 89 139 84 135ZM92 125L96 127 96 144 93 141Z') +
      path('#e8ad51', 'M56 91L64 123 100 149 100 156 60 131Z') +
      path('#fff0af', 'M56 89L60 111 64 124 78 136 61 127Z')) +
    path('#e69b41', 'M99 41L111 75 100 118 89 75Z') + path('#fff6bf', 'M99 41L100 95 89 75Z') +
    path(dark, 'M100 59L107 75 100 88 93 75Z') + path(light, 'M100 63L100 83 95 75Z') +
    (great ? mirrored(path('#15283e', 'M66 57L46 52 24 17 22 53 39 83 66 94Z') +
      path('#d88531', 'M67 61L45 55 25 23 33 59 45 78 70 84Z') + path('#ffe69d', 'M26 25L43 65 67 74 67 62 45 55Z') +
      path('#fff6cb', 'M25 22L45 53 66 60 43 57Z') + path('#9b531f', 'M59 69L70 78 61 94 50 83Z') +
      path('#ffda72', 'M59 72L66 80 60 89 54 82Z')) : '') +
    (id === 'xbow' ? mirrored(path('#c99a62', 'M57 62L40 78 46 111 60 119 67 96Z') + path('#57313a', 'M51 80L63 90 55 108 47 99Z')) : '') +
    path('#071933', 'M100 113L144 95 140 130 100 155Z').replace('<path', '<path opacity=".34"');
}

function hood(id, [light, main, dark, eye]) {
  const mage = id === 'mag', rogue = id === 'asn';
  return path('#081a2c', 'M28 141L37 75 56 41 101 17 148 39 164 100 177 140 117 164 56 160Z') +
    path(main, 'M30 138L41 72 62 41 99 18 146 41 164 107 175 136 131 110 86 77 59 138Z') +
    path(light, 'M32 127L41 68 66 37 102 18 139 39 99 30 55 64Z') +
    path(dark, 'M99 28L122 46 145 94 111 77 83 78 49 122 68 59Z') +
    path('#09162a', 'M100 58L145 91 151 126 122 153 72 147 52 111 73 83Z') +
    path('#8c4842', 'M66 87L80 71 131 73 141 94 125 127 95 139 72 118Z') +
    path('#f7ac77', 'M75 82L122 71 134 86 120 112 104 123 76 102Z') +
    path('#ffc790', 'M77 91L99 95 89 103 77 101ZM107 91L105 108 116 104Z') +
    path('#17132a', 'M71 81L98 90 96 96 80 94 77 90 65 87ZM111 91L136 80 129 90 114 96Z') +
    path(eye, 'M78 88L94 93 83 92ZM113 93L129 86 124 91Z') +
    path(rogue ? '#402444' : '#482531', 'M73 72L89 65 81 85 70 94 93 68 94 85 111 65 131 74 139 104 147 72 110 46Z') +
    path(rogue ? '#b8bdcf' : '#ed9254', 'M91 62L79 84 87 76 87 87 106 62 103 78 117 60Z') +
    path('#0a182c', 'M61 92L80 107 111 102 141 94 124 137 99 151 69 127Z') +
    path(dark, 'M63 99L83 109 116 104 138 98 121 127 91 141 73 127Z') +
    path(main, 'M64 98L92 108 136 98 113 112 85 114ZM86 135L126 117 116 130Z') +
    path('#ffe19a', 'M30 128L65 64 99 42 144 66 173 124 142 74 100 54 69 70Z') +
    path(mage ? '#fbc562' : light, 'M99 34L126 64 108 56 99 70 88 55 67 66Z') +
    path(dark, 'M99 41L108 53 99 64 92 54Z') + path(eye, 'M99 45L103 54 99 60 96 54Z') +
    (id === 'snp' ? mirrored(path(main, 'M70 52L47 40 54 74 26 68 43 101 19 100 47 139 63 115 49 119Z') +
      path('#0e1c2c', 'M62 80L99 84 101 101 75 105 64 96Z') + path(eye, 'M70 87L94 88 92 96 79 99Z')) : '') +
    (id === 'due' ? path('#0b152c', 'M15 36L65 59 96 20 127 37 136 60 190 26 162 74 103 85 40 72Z') +
      path('#2b4a77', 'M30 52L67 65 99 40 135 67 177 44 159 70 102 78 42 71Z') +
      path('#ffd075', 'M11 33L69 60 97 19 137 60 192 25 137 67 99 30 72 67Z') + path(light, 'M89 63L100 42 110 65 100 76Z') : '') +
    (mage ? path(dark, 'M40 58L80 12 162 4 103 40 66 58Z') + path(light, 'M40 58L80 12 162 4 85 21Z') : '');
}

export function portrait(id, enemy = false) {
  const colors = palettes[id] || palettes.swd;
  const [light, main, dark] = colors;
  const armor = ['swd', 'tnk', 'spr', 'xbow'].includes(id);
  const mantle = mirrored(path('#0a182e', 'M0 200L9 150 39 124 68 116 100 136 100 200Z') +
    path(armor ? '#304965' : dark, 'M0 195L11 151 41 125 61 124 98 162 100 198Z') +
    path(armor ? '#91aec5' : main, 'M7 169L19 147 41 128 58 128 78 154 53 148Z') +
    path(armor ? '#fff1c6' : light, 'M4 176L10 150 42 124 56 124 69 131 41 131 18 151Z') +
    path('#10233e', 'M0 186L54 155 83 160 60 169 19 184 12 200 0 200Z') +
    path('#c98132', 'M4 175L51 148 78 154 83 164 54 157 6 184Z') +
    path('#ffe199', 'M3 174L51 147 73 152 52 151 5 179Z') +
    path(dark, 'M57 128L72 105 100 147 100 200 79 192Z') +
    path(main, 'M56 114L102 152 100 170 64 143Z') +
    path(light, 'M49 115L99 151 99 157 66 137Z'));
  const clasp = path('#ffde80', 'M100 154L118 168 100 190 82 168Z') + path('#9e5429', 'M83 168L118 168 100 190Z') +
    path('#221635', 'M100 159L112 168 100 182 88 168Z') + path(light, 'M100 161L108 168 100 179 92 168Z');
  const healer = id === 'char_healer';
  const halo = healer ? `<circle cx="100" cy="84" r="73" fill="#ffe48955" stroke="#ffe489" stroke-width="7"/>${mirrored(path('#fff2b4', 'M31 84L3 52 38 62 10 23 57 47 45 8 85 29Z'))}` : '';
  const linen = healer ? mirrored(path('#fff3ca','M23 146L49 53 100 18 70 70 51 132 81 162 85 200 65 200 58 169Z') +
    path('#bb8736', 'M20 154L47 50 100 8 100 28 49 60 30 143Z') + path('#ffe792', 'M63 116L58 143 78 171 74 199 84 199 85 161Z')) +
    path('#ffcf63', 'M100 3L122 37 100 71 78 37Z') + path('#176754','M93 17H107V29H117V43H107V55H93V43H83V29H93Z') : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 200 200" class="portrait"><g${enemy ? ' transform="translate(200 0) scale(-1 1)"' : ''}>${halo}${mantle}${armor ? knight(id, colors) : hood(id, colors)}${linen}${clasp}</g></svg>`;
}

export function banner(heroes) {
  const [front, lead, back] = heroes;
  return `<div class="company" aria-hidden="true">
    <div class="wing left-wing">${portrait(back, true)}</div>
    <div class="wing right-wing">${portrait(front)}</div>
    <div class="champion">${portrait(lead)}</div>
    <div class="embers"></div>
  </div>`;
}
