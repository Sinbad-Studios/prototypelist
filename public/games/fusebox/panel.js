import { HZ, PERIOD, TOLERANCE, clamp, phase } from './circuit.js';

const tau = 2 * Math.PI;
const ink = '#041722', gold = '#ffcf4b', pale = '#dafdfd', mint = '#5bf7ba', ice = '#55e5ff', red = '#ff6157';
const colors = [mint, ice, '#ccabff'];
const usableWire = kind => ['wire', 'bank', 'red'].includes(kind);
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const interpolate = (a, b, n) => a + (b - a) * n;

function box(g, x, y, w, h, radius, fill, stroke = null, weight = 1) {
  g.beginPath(); g.roundRect(x, y, w, h, radius);
  g.fillStyle = fill; g.fill();
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = weight; g.stroke(); }
}
function dot(g, x, y, r, fill, stroke = null, weight = 1) {
  g.beginPath(); g.arc(x, y, r, 0, tau); g.fillStyle = fill; g.fill();
  if (stroke) { g.lineWidth = weight; g.strokeStyle = stroke; g.stroke(); }
}
function label(g, text, x, y, color, size = 11, width = 110) {
  g.font = `800 ${size}px ui-monospace, Menlo, Consolas, monospace`;
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = color;
  g.fillText(text, x, y, width);
}
function path(g, points, color, width) {
  g.beginPath();
  for (let i = 0; i < points.length; i += 2) g.lineTo(points[i], points[i + 1]);
  g.lineWidth = width; g.strokeStyle = color; g.stroke();
}
function dial(g, x, y, r, amount, color, thickness = 3) {
  g.beginPath(); g.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + tau * clamp(amount));
  g.strokeStyle = color; g.lineWidth = thickness; g.stroke();
}
function metal(g, y, h, colors) {
  const gradient = g.createLinearGradient(0, y, 0, y + h);
  colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));
  return gradient;
}
function screw(g, x, y, angle) {
  dot(g, x, y + 1, 6, ink);
  dot(g, x, y, 5, metal(g, y - 5, 10, ['#b2d3d6', '#52717d', '#294256']), '#142432');
  g.save(); g.translate(x, y); g.rotate(angle); path(g, [-3, 0, 3, 0], '#112735', 1.7); g.restore();
}
function backing(canvas, w, h, dpr) {
  canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
  const g = canvas.getContext('2d'); g.scale(dpr, dpr);
  box(g, 0, 0, w, h, 12, metal(g, 0, h, ['#113743', '#0a313c', '#0d2735']), '#658d99', 3);
  box(g, 5, 5, w - 10, h - 10, 8, '#07202e55', '#071722', 2);
  g.save(); g.clip();
  for (let x = 13; x < w; x += 14) for (let y = 13; y < h; y += 14) {
    g.fillStyle = '#90ffff18'; g.fillRect(x, y, 1.4, 1.4);
  }
  for (let i = 0; i < 24; i++) {
    const x = i * 57 % w, y = 45 + i * 127 % (h - 66), sign = i % 2 ? 1 : -1;
    for (let k = 0; k < 3; k++) {
      const a = y + k * 5;
      path(g, [x - 82, a, x - 30, a, x, a + sign * 30, x + 20, a + sign * 30], '#21706e44', 1.6);
      dot(g, x + 20, a + sign * 30, 2.5, '#31847c38');
    }
  }
  for (let i = 0; i < 9; i++) {
    const x = 37 + i * 59 % (w - 87), y = 39 + i * 213 % (h - 67);
    for (let j = 0; j < 5; j++) box(g, x + 3 + j * 5, y - 3, 2, 20, 0, '#3b606855');
    box(g, x, y, 28, 14, 2, '#09222d', '#153a43');
    dot(g, x + 5, y + 5, 1.5, '#285661');
  }
  g.restore();
  for (const x of [14, w - 14]) for (const y of [14, h - 14]) screw(g, x, y, (x + y) * .023);
  label(g, 'SUPPLY', 60, 19, '#658c9d', 10);
  label(g, 'ROUTES', w * .43, 19, '#658c9d', 10);
  label(g, 'DISTRICTS', w - 68, 19, '#658c9d', 10);
}

