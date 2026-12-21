// Preview state is independent of the equipped loadout in S.
let preview = 0,
  collectionScroll = 0;
const slots = () => (clear() >= 10 ? 2 : 1);
const owned = (pal, i) => (pal ? i < S.friends : unlocked(i));
const wearing = (pal, i) => (pal ? S.pets.includes(i) : S.hero === i);
const flag = (pal, i) => (pal ? 'p' : 'h') + i;
function openRoster(pal) {
  collectionScroll = 0;
  preview = pal ? (S.pets[0] ?? 0) : S.hero;
  markViewed(pal);
}
function markViewed(pal) {
  const key = flag(pal, preview);
  if (S.newRoster[key]) {
    delete S.newRoster[key];
    save();
  }
}
function inspect(i) {
  const pal = page === 'Pals',
    n = (pal ? pets : heroes).length;
  preview = (i + n) % n;
  markViewed(pal);
  render();
}
function bindCollection() {
  const stage = $('.showcase'),
    grid = $('.roster-grid'),
    current = grid.querySelector('.selected');
  // Scroll only the collection, leaving the preview and navigation in place.
  grid.scrollTop = collectionScroll;
  grid.onscroll = () => {
    if (grid.isConnected) collectionScroll = grid.scrollTop;
  };
  const first = grid.getBoundingClientRect().top,
    rect = current.getBoundingClientRect();
  if (rect.top < first || rect.bottom > first + grid.clientHeight)
    grid.scrollTop += rect.top - first - 4;
  let gesture = null;
  stage.onpointerdown = (e) => {
    if (!e.isPrimary || e.target.closest('button')) return;
    gesture = [e.clientX, e.clientY];
    stage.setPointerCapture(e.pointerId);
  };
  stage.onpointercancel = () => (gesture = null);
  stage.onpointerup = (e) => {
    if (!gesture || !e.isPrimary) return;
    const dx = e.clientX - gesture[0],
      dy = e.clientY - gesture[1];
    gesture = null;
    if (Math.abs(dx) > 36 && Math.abs(dx) > 1.4 * Math.abs(dy)) inspect(preview - Math.sign(dx));
  };
}
const milestones = [
  [5, '+10% weapon damage'],
  [10, 'Signature costume'],
  [15, 'Starting weapon at level 2 with faster fire'],
  [20, 'Royal blast every 15s · 150 area damage'],
  [25, 'Golden costume'],
];
const palAbilities = [
  'Pull all loose gems toward you',
  'Freeze regular enemies for one second and slow guardians',
  'Drop a delayed explosive',
  'Restore 5 base HP',
  'Launch a seeking star',
  'Throw a returning boomerang',
  'Send out a damaging heart wave',
  'Leave a poisonous cloud',
  'Grant a shield charge',
  'Arc lightning between enemies',
  'Fire a piercing bolt',
  'Throw a spread of blades',
  'Cut through a line of enemies',
  'Pull enemies into a gravity well',
  'Launch an exploding fireball',
  'Pull all loose coins toward you',
  'Release homing bees',
  'Bite enemies and restore health',
  'Rain meteors on a cluster',
  'Send a spectral lance through enemies',
];
function levelLine(i) {
  const m = master(i),
    xp = (S.xp[i] || 0) % 100;
  return m === 25 ? 'MAX' : 'Lv. ' + m + ' · ' + xp + '/100 XP';
}
function unlockText(pal, i) {
  const need = i + Number(pal);
  return (
    'Rescues ' + S.friends + ' / ' + need + (!pal && i === 19 ? ' or stars ' + stars() + ' / 45' : '')
  );
}
function campaign() {
  S.game = game = 0;
  save();
  home();
}
function dialogPanel(title, contents) {
  const d = document.createElement('dialog');
  d.className = 'roster-dialog';
  d.setAttribute('aria-label', title);
  const panelActions = actions,
    initial = actions.length;
  const close = () => d.close();
  const paint = () => {
    actions.length = initial;
    d.innerHTML =
      '<header><b>' +
      title +
      '</b>' +
      btn('×<span class="sr">Close</span>', close) +
      '</header>' +
      contents(close, paint);
  };
  paint();
  if (page === 'Town' || mode === 'over') {
    d.classList.add('town-panel');
    let down;
    d.onpointerdown = (e) => {
      if (!e.target.closest('header') || e.target.closest('button')) return;
      down = e.clientY;
      d.setPointerCapture(e.pointerId);
    };
    d.onpointercancel = () => {
      down = undefined;
    };
    d.onpointerup = (e) => {
      if (e.clientY - down > 56) close();
      down = undefined;
    };
  }
  d.onclose = () => {
    if (actions === panelActions && !menu.querySelector('dialog[open]')) panelActions.length = initial;
    d.remove();
  };
  d.onclick = (e) => {
    if (e.target === d && e.clientY < d.getBoundingClientRect().top) close();
  };
  menu.append(d);
  d.showModal();
}
function heroDetails(i) {
  const [, name, id, ability] = heroes[i],
    w = weapons[id],
    m = master(i),
    p = skills[w[4]];
  dialogPanel(
    name + ' · Mastery',
    () => `
 <div class="fact"><small>Starting weapon</small><b>${w[0]} ${w[1]}</b><small>${w[7]}</small></div>
 <div class="fact"><small>Special ability</small><b>${ability}</b></div>
 <div class="fact"><small>Weapon evolution</small><b>${w[5]} ${w[6]}</b><small>Reach weapon level ${built(11) ? 4 : 5} and pick ${p[1]} during a run.</small></div>
 <h3>${unlocked(i) ? levelLine(i) : unlockText(false, i)}</h3>
 <small>Earn 100 XP per level by playing as ${name}. Survive, defeat enemies and finish stages.</small>
 ${milestones.map(([level, reward]) => '<p class="milestone ' + (m >= level && unlocked(i) ? 'earned' : '') + '"><b>' + (m >= level && unlocked(i) ? '✓ ' : '') + 'Lv. ' + level + '</b>' + reward + '</p>').join('')}
 `,
  );
}
function costumes(i) {
  let choice = S.skin[i] || 0;
  const names = [
    'Classic',
    ['Top hat', 'Ribbon', 'Graduate', 'Cap'][i % 4],
    'Royal crown',
    'Golden star',
    'Champion',
  ];
  const conditions = [
    '',
    'Mastery ' + master(i) + ' / 10',
    'Campaign stars ' + stars() + ' / 30',
    'Mastery ' + master(i) + ' / 25 or stars ' + stars() + ' / 90',
    'Permanent skills ' + skillTotals().levels + ' / 144',
  ];
  const available = [
    true,
    master(i) >= 10,
    stars() >= 30,
    master(i) >= 25 || stars() >= 90,
    skillTotals().levels === 144,
  ];
  dialogPanel('Costumes', (close, paint) => {
    const applied = choice === (S.skin[i] || 0);
    return (
      '<div class="vista fitting">' +
      scenery() +
      portrait(i, choice) +
      '</div><div class="costumes">' +
      names
        .map((n, j) =>
          btn(
            portraitIcon(costumeIcon(i, j)) +
              '<span class="sr">' +
              n +
              '</span>' +
              ((S.skin[i] || 0) === j ? '<i>✓</i>' : available[j] ? '' : lockIcon()),
            () => {
              choice = j;
              paint();
              $('.costumes .selected').focus();
            },
            false,
            j === choice ? 'selected' : '',
          ),
        )
        .join('') +
      '</div><b>' +
      names[choice] +
      '</b><small>' +
      (available[choice] ? 'Available for ' + heroes[i][1] : conditions[choice]) +
      '</small>' +
      btn(
        applied ? 'Equipped' : available[choice] ? 'Apply costume' : 'Locked',
        () => {
          S.skin[i] = choice;
          close();
          save();
          render();
        },
        applied || !available[choice],
        'primary',
      )
    );
  });
}
function removePal(id) {
  S.pets = S.pets.filter((p) => p !== id);
  save();
  render();
}
function equipPal(i) {
  if (S.pets.includes(i)) return removePal(i);
  if (S.pets.length < slots()) {
    S.pets.push(i);
    save();
    render();
    return;
  }
  dialogPanel(
    'Replace a pal',
    (close) =>
      '<p>Which pal should ' +
      pets[i][1] +
      ' replace?</p>' +
      S.pets
        .map((id, j) =>
          btn(
            portraitIcon(pets[id][0]) + ' ' + pets[id][1] + ' · ' + pets[id][2],
            () => {
              S.pets[j] = i;
              close();
              save();
              render();
            },
            false,
            'replace',
          ),
        )
        .join('') +
      btn('Cancel', close),
  );
}
function lockIcon() {
  return '<svg class="padlock" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" aria-label="Locked"><rect x="4" y="9" width="12" height="9" rx="2"/><path d="M6 9V6a4 4 0 0 1 8 0v3"/></svg>';
}
function palSlots() {
  return (
    '<div class="pal-slots">' +
    [0, 1]
      .map((j) => {
        const id = S.pets[j];
        if (j >= slots()) return btn(lockIcon() + 'Clear 10 stages', campaign, false, 'locked-slot');
        if (id === undefined)
          return btn(
            '＋ Empty slot',
            () => inspect(pets.findIndex((_, k) => !S.pets.includes(k))),
            false,
            'empty-slot',
          );
        return (
          '<div>' +
          btn(portraitIcon(pets[id][0]) + ' ' + pets[id][1], () => inspect(id)) +
          btn('×<span class="sr">Remove ' + pets[id][1] + '</span>', () => removePal(id)) +
          '</div>'
        );
      })
      .join('') +
    '</div>'
  );
}
function roster(pal) {
  const list = pal ? pets : heroes,
    i = preview,
    entry = list[i],
    ok = owned(pal, i),
    equipped = wearing(pal, i);
  const count = list.filter((_, j) => owned(pal, j)).length;
  const tab = (name, isPal) =>
    btn(
      name,
      () => go(name),
      false,
      (isPal === pal ? 'chosen' : '') +
        (Object.keys(S.newRoster).some((k) => k.startsWith(isPal ? 'p' : 'h')) ? ' dot' : ''),
      'tab-' + name,
    );
  const arrow = (dir) =>
    btn(
      glyph('arrow') + '<span class="sr">' + (dir < 0 ? 'Previous' : 'Next') + '</span>',
      () => inspect(i + dir),
      false,
      'browse ' + (dir < 0 ? 'prev' : 'next'),
    );
  const m = master(i),
    xp = m === 25 ? 100 : (S.xp[i] || 0) % 100,
    next = milestones.find(([l]) => l > m);
  const cooldown = palCooldown(S.up.bond || 0).toFixed(1);
  const info = pal ? entry[2] + ' · ' + cooldown + 's cooldown' : ok ? levelLine(i) : 'Locked';
  const detail = pal
    ? palAbilities[i]
    : weapons[entry[2]][0] + ' ' + weapons[entry[2]][1] + ' · ' + entry[3];
  const action = !ok
    ? btn('Go to Campaign', campaign, false, 'primary')
    : pal
      ? btn(
          equipped
            ? 'Unequip ' + entry[1]
            : S.pets.length >= slots()
              ? 'Replace a pal'
              : 'Equip ' + entry[1],
          () => equipPal(i),
          false,
          equipped ? 'worn' : 'primary',
        )
      : btn(
          equipped ? '✓ Equipped' : 'Equip',
          () => {
            S.hero = i;
            save();
            render();
          },
          equipped,
          equipped ? 'worn' : 'primary',
        ) + btn('Costume', () => costumes(i));
  const hint = !ok
    ? unlockText(pal, i)
    : pal
      ? S.pets.length + ' / ' + slots() + ' equipped'
      : next
        ? 'Lv. ' +
          next[0] +
          ' · ' +
          ['Damage boost', 'Signature costume', 'Weapon boost', 'Royal blast', 'Golden costume'][
            milestones.indexOf(next)
          ]
        : 'All mastery rewards unlocked';
  const grid = list
    .map(([symbol, name], j) => {
      const has = owned(pal, j),
        on = wearing(pal, j);
      const status = !has
        ? lockIcon()
        : pal
          ? on
            ? 'Equipped'
            : pets[j][2]
          : master(j) === 25
            ? '<strong>★ MAX</strong>'
            : 'Lv. ' + master(j);
      return btn(
        '<span class="token">' +
          portraitIcon(symbol) +
          '</span><b>' +
          name +
          '</b><small>' +
          status +
          '</small>' +
          (on ? '<i>✓</i>' : ''),
        () => inspect(j),
        false,
        'unit' +
          (j === i ? ' selected' : '') +
          (has ? '' : ' locked') +
          (S.newRoster[flag(pal, j)] ? ' dot' : ''),
      );
    })
    .join('');
  return (
    '<div class="segments">' +
    tab('Heroes', false) +
    tab('Pals', true) +
    '</div>' +
    '<div class="vista showcase">' +
    scenery() +
    arrow(-1) +
    (pal ? '<span class="mascot">' + portraitIcon(entry[0]) + '</span>' : portrait(i)) +
    arrow(1) +
    '<div class="caption" aria-live="polite"><b>' +
    entry[1] +
    '</b><span>' +
    info +
    '</span>' +
    (!pal && ok ? '<div class="xp"><div style="width:' + xp + '%"></div></div>' : '') +
    '</div></div>' +
    (pal ? palSlots() : '') +
    '<div class="summary">' +
    (pal
      ? '<div>' + detail + '<small>' + hint + '</small></div>'
      : btn(
          '<span>' +
            detail +
            '<small>' +
            hint +
            '</small></span>' +
            glyph('arrow') +
            '<span class="sr">Mastery and weapon details</span>',
          () => heroDetails(i),
          false,
          'details',
        )) +
    '</div>' +
    '<div class="loadout">' +
    action +
    '</div>' +
    '<div class="collection-label"><b>Collection</b><span>' +
    count +
    ' / ' +
    list.length +
    '</span>' +
    btn('ⓘ<span class="sr">Collection help</span>', () =>
      dialogPanel(
        'Collection',
        () =>
          '<p>Swipe the portrait or tap a card to preview. A check marks your equipped choice. Gold dots mark new recruits.</p><p>Rescue citizens from cages or defeat guardians to recruit heroes and pals. Clear 10 campaign stages to equip a second pal.</p><p>Tap the weapon details for mastery rewards. Daily and Random Chaos runs choose their own hero.</p>',
      ),
    ) +
    '</div>' +
    '<div class="roster-grid">' +
    grid +
    '</div>'
  );
}
