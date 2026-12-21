function createSave(data = {}) {
  const state = {
    coins: 0,
    best: 0,
    runs: 0,
    kills: 0,
    last: Date.now(),
    mute: false,
    friends: 0,
    seen: 0,
    pending: 0,
    newRoster: {},
    starGifts: {},
    vault: 0,
    night: {},
    hero: 0,
    pets: [],
    skin: {},
    xp: {},
    town: {},
    stars: {},
    records: {},
    book: {},
    awards: {},
    bosses: 0,
    combo: 0,
    earned: 0,
    perfect: 0,
    rescued: [],
    ...data,
  };
  state.hideDebug ??= true;
  state.hud = {
    layout: 0,
    size: 1,
    opacity: 85,
    damage: 0,
    equipment: 0,
    shake: 0,
    reduced: 0,
    ...state.hud,
  };
  state.friends = +state.friends || 0;
  state.up = { pow: 0, vit: 0, spd: 0, rate: 0, mag: 0, greed: 0, ...state.up };
  state.legacySkillRanks ??= { ...state.up };
  state.rescued ??= [];
  state.musicOff ??= state.mute;
  return state;
}
S = createSave(S);
const menu = $('#menu'),
  pauseBtn = $('#pause'),
  fmt = (n) => Math.floor(n).toLocaleString('en-US'),
  tf = (t) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
let game = modes[S.game] ? S.game : 0,
  stage = 0,
  page = 'Home',
  actions = [],
  mapWorld = 0;
const built = (i) => S.town[i] || 0,
  master = (i) => Math.min(25, 1 + Math.floor((S.xp[i] || 0) / 100));
const clear = (ledger = S.stars) => {
  let n = 0;
  while (ledger[n]) n++;
  return n;
};
const stars = () => Object.values(S.stars).reduce((a, b) => a + b, 0);
const unlocked = (i) => i <= S.friends || S.rescued.includes(i);
const hats = ['🎩', '🎀', '🎓', '🧢'];
const costumeIcon = (i, j) => [heroes[i][0], hats[i % 4], '👑', '🌟', '🏆'][j];
const face = (i) => costumeIcon(i, S.skin[i] || 0);
const count = (k) => Object.keys(S.book).filter((x) => x.startsWith(k)).length;
const discover = (k, i) => (S.book[k + i] = 1);
const medals = [
  ['First Blood', 'kills', 1],
  ['Freedom Fighter', 'friends', 10],
  ['Untouchable', 'untouched', 60],
  ['Emoji Army', 'friends', 50],
  ['Millionaire', 'earned', 1000000],
  ['Evolution Expert', 'evolutions', 10],
  ['Combo King', 'combo', 100],
  ['Boss Slayer', 'bosses', 100],
  ['Kingdom Restored', 'stages', 60],
  ['True Survivor', 'best', 1800],
];
for (const [name, key, step] of [
  ['Hunter', 'kills', 100],
  ['Liberator', 'friends', 2],
  ['Collector', 'earned', 500],
  ['Streak', 'combo', 10],
  ['Survivor', 'best', 60],
  ['Conqueror', 'bosses', 3],
  ['Explorer', 'stages', 6],
  ['Stargazer', 'stars', 15],
  ['Veteran', 'runs', 5],
])
  for (let i = 1; i <= 10; i++) medals.push([name + ' ' + i, key, i * step]);
function metrics() {
  return { ...S, stars: stars(), stages: clear(), evolutions: count('e') };
}
function daily() {
  if (S.daily?.day !== day())
    S.daily = {
      day: day(),
      done: {},
      kills: 0,
      friends: 0,
      time: 0,
      perfect: 0,
      coins: 0,
      evo: 0,
      combo: 0,
    };
  return S.daily;
}
const quests = [
  ['Defeat enemies', 'kills', 300],
  ['Rescue citizens', 'friends', 2],
  ['Survive in one run', 'time', 180],
  ['Flawless boss', 'perfect', 1],
  ['Earn coins', 'coins', 500],
  ['Evolve a weapon', 'evo', 1],
  ['Reach a combo', 'combo', 50],
];
const todayQuests = () => [0, 1, 2].map((j) => quests[(day() + j * 2) % 7]);
function missions() {
  const d = daily();
  return todayQuests()
    .map(([n, k, v]) =>
      tile(
        '📜',
        n,
        fmt(d[k]) + ' / ' + v,
        btn(
          d.done[k] ? 'Claimed' : '+100 💰',
          () => {
            if (d !== daily()) return render();
            d.done[k] = 1;
            S.coins += 100;
            if (mode === 'over') {
              save();
              home();
            } else refresh();
          },
          d.done[k] || d[k] < v,
        ),
      ),
    )
    .join('');
}
function btn(label, fn, disabled = false, cls = '', id = '') {
  return (
    '<button class="' +
    cls +
    '" id="' +
    (id || 'action' + actions.length) +
    '" data-id="' +
    (actions.push(fn) - 1) +
    '" ' +
    (disabled ? 'disabled' : '') +
    '>' +
    label +
    '</button>'
  );
}
menu.onclick = (e) => {
  const el = e.target.closest('button');
  if (el && !el.disabled) {
    au();
    SFX.click();
    actions[el.dataset.id]?.();
  }
};
const box = (s) => '<div class="box">' + s + '</div>',
  row = (s) => '<div class="row">' + s + '</div>',
  tile = (ic, n, d, a = '') =>
    '<div class="tile"><b>' +
    ic +
    '</b><div><b>' +
    n +
    '</b><small>' +
    d +
    '</small></div>' +
    a +
    '</div>';