function heatColor(heat) {
  if (heat < .2) return '#24cebd';
  const f = clamp((heat - .2) / .8);
  return `hsl(${f < .5 ? 166 - 250 * f : 82 * (1 - f)} 90% 57%)`;
}
function cable(g, points, color, current, offset, thin = false) {
  const size = thin ? 5 : 8;
  path(g, points, '#03121fde', size + 5);
  path(g, points, color, size);
  if (current > .008) {
    g.save();
    g.shadowColor = color; g.shadowBlur = 6;
    g.setLineDash([7, 14]); g.lineDashOffset = -offset;
    path(g, points, '#edffff', thin ? 1.8 : 2.5);
    g.restore();
  }
}
function port(g, p, engaged, selected) {
  const { x, y, side } = p;
  dot(g, x, y + 2, 17, ink, '#030f1c', 2);
  dot(g, x, y, 16, metal(g, y - 16, 32, ['#fff4bd', gold, '#a5551b']), selected ? '#fff' : '#fee07a', selected ? 3 : 1.5);
  dot(g, x, y, 10, '#221e28', '#6f461e', 2);
  if (engaged) dot(g, x, y, 8, '#9d64f2', '#e1baff', 2);
  else label(g, side === 'from' ? '+' : '−', x, y + 1, gold, 18);
}
function cutter(g, x, y, danger) {
  box(g, x - 20, y - 16, 40, 34, 7, '#06131f', '#071521', 2);
  box(g, x - 20, y - 18, 40, 33, 7, danger ? '#712032' : '#123d4a', danger ? red : '#52afb6', 1.5);
  for (const side of [-1, 1]) {
    dot(g, x - 7, y + side * 5, 3.6, '#153444', pale, 2);
    path(g, [x - 4, y + side * 3, x + 11, y - side * 6], pale, 2.4);
  }
  dot(g, x + 1, y, 1.8, gold);
}
function breaker(g, x, y, selected, timed, s, motion) {
  box(g, x - 25, y - 22, 50, 48, 8, '#020f1d', '#0d2233', 2);
  box(g, x - 25, y - 24, 50, 46, 8, metal(g, y - 23, 46, ['#567389', '#1e354d']), '#608398', 1.5);
  if (timed) {
    dot(g, x, y - 1, 19, '#0a1d39');
    const seconds = (PERIOD - s.tick % PERIOD) / HZ;
    dial(g, x, y - 1, 16, seconds / 4, '#66aeff');
    label(g, seconds.toFixed(1), x, y - 1, ice, 12);
  } else {
    box(g, x - 20, y - 19, 40, 37, 6, '#081b2d');
    const cy = y + (selected ? 7 : -8) * motion;
    box(g, x - 17, cy - 9, 34, 21, 4, '#984318');
    box(g, x - 17, cy - 10, 34, 18, 4, metal(g, cy - 10, 18, ['#fff37f', '#ffac23', '#fc8822']), '#ffde81');
    for (let i = -1; i <= 1; i++) path(g, [x + i * 5, cy - 5, x + i * 5, cy + 3], '#a15022', 2);
  }
}
function fan(g, x, y, charge, t, pressed) {
  dot(g, x, y, 23, '#041521', '#447591', 2);
  dial(g, x, y, 20, charge, charge >= .99 ? red : mint);
  g.save(); g.translate(x, y); g.rotate(t * (pressed ? 12 : 1.1));
  for (let i = 0; i < 5; i++) {
    g.rotate(tau / 5); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(13, -7, 16, 2);
    g.quadraticCurveTo(13, 11, 0, 0); g.fillStyle = pressed ? mint : ice; g.fill();
  }
  g.restore(); dot(g, x, y, 4, pale, ink, 1.5);
}
function district(g, x, y, width, i, amount, goal, overload) {
  const good = Math.abs(amount - goal) <= TOLERANCE + 1e-9;
  const color = good ? mint : amount > goal ? red : '#c4dcfa';
  const w = width, h = 72, l = x - w / 2;
  box(g, l - 2, y - h / 2, w + 4, h + 5, 9, '#04111f', '#061724', 1.5);
  box(g, l, y - h / 2, w, h, 8, good ? '#0c3538' : '#081929', good ? mint : '#48616e', 1.5);
  box(g, l + 5, y - 30, 20, 17, 4, colors[i]);
  label(g, 'ABC'[i], l + 15, y - 21, ink, 13);
  for (let j = 0; j < 5; j++) {
    const v = [6, 10, 13, 8, 16][j];
    box(g, x - 8 + j * 6, y - 14 - v, 4.5, v, 1, good ? mint : '#3c6379');
  }
  dot(g, x + w / 2 - 11, y - 21, 4, color);
  label(g, `${amount.toFixed(2)} A`, x, y + 1, color, 16, w - 7);
  label(g, good ? '✓ READY' : `→ ${goal.toFixed(2)} A`, x, y + 18, good ? mint : '#acc8db', 12, w - 6);
  box(g, l + 7, y + 27, w - 14, 4, 2, '#33506a');
  if (overload > 0 || good) box(g, l + 7, y + 27, (w - 14) * (good ? 1 : overload), 4, 2, good ? mint : red);
}

