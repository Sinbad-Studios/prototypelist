const buildingCap = (i) => (i === 0 ? 11 : 3);
const restored = () => buildings.reduce((sum, _, i) => sum + built(i), 0);
const townTier = () => Math.floor((restored() * 5) / 44);
const villageNames = [
  'Ruined village',
  'Small settlement',
  'Growing township',
  'Prosperous town',
  'Royal kingdom',
  'Restored kingdom',
];
const upgradeable = (i) => built(i) < buildingCap(i) && S.coins >= buildingPrice(i);
const evolvedBonus = (level) => Math.max(0, level - 1) * 5;
const hourly = (bank = built(2)) =>
  36 * (0.5 + S.best / 120) * (1 + 0.05 * S.friends) * (1 + 0.25 * bank);
const townMotion = () => !S.effectsOff && !matchMedia('(prefers-reduced-motion: reduce)').matches;
// Credit time away once. Both claim screens spend the same persisted amount.
function accrueAway(since) {
  const mins = clamp((Date.now() - since) / 60000, 0, 480);
  if (mins < 3 || !S.seen) return;
  const amount = Math.floor((mins * hourly()) / 60);
  S.pending = Math.max(S.pending, Math.min(Math.floor(hourly() * 8), S.pending + amount));
  save();
}
function collectBank() {
  const amount = S.pending;
  if (!amount) return;
  S.coins += amount;
  S.pending = 0;
  save();
  SFX.buy();
  if (page === 'Town') {
    render();
    townToast('Bank · +' + fmt(amount) + ' coins');
    coinFlight(2, true);
  } else home();
}
const townJobs = [
  [1, 'Defeat 100 enemies', 'kills', 100, 50],
  [3, 'Win a stage above half health', 'healthy', 1, 75],
  [2, 'Reach a 50-kill combo', 'combo', 50, 60],
  [9, 'Evolve a weapon', 'evo', 1, 100],
  [15, 'Collect 200 coins in one run', 'haul', 200, 80],
];
function requestList() {
  const d = daily();
  return townJobs
    .map(([person, title, key, goal, reward], j) => {
      const done = d['favor' + j],
        n = d[key] || 0;
      return tile(
        portraitIcon(heroes[person][0]),
        heroes[person][1],
        title + ' · ' + Math.min(n, goal) + ' / ' + goal,
        btn(
          done ? 'Done' : '+' + reward + ' coins',
          () => {
            if (d !== daily() || d['favor' + j] || n < goal) return;
            d['favor' + j] = true;
            S.coins += reward;
            save();
            SFX.buy();
            render();
            townToast(heroes[person][1] + ' · +' + reward + ' coins');
          },
          !!done || n < goal,
        ),
      );
    })
    .join('');
}
function readyJob() {
  const d = daily();
  return townJobs.some((entry, j) => !d['favor' + j] && (d[entry[2]] || 0) >= entry[3]);
}
function requests() {
  dialogPanel(
    'Citizen requests',
    () =>
      '<small>Visitors and residents post requests daily. Resets at midnight UTC.</small>' +
      requestList() +
      btn('Daily missions', () => go('Daily'), false, 'replace') +
      btn(
        'Kingdom milestones',
        () => {
          $('dialog[open]').close();
          showRestoration();
        },
        false,
        'replace',
      ),
  );
}
function showRestoration() {
  dialogPanel(
    'Kingdom milestones',
    () =>
      '<small>' +
      restored() +
      ' of 44 upgrades · ' +
      fmt(S.friends) +
      ' rescued</small>' +
      villageNames
        .map(
          (n, i) =>
            '<div class="fact">' +
            (townTier() >= i ? '✓ ' : '') +
            n +
            ' · ' +
            Math.ceil((i * 44) / 5) +
            ' levels<small>' +
            [
              'Repair your first buildings',
              'Paved paths and lanterns',
              'Stone bridge and gardens',
              'More streetlights',
              'Crystal fountain',
              'Royal lighting throughout town',
            ][i] +
            '</small></div>',
        )
        .join('') +
      '<div class="fact">Decorations<small>Fountain jets · 5 upgrades<br>Flower gardens · 15 campaign stars or town tier 3<br>Castle banners · 30 stars<br>Bridge monument · 3 claimed awards</small></div><small>Tap a building or citizen. Drag to explore, pinch to zoom or double-tap open ground to focus. Find one hidden chest each day.</small>',
  );
}
function citizenList() {
  const ids = heroes.map((_, i) => i).filter((i) => i && unlocked(i));
  return (
    '<div class="fact">' +
    fmt(S.friends) +
    ' rescued · ' +
    ids.length +
    ' heroes recruited<small>Citizens rotate between buildings throughout the day.</small></div>' +
    ids.map((i) => tile(portraitIcon(heroes[i][0]), heroes[i][1], 'Mastery ' + master(i))).join('') +
    btn('Heroes', () => go('Heroes'), false, 'replace')
  );
}
const buildingActions = [
  'Campaign map',
  'Meet residents',
  'View income',
  'Weapon book',
  'My Stats',
  'Perk library',
  'Hero mastery',
  'Manage pals',
  'Skill upgrades',
  'Play seasonal challenge',
  'Awards',
  'Evolution recipes',
];
function visit(i) {
  switch (i) {
    case 0:
      mapWorld = Math.min(11, Math.floor(clear() / 5));
      go('Map');
      break;
    case 1:
      dialogPanel('Residents', citizenList);
      break;
    case 2:
      bankPanel();
      break;
    case 3:
    case 11:
      go('Book');
      break;
    case 4:
      showStats();
      break;
    case 5:
      dialogPanel('Perk library', () =>
        skills.map(([ic, n, k, d], j) => tile(ic, n, d + ' · Permanent Lv ' + skillLevel(j))).join(''),
      );
      break;
    case 6:
      go('Heroes');
      heroDetails(S.hero);
      break;
    case 7:
      go('Pals');
      break;
    case 8:
      go('Skills');
      break;
    case 9:
      game = 12;
      S.game = 12;
      save();
      home();
      start();
      break;
    case 10:
      go('Journal');
      break;
  }
}
function bankPanel() {
  dialogPanel(
    'Town Bank',
    () =>
      '<div class="town-art">' +
      facade(2, built(2)) +
      '</div>' +
      statRows([
        ['Available', fmt(S.pending) + ' coins'],
        ['Hourly rate', hourly().toFixed(1)],
        ['Offline limit', '8 hours'],
        ['Capacity', fmt(hourly() * 8) + ' coins'],
        ['Citizen bonus', '+' + S.friends * 5 + '%'],
        ['Bank bonus', '+' + built(2) * 25 + '%'],
      ]) +
      '<small>Earn while away for at least three minutes. Income scales with your survival record and rescued citizens.</small>' +
      btn(
        S.pending ? 'Collect ' + fmt(S.pending) + ' coins' : 'No coins ready',
        collectBank,
        !S.pending,
        'primary',
        'bank-claim',
      ),
  );
}
function benefit(i, l) {
  const values = [
    () => worlds[l][1] + ' · World ' + (l + 1),
    () => '+' + l * 8 + ' max HP',
    () => hourly(l).toFixed(1) + ' coins / hour',
    () => '+' + l * 10 + '% weapon damage',
    () => '+' + l * 20 + '% healing',
    () => '+' + l + ' rerolls',
    () => '+' + l * 25 + '% mastery XP',
    () => seconds(5 / (1 + 0.2 * skillLevel(27) + 0.25 * l)) + ' cooldown',
    () => 30 - l * 5 + ' coins per visit',
    () => '+' + l * 25 + '% seasonal coins',
    () => 50 + 10 * l + ' coins per award',
    () => (l < 2 ? 'Evolve at Lv ' + (l ? 4 : 5) : 'Lv 4 · +' + evolvedBonus(l) + '% evolved damage'),
  ];
  return values[i]();
}
const purpose = [
  'Grants access to the next region after you clear its preceding stages.',
  'Raises starting health outside Hardcore. More homes attract more residents outdoors.',
  'Increases offline earnings for up to eight hours.',
  'Strengthens attacks from all weapons.',
  'Improves healing, including passive regeneration.',
  'Adds rerolls to each run’s perk choices.',
  'Boosts the mastery XP earned after a run.',
  'Shortens pal cooldowns. Includes your Bond skill.',
  'Reduces prices at field merchants.',
  'Increases coins earned in Seasonal mode.',
  'Increases the payout on unclaimed awards.',
  'Match a weapon with its required passive. Higher tiers strengthen evolved attacks.',
];
function selectSite(i, focus = false) {
  if (focus) focusSite(i);
  const l = built(i),
    max = l === buildingCap(i),
    cost = buildingPrice(i),
    short = cost > S.coins;
  const node = $('#site' + i);
  node?.classList.add('inspected');
  dialogPanel(
    buildings[i][1],
    (close) =>
      '<div class="town-art">' +
      facade(i, l) +
      '</div><b>Level ' +
      l +
      ' / ' +
      buildingCap(i) +
      '</b><div class="pips town-pips">' +
      repeatArt(buildingCap(i), (j) => '<i class="' + (j < l ? 'lit' : '') + '"></i>') +
      '</div><small>' +
      purpose[i] +
      '</small>' +
      statRows([
        ['Current', benefit(i, l)],
        ...(max
          ? []
          : [
              ['Next', benefit(i, l + 1)],
              ['Cost', fmt(cost) + ' coins'],
              [short ? 'Short by' : 'Balance after', fmt(Math.abs(S.coins - cost)) + ' coins'],
            ]),
      ]) +
      (i === 0 && !max && clear() < 5 * (l + 1)
        ? '<small>To enter World ' +
          (l + 2) +
          ', finish World ' +
          (l + 1) +
          ' and reach Castle level ' +
          (l + 1) +
          '.</small>'
        : '') +
      btn(
        max
          ? '✓ Fully restored'
          : short
            ? 'Need ' + (cost - S.coins) + ' more coins'
            : (l ? 'Upgrade' : 'Construct') + ' · ' + cost + ' coins',
        () => {
          if (!upgradeable(i) || built(i) !== l) return;
          const old = restored();
          S.coins -= cost;
          S.town[i] = l + 1;
          save();
          close();
          SFX.buy();
          vib(18);
          render();
          const target = $('#site' + i);
          if (townMotion()) {
            coinFlight(i, false);
            target.classList.add('constructing');
            $('.settlement').classList.add('festival');
            $('.restored-fill').animate(
              [{ width: (old / 44) * 100 + '%' }, { width: (restored() / 44) * 100 + '%' }],
              { duration: 900 },
            );
            setTimeout(() => {
              if (target.isConnected) {
                target.classList.remove('constructing');
                $('.settlement')?.classList.remove('festival');
                SFX.lvl();
              }
            }, 1050);
          }
          townToast(buildings[i][1] + ' · Lv ' + (l + 1) + ' · ' + benefit(i, l + 1));
        },
        max || short,
        'primary',
        'build-site',
      ) +
      btn(
        buildingActions[i],
        () => {
          close();
          visit(i);
        },
        false,
        'replace',
      ),
  );
  $('dialog[open]').addEventListener('close', () => node?.classList.remove('inspected'), { once: true });
}
function suggestSite() {
  const plans = [stage % 5 === 3 ? 1 : 3, 2, 4, 6, 11, 5, 7, 8, 9, 10];
  if (Math.floor(clear() / 5) >= built(0)) plans.unshift(0);
  return [...plans, 0, 1, 3].find(upgradeable);
}
function directory() {
  let filter = 0;
  dialogPanel('Buildings', (close, paint) => {
    const tip = suggestSite();
    return (
      '<div class="segments estate-filters">' +
      ['All', 'Affordable', 'Max']
        .map((n, j) =>
          btn(
            n,
            () => {
              filter = j;
              paint();
            },
            false,
            j === filter ? 'chosen' : '',
          ),
        )
        .join('') +
      '</div><div class="estate-grid">' +
      (buildings
        .map(([, name], i) => {
          const l = built(i),
            max = l === buildingCap(i);
          if ((filter === 1 && !upgradeable(i)) || (filter === 2 && !max)) return '';
          return (
            '<article>' +
            btn(
              facade(i, l) +
                '<b>' +
                name +
                '</b><small>Lv ' +
                l +
                '/' +
                buildingCap(i) +
                ' · ' +
                (max ? 'MAX' : buildingPrice(i) + ' coins') +
                '</small>' +
                (tip === i ? '<strong>Suggested</strong>' : ''),
              () => {
                close();
                selectSite(i, true);
              },
            ) +
            btn(
              'Locate',
              () => {
                close();
                focusSite(i);
              },
              false,
              'locate',
            ) +
            '</article>'
          );
        })
        .join('') || '<p>No matching buildings yet.</p>') +
      '</div>'
    );
  });
}
function townToast(message) {
  const el = $('.town-note');
  if (!el) return;
  clearTimeout(el.timer);
  el.textContent = message;
  el.hidden = false;
  el.timer = setTimeout(() => (el.hidden = true), 2600);
}
function coinFlight(i, collect) {
  if (!townMotion()) return;
  const counter = $('.top>span'),
    src = typeof i === 'number' ? $('#site' + i) : i;
  if (!src || !counter) return;
  const from = (collect ? src : counter).getBoundingClientRect(),
    to = (collect ? counter : src).getBoundingClientRect();
  for (let k = 0; k < 5; k++) {
    const coin = document.createElement('span');
    coin.className = 'coin-fly';
    coin.innerHTML = glyph('coin');
    document.body.append(coin);
    const at = (x, y) => ({ transform: 'translate(' + x + 'px,' + y + 'px)' });
    const anim = coin.animate(
      [
        at(from.left + from.width / 2, from.top + from.height / 2),
        at((from.left + to.left) / 2 + 25 + k * 5, (from.top + to.top) / 2 - 32),
        at(to.left + to.width / 2, to.top + to.height / 2),
      ],
      { duration: 480, delay: 45 * k, fill: 'backwards' },
    );
    anim.onfinish = () => coin.remove();
  }
}

