import { icon, portrait, starRow } from './art.js';
import { campaignNodes, ROUTES, routeOf } from './meta.js';

import { HEIGHT, position, trails } from './route.js';

// Coast, ruins and volcanic hills have separate sea, land, stone, foliage,
// trail and canopy palettes. All props are original faceted vector shapes.
const palettes = [
  ['#127eaa','#43e2cd','#c6fff1','#ffe396','#87c854','#c7e964','#52ac49','#23794c','#135446','#255745','#85938c','#485f62','#f1bf72','#ffe197','#f18738','#a44227'],
  ['#124385','#3ebcde','#a6ffea','#eed591','#3aaa88','#91d486','#268f7d','#206664','#133b53','#0c4955','#95b3a3','#4b6670','#e0b37b','#ffdfaa','#50cbd9','#136c92'],
  ['#622743','#fa6b31','#ffc446','#efad55','#b8563c','#eb964f','#893b46','#73313c','#401f3e','#432338','#9c7271','#594252','#d58952','#ffc26e','#dc312f','#762545'],
];

const prop = (id, x, y, k = 1, mirror = false) => `<use href="#vd-${id}" transform="translate(${x} ${y}) scale(${mirror ? -k : k} ${k})"/>`;
const props = (id, places) => places.map(([x, y, k], i) => prop(id, x, y, k, !!(i % 2))).join('');
function landscape(chapter, choice) {
  const theme = (chapter - 1) % 3;
  const [sea, water, surf, sand, grass, lime, leaf, pine, deep, shadow, rock, stone, soil, track, roof, roofDark] = palettes[theme];
  const island = `M-40 104L-25 17 240 -30H545L686 138 710 226 640 318 676 394 606 477 578 543
    645 618 623 704 575 747 652 827 645 936 567 1021 619 1118 566 1221 659 1314 601 1457
    645 1598 623 1684 575 1727 652 1807 645 1916 554 1959 557 2017 465 2087 353 2096 303 2147
    171 2132 113 2088 24 2079 -29 1989 21 1933 -13 1858 59 1781 38 1717 71 1679 32 1536 59 1476 8 1397 48 1322
    -29 1257 22 1110 92 1030 19 927 59 801 38 737 71 699 32 556 59 496 8 417 48 342 -29 277Z`;
  const branches = trails(choice).map(([key, d]) => `<path id="vd-road-${key}" d="${d}"/>`).join('');
  const fragments = Array.from({ length: 240 }, (_, i) => {
    const x = (i * 313 + chapter * 59) % 1117 - 230, y = (i * i * 71 + i * 13) % 2147;
    return `<path d="M${x} ${y}l8 -2 6 3-6 2z" fill="${i % 2 ? lime : pine}" opacity=".4"/>`;
  }).join('');
  const cliff = Array.from({ length: 36 }, (_, i) => {
    const x = (i * 101) % 771 - 70, y = (i * 71) % 1310;
    return `<path fill="${i % 3 ? rock : '#eed9a4'}" opacity=".35" d="M${x} ${y}l24 -28 48 35 -9 193-35 27z"/>`;
  }).join('');
  const fronds = Array.from({ length: 7 }, (_, i) => `<g transform="rotate(${i * 51} 0 0) scale(${i % 2 ? .92 : 1.1})">
    <path d="M-1 0Q10-35 63-14L53-12 68-1Q58-3 48 2L42-4 41 3 30 4 24-4 24 5 10 3Z" fill="${pine}"/>
    <path d="M0 0Q14-30 63-14L44-12 53-9 37-7 29-12 31-5Z" fill="${i % 2 ? lime : leaf}"/>
    <path d="M2 0Q21-13 46-9" stroke="${leaf}" fill="none" stroke-width="2"/></g>`).join('');
  const buildings = theme === 1 ? 'ruin' : 'hut';
  return `<svg class="world-art" viewBox="-500 0 1640 ${HEIGHT}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
    <linearGradient id="vd-sea" x2=".7" y2="1"><stop stop-color="${sea}"/><stop offset=".55" stop-color="${water}"/><stop offset="1" stop-color="${sea}"/></linearGradient>
    <linearGradient id="vd-grass" x2=".2" y2="1"><stop stop-color="${leaf}"/><stop offset=".55" stop-color="${grass}"/><stop offset="1" stop-color="${lime}"/></linearGradient>
    <pattern id="vd-pebble" patternUnits="userSpaceOnUse" width="53" height="40" patternTransform="rotate(-17)">
      <path fill="#ffedb1" opacity=".62" d="M2 7l6-4 14 1 4 5-5 3-15 1zM37 24l6-2 5 4-2 4-11 1z"/>
      <path fill="#a36630" opacity=".33" d="M9 23l6-4 12 1 5 6-13 5-10-3zM42 9l4-2 3 4-6 2zM2 36l4-2 5 3-6 3z"/>
    </pattern>
    <pattern id="vd-foam" patternUnits="userSpaceOnUse" width="144" height="106"><g fill="${surf}">
      <path opacity=".3" d="M0 5l37-4 24 5-38 3zM72 69l35-5 27 5-36 2zM9 91l16-2 12 4-18 2z"/>
      <path opacity=".65" d="M8 42l33-2 22 3-44 1zM81 13l17-3 19 3-21 2zM62 94h20l-6 3z"/>
    </g></pattern>
    <pattern id="vd-grain" patternUnits="userSpaceOnUse" width="121" height="106">
      <path d="M11 27l-5 -8 9 5 7-11-1 11 9-5-5 8ZM68 77l-4-9 9 8 7-5-2 6Z" fill="${pine}" opacity=".34"/>
      <path d="M82 23l-7-8 13 5 3-10 4 11 9-4-6 7zM23 88l12-4 10 3-12 3z" fill="${lime}" opacity=".8"/>
      <circle cx="15" cy="66" r="2.7" fill="#fff7cd"/><circle cx="21" cy="64" r="2.4" fill="#f9bd45"/>
    </pattern>
    <path id="vd-land" d="${island}"/><clipPath id="vd-landclip"><use href="#vd-land"/></clipPath>
    <g id="vd-rock"><ellipse cy="2" rx="33" ry="10" fill="${deep}" opacity=".39"/>
      <path fill="${stone}" d="M-28 0L-20-24 0-39 23-26 31-4 4 7Z"/>
      <path fill="${rock}" d="M-28 0L-20-24 1-38 12-17-5-2Z"/>
      <path fill="#d6d4b7" d="M-20-24L0-39 21-26-3-22Z"/><path fill="${pine}" opacity=".74" d="M-30 0l12-6 2 6 13-6-3 10z"/>
    </g>
    <g id="vd-bush"><ellipse cy="1" rx="32" ry="12" fill="${deep}" opacity=".4"/>
      <path d="M-31-7l7-12 9-1 5-10 16-5 10 10 11 2 4 18-15 9-29 2Z" fill="${pine}"/>
      <path d="M-30-8l10-14 8 4 6-14 16-2 8 9 10 4-14 8-9-3-11 10-8-5-5 8z" fill="${leaf}"/>
      <path d="M-26-15l6-8 8 4-7 2zM-10-20l4-12 14-2 7 6-14-2z" fill="${lime}"/>
      <path d="M-19-5l6-8 7 6-7 5zm23-11l5-6 6 6-6 3z" fill="#ffb539"/>
    </g>
    <g id="vd-palm">
      <ellipse cx="26" cy="2" rx="55" ry="13" fill="${shadow}" opacity=".36"/>
      <path d="M-12 2Q14-38-8-91L4-94Q29-34 13 4Z" fill="#80462e" stroke="#52332b" stroke-width="3"/>
      <path d="M-11 2Q15-37-8-91L0-90Q18-26 1 3Z" fill="#d89348"/>
      <path d="M-7-78l16-4M-1-62l16-3M2-44l17-2M0-25h17M-4-10l18 3" stroke="#613425" stroke-width="4"/>
      <g transform="translate(1 -87) scale(1 .75) rotate(-24)">${fronds}</g>
      <path fill="#f6ce42" d="M-8-91l5-7 7 6-2 8-7-1zM4-83l4-8 7 4-4 7z"/>
      <path d="M-21 5L-29-14-12-4-10-16 0-1 14-21 12-5 30-11 19 4Z" fill="${leaf}"/>
    </g>
    <g id="vd-fence" stroke-linejoin="round">
      <path d="M0 0L111 29" stroke="${shadow}" opacity=".38" stroke-width="12"/>
      <path d="M-5-12L113 18M-5-26L113 4" stroke="#5c3525" stroke-width="9"/>
      <path d="M-5-15L113 15M-5-29L113 1" stroke="#e79944" stroke-width="4"/>
      ${[0, 34, 68, 102].map(x => `<g transform="translate(${x} ${x / 4})"><path d="M-6 4V-34L0-42 6-33V4Z" fill="#92502a" stroke="#562d22" stroke-width="2"/><path d="M-6 1V-34L0-42 4-35-2-33V1Z" fill="#ffce75"/></g>`).join('')}
    </g>
    <g id="vd-hut">
      <path d="M-67-6L-8 23 89-9 21-43Z" fill="${shadow}" opacity=".52"/>
      <path d="M-52-4V-58L-11-73 46-50V-2L-9 14Z" fill="#7f4128"/>
      <path d="M-53-4V-63L-11-45V14Z" fill="#cc8942"/>
      <path d="M-1 10V-22L17-26V5Z" fill="#47292a"/>
      <path d="M-44-39l22 7v15l-22-6zM26-29l13-4v12l-13 3z" fill="#ffd56a" stroke="#613523" stroke-width="3"/>
      <path d="M-12 11L-10-38M46-1V-48M-53-6V-59" stroke="#59342a" stroke-width="7"/>
      <path d="M-66-44L-31-97 26-111 66-55 64-45-7-24-66-36Z" fill="${roofDark}" stroke="#623627" stroke-width="4"/>
      <path d="M-64-47L-31-99 27-111-8-33Z" fill="${roof}"/><path d="M-7-34L26-111 63-53Z" fill="${roofDark}"/>
      <path d="M-59-59l55 9M-46-77l50 9M-34-94l53 6M0-48l54-15M11-70l32-9M19-89l17-6" stroke="#ffe394" stroke-width="4" opacity=".55"/>
      <path d="M-38-98l65-16 32 52" stroke="#ffc16a" fill="none" stroke-width="5"/>
      <path d="M15-113v-35" stroke="#653c2a" stroke-width="5"/><path d="M16-149l35 6-9 7 6 7-32-4Z" fill="#dd3944"/>
      <path d="M-5 12l27-8 12 8-29 9zM4 22l29-9 10 6-31 11Z" fill="#f6c272" stroke="#8e572f" stroke-width="2"/>
    </g>
    <g id="vd-guardian">
      <ellipse cy="3" rx="44" ry="14" fill="${shadow}" opacity=".4"/>
      <path d="M-34-12L-25-25 21-30 34-21V0L4 10-34 1Z" fill="${stone}"/><path d="M-34-12L-19-26 29-19 4-5Z" fill="${rock}"/>
      <path d="M-25-24L-30-81-12-95 29-86 26-28 4-15Z" fill="${stone}" stroke="${deep}" stroke-width="4"/>
      <path d="M-23-26L-27-81-1-74 3-15Z" fill="${rock}"/><path d="M-30-84L-8-98 31-87 3-76Z" fill="#e6d4a4"/>
      <path d="M-23-70l21 12 29-11-12 20-29 3zM-15-32l11-10 22 4-3 6z" fill="#1d3c3d"/>
      <path d="M-17-63l13 6-3 5-8-4zm26 7l11-5-4 8-8 2z" fill="#ffdf64"/>
      <path d="M-29-86l-5-17 14 6 5-20 11 14 15-10 2 15 21-1-10 14-24 6z" fill="${pine}"/><path d="M-21-94l14 3 25-7-8 12-13 1z" fill="${lime}"/>
    </g>
    <g id="vd-ruin">
      <ellipse cy="4" rx="70" ry="18" fill="${deep}" opacity=".5"/>
      <path d="M-57 3V-80Q-56-134 0-125T51-80V-1H19V-76Q-6-107-23-76V7Z" fill="${rock}" stroke="${stone}" stroke-width="8"/>
      <path d="M-64-90l51-4-3 17h-47zM11-85l48-7v17H12zM-60-18l43 3 3 23h-51zM14-21l41-2 10 20H12z" fill="#d5c593" stroke="${stone}" stroke-width="5"/>
      <path d="M-61-99Q-33-151 30-122L3-116-3-80-14-106-34-101-50-48Z" fill="${leaf}"/>
    </g>
    <g id="vd-tower">
      <path d="M-36 0V-94H36V0Z" fill="${stone}" stroke="${deep}" stroke-width="5"/><path d="M-31-2V-94H4V-2Z" fill="${rock}"/>
      <path d="M-47-86V-111H-26V-99H-12V-111H12V-99H25V-111H47V-86Z" fill="#d6c498" stroke="${stone}" stroke-width="5"/>
      <path d="M-20-78H20V-26L0-12-20-26Z" fill="#b52936" stroke="#751e24" stroke-width="3"/>
      <path d="M-14-67L0-51 14-67 0-36Z" fill="#ffcd57"/>
    </g>
    <g id="vd-fort">
      <path d="M-185 3L-158-78H-97L-76-112H78L102-78H158L183 3Z" fill="${stone}" stroke="${deep}" stroke-width="8"/>
      <path d="M-73 0V-65L-40-99H40L74-65V0Z" fill="${rock}"/>
      <path d="M-53 0V-57L-24-86H24L53-57V0Z" fill="#291d31" stroke="#edbc6b" stroke-width="8"/>
      <path d="M-30-16V-62M-10-16V-71M10-16V-71M30-16V-62" stroke="#674138" stroke-width="8"/>
      ${prop('tower',-119,4,1.12)}${prop('tower',119,4,1.12,true)}
      <path d="M-79-97L-48-146H48L79-97Z" fill="#953345" stroke="#642234" stroke-width="6"/>
      <path d="M-19-106L0-134 19-106 0-90Z" fill="#ffe190" stroke="#a35b28" stroke-width="5"/>
    </g>
    <g id="vd-islet"><ellipse rx="164" ry="79" fill="${surf}" opacity=".55"/><ellipse rx="151" ry="69" fill="${sand}"/>
      <ellipse rx="146" ry="62" cy="-14" fill="${stone}"/><ellipse cy="-37" rx="135" ry="60" fill="url(#vd-grass)"/>
      ${prop('rock',70,-14,1.1)}${prop('palm',-59,-15,1.2)}${prop('bush',16,-4,1.1)}${prop(buildings,27,-44,.76)}
    </g>
    <g id="vd-road">${branches}</g>
  </defs>
  <path d="M-500-180h1640v2380H-500Z" fill="url(#vd-sea)"/><path d="M-500-180h1640v2380H-500Z" fill="url(#vd-foam)"/>
  <path d="M-162 164L-95-16 16-95 135-52 233-129 305-89 357-93 419-115 514-37 643-78 788 108 675 187Z" fill="${stone}"/>
  <path d="M-95-16L16-95-9 21 82-7 40 77 233-129 212-31 357-93 303 78 418-115 483 12 421-29 398 77 643-78 592 76Z" fill="${rock}"/>
  ${props('islet',[[-182,274,.83],[896,400,1.13],[-176,714,.93],[893,1000,.95],[-279,1169,1.1],[900,56,.61],[-183,1541,.83],[794,1701,.97],[946,1342,1.2],[-147,1977,.78],[882,2110,1.14]])}
  <g stroke-linejoin="round"><use href="#vd-land" transform="translate(0 51)" stroke="${surf}" stroke-width="48" fill="${surf}" opacity=".55"/>
    <use href="#vd-land" transform="translate(0 42)" stroke="${sand}" stroke-width="32" fill="${sand}"/>
    <use href="#vd-land" transform="translate(0 32)" stroke="${stone}" stroke-width="9" fill="${stone}"/>
    <g transform="translate(0 31)" clip-path="url(#vd-landclip)">${cliff}<g transform="translate(0 1030)">${cliff}</g></g>
    <use href="#vd-land" y="12" stroke="${deep}" stroke-width="8" fill="${pine}"/>
    <use href="#vd-land" stroke="${leaf}" stroke-width="5" fill="url(#vd-grass)"/>
    <use href="#vd-land" fill="url(#vd-grain)" stroke="${lime}" stroke-width="6"/>
  </g>
  <g clip-path="url(#vd-landclip)">
    <path d="M-50 260L95 174 183 178 231 230 384 224 532 156 701 164V0H-50Z" fill="${pine}"/>
    <path d="M209 591Q215 425 324 402Q448 465 389 647Q351 687 236 634Z" fill="${pine}"/>
    <path d="M213 568Q224 393 329 377Q427 435 389 585L329 634 246 591Z" fill="${rock}"/>
    <path d="M215 522L243 407 323 363 381 409 397 520 348 574 258 556Z" fill="${leaf}" stroke="${lime}" stroke-width="9"/>
    <path d="M414 2041Q351 1957 464 1915T723 1927V2112Z" fill="${leaf}"/>
    <path d="M-53 1716Q137 1684 183 1758T9 1925Z" fill="${leaf}"/>
    <path d="M380 1572L402 1406 523 1421 647 1537 574 1692 393 1679Z" fill="${stone}"/>
    <path d="M380 1528L402 1401 523 1412 647 1498 574 1642 404 1622Z" fill="${leaf}" stroke="${lime}" stroke-width="7"/>
    <path d="M258 903L328 851 366 868 399 988 353 1124 296 1117 239 1054Z" fill="${stone}"/>
    <path d="M258 893L328 841 366 858 399 968 353 1064 290 1082 245 1005Z" fill="${leaf}" stroke="${lime}" stroke-width="9"/>
    ${fragments}
    <path d="M291 539L344 546 356 638Q326 689 273 644Z" fill="${water}" stroke="${surf}" stroke-width="6"/>
    <ellipse cx="315" cy="642" rx="66" ry="23" fill="${water}" stroke="${surf}" stroke-width="5"/>
    <path d="M292 546l-8 88m38-78 4 59m12-68 5 91" stroke="${surf}" stroke-width="7" stroke-linecap="round" opacity=".75"/>
    <ellipse cx="318" cy="543" rx="46" ry="14" fill="${water}"/>
    <path d="M316 121L268 181 245 211H397L368 180Z" fill="${soil}"/>
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M324 2174Q436 2098 233 1980" stroke="${soil}" stroke-width="71"/>
      <path d="M324 2174Q436 2098 233 1980" stroke="${track}" stroke-width="56"/>
      <use href="#vd-road" stroke="${shadow}" stroke-width="83" opacity=".4" transform="translate(0 6)"/>
      <use href="#vd-road" stroke="#a36d36" stroke-width="76"/>
      <use href="#vd-road" stroke="${soil}" stroke-width="70"/>
      <use href="#vd-road" stroke="${track}" stroke-width="56"/>
      <use href="#vd-road" stroke="url(#vd-pebble)" stroke-width="64"/>
    </g>
  </g>
  ${prop('fort',320,147)}
  ${props('fence',[[80,262,.8],[538,264,.77],[93,486,.7],[537,502,.66],[240,668,.63],[404,663,.56],[263,887,.81],[519,1172,.79],[85,1241,.7],[556,1292,.76],[235,1378,.77],[433,1362,.77]])}
  ${props('rock',[[65,147,1.5],[560,167,1.1],[53,304,.9],[571,362,1.45],[74,652,.7],[228,563,.72],[258,599,.76],[403,593,.84],[599,710,.94],[56,938,1.27],[302,1114,.79],[93,1093,1.43],[591,1314,.85],[382,1649,.7]])}
  ${props('palm',[[81,218,.78],[564,251,.86],[395,325,.71],[61,448,.98],[569,457,.83],[383,484,.77],[75,586,.63],[559,660,.61],[85,800,.95],[303,1007,.79],[541,1155,.98],[122,1168,.97],[78,1449,.77],[553,1515,.94],[462,1663,.88]])}
  ${props(buildings,[[71,355,.72],[310,494,.91],[319,1043,.72],[300,1361,.84],[480,1580,.97]])}
  ${prop('hut',choice === 'fortified' ? 134 : 510, 932, .91)}
  ${props('guardian',[[228,177,.8],[410,177,.8],[112,337,.85],[233,639,.68],[420,620,.75],[342,938,.83],[232,1430,.78],[398,1430,.78],[166,1540,.75],[443,1731,.8]])}
  ${props('bush',[[39,252,1],[544,300,.9],[576,404,.9],[106,407,.67],[277,502,.61],[350,504,.9],[264,641,.71],[396,644,.63],[92,699,.93],[571,742,.81],[279,1024,.77],[333,1098,.85],[165,1238,.8],[457,1286,.82],[366,1411,.84],[107,1578,.74],[444,1593,1.05],[493,1669,.81]])}
  <g transform="translate(0 980)">
    ${props('fence',[[282,815,.73],[307,964,.86],[114,1084,.83],[578,966,.88],[370,654,.66]])}
    ${props('rock',[[56,938,1.27],[166,849,.76],[461,954,.94],[411,1081,.79],[93,1093,1.43],[204,1137,.83]])}
    ${props('palm',[[104,733,.95],[74,910,1.12],[537,901,.91],[432,1029,.94],[132,1020,.66],[236,1131,.6],[552,1029,1.17]])}
    ${props(buildings,[[94,837,.72],[520,978,1.04],[365,1057,.58]])}
    ${props('guardian',[[176,860,.75],[500,814,.96],[159,1117,.92]])}
    ${props('bush',[[115,811,.7],[148,891,.94],[178,879,.66],[474,863,.87],[552,936,.95],[447,1017,.68],[65,993,.78],[141,1033,.87],[305,1124,.84],[482,1089,1.09]])}
  </g>
  </svg>`;
}