function loadMeter(g, x, y, s, t) {
  box(g, x - 121, y - 25, 242, 50, 8, '#08232c', '#255461', 2);
  label(g, 'TOTAL LOAD', x - 70, y - 10, '#88b3bc', 10);
  label(g, `${s.flow.total.toFixed(2)} A`, x - 70, y + 8, ice, 16);
  for (let k = 0; k < 21; k++) {
    const limit = 4 + s.flow.total * 3.2;
    const h = clamp(limit + Math.sin(t * 4 - k * .55) * 1.3 - k);
    box(g, x - 16 + k * 6, y - 10, 4, 20, 1, h > .1 ? k > 14 ? gold : mint : '#163b44');
  }
}

function city(g, w, bottom, s) {
  // The windows light up one district at a time as its delivery settles.
  for (let i = 0; i < 22; i++) {
    const x = 24 + (w - 48) * i / 22, width = (w - 48) / 22;
    const h = 19 + i * 31 % 43, zone = Math.floor(i * s.board.demand.length / 22);
    const lit = Math.abs(s.flow.loads[zone] - s.board.demand[zone]) <= TOLERANCE;
    box(g, x, bottom - h, width - 1, h, 1.5, '#071e2a', '#174053');
    for (let j = 0; j < (h - 7) / 7; j++) {
      g.fillStyle = lit ? (j % 2 ? '#fff198' : gold) : (j + i) % 3 ? '#1b4854' : '#346476';
      g.fillRect(x + 3, bottom - h + 4 + 7 * j, 3, 3);
      if ((j + i) % 4) g.fillRect(x + width - 6, bottom - h + 4 + 7 * j, 3, 3);
    }
  }
  path(g, [23, bottom, w - 22, bottom], '#416574', 2);
}

