// Pet Defense — canvas renderer.
import { TILE, COLS, ROWS, FIELD_W, FIELD_H, MAP, PET, TRAITS } from './data.js';
import { S, MAIN, pathAt, isFlying, burrowed, PET_R, ADJ } from './engine.js';
import { PEST_META } from './pestmeta.js';

const IMG = {};
const ASSET = {
  ratkingprime: 'boss-ratking-prime', komodo: 'boss-komodo', hivequeen: 'boss-hivequeen',
};
export function loadImages(petIds, pestIds) {
  const list = [['map', 'assets/map-backyard.jpg'], ['title', 'assets/title.jpg']];
  for (const id of petIds) list.push(['pet-' + id, `assets/pet-${id}.png`]);
  for (const id of pestIds) list.push(['pest-' + id, `assets/${ASSET[id] || 'pest-' + id}.png`]);
  // Only the front idle pose of each 3D pet loads up front (shop ghost); the rest stream in on first use.
  for (const id of Object.keys(ANIMS)) list.push([`anim-${id}-0-1`, animSrc(id, 0, 1)]);
  for (const id of Object.keys(PEST_META)) list.push([`pa-${id}-0-1`, pestSrc(id, 0, 1)]);
  return Promise.all(list.map(([k, src]) => new Promise((res) => {
    const im = new Image();
    im.onload = () => { IMG[k] = im; res(); };
    im.onerror = () => res();
    im.src = src;
  })));
}
export const img = (k) => IMG[k];
// Rigged pets rendered from Blender (scripts/petdefense-celshade-test.py): frame 1 is the idle pose,
// frames 1..N play once per attack. foot = where the feet sit in the frame (fraction of its height),
// size = drawn frame size so the character matches the flat sprites. dirs = rendered yaws (0 = facing the
// viewer, 90 = facing right, 180 = facing away); the pet turns to the nearest one toward its target (p.aim)
// and the frame is mirrored when the target is on the left (p.face).
// lead: the engine deals damage the moment an attack starts, so playback begins this many frames in, landing the
// shot (aimed, frame 4-5) or the swing (impact, frame 6) right on the hit.
const RIG = { frames: 12, fps: 24, size: 108, foot: 0.9, dirs: [0, 45, 90, 135, 180], lead: 3 };
// Per-pet overrides on the shared rig (sizes in px, scaled about the feet).
const RIG_SIZE = { terrier: { size: 92 } };
const ANIMS = Object.fromEntries(['tabby', 'yarn', 'brawler', 'witch', 'lamp', 'shepherd', 'bulldog', 'beagle', 'retriever', 'terrier'].map((id) => [id, { ...RIG, ...RIG_SIZE[id] }]));
const animSrc = (id, d, i) => `assets/anim/${id}/d${d}/attack_${String(i).padStart(2, '0')}.png`;
const streamed = new Set();
function streamAnim(id) {
  if (streamed.has(id) || typeof Image === 'undefined') return;
  streamed.add(id);
  const a = ANIMS[id];
  for (const d of a.dirs) for (let i = 1; i <= a.frames; i++) {
    const k = `anim-${id}-${d}-${i}`;
    if (IMG[k]) continue;
    const im = new Image();
    im.onload = () => { IMG[k] = im; };
    im.src = animSrc(id, d, i);
  }
}
function animFrame(p) {
  const a = ANIMS[p.id];
  if (!a || !IMG[`anim-${p.id}-0-1`]) return null;
  streamAnim(p.id);
  const deg = ((p.aim || 0) * 180) / Math.PI;
  const d = a.dirs.reduce((b, x) => (Math.abs(x - deg) < Math.abs(b - deg) ? x : b), a.dirs[0]);
  const t = p.atkStart == null ? Infinity : (S.time - p.atkStart) * a.fps + a.lead;
  const f = t < a.frames ? Math.floor(t) + 1 : 1;
  return { im: IMG[`anim-${p.id}-${d}-${f}`] || IMG[`anim-${p.id}-0-1`], a };
}
// 3D pests (scripts/petdefense-pests3d.py): an 8-frame walk loop per heading, same yaws as the pets
// (0 = walking toward the viewer, 90 = right, 180 = away), mirrored when walking left. Walkers advance a frame
// per PEST_STRIDE of their own size travelled, so their feet keep pace and stop when they stop; fliers flap on
// a clock. PEST_FRAME scales the frame so the body matches the old sprite size.
const PEST_DIRS = [0, 45, 90, 135, 180];
const PEST_FRAME = 2.0, PEST_STRIDE = 0.12, FLAP_FPS = 14;
const pestSrc = (id, d, i) => `assets/anim/pests/${id}/d${d}/walk_${i}.png`;
const pestStreamed = new Set();
function streamPest(id) {
  if (pestStreamed.has(id) || typeof Image === 'undefined') return;
  pestStreamed.add(id);
  for (const d of PEST_DIRS) for (let i = 1; i <= PEST_META[id].frames; i++) {
    const k = `pa-${id}-${d}-${i}`;
    if (IMG[k]) continue;
    const im = new Image();
    im.onload = () => { IMG[k] = im; };
    im.src = pestSrc(id, d, i);
  }
}
function pestFrame(id, e, size) {
  const m = PEST_META[id];
  if (!m || !IMG[`pa-${id}-0-1`]) return null;
  streamPest(id);
  const deg = ((e.aim || 0) * 180) / Math.PI;
  const d = PEST_DIRS.reduce((b, x) => (Math.abs(x - deg) < Math.abs(b - deg) ? x : b), 0);
  const f = m.fly ? (Math.floor(S.time * FLAP_FPS + e.uid * 3) % m.frames) + 1
    : (Math.floor(e.d / Math.max(4, size * PEST_STRIDE)) % m.frames) + 1;
  return { im: IMG[`pa-${id}-${d}-${f}`] || IMG[`pa-${id}-${d}-1`] || IMG[`pa-${id}-0-1`], m };
}
function drawPestFrame(c, pf, x, y, size, face, alpha = 1, sy = 1) {
  const D = size * PEST_FRAME * (pf.m.ortho || 2.8) / 2.8;
  c.save();
  c.globalAlpha *= alpha;
  c.translate(x, y);
  c.scale(face, sy);
  c.drawImage(pf.im, -D / 2, -D * pf.m.foot, D, D);
  c.restore();
}
// Stand-ins until these sprites are generated (bosses also draw larger).
const FALLBACK = { 'pest-roach': 'pest-beetle', 'pest-termite': 'pest-ant', 'pest-ratkingprime': 'pest-ratking', 'pest-komodo': 'pest-iguana', 'pest-hivequeen': 'pest-wasp' };

