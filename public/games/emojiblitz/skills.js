// Skill IDs match the permanent upgrades and the run passives in content.js.
const branches = ['Attack', 'Defense', 'Utility'];
const skillLevel = (i) => S.up[skills[i][2]] || 0;
const indices = (branch = -1) =>
  skills.map((_, i) => i).filter((i) => branch < 0 || Math.floor(i / 10) === branch);
const affordable = (i) => skillLevel(i) < cap(i) && S.coins >= price(i, skillLevel(i));
const pct = (n) => '+' + n + '%';
const seconds = (n) => Number(n.toFixed(2)) + 's';
const bonus = (n) => '+' + n;
const barrierSeconds = (level) => 15 / (1 + 0.25 * level);
const descriptors = [
  ['Weapon damage', (l) => pct(8 * l)],
  ['Fire rate', (l) => pct(8 * l)],
  ['Critical hit chance', (l) => 5 + l * 5 + '%'],
  ['Critical damage multiplier', (l) => 200 + l * 30 + '%'],
  ['Bonus shots · 50% damage, then 30% each', bonus],
  ['Attack radius and projectile size', (l) => pct(9 * l)],
  ['Extra targets · 20% less damage per added pierce', bonus],
  ['Burn damage per second for 2s', (l) => (l ? 5 + 2 * l : 'Off')],
  ['Duration of 50% slow on hit', (l) => (l ? seconds(0.35 + 0.1 * l) : 'Off')],
  ['Damage against guardians', (l) => pct(8 * l)],
  ['Maximum health outside Hardcore', (l) => '+' + 10 * l + ' HP'],
  ['Damage reduction · minimum 1 taken', (l) => pct(7 * l)],
  ['Base regen after 4s without damage', (l) => (0.4 * l).toFixed(1) + ' HP/s'],
  ['Chance to evade damage', (l) => l * 4 + '%'],
  ['Recharge time per shield charge', (l) => (l ? seconds(barrierSeconds(l)) : 'Off')],
  ['Extra lives at half health outside Hardcore', bonus],
  ['Damage reflected on enemy contact', (l) => 15 * l + ' dmg'],
  ['Base health restored every 12 kills', (l) => l + ' HP'],
  ['Castle HP · bonus charges with Barrier', (l) => '+' + 70 * l + ' / +' + Math.floor(l / 2)],
  ['Healing received', (l) => pct(20 * l)],
  ['Coin and gem pickup range', (l) => pct(30 * l)],
  ['Movement speed', (l) => pct(6 * l)],
  ['Coins earned at the end of a run', (l) => pct(10 * l)],
  ['Experience from gems', (l) => pct(15 * l)],
  ['Extra perk rerolls per run', bonus],
  ['Power-up drop chance per kill', (l) => (1.7 + l * 0.4).toFixed(1) + '%'],
  ['Timed power-up duration', (l) => pct(20 * l)],
  ['Pal cooldown with Sanctuary', (l) => seconds(palCooldown(l))],
  ['Coins per weapon chest', (l) => 15 + 10 * l],
  ['Projectile speed', (l) => pct(15 * l)],
];
const filters = ['All', 'Affordable', 'Upgraded', 'Not maximized', 'Maximum level'];
const skillView = { branch: 0, selected: 0, max: false, filter: 0, scroll: 0 };
function openTraining() {
  const branch = branches[S.skillTab] ? S.skillTab : 0;
  Object.assign(skillView, { branch, selected: branch * 10, max: false, filter: 0, scroll: 0 });
}
function visibleSkills() {
  return indices(skillView.branch).filter((i) => {
    const l = skillLevel(i);
    return [true, affordable(i), l > 0, l < cap(i), l >= cap(i)][skillView.filter];
  });
}
function skillTotals(branch = -1) {
  const totals = { levels: 0, limit: 0, spent: 0, remaining: 0, filled: 0 };
  for (const i of indices(branch)) {
    const l = skillLevel(i);
    totals.levels += Math.min(l, cap(i));
    totals.limit += cap(i);
    if (l >= cap(i)) totals.filled++;
    for (let j = 0; j < Math.max(cap(i), l); j++) totals[j < l ? 'spent' : 'remaining'] += price(i, j, j < (S.legacySkillRanks[skills[i][2]] || 0));
  }
  return totals;
}
const rewards = [
  ['Starlight projectiles', 'Critical sparks'],
  ['Lavender shield', 'Shield aura'],
  ['Magnetic gem glints', 'Companion trails'],
];
function skillArt() {
  return branches.map((_, b) =>
    S.hideSkillArt ? 0 : Math.min(2, Math.floor(skillTotals(b).levels / 15)),
  );
}
function quote(i) {
  const from = skillLevel(i);
  let to = from,
    cost = 0;
  while (to < cap(i)) {
    const next = price(i, to);
    if (to > from && (!skillView.max || cost + next > S.coins)) break;
    cost += next;
    to++;
  }
  return { from, to, cost };
}
function buySkill(i) {
  const { from, to, cost } = quote(i);
  if (to <= from || cost > S.coins) return;
  const before = S.coins,
    progress = skillTotals();
  S.coins -= cost;
  S.up[skills[i][2]] = to;
  save();
  SFX.buy();
  vib(15);
  redrawSkills();
  animateSkills(before, i, (progress.levels / progress.limit) * 100, from);
}
function animateSkills(before, i, from, oldLevel) {
  if (S.effectsOff || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const coins = $('.top>span:first-child').lastChild,
    after = S.coins;
  const start = performance.now();
  function frame(now) {
    if (!coins.isConnected) return;
    const k = clamp((now - start) / 360, 0, 1);
    coins.nodeValue = fmt(Math.round(after + (before - after) * (1 - k) ** 3));
    if (k < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  const meter = $('.total-track b');
  meter.animate([{ width: from + '%' }, { width: meter.style.width }], { duration: 320 });
  if (i !== null) {
    const card = $('#upgrade-' + i);
    for (const panel of [card, skillView.selected === i ? $('.skill-focus') : null]) {
      if (!panel) continue;
      for (const segment of [...panel.querySelectorAll('.lit')].slice(oldLevel))
        segment.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 300 });
    }
    const target = card || $('.skill-focus');
    if (target)
      target.animate(
        [{ boxShadow: 'inset 0 0 22px #ffd45a60' }, { boxShadow: 'inset 0 0 0 transparent' }],
        { duration: 500 },
      );
    if (skillView.selected === i) {
      $('.skill-values').animate(
        [
          { transform: 'translateY(3px)', opacity: 0.5 },
          { transform: 'none', opacity: 1 },
        ],
        { duration: 220 },
      );
    }
  }
}
function redrawSkills(reset = false) {
  skillView.scroll = reset ? 0 : $('.skill-grid')?.scrollTop || 0;
  render();
}
function selectBranch(branch) {
  Object.assign(skillView, { branch, selected: branch * 10, scroll: 0 });
  S.skillTab = branch;
  save();
  render();
  $('.skill-grid').classList.add('switched');
}
function bindTraining() {
  const grid = $('.skill-grid');
  grid.scrollTop = skillView.scroll;
  const area = $('.training');
  let swipe;
  area.onpointerdown = (e) => {
    if (e.isPrimary) swipe = [e.clientX, e.clientY];
  };
  area.onpointercancel = () => (swipe = null);
  area.onpointerup = (e) => {
    if (!swipe) return;
    const dx = e.clientX - swipe[0],
      dy = e.clientY - swipe[1];
    swipe = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.6)
      selectBranch((skillView.branch - Math.sign(dx) + 3) % 3);
  };
}
function recommended() {
  const candidates =
    S.lastChallenge === 'boss'
      ? [9, 0]
      : S.lastChallenge === 'survival'
        ? [10, 11]
        : S.lastChallenge === 'defense' || game === 5 || ((game === 0 || game === 10) && stage % 5 === 3)
          ? [18, 14]
          : ((game === 0 || game === 10) && stage % 5 === 4) || game === 2 || game === 11
            ? [9, 1]
            : game === 6
              ? [22]
              : clear() < 5
                ? [0, 1, 10]
                : [1, 23, 0];
  if (S.pets.length) candidates.push(27);
  return candidates.concat([23, 22, 10, 1]).find((i) => skillLevel(i) < cap(i));
}
function segments(i, l) {
  return (
    '<span class="pips" aria-hidden="true">' +
    Array.from({ length: cap(i) }, (_, j) => '<i class="' + (j < l ? 'lit' : '') + '"></i>').join('') +
    '</span>'
  );
}
function previewSkill(i) {
  const [ic, n] = skills[i],
    [desc, value] = descriptors[i];
  const { from, to, cost } = quote(i),
    full = from >= cap(i),
    short = cost > S.coins;
  const label = full
    ? '✓ Max level'
    : short
      ? 'Need ' + fmt(cost - S.coins) + ' more · ' + fmt(cost) + ' total'
      : 'Upgrade' + (to - from > 1 ? ' ×' + (to - from) : '') + ' ' + glyph('coin') + fmt(cost);
  const buy = btn(
    label,
    () => buySkill(i),
    full || short,
    'purchase' + (full ? ' mastered' : ''),
    'upgrade',
  );
  return (
    '<div class="skill-focus"><div class="focus-title"><span>' +
    ic +
    '</span><b>' +
    n +
    '</b><small>Lv ' +
    from +
    '/' +
    cap(i) +
    '</small></div>' +
    '<div class="skill-desc">' +
    desc +
    '</div><div class="skill-values">' +
    value(from) +
    (full ? '' : ' <span>→</span> <strong>' + value(to) + '</strong>') +
    '</div>' +
    segments(i, from) +
    '<div class="skill-buy">' +
    '<div class="quantity">' +
    [false, true]
      .map((m) =>
        btn(
          m ? 'MAX' : '×1',
          () => {
            skillView.max = m;
            redrawSkills();
          },
          false,
          m === skillView.max ? 'chosen' : '',
          m ? 'quantity' : 'single',
        ),
      )
      .join('') +
    '</div>' +
    buy +
    '</div></div>'
  );
}
function training() {
  const v = skillView,
    all = skillTotals(),
    group = skillTotals(v.branch),
    list = visibleSkills(),
    tip = recommended();
  if (!list.includes(v.selected)) v.selected = list[0];
  const tabs = branches
    .map((name, b) =>
      btn(
        name,
        () => selectBranch(b),
        false,
        (b === v.branch ? 'chosen' : '') + (indices(b).some(affordable) ? ' dot' : ''),
        'branch' + b,
      ),
    )
    .join('');
  const cards = list
    .map((i) => {
      const [ic, name] = skills[i],
        l = skillLevel(i),
        full = l >= cap(i);
      return btn(
        '<span class="skill-title"><span>' +
          ic +
          '</span>' +
          name +
          '</span><span class="card-value">' +
          descriptors[i][1](l) +
          '</span>' +
          segments(i, l) +
          '<span class="card-foot">' +
          (full ? '✓ MAX' : 'Lv ' + l + '/' + cap(i)) +
          (i === tip ? '<em>Suggested</em>' : '') +
          '</span>',
        () => {
          v.selected = i;
          redrawSkills();
        },
        false,
        'skill-card' +
          (i === v.selected ? ' selected' : '') +
          (affordable(i) ? ' dot' : '') +
          (full ? ' complete' : ''),
        'upgrade-' + i,
      );
    })
    .join('');
  const filterIcon =
    '<svg class="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 5h20M5 12h14M9 19h6"/></svg>';
  return (
    '<header><div><b>Skills</b><span>' +
    all.levels +
    ' / ' +
    all.limit +
    '</span><div class="total-track"><b style="width:' +
    (all.levels / all.limit) * 100 +
    '%"></b></div></div>' +
    btn('My Stats', showStats, false, 'stats-link') +
    btn('•••<span class="sr">Manage skills</span>', manageSkills, false, 'manage') +
    '</header>' +
    '<div class="segments">' +
    tabs +
    '</div>' +
    (list.length ? previewSkill(v.selected) : '') +
    '<div class="skill-caption"><b>' +
    branches[v.branch] +
    '</b><span>' +
    group.levels +
    ' / ' +
    group.limit +
    '</span>' +
    btn(filters[v.filter] + filterIcon, filterSkills, false, 'filters') +
    '</div>' +
    '<div class="skill-grid">' +
    (cards ||
      '<div class="empty">No matching skills in this category.' +
        btn('Show all', () => {
          v.filter = 0;
          redrawSkills(true);
        }) +
        '</div>') +
    '</div>'
  );
}
function filterSkills() {
  dialogPanel('Filter skills', (close) =>
    filters
      .map((name, i) =>
        btn(
          name + (i === skillView.filter ? ' ✓' : ''),
          () => {
            skillView.filter = i;
            close();
            redrawSkills(true);
          },
          false,
          'replace',
        ),
      )
      .join(''),
  );
}