// Cleared nodes stay tappable for replays and show their best star rating.
function node(n, selected, fork) {
  const current = n.current && !n.completed, chosen = n.level === selected && (!n.path || n.path === fork);
  const title = n.stage === 4 ? `${n.path === 'ambush' ? '4A' : '4B'} · ${ROUTES[n.path].title}` : n.stage === 9 ? '9 · Gatekeeper' : n.boss ? '10 · Boss' : '';
  const mark = n.completed ? icon('check', 28) : n.boss ? icon('skull', 34) : n.locked ? icon('lock', 21) : n.stage;
  return `<button type="button" class="way ${current ? 'active' : ''} ${n.completed ? 'cleared' : ''} ${n.boss ? 'summit' : ''} ${n.bypassed ? 'bypassed' : ''}"
    style="left:${n.xPercent}%;top:${n.yPercent}%" aria-label="Stage ${n.chapter}-${n.stage}${title ? ' · ' + title : ''}${n.completed ? ` · cleared · best ${n.stars} of 3 stars · replay` : ''}"
    data-node="${n.nodeId}" aria-pressed="${chosen}" data-do="level:${n.level}:${n.path || ''}" ${n.current || n.completed ? '' : 'disabled'}>
    ${n.completed ? starRow(n.stars, 15) : ''}<span class="disc">${mark}</span>${n.boss ? `<i>${icon('crown', 24)}</i>` : ''}
    <span class="way-title">${title || `${n.chapter}-${n.stage}`}</span></button>`;
}