export const PATH_COLORS = ['#ff6b6b', '#4dabf7', '#ffc53d'];

// ---------- trait icons (shared by canvas and DOM) ----------
export function drawTrait(c, t, x, y, s) {
  const T = TRAITS[t];
  c.save();
  c.translate(x, y);
  c.fillStyle = T.color;
  c.strokeStyle = '#3b2412';
  c.lineWidth = s * 0.12;
  c.beginPath(); c.arc(0, 0, s / 2, 0, Math.PI * 2); c.fill(); c.stroke();
  c.fillStyle = '#fff'; c.strokeStyle = '#fff';
  c.lineWidth = s * 0.1; c.lineCap = 'round'; c.lineJoin = 'round';
  const u = s / 10;
  c.beginPath();
  switch (t) {
    case 'swarm': for (const [dx, dy] of [[-2, 1.5], [2, 1.5], [0, -2]]) { c.moveTo(dx * u + 1.3 * u, dy * u); c.arc(dx * u, dy * u, 1.3 * u, 0, Math.PI * 2); } c.fill(); break;
    case 'armored': c.moveTo(0, -3.5 * u); c.lineTo(3 * u, -2.2 * u); c.lineTo(2.6 * u, 1 * u); c.lineTo(0, 3.6 * u); c.lineTo(-2.6 * u, 1 * u); c.lineTo(-3 * u, -2.2 * u); c.closePath(); c.fill(); break;
    case 'flying': c.ellipse(-1.8 * u, -0.5 * u, 2 * u, 1.2 * u, -0.5, 0, Math.PI * 2); c.moveTo(3.8 * u, -0.5 * u); c.ellipse(1.8 * u, -0.5 * u, 2 * u, 1.2 * u, 0.5, 0, Math.PI * 2); c.fill(); c.beginPath(); c.moveTo(0, -1 * u); c.lineTo(0, 2.6 * u); c.stroke(); break;
    case 'camo': c.setLineDash([u * 0.9, u * 0.9]); c.arc(0, 0, 2.8 * u, 0, Math.PI * 2); c.stroke(); c.setLineDash([]); break;
    case 'regen': c.moveTo(0, -2.8 * u); c.lineTo(0, 2.8 * u); c.moveTo(-2.8 * u, 0); c.lineTo(2.8 * u, 0); c.lineWidth = s * 0.16; c.stroke(); break;
    case 'burrow': c.moveTo(0, -3 * u); c.lineTo(0, 2 * u); c.moveTo(-2.2 * u, 0); c.lineTo(0, 2.6 * u); c.lineTo(2.2 * u, 0); c.stroke(); break;
    case 'split': c.moveTo(0, 3 * u); c.lineTo(0, 0); c.lineTo(-2.4 * u, -2.6 * u); c.moveTo(0, 0); c.lineTo(2.4 * u, -2.6 * u); c.stroke(); break;
    case 'rally': c.moveTo(-2.4 * u, 0.4 * u); c.lineTo(0, -2 * u); c.lineTo(2.4 * u, 0.4 * u); c.moveTo(-2.4 * u, 2.8 * u); c.lineTo(0, 0.4 * u); c.lineTo(2.4 * u, 2.8 * u); c.stroke(); break;
    case 'boss': c.moveTo(-3 * u, 2 * u); c.lineTo(-3 * u, -2 * u); c.lineTo(-1.5 * u, 0); c.lineTo(0, -2.8 * u); c.lineTo(1.5 * u, 0); c.lineTo(3 * u, -2 * u); c.lineTo(3 * u, 2 * u); c.closePath(); c.fill(); break;
    case 'elite': for (let i = 0; i < 10; i++) { const r = i % 2 ? 1.3 * u : 3.2 * u, a = (i * Math.PI) / 5 - Math.PI / 2; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); break;
  }
  c.restore();
}
const iconCache = {};
export function traitIconURL(t) {
  if (iconCache[t]) return iconCache[t];
  const cv = document.createElement('canvas');
  cv.width = cv.height = 48;
  drawTrait(cv.getContext('2d'), t, 24, 24, 44);
  return (iconCache[t] = cv.toDataURL());
}

