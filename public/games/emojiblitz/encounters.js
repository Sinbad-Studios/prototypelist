// Keep encounter previews and the actual pickup on the same weapon.
function chestWeapon() {
  return Object.keys(P.guns).find((k) => P.guns[k] < 5);
}
function chestReward() {
  const id = chestWeapon();
  if (id === undefined) return 'XP for a level up';
  const w = weapons[id],
    next = P.guns[id] + 1;
  return next >= evolutionLevel() && P.pass[w[4]]
    ? 'Evolve into ' + w[6]
    : w[1] + ' · Lv ' + P.guns[id] + ' → ' + next;
}
function fieldPanel(title, sub, body, primary, secondary) {
  display(
    '<div class="field-body"><header><span>' +
      sub +
      '</span><h2>' +
      title +
      '</h2></header>' +
      body +
      '</div>' +
      primary +
      secondary,
  );
  menu.className = 'field-panel' + (townMotion() ? ' field-motion' : '');
}
function fieldButton(label, fn, disabled = false) {
  return btn(label, fn, disabled, 'field-primary');
}
function encounter(id) {
  mode = 'offer';
  jid = null;
  actions = [];
  const leave = btn('Leave', resume, false, 'field-leave');
  const money = glyph('coin') + ' ' + fmt(run.coins) + ' run coins';
  const reward = chestReward() + ' · +' + (15 + stat(28) * 10) + ' coins';
  if (id === 9) {
    const discount = built(8) * 5;
    const hp = Math.min(P.max, P.hp + healingAmount(30));
    const stock = [
      ['🎁', 'Weapon chest', reward, 30, () => collect({ kind: 'object', id: 0 })],
      [
        '❤️',
        'Healing potion',
        P.hp >= P.max ? 'Health full' : Math.ceil(P.hp) + ' → ' + Math.ceil(hp) + ' HP',
        20,
        () => {
          heal(30);
          note('❤️ Health restored');
        },
      ],
      [
        '🎲',
        'Extra reroll',
        run.reroll + ' → ' + (run.reroll + 1) + ' rerolls',
        25,
        () => {
          run.reroll++;
          note('🎲 +1 reroll');
        },
      ],
    ];
    const goods = stock.map(([icon, name, desc, base, buy], i) => ({
      icon,
      name,
      desc,
      buy,
      price: base - discount,
      available: run.coins >= base - discount && !(i === 1 && P.hp >= P.max),
    }));
    let selected = goods.findIndex((item) => item.available);
    function select(i) {
      selected = i;
      menu.querySelectorAll('.field-item').forEach((el, j) => el.setAttribute('aria-pressed', i === j));
      const item = goods[i];
      $('.field-primary').textContent = item ? 'Buy for ' + item.price + ' coins' : 'Not enough coins';
    }
    const cards = goods
      .map(({ icon, name, desc, price, available }, i) =>
        btn(
          '<span>' +
            icon +
            '</span><span><strong>' +
            name +
            '</strong>' +
            desc +
            '</span><b>' +
            price +
            ' ' +
            glyph('coin') +
            '</b>',
          () => select(i),
          !available,
          'field-item',
        ),
      )
      .join('');
    fieldPanel(
      'Merchant',
      money,
      '<p>Choose one item' +
        (discount ? ' · Market discount −' + discount : ' per visit') +
        '</p>' +
        cards,
      fieldButton(
        'Buy',
        () => {
          const item = goods[selected];
          if (mode !== 'offer' || !item?.available || run.coins < item.price) return;
          run.coins -= item.price;
          item.buy();
          if (selected !== 0) SFX.buy();
          resume();
        },
        selected < 0,
      ),
      leave,
    );
    select(selected);
    return;
  }
  if (id === 4) {
    const safe = P.hp > 20;
    const body =
      '<div class="field-art">🗿</div><section><h3>Offer 20 HP</h3><div class="shrine-hp">' +
      Math.ceil(P.hp) +
      ' → ' +
      Math.max(0, Math.ceil(P.hp - 20)) +
      ' HP</div>' +
      resultMeter((100 * Math.max(0, P.hp - 20)) / P.max) +
      '<p>' +
      (safe ? 'Health after the trade' : 'You need more than 20 HP to trade.') +
      '</p></section><section><h3>🎁 Weapon chest</h3>' +
      reward +
      '</section>';
    fieldPanel(
      'Cursed Shrine',
      'Health trade',
      body,
      fieldButton(
        'Trade 20 HP',
        () => {
          if (mode !== 'offer' || P.hp <= 20) return;
          P.hp -= 20;
          collect({ kind: 'object', id: 0 });
          resume();
        },
        !safe,
      ),
      leave,
    );
    return;
  }
  const reels =
    '<div class="field-reels" aria-hidden="true">' + '<div><span>?</span></div>'.repeat(3) + '</div>';
  const body =
    '<p>One spin · Three reels · 0–30 coins</p>' +
    reels +
    '<section class="spin-status" role="status">' +
    (run.coins < 10 ? 'You need 10 run coins to spin.' : 'Add the three numbers to get your payout.') +
    '</section>';
  fieldPanel('Slots', money, body, fieldButton('Spin · 10 coins', spinSlots, run.coins < 10), leave);
}
function spinSlots() {
  const spin = $('.field-primary');
  if (mode !== 'offer' || !spin || spin.disabled || run.coins < 10) return;
  spin.disabled = true;
  const payout = rand(31),
    net = payout - 10;
  run.coins += net;
  // Split the original uniform payout across three reels without consuming gameplay RNG.
  const a = Math.floor(payout / 3),
    b = Math.floor((payout - a) / 2),
    values = [a, b, payout - a - b];
  const shift = Math.min(a, 10 - values[2], 1 + (payout % 4));
  values[0] -= shift;
  values[2] += shift;
  const status = $('.spin-status'),
    motion = townMotion();
  $('.field-leave').hidden = true;
  spin.textContent = 'Spinning…';
  status.textContent = 'Rolling…';
  const reels = [...menu.querySelectorAll('.field-reels span')];
  function reveal() {
    if (!spin.isConnected || mode !== 'offer') return;
    $('.field-body header span').innerHTML = glyph('coin') + ' ' + fmt(run.coins) + ' run coins';
    status.innerHTML =
      '<strong>Payout · ' + payout + ' coins</strong>Net ' + (net > 0 ? '+' : '') + net + ' coins';
    spin.disabled = false;
    spin.textContent = 'Continue';
    actions[spin.dataset.id] = () => {
      note('🎰 Payout ' + payout + ' · Net ' + (net > 0 ? '+' : '') + net);
      resume();
    };
    if (net > 0) SFX.buy();
  }
  reels.forEach((el, i) => {
    el.textContent = values[i];
    if (!motion) return;
    const strip = Array.from({ length: 10 }, (_, j) => '<b>' + ((7 * j + i * 3) % 11) + '</b>').join('');
    el.insertAdjacentHTML('beforebegin', strip);
    const anim = el.parentElement.animate(
      [{ transform: 'translateY(0)' }, { transform: 'translateY(-1000%)' }],
      { duration: 620 + 220 * i, easing: 'cubic-bezier(.2,.6,.3,1)', fill: 'forwards' },
    );
    anim.onfinish = () => {
      if (!spin.isConnected || mode !== 'offer') return;
      tone(400 + 120 * i, 0.06, 'sine');
      if (i === 2) reveal();
    };
  });
  if (!motion) reveal();
}
function pauseProgress() {
  const r = run;
  if (r.boss)
    return guardians[r.boss.id][1] + ' · ' + Math.ceil((100 * r.boss.hp) / r.boss.max) + '% HP';
  if (r.def) return 'Castle · ' + Math.ceil(r.castle) + ' / ' + r.keep + ' HP';
  if (r.j === 0) return 'Gems · ' + Math.min(40, r.gems) + ' / 40';
  if (r.j === 1) return r.cage ? 'Captive freed' : 'Cage still locked';
  if (r.j === 2) return 'Elites · ' + r.elites + ' / 3';
  if (game === 6) return 'Coins · ' + r.coins + ' / 100';
  if (game === 2) return 'Guardians · ' + r.bosses + ' / 5';
  return isFinite(r.end) ? tf(Math.max(0, r.end - r.t)) + ' remaining' : 'Level ' + P.lvl;
}
function showPause() {
  const r = run;
  const buildRows = (name, items, list) => {
    const rows = Object.entries(items);
    return (
      '<section><h3>' +
      name +
      ' · ' +
      rows.length +
      '/4</h3><div class="pause-items">' +
      (rows
        .map(([id, l]) => {
          const w = list[id],
            evo = l === 6;
          return (
            '<span>' +
            w[evo ? 5 : 0] +
            ' ' +
            w[evo ? 6 : 1] +
            '&nbsp;<b>' +
            (evo ? '★' : 'Lv ' + l) +
            '</b></span>'
          );
        })
        .join('') || 'None equipped') +
      '</div></section>'
    );
  };
  const stats =
    '<div class="pause-stats"><b>' +
    tf(r.t) +
    '</b><b>' +
    Math.ceil(P.hp) +
    ' HP</b><b>' +
    glyph('coin') +
    fmt(r.coins) +
    '</b></div>';
  const goal =
    '<section><h3>' +
    r.goal +
    '</h3><strong>' +
    pauseProgress() +
    '</strong><p>' +
    (r.campaign ? '★ ' : '') +
    r.hint +
    '</p></section>';
  fieldPanel(
    'Paused',
    r.campaign ? details(stage) : modes[game],
    stats +
      '<div>' +
      fmt(r.kills) +
      ' kills · Best combo ×' +
      fmt(r.combo) +
      '</div>' +
      goal +
      buildRows('Weapons', P.guns, weapons) +
      buildRows('Passives', P.pass, skills),
    fieldButton(glyph('play', true) + ' Resume', resume),
    '<div class="pause-actions">' +
      btn('Debug tools', () => {
        resume();
        toggleDebug(true);
      }) +
      btn('HUD', hudSettings) +
      btn('End run', () =>
        dialogPanel(
          'End this run?',
          (close) =>
            '<p>Bank your rewards and leave the battlefield.</p>' +
            btn('Keep playing', close, false, 'replace') +
            btn(
              'End run & bank coins',
              () => {
                close();
                finish(false, 'Retired');
              },
              false,
              'primary',
            ),
        ),
      ) +
      '</div>',
  );
}
function note(msg, urgent = false) {
  const q = run.notices;
  if (q.some((n) => n.msg === msg && n.end > run.t)) return;
  if (urgent) q.length = 0;
  if (q.length >= 3) q.pop();
  const at = Math.max(run.t, q.at(-1)?.end || 0);
  q.push({ msg, urgent, at, end: at + (urgent ? 2.2 : 1.8) });
}