export class Panel {
  constructor(canvas) {
    this.canvas = canvas;
    this.g = canvas.getContext('2d');
    this.back = document.createElement('canvas');
    this.sparks = [];
  }
  reset(s) {
    this.s = s;
    this.flow = [...s.flow.amps];
    this.offset = this.flow.map(() => 0);
    this.mainOffset = 0;
    this.anim = this.flow.map(() => 0);
    this.sparks = [];
    this.resize();
  }
  resize() {
    const { canvas, s } = this;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!s || !w || !h) return;
    this.w = w; this.h = h;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio);
    this.g.setTransform(ratio, 0, 0, ratio, 0, 0);
    this.g.lineJoin = this.g.lineCap = 'round';
    backing(this.back, w, h, ratio);
    const rows = s.board.lines.length, count = s.board.demand.length;
    const center = h / 2 + 7;
    const stride = Math.min((h - 55) / rows, 146);
    const gap = Math.min((h - 54) / count, 156);
    this.bus = w * .094;
    this.ys = s.board.lines.map((_, i) => center + (i - (rows - 1) / 2) * stride);
    this.loads = s.board.demand.map((_, i) => center + (i - (count - 1) / 2) * gap);
    this.tile = Math.min(94, w * .255);
    this.end = w - this.tile - 13;
    this.spots = [];
    s.board.lines.forEach(({ kind }, row) => {
      const y = this.ys[row];
      const add = (kind, x, side) => this.spots.push({ kind, row, x: w * x, y, side });
      if (kind === 'switch') add('flip', .33);
      if (usableWire(kind)) add('snip', kind === 'bank' ? .255 : .33);
      if (kind === 'bank') add('vent', .465);
      if (kind === 'pin') { add('pin', .242, 'from'); add('pin', .468, 'to'); }
    });
  }
  hit(p) {
    const choices = this.spots.filter(a => !this.s.cut[a.row] && Math.abs(p.x - a.x) <= 23 && Math.abs(p.y - a.y) <= 23);
    const nearest = choices.sort((a, b) => distance(p, a) - distance(p, b))[0];
    if (nearest) return nearest;
    return this.spots.find(a => a.kind === 'snip' && !this.s.cut[a.row] && Math.abs(a.y - p.y) <= 22 &&
      p.x > this.bus + 6 && p.x < this.w * (this.s.board.lines[a.row].kind === 'bank' ? .38 : .62));
  }
  spot(i, side) { return this.spots.find(p => p.row === i && (!side || p.side === side)); }
  spark(row, count = 18) {
    const x = this.spot(row)?.x || this.w * .35, y = this.ys[row];
    for (let i = 0; i < count; i++) {
      const a = Math.random() * tau, v = 30 + Math.random() * 175;
      this.sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: .28 + Math.random() * .3 });
    }
  }
  render(t, dt, { drag, coach, lens, intro }) {
    const { g, w, h, s, ys, bus, loads, end } = this;
    if (!w) return;
    g.drawImage(this.back, 0, 0, w, h);
    if (ys[0] > 134) loadMeter(g, w / 2, (ys[0] - 14) / 2, s, t);
    if (h - ys.at(-1) > 123) city(g, w, h - 18, s);
    const gridY = ys[0] - 20;
    this.mainOffset = (this.mainOffset + s.flow.total * dt * 40) % 21;
    cable(g, [bus, gridY, bus, ys.at(-1)], '#d38b32', s.flow.total, this.mainOffset);
    box(g, bus - 20, gridY - 17, 42, 21, 5, '#ffd653', ink, 2);
    label(g, '12 V', bus + 1, gridY - 5, ink, 12);
    s.board.lines.forEach((row, i) => {
      const y = ys[i], x = w * .33, sel = phase(s, i), tap = this.spot(i);
      const live = !s.cut[i], current = s.flow.amps[i];
      this.flow[i] = interpolate(this.flow[i], current, clamp(dt * 17));
      this.offset[i] = (this.offset[i] + dt * this.flow[i] * 65) % 21;
      const charge = this.flow[i];
      const tint = row.kind === 'red' ? red : !live ? '#354750' : charge > .01 ? heatColor(s.heat[i]) : '#426677';
      // Feeder lines meet only at a solder dot. Crossovers use a dark jacket.
      const exit = row.kind === 'pin' ? s.jumps.find(j => j.to === i)?.from : i;
      const output = this.flow[exit] || 0;
      const outer = output > .01 ? (row.kind === 'red' ? red : heatColor(s.heat[exit])) : '#426677';
      if (row.kind === 'pin') cable(g, [bus, y, w * .242, y], tint, charge, this.offset[i]);
      else if (!live) {
        const gap = tap?.x || x;
        cable(g, [bus, y, gap - 12, y], '#466370', 0, 0);
        path(g, [gap - 11, y, gap - 6, y - 5], '#da9c64', 4);
        path(g, [gap + 6, y + 5, gap + 12, y], '#da9c64', 4);
      } else cable(g, [bus, y, x, y], tint, charge, this.offset[i]);
      row.ends.forEach(({ district: d, gate, weight }, j) => {
        const id = 'ABC'.indexOf(d), targetY = loads[id];
        const endY = targetY + (i - (ys.length - 1) / 2) * 8;
        const outputY = y + (row.ends.length === 1 ? 0 : j ? 15 : -15);
        const lane = w * .598, bend = lane + 12 + (i % 3) * 3;
        const start = row.kind === 'pin' ? w * .468 : live ? x : (tap?.x || x) + 12;
        const selected = j === sel && live;
        const points = [start, y, Math.max(w * .433, start), outputY, bend, outputY, end - 7, endY, end + 5, endY];
        cable(g, points, selected ? outer : '#304652', selected ? output : 0, this.offset[exit], !selected);
        box(g, lane - 9, outputY - 10, 18, 20, 4, selected ? colors[id] : '#162737', ink, 2);
        label(g, d, lane, outputY + 1, selected ? ink : '#839ba9', 13);
        if (gate) {
          const gx = row.kind === 'pin' ? w * .545 : w * .464;
          const gy = row.kind === 'pin' ? y - 18 : outputY;
          g.save(); g.translate(gx, gy); g.scale(gate, 1);
          box(g, -12, -10, 24, 20, 4, '#162133', '#78889f');
          path(g, [-6, -6, 4, 0, -6, 6, -6, -6], '#e5f8ff', 2);
          path(g, [6, -6, 6, 6], '#e5f8ff', 2); g.restore();
        }
        if (selected && !gate && row.ends.length === 1 && row.kind !== 'bank') {
          label(g, `${weight}Ω`, lane, outputY + 19, '#95b6c1', 10);
        }
      });
      dot(g, bus, y, 9, '#b2702a', ink, 2);
      dot(g, bus, y, 5, '#ffc351', '#ffe6a4');
      label(g, String(i + 1), bus - 19, y + 1, '#a1c5cf', 10);
      if (live) {
        if (usableWire(row.kind)) cutter(g, tap.x, y, row.kind === 'red');
        if (row.kind === 'switch' || row.kind === 'relay') {
          this.anim[i] = Math.max(0, this.anim[i] - dt);
          breaker(g, x, y, sel, row.kind === 'relay', s, 1 - 2 * this.anim[i] / .05);
        }
        if (row.kind === 'bank') fan(g, w * .465, y, s.charge[i], t, s.vent === i);
        if (row.kind === 'coil') {
          box(g, x - 24, y - 11, 48, 22, 8, metal(g, y - 11, 22, ['#f7daa5', '#ba9558', '#765331']), ink, 2);
          for (let n = -2; n <= 2; n++) box(g, x + n * 7 - 2, y - 10, 4, 20, 1, ['#864228', '#242741', '#cb482f', '#ecb247', '#896234'][n + 2]);
        }
        if (row.kind === 'pin') label(g, `${row.tap}Ω`, w * .242, y + 23, '#9cbac2', 10);
        if (lens) {
          const dx = row.kind === 'bank' || row.kind === 'pin' ? 1 : 9;
          box(g, bus + dx, y + 9, 41, 15, 3, '#06101f');
          label(g, `${current.toFixed(2)}A`, bus + dx + 20, y + 17, '#f6fcff', 10);
        }
      }
    });
    loads.forEach((y, i) => district(g, end + this.tile / 2, y, this.tile, i, s.flow.loads[i], s.board.demand[i], s.overload[i]));
    for (const j of s.jumps) {
      const a = this.spot(j.from, 'from'), b = this.spot(j.to, 'to');
      cable(g, [a.x, a.y, b.x, b.y], '#ad80ff', this.flow[j.from], this.offset[j.from]);
    }
    if (drag?.kind === 'pin') cable(g, [drag.x, drag.y, drag.at.x, drag.at.y], '#d5aeff', 1, t * 44);
    for (const p of this.spots) if (p.kind === 'pin' && !s.cut[p.row]) {
      port(g, p, s.jumps.some(j => j[p.side] === p.row), drag && distance(drag.at, p) < 23);
    }
    if (coach) {
      const marks = this.spots.filter(a => a.kind === ['snip', 'flip', 'pin'][coach - 1]);
      for (const p of marks) {
        g.save(); g.setLineDash([5, 4]); g.lineDashOffset = t * 17;
        dial(g, p.x, p.y, 29 + 2 * Math.sin(t * 5), 1, gold, 2); g.restore();
      }
      if (marks.length) {
        const a = marks[0], b = marks.at(-1);
        const x = interpolate(a.x, b.x, (t * .74) % 1), y = a.y + 30 + Math.sin(t * 5) * 3;
        path(g, [x - 6, y + 6, x, y, x + 6, y + 6], ink, 8);
        path(g, [x - 6, y + 6, x, y, x + 6, y + 6], gold, 4);
      }
    }
    for (const spark of this.sparks) {
      const { x, y, vx, vy } = spark;
      path(g, [x, y, x + vx * .052, y + vy * .052], spark.life > .2 ? '#fff8aa' : '#ff7627', 2.5);
      spark.x += dt * vx; spark.y += dt * vy; spark.vy += dt * 390; spark.life -= dt;
    }
    this.sparks = this.sparks.filter(p => p.life > 0);
    if (intro > 0) this.shutters(1 - intro / .8);
  }
  shutters(progress) {
    const { g, w, h } = this;
    const open = clamp((progress - .35) / .65) ** 2;
    for (const side of [-1, 1]) {
      g.save(); g.translate(w / 2 + open * (w / 2 + 10) * side, 0); g.scale(side, 1);
      box(g, -1, 0, w / 2, h, 4, metal(g, 0, h, ['#61788c', '#24394d', '#152432']), '#172532', 3);
      box(g, 6, 0, 9, h, 2, '#ffb62b');
      for (let i = 0; i < h; i += 22) path(g, [6, i, 15, i + 9], '#273247', 8);
      for (const y of [26, h - 26]) screw(g, 32, y, progress * 19);
      for (let i = -2; i <= 2; i++) box(g, 34, h / 2 + i * 14, w * .22, 6, 3, '#0c1c2a', '#628298');
      g.restore();
    }
  }
}
