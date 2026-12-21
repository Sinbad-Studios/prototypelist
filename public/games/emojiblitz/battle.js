function ring(p, r, color) {
  PT.push({ ...point(p), r, color, t: 0.35 });
}
function point(p) {
  return { x: p.x, y: p.y };
}
// Keep cosmetic debris separate from damage labels and the gameplay random stream.
function impact(p, count, kick, tint) {
  if (S.effectsOff || Math.abs(p.x - P.x) > 220 || Math.abs(p.y - P.y) > H / U / 2 + 40) return;
  const { sparks, t } = run;
  if (t >= run.kickAt || kick > run.kickPeak) {
    shake = Math.max(shake, kick);
    run.kickPeak = kick;
    run.kickAt = t + 0.15;
  }
  const radius = (p.r || 16) * 0.68;
  for (let i = 0; i < count; i++) {
    const a = i * 2.4 + t * 17 + p.x;
    const speed = 78 + ((i * 53) % 110) + count * 2;
    const spark = {
      x: p.x + Math.cos(a) * radius,
      y: p.y + Math.sin(a) * radius,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed,
      born: t,
      life: 0.18 + ((i * 0.073) % 0.14) + count * 0.004,
      color: i % 3 ? tint : '#fff9e4',
    };
    if (sparks.length === 144) sparks[run.sparkSlot++ % 144] = spark;
    else sparks.push(spark);
  }
}
function barrierCapacity() {
  return 1 + Math.floor(stat(18) / 2);
}
function hit(e, n, source, credit = source) {
  if (e.hp <= 0 || e.ward > run.t) return;
  const crit = active(7) || rnd() < 0.05 + stat(2) * 0.05;
  n *=
    (crit ? 2 + 0.3 * stat(3) + hero(4) : 1) *
    (e.boss ? 1 + 0.08 * stat(9) : 1) *
    (e.elite === 3 ? 0.65 : 1);
  // Keep basic shots at full strength. Only the excess damage of heavy hits
  // falls off at range. In defense, protect both the hero and the castle.
  if (n > 14 && !e.boss && e.ai !== 'shoot' && source !== '💥') {
    const distance = run.def ? Math.min(dist(P, e), dist(origin, e)) : dist(P, e);
    n = 14 + (n - 14) * clamp(1 - (distance - 105) / 125, 0.22, 1);
  }
  // Repeated, overlapping bursts above a guardian's sustained damage budget
  // lose efficiency. Single hits and lower DPS builds keep their full value.
  if (e.boss && run.campaign) {
    const rate = e.max * (0.1 - 0.005 * Math.min(run.w, 9));
    const available = Math.min(rate, (e.reserve ?? rate) + rate * (run.t - (e.lastImpact ?? run.t)));
    const overflow = Math.max(0, n - available);
    e.reserve = Math.max(0, available - n);
    e.lastImpact = run.t;
    n -= overflow * 0.96;
  }
  run.damage[credit] = (run.damage[credit] || 0) + Math.min(e.hp, n);
  if (n >= 1 && (crit || e.boss || PT.length < 12) && !(e.textUntil > run.t)) {
    e.textUntil = run.t + 0.18;
    PT.push({ x: e.x, y: e.y - e.r, value: Math.round(n), crit, t: 0.48 });
    SFX.hit();
  }
  e.hp -= n;
  e.flash = 0.08;
  const killed = e.hp <= 0 && !(e.ai === 'revive' && !e.revived);
  if (killed || (n >= 1 && !(e.sparkAt > run.t))) {
    e.sparkAt = run.t + 0.09;
    if (killed && e.boss) impact(e, 40, 10, '#ffb65f');
    else if (killed && e.elite >= 0) impact(e, 22, 6, '#e5adff');
    else if (killed) impact(e, 12, 3.6, '#ffcd62');
    else if (crit) impact(e, 9, 3, '#ffe076');
    else impact(e, 5, 1.8, '#b7eaff');
  }
  if (e.boss && e.hp > 0 && e.hp / e.max < 0.65 - 0.35 * e.phase && e.phase < 2) {
    e.ward = run.t + 0.8;
    e.cd = 0;
  }
  if (stat(7) && source !== '🔥') e.fire = 2;
  if (stat(8) || hero(1)) e.slow = 0.35 + 0.1 * stat(8);
  if (hero(1) && rnd() < 0.2) e.freeze = 0.7;
  if (e.hp > 0) return;
  if (e.ai === 'revive' && !e.revived) {
    e.hp = e.max * 0.5;
    e.revived = true;
    return;
  }
  const r = run;
  r.kills++;
  P.streak++;
  if ([10, 25, 50].includes(P.streak) || P.streak % 100 === 0) r.comboPulse = r.t;
  P.sk = 2.4;
  r.combo = Math.max(r.combo, P.streak);
  if (P.streak % 100 === 0) {
    r.frenzy = r.t + 10;
    power(4, 10);
    power(7, 10);
    note('🌈 Emoji Frenzy!');
  } else if (P.streak === 50) power(4);
  else if (P.streak === 75) {
    P.shield += 2;
    power(3);
  }
  if (hero(6) && r.kills % 10 === 0) heal(6, true);
  if (r.kills % 12 === 0) heal(stat(17) + 3 * hero(17), true);
  ring(e, e.r * 1.6, '#ffe687');
  SFX.kill(Math.min(14, P.streak));
  drop(e, 'gem', e.boss ? 18 : e.elite >= 0 ? 6 : e.ai === 'tank' ? 2 : 1);
  if (rnd() < 0.18 + 0.07 * (P.streak >= 25) || game === 6)
    drop(e, 'gold', game === 6 ? 3 : active(5) ? 2 : 1);
  if (rnd() < 0.017 + 0.004 * stat(25)) drop(e, 'power', rand(9));
  if (e.ai === 'split') for (let i = 0; i < 2; i++) spawn(1, offset(e, i * Math.PI, 20));
  if (e.elite >= 0) {
    r.elites++;
    drop(e, 'object', 0);
    if (e.elite === 5) radial(e, 8);
  }
  if (e.boss) {
    for (let i = 0; i < 18; i++)
      PT.push({
        ...offset(e, (i * tau) / 18, 48),
        t: 0.65,
        r: 36,
        color: i % 2 ? '#ff5eb0' : '#ffe978',
      });
    r.boss = null;
    r.bosses++;
    if (game === 1 || game === 9) r.w = (r.w + 1) % 12;
    if (!r.bossHit) r.perfect++;
    r.bossAt = r.t + ([2, 11].includes(game) ? 9 : 60);
    drop(e, 'object', 0);
    vib(80);
    rescue();
    window.Playtest?.progress(P.lvl, 'boss defeated');
    if (r.j === 4 || (game === 2 && r.bosses >= 5) || (game === 11 && r.bosses >= 1)) {
      collect({ kind: 'object', id: 0 });
      r.winAt = r.t + 1.7;
      P.inv = 3;
    }
  }
}
function hurt(n, source, e, shooter = '') {
  if (run.invincible) return;
  if (P.inv > 0 || active(3) || run.winAt || P.hp <= 0) return;
  if (rnd() < 0.04 * stat(13) + 0.12 * hero(5)) return;
  P.inv = 0.85;
  const charging = e?.flank && e.dash > 0;
  if (P.shield > 0) {
    run.blockedAt = run.t;
    if (stat(14) && P.shield >= barrierCapacity()) P.bar = barrierSeconds(stat(14));
    impact(P, 12, 3, '#8affee');
    P.shield = Math.max(0, P.shield - (charging ? 2 : 1));
    if (!charging) return;
    n *= 0.6;
  }
  if (hero(11) && P.evade <= 0) {
    P.evade = 9;
    Object.assign(P, offset(P, e ? angle(e, P) : 0, 70));
    return;
  }
  // Castle cover rewards defending close to the objective.
  const cover = run.def && run.pressure && dist(P, origin) < 92 ? 0.72 : 1;
  const incoming = (charging ? n * 1.75 : n) * cover * (1 + 0.76 * run.pressure);
  if (charging) run.woundedUntil = run.t + 12;
  const previousHP = P.hp;
  P.hp -= Math.max(1, incoming * (1 - 0.07 * stat(11)) - 3 * hero(8));
  run.taken += previousHP - Math.max(0, P.hp);
  run.hit = run.t;
  if (run.boss) run.bossHit = true;
  SFX.hurt();
  vib(35);
  impact(P, 16, 7, '#ff8597');
  P.streak = 0;
  if (e && stat(16)) hit(e, 15 * stat(16), '🔮');
  if (P.hp <= 0) {
    if (P.lives > 0) {
      P.lives--;
      P.hp = Math.ceil(P.max / 2);
      P.inv = 3;
      note('👼 Revived');
    } else {
      P.hp = 0;
      run.cause = source;
      run.charged = charging;
      run.killer = e ? (e.boss ? guardians : enemies)[e.id]?.[1] : shooter;
    }
  }
}
function burst(p, r, d, ic, pull = 0, credit = ic) {
  ring(p, r, '#71ffef');
  for (const e of E.slice())
    if (e.hp > 0 && dist(e, p) < r + e.r) {
      hit(e, d, ic, credit);
      if (pull && !e.boss && !(e.ward > run.t)) Object.assign(e, offset(e, angle(e, p), pull));
    }
}
function zone(p, r, d, ic, delay, life = 0, pull = 0, credit = ic) {
  run.zones.push({ ...point(p), r, d, ic, delay, life, pull, credit, cd: 0 });
}
function inReach(e) {
  if (e.ward > run.t) return false;
  return e.boss || e.ai === 'shoot' || dist(P, e) <= 175 || (run.def && dist(origin, e) <= 185);
}
function fire(id, from = P, pet = false, palId) {
  const credit = pet ? 'p' + palId : 'w' + id;
  const w = weapons[id],
    l = pet ? 1 : P.guns[id],
    evo = l === 6,
    k = w[3],
    ic = w[evo ? 5 : 0];
  const targets = E.filter((e) => e.hp > 0 && inReach(e)).sort((a, b) => dist(from, a) - dist(from, b));
  if (!targets.length) return false;
  const t = targets[0],
    a = angle(from, t),
    innate = Number(hero(10)) + 2 * evo,
    extra = Math.min(5, stat(4) + innate);
  // Natural volleys and evolution shots retain full damage.
  const scaleShot = (index, base) => {
    const rank = index - base - innate;
    return rank < 0 ? 1 : rank === 0 ? 0.5 : 0.3;
  };
  const d =
    (pet ? 7 : 12) *
    (evo ? 1 + evolvedBonus(built(11)) / 100 : 1) *
    (1 + 0.32 * (l - 1) + 0.9 * evo) *
    (1 +
      0.08 * stat(0) +
      0.1 * built(3) +
      0.1 * hero(0) +
      0.1 * (master(P.h) >= 5) +
      Math.min(0.6, 0.03 * S.friends)) *
    (run.chaos === 2 ? 2 : 1);
  const size = 1 + 0.09 * stat(5) + 0.3 * hero(2) + 0.25 * evo;
  if (evo) {
    tone(780, 0.09, 'sine', 0.02, 300);
    ring(from, 40, '#ffda39');
  }
  if (k === 'chain') {
    if (evo) zone(t, 105, d, '⚡', 0.3, 1, 0, credit);
    let last = from;
    for (const [j, e] of targets.slice(0, 3 + extra).entries()) {
      PT.push({ ...point(last), to: point(e), t: 0.25, color: '#78ffff' });
      hit(e, d * 1.7 * scaleShot(j, 3), ic, credit);
      last = e;
    }
    return;
  }
  if (k === 'orbit') {
    for (let j = 0; j < 2 + extra; j++)
      burst(
        offset(from, run.t * 4 + (tau * j) / (2 + extra), 48),
        27 * size,
        d * scaleShot(j, 2),
        ic,
        0,
        credit,
      );
    return;
  }
  if (k === 'meteor' || k === 'bomb') {
    const base = k === 'meteor' ? 3 : 1;
    for (const [j, e] of targets.slice(0, base + extra).entries())
      zone(e, 68 * size, d * 3 * scaleShot(j, base), ic, 0.36, evo ? 1 : 0, 0, credit);
    return;
  }
  if (['cloud', 'well', 'mine'].includes(k)) {
    zone(k === 'well' ? t : from, 65 * size, d * 0.88, ic, 0, 2 + evo, k === 'well' ? 18 : 0, credit);
    return;
  }
  if (['pulse', 'shield', 'wave', 'echo'].includes(k)) {
    burst(from, (k === 'shield' ? 75 : 112) * size, d * 2, ic, k === 'wave' ? -66 : 0, credit);
    if (k === 'echo' || evo) zone(from, 140 * size, d, ic, 0.32, 0, 0, credit);
    if (k === 'shield' && P.bar <= 0) {
      P.shield = 1;
      P.bar = 6;
    }
    return;
  }
  if (k === 'beam' || k === 'laser') {
    for (let j = 0; j < (k === 'beam' ? 5 : 1) + extra; j++) {
      const dir = a + (j - (k === 'beam' ? 2 : 0)) * 0.18;
      PT.push({
        ...point(from),
        to: offset(from, dir, 450),
        t: 0.2,
        color: 'hsl(' + j * 54 + ' 99% 72%)',
      });
      for (const e of targets)
        if (
          Math.cos(angle(from, e) - dir) > 0 &&
          Math.abs(Math.sin(angle(from, e) - dir) * dist(from, e)) < e.r + 7 * size
        )
          hit(e, d * (k === 'beam' ? 0.55 : 1.35) * scaleShot(j, k === 'beam' ? 5 : 1), ic, credit);
    }
    return;
  }
  const n = (k === 'fan' || k === 'flame' ? 3 : k === 'thorns' ? 10 : 1) + extra;
  for (let j = 0; j < n; j++)
    B.push({
      ...point(from),
      credit,
      a: a + (k === 'thorns' ? (tau * j) / n : (j % 2 ? 1 : -1) * Math.ceil(j / 2) * 0.18),
      v: (k === 'return' ? 255 : 355) * (1 + 0.15 * stat(29)),
      life: 1.45,
      k,
      ic,
      d: d * (k === 'pierce' ? 2 : 1) * scaleShot(j, n - extra),
      // Bonus shots spread through the crowd instead of all seeking the primary target.
      primary: j >= n - extra + innate ? t : null,
      size,
      r: 6 * size,
      left: stat(6) + (k === 'pierce' ? 4 : 0) + evo,
      seen: new Set(),
      evo,
    });
}
const palCooldown = (bond) => 5 / (1 + 0.2 * bond + 0.25 * built(7));
function arsenal(dt) {
  const r = run;
  for (const i in P.guns) {
    P.cd[i] = (P.cd[i] || 0) - dt;
    if (P.cd[i] <= 0 && E.length) {
      if (fire(i) === false) continue;
      P.cd[i] =
        +weapons[i][2] /
        (1 + 0.08 * stat(1) + 0.2 * hero(12) + 0.25 * (master(P.h) >= 15 && +heroes[P.h][2] === +i)) /
        (active(4) ? 2 : 1);
      SFX.shoot();
    }
  }
  S.pets.forEach((id, j) => {
    P.pets[j] = (P.pets[j] || 0) - dt;
    if (P.pets[j] > 0) return;
    P.pets[j] = palCooldown(stat(27));
    if (id === 0 || id === 15)
      GM.forEach((m) => {
        if (m.kind === (id ? 'gold' : 'gem')) m.pull = true;
      });
    else if (id === 1) power(2, 1);
    else if (id === 3) heal(5, true);
    else if (id === 8) P.shield = Math.max(P.shield, 1);
    else fire(id === 19 ? 6 : +heroes[id][2], offset(P, r.t + j * Math.PI, 34), true, id);
  });
  if ((P.ult -= dt) <= 0) {
    P.ult = 15;
    if (master(P.h) >= 20) burst(P, 150, 150, '👑');
    if (hero(13)) zone(P, 150, 10, '🧲', 0, 3, 20);
  }
  if (hero(14) && (r.trail -= dt) <= 0) {
    zone(P, 38, 8, '🔥', 0, 2);
    r.trail = 0.4;
  }
  for (const b of B) {
    b.life -= dt;
    if (b.hostile) {
      if (active(2)) {
        b.life += dt;
        continue;
      }
    } else if (b.k === 'return' && b.life < 0.85) {
      if (!b.back) {
        b.seen.clear();
        b.back = true;
      }
      b.a = angle(b, P);
    } else if (b.k === 'seek' || b.k === 'shot' || b.evo) {
      const target = E.find(
        (e) => e !== b.primary && e.hp > 0 && !b.seen.has(e) && dist(e, b) < 110 && inReach(e),
      );
      if (target) b.a = angle(b, target);
    }
    Object.assign(b, offset(b, b.a, b.v * dt));
    if (b.hostile) {
      if (b.ic === '🔵' && dist(P, b) > 208 && !b.bounced) {
        b.bounced = true;
        b.a = angle(b, P);
      }
      if (dist(P, b) < 18) {
        hurt(b.damage ?? 10, b.ic, null, b.shooter);
        b.life = 0;
      }
      continue;
    }
    for (const e of E) {
      if (e.hp <= 0 || b.seen.has(e) || dist(b, e) > e.r + b.r) continue;
      b.seen.add(e);
      if (b.k === 'blast') {
        burst(e, 55 * b.size, b.d * 1.6, b.ic, 0, b.credit);
        e.fire = 2;
      } else hit(e, b.d * (e.ai === 'block' && Math.cos(b.a - e.dir) < -0.7 ? 0.25 : 1), b.ic, b.credit);
      if (b.k === 'ice' || b.k === 'bubble') e.freeze = b.k === 'bubble' ? 1.6 : 0.8;
      if (b.k === 'coin' && rnd() < (b.evo ? 0.36 : 0.12)) r.coins++;
      if (b.k === 'fang') heal(0.6, true);
      if (b.k === 'flame') e.fire = 3;
      if (b.evo) {
        burst(e, 48, b.d * 0.45, b.ic, 0, b.credit);
        if (b.k === 'blast') zone(e, 70, b.d * 0.5, '🔥', 0, 2, 0, b.credit);
        if (b.k === 'ice' || b.k === 'bubble')
          for (const foe of E) if (dist(e, foe) < 65) foe.freeze = 1;
        if (b.k === 'seek') zone(e, 40, b.d * 0.5, '🐝', 0, 1, 0, b.credit);
        if (b.k === 'return' || b.k === 'pierce') zone(e, 45, b.d * 0.4, b.ic, 0.25, 0, 0, b.credit);

        if (b.k === 'fang') heal(1, true);
      }
      if (b.left-- <= 0 && b.k !== 'return') {
        b.life = 0;
        break;
      }
      if (b.k !== 'return' && b.left < stat(6)) b.d *= 0.8;
    }
  }
  B = B.filter((b) => b.life > 0).slice(-480);
  for (const z of r.zones) {
    z.delay -= dt;
    if (z.delay > 0) continue;
    z.life -= dt;
    z.cd -= dt;
    if (z.cd <= 0) {
      if (z.ic === '🧨' && !E.some((e) => dist(e, z) < 40)) continue;
      burst(z, z.r, z.d, z.ic, z.pull, z.credit);
      z.cd = 0.35;
      if (z.ic === '🧨') z.life = -1;
    }
  }
  r.zones = r.zones.filter((z) => z.delay > 0 || z.life > 0);
}
