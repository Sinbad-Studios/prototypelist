/* Canvas presentation for the portrait browser build. */
window.FishView = (canvas) => {
  "use strict";

  const width = 540;
  const height = 960;
  const pixelsPerMeter = 48;
  const backgroundWidth = 12.4 * pixelsPerMeter;
  const backgroundLeft = (width - backgroundWidth) / 2;
  const edgeBlend = 1.5 * pixelsPerMeter;
  // The near wave crosses the sunrise illustration at row 1080 of 1536.
  const surfaceHorizon = 1080 / 1536;
  const harborWaterline = height * 0.48;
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
  // Fish sheets contain three aligned layers per row (tail, body, near fin).
  // Visible size and joint coordinates are measured in source pixels, so the
  // renderer never needs to read pixels from a file:// canvas at runtime.
  const atlas = {
    small_fry_a: ["fish", 0, 222, 136, 107, 142, 169, 140, 208, 126],
    small_fry_b: ["fish", 1, 223, 156, 78, 138, 152, 140, 189, 121],
    small_fry_c: ["fish", 2, 223, 153, 80, 134, 157, 138, 206, 123],
    small_fry_d: ["fish", 3, 224, 105, 85, 132, 181, 140, 212, 122],
    small_fry_e: ["fish", 4, 222, 121, 87, 144, 188, 145, 216, 131],
    medium_swimmer_a: ["fish", 5, 223, 128, 80, 140, 131, 142, 229, 97],
    medium_swimmer_b: ["fish", 6, 224, 138, 91, 149, 169, 152, 207, 137],
    medium_swimmer_c: ["fish", 7, 222, 124, 89, 135, 165, 140, 207, 118],
    ice_darter: ["ice_darter", 0, 224, 90, 92, 133, 177, 137, 159, 122],
    frostscale: ["frostscale", 0, 223, 166, 73, 142, 168, 148, 151, 116],
    snowfin: ["snowfin", 0, 223, 160, 84, 139, 176, 147, 159, 125],
    glacier_ray: ["glacier_ray", 0, 223, 166, 89, 150, 178, 142, 142, 111],
    prism_fish: ["prism_fish", 0, 224, 138, 92, 145, 180, 149, 159, 110],
    lantern_fish: ["lantern_fish", 0, 224, 150, 82, 142, 156, 145, 229, 86],
    ghost_eel: ["ghost_eel", 0, 224, 104, 83, 137, 189, 139, 213, 116],
    velvet_ray: ["velvet_ray", 0, 223, 177, 89, 136, 171, 132, 151, 144],
    crownjaw: ["bosses", 0, 448, 256, 180, 269, 306, 278, 424, 158],
    tidemaw: ["bosses", 1, 448, 258, 178, 270, 327, 278, 314, 161],
    glacierback: ["bosses", 2, 448, 261, 185, 278, 332, 284, 305, 177],
    prism_leviathan: ["bosses", 3, 448, 265, 183, 270, 352, 288, 290, 268],
    old_tire: ["obstacles", 0, 330, 319],
    paper_scrap: ["obstacles", 1, 350, 235],
    plastic_bag: ["obstacles", 2, 325, 350],
    tin_can: ["obstacles", 3, 291, 350],
    naval_mine: ["obstacles", 4, 350, 328],
    reef_wall: ["obstacles", 5, 350, 282],
    rock_shelf: ["obstacles", 6, 350, 176],
  };
  const sheets = new Set(Object.values(atlas).map(([name]) => name));
  const waterTints = {
    level_01: "rgba(47, 207, 199, .13)",
    level_02: "rgba(16, 79, 118, .23)",
    level_03: "rgba(27, 42, 94, .39)",
  };
  const environments = {
    frost: { water: "frost-reef", sky: ["#317bc0", "#75ceec", "#ffedc2"], skyTint: "#428bd0a6", floor: "#213e61", edge: "#64adca" },
    glow: { water: "lumen-caves", sky: ["#241b67", "#6562c2", "#ff9c95"], skyTint: "#41277db0", floor: "#271941", edge: "#8769ae" },
  };
  const abilityBadges = {
    dash: ["!", "#ffdb7c"], armor: ["◇", "#adf1ff"], dodge: ["↔", "#ffd993"], regen: ["+", "#a3ffcc"],
  };

  const ready = Promise.all([
    loadImage("coral-shoals", makeLoop),
    loadImage("sunrise-bay", fadeSurfaceEdges),
    loadImage("golden-sky"),
    loadImage("harbor-boat"),
    loadImage("hook"),
    ...[...sheets].map((name) => loadImage(name)),
    ...Object.values(environments).map(({ water }) => loadImage(water, makeLoop)),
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
      const version = name === "harbor-boat" || name === "hook" ? "?v=skipper" : sheets.has(name) ? "?v=painted" : "";
      image.src = "media/" + name + ".webp" + version;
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



  function draw(scene) {
    renderedScene = scene;
    const harbor = scene.phase === "harbor";
    const surfaceY = harbor ? harborWaterline : screenY(0, scene);
    context.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    drawBackdrop(scene, surfaceY);
    if (scene.map?.boss && (scene.phase === "descend" || scene.phase === "reel")) drawLairFloor(scene);
    const hookVisible = scene.hookVisible ?? (
      scene.phase === "harbor" || scene.phase === "descend" || scene.phase === "reel"
    );

    if ((harbor || hookVisible) && surfaceY > -20 && images["harbor-boat"]) {
      drawBoat(images["harbor-boat"], surfaceY, scene);
    }
    const angle = hookVisible ? hookAngle(scene) : 0;
    if (hookVisible) drawLine(scene, surfaceY, angle);
    for (const item of scene.encounters) drawEncounter(item, scene);
    if (hookVisible) drawHook(scene, angle);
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
    const surface = images["sunrise-bay"];
    const surfaceHeight = surface ? backgroundWidth * surface.height / surface.width : backgroundWidth;
    const top = surfaceY - surfaceHeight * surfaceHorizon;
    const bottom = top + surfaceHeight;
    const environment = scene.phase === "harbor" ? null : environments[scene.map?.region];
    const time = reducedMotion?.matches ? 0 : scene.time;
    if (waterStart) drawSky(environment, top, time);
    context.fillStyle = "#0d6091";
    context.fillRect(0, waterStart, width, height - waterStart);
    // The reef is well behind the playable lane. Scroll it more slowly than the fish.
    const anchor = bottom - Math.min(0, surfaceY) * .64;
    drawLoop(images[environment?.water ?? "coral-shoals"], anchor, Math.max(0, bottom - edgeBlend), height);
    if (surface && top < height && bottom > 0) {
      context.drawImage(surface, 0, top, width, surfaceHeight);
      if (environment && waterStart > 0) {
        const wash = context.createLinearGradient(0, top, 0, surfaceY + 50);
        wash.addColorStop(0, "transparent");
        wash.addColorStop(.15, environment.skyTint);
        wash.addColorStop(.93, environment.skyTint);
        wash.addColorStop(1, "transparent");
        context.fillStyle = wash;
        context.fillRect(0, top, width, surfaceY + 50 - top);
      }
    }

    const tint = waterTints[scene.map?.id] ?? scene.map?.tint;
    if (tint && waterStart < height && scene.phase !== "harbor") {
      const fade = context.createLinearGradient(0, surfaceY, 0, surfaceY + 2 * edgeBlend);
      fade.addColorStop(0, "transparent");
      fade.addColorStop(1, tint);
      context.fillStyle = fade;
      context.fillRect(0, waterStart, width, height - waterStart);
    }
    if (waterStart < height) drawWater(scene, waterStart, time);
  }

  function drawSky(environment, top, time) {
    const clouds = images["golden-sky"];
    if (top <= -edgeBlend && images["sunrise-bay"]) return;
    context.save();
    const drift = reducedMotion?.matches ? 0 : Math.min(160, Math.max(0, top * .025));
    if (clouds) {
      context.drawImage(clouds, -18 + Math.sin(time * .17) * 16, drift - 160, width + 36, height + 160);
    }
    if (environment || !clouds) {
      const colors = environment?.sky ?? ["#557fc6", "#f88c78", "#ffdc80"];
      const sky = context.createLinearGradient(0, 0, 0, height);
      sky.addColorStop(0, colors[0]);
      sky.addColorStop(.6, colors[1]);
      sky.addColorStop(1, colors[2]);
      context.globalAlpha = !clouds ? 1 : environment === environments.glow ? .76 : .63;
      context.fillStyle = sky;
      context.fillRect(0, 0, width, height);
    }
    if (environment === environments.glow) {
      for (let i = 0; i < 42; i++) {
        const x = (i * 149) % width;
        const y = (i * 317 + drift) % height;
        context.fillStyle = "#f8ecff";
        context.globalAlpha = .53 + .35 * Math.sin(time * 2 + i);
        context.fillRect(x, y, i % 3 + 1, i % 3 + 1);
      }
    }
    context.restore();
  }

  function drawWater(scene, waterStart, time) {
    const glow = scene.phase !== "harbor" && scene.map?.region === "glow";
    const depth = scene.phase === "harbor" ? 0 : Math.max(0, Math.min(1, scene.camera / scene.map.depth));
    context.save();
    context.beginPath();
    context.rect(0, waterStart, width, height - waterStart);
    context.clip();
    const shade = context.createLinearGradient(0, waterStart, 0, height);
    shade.addColorStop(0, "rgba(4,32,74," + depth * .24 + ")");
    shade.addColorStop(1, "rgba(3,20,58," + (.2 + depth * .3) + ")");
    context.fillStyle = shade;
    context.fillRect(0, waterStart, width, height - waterStart);
    const light = context.createLinearGradient(0, waterStart, 0, height);
    light.addColorStop(0, glow ? "#83fffa3b" : "#ddffff4d");
    light.addColorStop(1, "#c5ffff00");
    context.fillStyle = light;
    for (let i = 0; i < 5; i++) {
      const x = 50 + i * 115 + Math.sin(time * .39 + i * 8) * 48;
      const slope = (x - width * .34) * .7;
      context.globalAlpha = (.32 + .2 * Math.sin(time * .64 + i)) * (1 - depth * .8);
      context.beginPath();
      context.moveTo(x, waterStart);
      context.lineTo(x + 12 + i % 2 * 28, waterStart);
      context.lineTo(x + slope + 100, height);
      context.lineTo(x + slope, height);
      context.fill();
    }
    if (!reducedMotion?.matches) {
      for (let i = 0; i < 32; i++) {
        const x = (i * 157 % width) + Math.sin(i + time * .87) * 13;
        const drift = scene.camera * (18 + i % 3 * 8) + time * (15 + i % 5 * 5);
        const period = height + 24;
        const y = height + 12 - (i * 311 + drift + period) % period;
        if (y < waterStart) continue;
        context.globalAlpha = .44 + Math.sin(i * 23 + time * 1.8) * .22;
        bubble(x, y, 1.5 + i % 5, glow ? "#a3fff8" : "#edffff");
      }
    }
    context.restore();
  }

  function bubble(x, y, r, color) {
    context.strokeStyle = color;
    context.fillStyle = color;
    context.lineWidth = 1;
    context.beginPath();
    context.arc(x, y, r, 0, Math.PI * 2);
    context.stroke();
    context.beginPath();
    context.arc(x - r * .35, y - r * .37, r * .26, 0, Math.PI * 2);
    context.fill();
  }

  function drawLairFloor(scene) {
    const floor = screenY(scene.map.depth, scene);
    if (floor - 28 > height) return;
    const environment = environments[scene.map.region];
    const edge = environment?.edge ?? "#66a7b1";
    const gradient = context.createLinearGradient(0, floor - 42, 0, floor + 270);
    gradient.addColorStop(0, edge);
    gradient.addColorStop(.29, environment?.floor ?? "#182440");
    gradient.addColorStop(1, "#090f2e");
    context.fillStyle = gradient;
    context.strokeStyle = edge;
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
    // Offset shelves and illuminated facets below the playable floor.
    for (let i = 0; i < 28; i++) {
      const x = (i * 179) % (width + 100) - 42;
      const y = floor + 55 + i * 14 - Math.abs(x - width / 2) * .18;
      const size = 23 + (i * 47) % 68;
      context.fillStyle = edge;
      context.globalAlpha = .32;
      context.beginPath();
      context.ellipse(x, y, size, size * .42, Math.sin(i) * .22, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = "#070e27";
      context.globalAlpha = .66;
      context.beginPath();
      context.ellipse(x, y + 6, size, size * .43, Math.sin(i) * .22, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
  }

  // All seven painted parts share a sheet. Pivots are in sheet pixels.
  function drawSkipper(sheet, crank, time) {
    const lean = .062 * Math.cos(crank) + .018 * Math.sin(time * 2);
    context.save();
    context.translate(-41, -46);
    context.rotate(lean);
    context.drawImage(sheet, 400, 12, 338, 332, -34, -75, 84.5, 83);
    context.save();
    context.translate(0, -69);
    context.rotate(.045 * Math.sin(time * 2.6) - lean * .55);
    context.drawImage(sheet, 22, 8, 364, 296, -54, -69, 105.56, 85.84);
    glint(-24, -52, 7 * Math.max(0, Math.sin(time * 2)) ** 10);
    context.restore();
    context.restore();

    // Mirror the drum so its drive wheel is closest to the skipper.
    context.save();
    context.translate(22, -86);
    context.scale(-.3, .3);
    context.drawImage(sheet, 44, 762, 368, 250, -273, -114, 368, 250);
    context.restore();

    const handX = 22 + 19 * Math.cos(crank);
    const handY = -86 + 19 * Math.sin(crank);
    context.lineCap = "round";
    context.beginPath();
    context.moveTo(22, -86);
    context.lineTo(handX, handY);
    context.strokeStyle = "#103c4b";
    context.lineWidth = 9;
    context.stroke();
    context.strokeStyle = "#ffbc3d";
    context.lineWidth = 5;
    context.stroke();

    // Two equal arm segments. Solve for the lower elbow so the grip stays
    // on the handle while the shoulder moves with the coat.
    const shoulderX = -41 - 18 * Math.cos(lean) + 50 * Math.sin(lean);
    const shoulderY = -46 - 18 * Math.sin(lean) - 50 * Math.cos(lean);
    const dx = handX - shoulderX;
    const dy = handY - shoulderY;
    const bend = Math.acos(Math.min(1, Math.hypot(dx, dy) / 104));
    const reach = Math.atan2(dy, dx);
    context.save();
    context.translate(shoulderX, shoulderY);
    context.rotate(reach + bend - .14);
    context.drawImage(sheet, 54, 334, 254, 168, -15, -18.9, 76.2, 50.4);
    context.restore();
    context.save();
    context.translate(handX, handY);
    context.rotate(reach - bend);
    context.drawImage(sheet, 396, 356, 324, 124, -64, -19, 90, 34.45);
    context.restore();
  }

  function drawBoat(sheet, surfaceY, scene) {
    const time = reducedMotion?.matches ? 0 : scene.time;
    const harbor = scene.phase === "harbor";
    const scale = harbor ? 1 : .66;
    const crank = time * 2.3 + (harbor || reducedMotion?.matches ? 0 : scene.depth * .48);
    context.save();
    context.translate(screenX(scene.surfaceX ?? 0), surfaceY + scale * (7 + Math.sin(time * 1.83) * 4));
    context.scale(scale, scale);
    context.fillStyle = "#054a6887";
    context.beginPath();
    context.ellipse(0, 0, 133, 11, 0, 0, Math.PI * 2);
    context.fill();
    for (let i = 0; i < 3; i++) {
      const p = (time * .43 + i / 3) % 1;
      context.strokeStyle = "#f6ffed";
      context.globalAlpha = .87 * (1 - p);
      context.lineWidth = 3 - p * 2;
      context.beginPath();
      context.ellipse(0, 0, 126 + p * 90, 8 + p * 23, 0, .25, 2.87);
      context.stroke();
    }
    context.globalAlpha = 1;
    context.rotate(Math.sin(time * 1.6) * .03);
    // The cloth swings around its ties while the post stays planted.
    context.save();
    context.translate(-119, -91);
    context.rotate(.1 * Math.sin(time * 4) + .05 * Math.sin(time * 7));
    context.drawImage(sheet, 430, 772, 241, 234, -77, -31, 77.12, 74.88);
    context.restore();
    context.drawImage(sheet, 668, 772, 48, 234, -120, -122, 15.36, 74.88);
    drawSkipper(sheet, crank, time);
    context.drawImage(sheet, 10, 526, 756, 210, -170, -91, 340, 94.44);
    glint(119, -65, 8 * Math.max(0, Math.sin(time * 2.5)) ** 7);
    for (let i = 0; i < 9; i++) {
      const x = (i % 2 ? 1 : -1) * (135 + (i * 23) % 115);
      glint(x, (i * 79) % 44 - 20, Math.max(0, Math.sin(time * 2.5 + i * 31)) ** 4 * 7);
    }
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

  function hookAngle(scene) {
    if (reducedMotion?.matches) return 0;
    const reel = scene.phase === "reel";
    const tilt = reel ? .045 * Math.sin(scene.time * 11) : (scene.hookLean || 0) * .2;
    return tilt + .085 * Math.sin(scene.time * 3.2);
  }

  function drawLine(scene, surfaceY, angle) {
    const anchor = screenX(scene.surfaceX ?? 0);
    // Follow the painted eye as the hook rotates about the collision center.
    const endX = screenX(scene.hookX) + Math.sin(angle) * 18;
    const endY = screenY(scene.depth, scene) - Math.cos(angle) * 18;
    const time = reducedMotion?.matches ? 0 : scene.time;
    if (endY < -24 || surfaceY > height + 32) return;
    context.save();
    context.lineCap = "round";
    context.beginPath();
    context.moveTo(anchor, surfaceY - 34);
    if (endY > surfaceY + 9) context.lineTo(anchor, surfaceY + 9);
    context.lineTo(endX, endY);
    context.strokeStyle = "#27546c";
    context.lineWidth = 4.5;
    context.stroke();
    context.strokeStyle = "#fff0bd";
    context.lineWidth = 2.2;
    context.stroke();
    if (surfaceY >= 0 && surfaceY <= height && scene.phase !== "harbor" && endY > surfaceY + 9) {
      context.beginPath();
      context.ellipse(anchor, surfaceY + 9, 12 + Math.sin(time * 3) * 2, 3.5, 0, 0, 2 * Math.PI);
      context.strokeStyle = "rgba(201, 246, 252, .64)";
      context.lineWidth = 1.2;
      context.stroke();
    }
    context.restore();
  }

  function drawHook(scene, angle) {
    const x = screenX(scene.hookX);
    const y = screenY(scene.depth, scene);
    if (y < -35 || y > height + 35) return;
    const hook = images.hook;
    context.save();
    const light = context.createRadialGradient(x, y, 10, x, y, 45);
    light.addColorStop(0, scene.shielded ? "#5effe798" : "#ffde7459");
    light.addColorStop(1, "#ffeda000");
    context.fillStyle = light;
    context.fillRect(x - 45, y - 45, 90, 90);
    if (scene.shielded) {
      context.lineWidth = 2.5;
      context.strokeStyle = "#89fff6";
      context.beginPath();
      context.arc(x, y, 34, 0, Math.PI * 2);
      context.stroke();
      context.lineWidth = 4;
      context.strokeStyle = "white";
      context.beginPath();
      context.arc(x, y, 28, 3.7, 4.25);
      context.stroke();
    }
    context.restore();
    if (hook) {
      context.save();
      context.translate(x, y);
      const moving = !reducedMotion?.matches;
      if (moving && scene.depth > 2) {
        const reel = scene.phase === "reel";
        context.save();
        if (reel) context.rotate(Math.PI);
        drawBubbles(-14, -5, scene.time * (reel ? 3 : 1.4), .62);
        drawBubbles(17, -1, scene.time * (reel ? 3 : 1.4) + .42, .46);
        context.restore();
      }
      context.rotate(angle);
      context.drawImage(hook, -28, -28, 56, 56);
      if (moving) {
        glint(-19, 9, 7 * Math.max(0, Math.sin(scene.time * 3)) ** 10);
        glint(18, 7, 6 * Math.max(0, Math.sin(scene.time * 3 - .9)) ** 10);
      }
      context.restore();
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
    const sprite = atlas[item.sprite];
    const image = sprite && images[sprite[0]];
    const time = reducedMotion?.matches ? 0 : scene.time;
    context.save();
    context.translate(x, y);
    if (item.boss && item.state === "swim") {
      const color = item.sprite === "glacierback" ? "#69eaff" :
        item.sprite === "prism_leviathan" ? "#ec7aff" : "#ffae54";
      glowAt(0, 0, w * (.76 + .045 * Math.sin(time * 3)), color);
    }
    context.rotate(item.angle || 0);
    context.scale(item.facing < 0 ? -1 : 1, 1);
    if (image) {
      const scale = Math.min(w / sprite[2], h / sprite[3]);
      context.scale(scale, scale);
      if (item.kind === "fish") drawFish(item, image, sprite, time);
      else drawHazard(item, image, sprite, time);
    } else {
      drawFallbackItem(item, w, h);
    }
    context.restore();
    if (item.state === "airborne" && item.kind === "fish" && item.maxHp > 1) {
      const top = Math.hypot(w * Math.sin(item.angle), h * Math.cos(item.angle)) / 2;
      drawHealth(item, x, y - top - 8);
    }
    drawAbilityBadge(item, x + w * .4, y - h * .43);
  }

  function glowAt(x, y, radius, color) {
    const light = context.createRadialGradient(x, y, 0, x, y, radius);
    light.addColorStop(0, color + "bb");
    light.addColorStop(1, color + "00");
    context.fillStyle = light;
    context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  function glint(x, y, size) {
    if (size < 1) return;
    context.fillStyle = "#ffffef";
    context.beginPath();
    context.moveTo(x, y - size);
    context.quadraticCurveTo(x + 1, y - 1, x + size * .8, y);
    context.quadraticCurveTo(x + 1, y + 1, x, y + size);
    context.quadraticCurveTo(x - 1, y + 1, x - size * .8, y);
    context.quadraticCurveTo(x - 1, y - 1, x, y - size);
    context.fill();
  }

  // All three layers share a registration point. Rotate each fin about its
  // attachment, independently of the torso and the physics-driven air spin.
  function drawFin(image, cell, row, column, x, y, angle) {
    context.save();
    context.translate(x, y);
    context.rotate(angle);
    context.drawImage(image, column * cell, row * cell, cell, cell, -x, -y, cell, cell);
    context.restore();
  }

  function drawFish(item, image, sprite, time) {
    const [, row, , , tailX, tailY, finX, finY, accentX, accentY] = sprite;
    const cell = image.width / 3;
    const swimming = item.state === "swim";
    const ray = item.sprite === "glacier_ray" || item.sprite === "velvet_ray";
    const speed = item.boss ? 4 : ray ? 5 : 6 + item.speed * 2;
    const offset = item.motionOffset ?? 0;
    const dash = item.dashRemaining > 0 ? (1 - item.dashRemaining / .34) * 2 * Math.PI : 0;
    const beat = time * (swimming ? speed : speed * 1.52) + offset + dash;
    const moving = !reducedMotion?.matches;
    const wave = moving ? Math.sin(beat) : 0;
    const struggle = swimming ? 0 : Math.max(0, Math.sin(4 * time + offset));
    const recoil = moving && item.hitAt != null ? Math.max(0, 1 - (time - item.hitAt) / .16) : 0;
    const sweep = item.boss ? .17 : ray ? .21 : .28;
    const paddle = moving ? Math.sin(beat - 1.05) * (ray ? .5 : .31) : 0;
    if (moving && swimming) context.translate(0, Math.sin(time * 3 + offset) * cell * .019);
    context.rotate(wave * (.048 + struggle * .085) - recoil * .13);
    context.translate(-cell / 2, -cell / 2);
    drawFin(image, cell, row, 0, tailX, tailY, wave * (sweep + struggle * .16));
    context.drawImage(image, cell, row * cell, cell, cell, 0, 0, cell, cell);
    drawFin(image, cell, row, 2, finX, finY, paddle - struggle * .12);
    if (item.state === "caught") return;

    const pulse = .5 + .5 * Math.sin(time * 4 + offset);
    if (item.sprite === "lantern_fish" || item.sprite === "medium_swimmer_a") {
      glowAt(accentX, accentY, 26 + pulse * 22, "#ffe462");
      glint(accentX, accentY, 11 + pulse * 9);
    } else if (item.boss || item.ability === "armor" || item.ability === "dodge") {
      const shine = Math.max(0, Math.sin(time * 3 + offset)) ** 5;
      if (item.sprite === "prism_leviathan") {
        // A ripple of light follows the gold scales from the tail to the jaw.
        for (let i = 0; i < 5; i++) {
          const flash = Math.max(0, Math.sin(time * 5 - i * .85)) ** 3;
          glint(accentX + (i - 2) * 26, accentY, 22 * flash);
        }
      } else if (item.sprite === "tidemaw") {
        if (swimming && moving) drawBubbles(accentX, accentY, time, 1.6);
      } else if (!item.abilitySpent) {
        glint(accentX, accentY, (item.boss ? 39 : 23) * shine);
      }
    }
    if (swimming && moving && (item.boss || item.dashRemaining > 0)) {
      drawBubbles(39, tailY, time + offset, item.boss ? 1.8 : 1);
    }
  }

  function drawBubbles(x, y, time, size) {
    context.save();
    for (let i = 0; i < 4; i++) {
      const p = (time * .82 + i * .25) % 1;
      context.globalAlpha = .78 * Math.sin(p * Math.PI);
      bubble(x + size * (Math.sin(7 * p + i * 2) * 10 - p * 15),
        y - size * p * 74, (3 + i) * size, "#ddffff");
    }
    context.restore();
  }

  function drawHazard(item, image, sprite, time) {
    const cell = image.width;
    const moving = !reducedMotion?.matches;
    const phase = moving ? time + (item.motionOffset ?? 0) : 0;
    const mine = item.sprite === "naval_mine";
    const debris = item.kind === "trash";
    if (debris || mine) {
      const light = item.sprite === "plastic_bag" || item.sprite === "paper_scrap";
      const roll = mine ? .045 : light ? .19 : .11;
      if (item.state === "swim") context.translate(0, Math.sin(phase * 2) * (light ? 18 : 8));
      context.rotate(roll * Math.sin(phase * (light ? 3.5 : 2.3)));
    }
    context.drawImage(image, 0, sprite[1] * cell, cell, cell, -cell / 2, -cell / 2, cell, cell);
    if (mine) {
      const pulse = (.5 + .5 * Math.cos(phase * 5)) ** 3;
      glowAt(0, 4, 48 + pulse * 98, "#ff451d");
      glowAt(0, 4, 16 + pulse * 29, "#fff787");
    } else if (debris) {
      if (item.sprite === "tin_can") glint(95, -118, 52 * Math.max(0, Math.sin(phase * 3)) ** 4);
      if (moving && item.state === "swim") drawBubbles(-50, -87, phase, 1.4);
    } else if (moving) {
      const shelf = item.sprite === "rock_shelf";
      drawBubbles(shelf ? 98 : -88, shelf ? -48 : -84, phase, .95);
      drawKelp(shelf ? -84 : -55, shelf ? 75 : 112, phase);
    }
  }

  // The rocks stay aligned with their hitboxes. Only the fronds move in the current.
  function drawKelp(x, y, time) {
    for (let i = -1; i <= 1; i++) {
      const sway = Math.sin(time * 2.6 + i) * 11;
      const tip = x + i * 24 + sway;
      const top = y - (i ? 41 : 64);
      context.beginPath();
      context.moveTo(x - 6, y);
      context.bezierCurveTo(x - 12, y - 30, tip - 11, top + 19, tip, top);
      context.bezierCurveTo(tip + 2, top + 21, x + 16, y - 25, x + 5, y);
      context.fillStyle = i === 0 ? "#8cc127" : "#459528";
      context.fill();
    }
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
    const barWidth = item.boss ? 116 : 31;
    const barHeight = item.boss ? 8 : 4;
    const left = x - barWidth / 2;
    context.fillStyle = "#143248";
    context.beginPath();
    context.roundRect(left - 2, y - 2, barWidth + 4, barHeight + 4, barHeight);
    context.fill();
    context.fillStyle = item.hp / item.maxHp <= .3 ? "#ff805d" : "#ffdf63";
    context.beginPath();
    context.roundRect(left, y, barWidth * item.hp / item.maxHp, barHeight, barHeight / 2);
    context.fill();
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

  function drawSpray(effect, x, y) {
    if (reducedMotion?.matches) return;
    const splash = effect.kind === "splash";
    const p = effect.age / (splash ? .65 : .38);
    if (p >= 1) return;
    context.save();
    context.globalAlpha = (1 - p) ** 1.4;
    const color = effect.color ?? "#e4ffff";
    context.strokeStyle = color;
    context.lineWidth = splash ? 7 : 3;
    context.beginPath();
    context.ellipse(x, y, splash ? 40 + p * 230 : 11 + p * 42, 8 + p * 39, 0, 0, Math.PI * 2);
    context.stroke();
    for (let i = 0; i < (splash ? 24 : 9); i++) {
      const angle = i * 2.4;
      const dx = Math.cos(angle) * (splash ? 238 : 62) * p;
      const dy = splash ? -p * (254 + i % 7 * 64) + p * p * 585 : p * (Math.sin(angle) * 52 - 22);
      bubble(x + dx, y + dy, (splash ? 4 : 2) + i % 5, color);
    }
    context.restore();
  }

  function drawEffect(effect, scene) {
    if (effect.kind === "damage" && effect.target.state === "gone") return;
    const position = effect.target?.state === "airborne" ? effect.target : effect;
    const x = screenX(position.x);
    // A defeat burst stays at the point of impact when the camera picks its next target.
    const y = screenY(position.d, scene, effect.cameraAtDefeat ?? scene.camera);
    if (effect.kind === "pickup" || effect.kind === "splash") {
      drawSpray(effect, x, y);
      return;
    }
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
