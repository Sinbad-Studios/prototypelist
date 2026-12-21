// Exercise a full first campaign run at a fixed simulation step.
module.exports = async function balance(page, f) {
  await f.evaluate(() => {
    S.mute = true;
    start();
    mode = 'simulation';
    for (let j = 0; j < 350; j++) {
      keys.d = j < 160;
      keys.s = j >= 160;
      update(0.03);
      if (mode === 'pick') menu.querySelector('.card').click();
    }
    keys.s = keys.d = 0;
    draw();
    mode = 'simulation';
  });
  await page.screenshot({ path: require('path').join(require('os').tmpdir(), 'eb-play.png') });
  return f.evaluate(() => {
    const results = [];
    for (let test = 0; test < 6; test++) {
      game = 0;
      stage = test === 5 ? 4 : test;
      start();
      if (test === 5) {
        S.up.pow = 3;
        S.up.rate = 2;
      }
      for (let j = 0; j < 181 * 30 && mode !== 'over'; j++) {
        const a = j / 55;
        const speed = test === 3 ? 0.18 : 1,
          dx = Math.cos(a) * speed,
          dy = Math.sin(a) * speed;
        jid = 99;
        jx0 = jy0 = 0;
        jx = dx * 42 * U;
        jy = dy * 42 * U;
        if (test === 3 && j === 0) P.y = -42;
        update(1 / 30);
        if (mode === 'pick') {
          const cards = Array.from(menu.querySelectorAll('.card'));
          (
            cards.find((c, i) => pool[i].gun) ||
            cards[0] ||
            menu.querySelector('.row').lastChild
          ).click();
        }
        if (mode === 'offer') menu.lastChild.click();
      }
      results.push([test, run.t | 0, run.kills, P.lvl, run.elites, run.cause, run.castle, build()]);
    }
    home();
    return results;
  });
};
