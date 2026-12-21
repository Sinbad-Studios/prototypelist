// THREAT=6 node smoke.cjs. Each seed plays both a patrol and a stationary run.
module.exports = (frame, seeds) =>
  frame.evaluate((seeds) => {
    const results = [],
      original = hurt;
    try {
      for (const id of [0, 10])
        for (const level of [39, 50, 54, 55, 56, 57, 58, 59])
          for (const idle of [false, true]) {
            if (idle && ![55, 58, 59].includes(level)) continue;
            const sum = {
              close: 0,
              contacts: 0,
              blocks: 0,
              hits: 0,
              low: 0,
              castle: 0,
              lives: 0,
              attacks: 0,
              seconds: 0,
            };
            let won = 0;
            for (let attempt = 0; attempt < seeds; attempt++) {
              game = id;
              stage = level;
              S.mute = true;
              S.up = Object.fromEntries(skills.map((s, i) => [s[2], cap(i)]));
              S.town = Object.fromEntries(buildings.map((_, i) => [i, buildingCap(i)]));
              S.friends = 24;
              S.hero = [0, 1, 2, 4, 8, 19][attempt % 6];
              S.xp = { [S.hero]: 2400 };
              S.pets = [0, 3];
              S.stars = {};
              S.night = {};
              start();
              run.seed = 107 + attempt * 39 + level;
              let min = 1,
                boss;
              const close = new Set(),
                touch = new Set();
              hurt = (n, source, e) => {
                if (e) touch.add(e);
                const shield = P.shield,
                  lives = P.lives;
                original(n, source, e);
                sum.lives += lives - P.lives;
                if (P.shield < shield) sum.blocks++;
                if (run.hit === run.t && run.t !== 0 && run.hit !== run.testHit) {
                  sum.hits++;
                  run.testHit = run.hit;
                }
              };
              for (let tick = 0; tick < 9000 && mode !== 'over'; tick++) {
                const target = idle
                  ? origin
                  : GM.find((m) => m.marked) || offset(origin, tick / 51, run.def ? 48 : 144);
                jid = 99;
                jx0 = jy0 = 0;
                jx = (target.x - P.x) * 2 * U;
                jy = (target.y - P.y) * 2 * U;
                update(1 / 30);
                for (const e of E) if (dist(e, P) < 60) close.add(e);
                min = Math.min(min, P.hp / P.max);
                if (run.boss) boss = run.boss;
                if (mode === 'pick') {
                  const cards = [...menu.querySelectorAll('.card')];
                  (
                    cards.find((_, i) => pool[i].gun) ||
                    cards[0] ||
                    menu.querySelector('.row').lastChild
                  ).click();
                }
                if (mode === 'offer') menu.lastChild.click();
              }
              won += Number(!!(game ? S.night : S.stars)[stage]);
              sum.close += close.size;
              sum.contacts += touch.size;
              sum.low += 100 * min;
              sum.castle += (100 * run.castle) / run.keep;
              sum.attacks += boss?.step || 0;
              sum.seconds += Math.max(0, run.t - (level % 5 === 4 ? 65 : 0));
            }
            results.push({
              id,
              stage: level + 1,
              idle,
              won,
              ...Object.fromEntries(
                Object.entries(sum).map(([k, v]) => [k, Math.round((v / seeds) * 10) / 10]),
              ),
            });
          }
    } finally {
      hurt = original;
    }
    return results;
  }, seeds);