const camera = { zoom: 1, x: 0, y: 0 };
let stopTown = null;
function focusSite(i) {
  const [x, y] = lots[i];
  camera.zoom = 1.65;
  camera.x = 200 - x;
  camera.y = 288 - y + 35;
  positionMap();
  const b = $('#site' + i);
  b.classList.add('inspected');
  setTimeout(() => b.classList.remove('inspected'), 1700);
  townToast(buildings[i][1] + ' · Lv ' + built(i));
}
function positionMap() {
  const canvas = $('.village-map'),
    frame = $('.map-frame');
  if (!canvas || !frame) return;
  const c = camera,
    z = (c.zoom = clamp(c.zoom, 1, 2.6));
  const w = frame.clientWidth,
    h = frame.clientHeight;
  const dx = 200 * (1 - 1 / z),
    dy = 288 * (1 - 1 / z);
  c.x = clamp(c.x, -dx, dx);
  c.y = clamp(c.y, -dy, dy);
  canvas.style.transform =
    'translate(' +
    w / 2 +
    'px,' +
    h / 2 +
    'px) scale(' +
    (w * z) / 400 +
    ',' +
    (h * z) / 576 +
    ') translate(' +
    (c.x - 200) +
    'px,' +
    (c.y - 288) +
    'px)';
  frame.style.setProperty('--touch-x', Math.max((44 * 400) / w, 40) + 'px');
  frame.style.setProperty('--touch-y', Math.max((44 * 576) / h, 40) + 'px');
  frame.style.setProperty('--round', clamp((w * 576) / (400 * h), 0.78, 1.46));
}
function recenterTown() {
  Object.assign(camera, { zoom: 1, x: 0, y: 0 });
  positionMap();
}
function panTown(frame) {
  const points = new Map();
  let drag = false,
    lastTap = 0,
    blockUntil = 0;
  const point = (e) => {
    const rect = frame.getBoundingClientRect();
    return {
      x: 400 * ((e.clientX - rect.left) / rect.width - 0.5),
      y: 576 * ((e.clientY - rect.top) / rect.height - 0.5),
    };
  };
  const midpoint = () => {
    const [a, b] = points.values();
    return b ? { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) } : a;
  };
  function transform(a, b, z) {
    z = clamp(z, 1, 2.6);
    camera.x += b.x / z - a.x / camera.zoom;
    camera.y += b.y / z - a.y / camera.zoom;
    camera.zoom = z;
    positionMap();
  }
  frame.onpointerdown = (e) => {
    if (!points.size) {
      drag = false;
      blockUntil = 0;
    }
    points.set(e.pointerId, point(e));
    if (points.size > 1) drag = true;
    e.target.setPointerCapture(e.pointerId);
  };
  frame.onpointermove = (e) => {
    if (!points.has(e.pointerId)) return;
    const a = midpoint(),
      b = point(e);
    if (!drag && Math.hypot(b.x - a.x, b.y - a.y) < 8) return;
    drag = true;
    points.set(e.pointerId, b);
    const next = midpoint();
    transform(a, next, a.d ? (camera.zoom * next.d) / a.d : camera.zoom);
  };
  frame.onpointercancel = frame.onpointerup = (e) => {
    points.delete(e.pointerId);
    if (drag) blockUntil = performance.now() + 200;
  };
  frame.addEventListener(
    'click',
    (e) => {
      if (e.detail && performance.now() < blockUntil) {
        e.stopPropagation();
        return;
      }
      if (e.target.closest('button')) return;
      $('.town-note').hidden = true;
      const now = performance.now();
      if (now - lastTap < 330) {
        const p = point(e);
        transform(p, { x: 0, y: 0 }, camera.zoom > 1.9 ? 1 : 2);
      }
      lastTap = now;
    },
    true,
  );
  frame.onwheel = (e) => {
    e.preventDefault();
    const p = point(e);
    transform(p, p, camera.zoom * Math.exp(-e.deltaY * 0.0015));
  };
}
function touchCitizen(j) {
  const id = Number($('#resident' + j).dataset.person);
  const lines = [
    'Welcome home!',
    'Meet me by the fountain!',
    'Race you to the wheel!',
    'Rest up before your next run.',
    'The stars are out tonight!',
    'I saw a chest near the road.',
    'Thanks for saving us!',
    'Fresh bread at the market!',
    'A hug for the hero!',
    'The library has new spells.',
    'Time for target practice.',
    'Can you catch me?',
    'The forge is warming up.',
    'I can see my planet!',
    'I lit the lamps!',
    'Check your Bank savings.',
    'The flowers are blooming.',
    'Night is my favorite time.',
    'Match a passive to evolve a weapon.',
    'The kingdom needs you!',
  ];
  const b = $('#resident' + j);
  b.classList.add('waving');
  setTimeout(() => b.classList.remove('waving'), 1200);
  const job = townJobs.findIndex((q) => q[0] === id);
  townToast(
    heroes[id][1] + ' · ' + lines[id] + (job >= 0 && !daily()['favor' + job] ? ' See Requests.' : ''),
  );
}
function bindTown() {
  const zone = $('.map-frame');
  panTown(zone);
  const watcher = new ResizeObserver(positionMap);
  watcher.observe(zone);
  positionMap();
  const people = [...document.querySelectorAll('.resident')];
  const recruits = heroes.map((_, i) => i).filter((i) => unlocked(i));
  const jobs = [0, 3, 9, 5, 1, 8, 2, 7, 10, 6, 4, 1, 4, 7, 4, 3, 7, 2, 1, 0];
  const fixed = !townMotion();
  const update = (node, j, turn) => {
    const id = recruits[(j + turn * people.length) % recruits.length];
    node.dataset.person = id;
    node.innerHTML = '<span>' + portraitIcon(heroes[id][0]) + '</span>';
    node.setAttribute('aria-label', heroes[id][1]);
    let route = fixed ? j % routes.length : jobs[id];
    if (!fixed) {
      const used = new Set(
        people.filter((other) => other !== node).map((other) => Number(other.dataset.route)),
      );
      for (let k = 0; k < routes.length && used.has(route); k++) route = (route + 1) % routes.length;
      node.dataset.route = route;
    }
    node.style.offsetPath = 'path("' + routes[route] + '")';
    node.style.animationDuration = 13 + (j % 4) * 3 + 's';
    node.style.animationDelay = -(((j * 7) % 13) + 2) + 's';
    if (fixed) node.style.offsetDistance = [22, 19, 56, 52, 43, 35, 55, 39, 26, 42, 23, 83][j] + '%';
  };
  people.forEach((node, j) => update(node, j, 0));
  let turn = 0;
  const timer =
    !fixed && recruits.length > people.length
      ? setInterval(() => {
          if (!document.hidden && !$('dialog[open]')) {
            const j = turn++ % people.length;
            update(people[j], j, Math.ceil(turn / people.length));
          }
        }, 8000)
      : null;
  stopTown = () => {
    watcher.disconnect();
    clearInterval(timer);
    stopTown = null;
  };
}
function settlement() {
  const n = restored(),
    tier = townTier(),
    d = daily();
  const tip = suggestSite();
  const sites = lots
    .map(([x, y], i) => {
      const lvl = built(i),
        name = buildings[i][1];
      const art =
        facade(i, lvl, true) +
        '<span class="sr">' +
        name +
        ' level ' +
        lvl +
        '</span>' +
        (upgradeable(i) && !(i === 2 && S.pending)
          ? '<span aria-hidden="true" class="can-build ' + (tip === i ? 'suggested' : '') + '">+</span>'
          : '');
      const coin =
        i === 2 && S.pending
          ? btn(
              glyph('coin') + '<span class="sr">Collect bank coins</span>',
              collectBank,
              false,
              'floating-coin',
              'map-claim',
            )
          : '';
      return (
        '<div class="lot" style="--delay:-' +
        i * 0.87 +
        's;left:' +
        x +
        'px;top:' +
        y +
        'px">' +
        btn(art, () => selectSite(i), false, 'structure' + (!lvl ? ' damaged' : ''), 'site' + i) +
        coin +
        '</div>'
      );
    })
    .join('');
  const residents = repeatArt(
    Math.min(heroes.filter((_, i) => unlocked(i)).length, 6 + built(1) + Math.min(3, tier)),
    (j) => btn('', () => touchCitizen(j), false, 'resident', 'resident' + j),
  );
  const treasure = d.treasure
    ? ''
    : btn(
        '<svg viewBox="0 0 32 30" aria-hidden="true"><path d="M2 13Q2 4 12 4h9q9 0 9 9v13H2Z" fill="#85556c" stroke="#231435" stroke-width="3"/><path d="M3 15h26M9 6v18m14-18v18" stroke="#ffd586" stroke-width="3"/><rect x="13" y="12" width="6" height="7" fill="#fff2b7"/></svg><span class="sr">Open daily chest</span>',
        () => {
          if (d !== daily() || d.treasure) return;
          const chest = $('#daily-chest');
          coinFlight(chest, true);
          d.treasure = true;
          S.coins += 30;
          save();
          SFX.buy();
          render();
          townToast('Hidden chest · +30 coins');
        },
        false,
        'treasure hide' + (day() % 4),
        'daily-chest',
      );
  const particles = repeatArt(
    14,
    (j) =>
      '<i class="mote" style="left:' +
      ((j * 37 + 5) % 100) +
      '%;top:' +
      ((j * 57 + 19) % 100) +
      '%;animation-delay:-' +
      j * 1.7 +
      's"></i>',
  );
  const header = btn(
    '<div><b>' +
      villageNames[tier] +
      '</b><span>Lv ' +
      (tier + 1) +
      ' · ' +
      n +
      '/44</span></div><span class="restore-bar"><i class="restored-fill" style="width:' +
      (n / 44) * 100 +
      '%"></i></span>',
    showRestoration,
    false,
    'town-level',
  );
  const controls =
    btn('−<span class="sr">Zoom out</span>', () => {
      camera.zoom -= 0.35;
      positionMap();
    }) +
    btn('⌖<span class="sr">Recenter</span>', recenterTown) +
    btn('+<span class="sr">Zoom in</span>', () => {
      camera.zoom += 0.35;
      positionMap();
    });
  return (
    header +
    '<div class="map-frame"><div class="village-map season' +
    season() +
    '">' +
    landscape() +
    sites +
    residents +
    S.pets
      .map(
        (id, j) =>
          '<span class="town-pal" style="left:' +
          (93 + j * 28) +
          'px">' +
          portraitIcon(pets[id][0]) +
          '</span>',
      )
      .join('') +
    treasure +
    particles +
    '</div><div class="town-note" role="status" hidden></div></div>' +
    '<div class="town-meta"><span>' +
    fmt(S.friends) +
    ' saved · ' +
    fmt(hourly()) +
    ' coins/hr</span>' +
    controls +
    '</div>' +
    '<div class="town-tools">' +
    btn('Buildings', directory, false, '', 'directory') +
    btn('Requests', requests, false, readyJob() ? 'dot' : '') +
    btn(
      S.pending ? 'Collect ' + fmt(S.pending) : 'Bank',
      S.pending ? collectBank : bankPanel,
      false,
      S.pending ? 'cash' : '',
      'treasury',
    ) +
    '</div>'
  );
}