function display(html, modal = false) {
  stopTown?.();
  document.body.classList.toggle('no-effects', !!S.effectsOff);
  menu.hidden = false;
  menu.className = modal ? 'modal' : '';
  menu.innerHTML = html;
  menu.scrollTop = 0;
  pauseBtn.hidden = true;
}
function go(p) {
  if (p === 'Heroes' || p === 'Pals') openRoster(p === 'Pals');
  if (p === 'Town' && page !== 'Town') recenterTown();
  if (p === 'Skills') openTraining();
  page = p;
  render();
}
function refresh() {
  let y = document.querySelector('.sheet')?.scrollTop || 0;
  save();
  render();
  if (document.querySelector('.sheet')) document.querySelector('.sheet').scrollTop = y;
}
function buy(price, fn) {
  if (S.coins >= price) {
    S.coins -= price;
    fn();
    SFX.buy();
    refresh();
  }
}
function home() {
  mode = 'home';
  g.clearRect(0, 0, cv.width, cv.height);
  P = run = null;
  E = [];
  jid = null;
  stage = Math.min(59, clear(game === 10 ? S.night : S.stars));
  mapWorld = (stage / 5) | 0;
  go('Home');
}
const challenge = (i) =>
  [
    'Collect 40 gems',
    'Free the captive in 90s',
    'Defeat 5 elites',
    'Keep castle above 60%',
    'Avoid damage during boss fight',
  ][i % 5];
function details(i) {
  return (
    'World ' + (1 + Math.floor(i / 5)) + ' · Stage ' + (1 + (i % 5)) + ' · ' + worlds[(i / 5) | 0][1]
  );
}
const modeDesc = () =>
  [
    'Clear 60 stages',
    'Survive as long as you can',
    'Defeat five guardians',
    'Daily • fixed hero and world • 180s · ' + (daily().challenge ? 'Bonus claimed' : '+200 coins'),
    'Survive 90 seconds',
    'Defend the castle for 180s',
    'Collect 100 coins in 120s',
    'New modifier every 20s • 180s',
    'One hit ends the run • 180s',
    'A harder floor every minute',
    'Campaign with stronger enemies',
    'Vault ' + (1 + (S.vault % 3)) + ' · Defeat ' + guardians[12 + (S.vault % 3)][1],
    seasons[season()] + ' • 150s',
  ][game];
