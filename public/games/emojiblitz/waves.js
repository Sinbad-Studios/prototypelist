function spawn(id, p, elite = -1, boss = false) {
  if (!boss && E.length >= 90) return;
  const r = run,
    t = r.t,
    w = r.w;
  const ai = boss ? 'boss' : enemies[id][2];
  const scale =
    (1 + 0.11 * w + 0.005 * t + (game === 9 ? 0.35 * Math.floor(t / 60) : 0)) * (game === 10 ? 1.58 : 1);
  const guardianScale = r.campaign ? 1.15 + (game === 0 ? Math.max(0, 0.4 - w * 0.1) : 0) : 1;
  const baseHP =
    (boss ? 1050 + 220 * r.bosses + 220 * w : ai === 'tank' ? 55 : ai === 'rush' ? 9 : 14) *
    (elite >= 0 ? 3 + w * 0.24 : 1) *
    (boss ? guardianScale : 1 + r.pressure * Math.min(1, t / 120) * (r.def ? 0.82 : 1.35)) *
    scale;
  // The first worlds used to add just 7 HP per 100 seconds while weapons
  // evolved and multiplied their damage. Keep late-world scaling when stronger.
  const ramp = clamp((t - 15) / 75, 0, 1);
  const waveHP = (17 + (r.def ? 0.19 : 0.28) * Math.min(t, 180) * ramp) * (1 + 0.04 * w);
  const role = ai === 'tank' ? 1.8 : ai === 'rush' ? 0.68 : 1;
  const durability = boss ? 1.15 + 0.025 * w : 1.3 + 0.04 * w;
  const campaignArmor = r.campaign && !boss ? 1 + 0.18 * Math.min(w, 5) + 0.08 * Math.max(0, w - 5) : 1;
  const hp = campaignArmor * durability * (boss ? baseHP : Math.max(baseHP, waveHP * role * (elite >= 0 ? 2.6 : 1)));
  const v =
    (boss ? 39 : ai === 'rush' ? 110 : ai === 'tank' ? 34 : 60 + (id % 5) * 4) *
    (1 + 0.25 * r.pressure) *
    (elite === 4 ? 1.55 : 1) *
    (r.chaos === 1 ? 1.5 : 1);
  const e = {
    ...point(p),
    id,
    boss,
    elite,
    ai,
    ic: (boss ? guardians : enemies)[id][0],
    r: boss ? 32 : ai === 'tank' ? 21 : elite >= 0 ? 18 : ai === 'rush' ? 10 : 13,
    hp,
    max: hp,
    v,
    cd: 1 + rnd(),
    phase: 0,
    fire: 0,
    slow: 0,
    flash: 0,
    freeze: 0,
    dash: 0,
    trail: 0,
    dir: 0,
    step: 0,
    wind: 0,
    seed: rnd() * tau,
  };
  E.push(e);
  discover(boss ? 'b' : 'm', id);
  if (boss) {
    r.boss = e;
    r.bossHit = false;
    r.phasePulse = r.t;
    SFX.boss();
    if (!S.effectsOff) shake = Math.max(shake, 5);
  }
}
function bullet(e, a, v = 105, ic = '🔴') {
  B.push({
    ...point(e),
    a,
    v,
    ic,
    life: 4,
    hostile: true,
    damage: 10 + (e.boss && run.campaign ? 4 * Math.floor(run.w / 4) : 0),
    shooter: (e.boss ? guardians : enemies)[e.id]?.[1],
  });
}
function radial(e, n, ic) {
  for (let j = 0; j < n; j++) bullet(e, (j * tau) / n + run.t, 99, ic);
}
function hazard(p, r, ic, delay = 0.8, life = 0.4, line = 0, damage = 10) {
  run.hazards.push({ ...point(p), r, ic, delay, life, line, damage });
}
const patterns = [
  ['charge', 'summon', 'ring'],
  ['roots', 'heal', 'burst'],
  ['ink', 'spiral', 'wave'],
  ['jump', 'wolves', 'charge'],
  ['slam', 'rocks', 'wall', 'charge'],
  ['ice', 'wave', 'ring'],
  ['lava', 'slam', 'rocks'],
  ['clones', 'gifts', 'jump', 'balls'],
  ['laser', 'wall', 'spiral'],
  ['bones', 'skeletons', 'shock', 'clones'],
  ['pull', 'spiral', 'jump'],
  ['laser', 'summon', 'lava', 'rage'],
  ['clones', 'spiral', 'gifts'],
  ['charge', 'lava', 'wave'],
  ['pull', 'laser', 'rage'],
];
function attack(e) {
  const a = angle(e, P),
    r = run;
  const phase = e.hp / e.max < 0.3 ? 2 : e.hp / e.max < 0.65 ? 1 : 0;
  const list = patterns[e.id],
    k = list[e.step++ % list.length];
  const tier = r.campaign ? Math.floor(r.w / 4) : 0;
  e.cd = (2.3 - phase * 0.48) / (1 + tier * 0.18);
  if (tier && e.step % (4 - tier) === 0) {
    // Lock the impact point at the warning so turning or braking avoids the strike.
    hazard({ x: P.x + P.vx * 0.75, y: P.y + P.vy * 0.75 }, 40 + 6 * tier, '🎯', 0.85, 0.45, 0, 10 + 8 * tier);
  }
  if (phase > e.phase) {
    r.phasePulse = r.t;
    e.phase = phase;
    radial(e, 8 + phase * 2);
  }
  if (k === 'charge') {
    e.wind = 0.65;
    e.aim = a;
  }
  if (['summon', 'wolves', 'skeletons', 'clones'].includes(k))
    for (let i = 0; i < 4; i++) {
      const n = E.length;
      spawn(
        k === 'wolves' ? 1 : k === 'skeletons' ? 2 : k === 'clones' ? 5 : rand(18),
        offset(e, i * 1.57, 65),
      );
      if (k === 'clones' && E.length > n) E[n].ic = e.ic;
    }
  if (k === 'heal') e.hp = Math.min(e.max, e.hp + e.max * 0.05);
  if (k === 'jump') {
    ring(e, 80, '#f7b2ed');
    Object.assign(e, offset(P, rnd() * tau, 84));
  }
  if (k === 'pull') {
    // Pull toward the guardian without placing the player inside the bullet origin.
    Object.assign(P, offset(P, a, -clamp(dist(e, P) - 74, 0, 42)));
    radial(e, 9);
  }
  if (k === 'slam' || k === 'shock') {
    hazard(e, k === 'slam' ? 119 : 155, '💥');
    if (k === 'shock') radial(e, 13);
  }
  if (k === 'ring' || k === 'burst') radial(e, k === 'ring' ? 12 : 18, k === 'burst' ? '🌱' : '🔥');
  if (['spiral', 'rage', 'bones', 'balls', 'wave'].includes(k))
    for (let i = -5; i <= 5; i++)
      bullet(
        e,
        a + i * (k === 'wave' ? 0.14 : 0.5),
        k === 'spiral' ? 135 + i * 14 : k === 'rage' ? 175 : 110,
        k === 'bones' ? '🦴' : k === 'balls' ? '🔵' : '🟣',
      );
  if (['rocks', 'lava', 'ice', 'gifts', 'ink', 'roots'].includes(k))
    for (let j = 0; j < 5; j++)
      hazard(
        offset(P, rnd() * tau, j * 36),
        39,
        { rocks: '💥', lava: '🔥', ice: '❄️', gifts: '🎁', ink: '🖤', roots: '🕸️' }[k],
        0.85 + j * 0.16,
        1,
      );
  if (k === 'wall') hazard(P, 16, '🧱', 1, 2, e.step % 2 ? 1 : 2);
  if (k === 'laser') r.hazards.push({ ...point(e), ic: '⚡', r: 11, delay: 1, life: 3, rotation: a });
}
// A short, telegraphed charge crosses the firing line. The line locks
// before launch so a change of direction can dodge the entire attack.
function flank(r) {
  // Send reinforcements into empty lanes, never on top of a struggling player.
  if (
    r.t - r.hit < (r.woundedUntil > r.t ? 6 : 12) ||
    E.some((e) => !e.boss && dist(P, e) < 75) ||
    (r.def && (r.raidAt - r.t < 2 || E.some((e) => e.siege))) ||
    (r.boss && r.boss.cd < 1.1) ||
    (P.hp < P.max * 0.65 && r.t - r.hit < 18)
  ) {
    r.flankAt = r.t + 3;
    return;
  }
  const moving = Math.hypot(P.vx, P.vy) > 25;
  const heading = moving ? Math.atan2(P.vy, P.vx) : r.t;
  const count = r.w >= 9 ? 3 : 2;
  for (let j = 0; j < count && E.length < 90; j++) {
    const side = j === 0 ? 0 : j === 1 ? 1 : -1;
    spawn(15, offset(P, heading + side * 1.15, 168));
    const e = E[E.length - 1];
    e.flank = true;
    e.seed = 0;
    e.wind = 0.78;
    e.aim = angle(e, P);
    e.cd = 4;
    e.ward = r.t + (r.w >= 8 ? 1.45 : 1.1);
  }
  if (!r.warned) {
    note('Sidestep red lines · charges break shields!', true);
    r.warned = true;
  }
  r.flankAt = r.t + (r.boss ? 10 : 9) - Math.min(3, r.pressure * 2);
}
function wave(dt) {
  const r = run,
    t = r.t;
  if (r.winAt) return;
  if (r.campaign && r.w >= 4) {
    if (t >= r.flankAt) flank(r);
    if (dist(P, r.heldAt) > 48) {
      r.heldAt = point(P);
      r.heldFor = 0;
    } else if ((r.heldFor += dt) > 6) {
      hazard(P, 46, '🎯', 1, 2.65);
      r.heldFor = 1;
    }
  }
  if (game === 7 && (r.modifier -= dt) <= 0) {
    r.modifier = 20;
    r.chaos = rand(3);
    note(['Double speed', 'Fast enemies', 'Double power'][r.chaos]);
  }
  if (!r.boss && t >= r.bossAt && (!r.campaign || r.j === 4)) {
    const id =
      game === 11
        ? 12 + (S.vault % 3)
        : game === 2
          ? (r.bosses * 2) % 12
          : r.campaign
            ? r.w
            : game === 1 || game === 9
              ? r.w
              : (r.w + r.bosses) % 12;
    spawn(id, offset(P, rnd() * tau, 158), -1, true);
  }
  // Teach movement before the mixed raids start. Leave room to dodge near the castle.
  if (r.campaign && !r.pressure && !r.boss && t >= r.raidAt) {
    hazard(P, r.def ? 24 : 34, '🎯', 1.25, 0.3);
    if (r.raidAt === 18) note('Move out of the marked area!', true);
    r.raidAt = t + 10 - Math.min(3, Math.floor(t / 45));
  }
  // Late raids attack from multiple sides. The warning anticipates straight-line movement.
  if (r.pressure && t >= r.raidAt) {
    r.raidAt = t + (12 - 4 * (r.def ? Math.min(1, r.pressure) : r.pressure)) * (r.boss ? 1.35 : 1);
    const a = rnd() * tau;
    if (r.def) {
      for (let i = 0; i < 2 + Math.floor(Math.min(1, r.pressure) * 2) && E.length < 90; i++) {
        spawn(2, offset(origin, a + i * 2.4, 175));
        const guard = E[E.length - 1];
        guard.v = 56 + 4 * Math.max(0, r.w - 6);
        guard.max *= (game === 10 ? 1.08 : 1.6) * (1 + 0.16 * r.w);
        if (r.w === 11 && r.castle < r.keep * 0.75) guard.max *= 0.8;
        guard.hp = guard.max;
        guard.siege = true;
        // One ram per wave crosses the outer kill zone. The orange line shows
        // where to intercept it before it reaches the keep.
        if (i === 0 && r.w >= 4 && (r.w >= 8 || r.castle > r.keep * 0.75)) {
          guard.ram = true;
          guard.ward = t + (r.w >= 8 ? 2.15 : 1.9);
          guard.v = 72 + 3 * Math.max(0, r.w - 6);
          if (!r.ramTip) {
            note('Block the marked ram to save the castle!', true);
            r.ramTip = true;
          }
        }
      }
    } else {
      const lead = t % 3 < 1 ? 0 : 0.54;
      hazard({ x: P.x + lead * P.vx, y: P.y + lead * P.vy }, 42, '🎯', 0.84, 0.32);
      if (r.w >= 8 && !r.boss) {
        // A second warning covers continued movement; reversing leaves a clear lane.
        hazard({ x: P.x + 1.25 * P.vx, y: P.y + 1.25 * P.vy }, 55, '🎯', 1.3, 0.55);
      }
      if (!r.boss) for (const sign of [-1, 1]) spawn(15, offset(P, a + sign * 1.57, 185));
    }
  }
  if ((r.sp -= dt) <= 0) {
    r.sp =
      Math.max(0.28, 0.79 - 0.0025 * t - 0.015 * r.w) * (r.boss ? 2.4 : 1) * (game === 4 ? 0.55 : 1);
    const a = rnd() * tau,
      n = 1 + Math.min(3, Math.floor(t / 80)),
      base = r.def ? origin : P;
    for (let i = 0; i < n; i++) {
      const id = t < 10 ? 0 : rnd() < 0.55 ? rand(3) : (r.w * 3 + rand(5 + Math.floor(t / 18))) % 35;
      spawn(id, offset(base, r.w === 0 ? a + i * 0.19 : rnd() * tau, r.w === 3 ? 165 : 208));
    }
  }
  if (t >= r.eliteAt && E.length < 90) {
    r.eliteAt += r.j === 2 ? 24 : 33;
    spawn(rand(18), offset(P, rnd() * tau, 170), rand(6));
  }
  if (t >= r.lootAt) {
    r.lootAt += 11;
    drop(
      offset(P, rnd() * tau, 115),
      'object',
      r.campaign && r.j !== 1 ? [0, 1, 2, 3, 4, 6, 7, 8, 9][rand(9)] : rand(10),
    );
  }
  if (t >= r.weather) {
    r.weather = t + 4;
    const w = r.w === 11 ? 1 + rand(10) : r.w;
    if (w === 1) {
      hazard(P, 43, '🌵');
      drop(offset(P, rnd() * tau, 96), 'object', 2);
    }
    if (w === 4 || w === 6) hazard(P, 55, w === 4 ? '☠️' : '🔥', 1, 2);
    if (w === 8) hazard(P, 14, '⚡', 1, 1.2, rand(2) + 1);
    if (w === 10) hazard(offset(P, rnd() * tau, 65), 100, '🕳️', 0.5, 2);
    if (game === 12) {
      drop(offset(P, rnd() * tau, 90), 'power', [2, 8, 4, 5][season()]);
      hazard(P, 48, ['❄️', '🌵', '🔥', '🎃'][season()]);
    }
  }
  for (const e of E) {
    if (e.hp <= 0) continue;
    e.flash -= dt;
    e.freeze -= dt;
    e.slow -= dt;
    if (e.fire > 0) {
      e.fire -= dt;
      hit(e, dt * (5 + 2 * stat(7)), '🔥');
      if (e.hp <= 0) continue;
    }
    const frozen = (e.freeze > 0 || active(2)) && !e.flank && !(e.ram && e.ward > t);
    if (frozen && !e.boss) continue;
    const target = r.def && !e.boss && (e.siege || e.seed > 2) ? origin : P;
    let d = dist(e, target),
      a = angle(e, target),
      v = e.v * (frozen ? 0.35 : 1) * (e.slow > 0 ? 0.5 : 1) * (1 + e.phase * 0.25);
    if (d > 470) {
      Object.assign(e, offset(target, a + Math.PI, 260));
      continue;
    }
    e.dir = a;
    e.cd -= dt * (frozen ? 0.7 : 1);
    e.trail -= dt;
    const k = e.ai;
    if (k === 'zigzag' || k === 'weave') a += Math.sin(t * (k === 'zigzag' ? 8 : 3) + e.seed) * 1.2;
    if (k === 'shoot' && d < 145) v = 0;
    if (e.id === 19 || e.id === 21 || e.id === 25) a += 0.63 * Math.cos(t * 3);
    if (e.id === 31 && d < 80) P.slow = 0.25;
    if (k === 'pull' && d < 150) Object.assign(P, offset(P, a, -dt * 36));
    if ((k === 'trail' || e.elite === 0) && e.trail <= 0) {
      hazard(e, 21, '🔥', 0.2, 1.8);
      e.trail = 0.7;
    }
    if (e.cd <= 0 && (e.boss || d < 280)) {
      e.cd = 3;
      if (e.elite === 2) radial(e, 5, '⚡');
      if (e.boss) attack(e);
      if (k === 'shoot') {
        bullet(e, angle(e, P));
        if (e.id === 20) for (const sign of [-1, 1]) bullet(e, angle(e, P) + 0.3 * sign);
      }
      if (k === 'web') hazard(P, 48, e.id === 22 ? '☠️' : '🕸️', 0.6, 2);
      if (k === 'summon') spawn(e.id === 27 ? 5 : 1, offset(e, 0, 20));
      if (e.id === 34) radial(e, 4);
      if (k === 'heal')
        for (const ally of E)
          if (!ally.boss && ally.hp > 0 && dist(ally, e) < 110)
            ally.hp = Math.min(ally.max, ally.hp + 7);
      if (k === 'charge') {
        e.wind = 0.65;
        e.aim = a;
      }
      if (k === 'jump') {
        if (e.id === 26) hazard(e, 48, '💥');
        Object.assign(e, offset(P, rnd() * tau, 75));
      }
      if (k === 'shock' && d < 125) {
        hazard(e, 110, '💥');
        if (e.id === 28) radial(e, 6);
      }
    }
    if (e.wind > 0) {
      if (e.flank && e.wind > 0.48) {
        const lead = e.wind + 0.32;
        e.aim = angle(e, { x: P.x + P.vx * lead, y: P.y + P.vy * lead });
      }
      e.wind -= dt;
      v = 0;
      if (e.wind <= 0) e.dash = 0.6;
    } else if (e.dash > 0) {
      e.dash -= dt;
      a = e.aim;
      v = e.flank ? 420 : 330;
      if (e.dash <= 0) e.flank = false;
    } else if (r.w === 7 && !e.boss) a += Math.sin(t * 6 + e.seed) * 1.4;
    Object.assign(e, offset(e, a, v * dt));
    if (k === 'explode' && d < 54 && e.elite < 0) {
      if (e.id === 24) radial(e, 6);
      hazard(e, 70, '💣', 0.55);
      e.hp = 0;
      continue;
    }
    if (e.ram && dist(P, e) < e.r + 20) {
      e.ward = 0;
      e.ram = false;
      e.freeze = 1.2;
      impact(e, 9, 2, '#ffcf85');
      continue;
    }
    if (target === origin && d < e.r + 25) {
      r.castle = Math.max(0, r.castle - (e.siege ? 18 + 3 * Math.max(0, r.w - 5) : 9));
      e.hp = 0;
      continue;
    }
    if (dist(P, e) < e.r + (active(6) ? 27 : 13)) {
      if (active(6)) hit(e, dt * 250, '👑');
      else {
        hurt(e.boss ? 16 : 8, e.ic, e);
        if (e.elite === 1) P.slow = 1.5;
      }
      Object.assign(e, offset(e, angle(P, e), 15));
    }
  }
  for (const z of r.hazards) {
    z.delay -= dt;
    if (z.delay > 0) continue;
    z.life -= dt;
    if (z.rotation !== undefined) {
      z.rotation += dt * 0.88;
      if (Math.abs(Math.sin(angle(z, P) - z.rotation) * dist(z, P)) < z.r + 7) hurt(z.damage ?? 10, z.ic);
      continue;
    }
    if (
      (z.line === 1 ? Math.abs(P.x - z.x) : z.line === 2 ? Math.abs(P.y - z.y) : dist(P, z)) <
      z.r + 8
    ) {
      if (z.ic === '🕳️') Object.assign(P, offset(P, angle(P, z), dt * 65));
      else {
        if (z.ic === '🕸️' || z.ic === '❄️') P.slow = 1.2;
        hurt(z.damage ?? 10, z.ic);
      }
    }
  }
  r.hazards = r.hazards.filter((z) => z.life > 0);
}
function update(dt) {
  const r = run,
    t = (r.t += dt);
  shake = S.effectsOff ? 0 : shake * Math.exp(-15 * dt);
  if (shake < 0.08) shake = 0;
  let live = 0;
  for (const p of r.sparks) if (t - p.born < p.life) r.sparks[live++] = p;
  r.sparks.length = live;
  if (r.winAt) {
    PT = PT.filter((p) => (p.t -= dt) > 0);
    if (t >= r.winAt) finish(true, 'Guardian defeated');
    return;
  }
  let dx = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0),
    dy = (keys.s || keys.arrowdown ? 1 : 0) - (keys.w || keys.arrowup ? 1 : 0);
  if (jid !== null) {
    dx = (jx - jx0) / (42 * U);
    dy = (jy - jy0) / (42 * U);
  }
  if (dx || dy) P.facing = Math.atan2(dy, dx);
  const speed =
    (146 * (1 + 0.06 * stat(21)) * (P.slow > 0 ? 0.5 : 1) * (r.chaos === 0 ? 2 : 1)) /
    Math.max(1, Math.hypot(dx, dy));
  const f = Math.min(1, dt * (r.w === 5 ? 3 : 13));
  P.vx += (dx * speed - P.vx) * f;
  P.vy += (dy * speed - P.vy) * f;
  P.x += (P.vx + (r.w === 2 ? Math.sin(t) * 36 : 0)) * dt;
  P.y += P.vy * dt;
  if (r.bonus > t && dist(P, r.arena) > 164) Object.assign(P, offset(r.arena, angle(r.arena, P), 164));
  P.inv -= dt;
  P.slow -= dt;
  P.evade -= dt;
  if (!r.blockedAt || t - r.blockedAt > 2) P.bar -= dt;
  if (P.bar <= 0 && stat(14)) {
    P.bar = barrierSeconds(stat(14));
    if (P.shield < barrierCapacity()) P.shield++;
  }
  if ((P.sk -= dt) <= 0) P.streak = 0;
  if (!r.hit || t - r.hit > 4) heal(dt * (0.4 * stat(12) + hero(3)), true);
  r.clean = Math.max(r.clean, t - r.hit);
  wave(dt);
  if (r.cause) return finish(false, 'Defeated by ' + r.cause);
  if (r.castle <= 0) return finish(false, 'Castle fell');
  arsenal(dt);
  if (r.cause) return finish(false, 'Defeated by ' + r.cause);
  E = E.filter((e) => e.hp > 0);
  if (r.winAt) return;
  const auto = GM.length > 85;
  for (const m of GM) {
    const d = dist(m, P),
      item = m.kind === 'object' || m.kind === 'power';
    if (!item && (auto || d < 80 * (1 + 0.3 * stat(20) + 0.5 * hero(16)))) m.pull = true;
    if (m.pull) Object.assign(m, offset(m, angle(m, P), Math.min(d, dt * 460)));
    if (d < (item ? 29 : 19)) {
      m.taken = true;
      collect(m);
      if (m.marked) r.fast = t <= 90;
      if (mode !== 'play') break;
    }
  }
  GM = GM.filter((m) => !m.taken && (m.marked || m.pull || dist(m, P) < 700));
  PT = PT.filter((p) => (p.t -= dt) > 0).slice(-135);
  if (mode !== 'play') return;

  if (t >= r.end) {
    const win = !(
      (r.j === 1 && !r.cage) ||
      (r.j === 2 && r.elites < 3) ||
      (game === 6 && r.coins < 100)
    );
    finish(win, win ? 'Objective complete' : 'Objective missed');
    return;
  }
  if (P.xp >= P.need) {
    if (
      Object.keys(P.guns).length === 4 &&
      Object.keys(P.pass).length === 4 &&
      Object.values(P.guns).every((l) => l >= 5) &&
      Object.values(P.pass).every((l) => l === 3)
    ) {
      P.xp -= P.need;
      run.coins += 10;
      heal(5);
    } else choose();
  }
}
