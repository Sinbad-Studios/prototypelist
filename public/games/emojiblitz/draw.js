const white = '#fff',
  gold = '#ffdb56',
  mint = '#62ffe1';
function label(s, x, y, size, c = white, align = 'center') {
  g.font = '900 ' + size + 'px ' + F;
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.fillStyle = c;
  g.lineWidth = 3;
  g.strokeStyle = '#190e3b';
  g.lineJoin = 'round';
  g.strokeText(s, x, y);
  g.fillText(s, x, y);
}
// Cache color glyphs at a fixed resolution. Animated sizes reuse the same sprite.
const sprites = new Map();
function icon(s, x, y, size) {
  if (s === '🥷' && ninjaFallback?.naturalWidth) {
    g.drawImage(ninjaFallback, x - size / 2, y - size / 2, size, size);
    return;
  }
  let sprite = sprites.get(s);
  if (!sprite) {
    sprite = document.createElement('canvas');
    sprite.width = sprite.height = 128;
    const ctx = sprite.getContext('2d');
    ctx.font = '96px "Segoe UI Emoji",sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.fillText(s, 64, 65);
    sprites.set(s, sprite);
  }
  const radius = (size * 2) / 3;
  g.drawImage(sprite, x - radius, y - radius, 2 * radius, 2 * radius);
}
function character(symbol, x, y, size, squash, tilt, flash = false, hat = '') {
  const radius = size * 0.47;
  g.save();
  g.translate(x, y);
  g.fillStyle = 'rgba(0,0,0,.25)';
  g.beginPath();
  g.ellipse(0, radius * 0.95, radius * 0.9, radius * 0.35, 0, 0, tau);
  g.fill();
  g.scale(1 + squash, 1 - squash);
  g.rotate(tilt);
  if (symbol) icon(symbol, 0, 0, size);
  else happy(radius);
  if (flash) circle(0, 0, radius, '#ffffffbb', true);
  if (hat) icon(hat, 0, -size * 0.5, 21);
  g.restore();
}
function happy(r) {
  const gr = g.createRadialGradient(-r * 0.3, -r * 0.4, r * 0.1, 0, 0, r * 1.1);
  gr.addColorStop(0, '#ffe066');
  gr.addColorStop(1, '#ff9f1c');
  circle(0, 0, r, gr, true);
  g.lineWidth = r * 0.14;
  g.strokeStyle = '#140532dd';
  g.stroke();
  g.fillStyle = '#ffffff59';
  g.beginPath();
  g.ellipse(-r * 0.35, -r * 0.55, r * 0.22, r * 0.12, -0.6, 0, tau);
  g.fill();
  for (const side of [-1, 1]) {
    const x = side * r * 0.36,
      y = -r * 0.1;
    circle(x, y, r * 0.26, white, true);
    circle(
      x + Math.cos(P.facing) * r * 0.12,
      y + Math.sin(P.facing) * r * 0.12,
      r * 0.143,
      '#1b0b3a',
      true,
    );
    circle(side * r * 0.62, r * 0.22, r * 0.14, '#ff5a8244', true);
  }
  g.strokeStyle = '#1b0b3a';
  g.lineWidth = r * 0.1;
  g.lineCap = 'round';
  g.beginPath();
  g.arc(0, r * 0.2, r * 0.28, 0.15 * Math.PI, 0.85 * Math.PI);
  g.stroke();
}
function circle(x, y, r, c, fill = false) {
  g.beginPath();
  g.arc(x, y, r, 0, tau);
  g.lineWidth = 2;
  if (fill) {
    g.fillStyle = c;
    g.fill();
  } else {
    g.strokeStyle = c;
    g.stroke();
  }
}
function line(p, q, c) {
  g.strokeStyle = c;
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(p.x, p.y);
  g.lineTo(q.x, q.y);
  g.stroke();
}
function bar(x, y, w, h, f, c) {
  for (const [width, color] of [
    [w, '#13092fbb'],
    [w * clamp(f, 0, 1), c],
  ]) {
    g.fillStyle = color;
    g.beginPath();
    g.roundRect(x, y, width, h, h / 2);
    g.fill();
  }
}
function marker(p, s, height) {
  const x = p.x - P.x,
    y = p.y - P.y;
  const edge = height < 480 ? 82 : y < 0 ? (run.notices.length || run.t < 6 ? 173 : 125) : 121;
  const reach = Math.max(34, height * 0.5 - edge);
  if (Math.abs(x) < 164 && Math.abs(y) < reach) return;
  const scale = Math.min(155 / Math.max(0.1, Math.abs(x)), reach / Math.max(0.1, Math.abs(y)));
  icon(s, 180 + x * scale, height / 2 + y * scale, 23);
}
function drawSparks(r) {
  if (S.effectsOff || !r.sparks.length) return;
  g.save();
  g.lineCap = 'round';
  for (const p of r.sparks) {
    const age = r.t - p.born,
      u = age / p.life;
    const travel = age * (1 - 0.42 * u);
    const x = p.x + p.vx * travel,
      y = p.y + p.vy * travel + 115 * age * age;
    const tail = 0.054 * (1 - u);
    g.globalAlpha = 1 - u * u;
    g.strokeStyle = p.color;
    g.lineWidth = 3.2 - 2.6 * u;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x - p.vx * tail, y - (p.vy + 230 * age) * tail);
    g.stroke();
  }
  g.restore();
}
function draw() {
  const r = run,
    h = H / U,
    t = r.t,
    w = worlds[r.w];
  g.setTransform(D * U, 0, 0, D * U, 0, 0);
  g.fillStyle = r.bonus > t ? '#704520' : '#' + w[5];
  g.fillRect(0, 0, 360, h);
  g.save();
  if (S.effectsOff) shake = 0;
  const kick = shake * [1, 0.4, 0][S.hud.shake];
  g.translate(180 - P.x + kick * (Math.random() - 0.5), h / 2 - P.y + kick * (Math.random() - 0.5));
  for (let x = Math.floor((P.x - 225) / 45); x <= (P.x + 180) / 45; x++)
    for (let y = Math.floor((P.y - h / 2 - 45) / 45); y <= (P.y + h / 2) / 45; y++) {
      if ((x + y) % 2) {
        g.fillStyle = '#ffffff09';
        g.fillRect(x * 45, y * 45, 45, 45);
      }
      if ((x * 37 + y * 13) % 23 === 0) {
        g.globalAlpha = 0.23;
        icon(w[0], x * 45, y * 45, 26);
        g.globalAlpha = 1;
      }
    }
  for (const z of [...r.zones, ...r.hazards]) {
    const bad = !z.d,
      c = bad ? (z.delay > 0 ? '#ffb246' : '#ff4e72') : mint;
    g.fillStyle = c + (z.delay > 0 ? '35' : '70');
    if (z.rotation !== undefined) line(offset(z, z.rotation, 600), offset(z, z.rotation, -600), c);
    else if (z.line)
      z.line === 1
        ? g.fillRect(z.x - z.r, P.y - h, z.r * 2, h * 2)
        : g.fillRect(P.x - 360, z.y - z.r, 720, z.r * 2);
    else {
      circle(z.x, z.y, z.r, g.fillStyle, true);
      circle(z.x, z.y, z.r, c);
    }
    icon(z.ic, z.x, z.y, 21);
  }
  if (r.bonus > t) circle(r.arena.x, r.arena.y, 164, gold);
  if (r.def) {
    if (r.pressure) {
      circle(0, 0, 92, '#69eaff15', true);
      circle(0, 0, 92, dist(P, origin) < 92 ? '#69eaff99' : '#69eaff50');
    }
    icon('🏰', 0, 0, 54);
  }
  for (const m of GM) {
    if (m.pull && r.art[2] && !S.effectsOff) circle(m.x, m.y, 8, '#ece0ff99');
    if (m.kind === 'gem') {
      circle(m.x, m.y, 6, '#26d7ff', true);
      circle(m.x - 1, m.y - 2, 2, white, true);
    } else
      icon(
        m.kind === 'gold' ? '💰' : (m.kind === 'object' ? objects : powers)[m.id][0],
        m.x,
        m.y + Math.sin(t * 4) * 3,
        m.kind === 'gold' ? 15 : 28,
      );
  }
  for (const e of E) {
    if (e.ai === 'fade') g.globalAlpha = 0.15 + 0.85 * Math.abs(Math.sin(t * 1.6));
    if (e.ward > t) circle(e.x, e.y, e.r + 5, gold);
    if (e.ram) line(e, origin, '#ff985e');
    if (e.wind > 0)
      line(e, offset(e, e.aim, e.flank ? 252 : 200), e.flank && e.wind <= 0.48 ? '#ff554f' : '#ff8f50');
    const motion = e.freeze > 0 || active(2) ? 0 : 1;
    character(
      e.ic,
      e.x,
      e.y,
      e.r * (e.flash > 0 ? 2.25 : 1.94),
      motion * Math.sin(t * 9 + e.seed) * 0.07,
      motion * Math.sin(t * 6 + e.seed) * 0.12,
      !S.effectsOff && e.flash > 0,
    );
    if (e.siege) {
      circle(e.x, e.y, e.r + 3, '#ff8c45');
      icon('🏰', e.x, e.y - e.r - 8, 16);
    }
    if (e.boss || e.elite >= 0) icon(e.boss ? '👑' : elites[e.elite], e.x, e.y - e.r - 5, 20);
    if (!e.boss && e.hp < e.max) bar(e.x - 13, e.y + e.r, 26, 3, e.hp / e.max, '#ff5679');
    if (e.freeze > 0 || e.fire > 0) circle(e.x, e.y, e.r, e.freeze > 0 ? mint : '#ff9636');
    g.globalAlpha = 1;
  }
  for (const b of B) {
    if (!b.hostile && r.art[0] && !S.effectsOff) line(offset(b, b.a, -12), b, '#dccbff80');
    icon(b.ic, b.x, b.y, b.hostile ? 14 : 14 * b.size);
  }
  drawSparks(r);
  for (const p of PT) {
    if (p.value && (S.hud.damage === 2 || (S.hud.damage === 1 && !p.crit))) continue;
    g.globalAlpha = Math.min(1, p.t * 4);
    if (p.crit && r.art[0] >= 2 && !S.effectsOff) icon('✦', p.x + 13, p.y - 9, 11);
    if (p.value) label(p.value, p.x, p.y - (0.48 - p.t) * 52, p.crit ? 18 : 12, p.crit ? gold : white);
    else if (p.to) line(p, p.to, p.color);
    else circle(p.x, p.y, p.r * Math.max(0, 1 - p.t / 0.36), p.color);
  }
  g.globalAlpha = 1;
  const size = active(6) ? 55 : 34,
    skin = S.skin[P.h] || 0;
  if (r.frenzy > t) circle(P.x, P.y, size * 0.55, 'hsl(' + t * 250 + ' 99% 65%)');
  else if (P.shield || P.inv > 0 || active(3)) {
    const shieldArt = P.shield && r.art[1] && !S.effectsOff;
    circle(P.x, P.y, size * 0.55, shieldArt ? '#c1a9f3' : mint);
    if (shieldArt && r.art[1] >= 2) circle(P.x, P.y, size * 0.68, '#c1a9f333', true);
  }
  const speed = Math.min(1, Math.hypot(P.vx, P.vy) / 146);
  const squash = Math.sin(t * 14) * 0.08 * speed + Math.sin(t * 4) * 0.025 * (1 - speed);
  g.save();
  if (P.inv > 0 && Math.floor(t * 25) % 2) g.globalAlpha = 0.45;
  character(
    P.h ? heroes[P.h][0] : null,
    P.x,
    P.y,
    size,
    squash,
    P.h ? Math.sin(t * 7) * 0.1 * speed : 0,
    !S.effectsOff && r.hit > 0 && t - r.hit < 0.12,
    skin ? face(P.h) : '',
  );
  g.restore();
  if (skin === 3) circle(P.x, P.y, size * 0.63, gold);

  S.pets.forEach((id, j) => {
    let q = offset(P, t + j * Math.PI, 34);
    if (r.art[2] >= 2 && !S.effectsOff)
      for (let k = 1; k <= 4; k++) {
        const tail = offset(P, t + j * Math.PI - k * 0.12, 34);
        circle(tail.x, tail.y, 3 - k * 0.5, '#cdb0ff88', true);
      }
    character(pets[id][0], q.x, q.y, 21, 0.06 * Math.sin(t * 10 + j), 0.14 * Math.sin(t * 6 + j));
  });
  if (P.guns[4])
    for (let i = 0, n = 2 + Math.min(5, stat(4) + hero(10) + 2 * (P.guns[4] === 6)); i < n; i++) {
      const q = offset(P, t * 4 + (tau * i) / n, 48);
      icon(P.guns[4] === 6 ? '🌪️' : '🌀', q.x, q.y, 23);
    }
  g.restore();
  if (r.w === 3 || r.w === 9) {
    const fog = g.createRadialGradient(180, h / 2, 76, 180, h / 2, 215);
    fog.addColorStop(0, '#120d3200');
    fog.addColorStop(1, r.w === 9 ? '#120d32ef' : '#d1c8ff80');
    g.fillStyle = fog;
    g.fillRect(0, 0, 360, h);
  }
  if (r.boss) marker(r.boss, '👑', h);
  if (r.def) marker(origin, '🏰', h);
  for (const m of GM)
    if (m.marked || (m.kind === 'object' && m.id === 0)) marker(m, m.marked ? '🔒' : '🎁', h);
  for (const e of E)
    if (e.siege) marker(e, '🏰', h);
    else if (e.elite >= 0) marker(e, '🔶', h);
  if (t < r.celebrate?.until && r.motion) {
    const elapsed = 2 - (r.celebrate.until - t);
    for (let i = 0; i < 18; i++)
      icon(['✨', '🎉', '⭐'][i % 3], (i * 79) % 360, (elapsed * 160 + i * 29) % h, 16);
  }
  drawHUD(r, h);
  if (jid !== null) {
    g.save();
    g.globalAlpha = 0.65;
    circle(jx0 / U, jy0 / U, 44, '#ffffff66');
    circle(jx / U, jy / U, 16, '#ffffffaa', true);
    g.restore();
  }
}
function loop(ts) {
  const dt = Math.min(0.04, (ts - last) / 1000);
  last = ts;
  if (mode === 'play') {
    if (!run.frozen) {
      const speed = run.speed || 1;
      // Keep high-speed collision checks at the regular simulation step.
      const steps = Math.ceil(speed);
      for (let i = 0; i < steps && mode === 'play'; i++) update((dt * speed) / steps);
    }
    draw();
    if (!debugDock.hidden) refreshDebug(ts);
  }
  requestAnimationFrame(loop);
}
rs();
welcome();
requestAnimationFrame(loop);