const terrain = new Map();
export function atlas(p, chapter, selected) {
  const nodes = campaignNodes(p, chapter), choice = routeOf(p, chapter);
  const key = `${(chapter - 1) % 3}-${choice === 'fortified'}`;
  if (!terrain.has(key)) terrain.set(key, landscape(chapter, choice));
  const here = nodes.find(n => n.current && (!n.path || choice === n.path));
  const [x, y] = here ? position(here.stage, here.path) : [312, 1450];
  const unforked = !here && nodes.some(n => n.current);
  return `<div id="world" class="world" tabindex="0" aria-label="Chapter ${chapter} adventure map">
    <div id="terrain" class="terrain">${terrain.get(key)}${nodes.map(n => node(n, selected, choice)).join('')}
    ${here || unforked ? `<div id="banner" class="squad-pin ${unforked ? 'at-fork' : ''}" style="left:${x / 6.4}%;top:${y / HEIGHT * 100}%"><b>${unforked || !p.squad.length ? icon('flag', 23) : portrait(p.squad[0])}</b></div>` : ''}
    </div></div>`;
}

// Camera and party travel together. Paths are sampled in the same SVG
// coordinates as the road; wheel or touch immediately returns control.
export function panTo(stage, path, fromStage = 0) {
  const plane = document.getElementById('terrain'), world = document.getElementById('world');
  const marker = document.getElementById('banner');
  const fork = stage === 4 && !path;
  const [x,y] = fork ? [312,1450] : position(stage, path);
  const offset = plane.getBoundingClientRect().top - world.getBoundingClientRect().top + world.scrollTop;
  const at = y => Math.max(0, offset + y / HEIGHT * plane.clientHeight - world.clientHeight * (stage === 10 ? .45 : stage === 1 ? .81 : .65));
  if (!fromStage || fromStage >= stage || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    world.scrollTop = at(y);
    return;
  }
  const [sx, sy] = position(fromStage, path);
  const road = !fork && plane.querySelector(`#vd-road-${stage}${stage === 4 || stage === 5 ? '-' + path : ''}`);
  const distance = road && road.getTotalLength();
  let manual = false;
  const grab = () => { manual = true; };
  for (const type of ['wheel','pointerdown']) world.addEventListener(type, grab, { once: true, passive: true });
  const start = performance.now();
  function travel(now) {
    if (!plane.isConnected) return;
    const t = Math.min(1, (now - start) / 950), k = t * t * (3 - 2 * t);
    const pos = road ? road.getPointAtLength(k * distance) : { x: sx + (x - sx) * k, y: sy + (y - sy) * k };
    if (!manual) world.scrollTop = at(pos.y);
    if (marker) {
      marker.style.left = pos.x / 6.4 + '%';
      marker.style.top = pos.y / HEIGHT * 100 + '%';
    }
    if (t < 1) requestAnimationFrame(travel);
  }
  travel(start);
}