function locked(i) {
  return i > clear(game === 10 ? S.night : S.stars) || Math.floor(i / 5) > built(0);
}
function gifts() {
  let n = 15;
  while (S.starGifts[n] && n <= 180) n += 15;
  if (n > 180) return box('🎁 All star chests opened');
  return tile(
    '🎁',
    'Star chest · ' + n + ' ⭐',
    'Open for ' + (100 + n) + ' coins',
    btn(
      stars() >= n ? 'Open' : stars() + ' / ' + n,
      () => {
        S.starGifts[n] = 1;
        S.coins += 100 + n;
        SFX.buy();
        refresh();
      },
      stars() < n,
    ),
  );
}
function map() {
  const w = worlds[mapWorld];
  return (
    row(
      btn(
        '◀',
        () => {
          mapWorld--;
          render();
        },
        !mapWorld,
      ) +
        btn(w[0] + ' ' + w[1], () => go('Modes')) +
        btn(
          '▶',
          () => {
            mapWorld++;
            render();
          },
          mapWorld === 11,
        ),
    ) +
    box(
      w[2] +
        '<small>' +
        w[3] +
        ' ' +
        w[4] +
        ' · ' +
        (mapWorld > built(0)
          ? 'Requires Castle level ' + mapWorld
          : 'Earn a star for victory, another above half health and one for the challenge.') +
        '</small>',
    ) +
    objectives
      .map((n, j) => {
        let i = mapWorld * 5 + j;
        return tile(
          j === 4 ? w[3] : j + 1,
          n,
          (requirement(i) || challenge(i)) +
            '<br>' +
            '⭐'.repeat((game === 10 ? S.night : S.stars)[i] || 0) +
            '☆'.repeat(3 - ((game === 10 ? S.night : S.stars)[i] || 0)),
          btn(
            locked(i) ? '🔒' : 'Select',
            () => {
              stage = i;
              if (game !== 10) game = 0;
              S.game = game;
              save();
              go('Home');
            },
            locked(i),
          ),
        );
      })
      .join('') +
    gifts() +
    box(
      '⭐ 15 · Secret Vault　⭐ 30 · Crown costumes<br>⭐ 45 · Unlock Super　⭐ 90 · Stardust costumes',
    )
  );
}
const cap = (i) => ([4, 15].includes(i) ? 2 : 5);
function price(i, l, legacy = false) {
  return Math.floor(
    ({ 0: 15, 1: 25, 2: 30, 3: 40, 4: 150, 10: 15, 20: 20, 21: 20, 22: 30 }[i] || 25) * (legacy ? 1.45 ** l : 2 * 1.65 ** l),
  );
}
function journal() {
  const m = metrics(),
    total = weapons.length * 2 + enemies.length + guardians.length + objects.length + powers.length;
  return (
    box(
      Math.floor((Object.keys(S.book).length / total) * 100) +
        '% discovered · ' +
        Object.keys(S.awards).length +
        '/100 awards' +
        row(btn('Book', () => go('Book')) + btn('Daily', () => go('Daily'))),
    ) +
    medals
      .map(([n, k, v], i) =>
        tile(
          S.awards[i] ? '🏆' : '🔹',
          n,
          k + ' · ' + fmt(m[k] || 0) + ' / ' + fmt(v),
          btn(
            S.awards[i] ? '✓' : '💰 ' + (50 + 10 * built(10)),
            () => {
              S.coins += 50 + 10 * built(10);
              S.awards[i] = 1;
              refresh();
            },
            S.awards[i] || !(m[k] >= v),
          ),
        ),
      )
      .join('')
  );
}
const buildingPrice = (i) => (i ? Math.round(140 * 1.8 ** built(i)) : 130 + built(0) * 45);
const pages = {
  Settings: settings,
  Home: lobby,
  Map: map,
  Heroes: () => roster(false),
  Pals: () => roster(true),
  Skills: training,
  Journal: () =>
    box(fmt(S.friends) + ' saved · Best ' + tf(S.best) + ' · ' + fmt(S.kills) + ' KOs') + journal(),
  Daily: () =>
    box('Daily missions • resets at midnight UTC') +
    missions() +
    box('Citizen requests') +
    requestList(),
  Modes: () =>
    modes
      .map((n, i) => {
        let lock = (i === 10 && clear() < 60) || (i === 11 && stars() < 15);
        return tile(
          ['🗺️', '♾️', '👑', '📅', '⏱️', '🛡️', '💰', '🎲', '❤️', '🗼', '🌙', '🔐', '🎉'][i],
          n,
          lock ? (i === 10 ? 'Complete campaign' : 'Earn 15 stars') : 'Best ' + tf(S.records[i] || 0),
          btn(
            lock ? '🔒' : 'Select',
            () => {
              game = i;
              S.game = i;
              save();
              if (i === 0 || i === 10) {
                stage = Math.min(59, clear(i === 10 ? S.night : S.stars));
                mapWorld = Math.floor(stage / 5);
              }
              go('Home');
            },
            lock,
          ),
        );
      })
      .join(''),
  Town: settlement,
  Book: () =>
    box(
      'Heroes ' +
        heroes.filter((_, i) => unlocked(i)).length +
        '/20 · Pals ' +
        Math.min(20, S.friends) +
        '/20 · Stars ' +
        stars() +
        '/180',
    ) +
    row(btn('Heroes', () => go('Heroes')) + btn('Pals', () => go('Pals'))) +
    box('Combine a level ' + (built(11) ? 4 : 5) + ' weapon with its matching passive during a run.') +
    weapons
      .map(([ic, n, , , p, e, t, d], i) =>
        tile(
          ic,
          n + (S.book['w' + i] ? ' ✓' : ''),
          d + '<br>+ ' + skills[p][1] + ' → ' + e + ' ' + t + (S.book['e' + i] ? ' ✓' : ''),
        ),
      )
      .join('') +
    [
      [enemies, 'm', 'Enemies'],
      [guardians, 'b', 'Guardians'],
      [objects, 'o', 'Objects'],
      [powers, 'p', 'Power-ups'],
    ]
      .map(
        ([list, k, n]) =>
          '<h3>' +
          n +
          '</h3>' +
          list
            .map(([ic, title, d], i) =>
              S.book[k + i]
                ? tile(ic, title, d || 'Discovered')
                : tile('❔', 'Unknown', 'Explore to reveal'),
            )
            .join(''),
      )
      .join(''),
};
function welcome() {
  actions = [];
  if (!S.seen) {
    display(
      '<h1>EMOJI BLITZ</h1>' +
        town() +
        box(
          '😈 The guardians captured your friends and ruined the kingdom. Rescue them to rebuild your town.<br><br>Drag or use WASD to move. Your hero fires automatically. Collect blue gems to level up.',
        ) +
        btn(
          'Let’s go!',
          () => {
            S.seen = 1;
            save();
            home();
          },
          false,
          'btn',
        ),
      true,
    );
    return;
  }
  if (S.pending >= 5)
    display(
      '<h2>Welcome back!</h2>' +
        box('The Bank holds ' + fmt(S.pending) + ' coins') +
        btn('Collect', collectBank, false, 'btn') +
        btn('Visit Bank', () => {
          home();
          go('Town');
          bankPanel();
        }),
      true,
    );
  else home();
}
accrueAway(S.last);
