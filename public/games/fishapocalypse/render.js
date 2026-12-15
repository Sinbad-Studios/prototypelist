/* Canvas presentation for the portrait browser build. */
window.FishView = (canvas) => {
  "use strict";

  const width = 540;
  const height = 960;
  const pixelsPerMeter = 48;
  const backgroundWidth = 12.4 * pixelsPerMeter;
  const backgroundLeft = (width - backgroundWidth) / 2;
  const edgeBlend = 1.5 * pixelsPerMeter;
  const surfaceHorizon = 0.607;
  const harborWaterline = height * 0.48;
  const framesPerSprite = 6;
  const maxBackingScale = 2;
  const context = canvas.getContext("2d", { alpha: false });
  const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  const shotShake = { pistol: 4, shotgun: 8, laser: 0 };
  const impacts = {
    damage: { duration: .18, radius: 12, rays: 4, shake: 2 },
    penalty: { duration: .24, radius: 18, rays: 4, shake: 4 },
    reward: { duration: .3, radius: 23, rays: 8, shake: 5 },
    boss: { duration: .42, radius: 40, rays: 10, shake: 13 },
  };
  const images = {};
  let renderedScene = null;
  // Each row records its sprite key, center, and visible size in 256 px frames.
  // Keep the measured bounds here so file:// and hosted builds use the same scale.
  const rows = {
    fish: [
      ["small_fry_a", 128, 128.5, 204, 163],
      ["small_fry_b", 128, 127, 204, 176],
      ["small_fry_c", 128, 127.5, 202, 189],
      ["small_fry_d", 128, 128.5, 204, 87],
      ["small_fry_e", 128, 127.5, 204, 159],
      ["medium_swimmer_a", 128, 129, 204, 166],
      ["medium_swimmer_b", 128, 128, 204, 190],
      ["medium_swimmer_c", 128, 128, 204, 132],
    ],
    obstacles: [
      ["old_tire", 127.5, 128, 205, 190],
      ["paper_scrap", 127.5, 128.5, 205, 175],
      ["plastic_bag", 128.5, 128, 185, 208],
      ["tin_can", 128, 128, 144, 206],
      ["naval_mine", 128, 128, 204, 198],
      ["reef_wall", 128, 128.5, 204, 171],
      ["rock_shelf", 128, 128.5, 204, 105],
    ],
  };
  const atlas = new Map();
  const waterTints = {
    level_01: "rgba(47, 207, 199, .13)",
    level_02: "rgba(16, 79, 118, .23)",
    level_03: "rgba(27, 42, 94, .39)",
  };
  const environments = {
    frost: { water: "frost-reef", skyTint: "rgba(75,162,222,.79)", floor: "#213e61", edge: "#64adca" },
    glow: { water: "lumen-caves", skyTint: "rgba(62,32,120,.73)", floor: "#271941", edge: "#8769ae" },
  };
  const campaignSprites = [
    "ice_darter", "frostscale", "snowfin", "glacier_ray",
    "prism_fish", "lantern_fish", "ghost_eel", "velvet_ray",
    "tidemaw", "glacierback", "prism_leviathan",
  ];
  const abilityBadges = {
    dash: ["!", "#ffdb7c"], armor: ["◇", "#adf1ff"], dodge: ["↔", "#ffd993"], regen: ["+", "#a3ffcc"],
  };

  const ready = Promise.all([
    loadImage("sky", makeLoop),
    loadImage("underwater", makeLoop),
    loadImage("surface", fadeSurfaceEdges),
    loadImage("harbor-boat"),
    loadImage("hook"),
    loadImage("crownjaw"),
    loadImage("fish", registerAtlas),
    loadImage("obstacles", registerAtlas),
    ...Object.values(environments).map(({ water }) => loadImage(water, makeLoop)),
    ...campaignSprites.map((sprite) => loadImage(sprite)),
  ]);

  new ResizeObserver(resizeCanvas).observe(canvas);
  window.addEventListener("resize", resizeCanvas);

  function resizeCanvas() {
    const displayWidth = Math.round(canvas.getBoundingClientRect().width * window.devicePixelRatio);
    const backingWidth = Math.max(width, Math.min(displayWidth, width * maxBackingScale));
    if (canvas.width === backingWidth) return;
    canvas.width = backingWidth;
    canvas.height = Math.round(height * backingWidth / width);
    if (renderedScene) draw(renderedScene);
  }

  function loadImage(name, prepare = (image) => image) {
    return new Promise((resolve) => {
      const image = new Image();
      image.onload = () => {
        try {
          images[name] = prepare(image, name);
        } catch {
          images[name] = image;
        }
        resolve();
      };
      image.onerror = () => resolve();
      image.src = "media/" + name + ".webp";
    });
  }

  function buffer(w, h) {
    const frame = document.createElement("canvas");
    frame.width = w;
    frame.height = h;
    return frame;
  }

  function makeLoop(image) {
    const overlap = Math.max(1, Math.round(image.height * 0.08));
    const period = image.height - overlap;
    const tile = buffer(image.width, period);
    const seam = buffer(image.width, overlap);
    const seamContext = seam.getContext("2d");
    seamContext.drawImage(image, 0, 0);
    seamContext.globalCompositeOperation = "destination-in";
    const fade = seamContext.createLinearGradient(0, 0, 0, overlap);
    fade.addColorStop(0, "transparent");
    fade.addColorStop(1, "#fff");
    seamContext.fillStyle = fade;
    seamContext.fillRect(0, 0, seam.width, seam.height);

    const tileContext = tile.getContext("2d");
    tileContext.drawImage(image, 0, -overlap);
    tileContext.drawImage(seam, 0, period - overlap);
    return tile;
  }

  function fadeSurfaceEdges(image) {
    const surface = buffer(image.width, image.height);
    const surfaceContext = surface.getContext("2d");
    surfaceContext.drawImage(image, 0, 0);
    surfaceContext.globalCompositeOperation = "destination-in";
    const fade = surfaceContext.createLinearGradient(0, 0, 0, surface.height);
    const margin = (edgeBlend / backgroundWidth) * (surface.width / surface.height);
    fade.addColorStop(0, "transparent");
    fade.addColorStop(margin, "#fff");
    fade.addColorStop(1 - margin, "#fff");
    fade.addColorStop(1, "transparent");
    surfaceContext.fillStyle = fade;
    surfaceContext.fillRect(0, 0, surface.width, surface.height);
    return surface;
  }

  function registerAtlas(image, name) {
    const cell = image.width / framesPerSprite;
    rows[name].forEach(([key, centerX, centerY, spanX, spanY], row) => {
      atlas.set(key, {
        image,
        cell,
        frameY: row * cell,
        spanX,
        spanY,
        centerX,
        centerY,
        fps: name === "fish" ? 10 : (key === "reef_wall" || key === "rock_shelf") ? 4 : 6,
      });
    });
    return image;
  }

  function draw(scene) {
    renderedScene = scene;
    const harbor = scene.phase === "harbor";
    const surfaceY = harbor ? harborWaterline : screenY(0, scene);
    context.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    drawBackdrop(scene, surfaceY);
    if (harbor && images["harbor-boat"]) drawHarborBoat(images["harbor-boat"], surfaceY);
    if (scene.map?.boss && (scene.phase === "descend" || scene.phase === "reel")) drawLairFloor(scene);
    const hookVisible = scene.hookVisible ?? (
      scene.phase === "harbor" || scene.phase === "descend" || scene.phase === "reel"
    );

    if (hookVisible) drawLine(scene, surfaceY);
    for (const item of scene.encounters) drawEncounter(item, scene);
    if (hookVisible) drawHook(scene);
    if (scene.highlight) drawHighlight(scene.highlight, scene);
    for (const effect of scene.effects) drawEffect(effect, scene);
    if (scene.aim) drawAim(scene.aim, scene);
    if (scene.debug) drawHitboxes(scene, hookVisible);
  }

  function screenX(x) {
    return width / 2 + x * pixelsPerMeter;
  }

  function screenY(depth, scene, camera = scene.camera) {
    return height / 2 + (depth - camera) * pixelsPerMeter;
  }

  function drawHitboxes(scene, hookVisible) {
    if (scene.phase !== "descend" && scene.phase !== "reel" && scene.phase !== "shoot") return;
    context.save();
    context.lineWidth = 2;
    for (const item of scene.encounters) {
      const target = (scene.phase === "descend" && item.state === "swim") ||
        (scene.phase === "shoot" && item.state === "airborne" && item.d < 0);
      if (!target) continue;
      const y = screenY(item.d, scene);
      const margin = Math.max(item.hitX, item.hitY) * pixelsPerMeter;
      if (y < -margin || y > height + margin) continue;
      context.strokeStyle = item.kind === "fish" ? "#a4ffdb" : "#ff967f";
      context.beginPath();
      context.ellipse(screenX(item.x), y, item.hitX * pixelsPerMeter, item.hitY * pixelsPerMeter,
        item.angle, 0, 2 * Math.PI);
      context.stroke();
    }
    if (hookVisible) {
      context.strokeStyle = "#fff0b3";
      context.beginPath();
      context.arc(screenX(scene.hookX), screenY(scene.depth, scene), scene.hookRadius * pixelsPerMeter, 0, 2 * Math.PI);
      context.stroke();
    }
    context.restore();
  }

  function drawBackdrop(scene, surfaceY) {
    if (scene.phase !== "shoot" || reducedMotion?.matches) {
      drawBackground(scene, surfaceY);
      return;
    }

    let strength = 0;
    let phase = 0;
    for (const effect of scene.effects) {
      const duration = effect.kind === "boss" ? .3 : .16;
      if (effect.age >= duration) continue;
      const kick = effect.kind === "shot" ? shotShake[effect.weapon] :
        effect.weapon === "laser" && effect.kind !== "boss" ? 0 : impacts[effect.kind]?.shake ?? 0;
      const impulse = kick * (1 - effect.age / duration) ** 2;
      // Pick the strongest impulse so several targets hit by one shell don't stack shake.
      if (impulse > strength) {
        strength = impulse;
        phase = effect.age * 94;
      }
    }

    if (strength === 0) {
      drawBackground(scene, surfaceY);
      return;
    }

    // Recoil moves the backdrop. Fish, hitboxes, and the reticle stay in the input coordinate space.
    const overscan = 1 + 2 * strength / width;
    context.save();
    context.translate(width / 2 + Math.cos(phase) * strength, height / 2 - Math.cos(phase * .7) * strength * .55);
    context.scale(overscan, overscan);
    context.translate(-width / 2, -height / 2);
    drawBackground(scene, surfaceY);
    context.restore();
  }

  function drawBackground(scene, surfaceY) {
    const waterStart = Math.max(0, Math.min(height, surfaceY));
    const surface = images.surface;
    const surfaceHeight = surface ? backgroundWidth * surface.height / surface.width : backgroundWidth;
    const top = surfaceY - surfaceHeight * surfaceHorizon;
    const bottom = top + surfaceHeight;
    const environment = scene.phase === "harbor" ? null : environments[scene.map?.region];
    context.fillStyle = "#fa905e";
    context.fillRect(0, 0, width, waterStart);
    context.fillStyle = "#0d6091";
    context.fillRect(0, waterStart, width, height - waterStart);
    drawLoop(images.sky, top, 0, Math.min(height, top + edgeBlend));
    drawLoop(images[environment?.water] ?? images.underwater, bottom, Math.max(0, bottom - edgeBlend), height);
    if (surface && top < height && bottom > 0) {
      context.drawImage(surface, backgroundLeft, top, backgroundWidth, surfaceHeight);
    }

    if (environment && waterStart > 0) {
      context.fillStyle = environment.skyTint;
      context.fillRect(0, 0, width, waterStart);
    }

    const tint = waterTints[scene.map?.id] ?? scene.map?.tint;
    if (tint && waterStart < height && scene.phase !== "harbor") {
      const fade = context.createLinearGradient(0, surfaceY, 0, surfaceY + 2 * edgeBlend);
      fade.addColorStop(0, "transparent");
      fade.addColorStop(1, tint);
      context.fillStyle = fade;
      context.fillRect(0, waterStart, width, height - waterStart);
    }
  }

  function drawLairFloor(scene) {
    const floor = screenY(scene.map.depth, scene);
    if (floor - 28 > height) return;
    const environment = environments[scene.map.region];
    context.fillStyle = environment?.floor ?? "#182440";
    context.strokeStyle = environment?.edge ?? "#434b6b";
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(0, floor - 28);
    context.bezierCurveTo(width * .18, floor - 43, width * .34, floor + 25, width * .53, floor + 10);
    context.bezierCurveTo(width * .72, floor - 5, width * .85, floor - 28, width, floor - 13);
    context.lineTo(width, height);
    context.lineTo(0, height);
    context.closePath();
    context.fill();
    context.stroke();
  }

  function drawHarborBoat(boat, surfaceY) {
    const boatWidth = 320;
    const boatHeight = boatWidth * boat.height / boat.width;
    const keel = surfaceY + 16;
    context.save();
    context.strokeStyle = "#b9faf3a8";
    context.lineWidth = 2.5;
    context.beginPath();
    context.ellipse(width / 2, keel, 165, 13, 0, 0, Math.PI * 2);
    context.stroke();
    context.drawImage(boat, (width - boatWidth) / 2, keel - boatHeight, boatWidth, boatHeight);
    context.restore();
  }

  function drawLoop(tile, anchor, from, to) {
    if (!tile || from >= to) return;
    const tileHeight = backgroundWidth * tile.height / tile.width;
    const firstY = anchor + Math.floor((from - anchor) / tileHeight) * tileHeight;
    context.save();
    context.beginPath();
    context.rect(0, from, width, to - from);
    context.clip();
    for (let y = firstY; y < to; y += tileHeight) {
      context.drawImage(tile, backgroundLeft, y, backgroundWidth, tileHeight + 0.5);
    }
    context.restore();
  }

  function drawLine(scene, surfaceY) {
    const anchor = screenX(scene.surfaceX ?? 0);
    const endX = screenX(scene.hookX);
    const endY = screenY(scene.depth, scene) - 16;
    if (endY < -24 || surfaceY > height + 32) return;
    context.save();
    context.lineCap = "round";
    context.beginPath();
    context.moveTo(anchor, surfaceY);
    context.lineTo(endX, endY);
    context.strokeStyle = "#27546c";
    context.lineWidth = 4.5;
    context.stroke();
    context.strokeStyle = "#fff0bd";
    context.lineWidth = 2.2;
    context.stroke();
    if (surfaceY >= 0 && surfaceY <= height && scene.phase !== "harbor") {
      context.beginPath();
      context.ellipse(anchor, surfaceY, 12 + Math.sin(scene.time * 3) * 2, 3.5, 0, 0, 2 * Math.PI);
      context.strokeStyle = "rgba(201, 246, 252, .64)";
      context.lineWidth = 1.2;
      context.stroke();
    }
    context.restore();
  }

  function drawHook(scene) {
    const x = screenX(scene.hookX);
    const y = screenY(scene.depth, scene);
    if (y < -35 || y > height + 35) return;
    const hook = images.hook;
    if (hook) {
      const size = 55;
      const scale = size / Math.max(hook.width, hook.height);
      context.drawImage(hook, x - hook.width * scale / 2, y - hook.height * scale / 2,
        hook.width * scale, hook.height * scale);
      return;
    }
    context.save();
    context.translate(x, y);
    context.strokeStyle = "#dce4dc";
    context.lineWidth = 4;
    context.lineCap = "round";
    context.beginPath();
    context.moveTo(0, -20);
    context.lineTo(0, 14);
    context.moveTo(-17, 3);
    context.quadraticCurveTo(-20, 20, 0, 13);
    context.quadraticCurveTo(20, 20, 17, 3);
    context.moveTo(0, 14);
    context.quadraticCurveTo(7, 22, 8, 7);
    context.stroke();
    context.restore();
  }

  function drawEncounter(item, scene) {
    if (item.state === "gone") return;
    const x = screenX(item.x);
    const y = screenY(item.d, scene);
    const size = item.state === "caught" ? 0.7 : 1;
    const w = size * item.width * pixelsPerMeter;
    const h = size * item.height * pixelsPerMeter;
    const extent = Math.max(w, h);
    if (y < -extent || y > height + extent) return;
    const sprite = atlas.get(item.sprite);
    const still = images[item.sprite];
    context.save();
    context.translate(x, y);
    context.rotate(item.angle || 0);
    context.scale(item.facing < 0 ? -1 : 1, 1);
    if (sprite) {
      const frame = ((item.frame ?? Math.floor(scene.time * sprite.fps))
        % framesPerSprite + framesPerSprite) % framesPerSprite;
      const ratio = Math.min(w / sprite.spanX, h / sprite.spanY);
      context.drawImage(sprite.image, frame * sprite.cell, sprite.frameY, sprite.cell, sprite.cell,
        -sprite.centerX * ratio, -sprite.centerY * ratio, sprite.cell * ratio, sprite.cell * ratio);
    } else if (still) {
      const ratio = Math.min(w / still.width, h / still.height);
      const displayWidth = still.width * ratio;
      const displayHeight = still.height * ratio;
      context.drawImage(still, -displayWidth / 2, -displayHeight / 2, displayWidth, displayHeight);
    } else {
      drawFallbackItem(item, w, h);
    }
    context.restore();
    if (item.state === "airborne" && item.kind === "fish" && item.maxHp > 1) {
      drawHealth(item, x, y - h / 2 - 8);
    }
    drawAbilityBadge(item, x + w * .4, y - h * .43);
  }

  function drawAbilityBadge(item, x, y) {
    const badge = abilityBadges[item.ability];
    if (!badge || item.abilitySpent) return;
    const dashing = item.ability === "dash";
    if (dashing ? item.state !== "swim" || !(item.dashWindup > 0 || item.dashRemaining > 0) :
      item.state !== "airborne") return;
    const [symbol, color] = badge;
    context.save();
    context.beginPath();
    context.arc(x, y, 10, 0, Math.PI * 2);
    context.fillStyle = "#17314c";
    context.strokeStyle = color;
    context.lineWidth = 1.5;
    context.fill();
    context.stroke();
    context.fillStyle = color;
    context.font = "900 14px system-ui, sans-serif";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(dashing && item.dashRemaining > 0 ? "»" : symbol, x, y);
    context.restore();
  }

  function drawFallbackItem(item, w, h) {
    if (item.kind === "fish") {
      context.fillStyle = "#fdad5e";
      context.beginPath();
      context.ellipse(0, 0, w / 3, h / 2, 0, 0, Math.PI * 2);
      context.moveTo(-w * 0.22, 0);
      context.lineTo(-w / 2, -h / 2);
      context.lineTo(-w / 2, h / 2);
      context.closePath();
      context.fill();
      context.fillStyle = "#173353";
      context.beginPath();
      context.arc(w * 0.19, -h * 0.12, 2.3, 0, Math.PI * 2);
      context.fill();
      return;
    }

    context.fillStyle = item.kind === "trash" ? "#d2c594" : "#415873";
    context.beginPath();
    context.roundRect(-w / 2, -h / 2, w, h, Math.min(7, h / 4));
    context.fill();
  }

  function drawHealth(item, x, y) {
    const barWidth = item.boss ? 104 : 29;
    const barHeight = item.boss ? 6 : 3;
    context.fillStyle = "#143248";
    context.fillRect(x - barWidth / 2 - 1, y - 1, barWidth + 2, barHeight + 2);
    context.fillStyle = "#e99f39";
    context.fillRect(x - barWidth / 2, y, barWidth * item.hp / item.maxHp, barHeight);
  }

  function drawHighlight(item, scene) {
    const x = screenX(item.x);
    const y = screenY(item.d, scene);
    const radius = Math.max(item.width, item.height) * pixelsPerMeter / 2 + 12;
    context.save();
    context.lineWidth = 2.5;
    context.strokeStyle = "#ffe186";
    context.shadowColor = "#fdb75a";
    context.shadowBlur = 10;
    context.setLineDash([8, 6]);
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.stroke();
    context.restore();
  }

  function drawAim(aim, scene) {
    const x = screenX(aim.x);
    const y = screenY(aim.d, scene);
    context.save();
    if (aim.laser) {
      context.strokeStyle = "rgba(119, 252, 214, .66)";
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(width / 2, height);
      context.lineTo(x, y);
      context.stroke();
    }

    const radius = aim.radius > 0 ? Math.max(10, aim.radius * pixelsPerMeter) : 10;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    for (let i = 0; i < 4; i++) {
      const angle = i * Math.PI / 2;
      const ux = Math.cos(angle);
      const uy = Math.sin(angle);
      context.moveTo(x + ux * (radius - 3), y + uy * (radius - 3));
      context.lineTo(x + ux * (radius + 5), y + uy * (radius + 5));
    }
    context.strokeStyle = "#142b43";
    context.lineWidth = 3.2;
    context.stroke();
    context.strokeStyle = aim.laser ? "#a5ffdf" : "#fff4c9";
    context.lineWidth = 1.35;
    context.stroke();
    context.restore();
  }

  function drawShot(effect, x, y) {
    if (reducedMotion?.matches) return;
    const laser = effect.weapon === "laser";
    const shotgun = effect.weapon === "shotgun";
    const lifetime = laser ? .095 : shotgun ? .44 : .32;
    if (effect.age >= lifetime) return;

    const originX = width * (laser ? .5 : .88);
    const originY = height - (laser ? 0 : 24);
    const dx = x - originX;
    const dy = y - originY;
    context.save();
    context.lineCap = "round";
    if (laser) {
      drawLaserPulse(originX, originY, x, y, effect.age / lifetime, effect.boosted);
    } else {
      const angle = Math.atan2(dy, dx);
      drawPelletTrails(effect, originX, originY, dx, dy, angle, shotgun);
      context.translate(originX, originY);
      context.rotate(angle);
      drawMuzzleBurst(effect.age, lifetime, shotgun, effect.boosted);
    }
    context.restore();
  }

  function drawLaserPulse(originX, originY, x, y, progress, boosted) {
    context.globalAlpha = (1 - progress) * .32;
    context.beginPath();
    context.moveTo(originX, originY);
    context.lineTo(x, y);
    context.strokeStyle = "#42f4d6";
    context.lineWidth = (boosted ? 24 : 15) + progress * 6;
    context.stroke();
    context.globalAlpha = (1 - progress) * .9;
    context.strokeStyle = "#1aafaa";
    context.lineWidth = boosted ? 9 : 6;
    context.stroke();
    context.strokeStyle = "#e9fff2";
    context.lineWidth = boosted ? 4 : 2.8;
    context.stroke();

    context.beginPath();
    context.arc(x, y, 7 + progress * (boosted ? 26 : 16), 0, Math.PI * 2);
    context.strokeStyle = "#cefff0";
    context.lineWidth = 2.5;
    context.stroke();
  }

  function drawPelletTrails(effect, originX, originY, dx, dy, angle, shotgun) {
    const progress = effect.age / (shotgun ? .19 : .15);
    if (progress >= 1) return;
    const offsets = shotgun ? [-27, -9, 9, 27] : [0];
    const acrossX = -Math.sin(angle);
    const acrossY = Math.cos(angle);
    context.globalAlpha = (1 - progress) * .88;
    context.beginPath();
    for (const offset of offsets) {
      const pelletX = dx + acrossX * offset;
      const pelletY = dy + acrossY * offset;
      const tail = .18 + progress * .6 + Math.abs(offset) * .002;
      context.moveTo(originX + pelletX * tail, originY + pelletY * tail);
      context.lineTo(originX + pelletX, originY + pelletY);
    }
    context.strokeStyle = "#b85a38";
    context.lineWidth = effect.boosted ? 6 : shotgun ? 4 : 3.6;
    context.stroke();
    context.strokeStyle = "#fff0ac";
    context.lineWidth = effect.boosted ? 3.4 : 2;
    context.stroke();
  }

  function drawMuzzleBurst(age, lifetime, shotgun, boosted) {
    if (age > .045) {
      const drift = (age - .045) / (lifetime - .045);
      context.globalAlpha = (shotgun ? .46 : .28) * (1 - drift) ** 2;
      context.fillStyle = "#c8e2df";
      for (let puff = 0; puff < (shotgun ? 4 : 2); puff++) {
        const x = 7 + puff * 6 + drift * 39;
        const y = (puff % 2 ? -1 : 1) * (puff + 1) * (2 + drift * 5);
        context.beginPath();
        context.ellipse(x, y, 8 + drift * 12, 6 + drift * 9, 0, 0, Math.PI * 2);
        context.fill();
      }
    }

    const flash = age / .115;
    if (flash < 1) {
      const size = (boosted ? 27 : shotgun ? 24 : 17) * (1 + flash * .25);
      context.globalAlpha = 1 - flash;
      context.fillStyle = "#ff9a47";
      context.beginPath();
      context.moveTo(size * 1.65, 0);
      context.lineTo(size * .65, -size * .31);
      context.lineTo(size * .37, -size * .86);
      context.lineTo(0, -size * .36);
      context.lineTo(-size * .52, 0);
      context.lineTo(0, size * .35);
      context.lineTo(size * .36, size * .85);
      context.lineTo(size * .66, size * .3);
      context.closePath();
      context.fill();
      context.fillStyle = "#fff8ce";
      context.beginPath();
      context.ellipse(size * .36, 0, size * .72, size * .28, 0, 0, Math.PI * 2);
      context.fill();
    }

    const spark = age / .24;
    if (spark >= 1) return;
    const count = shotgun || boosted ? 8 : 5;
    context.beginPath();
    context.globalAlpha = (1 - spark) * .88;
    context.lineWidth = 2.6;
    context.strokeStyle = "#fff0a3";
    for (let i = 0; i < count; i++) {
      const angle = (i / (count - 1) - .5) * (shotgun ? 2 : 1.6);
      const distance = 13 + spark * (36 + i % 3 * 11);
      const length = 4 + i % 3 * 2;
      const vx = Math.cos(angle);
      const vy = Math.sin(angle);
      context.moveTo(vx * distance, vy * distance);
      context.lineTo(vx * (distance + length), vy * (distance + length));
    }
    context.stroke();
  }

  function drawImpact(effect, style, x, y) {
    const progress = effect.age / style.duration;
    if (progress >= 1) return;

    const motion = !reducedMotion?.matches;
    const spread = motion ? progress : .2;
    const radius = style.radius * (.55 + spread);
    const rays = motion ? style.rays : 4;
    context.save();
    context.globalAlpha = 1 - progress;
    context.lineCap = "round";
    context.beginPath();
    for (let ray = 0; ray < rays; ray++) {
      const angle = ray * 2 * Math.PI / rays + (effect.kind === "penalty" ? 0 : Math.PI / 4);
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      context.moveTo(x + cos * radius * .48, y + sin * radius * .48);
      context.lineTo(x + cos * radius, y + sin * radius);
    }
    if (motion && (effect.kind === "reward" || effect.kind === "boss")) {
      context.moveTo(x + radius * 1.2, y);
      context.arc(x, y, radius * 1.2, 0, Math.PI * 2);
    }
    context.lineWidth = 4.5;
    context.strokeStyle = "#193a4c";
    context.stroke();
    context.lineWidth = 2.2;
    context.strokeStyle = effect.color;
    context.stroke();
    if (motion && effect.kind === "penalty") drawTrashChips(style, x, y, progress);
    context.restore();
  }

  function drawTrashChips(style, x, y, progress) {
    const count = 5;
    context.globalAlpha = (1 - progress) * .9;
    context.fillStyle = "#f3a482";
    context.strokeStyle = "#724b45";
    context.lineWidth = 1.75;
    for (let i = 0; i < count; i++) {
      const angle = (i + .35) * 2 * Math.PI / count;
      const distance = style.radius * (.65 + progress * (1.3 + i % 3 * .28));
      const px = x + Math.cos(angle) * distance;
      const py = y + Math.sin(angle) * distance + 24 * progress ** 2;
      const size = (i % 3 + 3) * (1 - progress * .45);
      context.beginPath();
      context.moveTo(px - size, py);
      context.lineTo(px + size * .4, py - size);
      context.lineTo(px + size, py + size * .55);
      context.closePath();
      context.fill();
      context.stroke();
    }
  }

  function drawFishBurst(effect, x, y) {
    const boss = effect.kind === "boss";
    const progress = effect.age / (boss ? .53 : .5);
    if (progress >= 1) return;

    const count = boss ? 30 : 18;
    const spread = (boss ? 112 : 72) * (1 - (1 - progress) ** 2);
    // Stagger the directions and speeds so nearby fish produce distinct bursts.
    const phase = effect.x * 1.4 + effect.d * .3;
    context.save();
    context.globalAlpha = 1 - progress ** 3;
    context.lineWidth = 1.8;
    for (let index = 0; index < count; index++) {
      const coin = index % 3 === 0;
      const angle = phase + index * 2.4;
      const distance = 11 + spread * (.55 + index % 5 * .135);
      const px = x + Math.cos(angle) * distance;
      const py = y + Math.sin(angle) * distance * .8 + 29 * progress ** 2;
      const size = (coin ? 6.8 : 4.8 + index % 4) * (boss ? 1.23 : 1) * (1 - progress * .35);
      const flip = Math.abs(Math.cos(index + progress * 9));
      context.beginPath();
      context.ellipse(px, py, size * (.35 + flip * .45), size, angle + progress * 4, 0, Math.PI * 2);
      context.fillStyle = coin ? "#ffda67" : index % 2 ? "#63d9d5" : "#9cb9f8";
      context.strokeStyle = coin ? "#ac5e2d" : "#285978";
      context.fill();
      context.stroke();
      if (coin) {
        context.beginPath();
        context.arc(px - size * .12, py - size * .22, size * .22, 0, Math.PI * 2);
        context.fillStyle = "#fff2b3";
        context.fill();
      }
    }
    context.restore();
  }

  function drawEffect(effect, scene) {
    if (effect.kind === "damage" && effect.target.state === "gone") return;
    const position = effect.target?.state === "airborne" ? effect.target : effect;
    const x = screenX(position.x);
    // A defeat burst stays at the point of impact when the camera picks its next target.
    const y = screenY(position.d, scene, effect.cameraAtDefeat ?? scene.camera);
    if (effect.kind === "shot") {
      drawShot(effect, x, y);
      return;
    }
    if (!reducedMotion?.matches && (effect.kind === "reward" || effect.kind === "boss")) drawFishBurst(effect, x, y);
    const impact = impacts[effect.kind];
    if (impact) drawImpact(effect, impact, x, y);
    if (!effect.text) return;

    context.save();
    context.globalAlpha = Math.max(0, 1 - effect.age / .8);
    const size = effect.kind === "boss" ? 32 : effect.kind === "reward" ? 27 : 24;
    context.font = `900 ${size}px 'Trebuchet MS', system-ui, sans-serif`;
    context.textAlign = "center";
    context.lineJoin = "round";
    context.lineWidth = 4;
    context.strokeStyle = "#142237";
    context.fillStyle = effect.color ?? "#ffe18c";
    const rise = reducedMotion?.matches ? 0 : effect.age * 44;
    const offset = (effect.kind === "damage" ? effect.target.height * pixelsPerMeter / 2 + 18 :
      impact ? impact.radius + 9 : 15) + rise;
    context.strokeText(effect.text, x, y - offset);
    context.fillText(effect.text, x, y - offset);
    context.restore();
  }

  return { draw, ready };
};
