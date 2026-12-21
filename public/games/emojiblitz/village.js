// The roads and citizens share the same path network.
const streets = [
  'M200 118 L200 162 Q174 199 200 249',
  'M52 139 Q108 180 200 162 Q265 190 346 139',
  'M100 224 Q157 225 177 265',
  'M298 224 Q234 224 223 265',
  'M58 319 Q103 339 171 283',
  'M341 319 Q292 335 229 283',
  'M200 305 V403 Q193 436 132 440 Q97 452 54 534',
  'M200 403 Q217 441 270 440 Q300 446 346 534',
  'M200 403 V541 M54 534 Q109 555 200 541 Q280 562 346 534',
];
const routes = [
  'M200 118 L200 162 Q174 199 200 249',
  'M52 139 Q108 180 200 162 Q265 190 346 139',
  'M100 224 Q157 225 177 265 Q155 304 200 305',
  'M298 224 Q234 224 223 265 Q244 300 200 305',
  'M58 319 Q103 339 171 283 Q170 250 200 249',
  'M341 319 Q292 335 229 283 Q229 250 200 249',
  'M132 440 Q193 436 200 403 V305',
  'M270 440 Q217 441 200 403 V305',
  'M54 534 Q97 452 132 440 Q193 436 200 403',
  'M200 541 V305',
  'M346 534 Q300 446 270 440 Q217 441 200 403',
];
function landscape() {
  const done = restored(),
    tier = townTier(),
    winter = season() === 0;
  const river = 'M-10 364 Q60 341 116 356 T252 369 Q321 351 414 377';
  const pines = repeatArt(82, (j) => {
    const x = (j * 137 + 19) % 400,
      y = 85 + ((j * 73) % 498);
    if (
      x > 31 &&
      x < 369 &&
      !(
        y < 125 ||
        y > 559 ||
        (y > 399 && y < 453 && (x < 78 || x > 324)) ||
        (y > 255 && y < 328 && Math.abs(x - 200) > 65 && Math.abs(x - 200) < 94)
      )
    )
      return '';
    if (y > 338 && y < 395) return '';
    return artGroup(
      x,
      y,
      `<path fill="#281a4b" d="M-12 0L-6-13H-10L-4-24H-7L0-42 8-24H5L11-13H7L13 0Z"/><path fill="#44336a" d="M0-41L0-1H-10L-3-14H-7L-2-25H-5Z"/>${winter ? '<path fill="#bdb8df" d="M-5-30l5-12 5 12-5-3Z"/>' : ''}`,
      0.38 + (j % 8) * 0.09,
    );
  });
  const lamppost = (x, y) =>
    artGroup(
      x,
      y,
      '<path stroke="#29193b" stroke-width="3" d="M0 0v-19"/><path d="M-4-20l4-5 4 5-1 7h-6Z" stroke="#281b41" stroke-width="2" fill="#ffda86"/><circle class="lit-pane" cy="-17" r="3" fill="#ffdda4"/>',
    );
  const blossoms = repeatArt(72, (j) => {
    const x = (j * 61) % 400,
      y = 124 + ((j * 91) % 450);
    if ((y > 340 && y < 400) || j > 15 + done * 1.5) return '';
    return artGroup(
      x,
      y,
      '<path d="M-3 0l-3-4m4 3 2-6m-1 6 5-4" fill="none" stroke="#8871a3" stroke-width="1.5"/>' +
        (tier > 1 || stars() >= 15
          ? '<circle cy="-6" r="2" fill="#cda7cc"/><circle cx="4" cy="-4" r="1.5" fill="#e3becf"/>'
          : ''),
    );
  });
  return `<svg class="terrain" viewBox="0 0 400 576" preserveAspectRatio="none" aria-hidden="true">
 <defs><linearGradient id="night" x2="0" y2="1"><stop stop-color="#201441"/><stop offset="1" stop-color="#8865b7"/></linearGradient>
 <radialGradient id="moor"><stop stop-color="#604986"/><stop offset="1" stop-color="#38275e"/></radialGradient></defs>
 <rect width="400" height="126" fill="url(#night)"/>
 <g class="stars" fill="#f6eaff">${repeatArt(40, (j) => `<circle cx="${(j * 137) % 400}" cy="${(j * 37) % 81}" r="${j % 4 ? 0.8 : 1.5}" style="animation-delay:-${j * 0.31}s"/>`)}</g>
 <path d="M317 9a17 17 0 1 0 14 26Q310 38 317 9" class="lit-pane" fill="#f9e3b0"/>
 <path class="mist" d="M28 33q5-9 16-6 11-14 25 0 11-3 19 6M241 49q10-10 18-6 9-12 23 0 9-2 17 6" fill="#a18abb" opacity=".24"/>
 <path d="M0 64l42-24 34 26 33-17 63 42 54-34 26 13 35-25 48 26 43-32 22 16v81H0Z" fill="#523978"/>
 <path d="M0 96L74 61 117 88 172 60 238 86 310 59 363 83 400 71V170H0Z" fill="#302155"/>
 <path d="M0 110Q200 37 400 110V576H0Z" fill="url(#moor)"/>
 <path d="M0 146Q200 100 400 155M0 330Q200 298 400 337M0 416Q230 385 400 425" stroke="#705994" stroke-width="25" opacity=".18" fill="none"/>
 <path d="M104 103Q200 54 296 103V123Q200 170 104 123Z" fill="#281844"/>
 <ellipse cx="200" cy="108" rx="98" ry="34" fill="#67508a"/>
 <path d="M177 134h46l10 24h-66Z" fill="#9281aa" stroke="#4b396b" stroke-width="3"/>
 <path d="M176 140h48m-51 6h54m-57 6h60" stroke="#493367" stroke-width="3"/>
 ${pines}${blossoms}
 <g stroke-linecap="round" fill="none">
 ${streets.map((d) => `<path d="${d}" stroke="#342357" stroke-width="16"/><path d="${d}" stroke="${tier >= 2 ? '#88729e' : '#705985'}" stroke-width="12" stroke-dasharray="${tier ? 'none' : '28 3 16 1'}"/><path d="${d}" stroke="#b497bb" opacity=".5" stroke-width="6" stroke-dasharray="2 8 6 9"/>`).join('')}
 <path d="${river}" stroke="#271943" stroke-width="40"/><path d="${river}" stroke="#7362a4" stroke-width="32"/><path d="${river}" stroke="#433879" stroke-width="28"/>
 <path class="current-water" d="${river}" stroke="#9287d5" stroke-width="2" stroke-dasharray="11 23 6 35"/>
 </g>
 <g stroke="#342347" stroke-width="2"><path fill="#766291" d="M178 399v-57q22-8 44 0v57Z"/>${repeatArt(8, (j) => `<rect x="181" y="${341 + j * 7}" width="38" height="7" rx="1" fill="${tier >= 2 ? '#b29ec2' : '#987282'}"/>`)}
 <path d="M178 394q-5-28 0-56m44 0q5 28 0 56" stroke="#c1a6bd" stroke-width="5" fill="none"/></g>
 ${[
   [177, 344],
   [223, 344],
   [177, 402],
   [223, 402],
   [119, 174],
   [281, 174],
   [114, 313],
   [286, 313],
   [164, 465],
   [237, 465],
   [88, 545],
   [310, 545],
 ]
   .slice(0, 2 + tier * 2)
   .map(([x, y]) => lamppost(x, y))
   .join('')}
 <ellipse fill="#34244f" cx="200" cy="284" rx="34" ry="23"/>
 <ellipse fill="#52609e" cx="200" cy="278" rx="29" ry="18" stroke="#bba8cb" stroke-width="6"/>
 <path d="M195 280v-16h10v16" stroke="#35255b" fill="#b8a5c6"/>
 <ellipse cx="200" cy="262" rx="14" ry="6" fill="#8176b5" stroke="#d0bbda" stroke-width="3"/>
 ${done >= 5 ? '<path class="jets" fill="none" stroke="#c5cffa" stroke-width="2.5" d="M200 260q-12-34-20 18m20-18q13-34 20 18m-20-18v-27"/>' : ''}
 ${tier >= 4 ? '<path fill="#ffcf77" d="M200 228l5 10-5 9-5-9Z"/>' : ''}
 ${Object.keys(S.awards).length >= 3 ? artGroup(152, 374, '<path fill="#baa4c9" d="M-11 4v-5h5v-11h12v11h5v5Z"/><path fill="#ffdb93" d="M-7-22H7Q8-10 0-10T-7-22"/>') : ''}
 ${stars() >= 30 ? pennant(117, 121) + pennant(283, 121) : ''}
 ${season() === 3 ? repeatArt(6, (j) => lamppost(40 + j * 60, 572)) : ''}
 </svg>`;
}
const lots = [
  [200, 118],
  [52, 139],
  [346, 139],
  [100, 224],
  [298, 224],
  [58, 319],
  [341, 319],
  [132, 440],
  [270, 440],
  [54, 534],
  [200, 541],
  [346, 534],
];
const repeatArt = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const artGroup = (x, y, body, s = 1) =>
  '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + body + '</g>';
