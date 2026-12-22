// Headless Pet Defense run with a simple greedy bot. Catches runtime errors in late waves and bosses
// and gives a rough balance read. Usage: node public/games/petdefense/scripts/petdefense-sim.mjs [easy|medium|hard ...]
import { S, newGame, update, placePet, canPlace, ADJ, upgrade, upgradeState, startWave, useAbility, activeCap, MAIN, pathAt } from '../js/engine.js';
import { COLS, ROWS, TILE, PET, PESTS } from '../js/data.js';
const PESTS_MINI = new Set(Object.keys(PESTS).filter((k) => PESTS[k].mini));

const ORDER = ['shepherd', 'terrier', 'tabby', 'yarn', 'bulldog', 'beagle', 'witch', 'shepherd', 'lamp', 'retriever', 'bulldog', 'brawler', 'tabby', 'terrier', 'witch', 'beagle'];
const PLAN = { tabby: [2, 0], yarn: [0, 1], brawler: [1, 0], witch: [2, 0], lamp: [0, 2], shepherd: [2, 0], bulldog: [0, 2], beagle: [0, 2], retriever: [0, 1], terrier: [0, 2] };

const pathPts = [];
for (let d = 0; d < MAIN.len; d += 15) pathPts.push(pathAt(MAIN, d));
function score(id, x, y) {
  const rng = Math.min(PET[id].range, 6) * TILE;
  let s = pathPts.filter((p) => Math.hypot(p.x - x, p.y - y) <= rng).length;
  const nb = S.pets.filter((p) => Math.hypot(p.x - x, p.y - y) <= ADJ);
  if (PET[id].kind === 'dog') s += nb.filter((p) => p.def.kind === 'dog').length * 6;
  else s -= nb.filter((p) => p.def.kind === 'cat').length * 8;
  return s;
}
function bestTile(id) {
  let best = null;
  for (let y = 40; y < ROWS * TILE; y += TILE / 2) for (let x = 20; x < COLS * TILE; x += TILE / 2) {
    if (!canPlace(x, y)) continue;
    const s = score(id, x, y);
    if (!best || s > best.s) best = { x, y, s };
  }
  return best;
}
function spend() {
  for (let guard = 0; guard < 50; guard++) {
    const want = 4 + Math.floor(S.wave / 2.5);
    if (S.pets.length < want && S.pets.length < 40) {
      const id = ORDER[S.pets.length % ORDER.length];
      const t = S.treats >= PET[id].cost ? bestTile(id) : null;
      if (t && placePet(id, t.x, t.y)) continue;
    }
    let cheapest = null;
    for (const p of S.pets) {
      for (const i of PLAN[p.id]) {
        const u = upgradeState(p, i);
        if (!u.cost || u.why === 'Only 2 paths per pet' || u.why === 'Another path is past tier 2') continue;
        if (i === PLAN[p.id][1] && p.tiers[i] >= 2) continue;
        if (!cheapest || u.cost < cheapest.u.cost) cheapest = { p, i, u };
        break;
      }
    }
    if (!cheapest || !upgrade(cheapest.p, cheapest.i)) return;
  }
}

function run(diff) {
  newGame(diff);
  const t0 = Date.now();
  let steps = 0, lastLives = S.lives;
  const log = [];
  const bossLog = [];
  while (S.phase !== 'won' && S.phase !== 'lost') {
    if (S.phase === 'build') {
      if (S.wave) log.push(`${S.wave}:${lastLives - Math.ceil(S.lives)}`);
      lastLives = Math.ceil(S.lives);
      spend(); startWave();
    }
    update(1 / 60);
    for (const p of S.pets) if (activeCap(p) && p.charge >= 1 && S.pests.length > 10) useAbility(p);
    for (const ev of S.events) if (ev.type === 'escape' && (ev.boss || PESTS_MINI.has(ev.id))) bossLog.push(`w${S.wave} ${ev.id} escaped at ${ev.hpPct}%`);
    S.events.length = 0;
    if (++steps > 60 * 60 * 400) throw new Error('stuck at wave ' + S.wave);
  }
  const tiers = S.pets.map((p) => p.id + ':' + p.tiers.join('')).join(' ');
  console.log(`${diff}: ${S.phase} at wave ${S.wave}/${S.waves.length}, lives ${Math.ceil(S.lives)}/${S.maxLives}, kills ${S.kills}, pets ${S.pets.length}, sim ${(steps / 3600).toFixed(1)} game-min in ${Date.now() - t0} ms`);
  console.log('  ' + tiers.slice(0, 400));
  console.log('  lives lost by wave: ' + log.filter((x) => !x.endsWith(':0')).join(' ') + (S.phase === 'lost' ? ` ${S.wave}:fatal` : ''));
  console.log('  treats left ' + Math.floor(S.treats));
  if (bossLog.length) console.log('  ' + [...new Set(bossLog)].slice(0, 6).join('; '));
  const bosses = S.pests.filter((e) => e.def.boss || e.def.mini).map((e) => `${e.id} ${Math.round((100 * e.hp) / e.max)}%`);
  if (bosses.length) console.log('  bosses/minis alive at end: ' + bosses.join(', '));
}

for (const d of process.argv.slice(2).length ? process.argv.slice(2) : ['easy', 'medium', 'hard']) run(d);