function statRows(rows) {
  return rows
    .map(([name, value]) => '<div class="stat-row"><span>' + name + '</span><b>' + value + '</b></div>')
    .join('');
}
function manageSkills() {
  let reset = null;
  dialogPanel('Manage skills', (close, paint) => {
    const totals = skillTotals();
    if (reset !== null) {
      const t = skillTotals(reset);
      const lost = branches.flatMap((_, b) =>
        reset < 0 || reset === b ? rewards[b].slice(0, Math.floor(skillTotals(b).levels / 15)) : [],
      );
      if (totals.levels === totals.limit) lost.push('Champion costume');
      return (
        '<h3>Reset ' +
        (reset < 0 ? 'all skills' : branches[reset]) +
        '?</h3><p>Remove ' +
        t.levels +
        ' permanent upgrade levels and refund every coin spent on them.</p>' +
        statRows([
          ['Refund', fmt(t.spent)],
          ['Balance after reset', fmt(S.coins + t.spent)],
        ]) +
        (lost.length ? '<small>Unavailable until earned again · ' + lost.join(', ') + '</small>' : '') +
        '<div class="confirm">' +
        btn('Cancel', () => {
          reset = null;
          paint();
        }) +
        btn(
          'Reset',
          () => {
            const before = S.coins;
            for (const i of indices(reset)) {
              delete S.up[skills[i][2]];
              delete S.legacySkillRanks[skills[i][2]];
            }
            S.coins += t.spent;
            for (const i in S.skin) if (S.skin[i] === 4) S.skin[i] = 0;
            close();
            save();
            SFX.buy();
            redrawSkills(true);
            animateSkills(before, null, (totals.levels / totals.limit) * 100);
          },
          false,
          'active',
          'confirm-reset',
        ) +
        '</div>'
      );
    }
    return (
      statRows([
        ['Total levels', totals.levels + ' / ' + totals.limit],
        ...branches.map((name, b) => {
          const t = skillTotals(b);
          return [
            name,
            t.levels + ' / ' + t.limit + ' · ' + Math.floor((100 * t.levels) / t.limit) + '%',
          ];
        }),
        ['Coins invested', fmt(totals.spent)],
        ['Maxed skills', totals.filled + ' / ' + skills.length],
        ['Coins to finish', fmt(totals.remaining)],
      ]) +
      '<small>Gold dots show affordable skills. Choose ×1 or MAX to switch between buying one level and buying as many as you can afford. Suggestions use your stage, recent run and equipped pals.</small>' +
      btn(
        'View total bonuses',
        () => {
          close();
          showStats();
        },
        false,
        'replace',
      ) +
      '<h3>Full refunds</h3>' +
      [0, 1, 2, -1]
        .map((b) => {
          const t = skillTotals(b);
          return btn(
            'Reset ' + (b < 0 ? 'all skills' : branches[b]) + ' · ' + fmt(t.spent),
            () => {
              reset = b;
              paint();
            },
            !t.spent,
            'replace',
            'reset-' + b,
          );
        })
        .join('') +
      '<h3>Mastery rewards</h3><small>Cosmetic only. Invest 15 and 30 levels in each category. Resetting levels pauses the corresponding rewards.</small>' +
      branches
        .map((name, b) => {
          const t = skillTotals(b);
          return (
            '<div class="fact">' +
            name +
            ' · ' +
            t.levels +
            '/' +
            t.limit +
            ' · ' +
            Math.floor((t.levels * 100) / t.limit) +
            '%' +
            rewards[b]
              .map(
                (s, j) =>
                  '<small>' +
                  ((j + 1) * 15 <= t.levels ? '✓ ' : '') +
                  15 * (j + 1) +
                  ' · ' +
                  s +
                  '</small>',
              )
              .join('') +
            '</div>'
          );
        })
        .join('') +
      '<small>144 levels · Champion costume in Heroes</small>' +
      btn(
        S.hideSkillArt ? 'Enable skill effects' : 'Hide skill effects',
        () => {
          S.hideSkillArt = !S.hideSkillArt;
          save();
          paint();
        },
        false,
        'replace',
      )
    );
  });
}
function showStats() {
  const l = skillLevel,
    h = game === 3 ? day() % 20 : S.hero,
    m = master(h),
    hero = heroes[h],
    hard = game === 8;
  const damage = 8 * l(0) + 10 * (h === 0) + 10 * (m >= 5) + 10 * built(3) + Math.min(60, 3 * S.friends);
  const combined = [
    ['Weapon damage', pct(damage)],
    ['Starting fire rate', pct(8 * l(1) + 20 * (h === 12) + 25 * (m >= 15))],
    ['Critical chance', 5 + 5 * l(2) + '%'],
    ['Critical damage', 200 + 30 * l(3) + 100 * (h === 4) + '%'],
    ['Extra shots', Math.min(5, l(4) + (h === 10))],
    ['Maximum HP', hard ? 1 : 70 + l(10) * 10 + 8 * built(1)],
    ['Damage reduction', 7 * l(11) + '%' + (h === 8 ? ' + 3 flat' : '')],
    ['Dodge', 4 * l(13) + 12 * (h === 5) + '%'],
    ['Extra lives', hard ? 0 : l(15) + (h === 19)],
    ['Castle HP', 350 + 70 * l(18)],
    ['Movement speed', pct(l(21) * 6)],
    ['Coin bonus', pct(10 * l(22) + 25 * (h === 15) + (game === 12 ? 25 * built(9) : 0))],
    ['XP bonus', pct(15 * l(23) + 25 * (h === 9))],
    ['Gem pickup range', pct(30 * l(20) + 50 * (h === 16))],
    ['Rerolls', 1 + l(24) + built(5)],
    ['Pal cooldown', seconds(palCooldown(l(27)))],
  ];
  const power = campaignPressure(game, Math.floor(stage / 5));
  const healing = ((1 + 0.2 * l(19) + 0.2 * built(4)) * (h === 7 ? 2 : 1)) / (1 + power * 0.65);
  combined.push(
    ['Health regen', Number(((0.4 * l(12) + (h === 3)) * healing).toFixed(2)) + ' HP/s'],
    ['Recharge per shield', l(14) ? seconds(barrierSeconds(l(14))) : 'Off'],
    ['Shield charges', l(14) ? 1 + Math.floor(l(18) / 2) : 0],
    ['Bonus boss damage', pct(8 * l(9))],
    ['Attack radius', pct(9 * l(5) + 30 * (h === 2))],
    ['Timed effects', pct(20 * l(26) + 40 * (h === 18))],
  );
  const mastery = milestones.filter(([level]) => m >= level).map(([, s]) => s);
  const townStats = [
    ['Houses', bonus(8 * built(1)) + ' HP'],
    ['Blacksmith', pct(10 * built(3)) + ' damage'],
    ['Hospital', pct(20 * built(4)) + ' healing'],
    ['Library', bonus(built(5)) + ' rerolls'],
    ['Sanctuary', pct(25 * built(7)) + ' pal speed'],
    ['Training ground', pct(25 * built(6)) + ' mastery XP'],
    ['Rescue bonus', pct(Math.min(60, 3 * S.friends)) + ' damage'],
  ];
  dialogPanel(
    'My Stats',
    () =>
      '<h3>' +
      hero[1] +
      ' · ' +
      modes[game] +
      '</h3><small>' +
      (game === 7
        ? 'Preview for your equipped hero. Chaos randomizes the hero and weapon.'
        : 'Starting stats before temporary perks and power-ups.') +
      '</small>' +
      statRows(combined) +
      '<div class="fact"><b>' +
      hero[1] +
      ' · Lv ' +
      m +
      '</b><small>' +
      hero[3] +
      ' · ' +
      weapons[hero[2]][1] +
      '</small><small>Mastery · ' +
      (mastery.join(' · ') || 'First bonus at level 5') +
      '</small></div>' +
      '<h3>Kingdom bonuses</h3>' +
      statRows(townStats) +
      '<h3>Permanent skills</h3><small>Bond includes Sanctuary. Hardcore ignores Vitality and Revival. Barrier restores one charge at a time and pauses for 2s after blocking. From World 7, a charging bull can break two charges and pause passive healing for 12s. Health pickups still work. Other hits reduce healing from Pals, weapons and kills by 75% for 4s in these worlds.</small>' +
      branches
        .map(
          (name, b) =>
            '<h3>' +
            name +
            '</h3>' +
            statRows(
              indices(b).map((i) => [
                skills[i][1] + ' · ' + l(i) + '/' + cap(i),
                descriptors[i][1](l(i)),
              ]),
            ),
        )
        .join(''),
  );
}
