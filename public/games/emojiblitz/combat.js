const tau = Math.PI * 2,
  rand = (n) => Math.floor(rnd() * n),
  dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y),
  angle = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
const offset = (p, a, d) => ({ x: p.x + d * Math.cos(a), y: p.y + d * Math.sin(a) });
const origin = { x: 0, y: 0 },
  stat = (i) => (S.up[skills[i][2]] || 0) + (P.pass[i] || 0);
const active = (i) => run.power[i] > run.t,
  hero = (i) => P.h === i;
function resume() {
  mode = 'play';
  menu.hidden = true;
  pauseBtn.hidden = false;
  jid = null;
  P.inv = Math.max(0.65, P.inv);
}
function pause() {
  if (mode !== 'play' || run.winAt) return;
  mode = 'paused';
  jid = null;
  actions = [];
  showPause();
}
pauseBtn.onclick = pause;
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !menu.querySelector('dialog[open]')) mode === 'paused' ? resume() : pause();
});
let leftAt = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    leftAt = Date.now();
    pause();
    for (const k in keys) keys[k] = 0;
    if (P && mode !== 'over') save();
    else if (S.seen) {
      // Record departure without replacing a newer save from another tab.
      try {
        if (JSON.parse(localStorage.getItem(KEY))?.last === S.last) save();
      } catch {}
    }
  } else if (leftAt) {
    accrueAway(leftAt);
    leftAt = 0;
    if (mode === 'home' && S.seen) {
      if (page === 'Home') welcome();
      else if (page === 'Town') render();
    }
  }
});
function campaignPressure(id, world) {
  if (id !== 0 && id !== 10) return 0;
  return Math.max(0, world - 3) / 8 + (id === 10 ? 0.36 : 0);
}
function start() {
  resetDebug();
  au();
  daily();
  const campaign = game === 0 || game === 10,
    j = campaign ? stage % 5 : -1,
    h = game === 3 ? day() % 20 : game === 7 ? rand(20) : S.hero;
  const w = campaign
    ? (stage / 5) | 0
    : game === 3
      ? day() % 12
      : game === 12
        ? [5, 1, 2, 9][season()]
        : rand(Math.min(12, 1 + ((clear() / 5) | 0)));
  const weapon = game === 7 ? rand(25) : +heroes[h][2];
  P = {
    ...origin,
    facing: -Math.PI / 2,
    vx: 0,
    vy: 0,
    h,
    inv: 1,
    xp: 0,
    need: 4,
    lvl: 1,
    pass: {},
    guns: { [weapon]: master(h) >= 15 ? 2 : 1 },
    cd: {},
    pets: [],
    shield: 0,
    bar: 0,
    sk: 0,
    streak: 0,
    slow: 0,
    ult: 12,
    evade: 0,
  };
  P.max = game === 8 ? 1 : 70 + stat(10) * 10 + built(1) * 8;
  P.hp = P.max;
  if (stat(14)) {
    P.shield = barrierCapacity();
    P.bar = barrierSeconds(stat(14));
  }
  P.lives = game === 8 ? 0 : stat(15) + Number(hero(19));
  E = [];
  B = [];
  GM = [];
  PT = [];
  shake = 0;
  run = {
    sparks: [],
    sparkSlot: 0,
    kickAt: 0,
    kickPeak: 0,
    seed: game === 3 ? day() : 0,
    w,
    j,
    campaign,
    t: 0,
    end: [
      j === 4 ? Infinity : 180,
      Infinity,
      Infinity,
      180,
      90,
      180,
      120,
      180,
      180,
      Infinity,
      j === 4 ? Infinity : 180,
      Infinity,
      150,
    ][game],
    goal: campaign ? objectives[j] : modeDesc(),
    hint: campaign ? challenge(stage) : worlds[w][2],
    def: j === 3 || game === 5,
    castle: 350 + stat(18) * 70,
    keep: 350 + stat(18) * 70,
    sp: 0,
    pressure: campaignPressure(game, w),
    raidAt: 18,
    flankAt: 28,
    heldAt: { ...origin },
    heldFor: 0,
    art: skillArt(),
    eliteAt: 24,
    lootAt: 9,
    bossAt: game === 2 || game === 11 ? 4 : j === 4 ? 65 : 60,
    boss: null,
    bosses: 0,
    elites: 0,
    cage: false,
    kills: 0,
    coins: 0,
    gems: 0,
    rescues: 0,
    combo: 0,
    damage: {},
    taken: 0,
    healed: 0,
    power: {},
    powerSpan: {},
    hazards: [],
    zones: [],
    reroll: 1 + stat(24) + built(5),
    ban: [],
    evo: 0,
    hit: 0,
    clean: 0,
    perfect: 0,
    weather: 0,
    chaos: -1,
    modifier: 0,
    trail: 0,
    bonus: 0,
    notices: [],
    motion: townMotion() && !S.hud.reduced,
    earned: [],
  };
  discover('w', weapon);
  if (j === 1) drop(offset(P, 0, 170), 'object', 5, true);
  drop(offset(P, 2, 95), 'object', 1);
  note(run.goal);
  resume();
  window.Playtest?.progress(1, 'run start');
}
function build() {
  return (
    Object.entries(P.guns)
      .map(([i, l]) => weapons[i][l === 6 ? 5 : 0] + (l === 6 ? '★' : l))
      .join(' ') +
    ' ' +
    Object.keys(P.pass)
      .map((i) => skills[i][0] + P.pass[i])
      .join(' ')
  );
}
function gainXP(n) {
  P.xp += n * (1 + stat(23) * 0.15 + 0.25 * hero(9) + 0.1 * (P.streak >= 10));
}
function healingAmount(n) {
  return (n / (1 + run.pressure * 0.65)) * (1 + 0.2 * stat(19) + 0.2 * built(4)) * (hero(7) ? 2 : 1);
}
function heal(n, passive = false) {
  if (passive && run.woundedUntil > run.t) return;
  // Passive sustain slows during sustained damage. Pickups still heal immediately.
  if (passive && run.campaign && run.w >= 6 && run.hit && run.t - run.hit < 4) n *= 0.25;
  const prior = P.hp;
  P.hp = Math.min(P.max, P.hp + healingAmount(n));
  run.healed += P.hp - prior;
}
function power(i, d = 7) {
  const span = d * (1 + 0.2 * stat(26) + 0.4 * hero(18));
  if (!active(i) || run.power[i] < run.t + span) {
    run.power[i] = run.t + span;
    run.powerSpan[i] = span;
  }
}
const evolutionLevel = () => (built(11) ? 4 : 5);
function evolve() {
  for (const id in P.guns) {
    const w = weapons[id];
    if (P.guns[id] !== 6 && P.guns[id] >= evolutionLevel() && P.pass[w[4]]) {
      P.guns[id] = 6;
      discover('e', id);
      run.evo++;
      note(w[5] + ' ' + w[6]);
      SFX.lvl();
      ring(P, 150, '#ffe350');
      impact(P, 24, 5, '#ffde68');
    }
  }
}
function choose(reroll = false) {
  if (!reroll) {
    P.xp -= P.need;
    P.need = Math.min(55, 5 + 3 * P.lvl++);
    SFX.lvl();
  }
  mode = 'pick';
  jid = null;
  actions = [];
  const options = [];
  for (const [gun, list, owned] of [
    [true, weapons, P.guns],
    [false, skills, P.pass],
  ]) {
    list.forEach((v, i) => {
      const l = owned[i] || 0,
        key = (gun ? 'w' : 's') + i;
      if (
        run.ban.includes(key) ||
        (!l && Object.keys(owned).length >= 4) ||
        l >= (gun ? 5 : 3) ||
        (game === 8 && !gun && [10, 15].includes(i))
      )
        return;
      const match = !gun && Object.keys(P.guns).some((id) => weapons[id][4] === i);
      options.push({ v, i, l, key, gun, score: rnd() ** (1 / (l ? 6 : match ? 9 : 1)) });
    });
  }
  pool = options.sort((a, b) => b.score - a.score).slice(0, 3);
  const take = (o) => {
    if (o) {
      const { gun, i, l } = o;
      if (gun) {
        P.guns[i] = l + 1;
        discover('w', i);
      } else {
        P.pass[i] = l + 1;
        if (i === 10) {
          P.max += 10;
          heal(20);
        }
        if (i === 15) P.lives++;
        if (i === 24) run.reroll++;
      }
      evolve();
    } else {
      heal(15);
      run.coins += 10;
    }
    resume();
  };
  showUpgrades(take);
}
function drop(p, kind, id, marked = false) {
  GM.push({ x: p.x, y: p.y, kind, id, marked });
}
function rescue() {
  const newlyRecruited = !unlocked(S.friends + 1);
  let i = ++S.friends;
  if (i <= pets.length) S.newRoster['p' + (i - 1)] = true;
  if (i < heroes.length && newlyRecruited) S.newRoster['h' + i] = true;
  run.rescues++;
  const name = i < 20 ? heroes[i][0] + ' ' + heroes[i][1] : 'Citizen ' + i;
  run.celebrate = { name, until: run.t + 2 };
  note('🎉 Saved ' + name);
  run.earned.push('Saved ' + name);
  if (i <= pets.length) run.earned.push('New Pal · ' + pets[i - 1][1]);
  SFX.lvl();
  save();
}
function collect(m) {
  const i = m.id;
  if (m.kind === 'gem') {
    run.gems++;
    gainXP(i);
    return;
  }
  if (m.kind === 'gold') {
    run.coins += i;
    SFX.coin();
    return;
  }
  if (m.kind === 'power') {
    discover('p', i);
    note(powers[i].join(' '));
    if (i === 0)
      GM.forEach((x) => {
        if (['gem', 'gold'].includes(x.kind)) x.pull = true;
      });
    else if (i === 1)
      E.slice().forEach((e) => {
        if (!e.boss) hit(e, 1e6, '💥');
      });
    else if (i === 8) heal(30);
    else power(i, i === 2 ? 5 : 8);
    return;
  }
  discover('o', i);
  if (i === 4 || i === 6 || i === 9) return encounter(i);
  SFX.buy();
  if (i === 0) {
    note('🎁 ' + chestReward());
    run.coins += 15 + stat(28) * 10;
    const id = chestWeapon();
    if (id) {
      P.guns[id]++;
      evolve();
    } else gainXP(P.need);
  }
  if (i === 1) {
    run.coins += 5;
    drop(offset(P, 0, 22), 'power', rand(9));
  }
  if (i === 2) heal(45);
  if (i === 3) power(3);
  if (i === 5) {
    if (m.marked) run.cage = true;
    rescue();
  }
  if (i === 7) {
    run.bonus = run.t + 12;
    run.arena = point(P);
    note('Bonus arena · gold rain!');
    for (let j = 0; j < 16; j++) drop(offset(P, rnd() * tau, 30 + rnd() * 120), 'gold', 2);
  }
  if (i === 8) burst(P, 110, 120, '🛢️');
}
function finish(win, cause) {
  if (mode === 'over') return;
  mode = 'over';
  jid = null;
  actions = [];
  pauseBtn.hidden = true;
  const r = run,
    t = Math.floor(r.t),
    d = daily(),
    old = S.records[game] || 0,
    before = master(P.h);
  S.lastChallenge =
    win || cause === 'Retired'
      ? null
      : r.castle <= 0
        ? 'defense'
        : r.boss
          ? 'boss'
          : r.cause
            ? 'survival'
            : null;
  const xp = Math.floor((t * 0.6 + r.kills * 0.45 + 50 * win) * (1 + built(6) * 0.25));
  S.xp[P.h] = (S.xp[P.h] || 0) + xp;
  let result = '',
    bonus = 0;
  for (const [level, reward] of [
    [5, 'Power bonus'],
    [10, 'Hat'],
    [15, 'Starting weapon bonus'],
    [20, 'Ultimate'],
    [25, 'Gold costume'],
  ])
    if (before < level && master(P.h) >= level) r.earned.push(reward);
  if (win && r.campaign) {
    const third = [r.gems >= 40, r.fast, r.elites >= 5, r.castle > 0.6 * r.keep, !r.bossHit][r.j];
    let n = 1 + Number(P.hp > P.max / 2) + Number(!!third);
    const ledger = game === 10 ? S.night : S.stars,
      prev = ledger[stage] || 0,
      oldStars = stars();
    ledger[stage] = Math.max(n, prev);
    bonus = Math.max(0, n - prev) * (game === 10 ? 60 : 30);
    for (const [threshold, reward] of [
      [15, 'Secret Vault'],
      [30, 'Crown costumes'],
      [90, 'Stardust costumes'],
    ])
      if (oldStars < threshold && stars() >= threshold) r.earned.push(reward);
    if (game === 0 && stage === 9 && !prev) r.earned.push('Second pal slot');
    r.starsEarned = n;
    if (stage % 5 === 4) result = worlds[r.w][1] + ' restored!';
    if (stage === 59)
      result = game === 10 ? 'Nightmare conquered!' : 'Kingdom restored! Nightmare unlocked.';
    if (stars() >= 45 && !unlocked(19)) {
      S.rescued.push(19);
      S.newRoster.h19 = true;
      r.earned.push('🦸 Super');
    }
  }
  if (win && game === 11) {
    S.vault++;
    bonus = 150;
    result = S.vault % 3 ? 'Next vault unlocked' : 'All three vaults cleared!';
  }
  if (win && game === 3 && !d.challenge) {
    d.challenge = true;
    bonus += 200;
    r.earned.push('Daily bonus +200');
  }
  const survivalCoins = Math.floor(t * 0.2),
    victoryCoins = win ? 30 : 0;
  const gain = Math.floor(
    (r.coins + survivalCoins + bonus + victoryCoins) *
      (1 + stat(22) * 0.1 + 0.25 * hero(15) + (game === 12 ? built(9) * 0.25 : 0)),
  );
  S.coins += gain;
  S.earned += gain;
  S.runs++;
  S.kills += r.kills;
  S.bosses += r.bosses;
  S.best = Math.max(S.best, t);
  S.records[game] = Math.max(old, t);
  S.combo = Math.max(S.combo, r.combo);
  S.untouched = Math.max(S.untouched || 0, r.clean);
  d.kills += r.kills;
  d.friends += r.rescues;
  d.perfect += r.perfect;
  d.evo += r.evo;
  d.time = Math.max(d.time, t);
  d.combo = Math.max(d.combo, r.combo);
  d.coins += gain;
  d.haul = Math.max(d.haul || 0, r.coins);
  if (win && r.campaign && P.hp > P.max / 2) d.healthy = 1;
  save();
  win ? SFX.lvl() : SFX.over();
  window.Playtest?.progress(P.lvl, win ? 'victory' : 'game over');
  showResults({ survivalCoins, victoryCoins, win, cause, t, old, before, xp, bonus, result, gain });
}
