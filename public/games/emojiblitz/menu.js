// Single-colour icons keep the navigation quieter than the characters.
const paths = {
  Heroes: 'M20 21v-2a6 6 0 0 0-6-6h-4a6 6 0 0 0-6 6v2z M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  Skills: 'M14 2 4 14h7l-1 8 10-13h-7z',
  Home: 'M2 11 12 3l10 8M5 9v12h5v-7h4v7h5V9',
  Town: 'M3 21V6h3v3h3V3h6v6h3V6h3v15h-7v-4a2 2 0 0 0-4 0v4zM12 7v2',
  Journal: 'M5 21a2 2 0 0 1 0-4h15V3H5a2 2 0 0 0-2 2v14m2 2h15m-1-4v4M8 8h7m-7 4h5',
  gear: 'M10 2h4l.6 2.5 2 .9 2.3-1.2 2.8 3-1.3 2.1.6 1.6 2 .6v3l-2.5.6-.8 1.7 1.1 2-2.7 2.6-2.1-1.3-1.8.6-.5 2.1h-3.4l-.6-2.4-1.8-.8-2.2 1.2L3 18l1.2-2-.8-2L1 13.5v-3l2.4-.7.8-1.9L3 5.8l2.8-2.4 2.1 1.3L9.5 4z M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  star: 'M12 2 15 8.5 22 9.5 17 14.5 18 22 12 18.5 6 22 7 14.5 2 9.5 9 8.5Z',
  coin: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 7l3 5-3 5-3-5z',
  gift: 'M2 8h20v5H2zM4 13v8h16v-8M12 8v13m0-13C0 8 6-5 12 8c12 0 6-13 0 0',
  arrow: 'M9 5l7 7-7 7',
  play: 'M6 3v18l15-9z',
  switch: 'M3 7h18l-4-4m4 14H3l4 4',
};
function glyph(name, fill = false) {
  return (
    '<svg aria-hidden="true" class="glyph" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="' +
    (fill ? 'currentColor' : 'none') +
    '"><path d="' +
    paths[name] +
    '"/></svg>'
  );
}
function scenery() {
  const stars = Array.from(
    { length: 34 },
    (_, i) =>
      `<circle cx="${(i * 79) % 360}" cy="${6 + ((i * i * 7) % 100)}" r="${i % 3 === 0 ? 1.2 : 0.7}" style="animation-delay:-${i * 0.47}s"/>`,
  ).join('');
  return `<svg class="hills" viewBox="0 0 360 212" preserveAspectRatio="none" aria-hidden="true">
 <g fill="#ebdeff" class="stars">${stars}</g>
 <g class="mist" fill="#bda9fc" opacity=".17"><path d="M18 65q12-10 23-8 14-17 29 0 13-3 22 8zM222 84q8-8 17-6 16-19 30-1 17-3 26 7z"/></g>
 <path fill="#695198" d="M0 112 33 82 85 124 148 73 217 124 258 87 279 101 320 69 360 104V212H0Z"/>
 <path fill="#4b397b" d="M0 102 68 137 125 100 204 148 253 113 276 124 340 88 360 94V212H0Z"/>
 <path fill="#37265f" d="M0 126Q36 112 80 128T180 149L250 136 313 113 360 128V212H0Z"/>
 <path fill="#37265f" d="M0 125Q56 107 119 147V168H0Z"/>
 <g fill="#251947">${[2, 13, 28, 88, 260, 287, 302, 315, 334, 350, 359].map((x, i) => `<path transform="translate(${x} ${x < 100 ? 150 : 170 - (x - 260) * 0.26}) scale(${0.88 + (i % 3) * 0.26})" d="M-11 0l7-12h-4l6-10h-3l5-11 6 11H3l6 10H5L12 0Z"/>`).join('')}</g>
 <path fill="#251947" d="M0 127Q52 112 104 139T220 160Q295 172 360 138V212H0Z"/>
 <path fill="#1d133d" d="M0 186 Q180 133 360 186V212H0Z"/>
 </svg><div class="moon"></div>
 <svg class="keep" preserveAspectRatio="xMidYMax meet" viewBox="0 0 110 98" aria-hidden="true">${castleArt(built(0))}</svg>`;
}
function portrait(i, skin = S.skin[i] || 0, dizzy = false) {
  const smile = `<svg viewBox="0 0 100 100" aria-hidden="true">
 <defs><radialGradient id="sun" cx=".34" cy=".2" r=".86"><stop stop-color="#ffec83"/><stop offset="1" stop-color="#ffa51e"/></radialGradient></defs>
 <circle cx="50" cy="50" r="47" fill="url(#sun)" stroke="#1b113b" stroke-width="5"/>
 <ellipse transform="rotate(-28 32 19)" cx="32" cy="19" rx="10" ry="5" fill="#fff8"/>
 <g class="eyes"><g fill="white"><circle cx="33" cy="45" r="12"/><circle cx="67" cy="45" r="12"/></g>
 <g fill="#1b1036" class="look"><circle cx="33" cy="46" r="6.7"/><circle cx="67" cy="46" r="6.7"/></g></g>
 <path d="${dizzy ? 'M38 70Q50 57 62 70' : 'M38 63Q50 77 62 63'}" fill="none" stroke="#1b113b" stroke-width="5" stroke-linecap="round"/>
 <g fill="#ff8763" opacity=".65"><circle cx="21" cy="61" r="6"/><circle cx="79" cy="61" r="6"/></g></svg>`;
  return (
    '<span class="mascot' +
    (skin === 4 ? ' laureate' : '') +
    '">' +
    (i ? portraitIcon(heroes[i][0]) : smile) +
    (skin ? '<sup>' + costumeIcon(i, skin) + '</sup>' : '') +
    '</span>'
  );
}
function town(interactive = false) {
  const i = interactive && game === 3 ? day() % 20 : S.hero;
  const companions = S.pets
    .slice(0, 2)
    .map((id, j) => '<span class="pal pal' + j + '">' + portraitIcon(pets[id][0]) + '</span>')
    .join('');
  const hero =
    portrait(i) +
    companions +
    '<span class="nameplate">' +
    (interactive && game === 7 ? 'Random hero' : heroes[i][1] + ' <span>Lv. ' + master(i) + '</span>') +
    '</span>';
  const dailyLabel = readyDaily() ? 'Claim' : 'Daily';
  return (
    '<div class="vista">' +
    scenery() +
    (interactive
      ? btn(hero, () => go('Heroes'), false, 'hero') +
        btn(glyph('gift') + dailyLabel, claimDaily, false, 'gift' + (readyDaily() ? ' dot' : ''))
      : '<div class="hero">' + hero + '</div>') +
    '</div>'
  );
}
function claimDaily() {
  const d = daily();
  for (const [, k, v] of todayQuests())
    if (!d.done[k] && d[k] >= v) {
      d.done[k] = 1;
      S.coins += 100;
      SFX.buy();
    }
  save();
  go('Daily');
}
function readyDaily() {
  const d = daily();
  return readyJob() || todayQuests().some(([, k, v]) => !d.done[k] && d[k] >= v);
}
function settings() {
  return (
    [
      ['Sound effects', 'mute'],
      ['Music', 'musicOff'],
      ['Vibration', 'vibrationOff'],
      ['Visual effects', 'effectsOff'],
    ]
      .map(([label, k]) =>
        tile(
          '',
          label,
          k === 'effectsOff' ? 'Menu motion, camera shake, hit flashes and sparks' : '',
          btn(
            S[k] ? 'Off' : 'On',
            () => {
              S[k] = !S[k];
              refresh();
            },
            false,
            S[k] ? '' : 'active',
          ),
        ),
      )
      .join('') +
    tile(
      '',
      'Gameplay HUD',
      'Size, shading, equipment and effects',
      btn('Adjust', hudSettings, false, '', 'hud-settings'),
    ) +
    saveTools()
  );
}
function render() {
  actions = [];
  const m = metrics();
  const alerts = {
    Heroes: Object.keys(S.newRoster).length > 0,
    Skills: skills.some((v, i) => {
      const l = S.up[v[2]] || 0;
      return l < cap(i) && S.coins >= price(i, l);
    }),
    Town:
      S.pending > 0 ||
      readyJob() ||
      buildings.some((_, i) => built(i) < (i ? 3 : 11) && S.coins >= buildingPrice(i)),
    Journal: medals.some(([, k, v], i) => !S.awards[i] && m[k] >= v) || readyDaily(),
  };
  const head =
    '<div class="top"><span>' +
    glyph('coin') +
    fmt(S.coins) +
    '</span>' +
    btn(
      glyph('star', true) + stars() + ' / 180<span class="sr"> Map</span>',
      () => {
        mapWorld = (stage / 5) | 0;
        go('Map');
      },
      false,
      'score' +
        (Array.from({ length: 12 }, (_, i) => 15 * (i + 1)).some((n) => stars() >= n && !S.starGifts[n])
          ? ' dot'
          : ''),
    ) +
    btn(glyph('gear') + '<span class="sr">Settings</span>', () =>
      go(page === 'Settings' ? 'Home' : 'Settings'),
    ) +
    '</div>';
  const selected =
    { Pals: 'Heroes', Book: 'Journal', Daily: 'Journal', Map: 'Home', Modes: 'Home' }[page] || page;
  const tabs =
    '<nav>' +
    ['Heroes', 'Skills', 'Home', 'Town', 'Journal']
      .map((p) =>
        btn(
          glyph(p) + p,
          () => go(p),
          false,
          (selected === p ? 'current' : '') + (alerts[p] ? ' dot' : ''),
        ),
      )
      .join('') +
    '</nav>';
  const lobby = page === 'Home',
    collection = page === 'Heroes' || page === 'Pals';
  display(
    head +
      '<section class="' +
      (lobby
        ? 'lobby'
        : collection
          ? 'collection'
          : page === 'Town'
            ? 'settlement'
            : page === 'Skills'
              ? 'training'
              : 'sheet') +
      '">' +
      (lobby || collection || page === 'Town' || page === 'Skills' ? '' : '<h2>' + page + '</h2>') +
      pages[page]() +
      '</section>' +
      tabs,
  );
  menu.className = 'shell';
  if (page === 'Town') bindTown();
  if (collection) bindCollection();
  if (page === 'Skills') bindTraining();
}
function requirement(i) {
  const level = Math.floor(i / 5);
  const reasons = [];
  if (i > clear(game === 10 ? S.night : S.stars))
    reasons.push('Clear World ' + (Math.floor((i - 1) / 5) + 1) + ', Stage ' + (((i - 1) % 5) + 1));
  if (level > built(0)) reasons.push('Castle level ' + level + ' required');
  return reasons.join(' · ');
}
function lobby() {
  const campaign = game === 0 || game === 10,
    w = Math.floor(stage / 5),
    earned = (game === 10 ? S.night : S.stars)[stage] || 0;
  const rating = [0, 1, 2].map((i) => glyph('star', i < earned)).join('');
  const card = campaign
    ? `<span class="eyebrow">${modes[game]}</span><b>${worlds[w][1]}</b><span>World ${1 + w} &nbsp;·&nbsp; Stage ${(stage % 5) + 1}</span><span class="rating" aria-label="${earned} of 3 stars">${rating}</span><span>${requirement(stage) || objectives[stage % 5]}</span>`
    : `<span class="eyebrow">Game mode</span><b>${modes[game]}</b><span>${modeDesc()}</span>`;
  const blocked = campaign && locked(stage);
  return (
    '<h1>EMOJI BLITZ</h1>' +
    town(true) +
    btn(
      card + glyph('arrow'),
      () => {
        mapWorld = w;
        go(campaign ? 'Map' : 'Modes');
      },
      false,
      'stage-card',
    ) +
    btn(
      blocked ? 'Upgrade Castle' : glyph('play', true) + 'PLAY',
      blocked
        ? () => {
            go('Town');
            selectSite(0, true);
          }
        : start,
      false,
      'btn',
      'playb',
    ) +
    btn(glyph('switch') + 'Change Mode', () => go('Modes'), false, 'change-mode')
  );
}
