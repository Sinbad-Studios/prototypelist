function resultLine(label, value) {
  return '<div class="result-line"><span>' + label + '</span><b>' + value + '</b></div>';
}
function resultMeter(percent) {
  return '<div class="result-meter"><i style="width:' + percent + '%"></i></div>';
}
function resultBuild() {
  const rows = Object.entries(run.damage).sort((a, b) => b[1] - a[1]),
    total = rows.reduce((sum, [, v]) => sum + v, 0);
  const weapon = (i) => weapons[i][P.guns[i] === 6 ? 6 : 1];
  const effects = { '🔥': 'Burn', '👑': 'Ultimate', '🔮': 'Reflect', '💥': 'Blast', '🧲': 'Magnet' };
  function label(key) {
    const i = key.slice(1);
    if (key.startsWith('w')) return weapon(i);
    if (key.startsWith('p')) return 'Pal · ' + pets[i][1];
    return key + ' ' + (effects[key] || 'Effect');
  }
  const top = rows.find(([k]) => k.startsWith('w'))?.[0];
  return (
    resultLine('Damage dealt', fmt(total)) +
    resultLine('Damage per second', fmt(total / (run.t || 1))) +
    resultLine('Damage taken', fmt(run.taken)) +
    resultLine('HP healed', fmt(run.healed)) +
    '<h3>Damage by source</h3>' +
    (rows
      .map(([k, v]) => {
        const share = (100 * v) / (total || 1);
        return (
          '<div class="' +
          (k === top ? 'leading' : '') +
          '">' +
          resultLine(label(k), fmt(v) + ' · ' + Math.round(share) + '%') +
          resultMeter(share) +
          '</div>'
        );
      })
      .join('') || 'No damage dealt') +
    '<h3>Weapons</h3>' +
    Object.entries(P.guns)
      .map(([i, l]) =>
        resultLine(weapons[i][l === 6 ? 5 : 0] + ' ' + weapon(i), l === 6 ? 'Evolved' : 'Lv ' + l),
      )
      .join('') +
    (Object.keys(P.pass).length
      ? '<h3>Passives</h3>' +
        Object.entries(P.pass)
          .map(([i, l]) => resultLine(skills[i][0] + ' ' + skills[i][1], 'Lv ' + l))
          .join('')
      : '')
  );
}
function resultAdvice(cause) {
  if (cause === 'Castle fell') return [18, 'Stay near the castle for cover.'];
  if (cause === 'Objective missed')
    return run.j === 1
      ? [1, 'Head for the cage before 90s.']
      : run.j === 2
        ? [0, 'Focus on three elites first.']
        : [22, 'Pick up 100 coins before time runs out.'];
  if (run.charged) return [11, 'Sidestep the red charge line.'];
  if (run.boss) return [9, 'Execute boosts damage against guardians.'];
  if (E.length >= 12) return [6, 'Use Piercing to cut through crowds.'];
  return game === 8
    ? [5, 'Use area attacks to keep enemies back.']
    : [10, 'Vitality adds 10 HP per level.'];
}
function showResults({ survivalCoins, victoryCoins, win, cause, t, old, before, xp, bonus, result, gain }) {
  const r = run,
    h = P.h,
    level = master(h),
    retired = cause === 'Retired',
    fallen = cause === 'Castle fell';
  const advance = win && r.campaign && stage < 59,
    blocked = advance && locked(stage + 1);
  const [target, tip] = win || retired ? [recommended(), ''] : resultAdvice(cause);
  function upgrade() {
    const current = stage;
    home();
    stage = current;
    go('Skills');
    if (target != null) {
      Object.assign(skillView, { branch: Math.floor(target / 10), selected: target });
      redrawSkills(true);
      $('.skill-grid .selected')?.scrollIntoView({ block: 'nearest' });
    }
  }
  function rewards() {

    return (
      resultLine('Collected', fmt(r.coins)) +
      resultLine('Survival', fmt(survivalCoins)) +
      (win ? resultLine('Victory', fmt(victoryCoins)) : '') +
      (bonus ? resultLine(r.campaign ? 'New stars' : 'Bonus', fmt(bonus)) : '') +
      resultLine('Coin boosts', fmt(gain - r.coins - survivalCoins - victoryCoins - bonus)) +
      resultLine('Total coins', '+' + fmt(gain)) +
      resultLine(heroes[h][1] + ' mastery', '+' + fmt(xp) + ' XP') +
      resultLine(
        level > before ? 'Level up' : 'Level',
        level > before ? before + ' → ' + level : level,
      ) +
      resultLine('Mastery progress', level === 25 ? 'Max level' : (S.xp[h] % 100) + ' / 100 XP') +
      resultLine('Citizens saved', r.rescues) +
      (r.earned.length
        ? '<h3>Run highlights</h3>' + r.earned.map((v) => '<p>' + v + '</p>').join('')
        : '')
    );
  }
  let claimed = 0;
  function missionStatus() {
    const d = daily(),
      ready = todayQuests().filter(([, k, v]) => !d.done[k] && d[k] >= v).length;
    return ready
      ? ready + ' ready'
      : claimed
        ? '+' + claimed + ' claimed'
        : todayQuests().filter(([, k]) => d.done[k]).length + ' / 3';
  }
  function missionPanel(close, paint) {
    const d = daily(),
      quests = todayQuests(),
      ready = quests.filter(([, k, v]) => !d.done[k] && d[k] >= v);
    function claim(list) {
      if (d === daily()) {
        for (const [, k, v] of list)
          if (!d.done[k] && d[k] >= v) {
            d.done[k] = 1;
            S.coins += 100;
            claimed += 100;
          }
        save();
        SFX.buy();
      } else claimed = 0;
      $('#mission-count').textContent = missionStatus();
      paint();
    }
    return (
      quests
        .map((q) => {
          const [name, k, v] = q;
          return (
            resultLine(
              name + '<br>' + fmt(d[k]) + ' / ' + v,
              btn(d.done[k] ? 'Claimed' : '+100 ' + glyph('coin'), () => claim([q]), !ready.includes(q)),
            ) + resultMeter(100 * Math.min(1, d[k] / v))
          );
        })
        .join('') +
      btn('Claim all · +' + ready.length * 100, () => claim(ready), !ready.length, 'primary')
    );
  }
  const location = r.campaign
    ? (game === 10 ? 'Nightmare · ' : '') + 'World ' + (r.w + 1) + ' · Stage ' + (r.j + 1)
    : modes[game];
  const title = win ? 'Victory!' : retired ? 'Retired' : 'Run Over';
  const stars = r.starsEarned
    ? '<div class="score-stars" aria-label="' +
      r.starsEarned +
      ' of 3 stars">' +
      [1, 2, 3].map((n) => glyph('star', n <= r.starsEarned)).join('') +
      '</div>'
    : '';
  const message =
    result ||
    (retired
      ? 'Rewards banked'
      : r.starsEarned === 3
        ? 'Perfect clear!'
        : cause + (r.killer ? ' ' + r.killer : ''));
  const header =
    '<header class="result-head"><div class="reaction">' +
    portrait(h, undefined, !win && !retired) +
    (fallen ? '<span class="ruins">' + facade(0, 0) + '</span>' : '') +
    '</div><div><div class="result-place">' +
    location +
    '</div><h2>' +
    title +
    '</h2>' +
    stars +
    '<div>' +
    message +
    '</div></div></header>';
  const best = t > old;
  const stats =
    '<section class="result-stats">' +
    [
      [tf(t), 'Time'],
      [fmt(r.kills), 'Kills'],
      [fmt(r.combo), 'Best combo'],
    ]
      .map(([v, label]) => '<div><strong>' + v + '</strong>' + label + '</div>')
      .join('') +
    '</section>';
  const record =
    '<div class="result-record">' +
    (best ? '✦ New best · ' : 'Longest · ') +
    modes[game] +
    ' · ' +
    tf(Math.max(old, t)) +
    '</div>';
  const loot = btn(
    '<span class="result-line"><b>' +
      glyph('coin') +
      ' +<span id="run-coins"></span></b><b>+<span id="run-xp"></span>&nbsp;XP ' +
      glyph('arrow') +
      '</b></span><span class="result-line">' +
      heroes[h][1] +
      ' mastery<b>' +
      (level > before ? 'Lv ' + before + ' → ' : '') +
      'Lv ' +
      level +
      '</b></span>' +
      resultMeter(0) +
      (r.earned.length
        ? '<span class="earned">' +
          r.earned[0] +
          (r.earned.length > 1 ? ' · +' + (r.earned.length - 1) + ' more' : '') +
          '</span>'
        : ''),
    () => dialogPanel('Run rewards', rewards),
    false,
    'result-loot',
  );
  const detail = (icon, name, status, panel) =>
    btn(
      glyph(icon) + name + '<span>' + status + '</span>' + glyph('arrow'),
      () => dialogPanel(name, panel),
      false,
      'result-detail',
    );
  const primary = blocked ? 'Upgrade Castle' : advance ? 'Next Stage' : win ? 'Replay' : 'Retry';
  const next = () => {
    if (blocked) {
      home();
      go('Town');
      selectSite(0, true);
      return;
    }
    if (advance) stage++;
    start();
  };
  const actionsBar =
    '<footer class="result-actions">' +
    btn(glyph(blocked ? 'Town' : 'play', true) + primary, next, false, 'result-primary') +
    btn(glyph('Home') + 'Home', home) +
    (advance ? btn(glyph('switch') + 'Replay', start) : btn(glyph('Skills') + 'Upgrade', upgrade)) +
    '</footer>';
  display(
    '<div class="result-body">' +
      header +
      record +
      stats +
      loot +
      detail('Skills', 'Build & Damage', '', resultBuild) +
      detail(
        'Journal',
        'Daily Missions',
        '<b id="mission-count">' + missionStatus() + '</b>',
        missionPanel,
      ) +
      (blocked
        ? '<div>Upgrade your castle to enter the next world.</div>'
        : win || retired
          ? ''
          : btn(tip + ' ' + glyph('arrow'), upgrade, false, 'result-tip')) +
      '</div>' +
      actionsBar,
  );
  menu.className =
    'results ' +
    (win ? 'won' : retired ? 'retired' : 'lost') +
    (best ? ' record' : '') +
    (townMotion() ? ' animate-results' : '');
  const body = $('.result-body'),
    coins = $('#run-coins'),
    exp = $('#run-xp'),
    bar = $('.result-loot i');
  const initial = (S.xp[h] || 0) - xp;
  function count(f) {
    coins.textContent = fmt(gain * f);
    exp.textContent = fmt(xp * f);
    const value = initial + Math.floor(xp * f);
    bar.style.width = (value >= 2400 ? 100 : value % 100) + '%';
  }
  count(1);
  if (!townMotion()) return;
  if (win) {
    const confetti = document.createElement('div');
    confetti.className = 'run-confetti';
    confetti.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 20; i++) {
      const piece = document.createElement('i');
      piece.style.left = i * 5 + 2 + '%';
      piece.style.animationDelay = ((i * 73) % 360) + 'ms';
      confetti.append(piece);
    }
    body.prepend(confetti);
  }
  let skip = false;
  body.addEventListener(
    'pointerdown',
    () => {
      skip = true;
      count(1);
      menu.classList.remove('animate-results');
    },
    { once: true },
  );
  const begin = performance.now();
  function tick(now) {
    if (skip || !body.isConnected || mode !== 'over') return;
    const f = Math.min(1, Math.max(0, (now - begin) / 1050));
    count(1 - (1 - f) ** 2);
    if (f < 1) requestAnimationFrame(tick);
  }
  tick(begin);
}
