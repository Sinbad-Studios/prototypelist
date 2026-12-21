function upgradeSlots(name, owned, list) {
  const items = Object.entries(owned);
  return (
    '<div><b>' +
    name +
    ' · ' +
    items.length +
    '/4</b><div class="gear-slots">' +
    items
      .map(([i, l]) => {
        const w = list[i],
          evolved = l === 6;
        return (
          '<span aria-label="' +
          w[evolved ? 6 : 1] +
          ' ' +
          (evolved ? 'evolved' : 'level ' + l) +
          '">' +
          w[evolved ? 5 : 0] +
          '<sub>' +
          (evolved ? '★' : l) +
          '</sub></span>'
        );
      })
      .join('') +
    '<span aria-hidden="true"></span>'.repeat(4 - items.length) +
    '</div></div>'
  );
}
function upgradeCard(o, take) {
  const { v, l, gun, i } = o,
    need = evolutionLevel();
  let hint = '',
    ready = false,
    paired = false;
  if (gun) {
    paired = !!P.pass[v[4]];
    ready = paired && l + 1 >= need;
    const blocked = !paired && Object.keys(P.pass).length >= 4;
    hint = ready
      ? 'Evolves into ' + v[6]
      : blocked
        ? 'No slot for ' + skills[v[4]][1]
        : (paired ? '✓ ' : '') + skills[v[4]][1] + ' + Lv ' + need + ' → ' + v[5];
  } else if (!l) {
    const matches = Object.keys(P.guns).filter((id) => P.guns[id] < 6 && Number(weapons[id][4]) === i);
    const active = matches.filter((id) => P.guns[id] >= need);
    paired = matches.length > 0;
    ready = active.length > 0;
    if (ready) hint = 'Evolves ' + active.map((id) => weapons[id][1]).join(' & ');
    else if (paired)
      hint = 'Pairs with ' + matches.map((id) => weapons[id][1]).join(' & ') + ' at Lv ' + need;
  }
  const level = l ? 'Lv ' + l + ' → ' + (l + 1) : 'New';
  return btn(
    '<span class="pick-icon">' +
      v[0] +
      '</span><span class="pick-copy"><span class="pick-meta">' +
      (gun ? 'Weapon' : 'Passive') +
      '<b>' +
      level +
      '</b></span><strong>' +
      v[1] +
      '</strong><span>' +
      (gun ? v[7] : v[3]) +
      '</span>' +
      (hint ? '<span class="pick-hint">' + hint + '</span>' : '') +
      '</span>',
    () => take(o),
    false,
    'card' + (ready ? ' evolves' : paired ? ' paired' : ''),
  );
}
function banUpgrade() {
  dialogPanel(
    'Ban an upgrade',
    (close) =>
      '<p>Remove one choice for this run and refresh the cards for free.</p>' +
      pool
        .map((o) =>
          btn(
            o.v[0] + ' Ban ' + o.v[1],
            () => {
              close();
              run.ban.push(o.key);
              choose(true);
            },
            false,
            'ban-choice',
          ),
        )
        .join('') +
      btn('Cancel', close, false, 'replace'),
  );
}
function showUpgrades(take) {
  const cards = pool.map((o) => upgradeCard(o, take)).join('');
  const header =
    '<header><div>' +
    glyph('star', true) +
    ' Level ' +
    P.lvl +
    '</div><h2>' +
    (cards ? 'Choose an upgrade' : 'Bonus reward') +
    '</h2></header>';
  const slots =
    '<section class="pick-gear">' +
    upgradeSlots('Weapons', P.guns, weapons) +
    upgradeSlots('Passives', P.pass, skills) +
    '</section>';
  const tools = cards
    ? btn(
        glyph('switch') + ' Reroll · ' + run.reroll,
        () => {
          run.reroll--;
          choose(true);
        },
        !run.reroll,
      ) + btn('Ban…', banUpgrade, false, 'ban-open')
    : '';
  const bonus = btn(
    (cards ? 'Skip' : 'Collect') + ' · Heal &amp; +10 ' + glyph('coin'),
    () => take(),
    false,
    'pick-skip',
  );
  display(
    '<div class="pick-body">' +
      header +
      slots +
      '<div class="pick-list">' +
      (cards || '<p>No upgrades left this run. Recover health and collect 10 coins.</p>') +
      '</div></div><footer class="row">' +
      tools +
      bonus +
      '</footer>',
  );
  menu.className = 'upgrades' + (townMotion() ? ' pick-motion' : '');
}
