// LATE tests mixed builds. SOLO tests one maxed skill at a time, with no Town or Pal bonuses.
// HITS measures regular enemies killed from full HP and within 105 units, as percentages.
module.exports = async (frame, seeds, solo = false, hits = false) =>
  frame.evaluate(
    ({ seeds, solo, hits }) => {
      const results = [];
      const builds = hits ? [-1, 0, 4, 30] : solo ? [-1, ...indices()] : [0, 10];
      for (const buildId of builds)
        for (const level of hits
          ? [0, 3, 4, 10, 20]
          : solo
            ? [0, 4, 14]
            : [24, 39, 45, 48, 49, 50, 53, 54, 55, 56, 57, 58, 59]) {
          const gameId = solo || hits ? 0 : buildId;
          let kills = 0,
            instant = 0,
            near = 0;
          const originalHit = hit;
          if (hits)
            hit = (enemy, ...args) => {
              const alive = enemy.hp > 0;
              const fresh = enemy.hp === enemy.max;
              originalHit(enemy, ...args);
              if (alive && enemy.hp <= 0 && !enemy.boss && enemy.elite < 0) {
                kills++;
                if (fresh) instant++;
                if (dist(enemy, P) < 105) near++;
              }
            };
          let won = 0,
            seconds = 0,
            hp = 0,
            castle = 0,
            lv = 0,
            steps = 0,
            elites = 0,
            peak = 0;
          for (let attempt = 0; attempt < seeds; attempt++) {
            game = gameId;
            stage = level;
            const rank = game ? 4 : level < 40 ? 2 : 3;
            S.mute = true;
            S.up = {
              pow: rank,
              rate: rank,
              vit: rank,
              armor: rank,
              mag: 2,
              regen: 1,
              pierce: 1,
              multi: 1,
            };
            S.town = { 0: 11, 3: 2, 1: 1, 4: 1 };
            S.friends = game ? 24 : Math.floor(level / 5) * 2;
            S.hero = [0, 2, 4, 1][attempt % 4];
            S.pets = [0, 3];
            if (solo || (hits && buildId !== 30)) {
              S.up = buildId < 0 ? {} : { [skills[buildId][2]]: cap(buildId) };
              S.town = { 0: 11 };
              S.friends = S.hero = 0;
              S.pets = [];
            }
            S.xp = {};
            if (hits && buildId === 30) {
              S.up = { pow: 5, multi: 2, pierce: 2, rate: 3, crit: 3, area: 3, mag: 2, armor: 3 };
              S.friends = 20;
              S.hero = 0;
              S.xp = { 0: 2000 };
              S.town = { 0: 11, 3: 3, 11: 2 };
            }
            S.night = {};
            S.stars = {};
            start();
            run.seed = 107 + attempt * 39 + level;
            let boss;
            for (let tick = 0; tick < 300 * 30 && mode !== 'over'; tick++) {
              const a = tick / 51,
                radius = solo && level === 0 ? 0 : run.def ? 48 : 144;
              const target = GM.find((m) => m.marked) || offset(origin, a, radius);
              jid = 99;
              jx0 = jy0 = 0;
              jx = (target.x - P.x) * 2 * U;
              jy = (target.y - P.y) * 2 * U;
              update(1 / 30);
              if (run.boss) boss = run.boss;
              peak = Math.max(peak, E.length);
              if (mode === 'pick') {
                const cards = [...menu.querySelectorAll('.card')];
                (
                  cards.find((c, i) => pool[i].gun) ||
                  cards[0] ||
                  menu.querySelector('.row').lastChild
                ).click();
              }
              if (mode === 'offer') menu.lastChild.click();
            }
            won += Number(!!(game ? S.night : S.stars)[level]);
            seconds += Math.max(0, run.t - (level % 5 === 4 ? 65 : 0));
            hp += (P.hp / P.max) * 100;
            castle += (run.castle / run.keep) * 100;
            lv += P.lvl;
            steps += boss?.step || 0;
            elites += run.elites;
          }
          const avg = (x) => Math.round(x / seeds);
          if (hits) hit = originalHit;
          results.push({
            mode: gameId,
            build:
              hits && buildId === 30
                ? 'Veteran'
                : solo || hits
                  ? skills[buildId]?.[1] || 'Base'
                  : 'Mixed',
            ...(hits
              ? {
                  oneShot: Math.round((100 * instant) / kills),
                  near: Math.round((100 * near) / kills),
                  kills: avg(kills),
                }
              : {}),
            stage: level + 1,
            won,
            seconds: avg(seconds),
            hp: avg(hp),
            castle: avg(castle),
            lv: avg(lv),
            attacks: avg(steps),
            elites: avg(elites),
            peak,
          });
        }
      return results;
    },
    { seeds, solo, hits },
  );
