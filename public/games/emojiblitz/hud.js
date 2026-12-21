// Canvas coordinates stay in the same 360-unit space as combat. The two
// touch controls keep their CSS pixel sizes and get a reserved right gutter.
const hudGold = '#ffd66b',
  hudInk = '#f6f2ff',
  hudMuted = '#d6c7ef',
  hudLilac = '#c9afff';
function hudSettings() {
  const fields = [
    ['layout', 'HUD layout', ['Minimal', 'Full']],
    ['size', 'HUD size', ['Small', 'Normal', 'Large']],
    ['opacity', 'Edge shading', [0, 25, 50, 65, 75, 85, 100]],
    ['equipment', 'Full HUD gear', ['Always', 'Compact', 'Hidden']],
    ['damage', 'Damage numbers', ['All', 'Critical only', 'Off']],
    ['shake', 'Screen shake', ['Normal', 'Low', 'Off']],
    ['reduced', 'Reduce HUD motion', ['Off', 'On']],
  ];
  dialogPanel('Gameplay HUD', (close, paint) => {
    function change(fn) {
      fn();
      save();
      if (run) run.motion = townMotion() && !S.hud.reduced;
      paint();
    }
    return (
      '<div class="hud-options">' +
      fields
        .map(([key, title, values]) => {
          const opacity = key === 'opacity';
          const index = opacity ? values.indexOf(S.hud[key]) : S.hud[key];
          return btn(
            '<span>' +
              title +
              '</span><b>' +
              values[index] +
              (opacity ? '%' : '') +
              ' ' +
              glyph('switch') +
              '</b>',
            () =>
              change(() => {
                const next = (index + 1) % values.length;
                S.hud[key] = opacity ? values[next] : next;
              }),
            false,
            '',
            'hud-' + key,
          );
        })
        .join('') +
      btn(
        '<span>Debug button</span><b>' +
          (S.hideDebug ? 'Hidden' : 'Visible') +
          ' ' +
          glyph('switch') +
          '</b>',
        () =>
          change(() => {
            S.hideDebug = !S.hideDebug;
            if (!debugDock.hidden && S.hideDebug) toggleDebug(false);
            debugToggle.hidden = !!S.hideDebug;
          }),
        false,
        '',
        'hud-debug',
      ) +
      '</div>' +
      btn('Done', close, false, 'primary')
    );
  });
  if (page === 'Settings') {
    const panel = menu.querySelector('dialog[open]');
    panel.addEventListener(
      'close',
      () => {
        if (page === 'Settings') refresh();
      },
      { once: true },
    );
  }
}
function hudNumber(n) {
  if (n < 1000) return String(Math.floor(n));
  const divisor = n >= 999950 ? 1000000 : 1000;
  return Math.round((n * 10) / divisor) / 10 + (divisor === 1000 ? 'K' : 'M');
}
// A single soft fade at the screen edges keeps the playfield visible.
function hudShade(h, short, bottom) {
  if (!S.hud.opacity) return;
  const gradient = g.createLinearGradient(0, 0, 0, h);
  const color = 'rgba(28,13,60,' + S.hud.opacity * 0.004 + ')';
  gradient.addColorStop(0, color);
  gradient.addColorStop(Math.min(0.45, (short ? 82 : 129) / h), 'rgba(28,13,60,0)');
  if (bottom) {
    gradient.addColorStop(Math.max(0.55, 1 - (short ? 70 : 105) / h), 'rgba(28,13,60,0)');
    gradient.addColorStop(1, color);
  }
  g.fillStyle = gradient;
  g.fillRect(0, 0, 360, h);
}
function hudText(text, x, y, size, color = hudInk, width = 350, align = 'center') {
  g.font = '800 ' + size + 'px ' + F;
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.strokeStyle = '#210f40';
  g.lineJoin = 'round';
  g.lineWidth = Math.max(2.6, size * 0.2);
  g.strokeText(text, x, y, width);
  g.fillStyle = color;
  g.fillText(text, x, y, width);
}
function hudBar(x, y, w, h, f, c) {
  g.fillStyle = c;
  g.beginPath();
  g.roundRect(x, y, w * clamp(f, 0, 1), h, h / 2);
  g.fill();
}
function hudVitals(r, short, s) {
  const t = r.t,
    hp = P.hp / P.max,
    xp = clamp(P.xp / P.need, 0, 1);
  const state = (r.vitals ??= { hp, xp, t, level: P.lvl });
  const dt = Math.max(0, t - state.t);
  if (hp < state.hp) state.hit = t;
  state.trail = !r.motion
    ? hp
    : Math.max(hp, (state.trail ?? hp) - (t - state.hit > 0.28 ? dt * 1.45 : 0));
  if (state.level !== P.lvl) state.xp = 0;
  state.xp = r.motion ? state.xp + (xp - state.xp) * (1 - Math.exp(-dt * 14)) : xp;
  state.level = P.lvl;
  state.t = t;
  state.hp = hp;

  const y = short ? 14 : 19,
    gauge = short ? 6 : 8;
  const low = hp < 0.25;
  hudText(
    '♥ ' + Math.ceil(P.hp) + ' / ' + P.max,
    65,
    y,
    (short ? 12 : 16) * s,
    low ? '#ff9fb4' : hudInk,
    101,
  );
  const hy = short ? 22 : 31;
  hudBar(16, hy, 98, gauge, 1, '#28194b99');
  hudBar(16, hy, 98, gauge, state.trail, '#ffc7bb');
  if (low && r.motion) g.globalAlpha = 0.82 + 0.18 * Math.cos(t * 7);
  hudBar(16, hy, 98, gauge, hp, '#e85d7e');
  g.globalAlpha = 1;
  if (P.shield || stat(14)) {
    const slots = Math.max(P.shield, barrierCapacity());
    for (let i = 0; i < slots; i++)
      hudBar(
        16 + (i * 98) / slots,
        hy + gauge + 2,
        Math.max(1, 98 / slots - 2),
        short ? 2 : 4,
        1,
        i < P.shield ? '#92b5e8' : '#534672',
      );
  }
  const minimal = !S.hud.layout;
  const countdown = minimal && Number.isFinite(r.end);
  const time = countdown ? Math.max(0, Math.ceil(r.end - t)) : t;
  hudText(
    tf(time),
    minimal ? 165 : 180,
    short ? 18 : 25,
    (short ? 18 : 23) * s,
    countdown && time <= 10 ? hudGold : hudInk,
    76,
  );
  if (minimal) {
    hudText('Lv ' + P.lvl, 250, y, (short ? 12 : 15) * s, hudMuted, 80);
  } else {
    for (const [j, symbol, value] of [
      [0, '💰', r.coins],
      [1, '💀', r.kills],
    ]) {
      const cy = (short ? 12 : 17) + j * (short ? 14 : 20);
      icon(symbol, 232, cy, short ? 11 : 15);
      hudText(hudNumber(value), 288, cy, (short ? 12 : 15) * s, j ? hudInk : hudGold, 46, 'right');
    }
  }
  const ly = minimal ? hy + gauge / 2 : short ? 36 : 61;
  if (!minimal)
    hudText('Lv ' + P.lvl, short ? 142 : 39, ly, short ? 10 : 13 * s, hudMuted, short ? 42 : 47);
  const lx = minimal ? 213 : short ? 167 : 66;
  hudBar(lx, ly - 3, 287 - lx, 6, 1, '#28194b99');
  if (xp > 0.88 && r.motion) {
    g.shadowColor = hudLilac;
    g.shadowBlur = 5 + 3 * Math.sin(t * 7);
  }
  hudBar(lx, ly - 3, 287 - lx, 6, state.xp, hudLilac);
  g.shadowBlur = 0;
}
function hudGoal(r) {
  const t = r.t,
    remaining = tf(Math.max(0, Math.ceil(r.end - t)));
  const boss = 'Guardian in ' + tf(Math.max(0, Math.ceil(r.bossAt - t)));
  if (r.def) return ['🏰', 'Castle ' + Math.ceil(r.castle) + ' / ' + r.keep, remaining];
  if (r.j === 0) return ['💎', r.gems >= 40 ? 'Gems complete ✓' : 'Gems ' + r.gems + ' / 40', remaining];
  if (r.j === 1)
    return [r.cage ? '✓' : '🔒', r.cage ? 'Captive freed' : 'Rescue the captive', remaining];
  if (r.j === 2)
    return ['🔶', r.elites >= 3 ? 'Elites defeated ✓' : 'Elites ' + r.elites + ' / 3', remaining];
  if (game === 6)
    return ['💰', r.coins >= 100 ? 'Target met ✓' : 'Collect ' + r.coins + ' / 100', remaining];
  if (game === 9)
    return ['🏰', 'Floor ' + (1 + Math.floor(t / 60)), 'Next ' + tf(60 - Math.floor(t % 60))];
  if (game === 1) return ['⚔️', 'Endless', boss];
  if (game === 2) return ['👑', 'Guardians ' + r.bosses + ' / 5', boss];
  if (!isFinite(r.end))
    return [
      '👑',
      r.winAt ? 'Guardian defeated' : game === 11 ? 'Secret Vault' : 'Stage ' + (r.j + 1),
      r.winAt ? '✓' : boss,
    ];
  return ['⏱️', modes[game], remaining];
}
function hudObjective(r, short, s) {
  const y = !S.hud.layout ? (short ? 36 : 48) : short ? 48 : 76,
    height = short ? 22 : 36,
    w = debugToggle.hidden && (S.hud.layout || U >= 1.1) ? 346 : 291,
    x = 7,
    cy = y + height / 2;
  const boss = r.boss;
  const complete =
    r.j === 0
      ? r.gems >= 40
      : r.j === 1
        ? r.cage
        : r.j === 2
          ? r.elites >= 3
          : game === 6 && r.coins >= 100;
  if (complete && !r.objectiveDone) r.completedAt = r.t;
  r.objectiveDone = complete;
  const elapsed = r.t - (boss ? r.phasePulse : r.completedAt);
  const pulse = r.motion && elapsed < 0.65;
  if (pulse) {
    g.shadowColor = hudGold;
    g.shadowBlur = 7 * Math.sin((Math.PI * elapsed) / 0.65);
  }
  if (boss) {
    const ratio = clamp(boss.hp / boss.max, 0, 1),
      row = cy - (short ? 3 : 5);
    const phase = ratio < 0.3 ? 'Enraged' : ratio < 0.65 ? 'Phase 2' : 'Phase 1';
    icon(guardians[boss.id][0], x + 16, cy, short ? 15 : 23);
    hudText(guardians[boss.id][1], x + 32, row, (short ? 12 : 15) * s, hudInk, w - 165, 'left');
    hudText(
      phase + ' · ' + Math.ceil(100 * ratio) + '%',
      x + w - 10,
      row,
      (short ? 11 : 14) * s,
      ratio < 0.3 ? '#ff9fb4' : hudGold,
      122,
      'right',
    );
    const by = y + height - (short ? 6 : 10),
      bw = w - 44;
    hudBar(x + 32, by, bw, short ? 4 : 6, 1, '#28194b99');
    hudBar(x + 32, by, bw, short ? 4 : 6, ratio, '#ffd66b');
    g.fillStyle = '#28194b';
    for (const f of [0.3, 0.65]) g.fillRect(x + 32 + bw * f, by, 2, short ? 4 : 6);
  } else {
    const [symbol, left, right] = hudGoal(r);
    if (!S.hud.layout) {
      const objective = Number.isFinite(r.end)
        ? left
        : game === 9 || game === 2
          ? left + ' · ' + right
          : right;
      hudText(
        symbol + ' ' + objective,
        x + w / 2,
        cy,
        (short ? 12 : 15) * s,
        complete ? hudGold : hudInk,
        w - 20,
      );
    } else {
      icon(symbol, x + 17, cy, short ? 14 : 19);
      hudText(
        left,
        x + 33,
        cy,
        (short ? 12 : 15) * s,
        complete ? hudGold : hudInk,
        right.startsWith('Guardian') ? w - 190 : w - 120,
        'left',
      );
      hudText(
        right,
        x + w - 12,
        cy,
        (short ? 12 : 15) * s,
        hudGold,
        right.startsWith('Guardian') ? 148 : 84,
        'right',
      );
    }
  }
  g.shadowBlur = 0;
}
function hudEquipment(r, h, short, s) {
  if (S.hud.equipment === 2) return h - 6;
  const compact = short || S.hud.equipment === 1;
  const size = compact ? 24 : Math.round(33 * s),
    gap = 5;
  const guns = Object.keys(P.guns),
    passives = Object.keys(P.pass);
  const count = guns.length + passives.length;
  const separation = guns.length && passives.length ? 14 : 0;
  let offset = 180 - (count * (size + gap) + separation - gap) / 2;
  const y = h - size - (short ? 7 : 14);
  const slots = (r.slotHistory ??= {});
  for (const [j, items, list, keys] of [
    [0, P.guns, weapons, guns],
    [1, P.pass, skills, passives],
  ]) {
    if (j) offset += separation;
    for (let i = 0; i < keys.length; i++) {
      const id = keys[i],
        l = items[id],
        x = offset,
        evolved = l === 6;
      offset += size + gap;
      const key = j + '-' + id;
      if (slots[key]?.l !== l) slots[key] = { l, t: r.t };
      const bump = r.motion ? 1 + 0.16 * Math.sin(Math.PI * clamp((r.t - slots[key].t) * 3, 0, 1)) : 1;
      icon(list[id][evolved ? 5 : 0], x + size * 0.44, y + size * 0.44, size * 0.65 * bump);
      hudText(
        evolved ? '★' : l,
        x + size - 5,
        y + size - 6,
        compact ? 11 : 13,
        evolved ? hudGold : hudInk,
      );
    }
  }
  return y - 8;
}
function hudEffects(r, bottom, short, s) {
  const buffs = powers.map((_, i) => i).filter(active);
  const pals = S.pets.map((_, j) => j).filter((j) => P.pets[j] > 0);
  const count = buffs.length + pals.length;
  if (!count) return bottom;
  const step = Math.min(41, Math.round((short ? 30 : 39) * s)),
    radius = short ? 9 : 12;
  let x = 180 - (count * step + (buffs.length && pals.length ? 10 : 0)) / 2;
  const cy = bottom - (short ? 13 : 22);
  for (const pal of [false, true]) {
    const list = pal ? pals : buffs;
    if (!list.length) continue;
    for (const i of list) {
      const seconds = pal ? P.pets[i] : r.power[i] - r.t;
      const f = seconds / (pal ? palCooldown(stat(27)) : r.powerSpan[i] || seconds);
      const urgent = !pal && seconds <= 2;
      const cx = x + step * 0.42;
      icon(pal ? pets[S.pets[i]][0] : powers[i][0], cx, cy, radius * 1.25);
      g.beginPath();
      g.arc(cx, cy, radius, -Math.PI / 2, -Math.PI / 2 + tau * clamp(f, 0, 1));
      g.strokeStyle = pal ? '#92b5e8' : urgent ? hudGold : hudLilac;
      g.lineWidth = urgent ? 3 : 2;
      g.stroke();
      hudText(Math.ceil(seconds), cx + 10, cy + 5, short ? 10 : 12, urgent ? hudGold : hudInk, 15);
      x += step;
    }
    x += 10;
  }
  return cy - radius - 8;
}
function hudAlerts(r, h, short, s, bottom) {
  const t = r.t,
    q = r.notices;
  while (q.length && q[0].end <= t) q.shift();
  const combo = S.hud.layout && P.sk > 0 && P.streak >= 5;
  const timer = r.bonus > t ? 'Gold rain ' + Math.ceil(r.bonus - t) + 's' : '';
  const wound = r.woundedUntil > t ? 'Healing paused ' + Math.ceil(r.woundedUntil - t) + 's' : '';
  const debug = [r.invincible ? 'GOD' : '', r.speed ? r.speed + '×' : ''].filter(Boolean).join(' ');
  const status = [timer, wound, debug].filter(Boolean).join(' · ');
  const tip =
    t < 6 && (S.hud.layout || !S.runs)
      ? r.def
        ? r.pressure
          ? 'Castle cover · 28% less damage'
          : 'Stay close to the castle'
        : 'Drag to move · Auto-fire · Collect blue gems'
      : '';
  const notice = q[0];
  const room = short ? Math.min(286, 360 - 58 / U) : 344;
  const mid = short && !debugToggle.hidden ? 153 : 180;
  let y = short ? 83 : debugToggle.hidden ? (S.hud.layout ? 128 : 102) : 141;
  if (notice || tip) {
    const { msg, urgent, at, end } = notice || { msg: tip, at: 0, end: 6 };
    const size = (short ? 11 : urgent ? 15 : 13) * s;
    g.font = '800 ' + size + 'px ' + F;
    const width = Math.min(room, g.measureText(msg).width + 26);
    g.globalAlpha = r.motion ? clamp(Math.min((t - at) / 0.15, (end - t) / 0.25), 0, 1) : 1;
    const cy = y - (1 - g.globalAlpha) * 4;

    hudText(msg, mid, cy, size, urgent ? hudGold : hudInk, width - 16);
    g.globalAlpha = 1;
    y += short ? 24 : 34;
  }
  if (combo) {
    const fade = r.motion ? Math.min(1, P.sk * 3) : 1;
    const bump = r.motion ? Math.sin(Math.PI * clamp((t - (r.comboPulse ?? -1)) * 2, 0, 1)) : 0;
    const cy = short ? h / 2 : y;
    g.globalAlpha = fade;
    hudText(
      (short ? '×' : 'Combo ×') + hudNumber(P.streak),
      short ? 39 : 54,
      cy - 2,
      (short ? 13 : 14) * s + bump * 2,
      hudGold,
      short ? 54 : 86,
    );
    hudBar(15, cy + 8, short ? 49 : 78, 3, P.sk / 2.4, hudLilac);
    g.globalAlpha = 1;
  }
  if (status && short && bottom < h / 2 + 56) {
    const items = [timer, wound, debug].filter(Boolean);
    const start = h / 2 - (items.length - 1) * 6;
    items.forEach((item, i) =>
      hudText(item, 298, start + i * 12, 11, item === wound ? '#ffb39a' : hudGold, 100),
    );
  } else if (status) {
    const cy = bottom - 13;
    hudText(status, 180, cy, short ? 11 : 13, wound ? '#ffb39a' : hudGold, 265);
  }
}
function drawHUD(r, h) {
  const short = h < 480,
    s = [0.9, 1, 1.1][S.hud.size];
  g.save();
  hudShade(
    h,
    short,
    S.hud.layout && (S.hud.equipment !== 2 || S.pets.length || powers.some((_, i) => active(i))),
  );
  hudVitals(r, short, s);
  hudObjective(r, short, s);
  const bottom = S.hud.layout ? hudEffects(r, hudEquipment(r, h, short, s), short, s) : h - 12;
  hudAlerts(r, h, short, s, bottom);
  g.restore();
}