// ---------- background cache ----------
let bg = null;

// Procedural lawn: mottled base, soft light/dark patches, thousands of short blades, a few tufts and flowers.
// Seeded so the lawn looks the same every game.
function drawGrass(c) {
  let s = 1337;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  c.fillStyle = '#82c35c';
  c.fillRect(0, 0, FIELD_W, FIELD_H);
  // large soft patches
  for (let i = 0; i < 70; i++) {
    const x = rnd() * FIELD_W, y = rnd() * FIELD_H, r = 30 + rnd() * 90;
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    const col = rnd() < 0.5 ? '120,186,80' : '148,206,98';
    g.addColorStop(0, `rgba(${col},0.45)`); g.addColorStop(1, `rgba(${col},0)`);
    c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // blades
  const blades = ['#6fae4a', '#76b851', '#9ad671', '#a9df80', '#5f9c3f'];
  c.lineCap = 'round';
  const n = Math.round(FIELD_W * FIELD_H / 90);
  for (let i = 0; i < n; i++) {
    const x = rnd() * FIELD_W, y = rnd() * FIELD_H, h = 4 + rnd() * 7, lean = (rnd() - 0.5) * 5;
    c.strokeStyle = blades[(rnd() * blades.length) | 0];
    c.lineWidth = 1 + rnd() * 0.8;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + lean * 0.3, y - h * 0.6, x + lean, y - h); c.stroke();
  }
  // tufts: small fans of darker blades with a light tip
  for (let i = 0; i < 60; i++) {
    const x = rnd() * FIELD_W, y = rnd() * FIELD_H;
    for (let k = -2; k <= 2; k++) {
      const h = 9 + rnd() * 6;
      c.strokeStyle = k % 2 ? '#5a963a' : '#68a845'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(x + k * 1.5, y); c.quadraticCurveTo(x + k * 2.5, y - h * 0.6, x + k * 4.5, y - h); c.stroke();
    }
  }
  // tiny clover flowers
  for (let i = 0; i < 26; i++) {
    const x = rnd() * FIELD_W, y = rnd() * FIELD_H, col = rnd() < 0.7 ? '#ffffff' : '#ffe27a';
    c.fillStyle = col;
    for (let k = 0; k < 5; k++) { const a = k * 1.2566; c.beginPath(); c.arc(x + Math.cos(a) * 2.6, y + Math.sin(a) * 2.6, 2, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = '#f2b13a'; c.beginPath(); c.arc(x, y, 1.6, 0, Math.PI * 2); c.fill();
  }
}
function buildBackground() {
  bg = document.createElement('canvas');
  bg.width = FIELD_W; bg.height = FIELD_H;
  const c = bg.getContext('2d');
  if (IMG.map) {
    const im = IMG.map, sc = Math.max(FIELD_W / im.width, FIELD_H / im.height);
    c.drawImage(im, (FIELD_W - im.width * sc) / 2, (FIELD_H - im.height * sc) / 2, im.width * sc, im.height * sc);
  } else drawGrass(c);
  // path
  const pts = MAIN.pts;
  const stroke = (w, col) => {
    c.beginPath(); c.moveTo(pts[0].x, pts[0].y);
    for (const p of pts) c.lineTo(p.x, p.y);
    c.lineWidth = w; c.strokeStyle = col; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke();
  };
  stroke(TILE * 0.98, 'rgba(70,45,20,0.25)');
  stroke(TILE * 0.9, '#c79a5b');
  stroke(TILE * 0.76, '#e9c98f');
  c.globalAlpha = 0.35; stroke(TILE * 0.3, '#f6dfb0'); c.globalAlpha = 1;
  // pebbles on path
  for (let d = 30; d < MAIN.len; d += 47) {
    const p = pathAt(MAIN, d), o = ((d * 13) % 30) - 15;
    c.fillStyle = 'rgba(150,110,60,0.35)';
    c.beginPath(); c.ellipse(p.x + o * 0.8, p.y - o * 0.6, 3, 2, 0, 0, Math.PI * 2); c.fill();
  }
  // bowl
  const b = { x: (MAP.bowl[0] + 0.5) * TILE, y: (MAP.bowl[1] + 0.5) * TILE - 8 };
  c.fillStyle = 'rgba(0,0,0,0.2)'; c.beginPath(); c.ellipse(b.x, b.y + 14, 46, 14, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#d9342b'; c.strokeStyle = '#5b1a12'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(b.x - 44, b.y - 6); c.quadraticCurveTo(b.x - 38, b.y + 20, b.x, b.y + 20); c.quadraticCurveTo(b.x + 38, b.y + 20, b.x + 44, b.y - 6); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#f2564b'; c.beginPath(); c.ellipse(b.x, b.y - 6, 44, 12, 0, 0, Math.PI * 2); c.fill(); c.stroke();
  c.fillStyle = '#9a5a26';
  for (let i = 0; i < 16; i++) { const a = i * 2.4, r = (i % 5) * 7; c.beginPath(); c.arc(b.x + Math.cos(a) * r * 1.3, b.y - 8 + Math.sin(a) * r * 0.35, 4, 0, Math.PI * 2); c.fill(); }
  c.fillStyle = '#fff'; c.font = '900 13px ui-rounded, system-ui'; c.textAlign = 'center'; c.fillText('BOWL', b.x, b.y + 12);
}

// ---------- helpers ----------
function sprite(c, key, x, y, size, face = 1, alpha = 1, sx = 1, sy = 1) {
  const im = IMG[key] || IMG[FALLBACK[key]];
  c.save();
  c.globalAlpha *= alpha;
  c.translate(x, y);
  c.scale(face * sx, sy);
  if (im) c.drawImage(im, -size / 2, -size, size, size);
  else { c.fillStyle = '#ccc'; c.beginPath(); c.arc(0, -size / 2, size / 3, 0, Math.PI * 2); c.fill(); }
  c.restore();
}
function text(c, s, x, y, size, col, outline = '#3b2412') {
  c.font = `900 ${size}px ui-rounded, "SF Pro Rounded", "Arial Rounded MT Bold", system-ui, sans-serif`;
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineWidth = Math.max(3, size / 4); c.strokeStyle = outline; c.lineJoin = 'round';
  c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y);
}

function drawLinks(c, L) {
  for (const [a, b] of L.pack) {
    c.save(); c.strokeStyle = 'rgba(255,214,90,0.9)'; c.lineWidth = 5; c.setLineDash([8, 7]);
    c.beginPath(); c.moveTo(a.x, a.y + 14); c.lineTo(b.x, b.y + 14); c.stroke(); c.restore();
  }
  for (const [a, b] of L.couple) {
    c.save(); c.strokeStyle = 'rgba(255,105,180,0.95)'; c.lineWidth = 5;
    c.beginPath(); c.moveTo(a.x, a.y + 10); c.lineTo(b.x, b.y + 10); c.stroke(); c.restore();
  }
}
// Badges sit above the sprites so they stay readable.
function drawLinkBadges(c, L) {
  for (const [a, b] of L.pack) paw(c, (a.x + b.x) / 2, (a.y + b.y) / 2 + 26, 8);
  for (const [a, b] of L.couple) heart(c, (a.x + b.x) / 2, (a.y + b.y) / 2 - 44, 12);
}
function paw(c, x, y, r) {
  c.fillStyle = '#ffd65a'; c.strokeStyle = '#6b4a12'; c.lineWidth = 2;
  c.beginPath(); c.arc(x, y + r * 0.2, r * 0.55, 0, Math.PI * 2); c.fill(); c.stroke();
  for (const [dx, dy] of [[-0.6, -0.55], [0, -0.85], [0.6, -0.55]]) { c.beginPath(); c.arc(x + dx * r, y + dy * r, r * 0.25, 0, Math.PI * 2); c.fill(); c.stroke(); }
}
function heart(c, x, y, r) {
  c.save(); c.translate(x, y);
  c.fillStyle = '#ff5fa2'; c.strokeStyle = '#5b1a3a'; c.lineWidth = 2.5;
  c.beginPath(); c.moveTo(0, r * 0.9);
  c.bezierCurveTo(-r * 1.4, -r * 0.1, -r * 0.6, -r * 1.2, 0, -r * 0.4);
  c.bezierCurveTo(r * 0.6, -r * 1.2, r * 1.4, -r * 0.1, 0, r * 0.9);
  c.fill(); c.stroke();
  c.fillStyle = '#ffe14d'; c.beginPath(); c.moveTo(r * 0.15, -r * 0.6); c.lineTo(-r * 0.3, r * 0.1); c.lineTo(0, r * 0.1); c.lineTo(-r * 0.15, r * 0.6); c.lineTo(r * 0.35, -r * 0.1); c.lineTo(0, -r * 0.1); c.closePath(); c.fill();
  c.restore();
}
function crown(c, x, y) {
  c.fillStyle = '#ffd23f'; c.strokeStyle = '#6b4a12'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(x - 11, y + 5); c.lineTo(x - 11, y - 4); c.lineTo(x - 5, y + 1); c.lineTo(x, y - 7); c.lineTo(x + 5, y + 1); c.lineTo(x + 11, y - 4); c.lineTo(x + 11, y + 5); c.closePath(); c.fill(); c.stroke();
}
function star(c, x, y, r, col) {
  c.fillStyle = col; c.strokeStyle = '#3b2412'; c.lineWidth = 2;
  c.beginPath();
  for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * 0.45 : r, a = (i * Math.PI) / 5 - Math.PI / 2; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  c.closePath(); c.fill(); c.stroke();
}

const has = (list, p) => list.some((q) => q === p || (q.uid != null && q.uid === p.uid));
function drawPet(c, p, L, selected) {
  c.save();
  c.translate(0, -18); // the dirt pad sits on the pet's anchor point
  drawPetInner(c, p, L, selected);
  c.restore();
}
function drawPetInner(c, p, L, selected) {
  const lunge = p.anim * 6 * p.face;
  // pad
  c.fillStyle = 'rgba(60,35,10,0.25)'; c.beginPath(); c.ellipse(p.x, p.y + 22, 28, 12, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#b98a52'; c.beginPath(); c.ellipse(p.x, p.y + 18, 27, 12, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#d8ad72'; c.beginPath(); c.ellipse(p.x, p.y + 16, 23, 9, 0, 0, Math.PI * 2); c.fill();
  if (selected) { c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.ellipse(p.x, p.y + 18, 30, 14, 0, 0, Math.PI * 2); c.stroke(); }
  const scared = p.frightT > 0 || p.stunT > 0;
  const shake = scared ? Math.sin(S.time * 60) * 2 : 0;
  const sy = 1 - p.anim * 0.1, sx = 1 + p.anim * 0.07;
  const bob = Math.sin(S.time * 3 + p.uid) * 1.2;
  const af = animFrame(p);
  if (af) {
    // The animation already has its own squash and lunge, so draw the frame as-is with feet on the pad.
    const { im, a } = af;
    c.save();
    c.translate(p.x + shake, p.y + 22 + bob * 0.3 + a.size * (1 - a.foot));
    c.scale(p.face, 1);
    c.drawImage(im, -a.size / 2, -a.size, a.size, a.size);
    c.restore();
  } else sprite(c, 'pet-' + p.id, p.x + lunge + shake, p.y + 22 + bob * 0.3, 74, p.face, 1, sx, sy);
  if (p.rageT > 0) { c.strokeStyle = 'rgba(255,120,30,0.8)'; c.lineWidth = 3; c.beginPath(); c.arc(p.x, p.y - 8, 34 + Math.sin(S.time * 20) * 3, 0, Math.PI * 2); c.stroke(); }
  // status marks
  if (p.stunT > 0) for (let i = 0; i < 3; i++) { const a = S.time * 5 + i * 2.1; star(c, p.x + Math.cos(a) * 18, p.y - 50 + Math.sin(a) * 5, 5, '#fff36b'); }
  else if (p.frightT > 0) text(c, '!!', p.x + 20, p.y - 48, 16, '#ff7043');
  if (p.sewerT > 0 || p.toxicT > 0) { c.fillStyle = '#7bd46a'; c.beginPath(); c.arc(p.x - 22, p.y - 38 + (S.time * 20) % 10, 3, 0, Math.PI * 2); c.fill(); }
  if (has(L.alpha, p)) crown(c, p.x, p.y - 58);
  if (has(L.lone, p)) star(c, p.x + 24, p.y - 46, 7, '#ffe14d');
  if (has(L.hiss, p)) { c.fillStyle = '#fff'; c.strokeStyle = '#c0392b'; c.lineWidth = 2; c.beginPath(); c.ellipse(p.x - 26, p.y - 46, 15, 9, 0, 0, Math.PI * 2); c.fill(); c.stroke(); c.fillStyle = '#c0392b'; c.font = '900 10px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('hss', p.x - 26, p.y - 46); }
  // tier pips
  let px = p.x - 16;
  p.tiers.forEach((t, i) => { for (let k = 0; k < t; k++) { c.fillStyle = PATH_COLORS[i]; c.strokeStyle = '#3b2412'; c.lineWidth = 1.5; c.beginPath(); c.arc(px, p.y + 30, 3.4, 0, Math.PI * 2); c.fill(); c.stroke(); px += 7.5; } });
  // ability ready glow
  if (p.charge >= 1) { c.strokeStyle = `rgba(255,230,90,${0.5 + Math.sin(S.time * 6) * 0.3})`; c.lineWidth = 4; c.beginPath(); c.ellipse(p.x, p.y + 18, 32, 15, 0, 0, Math.PI * 2); c.stroke(); }
}

function drawPest(c, e) {
  const def = e.def;
  const size = def.size * e.scale * (def.boss ? 1 : 1.15);
  const fly = isFlying(e);
  const lift = fly ? 18 + Math.sin(e.wob) * 4 : Math.abs(Math.sin(e.wob)) * 2.5;
  const hidden = e.camo && e.revealT <= 0 && S.revealAll <= 0;
  const bur = burrowed(e);
  c.fillStyle = 'rgba(40,25,10,0.28)';
  c.beginPath(); c.ellipse(e.x, e.y + 8, size * 0.36 * (fly ? 0.7 : 1), size * 0.13, 0, 0, Math.PI * 2); c.fill();
  if (bur) {
    c.fillStyle = e.lit > 0 ? '#a77a48' : '#8a6238';
    c.beginPath(); c.ellipse(e.x, e.y + 4, size * 0.42, size * 0.22, 0, Math.PI, 0); c.fill();
    c.fillStyle = '#6b4a28';
    for (let i = -2; i <= 2; i++) { c.beginPath(); c.arc(e.x + i * size * 0.12, e.y + 2 - Math.abs(i) * 2 + Math.sin(e.wob + i) * 1.5, 3, 0, Math.PI * 2); c.fill(); }
    const pm = e.lit > 0 && pestFrame('mole', e, size);
    if (pm) drawPestFrame(c, pm, e.x, e.y + 2, size * 0.7, e.face, 0.45);
    else if (e.lit > 0) sprite(c, 'pest-mole', e.x, e.y + 2, size * 0.7, e.face, 0.45);
  } else {
    let alpha = hidden ? 0.28 : e.decoy ? 0.85 : 1;
    if (e.airT > 0) alpha = 0.5;
    if (e.elite === 'toxic') { c.fillStyle = 'rgba(120,220,80,0.25)'; c.beginPath(); c.arc(e.x, e.y - size * 0.4 - lift, size * 0.6, 0, Math.PI * 2); c.fill(); }
    const key = e.decoy ? 'pest-skink' : 'pest-' + e.id;
    const sq = e.rollT > 0 ? 0.75 : 1;
    const pf = pestFrame(e.decoy ? 'skink' : e.id, e, size);
    // 3D fliers hover inside their own frame (the bob is rendered), so they skip the sprite lift
    if (pf) drawPestFrame(c, pf, e.x, e.y + 8 - (pf.m.fly ? 0 : lift * 0.3), size, e.face, alpha, sq);
    else sprite(c, key, e.x, e.y + 8 - lift, size, -e.face, alpha, 1, sq);
    if (e.flash > 0) { c.fillStyle = 'rgba(255,255,255,0.45)'; c.beginPath(); c.arc(e.x, e.y - size * 0.4 - lift, size * 0.34, 0, Math.PI * 2); c.fill(); }
    if (hidden) { c.strokeStyle = 'rgba(255,255,255,0.7)'; c.setLineDash([4, 4]); c.lineWidth = 2; c.beginPath(); c.arc(e.x, e.y - size * 0.4, size * 0.42, 0, Math.PI * 2); c.stroke(); c.setLineDash([]); }
    if (e.elite === 'swift') { c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 2; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(e.x - e.face * (size * 0.4 + 4), e.y - 10 - i * 8 - lift); c.lineTo(e.x - e.face * (size * 0.4 + 16), e.y - 10 - i * 8 - lift); c.stroke(); } }
    if (e.shield > 0) { c.strokeStyle = 'rgba(120,190,255,0.85)'; c.fillStyle = 'rgba(120,190,255,0.15)'; c.lineWidth = 3; c.beginPath(); c.arc(e.x, e.y - size * 0.4 - lift, size * 0.5, 0, Math.PI * 2); c.fill(); c.stroke(); }
    if (e.rollT > 0) drawTrait(c, 'armored', e.x, e.y - size * 0.5 - lift, 18);
  }
  if (e.rootT > 0 && !fly) { c.strokeStyle = '#ff8fc8'; c.lineWidth = 2.5; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(e.x, e.y + 2, size * 0.32, size * 0.12, i, 0, Math.PI * 2); c.stroke(); } }
  if (e.markT > 0) { c.strokeStyle = '#ff3355'; c.lineWidth = 2.5; const r = size * 0.45, y = e.y - size * 0.45 - lift; c.beginPath(); c.arc(e.x, y, r, 0, Math.PI * 2); c.moveTo(e.x - r - 5, y); c.lineTo(e.x - r + 5, y); c.moveTo(e.x + r - 5, y); c.lineTo(e.x + r + 5, y); c.stroke(); }
  if (e.hexT > 0) { c.fillStyle = 'rgba(150,80,220,0.55)'; c.beginPath(); c.arc(e.x + size * 0.3, e.y - size * 0.8 - lift, 4, 0, Math.PI * 2); c.fill(); }
  if (e.slobT > 0) { c.fillStyle = 'rgba(160,220,255,0.9)'; c.beginPath(); c.arc(e.x - size * 0.25, e.y - size * 0.2 - lift + ((S.time * 30) % 8), 3, 0, Math.PI * 2); c.fill(); }
  if (e.decoy || def.boss) return;
  // hp bar + traits
  const top = e.y - size * (bur ? 0.45 : 0.95) - lift;
  if (e.hp < e.max) {
    const w = Math.max(26, size * 0.7);
    c.fillStyle = 'rgba(40,20,10,0.75)'; c.fillRect(e.x - w / 2 - 1, top - 6, w + 2, 6);
    c.fillStyle = e.hp / e.max > 0.5 ? '#6ee06e' : e.hp / e.max > 0.25 ? '#ffd23f' : '#ff5a4f';
    c.fillRect(e.x - w / 2, top - 5, (w * e.hp) / e.max, 4);
  }
  const tr = [...e.traits];
  if (e.elite) tr.push('elite');
  if (!hidden || S.revealAll > 0) tr.forEach((t, i) => drawTrait(c, t, e.x + (i - (tr.length - 1) / 2) * 15, top - 14, 14));
}

function drawBossBar(c) {
  const bosses = S.pests.filter((e) => e.def.boss);
  bosses.forEach((b, i) => {
    const y = 14 + i * 34, w = FIELD_W - 100;
    c.fillStyle = 'rgba(40,20,10,0.85)'; c.beginPath(); c.roundRect(50, y, w, 26, 13); c.fill();
    c.fillStyle = '#d6336c'; c.beginPath(); c.roundRect(53, y + 3, (w - 6) * Math.max(0, b.hp / b.max), 20, 10); c.fill();
    let label = b.def.name;
    if (b.id === 'komodo') label += b.phase === 2 ? ' — BASKING: hit it now!' : ' — armored up';
    if (b.id === 'hivequeen') label += b.drones.some((d) => d.hp > 0) ? ' — kill the guard drones!' : ' — exposed!';
    if (b.id === 'ratkingprime') label += ' — phase 1';
    text(c, label, FIELD_W / 2, y + 13, 14, '#fff');
  });
}

function drawFx(c) {
  for (const f of S.fx) {
    const k = f.t / f.t0;
    c.save();
    if (f.kind === 'ring') { c.globalAlpha = k; c.strokeStyle = f.color; c.lineWidth = 4; c.beginPath(); c.arc(f.x, f.y, f.r * (1.15 - k * 0.3), 0, Math.PI * 2); c.stroke(); }
    else if (f.kind === 'beam') { c.globalAlpha = Math.min(1, k * 1.5); c.strokeStyle = f.color; c.lineWidth = f.w || 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(f.x, f.y); c.lineTo(f.x2, f.y2); c.stroke(); }
    else if (f.kind === 'slash') { c.globalAlpha = k; c.strokeStyle = f.color; c.lineWidth = 4; c.lineCap = 'round'; for (let i = -1; i <= 1; i++) { c.beginPath(); c.arc(f.x - f.face * 8, f.y - 20 + i * 7, 16, -0.9, 0.9); c.stroke(); } }
    else if (f.kind === 'text') { c.globalAlpha = Math.min(1, k * 2); text(c, f.text, f.x, f.y - (1 - k) * 26, 17, f.color); }
    else if (f.kind === 'poof') { c.globalAlpha = k * 0.8; c.fillStyle = f.color; for (let i = 0; i < 6; i++) { const a = i * 1.05, r = f.r * (1.2 - k * 0.7); c.beginPath(); c.arc(f.x + Math.cos(a) * r, f.y - 14 + Math.sin(a) * r * 0.6, f.r * 0.25 * k + 2, 0, Math.PI * 2); c.fill(); } }
    else if (f.kind === 'flash') { c.globalAlpha = k; c.fillStyle = f.color; c.fillRect(0, 0, FIELD_W, FIELD_H); }
    c.restore();
  }
}

function drawProj(c, pr) {
  c.save(); c.translate(pr.x, pr.y);
  if (pr.kind === 'dart') { c.rotate(pr.a || 0); c.fillStyle = '#ff5fa2'; c.fillRect(-10, -2.5, 16, 5); c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(7, 0, 4, 0, Math.PI * 2); c.fill(); }
  else if (pr.kind === 'yarn') { c.fillStyle = '#ff8fc8'; c.strokeStyle = '#b0306e'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 8, 0, Math.PI * 2); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-6, -3); c.quadraticCurveTo(0, 3, 6, -3); c.stroke(); }
  else if (pr.kind === 'bolt') { c.fillStyle = '#b46cff'; c.shadowColor = '#d9b3ff'; c.shadowBlur = 12; c.beginPath(); c.arc(0, 0, 8, 0, Math.PI * 2); c.fill(); }
  else if (pr.kind === 'ball') { c.fillStyle = '#d8f251'; c.strokeStyle = '#6b8a12'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 7, 0, Math.PI * 2); c.fill(); c.stroke(); }
  else { c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 3; c.rotate(pr.a || 0); for (let i = 0; i < 2; i++) { c.beginPath(); c.arc(-i * 6, 0, 6 + i * 3, -0.8, 0.8); c.stroke(); } }
  c.restore();
}

