(() => {
  "use strict";

  const progress = FishProgress;
  const byId = (id) => document.getElementById(id);
  const canvas = byId("ocean");
  const view = FishView(canvas);
  const scale = 48;
  const worldEdge = 270 / scale;
  const steerLimit = worldEdge - 0.5;
  const lineSpeed = 3;
  const regionLineSpeed = { frost: 4.1, glow: 4.6 };
  const reelSpeed = 30;
  const steerSpeed = 6;
  const hookRadius = 0.34;
  const fishSize = 1.35;
  const obstacleSize = 1.3;
  const bossArenaDepth = 10;
  const shotgunTargetsPerShell = 4;
  const laserTargetsPerPulse = 2;
  const powerShotBonus = 3;
  const currentBrakeSeconds = 8;
  const depthBonusCurve = 1.5;
  const maxBonusPerEarnedBuck = 5;
  const demoAdSeconds = 3;
  const debugGrant = 1000;
  const gravity = 9.81 * 0.45;
  const harborCamera = -3.3;
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const rand = (min, max) => min + Math.random() * (max - min);
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const ease = (t) => t * t * (3 - 2 * t);
  const fb = (value) => `${value.toLocaleString()} FB`;
  const debugDialog = byId("debug-menu");
  const adDialog = byId("demo-ad");
  const purchaseDialog = byId("demo-purchase");

  // Sprite, reward, swim speed, typical weight in kg, and health type.
  const fish = [
    ["small_fry_a", 10, 0.8, 0.3, "fragile"],
    ["small_fry_b", 15, 1, 0.4, "fragile"],
    ["small_fry_c", 20, 1.2, 0.5, "small"],
    ["small_fry_d", 25, 0.9, 0.6, "small"],
    ["small_fry_e", 25, 1.1, 0.7, "small"],
    ["medium_swimmer_a", 50, 1.6, 1.25, "medium"],
    ["medium_swimmer_b", 75, 2, 1.5, "sturdy"],
    ["medium_swimmer_c", 100, 2.4, 1.75, "premium"],
  ];
  // Regional species append an optional ability to the same encounter definition.
  const regionFish = {
    frost: [
      ["ice_darter", 55, 1.72, 0.64, "small", "dash"],
      ["frostscale", 110, 1.05, 1.64, "sturdy", "armor"],
      ["snowfin", 35, 0.95, 0.51, "fragile"],
      ["glacier_ray", 145, 1.52, 2.3, "premium"],
    ],
    glow: [
      ["prism_fish", 95, 1.7, 1.25, "medium", "dodge"],
      ["lantern_fish", 135, 1.3, 1.7, "sturdy", "regen"],
      ["ghost_eel", 60, 2.1, 0.7, "fragile"],
      ["velvet_ray", 165, 1.38, 2.1, "premium"],
    ],
  };
  // Height-to-width ratios of the trimmed regional sprites.
  const regionalFishAspect = {
    ice_darter: .43, frostscale: .79, snowfin: .87, glacier_ray: .82,
    prism_fish: .66, lantern_fish: .7, ghost_eel: .58, velvet_ray: .87,
  };
  // Display extents and browser collision radii, in metres.
  const obstacles = {
    paper_scrap: ["trash", 1.0, 0.7, 0.41, 0.1, 50],
    plastic_bag: ["trash", 1.02, 1.12, 0.47, 0.2, 50],
    tin_can: ["trash", 0.95, 1.07, 0.41, 0.8, 150],
    old_tire: ["trash", 1.3, 1.12, 0.56, 2, 150],
    rock_shelf: ["obstacle", 2.95, 1.55, 0.71, 0, 0],
    reef_wall: ["obstacle", 2.45, 2.06, 0.93, 0, 0],
    naval_mine: ["obstacle", 1.52, 1.52, 0.67, 0, 0],
  };

  const weapons = { pistol: "Pistol", shotgun: "Shotgun", laser: "Laser" };
  const lessons = {
    catch: ["Catch fish", "Drag left or right to catch fish. You can also use A / D or the arrow keys."],
    trash: ["Avoid trash", "Trash gets caught on your line. Steer around it."],
    obstacle: ["Watch out", "Rocks and mines end your dive early."],
    shoot: ["Shoot fish", "Tap or click the highlighted fish. Earn Fish Bucks when its health runs out."],
    hazard: ["Avoid hazards", "Shooting airborne trash costs Fish Bucks."],
  };
  const tutorialSteps = {
    catch: "FishingFish", trash: "FishingSoftHazard", obstacle: "FishingHardObstacle",
    shoot: "ShootoutFish", hazard: "ShootoutHazard",
  };
  const scene = {
    phase: "harbor", time: 0, depth: 0, camera: harborCamera, hookX: 0, hookRadius,
    hookVisible: false, encounters: [], effects: [], aim: null, target: null, highlight: null, debug: false,
    map: progress.maps[0],
  };

  const keys = new Set();
  let pointer = null;
  let pointerId = null;
  let screen = "harbor";
  let selectedMap = progress.maps[0];
  let run = null;
  let lesson = null;
  let renderRequest = 0;
  let lastFrame = 0;
  let debugFrameMs = 0;
  let nextDebugUpdate = 0;
  let gamepadCast = false;
  let adTimer = 0;
  let muted = false;
  let musicOff = false;
  try {
    muted = localStorage.getItem("fishapocalypse-audio-muted") === "true";
    musicOff = localStorage.getItem("fishapocalypse-music-muted") === "true";
  } catch {}
  let mixer;
  const musicLevel = .54;

  function createMixer() {
    const audio = new AudioContext();
    const effects = audio.createGain();
    const music = audio.createGain();
    const master = audio.createGain();
    const compressor = audio.createDynamicsCompressor();
    compressor.threshold.value = -10;
    compressor.knee.value = 8;
    compressor.ratio.value = 5;
    compressor.attack.value = .004;
    compressor.release.value = .16;
    effects.gain.value = .76;
    music.gain.value = musicOff ? 0 : musicLevel;
    effects.connect(compressor);
    music.connect(compressor);
    compressor.connect(master).connect(audio.destination);
    return { audio, master, music, effect: FishSfx(audio, effects), score: FishMusic(audio, music) };
  }

  function updateScore() {
    if (!mixer) return;
    let track = "harbor";
    if (run && scene.phase !== "results") {
      if (run.bossCaught || (scene.phase === "descend" && run.inLair)) track = "boss";
      else track = scene.phase === "descend" ? scene.map.region ?? "coast" : "chase";
    }
    mixer.score(muted || musicOff ? null : track);
  }

  function enableSound() {
    if (muted || document.hidden || !window.AudioContext) return;
    try {
      mixer ??= createMixer();
      const { audio, master } = mixer;
      if (audio.state !== "running") audio.resume().catch(() => {});
      master.gain.setTargetAtTime(1, audio.currentTime, .012);
      updateScore();
    } catch {
      // A device denying audio output must still be able to play the game.
    }
  }

  function play(name) {
    if (!muted && !document.hidden) mixer?.effect(name);
  }

  function setSoundLabel() {
    byId("sound").setAttribute("aria-pressed", String(!muted));
    byId("music").setAttribute("aria-pressed", String(!musicOff && !muted));
    byId("music").disabled = muted;
  }

  function show(name) {
    screen = name;
    for (const id of ["harbor", "maps", "shop", "hud", "results"]) byId(id).hidden = id !== name;
    byId("wallet").textContent = fb(progress.wallet);
    if (name !== "hud") canvas.style.cursor = "";
    // Hidden screens can leave focus on the body. Give keyboard players a usable starting point.
    if (name !== "hud" && !debugDialog.open && document.activeElement !== document.body) {
      byId(name).querySelector("button:not([disabled])")?.focus({ preventScroll: true });
    }
  }

  function button(className, text, onClick) {
    const element = document.createElement("button");
    element.type = "button";
    element.className = className;
    element.textContent = text;
    element.addEventListener("click", onClick);
    return element;
  }

  function itemIcon(id) {
    const icon = new Image(64, 64);
    icon.src = `media/item-icons/${id}.webp`;
    icon.alt = "";
    icon.className = "item-icon";
    icon.draggable = false;
    return icon;
  }

  function clearControls() {
    if (pointerId !== null && canvas.hasPointerCapture(pointerId)) canvas.releasePointerCapture(pointerId);
    pointerId = null;
    pointer = null;
    keys.clear();
    if (run) run.laserHeld = false;
  }

  function showHarbor() {
    clearControls();
    dismissLesson();
    run = null;
    scene.phase = "harbor";
    updateScore();
    scene.camera = harborCamera;
    scene.hookVisible = false;
    scene.encounters = [];
    scene.effects = [];
    scene.highlight = null;
    scene.aim = null;
    scene.target = null;
    const buttons = Object.entries(weapons).map(([id, label]) => {
      const control = button("weapon", "", () => {
        if (progress.equip(id)) {
          showHarbor();
          byId("weapons").querySelector(`[data-weapon="${id}"]`).focus();
        }
      });
      const icon = new Image();
      icon.src = `media/${id}.webp`;
      icon.alt = "";
      const caption = document.createElement("span");
      caption.textContent = label;
      control.append(icon, caption);
      control.dataset.weapon = id;
      control.disabled = !progress.isUnlocked(id);
      control.setAttribute("aria-pressed", String(progress.weapon === id));
      if (control.disabled) {
        const status = document.createElement("small");
        status.textContent = "Locked";
        control.append(status);
      }
      return control;
    });
    byId("weapons").replaceChildren(...buttons);
    byId("start-map").textContent = selectedMap.name;
    show("harbor");
    scheduleFrame();
  }

  function showMaps() {
    if (!progress.isMapUnlocked(selectedMap.id)) selectedMap = progress.maps[0];
    const { reelDistance } = progress.stats();
    const regionOf = (map) => map.region ?? "coast";
    const chart = byId("map-list");
    const viewport = byId("chart-viewport");
    const summaryName = byId("selected-map-name");
    const summaryNote = byId("selected-map-note");
    const playButton = byId("dive");
    const numberedMaps = progress.maps.map((map, index) => ({ map, number: index + 1 }));
    const regions = Object.entries(progress.regions).map(([id, name]) => {
      const maps = numberedMaps.filter(({ map }) => regionOf(map) === id);
      const unlocked = progress.isMapUnlocked(maps[0].map.id);
      const control = button("chart-region", name, () => renderRegion(id));
      control.dataset.region = id;
      control.setAttribute("aria-controls", "chart-viewport");
      if (!unlocked) {
        const status = document.createElement("small");
        status.textContent = "Locked";
        control.append(status);
      }
      return { id, name, maps, unlocked, control };
    });

    function renderRegion(id) {
      const region = regions.find((entry) => entry.id === id);
      for (const entry of regions) entry.control.setAttribute("aria-pressed", String(entry === region));
      chart.dataset.region = id;
      viewport.setAttribute("aria-label", `${region.name} dive route`);

      const select = (map) => {
        selectedMap = map;
        for (const stop of stops) stop.setAttribute("aria-pressed", String(stop.dataset.map === map.id));
        summaryName.textContent = `${map.name} · ${map.depth} m`;
        summaryNote.textContent = reelDistance < map.depth ? `Reel reaches ${reelDistance} m. Upgrade in the Harbor Shop.` :
          map.boss ? `Catch and defeat ${map.boss.name}.` :
          map.id === "level_11" ? "Ice Darters dash. Frostscales block their first hit." :
          map.id === "level_21" ? "Prism Fish dodge. Lantern Fish heal once." :
          map.maxDepthBonus > 0 ? `Up to ${fb(map.maxDepthBonus)} depth bonus` : map.difficulty;
        playButton.disabled = false;
      };
      const stops = region.maps.map(({ map, number }) => {
        const available = progress.isMapUnlocked(map.id);
        const completed = progress.isMapCompleted(map.id);
        const stop = button("map", "", () => select(map));
        stop.dataset.map = map.id;
        stop.disabled = !available;
        stop.setAttribute("aria-pressed", "false");
        stop.classList.toggle("boss-stop", Boolean(map.boss));
        stop.classList.toggle("completed-stop", completed);
        const marker = document.createElement("span");
        marker.className = "map-marker";
        marker.textContent = String(number);
        marker.setAttribute("aria-hidden", "true");
        if (map.boss) {
          const portrait = new Image();
          portrait.src = `media/${map.boss.sprite ?? "crownjaw"}.webp?v=painted`;
          portrait.alt = "";
          portrait.draggable = false;
          marker.append(portrait);
        }
        const label = document.createElement("span");
        label.className = "map-label";
        const name = document.createElement("strong");
        name.textContent = map.name;
        const detail = document.createElement("small");
        const status = !available ? "Locked" : completed ? "Completed" : map.difficulty;
        detail.textContent = `${map.depth} m · ${map.boss && status !== "Boss" ? "Boss · " : ""}${status}`;
        label.append(name, detail);
        if (!available) {
          const requirement = document.createElement("small");
          const previous = progress.maps.find((entry) => entry.id === map.requires);
          requirement.textContent = `Complete ${previous.name}`;
          label.append(requirement);
        }
        stop.append(marker, label);
        return stop;
      });
      chart.replaceChildren(...stops);

      const active = stops.find((stop) => !stop.disabled && stop.dataset.map === selectedMap.id);
      if (active) {
        select(selectedMap);
        viewport.scrollTop = active.offsetTop - (viewport.clientHeight - active.offsetHeight) / 2;
      } else {
        summaryName.textContent = region.name;
        const previous = progress.maps.find((map) => map.id === region.maps[0].map.requires);
        summaryNote.textContent = region.unlocked ? "Choose a level to dive." : `Defeat ${previous.boss.name} to unlock this region.`;
        playButton.disabled = true;
        viewport.scrollTop = 0;
      }
    }

    byId("chart-regions").replaceChildren(...regions.map(({ control }) => control));
    show("maps");
    renderRegion(regionOf(selectedMap));
  }

  const upgradeInfo = {
    reel_distance: ["shop-distance", "Distance", "Reach deeper fishing grounds."],
    hook_capacity: ["hook", "Capacity", "Carry more fish on each dive."],
    pistol_damage: ["shop-damage", "Damage", "Deal more damage per bullet."],
    pistol_reload: ["shop-reload", "Reload", "Reload the pistol faster."],
    shotgun_damage: ["shop-damage", "Damage", "Hit each fish harder."],
    shotgun_spread: ["shop-spread", "Spread", "Cover a wider area per shot."],
    shotgun_capacity: ["shop-shells", "Shells", "Fire more shells per reload."],
    shotgun_reload: ["shop-reload", "Reload", "Reload the shotgun faster."],
    laser_damage: ["shop-damage", "Damage", "Deal more damage per pulse."],
    laser_radius: ["shop-radius", "Radius", "Widen the laser beam."],
    laser_fire_interval: ["shop-interval", "Speed", "Shorten the time between pulses."],
  };
  let selectedProduct;
  const buyButton = byId("shop-buy");

  function shopIcon(name) {
    const icon = new Image(64, 64);
    icon.src = `media/${name}.webp`;
    icon.alt = "";
    icon.draggable = false;
    return icon;
  }

  function selectProduct(product, tile) {
    selectedProduct = product;
    byId("shop").querySelector('[aria-pressed="true"]')?.setAttribute("aria-pressed", "false");
    tile.setAttribute("aria-pressed", "true");
    byId("shop-message").textContent = "";
    byId("product-title").textContent = product.label;
    const art = product.weapon ? shopIcon(product.weapon) : tile.querySelector("img").cloneNode();
    byId("product-art").replaceChildren(art);
    const description = byId("product-description");
    const stats = byId("product-stats");
    let action;
    if (product.description) {
      description.textContent = product.description;
      stats.textContent = `In stock · ${product.count}`;
      action = "Buy";
    } else if (product.weapon) {
      description.textContent = product.weapon === "shotgun" ? "Hit up to three fish per shell." : "Hold to fire a continuous beam.";
      stats.textContent = product.reason || "Ready to unlock";
      action = "Unlock";
    } else {
      const format = value => `${value}${product.unit ? " " + product.unit : ""}`;
      description.textContent = upgradeInfo[product.upgrade][2];
      const current = format(product.value);
      const change = product.maxed ? current : `${current} → ${format(product.nextValue)}`;
      stats.textContent = `${change}  ·  Tier ${product.tier}/${product.maxTier}`;
      action = "Upgrade";
    }
    buyButton.disabled = !product.available || product.maxed;
    buyButton.textContent = product.maxed ? "Fully upgraded" : action;
    if (!product.maxed) {
      const coin = document.createElement("span");
      coin.className = "coin";
      coin.setAttribute("aria-hidden", "true");
      coin.textContent = "F";
      buyButton.append(coin, fb(product.price));
    }
    buyButton.setAttribute("aria-label", product.maxed ? `${product.label} fully upgraded` :
      `${action} ${product.label} for ${fb(product.price)}`);
  }

  function shopTile(product) {
    const tile = button("shop-tile", "", () => selectProduct(product, tile));
    tile.setAttribute("aria-pressed", "false");
    if (product.id) tile.dataset.product = product.id;
    const caption = document.createElement("span");
    if (product.description) {
      tile.append(itemIcon(product.id));
      caption.textContent = `×${product.count}`;
    } else if (product.weapon) {
      tile.classList.add("weapon-unlock");
      const lock = document.createElement("i");
      lock.setAttribute("aria-hidden", "true");
      tile.append(lock);
      caption.textContent = `Unlock · ${fb(product.price)}`;
    } else {
      const [art, name] = upgradeInfo[product.upgrade];
      tile.dataset.upgrade = product.upgrade;
      tile.append(shopIcon(art));
      caption.textContent = name;
      const meter = document.createElement("progress");
      meter.max = product.maxTier;
      meter.value = product.tier;
      meter.setAttribute("aria-hidden", "true");
      tile.append(meter);
      if (product.maxed) tile.classList.add("maxed");
    }
    tile.append(caption);
    const status = product.upgrade ? `tier ${product.tier} of ${product.maxTier}` : caption.textContent;
    tile.setAttribute("aria-label", `${product.label}, ${status}`);
    return tile;
  }

  function showShop(message = "") {
    // Keep the same selection through tier changes, demo credits and weapon unlocks.
    const previous = screen === "shop" ? selectedProduct : null;
    const key = previous?.upgrade || previous?.id || "reel_distance";
    let selection;
    function makeTile(product) {
      const tile = shopTile(product);
      if ((product.upgrade || product.id) === key) selection = { product, tile };
      return tile;
    }
    byId("consumables").replaceChildren(...progress.shop("items").map(makeTile));
    const rows = Object.entries({ hook: "Hook", ...weapons }).map(([id, name]) => {
      const row = document.createElement("div");
      row.className = "shop-row";
      row.setAttribute("role", "group");
      row.setAttribute("aria-label", name);
      const label = document.createElement("strong");
      label.append(shopIcon(id), name);
      const products = progress.shop(id);
      const tiles = products.map(makeTile);
      if (previous?.weapon === id) selection = { product: products[0], tile: tiles[0] };
      row.append(label, ...tiles);
      return row;
    });
    byId("products").replaceChildren(...rows);
    selectProduct(selection.product, selection.tile);
    if (screen !== "shop") show("shop");
    else byId("wallet").textContent = fb(progress.wallet);
    byId("shop-message").textContent = message;
  }

  buyButton.addEventListener("click", () => {
    const product = selectedProduct;
    const result = progress.buy(product.id);
    showShop(result.message || `Purchased ${product.label}.`);
    if (buyButton.disabled || product.weapon) {
      byId("shop").querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
    }
    if (result.ok) play("coins");
  });

  function openDemoPurchase() {
    if (screen !== "shop" || purchaseDialog.open) return;
    byId("demo-pack-amount").textContent = fb(progress.demoPack.bucks);
    byId("demo-pack-price").textContent = `${progress.demoPack.price} demo price`;
    byId("purchase-message").textContent = "";
    purchaseDialog.showModal();
  }

  function confirmDemoPurchase() {
    if (screen !== "shop" || !purchaseDialog.open) return;
    const result = progress.buyDemoPack();
    if (!result.ok) {
      byId("purchase-message").textContent = result.message;
      return;
    }
    purchaseDialog.close();
    showShop(`Added ${fb(progress.demoPack.bucks)} to your wallet.`);
    byId("open-purchase").focus({ preventScroll: true });
    play("coins");
  }

  function makeFish([sprite, reward, speed, weight, healthType, ability], d) {
    const medium = healthType === "medium" || healthType === "sturdy" || healthType === "premium";
    const maxHp = scene.map.fishHealth[healthType];
    const width = (medium ? 1.77 : 1.38) * fishSize;
    const aspect = regionalFishAspect[sprite];
    const height = aspect ? width * aspect : (medium ? 1.08 : 0.8) * fishSize;
    const xLimit = worldEdge - width / 2 - 0.24;
    return {
      sprite, reward, speed, weight, d, kind: "fish", state: "swim",
      ...(ability ? { ability, abilitySpent: false } : {}),
      width, height, hitX: (medium ? 0.76 : 0.62) * fishSize,
      hitY: aspect ? height * .4 : (medium ? 0.43 : 0.34) * fishSize, x: rand(-xLimit, xLimit),
      facing: Math.random() < 0.5 ? -1 : 1, angle: rand(-0.17, 0.17), hp: maxHp, maxHp,
    };
  }

  function planEncounters() {
    const encounters = [];
    const maxDepth = run.depthLimit;
    const boss = maxDepth === scene.map.depth ? scene.map.boss : null;
    const fishPool = regionFish[scene.map.region] ?? fish;
    // Leave the last stretch open so the boss fight begins with a clean approach.
    const encounterDepth = maxDepth - (boss ? bossArenaDepth : 0);
    for (let d = 1.5; d < encounterDepth; d += rand(1.25, 2.25)) {
      encounters.push(makeFish(pick(fishPool), d));
    }
    // Leave a clear start and end, and space each obstacle into a separate depth slot.
    for (let start = 0; start < encounterDepth; start += 100) {
      const segmentEnd = Math.min(start + 100, encounterDepth);
      const first = Math.max(start, 8);
      const last = Math.min(segmentEnd, encounterDepth - 5);
      const quota = Math.ceil((segmentEnd - start) * scene.map.obstaclesPer100 / 100);
      const slot = (last - first) / quota;
      if (slot < 1) continue;
      for (let i = 0; i < quota; i++) {
        const sprite = pick(scene.map.obstacles);
        const [kind, baseWidth, baseHeight, baseHitY, weight, penalty] = obstacles[sprite];
        const width = baseWidth * obstacleSize;
        const height = baseHeight * obstacleSize;
        const angle = rand(-0.15, 0.15);
        const halfWidth = (width * Math.cos(angle) + height * Math.abs(Math.sin(angle))) / 2;
        const available = steerLimit - halfWidth;
        const blockedSide = (i % 2 ? -1 : 1) * run.obstacleSide;
        const x = rand(i % 3 === 1 ? -0.5 : 0.5, available) * blockedSide;
        encounters.push({
          sprite, kind, width, height, hitX: width * 0.46, hitY: baseHitY * obstacleSize, weight, penalty, x,
          d: first + (i + rand(0.4, 0.6)) * slot, facing: blockedSide, angle, state: "swim",
        });
      }
    }
    if (boss) {
      encounters.push({
        sprite: boss.sprite ?? "crownjaw", boss, kind: "fish", state: "swim", reward: boss.reward, hp: boss.health, maxHp: boss.health,
        ...(boss.ability ? { ability: boss.ability, abilitySpent: false } : {}),
        x: 0, d: maxDepth - 1.45, speed: 0.28, facing: 1, angle: 0, weight: 7,
        width: 4.6, height: 3, hitX: 1.9, hitY: 1.04,
      });
    }
    // Stagger the animation without drawing another random encounter roll.
    for (const item of encounters) item.motionOffset = item.d * 2.4 % (2 * Math.PI);
    return encounters.sort((a, b) => a.d - b.d);
  }

  function startRun() {
    if ((screen !== "harbor" && screen !== "maps") || debugDialog.open || !progress.isMapUnlocked(selectedMap.id)) return;
    const stats = progress.stats();
    run = {
      id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`,
      stats, depthLimit: Math.min(stats.reelDistance, selectedMap.depth), lineSpeed: regionLineSpeed[selectedMap.region] ?? lineSpeed,
      weapon: progress.weapon, caught: [], count: 0, trash: 0, shot: 0,
      balance: 0, rewards: 0, penalties: 0, deepest: 0, reachedBottom: false, bossCaught: false, bossDefeated: false,
      reload: 0, nextShot: 0, seconds: 0, obstacleSide: Math.random() < 0.5 ? -1 : 1,
      settled: false, multiplier: 1,
      level: progress.maps.indexOf(selectedMap) + 1,
      lineShield: false, currentBrake: 0, powerShot: false, inLair: false,
    };
    scene.phase = "descend";
    scene.depth = 0;
    scene.hookX = 0;
    scene.hookLean = 0;
    scene.hookVisible = true;
    scene.map = selectedMap;
    scene.encounters = planEncounters();
    scene.effects = [];
    scene.camera = harborCamera;
    scene.target = null;
    scene.highlight = null;
    scene.aim = null;
    byId("debug-status").hidden = !scene.debug;
    debugFrameMs = 0;
    nextDebugUpdate = 0;
    show("hud");
    syncHud();
    window.Playtest?.progress(run.level, scene.map.name);
    enableSound();
    play("cast");
    scheduleFrame();
  }

  function near(item, x, d, radius = 0) {
    const dx = x - item.x;
    const dy = d - item.d;
    const cos = Math.cos(item.angle);
    const sin = Math.sin(item.angle);
    const localX = (dx * cos + dy * sin) / (item.hitX + radius);
    const localY = (dy * cos - dx * sin) / (item.hitY + radius);
    return localX * localX + localY * localY <= 1;
  }

  function beginReel(reason) {
    scene.phase = "reel";
    updateScore();
    run.reelReason = reason;
    run.reelElapsed = 0;
    run.reelStartX = scene.hookX;
    run.reelOffset = scene.camera - scene.depth;
    run.reelCenter = Math.max(0.016, Math.min(0.35, scene.depth / reelSpeed));
    play(reason === "Line damaged" ? "hazard" : "reel");
  }

  function showLesson(id, item) {
    lesson = id;
    scene.highlight = item;
    const panel = byId("lesson");
    panel.classList.toggle("above-target", 480 + (item.d - scene.camera) * scale > 580);
    panel.setAttribute("aria-modal", String(id !== "shoot"));
    byId("lesson-title").textContent = lessons[id][0];
    byId("lesson-text").textContent = lessons[id][1];
    byId("lesson-next").hidden = id === "shoot";
    panel.hidden = false;
    if (id !== "shoot") byId("lesson-next").focus({ preventScroll: true });
  }

  function lessonSeen(id) {
    return progress.hasTutorialStep(tutorialSteps[id]);
  }

  function finishLesson() {
    if (!lesson) return;
    progress.completeTutorial(tutorialSteps[lesson]);
    dismissLesson();
  }

  function dismissLesson() {
    if (!lesson) return;
    lesson = null;
    scene.highlight = null;
    byId("lesson").hidden = true;
    if (document.activeElement === byId("lesson-next")) document.activeElement.blur();
  }

  function darterSpeed(item, dt, limit) {
    if (item.dashCooldown > 0) item.dashCooldown = Math.max(0, item.dashCooldown - dt);
    if (item.dashRemaining > 0) {
      item.dashRemaining = Math.max(0, item.dashRemaining - dt);
      return item.speed * 2.5;
    }
    if (item.dashWindup > 0) {
      item.dashWindup = Math.max(0, item.dashWindup - dt);
      if (item.dashWindup > 0) return item.speed * 0.35;
      const away = Math.sign(item.x - scene.hookX) || item.facing;
      item.facing = limit - item.x * away > 0.85 ? away : -away;
      item.dashRemaining = 0.34;
      item.dashCooldown = 2.4;
      feedback(item, "Dash!", "#c6f7ff");
      return item.speed * 2.5;
    }
    const ahead = item.d - scene.depth;
    if (!item.dashCooldown && ahead > 1.5 && ahead < 3.65 && Math.abs(item.x - scene.hookX) < 1.6) {
      item.dashWindup = 0.22;
      return item.speed * 0.35;
    }
    return item.speed;
  }

  function moveFish(dt) {
    for (const item of scene.encounters) {
      if (item.kind !== "fish" || item.state !== "swim" || Math.abs(item.d - scene.camera) > 14) continue;
      const limit = worldEdge - item.width / 2 - 0.24;
      const speed = item.ability === "dash" && scene.phase === "descend" ? darterSpeed(item, dt, limit) : item.speed;
      item.x += speed * item.facing * dt;
      if (Math.abs(item.x) > limit) {
        item.x = clamp(item.x, -limit, limit);
        item.facing *= -1;
      }
    }
  }

  function descend(dt, gamepad) {
    const steering = pointerId !== null && pointer
      ? clamp((pointer.x - scene.hookX) / 1.25, -1, 1)
      : Number(keys.has("ArrowRight") || keys.has("KeyD")) - Number(keys.has("ArrowLeft") || keys.has("KeyA")) ||
        ((Math.abs(gamepad?.axes[0] || 0) > 0.17) ? gamepad.axes[0] : 0);
    const dropSpeed = run.lineSpeed ?? lineSpeed;
    const previousX = scene.hookX;
    // Keep the available lateral movement per meter of descent consistent between regions.
    scene.hookX = clamp(scene.hookX + dt * steerSpeed * (dropSpeed / lineSpeed) * steering, -steerLimit, steerLimit);
    // Let the grapple trail sideways movement and settle when steering stops.
    const lean = dt > 0 ? (scene.hookX - previousX) / (dt * steerSpeed) : 0;
    scene.hookLean += (lean - scene.hookLean) * (1 - Math.exp(-dt * 9));
    const slowedFor = Math.min(dt, run.currentBrake);
    run.currentBrake -= slowedFor;
    scene.depth = Math.min(run.depthLimit, scene.depth + (dt - slowedFor * 0.5) * dropSpeed);
    run.deepest = scene.depth;
    if (!run.inLair && scene.map.boss && run.depthLimit === scene.map.depth &&
        scene.depth >= scene.map.depth - bossArenaDepth) {
      run.inLair = true;
      updateScore();
      play("boss");
    }
    scene.camera += (Math.max(harborCamera, scene.depth + 1.5) - scene.camera) * (1 - Math.exp(-dt / 0.12));
    moveFish(dt);
    if (!progress.tutorialSeen) {
      for (const [kind, id] of [["fish", "catch"], ["trash", "trash"], ["obstacle", "obstacle"]]) {
        if (lessonSeen(id)) continue;
        const item = scene.encounters.find((entry) => entry.kind === kind && entry.state === "swim" &&
          entry.d >= scene.depth + 0.9 && entry.d <= scene.depth + 4);
        if (item) { showLesson(id, item); return; }
      }
    }

    for (const item of scene.encounters) {
      if (item.state !== "swim" || Math.abs(scene.depth - item.d) > Math.max(item.hitX, item.hitY) + hookRadius ||
          !near(item, scene.hookX, scene.depth, hookRadius)) continue;
      if (item.kind === "obstacle") {
        if (!run.lineShield) { beginReel("Line damaged"); return; }
        run.lineShield = false;
        item.state = "passed";
        play("armor");
        feedback(item, "Shield blocked hit", "#acffe7");
        continue;
      }
      if (item.kind === "fish" && !item.boss && run.count >= run.stats.capacity) continue;
      item.state = "caught";
      run.caught.push(item);
      if (item.boss) run.bossCaught = true;
      if (item.kind === "fish") run.count++;
      else run.trash++;
      const full = !item.boss && run.count === run.stats.capacity;
      play(item.kind !== "fish" ? "hazard" : full ? "full" : "catch");
      scene.effects.push({ kind: "pickup", x: scene.hookX, d: scene.depth, age: 0,
        color: item.kind === "fish" ? "#a5ffed" : "#ff9960" });
    }
    if (scene.depth === run.depthLimit) {
      run.reachedBottom = run.depthLimit === scene.map.depth;
      beginReel(run.reachedBottom ? "Bottom reached" : "Reel limit reached");
    }
  }

  function launch() {
    scene.phase = "shoot";
    scene.hookVisible = false;
    scene.encounters = run.caught;
    run.ammo = run.stats.ammo;
    run.launchElapsed = 0;
    run.cameraOffset = 0;
    scene.target = null;
    scene.encounters.forEach((item, index, items) => {
      const spread = items.length > 1 ? 2 * index / (items.length - 1) - 1 : 0;
      item.x = spread * 0.65;
      item.d = 0.15 + Math.abs(spread) * 0.14;
      item.vx = spread * 2.5;
      const tossWeight = item.kind === "fish" ? item.weight * rand(0.94, 1.06) : item.weight;
      item.vd = -Math.max(35 * (1 - tossWeight / 50), Math.sqrt(2 * gravity * 20));
      item.spin = (index % 2 ? 1 : -1) * Math.PI / 2;
      item.state = "airborne";
    });
    run.laserHeld = false;
    pointerId = null;
    scene.effects.push({ kind: "splash", x: 0, d: 0, age: 0 });
    play("splash");
    if (run.count === 0) run.finishIn = 0.48;
  }

  function reel(dt) {
    run.reelElapsed += dt;
    scene.depth = Math.max(0, scene.depth - dt * reelSpeed);
    scene.hookX = run.reelStartX * (1 - ease(clamp(run.reelElapsed / run.reelCenter, 0, 1)));
    scene.camera = scene.depth + run.reelOffset * (1 - ease(clamp(run.reelElapsed / 0.35, 0, 1)));
    moveFish(dt);
    if (scene.depth === 0) launch();
  }

  function updateCatch() {
    run.caught.forEach((item, index) => {
      const side = index % 2 ? 1 : -1;
      const row = Math.floor(index / 2);
      const hanging = scene.phase === "reel";
      const spacing = item.kind === "fish" ? fishSize : obstacleSize;
      item.x = scene.hookX + side * ((0.3 + 0.075 * row) * spacing + (hanging ? 0.08 * Math.sin(scene.time * 5 + row) : 0));
      item.d = scene.depth + spacing * (hanging ? 0.42 + row * 0.22 : -0.3 - row * 0.12);
    });
  }

  function feedback(item, text, color, kind) {
    const target = kind === "damage" || kind === "penalty" ? item : null;
    const cameraAtDefeat = kind === "reward" || kind === "boss" ? scene.camera : null;
    scene.effects.push({ x: item.x, d: item.d, age: 0, text, color, kind, weapon: run.weapon, target, cameraAtDefeat });
  }

  function hit(item, damage = run.stats.damage) {
    if (item.kind === "trash") {
      const laser = run.weapon === "laser";
      if (laser && item.laserPenaltyPaid) return;
      const applied = Math.min(item.penalty, run.balance);
      if (laser && applied > 0) item.laserPenaltyPaid = true;
      run.balance -= applied;
      run.penalties += applied;
      feedback(item, `−${applied} FB`, "#ffb99b", "penalty");
      play("hazard");
      return;
    }
    item.hitAt = scene.time;
    if (item.ability === "armor" && !item.abilitySpent) {
      item.abilitySpent = true;
      play("armor");
      feedback(item, "Armor cracked", "#c6f7ff");
      return;
    }
    item.hp -= damage;
    if (item.hp > 0) {
      play("hit");
      if (item.ability === "dodge" && !item.abilitySpent) {
        item.abilitySpent = true;
        item.dodgeRemaining = 0.25;
        item.dodgeVelocity = item.x > 0 ? -6.2 : 6.2;
        feedback(item, `−${damage} HP · Dodge`, "#c5fff3", "damage");
      } else {
        if (item.ability === "regen" && !item.abilitySpent) item.regrowAt = run.seconds + 1.35;
        feedback(item, `−${damage} HP`, "#fff3b0", "damage");
      }
      return;
    }
    item.state = "gone";
    if (item.boss) run.bossDefeated = true;
    run.balance += item.reward;
    run.rewards += item.reward;
    run.shot++;
    feedback(item, `+${item.reward} FB`, "#ffe376", item.boss ? "boss" : "reward");
    play("coins");
  }

  function worldDepth(position) {
    return scene.camera + position.d;
  }

  function hasAirborneFish() {
    return scene.encounters.some((item) => item.kind === "fish" && item.state === "airborne");
  }

  function fire(position, guided = null) {
    if (scene.phase !== "shoot" || run.finishIn != null || run.reload > 0 || run.seconds < run.nextShot) return false;
    // The next shootout frame may not have processed the final fish yet.
    if (!hasAirborneFish()) return false;
    const laser = run.weapon === "laser";
    const boosted = Boolean(run.powerShot);
    const damage = run.stats.damage + (boosted ? powerShotBonus : 0);
    run.powerShot = false;
    if (run.stats.interval > 0) run.nextShot = run.seconds + run.stats.interval;
    if (!laser && --run.ammo === 0) run.reload = run.stats.reload;
    play(run.weapon);
    const d = guided ? guided.d : worldDepth(position);
    const x = guided ? guided.x : position.x;
    scene.effects.push({ x, d, age: 0, text: "", kind: "shot", weapon: run.weapon, boosted });
    if (guided) { hit(guided, damage); return true; }
    const tolerance = run.weapon === "pistol" && position.touch ? 0.44 : run.stats.radius;
    const targets = scene.encounters.filter((item) => item.state === "airborne" &&
      item.d < 0 && !(laser && item.laserPenaltyPaid) && near(item, x, d, tolerance));
    const nearestFirst = (a, b) => Math.hypot(a.x - x, a.d - d) - Math.hypot(b.x - x, b.d - d);
    if (run.weapon === "pistol") {
      const target = targets.sort(nearestFirst)[0];
      if (target) hit(target, damage);
    } else {
      const maxTargets = laser ? laserTargetsPerPulse : shotgunTargetsPerShell;
      const hits = targets.sort(nearestFirst).slice(0, maxTargets);
      // Apply rewards before penalties so the zero floor applies to the whole shot.
      hits.sort((a, b) => Number(a.kind === "trash") - Number(b.kind === "trash")).forEach((item) => hit(item, damage));
    }
    return true;
  }

  function shootout(dt) {
    if (run.finishIn != null) {
      run.finishIn -= dt;
      if (run.finishIn <= 0) showResults();
      return;
    }
    run.launchElapsed += dt;
    if (run.reload > 0) {
      run.reload = Math.max(0, run.reload - dt);
      if (run.reload === 0) { run.ammo = run.stats.ammo; play("reload"); }
    }

    let closest = null;
    for (const item of scene.encounters) {
      if (item.state !== "airborne") continue;
      item.vd += gravity * dt;
      item.d += item.vd * dt;
      if (item.dodgeRemaining > 0) {
        const dodgingFor = Math.min(dt, item.dodgeRemaining);
        item.x += item.dodgeVelocity * dodgingFor + item.vx * (dt - dodgingFor);
        item.dodgeRemaining -= dodgingFor;
      } else item.x += item.vx * dt;
      item.angle += item.spin * dt;
      const limit = worldEdge - Math.max(item.width, item.height) / 2 - 0.15;
      if (Math.abs(item.x) > limit) { item.x = clamp(item.x, -limit, limit); item.vx *= -0.75; }
      if (item.d >= 0 && item.vd > 0) { item.state = "gone"; continue; }
      if (item.ability === "regen" && !item.abilitySpent && item.regrowAt != null && run.seconds >= item.regrowAt) {
        const restored = Math.min(2, item.maxHp - item.hp);
        item.hp += restored;
        item.abilitySpent = true;
        item.regrowAt = null;
        feedback(item, `Regrew ${restored} HP`, "#bcffd3");
      }
      if (item.kind === "fish" && item.d < 0 && (!closest || item.d > closest.d)) closest = item;
    }

    if (!hasAirborneFish()) {
      run.finishIn = 0.55;
      scene.target = null;
      scene.aim = null;
      return;
    }

    if (closest) {
      if (closest !== scene.target) {
        run.cameraOffset = scene.camera - closest.d;
        run.followElapsed = 0;
      }
      run.followElapsed += dt;
      scene.camera = closest.d + run.cameraOffset * (1 - ease(clamp(run.followElapsed / 0.2, 0, 1)));
    }
    scene.target = closest;
    canvas.style.cursor = pointer && !pointer.touch ? "none" : "";
    scene.aim = pointer && run.launchElapsed > 0.14 ? {
      x: pointer.x, d: worldDepth(pointer), radius: run.stats.radius, laser: run.laserHeld,
    } : null;

    if (closest && run.launchElapsed >= 0.22 && !progress.tutorialSeen) {
      const trash = scene.encounters.find((item) => item.kind === "trash" && item.state === "airborne" &&
        item.d < 0 && Math.abs(item.d - scene.camera) < 7);
      if (trash && !lessonSeen("hazard")) { showLesson("hazard", trash); return; }
      if (!lessonSeen("shoot") && run.reload === 0) { showLesson("shoot", closest); return; }
    }
    if (run.laserHeld && pointer) fire(pointer);
  }

  function canReelEarly() {
    return screen === "hud" && scene.phase === "descend" && !lesson && !debugDialog.open &&
      !run.bossCaught && run.count >= run.stats.capacity;
  }

  function canUseRunItem(action) {
    return screen === "hud" && !lesson && !debugDialog.open && action.available() &&
      !action.armed?.() && action.ready?.() !== false;
  }

  function useRunItem(id, action) {
    if (!canUseRunItem(action) || !progress.useItem(id)) return;
    action.activate();
    if (id !== "quick_reload") play("item");
    syncHud();
  }

  function shootoutItemAvailable() {
    return scene.phase === "shoot" && run.finishIn == null && hasAirborneFish();
  }

  function syncRunItems() {
    let anyVisible = false;
    for (const { id, action, control, status } of itemControls) {
      const count = progress.itemCount(id);
      const armed = Boolean(action.armed?.());
      const visible = (count > 0 || armed) && action.available();
      if (control.hidden === visible) control.hidden = !visible;
      if (!visible) continue;
      const disabled = !canUseRunItem(action) || count === 0;
      if (control.disabled !== disabled) control.disabled = disabled;
      const label = armed ? (action.status?.() ?? "Armed") : `×${count}`;
      if (status.textContent !== label) status.textContent = label;
      const indicator = String(armed);
      if (control.dataset.armed !== indicator) control.dataset.armed = indicator;
      anyVisible = true;
    }
    if (runItems.hidden === anyVisible) runItems.hidden = !anyVisible;
  }

  function syncHud() {
    syncRunItems();
    const shooting = scene.phase === "shoot";
    const reeling = scene.phase === "reel";
    scene.shielded = run.lineShield;
    const hud = byId("hud");
    if (hud.dataset.phase !== scene.phase) hud.dataset.phase = scene.phase;
    const depthMeter = byId("depth-meter");
    const catchMeter = byId("catch-meter");
    const depthStep = Math.floor(scene.depth) / run.depthLimit;
    const catchStep = Math.min(1, run.count / run.stats.capacity);
    if (depthMeter.value !== depthStep) depthMeter.value = depthStep;
    if (catchMeter.value !== catchStep) catchMeter.value = catchStep;
    const reelButton = byId("reel-in");
    const hideReel = !canReelEarly();
    if (reelButton.hidden !== hideReel) reelButton.hidden = hideReel;
    const count = shooting
      ? scene.encounters.filter((item) => item.kind === "fish" && item.state === "airborne").length
      : run.count;
    const airborneBoss = shooting && scene.map.boss && scene.encounters.find((item) => item.boss && item.state === "airborne");
    const values = {
      "depth-label": shooting ? "Target altitude" : "Depth",
      depth: shooting ? (scene.target ? `${(-scene.target.d).toFixed(1)} m` : "—") :
        `${Math.floor(scene.depth)} / ${run.depthLimit} m`,
      "catch-label": shooting ? "Fish left" : "Catch",
      catch: shooting ? String(count) : run.bossCaught ? `${count - 1} / ${run.stats.capacity} + Boss` : `${count} / ${run.stats.capacity}`,
      earnings: fb(run.balance),
      phase: shooting ? `${weapons[run.weapon]} · ${run.weapon === "laser" ? "Unlimited" :
        run.reload > 0 ? "Reloading…" : run.seconds < run.nextShot ? "Cycling…" : `${run.ammo} / ${run.stats.ammo}`}` :
        reeling ? "Reeling in" : "Descending",
      hint: airborneBoss ? `${airborneBoss.boss.name} · ${airborneBoss.hp} / ${airborneBoss.maxHp} HP` :
        shooting ? (run.weapon === "laser" ? "Hold to fire · Avoid trash" : "Shoot fish · Avoid trash") :
        reeling ? run.reelReason : run.inLair ? (run.bossCaught ? `${scene.map.boss.name} hooked` : `Hook ${scene.map.boss.name} near the floor`) :
        run.count >= run.stats.capacity ? "Hook full · Reel in or keep diving" :
        run.trash ? `${run.trash} trash caught · Steer around debris` : "Drag or use A / D to steer",
    };
    for (const [id, value] of Object.entries(values)) {
      const label = byId(id);
      if (label.textContent !== value) label.textContent = value;
    }
  }

  function showResults() {
    scene.phase = "results";
    scene.hookVisible = false;
    scene.camera = harborCamera;
    scene.encounters = [];
    scene.effects = [];
    scene.target = null;
    scene.aim = null;
    const depthFraction = clamp(run.deepest / scene.map.depth, 0, 1);
    const depthBonus = Math.min(
      Math.floor(scene.map.maxDepthBonus * depthFraction ** depthBonusCurve),
      run.balance * maxBonusPerEarnedBuck,
    );
    const boss = scene.map.boss;
    const completed = run.reachedBottom && (!boss || run.bossDefeated);
    const floorBonus = completed ? scene.map.floorBonus : 0;
    run.balance += depthBonus + floorBonus;
    const followingMap = progress.maps.find((map) => map.requires === scene.map.id);
    const nextMap = followingMap && !progress.isMapUnlocked(followingMap.id) ? followingMap : null;
    const nextRegion = completed && !progress.isMapCompleted(scene.map.id) && followingMap?.region &&
      followingMap.region !== (scene.map.region ?? "coast") ? followingMap : null;
    if (completed) progress.completeMap(scene.map.id);
    window.Playtest?.progress(run.level, completed ? "won" : "game over");
    if (nextRegion) selectedMap = nextRegion;
    const reachedReelLimit = run.deepest === run.depthLimit && run.depthLimit < scene.map.depth;
    const unlock = nextRegion ? progress.regions[nextRegion.region] : nextMap?.name;
    const result = completed
      ? `${scene.map.name} completed${unlock ? ` · ${unlock} unlocked` : ""}`
      : `${scene.map.name} · ${Math.floor(run.deepest)} / ${scene.map.depth} m`;
    const details = boss && run.reachedBottom ? (run.bossDefeated ? `${boss.name} defeated${followingMap ? "" : " · Campaign complete"}` : `${boss.name} escaped · Try again`) :
      reachedReelLimit ? "Upgrade Reel Distance in the Harbor Shop" : "";
    byId("result-map").textContent = details ? `${result} · ${details}` : result;
    byId("result-caught").textContent = run.count;
    byId("result-shot").textContent = run.shot;
    byId("result-rewards").textContent = fb(run.rewards);
    byId("result-penalties").textContent = run.penalties ? `−${fb(run.penalties)}` : fb(0);
    byId("result-depth-bonus-row").hidden = depthBonus === 0;
    byId("result-depth-bonus").textContent = fb(depthBonus);
    byId("result-floor-bonus-row").hidden = floorBonus === 0;
    byId("result-floor-bonus").textContent = fb(floorBonus);
    byId("result-payout").textContent = fb(run.balance);
    byId("result-message").textContent = "";
    byId("watch-ad").hidden = run.balance <= 0;
    byId("watch-ad").disabled = false;
    byId("watch-ad").textContent = "Watch demo ad · 2× payout";
    byId("settle").textContent = "Settle payout";
    byId("settle").disabled = false;
    byId("next-run").disabled = true;
    show("results");
    byId("settle").focus({ preventScroll: true });
    updateScore();
    play(completed && boss ? "victory" : "results");
  }

  function watchDemoAd() {
    if (screen !== "results" || run.settled || run.balance <= 0 || run.multiplier !== 1 || adTimer) return;
    const started = performance.now();
    const bar = byId("ad-progress");
    const remaining = byId("ad-remaining");
    bar.max = demoAdSeconds;
    bar.value = 0;
    remaining.textContent = `${demoAdSeconds}s remaining`;
    adDialog.showModal();
    adTimer = setInterval(() => {
      if (!adDialog.open) return;
      const elapsed = Math.min(demoAdSeconds, (performance.now() - started) / 1000);
      bar.value = elapsed;
      const label = `${Math.ceil(demoAdSeconds - elapsed)}s remaining`;
      if (remaining.textContent !== label) remaining.textContent = label;
      if (elapsed < demoAdSeconds) return;
      run.multiplier = 2;
      adDialog.close();
      byId("result-payout").textContent = fb(run.balance * run.multiplier);
      byId("result-message").textContent = "Double payout unlocked.";
      byId("watch-ad").disabled = true;
      byId("watch-ad").textContent = "2× payout unlocked";
      byId("settle").focus({ preventScroll: true });
    }, 100);
  }

  function settle() {
    if (screen !== "results" || run.settled || adDialog.open) return;
    const result = progress.settle({
      id: run.id, mapId: scene.map.id, balance: run.balance, reachedBottom: run.reachedBottom,
    }, run.multiplier);
    byId("result-message").textContent = result.message || "";
    if (!result.ok) return;
    run.settled = true;
    byId("watch-ad").hidden = true;
    byId("settle").disabled = true;
    byId("settle").textContent = "Payout settled";
    byId("next-run").disabled = false;
    byId("next-run").focus();
    byId("wallet").textContent = fb(progress.wallet);
    if (run.balance > 0) play("coins");
  }

  function showDebugReset(confirming) {
    byId("debug-title").textContent = confirming ? "Reset progress?" : "Debug options";
    byId("debug-options").hidden = confirming;
    byId("debug-confirm").hidden = !confirming;
    byId("debug-reset-run").hidden = !run || run.settled;
    byId("debug-message").textContent = "";
  }

  function openDebug() {
    if (debugDialog.open || adDialog.open || purchaseDialog.open) return;
    clearControls();
    scene.aim = null;
    canvas.style.cursor = "";
    showDebugReset(false);
    debugDialog.showModal();
  }

  function refreshDebugProgress(message) {
    if (screen === "harbor") showHarbor();
    else if (screen === "maps") showMaps();
    else if (screen === "shop") showShop();
    else byId("wallet").textContent = fb(progress.wallet);
    byId("debug-message").textContent = message;
  }

  function frame(now) {
    renderRequest = 0;
    const elapsed = lastFrame ? now - lastFrame : 0;
    const dt = Math.min(elapsed / 1000, 0.034);
    lastFrame = now;
    const gamepad = navigator.getGamepads?.()[0];
    const castPressed = Boolean(gamepad?.buttons[0]?.pressed);
    if (screen === "harbor" && castPressed && !gamepadCast) startRun();
    gamepadCast = castPressed;

    if (screen === "harbor" && !debugDialog.open) scene.time += dt;
    if (screen === "hud" && !lesson && !debugDialog.open) {
      run.seconds += dt;
      scene.time += dt;
      for (const effect of scene.effects) effect.age += dt;
      scene.effects = scene.effects.filter((effect) => effect.age < 0.8);
      if (scene.phase === "descend") descend(dt, gamepad);
      else if (scene.phase === "reel") reel(dt);
      else if (scene.phase === "shoot") shootout(dt);
      if (scene.phase === "descend" || scene.phase === "reel") updateCatch();
      if (screen === "hud") syncHud();
    }
    if (scene.debug && screen === "hud") {
      if (elapsed > 0) debugFrameMs = debugFrameMs ? debugFrameMs * 0.9 + elapsed * 0.1 : elapsed;
      if (now >= nextDebugUpdate) {
        const fps = debugFrameMs ? `${Math.round(1000 / debugFrameMs)} FPS` : "Measuring FPS";
        const hook = scene.hookVisible ? ` · Hook X ${scene.hookX.toFixed(1)} m` : "";
        byId("debug-status").textContent = `Hitboxes · ${fps}${hook}`;
        nextDebugUpdate = now + 250;
      }
    }
    view.draw(scene);
    if (screen === "hud" || screen === "harbor") scheduleFrame();
    else lastFrame = 0;
  }

  function scheduleFrame() {
    if (!renderRequest) renderRequest = requestAnimationFrame(frame);
  }

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width * 540 - 270) / scale,
      d: ((event.clientY - rect.top) / rect.height * 960 - 480) / scale,
      touch: event.pointerType !== "mouse",
    };
  }

  canvas.addEventListener("pointerdown", (event) => {
    if (screen !== "hud" || debugDialog.open || pointerId !== null || (event.pointerType === "mouse" && event.button !== 0)) return;
    pointer = canvasPoint(event);
    if (lesson) {
      const item = scene.highlight;
      if (lesson === "shoot" && near(item, pointer.x, worldDepth(pointer), 0.6) && fire(pointer, item)) finishLesson();
      return;
    }
    pointerId = event.pointerId;
    canvas.setPointerCapture(pointerId);
    if (scene.phase === "shoot") {
      run.laserHeld = run.weapon === "laser";
      fire(pointer);
    }
  });

  canvas.addEventListener("pointermove", (event) => {
    if ((pointerId === null && event.pointerType === "mouse") || pointerId === event.pointerId) pointer = canvasPoint(event);
  });
  canvas.addEventListener("pointerleave", () => { if (pointerId === null) pointer = null; });

  function releasePointer(event) {
    if (pointerId !== event.pointerId) return;
    pointerId = null;
    if (event.pointerType !== "mouse") pointer = null;
    if (run) run.laserHeld = false;
  }

  for (const event of ["pointerup", "pointercancel", "lostpointercapture"]) canvas.addEventListener(event, releasePointer);
  window.addEventListener("keydown", (event) => {
    if (debugDialog.open) return;
    if (["ArrowLeft", "ArrowRight", "KeyA", "KeyD"].includes(event.code) && screen === "hud") {
      event.preventDefault();
      keys.add(event.code);
    }
    if (event.code === "Escape" && !purchaseDialog.open && ["shop", "maps"].includes(screen)) showHarbor();
    if (event.code === "Space" && screen === "harbor" && !event.repeat && event.target === document.body) {
      event.preventDefault();
      startRun();
    }
  });
  window.addEventListener("keyup", (event) => keys.delete(event.code));
  window.addEventListener("blur", clearControls);

  byId("start-surface").addEventListener("click", startRun);
  byId("select-map").addEventListener("click", showMaps);
  byId("dive").addEventListener("click", startRun);
  byId("open-shop").addEventListener("click", () => showShop());
  byId("open-purchase").addEventListener("click", openDemoPurchase);
  byId("confirm-purchase").addEventListener("click", confirmDemoPurchase);
  for (const back of document.querySelectorAll("[data-back]")) back.addEventListener("click", showHarbor);
  byId("watch-ad").addEventListener("click", watchDemoAd);
  adDialog.addEventListener("close", () => {
    clearInterval(adTimer);
    adTimer = 0;
  });
  byId("settle").addEventListener("click", settle);
  byId("next-run").addEventListener("click", showHarbor);
  const itemActions = {
    line_shield: {
      available: () => scene.phase === "descend",
      armed: () => run.lineShield,
      activate() { run.lineShield = true; },
    },
    trash_release: {
      available: () => scene.phase === "descend" || scene.phase === "reel",
      ready: () => run.trash > 0,
      activate() {
        for (const item of run.caught) {
          if (item.kind === "trash") item.state = "gone";
        }
        run.caught = run.caught.filter((item) => item.kind !== "trash");
        run.trash = 0;
        feedback({ x: scene.hookX, d: scene.depth }, "Trash released", "#acffe7");
      },
    },
    current_brake: {
      available: () => scene.phase === "descend",
      armed: () => run.currentBrake > 0,
      status: () => `${Math.ceil(run.currentBrake)} s`,
      activate() { run.currentBrake = currentBrakeSeconds; },
    },
    power_shot: {
      available: shootoutItemAvailable,
      armed: () => run.powerShot,
      activate() { run.powerShot = true; },
    },
    quick_reload: {
      available: () => shootoutItemAvailable() && run.weapon !== "laser",
      ready: () => run.ammo < run.stats.ammo,
      activate() {
        run.ammo = run.stats.ammo;
        run.reload = 0;
        play("reload");
      },
    },
  };
  const runItems = byId("run-items");
  const itemControls = Object.entries(progress.items).map(([id, item]) => {
    const action = itemActions[id];
    const control = button("button secondary run-item", "", () => useRunItem(id, action));
    const label = document.createElement("span");
    label.textContent = item.label;
    const status = document.createElement("small");
    control.dataset.item = id;
    control.title = item.description;
    control.append(itemIcon(id), label, status);
    return { id, action, control, status };
  });
  runItems.replaceChildren(...itemControls.map(({ control }) => control));
  byId("reel-in").addEventListener("click", () => {
    if (!canReelEarly()) return;
    clearControls();
    beginReel("Reeled in early");
    syncHud();
  });
  byId("lesson-next").addEventListener("click", finishLesson);
  byId("debug").addEventListener("click", openDebug);
  byId("debug-unlock-maps").addEventListener("click", () => {
    progress.unlockAllMaps();
    refreshDebugProgress("All maps unlocked.");
  });
  byId("debug-give-coins").addEventListener("click", () => {
    const result = progress.grantBucks(debugGrant);
    refreshDebugProgress(result.ok ? `Added ${fb(debugGrant)} to your wallet.` : result.message);
  });
  byId("debug-unlock-upgrades").addEventListener("click", () => {
    progress.unlockAllUpgrades();
    refreshDebugProgress(screen === "hud" ? "All weapons and upgrades available on your next run." : "All weapons and upgrades unlocked.");
  });
  byId("debug-skip-tutorial").addEventListener("click", () => {
    progress.completeTutorial();
    dismissLesson();
    byId("debug-message").textContent = "Tutorial skipped.";
  });
  byId("debug-diagnostics").addEventListener("click", (event) => {
    scene.debug = !scene.debug;
    event.currentTarget.setAttribute("aria-pressed", String(scene.debug));
    byId("debug").dataset.diagnostics = String(scene.debug);
    byId("debug-status").hidden = !scene.debug;
    nextDebugUpdate = 0;
    debugFrameMs = 0;
  });
  byId("debug-reset").addEventListener("click", () => {
    showDebugReset(true);
    byId("debug-cancel-reset").focus();
  });
  byId("debug-cancel-reset").addEventListener("click", () => {
    showDebugReset(false);
    byId("debug-reset").focus();
  });
  byId("debug-confirm-reset").addEventListener("click", () => {
    progress.resetProgress();
    selectedMap = progress.maps[0];
    showHarbor();
    showDebugReset(false);
    byId("debug-message").textContent = "Progress reset.";
    byId("debug-close").focus();
  });
  byId("sound").addEventListener("click", () => {
    muted = !muted;
    try { localStorage.setItem("fishapocalypse-audio-muted", String(muted)); } catch {}
    setSoundLabel();
    if (muted && mixer) {
      mixer.master.gain.setTargetAtTime(0, mixer.audio.currentTime, .008);
      updateScore();
    } else enableSound();
  });
  byId("music").addEventListener("click", () => {
    musicOff = !musicOff;
    try { localStorage.setItem("fishapocalypse-music-muted", String(musicOff)); } catch {}
    setSoundLabel();
    enableSound();
    if (mixer) mixer.music.gain.setTargetAtTime(musicOff ? 0 : musicLevel, mixer.audio.currentTime, .045);
    play("tap");
  });
  document.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button || ["sound", "music", "dive", "start-surface"].includes(button.id)) return;
    if (mixer?.audio.state !== "running") enableSound();
    if (!button.matches(".buy, .run-item, #reel-in, #settle")) play("tap");
  }, true);
  document.addEventListener("visibilitychange", () => {
    if (!mixer) return;
    if (document.hidden) mixer.audio.suspend().catch(() => {});
    else enableSound();
  });
  view.ready.then(scheduleFrame);
  setSoundLabel();
  showHarbor();
})();