const pennant = (x, y) =>
  artGroup(
    x,
    y,
    '<path stroke="#d6b37f" stroke-width="2" d="M0 0v-15"/><path class="banner" fill="#edb46f" d="M0-15l14 4-14 5Z"/>',
  );
const pane = (x, y) =>
  artGroup(
    x,
    y,
    '<path class="lit-pane" fill="#ffdb87" stroke="#432c53" stroke-width="2" d="M-4 0v-8a4 4 0 0 1 8 0v8Z"/>',
  );
const door = (x, y) =>
  artGroup(
    x,
    y,
    '<path fill="#362041" stroke="#e1bcc3" stroke-width="2" d="M-8 0v-14a8 8 0 0 1 16 0V0Z"/><path stroke="#825770" stroke-width="2" d="M0 0v-21"/><circle cx="3" cy="-8" r="1.5" fill="#f2ba66"/>',
  );
function turret(x, y, s, flag) {
  return artGroup(
    x,
    y,
    '<path fill="#a28cb7" d="M-11 0v-38h22V0Z"/><path fill="#705682" stroke="none" d="M5 0v-37h5V0Z"/><path fill="#71469d" d="M-15-36L0-62 15-36Z"/><path fill="#b395df" stroke="none" d="M-11-38L0-59-4-38Z"/>' +
      pane(0, -16) +
      (flag ? pennant(0, -61) : ''),
    s,
  );
}
function castleArt(l) {
  return (
    '<g stroke="#281936" stroke-linejoin="round" stroke-width="2.5">' +
    (l >= 4 ? turret(34, 64, 0.82, l >= 8) + turret(76, 64, 0.82, l >= 8) : '') +
    turret(55, 69, l >= 2 ? 1.13 : 0.92, l >= 1) +
    '<path fill="#b09bc6" d="M16 89V51h10v6h8v-6h9v6h8v-6h9v6h8v-6h9v6h8v-6h9v38Z"/>' +
    (l >= 3 ? pane(32, 78) + pane(78, 78) : '') +
    turret(15, 90, l >= 5 ? 1.12 : 0.83, l >= 7) +
    turret(95, 90, l >= 5 ? 1.12 : 0.83, l >= 7) +
    '<path fill="' +
    (l >= 6 ? '#f0bd78' : '#896492') +
    '" d="M40 91V69l15-10 15 10v22Z"/>' +
    door(55, 92) +
    (l >= 9 ? '<path fill="#fdd487" d="M47 59l-2-11 6 4 4-8 4 8 6-4-2 11Z"/>' : '') +
    (l >= 10 ? '<path stroke="#ffd17e" d="M3 52h24m56 0h24M42 30h26"/>' : '') +
    (l === 11 ? '<path class="crystal" fill="#fff2a5" d="M55 2l5 9-5 8-5-8Z"/>' : '') +
    '</g>'
  );
}
function cottage(x, y, s, roof) {
  return artGroup(
    x,
    y,
    '<path fill="#b39bb7" d="M-31 0v-34h62V0Z"/><path fill="#775375" d="M19 0v-36h12V0Z"/><path fill="' +
      roof +
      '" d="M-39-33l14-22h49l15 22Z"/><path stroke="#d0a9d7" d="M-27-49h53M-32-42h64"/>' +
      door(0, 0) +
      pane(-19, -10) +
      pane(19, -10),
    s,
  );
}
function facade(i, l, plot = false) {
  const gold = '#ffcf7b',
    roof = l === 3 ? '#945aac' : '#694996';
  const body = cottage(55, 85, 1, roof);
  const hall =
    '<path fill="#c3adc7" d="M18 82V40h74v42Z"/><path fill="' +
    roof +
    '" d="M10 43L55 15 100 43Z"/>' +
    repeatArt(
      4,
      (k) => '<rect fill="#e2ccce" x="' + (20 + k * 21) + '" y="44" width="8" height="38"/>',
    ) +
    door(55, 83) +
    '<path stroke="#b9a4c2" stroke-width="6" d="M12 85h86"/>';
  const main = [
    () => castleArt(l),
    () => cottage(39, 69, 0.86, roof) + cottage(73, 87, 0.82, '#865277'),
    () =>
      hall +
      '<circle class="lit-pane" cx="55" cy="32" r="9" fill="' +
      gold +
      '"/><path stroke="#9a664c" stroke-width="3" d="M55 27v10"/>',
    () =>
      '<path fill="#71506a" d="M25 47V20h13v27Z"/><g class="smoke" fill="#bea9d0" stroke="none"><circle cx="31" cy="14" r="6"/><circle cx="26" cy="6" r="4"/></g>' +
      body +
      '<path fill="#432c4a" d="M16 88V71a15 15 0 0 1 30 0v17Z"/><path class="ember" fill="#ffa057" d="M21 83l3-15 5 5 7-10 5 20Z"/><path fill="#a49bbb" d="M67 68h35l-12 8v9H75v-9Z"/>',
    () =>
      body +
      '<circle cx="55" cy="36" r="17" fill="#f6dccd"/><path stroke="#a4476b" stroke-width="7" d="M55 25v22M44 36h22"/>',
    () =>
      body +
      '<path class="page-turn" fill="#f1d6ab" d="M55 30q-11-9-22-6v21q12-2 22 6 10-8 22-6V24q-11-3-22 6v21Z"/>',
    () =>
      '<path fill="#78506b" d="M18 79V38h74v41Z"/>' +
      repeatArt(7, (k) =>
        artGroup(19 + k * 12, 82, '<path fill="#ab7c76" d="M-5 0v-43l5-10 5 10V0Z"/>'),
      ) +
      '<g class="practice"><path stroke="#50314c" stroke-width="7" d="M55 85V27"/><circle fill="#ead2c6" cx="55" cy="43" r="24"/><circle fill="#ae597b" cx="55" cy="43" r="16"/><circle fill="#f7c584" cx="55" cy="43" r="7"/></g>',
    () =>
      body +
      '<path fill="#8062a2" d="M20 48l2-32 20 14h26l20-14 2 32Z"/><g fill="#ffd7a0"><ellipse cx="55" cy="45" rx="11" ry="8"/>' +
      [44, 55, 66]
        .map((x) => '<circle cx="' + x + '" cy="' + (x === 55 ? 29 : 33) + '" r="4"/>')
        .join('') +
      '</g>',
    () =>
      body +
      repeatArt(6, (k) =>
        artGroup(
          10 + k * 15,
          55,
          '<path fill="' + (k % 2 ? '#b66789' : '#e8b78f') + '" d="M0 0l7-23h12L15 0q-7 12-15 0Z"/>',
        ),
      ) +
      '<path fill="#915975" d="M15 69h80v16H15Z"/><path stroke="#ffca8a" d="M15 75h80"/>',
    () =>
      '<path fill="none" stroke="#c69998" stroke-width="6" d="M32 87L55 44 78 87"/><g class="wheel"><circle fill="none" stroke="#dbb389" stroke-width="4" cx="55" cy="44" r="34"/>' +
      repeatArt(
        8,
        (k) =>
          '<g transform="rotate(' +
          k * 45 +
          ' 55 44)"><path stroke="#c8a7c8" d="M55 44V10"/><rect class="lit-pane" x="48" y="4" width="14" height="13" rx="5" fill="#df9c7d"/></g>',
      ) +
      '<circle cx="55" cy="44" r="8" fill="' +
      gold +
      '"/></g>',
    () =>
      '<path fill="#8660ac" d="M21 48a34 34 0 1 1 68 0Z"/>' +
      hall +
      '<path fill="' +
      gold +
      '" d="M43 24h24q0 12-10 13v4h-4v-4q-10-1-10-13Z"/>',
    () =>
      turret(55, 89, 1.28, false) +
      '<path class="crystal" fill="#d9b7ff" d="M55 3l11 18-11 15-11-15Z"/>',
  ][i]();
  return (
    '<svg class="facade' +
    (!l && plot ? ' unfinished' : '') +
    '" viewBox="0 0 110 98" aria-hidden="true"><ellipse fill="#211332" opacity=".6" cx="55" cy="86" rx="49" ry="11"/><g stroke="#2c1a41" stroke-width="3" stroke-linejoin="round">' +
    (i && l >= 2 ? turret(91, 76, 0.88, l === 3) : '') +
    main +
    (i && l >= 2
      ? artGroup(
          17,
          86,
          '<path stroke="#bca4c3" d="M0 0v-19"/><path class="lit-pane" fill="#ffd687" d="M-5-15L0-22 5-15 4-8H-4Z"/>',
        )
      : '') +
    (i && l === 3 ? pennant(18, 36) + '<path stroke="#efbd72" d="M14 88h82"/>' : '') +
    (!l
      ? '<path stroke="#412643" stroke-width="7" d="M35 84l36-18m-31 1 31 20"/><path stroke="#a77c73" stroke-width="4" d="M35 84l36-18m-31 1 31 20"/>'
      : '') +
    '</g></svg>'
  );
}