/** view: { sel, ghost:{id,c,r,ok}, ghostLinks } */
export function render(c, view) {
  if (!bg) buildBackground();
  c.drawImage(bg, 0, 0);
  // corpses, zones, barriers
  for (const k of S.corpses) { c.fillStyle = 'rgba(60,40,30,0.5)'; c.beginPath(); c.ellipse(k.x, k.y + 6, 9, 5, 0, 0, Math.PI * 2); c.fill(); }
  for (const z of S.zones) {
    c.save(); c.globalAlpha = Math.min(1, z.t); c.strokeStyle = '#ff8fc8'; c.lineWidth = 2;
    c.beginPath(); c.arc(z.x, z.y, z.r, 0, Math.PI * 2); c.stroke();
    for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; c.beginPath(); c.moveTo(z.x, z.y); c.lineTo(z.x + Math.cos(a) * z.r, z.y + Math.sin(a) * z.r); c.stroke(); }
    c.beginPath(); c.arc(z.x, z.y, z.r * 0.55, 0, Math.PI * 2); c.stroke(); c.restore();
  }
  for (const b of S.barriers) {
    const p = pathAt(MAIN, b.d), horiz = Math.abs(p.dx) > Math.abs(p.dy);
    c.save(); c.translate(p.x, p.y); if (horiz) c.rotate(Math.PI / 2);
    c.fillStyle = '#f4f1e8'; c.strokeStyle = '#6b4a28'; c.lineWidth = 2;
    for (let i = -2; i <= 2; i++) { c.beginPath(); c.roundRect(-4 + i * 11 - 2, -16, 8, 26, 3); c.fill(); c.stroke(); }
    c.fillRect(-26, -8, 52, 5); c.restore();
  }
  // range circle
  const showRange = (x, y, r, col) => { c.fillStyle = col; c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, Math.min(r, 2000), 0, Math.PI * 2); c.fill(); c.stroke(); };
  if (view.sel && S.pets.includes(view.sel)) showRange(view.sel.x, view.sel.y, view.sel.stat.rangePx, 'rgba(255,255,255,0.14)');
  drawLinks(c, view.ghostLinks || S.syn);
  // y-sorted actors
  const actors = [...S.pets.map((p) => ({ y: p.y, p })), ...S.pests.map((e) => ({ y: e.y + (isFlying(e) ? 40 : 0), e })), ...S.familiars.map((f) => ({ y: f.y, f }))];
  actors.sort((a, b) => a.y - b.y);
  const links = S.pests.filter((e) => e.link && e.linkT > 0);
  if (links.length) {
    c.strokeStyle = 'rgba(255,143,200,0.8)'; c.lineWidth = 2;
    const groups = {};
    for (const e of links) (groups[e.link] ||= []).push(e);
    for (const g of Object.values(groups)) { c.beginPath(); g.forEach((e, i) => (i ? c.lineTo(e.x, e.y - 14) : c.moveTo(e.x, e.y - 14))); c.stroke(); }
  }
  for (const a of actors) {
    if (a.p) drawPet(c, a.p, view.ghostLinks || S.syn, a.p === view.sel);
    else if (a.e) drawPest(c, a.e);
    else if (a.f && a.f.x != null) sprite(c, 'pet-witch', a.f.x, a.f.y + 10, 46, a.f.face, 0.5);
  }
  drawLinkBadges(c, view.ghostLinks || S.syn);
  for (const pr of S.projs) drawProj(c, pr);
  // ghost: free placement with a circular hitbox
  const g = view.ghost;
  if (g && g.x != null) {
    const def = PET[g.id];
    showRange(g.x, g.y, def.range * (1 + (g.rangeBonus || 0)) * TILE, g.ok ? 'rgba(255,255,255,0.18)' : 'rgba(255,60,60,0.22)');
    c.save(); c.setLineDash([5, 6]); c.strokeStyle = 'rgba(255,214,90,0.9)'; c.lineWidth = 2;
    c.beginPath(); c.arc(g.x, g.y, ADJ, 0, Math.PI * 2); c.stroke(); c.restore();
    c.fillStyle = g.ok ? 'rgba(255,255,255,0.45)' : 'rgba(255,60,60,0.5)';
    c.strokeStyle = g.ok ? '#ffffff' : '#ff3b3b'; c.lineWidth = 3;
    c.beginPath(); c.ellipse(g.x, g.y, PET_R + 4, (PET_R + 4) * 0.5, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    const ga = ANIMS[g.id];
    if (ga && IMG[`anim-${g.id}-0-1`]) { c.save(); c.globalAlpha = g.ok ? 0.8 : 0.5; c.drawImage(IMG[`anim-${g.id}-0-1`], g.x - ga.size / 2, g.y + 4 + ga.size * (1 - ga.foot) - ga.size, ga.size, ga.size); c.restore(); }
    else sprite(c, 'pet-' + g.id, g.x, g.y + 4, 74, 1, g.ok ? 0.8 : 0.5);
  }
  drawFx(c);
  drawBossBar(c);
  if (S.stopAll > 0) { c.fillStyle = 'rgba(40,10,70,0.18)'; c.fillRect(0, 0, FIELD_W, FIELD_H); }
}
