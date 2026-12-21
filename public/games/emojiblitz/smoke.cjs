// Run from the game directory with Playwright and Edge installed.
const { chromium } = require('playwright'),
  assert = require('node:assert/strict'),
  path = require('node:path'),
  fs = require('node:fs');
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  try {
    const page = await b.newPage({
      viewport: { width: 375, height: 720 },
      hasTouch: true,
      reducedMotion: 'reduce',
    });
    const errors = [];
    page.on('pageerror', (e) => {
      errors.push(e.message);
      console.log(e.message, e.stack?.slice(0, 350));
    });
    await page.route('**/*', (route) => {
      const p = new URL(route.request().url()).pathname;
      if (p === '/')
        return route.fulfill({
          contentType: 'text/html',
          body: '<style>*{margin:0;border:0}</style><iframe style="width:100%;height:100vh" src="/games/emojiblitz/index.html"></iframe>',
        });
      const file = path.resolve('../..', '.' + p);
      return file.startsWith(path.resolve('../..') + path.sep) && fs.existsSync(file)
        ? route.fulfill({ path: file })
        : route.abort();
    });
    await page.goto('http://localhost/');
    const f = page.frames()[1],
      ev = (fn) => f.evaluate(fn);
    await page.waitForTimeout(1350);
    assert(await f.getByText('Let’s go!').isVisible());
    await f.getByText('Let’s go!').tap({ timeout: 2500 });
    await page.screenshot({ path: path.join(require('os').tmpdir(), 'eb-home.png') });
    for (const [width, height] of [
      [320, 568],
      [375, 720],
      [390, 844],
      [430, 932],
      [1280, 800],
    ]) {
      await page.setViewportSize({ width, height });
      assert(
        await ev(
          () =>
            menu.scrollHeight <= menu.clientHeight &&
            $('nav').getBoundingClientRect().bottom <= innerHeight + 1 &&
            $('.vista').clientHeight >= 135,
        ),
        'lobby fit ' + width,
      );
    }
    await page.setViewportSize({ width: 375, height: 720 });
    await ev(() => go('Town'));
    const panSession = await page.context().newCDPSession(page);
    async function gesture(start, end) {
      for (const [type, touchPoints] of [
        ['touchStart', start],
        ['touchMove', end],
        ['touchEnd', []],
      ]) {
        await panSession.send('Input.dispatchTouchEvent', { type, touchPoints });
        await page.waitForTimeout(70);
      }
    }
    await f.locator('#site0').tap({ timeout: 2500 });
    await page.waitForTimeout(300);
    const header = await f.locator('dialog header').boundingBox({ timeout: 2000 });
    await gesture([{ x: 80, y: header.y + 20 }], [{ x: 80, y: header.y + 110 }]);
    assert(await ev(() => !$('dialog[open]') && S.coins === 0));
    await gesture(
      [
        { x: 150, y: 300 },
        { x: 205, y: 300 },
      ],
      [
        { x: 100, y: 300 },
        { x: 255, y: 300 },
      ],
    );
    assert(await ev(() => camera.zoom > 1));
    await gesture([{ x: 190, y: 310 }], [{ x: 240, y: 360 }]);
    assert(await ev(() => camera.x !== 0 && !$('dialog[open]')));
    await ev(() => recenterTown());
    await page.waitForTimeout(400);
    await ev(() => {
      const snapshot = JSON.stringify(S);
      const check = (ok, label) => {
        if (!ok) throw new Error(label);
      };
      $('#daily-chest').click();
      check(S.coins === 30 && !$('#daily-chest'), 'daily chest');
      daily().kills = 100;
      requests();
      $('dialog[open] .tile button').click();
      check(S.coins === 80 && !readyJob(), 'request reward');
      accrueAway(Date.now() - 9 * 3600000);
      render();
      $('#map-claim').click();
      collectBank();
      check(!S.pending && S.coins === 80 + Math.floor(hourly() * 8), 'bank cap and claim');
      S.coins = 0;
      render();
      $('#site1').click();
      check($('#build-site').disabled, 'insufficient funds');
      S.coins = 13211;
      render();
      directory();
      check(document.querySelectorAll('.estate-grid article').length === 12, 'directory');
      $('.locate').click();
      check(camera.zoom > 1, 'locate');
      recenterTown();
      for (let i = 0; i < 12; i++) {
        for (let l = 0; l < buildingCap(i); l++) {
          $('#site' + i).click();
          $('#build-site').click();
          check(built(i) === l + 1, 'upgrade ' + i);
        }
      }
      $('#site0').click();
      check($('#build-site').disabled && restored() === 44 && S.coins === 0, 'full restoration');
      S = JSON.parse(snapshot);
      save();
      home();
    });
    await f.locator('.hero').tap();
    const swipeSession = await page.context().newCDPSession(page);
    for (const [type, x] of [
      ['touchStart', 259],
      ['touchMove', 165],
      ['touchMove', 115],
      ['touchEnd', 0],
    ]) {
      await swipeSession.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: x ? [{ x, y: 185 }] : [],
      });
    }
    assert(await ev(() => preview === 1 && S.hero === 0), 'swipe preview without equipping');
    await f.locator('.prev').tap();
    await f.locator('.details').tap();
    assert(await f.locator('dialog').getByText('Weapon evolution').isVisible());
    await f.locator('dialog header button').tap();
    await f.locator('.loadout button').last().tap();
    await f.locator('.costumes button').last().tap();
    assert(await f.locator('dialog .primary').isDisabled(), 'locked cosmetic');
    await f.locator('dialog header button').tap();
    await f.locator('#tab-Pals').tap();
    assert.equal(await ev(() => page), 'Pals');
    await f.locator('nav button').nth(2).tap();
    await f.locator('.stage-card').tap();
    assert.equal(await ev(() => page), 'Map');
    await f.locator('nav button').nth(2).tap();
    await ev(() => {
      const [, k, v] = todayQuests()[0];
      daily()[k] = v;
      render();
    });
    await f.locator('.gift.dot').tap();
    assert.equal(await ev(() => S.coins), 100);
    await f.locator('nav button').nth(2).tap();
    await f.locator('.gift').tap();
    assert.equal(await ev(() => S.coins), 100);
    assert.equal(await ev(() => page), 'Daily');
    await f.locator('.top button').last().tap();
    for (let i = 0; i < 4; i++) await f.locator('.tile button').nth(i).tap();
    assert(await ev(() => S.mute && S.musicOff && S.effectsOff && S.vibrationOff));
    await f.locator('#hud-settings').tap();
    assert(await ev(() => !S.hud.layout && S.hideDebug));
    await f.locator('#hud-layout').tap();
    await f.locator('#hud-debug').tap();
    await f.locator('#hud-size').tap();
    await f.locator('#hud-damage').tap();
    await f.locator('#hud-opacity').tap();
    assert(
      await ev(() => {
        const hud = JSON.parse(localStorage.getItem(KEY)).hud;
        return hud.layout === 1 && hud.size === 2 && hud.damage === 1 && hud.opacity === 100;
      }),
    );
    await f.getByText('Done', { exact: true }).tap();
    await f.locator('nav button').nth(2).tap();
    await f.locator('.change-mode').tap();
    await f.locator('.tile button').nth(1).tap();
    assert(await ev(() => game === 1 && JSON.parse(localStorage.getItem(KEY)).game === 1));
    await f.locator('.change-mode').tap();
    await f.locator('.tile button').first().tap();
    await f.locator('#playb').tap({ timeout: 2500 });
    await page.keyboard.down('ArrowRight');
    await page.waitForTimeout(520);
    await page.keyboard.up('ArrowRight');
    assert(await ev(() => P.x > 1));
    await f.locator('#pause').tap();
    await f.getByText('Resume').tap();
    const input = await page.context().newCDPSession(page);
    const touch = async (type, y) =>
      input.send('Input.dispatchTouchEvent', { type, touchPoints: y ? [{ x: 170, y }] : [] });
    const y = await ev(() => P.y);
    await touch('touchStart', 320);
    await touch('touchMove', 415);
    await page.waitForTimeout(450);
    await touch('touchEnd');
    assert((await ev(() => P.y)) > y + 4, 'touch joystick');
    await page.setViewportSize({ width: 320, height: 568 });
    await ev(() => {
      function check(value, label) {
        if (!value) throw Error(label);
      }
      start();
      const fit = () => {
        const body = $('.field-body');
        check(
          body.scrollHeight <= body.clientHeight && body.scrollWidth <= body.clientWidth,
          'field panel fit',
        );
      };
      const open = (id) => {
        collect({ kind: 'object', id });
        fit();
      };
      const primary = () => $('.field-primary').click();
      const market = S.town[8];
      S.town[8] = 1;
      run.coins = 0;
      open(9);
      check($('.field-primary').disabled, 'empty wallet');
      $('.field-leave').click();
      run.coins = 60;
      P.hp = 10;
      open(9);
      menu.querySelectorAll('.field-item')[1].click();
      primary();
      check(mode === 'play' && P.hp > 10 && run.coins === 45, 'discounted potion');
      const rerolls = run.reroll;
      open(9);
      menu.querySelectorAll('.field-item')[2].click();
      primary();
      check(run.reroll === rerolls + 1 && run.coins === 25, 'discounted reroll');
      P.guns = { 0: 1 };
      open(9);
      primary();
      check(P.guns[0] === 2 && run.coins === 15, 'discounted chest');
      S.town[8] = market;
      P.hp = 20;
      open(4);
      check($('.field-primary').disabled, 'reject lethal trade');
      $('.field-leave').click();
      P.hp = 21;
      open(4);
      primary();
      check(P.hp === 1 && P.guns[0] === 3, 'shrine trade');
      run.coins = 9;
      open(6);
      check($('.field-primary').disabled, 'reject unaffordable spin');
      $('.field-leave').click();
      run.coins = 10;
      open(6);
      primary();
      const payout = Array.from(menu.querySelectorAll('.field-reels span'), (el) =>
        Number(el.textContent),
      ).reduce((a, b) => a + b, 0);
      check(payout === run.coins && payout <= 30, 'slot payout');
      primary();
      check(mode === 'play' && run.coins === payout, 'single payout');
      note('Alert', true);
      note('Loot');
      check(run.notices[0].msg === 'Alert' && run.notices.length === 2, 'notification priority');
      pause();
      fit();
      $('.pause-actions button:nth-child(2)').click();
      for (const key of ['equipment', 'shake', 'reduced', 'debug']) $('#hud-' + key).click();
      check(
        S.hud.equipment === 1 && S.hud.shake === 1 && S.hud.reduced === 1 && debugToggle.hidden,
        'paused HUD settings',
      );
      check(
        hudNumber(1245) === '1.2K' && hudNumber(12850) === '12.9K' && hudNumber(1200000) === '1.2M',
        'HUD counter format',
      );
      $('#hud-debug').click();
      $('dialog[open] .primary').click();
      check(mode === 'paused' && !debugToggle.hidden, 'HUD settings keep pause');
      S.hud = createSave().hud;
      draw();
      $('.pause-actions button:last-child').click();
      $('dialog[open] .replace').click();
      check(mode === 'paused', 'retirement cancelled');
      primary();
    });
    assert.deepEqual(
      await ev(() => {
        pause();
        home();
        return Object.keys(pages).filter((p) => {
          go(p);
          return menu.scrollWidth > menu.clientWidth + 2;
        });
      }),
      [],
      'horizontal menu overflow',
    );
    await page.setViewportSize({ width: 375, height: 720 });
    await ev(() => {
      pause();
      home();
      for (const p in pages) go(p);
      home();
    });
    if (process.env.THREAT) {
      console.table(await require('./threat.cjs')(f, Number(process.env.THREAT)));
      assert.deepEqual(errors, []);
      return;
    }
    if (process.env.LATE || process.env.SOLO || process.env.HITS) {
      const results = await require('./late.cjs')(
        f,
        Number(process.env.HITS || process.env.SOLO || process.env.LATE),
        !!process.env.SOLO,
        !!process.env.HITS,
      );
      console.table(results);
      assert.deepEqual(errors, []);
      return;
    }
    console.log(await require('./balance.cjs')(page, f));
    await ev(() =>
      localStorage.setItem(
        KEY,
        JSON.stringify({ seen: 1, coins: 1234, best: 74, up: { pow: 2 }, friends: 4 }),
      ),
    );
    await page.reload();
    await page.waitForTimeout(1400);
    const frame = page.frames()[1];
    assert(await frame.evaluate(() => S.coins === 1234 && S.up.pow === 2 && unlocked(4)));
    const result = await frame.evaluate(() => {
      const check = (v, n) => {
        if (!v) throw Error(n);
      };
      S.mute = true;
      start();
      spawn(0, { x: 80, y: 0 });
      hit(E[0], 2, 'test');
      check(run.sparks.length >= 5 && shake > 0, 'hit sparks and shake');
      draw();
      hit(E[0], 1000, 'test');
      check(run.sparks.length >= 17 && shake >= 3.6, 'kill impact');
      for (let i = 0; i < 30; i++) impact(P, 16, 3, '#fff');
      check(run.sparks.length === 144 && run.sparks.every(Boolean), 'particle limit');
      draw();
      update(0.6);
      check(!run.sparks.length && !shake, 'impact fades');
      S.effectsOff = true;
      start();
      spawn(0, { x: 80, y: 0 });
      hit(E[0], 1000, 'test');
      check(!run.sparks.length && !shake, 'effects disabled');
      const savedSkills = S.up;
      S.up = { multi: 2, pow: 5, armor: 5, vit: 5, life: 2 };
      start();
      spawn(0, { x: 120, y: 0 });
      fire(0);
      check(B.length === 3 && B[1].d === B[0].d * 0.5 && B[2].d === B[0].d * 0.3, 'multi shot falloff');
      check(P.max === 120, 'vitality scaling');
      P.inv = 0;
      hurt(10, 'test');
      check(P.hp === 113.5, 'armor scaling');
      P.inv = 0;
      hurt(1000, 'test');
      check(P.hp === 60 && P.lives === 1, 'half health revival');
      S.up = { pow: 5 };
      start();
      run.t = 120;
      spawn(0, { x: 208, y: 0 });
      check(fire(0) === false && !B.length, 'no auto-targeting fresh distant spawns');
      E[0].x = 100;
      P.guns[0] = 5;
      fire(0);
      run.seed = 123;
      hit(E[0], B[0].d, 'test');
      check(E[0].hp > 0 && E[0].hp < E[0].max, 'mid-wave enemy survives upgraded noncrit');
      collect({ kind: 'power', id: 1 });
      check(E[0].hp <= 0, 'screen nuke still clears regular enemies');
      stage = 55;
      S.up = { shield: 5, guard: 5 };
      for (const dodge of [false, true]) {
        start();
        run.t = 28;
        run.seed = 123;
        run.sp = run.raidAt = run.eliteAt = run.lootAt = run.weather = 100;
        flank(run);
        const bulls = E.slice();
        check(bulls.length === 3 && bulls.every((e) => e.wind > 0), 'charge warning');
        for (let tick = 0; tick < 44; tick++) {
          keys.d = dodge && tick >= 11;
          update(1 / 30);
          if (tick === 12) draw();
        }
        keys.d = false;
        if (dodge) check(P.hp === P.max && P.shield === 3, 'sidestep avoids charge');
        else {
          check(P.hp < P.max && P.shield === 1, 'charge pierces barrier');
          const hp = P.hp;
          heal(5, true);
          check(P.hp === hp, 'temporary wound');
          heal(5);
          check(P.hp > hp, 'health pickup while wounded');
          run.blockedAt = 0;
          P.bar = 0;
          update(1 / 30);
          check(P.shield === 2, 'recharge one shield at a time');
        }
      }
      stage = 0;
      S.up = savedSkills;
      S.effectsOff = false;
      home();
      S.pets = [0, 3];
      go('Skills');
      const coins = S.coins;
      $('#upgrade').click();
      check(S.up.pow === 3 && S.coins < coins, 'skill purchase');
      $('.manage').click();
      $('#reset--1').click();
      $('#confirm-reset').click();
      check(!S.up.pow && S.coins === coins + 36, 'skill refund');
      const originalCoins = S.coins;
      S.coins = 79;
      render();
      $('#quantity').click();
      check(quote(0).cost === 79 && quote(0).to === 2, 'affordable MAX');
      $('#upgrade').click();
      check(S.up.pow === 2 && S.coins === 0 && $('#upgrade').disabled, 'insufficient coins');
      $('.manage').click();
      $('#reset-0').click();
      $('.confirm button').click();
      check(S.up.pow === 2 && S.coins === 0, 'cancel refund');
      $('#reset-0').click();
      $('#confirm-reset').click();
      check(!skillLevel(0) && S.coins === 79, 'full cost returned');
      const cost = skillTotals().remaining;
      S.coins = cost;
      render();
      for (let b = 0; b < 3; b++) {
        $('#branch' + b).click();
        for (const i of indices(b)) {
          $('#upgrade-' + i).click();
          $('#upgrade').click();
          check(skillLevel(i) === cap(i) && $('#upgrade').disabled, 'level cap ' + i);
        }
      }
      check(
        S.coins === 0 && skillTotals().levels === 144 && skillTotals().spent === cost,
        'all upgrades',
      );
      check(
        skillArt().every((x) => x >= 2),
        'cosmetic rewards',
      );
      $('.filters').click();
      document.querySelectorAll('dialog .replace')[1].click();
      check(!$('.skill-card'), 'empty filter');
      $('.empty button').click();
      check($('.skill-grid').children.length === 10, 'clear filter');
      $('.stats-link').click();
      check($('dialog[open]').innerText.includes('Maximum HP'), 'combined stats');
      $('dialog[open] header button').click();
      go('Heroes');
      $('.loadout button:last-child').click();
      $('.costumes button:last-child').click();
      $('dialog .primary').click();
      check(S.skin[0] === 4, 'champion outfit');
      go('Skills');
      check(skillView.branch === 2, 'remember tab');
      $('.manage').click();
      $('#reset-1').click();
      $('#confirm-reset').click();
      check(
        skillTotals(1).levels === 0 &&
          skillTotals(0).levels === 47 &&
          skillTotals(2).levels === 50 &&
          !S.skin[0],
        'branch isolation',
      );
      $('.manage').click();
      $('#reset--1').click();
      $('#confirm-reset').click();
      check(S.coins === cost && skillTotals().levels === 0, 'refund every level');
      S.coins = originalCoins;
      S.skillTab = 0;
      go('Town');
      $('#site0').click();
      $('#build-site').click();
      check(built(0) === 1, 'castle');
      go('Heroes');
      menu.querySelectorAll('.unit')[1].click();
      check(S.hero === 0, 'preview only');
      menu.querySelector('.loadout .primary').click();
      check(S.hero === 1, 'equip');
      S.newRoster.h2 = true;
      render();
      check(document.querySelectorAll('.unit')[2].classList.contains('dot'), 'new hero badge');
      inspect(2);
      check(!S.newRoster.h2, 'badge clears on preview');
      inspect(1);
      S.xp[1] = 2400;
      render();
      check($('.caption').innerText.includes('MAX'), 'mastery cap');
      $('.loadout button:last-child').click();
      $('.costumes button:nth-child(2)').click();
      check(!S.skin[1], 'costume preview');
      $('dialog .primary').click();
      check(S.skin[1] === 1, 'apply costume');
      S.pets = [0];
      go('Pals');
      inspect(1);
      $('.loadout button').click();
      check(S.pets[0] === 0, 'no automatic replacement');
      $('dialog .replace').click();
      check(S.pets[0] === 1, 'replace first pal');
      for (let i = 0; i < 10; i++) S.stars[i] = 1;
      inspect(0);
      $('.loadout button').click();
      check(S.pets.join() === '1,0', 'second slot');
      inspect(2);
      $('.loadout button').click();
      document.querySelectorAll('dialog .replace')[1].click();
      check(S.pets.join() === '1,2', 'replace chosen pal only');
      $('.loadout button').click();
      check(S.pets.join() === '1', 'remove pal');
      S.stars = {};
      S.pets = [];
      S.xp = {};
      go('Daily');
      let d = daily();
      for (const [, k, v] of quests) d[k] = v;
      render();
      menu.querySelector('.tile button').click();
      check(Object.keys(d.done).length === 1, 'claim once');
      game = 8;
      start();
      P.inv = 0;
      hurt(12, 'test');
      update(0.01);
      check(mode === 'over', 'hardcore death');
      game = 0;
      stage = 1;
      start();
      run.t = 181;
      update(0.01);
      check(!S.stars[1], 'missed objective');
      game = 1;
      start();
      P.xp = 4;
      choose();
      const rolls = run.reroll;
      const levelBeforeRoll = P.lvl;
      menu.querySelector('.ban-open').click();
      menu.querySelector('.replace').click();
      check(!menu.querySelector('dialog[open]') && run.reroll === rolls, 'cancel ban');
      menu.querySelector('.row button').click();
      check(run.reroll === rolls - 1, 'reroll');
      const ban = pool[0].key;
      menu.querySelector('.ban-open').click();
      menu.querySelector('.ban-choice').click();
      check(
        pool.every((x) => x.key !== ban) && P.lvl === levelBeforeRoll && run.reroll === rolls - 1,
        'ban',
      );
      menu.querySelector('.card').click();
      check(mode === 'play', 'pick');
      start();
      P.guns = { 0: 5, 1: 6, 2: 6, 3: 6 };
      P.pass = { 4: 3, 5: 3, 6: 3 };
      run.ban = skills.map((_, i) => 's' + i).filter((key) => key !== 's2');
      choose();
      check($('.evolves')?.textContent.includes('Evolves Star Shot'), 'evolution preview');
      $('.evolves').click();
      check(P.guns[0] === 6, 'evolution applied');
      P.pass[2] = 3;
      choose();
      const skipCoins = run.coins;
      $('.pick-skip').click();
      check(mode === 'play' && run.coins === skipCoins + 10, 'full build bonus');
      for (let i = 0; i < 60; i++) {
        game = 0;
        stage = i;
        start();
        update(0.03);
        draw();
        if (run.j === 4) {
          run.t = 65;
          update(0.02);
          check(run.boss, 'boss');
          hit(run.boss, 1e8, 'test');
          run.t += 2;
        } else {
          run.cage = true;
          run.elites = 5;
          run.t = 180;
        }
        update(0.01);
        check(S.stars[i] > 0, 'clear ' + i);
      }
      check(stars() >= 90 && unlocked(19), 'star rewards');
      go('Map');
      menu.querySelectorAll('.tile')[5].lastChild.click();
      check(S.starGifts[15], 'star chest');
      go('Modes');
      menu.querySelectorAll('.tile button')[10].click();
      check(game === 10 && stage === 0 && !locked(0) && locked(1), 'Nightmare starts independently');
      S.night[0] = 3;
      home();
      check(stage === 1 && !locked(1) && locked(2), 'continue Nightmare');
      game = 11;
      for (let i = 0; i < 3; i++) {
        start();
        run.t = 4;
        update(0.01);
        check(run.boss.id === 12 + i, 'vault guardian');
        hit(run.boss, 1e8, 'test');
        run.t += 2;
        update(0.01);
        check(S.vault === i + 1, 'vault clear');
      }
      for (let i = 0; i < 13; i++) {
        game = i;
        start();
        for (let j = 0; j < 250; j++) {
          P.inv = 5;
          update(0.04);
          if (mode === 'pick') menu.querySelector('.card')?.click();
          if (mode === 'offer') menu.lastChild.click();
        }
        draw();
        finish(false, 'test');
      }
      game = 1;
      start();
      run.w = 2;
      run.bossAt = 0;
      update(0.03);
      check(run.boss.id === 2, 'initial guardian');
      run.boss.cd = 0;
      run.boss.freeze = 8;
      update(0.03);
      check(run.boss.step === 1, 'frozen boss can still attack');
      hit(run.boss, 1e7, 'test');
      run.bossAt = 0;
      update(0.03);
      check(run.boss.id === 3, 'endless guardian sequence');
      power(2, 5);
      const expiry = run.power[2];
      power(2, 1);
      check(run.power[2] === expiry, 'pal cannot shorten freeze');
      game = 8;
      start();
      P.inv = 0;
      P.xp = P.need;
      bullet(P, 0, 0);
      update(0.03);
      check(mode === 'over' && P.hp === 0, 'lethal projectile beats perk offer');
      game = 1;
      start();
      for (let i = 0; i < 25; i++) {
        E = [];
        spawn(2, { x: 50, y: 0 });
        P.guns = { [i]: 5 };
        P.pass = { [weapons[i][4]]: 1 };
        evolve();
        check(P.guns[i] === 6, 'evolution ' + i);
        fire(i);
        draw();
      }
      for (let i = 0; i < 15; i++) {
        E = [];
        spawn(i, { x: 130, y: 0 }, -1, true);
        for (let j = 0; j < 6; j++) attack(run.boss);
        draw();
      }
      E = [];
      for (let i = 0; i < 100; i++) spawn(i % 35, { x: 160, y: 5 });
      spawn(0, { x: 50, y: 0 }, -1, true);
      check(E.length === 91, 'boss slot');
      for (let i = 0; i < 10; i++) {
        collect({ kind: 'object', id: i });
        if (mode === 'offer') menu.lastChild.click();
      }
      for (let i = 0; i < 9; i++) collect({ kind: 'power', id: i });
      draw();
      return [clear(), count('e'), count('b'), count('m')];
    });
    await frame.evaluate(() => {
      game = 10;
      stage = 58;
      start();
      run.seed = 43;
      run.t = 18;
      update(0.03);
      if (!E.some((e) => e.siege)) throw Error('Missing siege attackers');
      P.inv = 0;
      const hp = P.hp;
      hurt(10, 'test');
      const covered = hp - P.hp;
      P.x = 125;
      P.inv = 0;
      hurt(10, 'test');
      if (hp - covered - P.hp <= covered) throw Error('Castle cover ineffective');
      P.x = 45;
      draw();
      mode = 'simulation';
    });
    await page.screenshot({ path: path.join(require('os').tmpdir(), 'eb-defense.png') });
    console.log(result);
    assert.deepEqual(result, [60, 25, 15, 35]);
    await page.setViewportSize({ width: 320, height: 568 });
    await frame.evaluate(() => {
      const previous = JSON.stringify(S);
      const fits = () => {
        const body = $('.result-body');
        if (
          body.scrollHeight > body.clientHeight ||
          body.scrollWidth > body.clientWidth ||
          $('.result-actions').getBoundingClientRect().bottom > innerHeight
        )
          throw Error('Results overflow');
      };
      game = 0;
      stage = 59;
      start();
      run.t = 180;
      run.kills = 650;
      run.damage = { w0: 750, p2: 250 };
      run.earned = ['Saved Happy', 'New Pal · Pup', 'Power bonus', 'Gold costume'];
      const d = daily();
      for (const [, k, v] of todayQuests()) {
        d[k] = v;
        delete d.done[k];
      }
      finish(true, 'Guardian defeated');
      fits();
      $('.result-detail').click();
      if (!$('dialog').textContent.includes('Pal ·') || !$('dialog').textContent.includes('75%'))
        throw Error('Damage split');
      $('dialog').close();
      const coins = S.coins;
      $('#mission-count').click();
      $('dialog[open] .result-line button').click();
      $('dialog[open] .primary').click();
      if (S.coins !== coins + 300 || mode !== 'over' || !$('dialog[open] .primary').disabled)
        throw Error('Mission rewards');
      $('dialog[open]').close();
      $('.result-primary').click();
      if (mode !== 'play' || stage !== 59 || getComputedStyle(menu).display !== 'none')
        throw Error('Replay');
      finish(false, 'Castle fell');
      fits();
      $('.result-tip').click();
      if (page !== 'Skills' || skillView.selected !== 18) throw Error('Castle advice');
      home();
      stage = 4;
      S.town[0] = 0;
      start();
      finish(true, 'Guardian defeated');
      fits();
      $('.result-primary').click();
      if (page !== 'Town') throw Error('Castle shortcut');
      Object.assign(S, JSON.parse(previous));
      home();
    });
    // Run destructive reset checks only in this disposable browser context.
    await page.setViewportSize({ width: 320, height: 568 });
    await frame.evaluate(() => {
      home();
      S.coins = 321;
      S.mute = S.musicOff = S.effectsOff = S.vibrationOff = true;
      save();
      localStorage.setItem('unrelated', 'keep');
      go('Settings');
      return localStorage.getItem(KEY);
    });
    const tap = (selector) => frame.locator(selector).tap({ timeout: 3000 });
    await frame.evaluate(() => {
      game = 0;
      stage = 0;
      home();
      stage = 0;
      start();
    });
    await tap('#debug-toggle');
    await tap('#debug-freeze');
    for (const [width, height] of [
      [320, 568],
      [360, 640],
      [390, 844],
      [430, 932],
      [667, 375],
    ]) {
      await page.setViewportSize({ width, height });
      assert(
        await frame.evaluate(() =>
          [...debugDock.querySelectorAll('[data-tab]')].every((b) => {
            b.click();
            const grid = debugDock.querySelector('section:not([hidden])');
            return (
              debugDock.scrollWidth <= debugDock.clientWidth &&
              grid.scrollWidth <= grid.clientWidth &&
              (innerWidth > innerHeight || grid.scrollHeight <= grid.clientHeight) &&
              [...debugDock.querySelectorAll('button,select')].every(
                (el) => !el.offsetWidth || el.offsetHeight >= 44,
              )
            );
          }),
        ),
        'debug layout ' + width,
      );
    }
    await page.setViewportSize({ width: 320, height: 568 });
    await tap('[data-tab="0"]');
    const stopped = await frame.evaluate(() => run.t);
    await tap('#debug-step');
    await tap('#debug-god');
    await tap('#debug-speed');
    await tap('#debug-coins');
    await tap('[data-tab="1"]');
    await tap('#debug-elite');
    await tap('#debug-boss');
    assert(
      await frame.evaluate((t) => {
        const hp = P.hp;
        P.inv = 0;
        hurt(999, 'test');
        return (
          run.invincible &&
          run.speed === 2 &&
          run.coins >= 100 &&
          Math.abs(run.t - t - 1 / 30) < 0.0001 &&
          run.boss &&
          P.hp === hp &&
          E.some((e) => e.elite >= 0)
        );
      }, stopped),
    );
    await tap('[data-tab="2"]');
    await frame.locator('#debug-weapon').selectOption('1');
    await tap('#debug-evolve');
    assert(
      await frame.evaluate(() => P.guns[1] === 6 && debugDock.scrollWidth <= debugDock.clientWidth),
    );
    await tap('#debug-toggle');
    await page.waitForTimeout(150);
    assert(await frame.evaluate((t) => run.t > t + 0.04 && !run.frozen, stopped));
    await page.keyboard.press('F2');
    await tap('[data-tab="0"]');
    await tap('#debug-level');
    await frame.locator('.card').first().tap({ timeout: 3000 });
    await tap('[data-tab="3"]');
    await tap('#debug-restart');
    await tap('#debug-restart');
    assert(await frame.evaluate(() => !run.invincible && !run.speed && !run.frozen && debugDock.hidden));
    await frame.evaluate(() => {
      home();
      go('Settings');
    });
    const beforeCancel = await frame.evaluate(() => localStorage.getItem(KEY));
    await tap('#reset-progress');
    assert(await frame.locator('#erase-progress').isDisabled());
    await tap('#cancel-reset');
    assert.equal(await frame.evaluate(() => localStorage.getItem(KEY)), beforeCancel);
    await tap('#reset-progress');
    await tap('#reset-check');
    await tap('#erase-progress');
    await frame.getByText('Let’s go!').waitFor({ timeout: 5000 });
    assert(
      await frame.evaluate(
        () =>
          !S.seen &&
          !S.coins &&
          !S.runs &&
          !stars() &&
          !restored() &&
          !skillTotals().levels &&
          !S.friends &&
          S.mute &&
          S.musicOff &&
          S.effectsOff &&
          S.vibrationOff &&
          localStorage.getItem('unrelated') === 'keep',
      ),
    );
    assert.deepEqual(errors, []);
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
