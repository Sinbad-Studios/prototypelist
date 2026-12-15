(() => {
  "use strict";

  const saveKey = "Fishapocalypse.Web.Progress.v1";
  const maxWallet = 2147483647;
  const retiredLineDepthPrices = [400, 800, 1400, 2200];
  const tutorialSteps = Object.freeze([
    "FishingFish", "FishingSoftHazard", "FishingHardObstacle", "ShootoutFish", "ShootoutHazard"
  ]);
  const shallowObstacles = ["paper_scrap", "plastic_bag", "tin_can", "rock_shelf"];
  const reefObstacles = [...shallowObstacles, "old_tire", "reef_wall"];
  const deepObstacles = Object.freeze([...reefObstacles, "naval_mine"]);
  const frostObstacles = Object.freeze(["plastic_bag", "tin_can", "old_tire", "rock_shelf", "reef_wall"]);
  const glowObstacles = Object.freeze(["paper_scrap", "tin_can", "old_tire", "rock_shelf", "reef_wall", "naval_mine"]);
  const regions = Object.freeze({ coast: "Coastal Waters", frost: "Frostwake Sea", glow: "Lumen Caves" });

  const coastExpert = Object.freeze({ fragile: 3, small: 3, medium: 4, sturdy: 5, premium: 6 });
  const frostEntry = Object.freeze({ fragile: 2, small: 3, medium: 4, sturdy: 4, premium: 5 });
  const frostDeep = Object.freeze({ fragile: 3, small: 3, medium: 4, sturdy: 5, premium: 6 });
  const glowEntry = Object.freeze({ fragile: 3, small: 3, medium: 4, sturdy: 5, premium: 6 });
  const glowDeep = Object.freeze({ fragile: 3, small: 4, medium: 5, sturdy: 6, premium: 7 });

  const mapId = (level) => `level_${String(level).padStart(2, "0")}`;

  function regionMaps({ region, firstLevel, firstDepth, tint, color, obstacles, stops }) {
    return stops.map(([name, obstaclesPer100, maxDepthBonus, floorBonus, fishHealth, boss], index) => {
      const level = firstLevel + index;
      return {
        id: mapId(level), name, region, depth: firstDepth + index * 50,
        difficulty: boss ? "Boss" : obstaclesPer100 < 17 ? "Hard" : "Expert",
        difficultyColor: boss ? "#ffd675" : color, fishHealth, obstaclesPer100, requires: mapId(level - 1),
        maxDepthBonus, floorBonus, tint, obstacles,
        ...(boss ? { boss: Object.freeze(boss) } : {}),
      };
    });
  }

  // Map and shop values based on FishingRunConfig.asset and FishingEconomyCatalog.asset.
  const maps = Object.freeze([
    {
      id: "level_01", name: "Shallow Waters", difficulty: "Easy", difficultyColor: "#6ee72d",
      depth: 100, fishHealth: Object.freeze({ fragile: 1, small: 1, medium: 1, sturdy: 1, premium: 2 }),
      obstaclesPer100: 8, requires: "",
      maxDepthBonus: 0, floorBonus: 0, tint: "rgba(30,186,238,.557)", obstacles: Object.freeze(shallowObstacles)
    },
    {
      id: "level_02", name: "Deep Reef", difficulty: "Medium", difficultyColor: "#feb926",
      depth: 200, fishHealth: Object.freeze({ fragile: 1, small: 2, medium: 2, sturdy: 3, premium: 3 }),
      obstaclesPer100: 12, requires: "level_01",
      maxDepthBonus: 1600, floorBonus: 600, tint: "rgba(5,100,140,.525)", obstacles: Object.freeze(reefObstacles)
    },
    {
      id: "level_03", name: "Abyssal Trench", difficulty: "Hard", difficultyColor: "#ca3037",
      depth: 300, fishHealth: Object.freeze({ fragile: 2, small: 2, medium: 3, sturdy: 3, premium: 4 }),
      obstaclesPer100: 16, requires: "level_02",
      maxDepthBonus: 3000, floorBonus: 600, tint: "rgba(11,31,85,.690)", obstacles: deepObstacles
    },
    {
      id: "level_04", name: "Sunken Grove", difficulty: "Hard", difficultyColor: "#7bdd9c",
      depth: 350, fishHealth: Object.freeze({ fragile: 2, small: 2, medium: 3, sturdy: 4, premium: 4 }),
      obstaclesPer100: 17, requires: "level_03", maxDepthBonus: 3550, floorBonus: 750,
      tint: "rgba(11,71,57,.38)", obstacles: Object.freeze([...reefObstacles, "reef_wall"])
    },
    {
      id: "level_05", name: "Shipwreck Reach", difficulty: "Hard", difficultyColor: "#f4ad62",
      depth: 400, fishHealth: Object.freeze({ fragile: 2, small: 2, medium: 4, sturdy: 4, premium: 5 }),
      obstaclesPer100: 18, requires: "level_04", maxDepthBonus: 4100, floorBonus: 900,
      tint: "rgba(98,63,43,.31)", obstacles: Object.freeze(["tin_can", "old_tire", "plastic_bag", "rock_shelf", "reef_wall", "naval_mine"])
    },
    {
      id: "level_06", name: "Ember Vents", difficulty: "Expert", difficultyColor: "#ff8b6e",
      depth: 450, fishHealth: Object.freeze({ fragile: 2, small: 3, medium: 4, sturdy: 4, premium: 5 }),
      obstaclesPer100: 19, requires: "level_05", maxDepthBonus: 4650, floorBonus: 1050,
      tint: "rgba(119,43,76,.37)", obstacles: Object.freeze([...deepObstacles, "rock_shelf"])
    },
    {
      id: "level_07", name: "Midnight Basin", difficulty: "Expert", difficultyColor: "#b4a5ff",
      depth: 500, fishHealth: Object.freeze({ fragile: 3, small: 3, medium: 4, sturdy: 5, premium: 6 }),
      obstaclesPer100: 20, requires: "level_06", maxDepthBonus: 5200, floorBonus: 1200,
      tint: "rgba(18,22,61,.48)", obstacles: deepObstacles
    },
    {
      id: "level_08", name: "Crownjaw's Lair", difficulty: "Boss", difficultyColor: "#ffd675",
      depth: 550, fishHealth: Object.freeze({ fragile: 3, small: 3, medium: 4, sturdy: 5, premium: 6 }),
      obstaclesPer100: 20, requires: "level_07", maxDepthBonus: 5800, floorBonus: 1450,
      tint: "rgba(33,18,55,.46)", obstacles: deepObstacles,
      boss: Object.freeze({ name: "Crownjaw", health: 24, reward: 3000 })
    },
    {
      id: "level_09", name: "Breakwater Deep", region: "coast", difficulty: "Expert", difficultyColor: "#88d4ec",
      depth: 600, fishHealth: coastExpert, obstaclesPer100: 20, requires: "level_08",
      maxDepthBonus: 6350, floorBonus: 1600, tint: "rgba(18,43,88,.4)", obstacles: deepObstacles
    },
    {
      id: "level_10", name: "Tidemaw's Gate", region: "coast", difficulty: "Boss", difficultyColor: "#ffd675",
      depth: 650, fishHealth: coastExpert, obstaclesPer100: 20, requires: "level_09",
      maxDepthBonus: 6900, floorBonus: 1800, tint: "rgba(18,29,71,.42)", obstacles: deepObstacles,
      boss: Object.freeze({ name: "Tidemaw", sprite: "tidemaw", health: 26, reward: 4200 })
    },
    ...regionMaps({
      region: "frost", firstLevel: 11, firstDepth: 350, tint: "rgba(37,94,146,.18)", color: "#9feeff",
      obstacles: frostObstacles,
      // Name, obstacles per 100 m, depth bonus cap, floor bonus, fish health, optional boss.
      stops: [
        ["Icebreak Sound", 14, 4000, 1050, frostEntry],
        ["Blueglass Reef", 15, 4550, 1150, frostEntry],
        ["Rimefin Run", 15, 5100, 1250, frostEntry],
        ["Drift Ice Shelf", 16, 5650, 1350, frostEntry],
        ["Snowmelt Fjord", 16, 6200, 1450, frostEntry],
        ["Silver Kelp Forest", 17, 6750, 1550, frostDeep],
        ["Shiver Channel", 17, 7300, 1650, frostDeep],
        ["Icefall Trench", 18, 7850, 1750, frostDeep],
        ["Whiteout Reach", 19, 8400, 1850, frostDeep],
        ["Glacierback's Hollow", 19, 8950, 2150, frostDeep,
          { name: "Glacierback", sprite: "glacierback", health: 28, reward: 5200, ability: "armor" }],
      ],
    }),
    ...regionMaps({
      region: "glow", firstLevel: 21, firstDepth: 450, tint: "rgba(54,29,120,.23)", color: "#c8b1ff",
      obstacles: glowObstacles,
      stops: [
        ["Lantern Mouth", 16, 5350, 1350, glowEntry],
        ["Crystal Reef", 16, 5950, 1450, glowEntry],
        ["Fluorite Garden", 17, 6550, 1550, glowEntry],
        ["Echo Vault", 17, 7150, 1650, glowEntry],
        ["Firefly Grotto", 18, 7750, 1750, glowEntry],
        ["Violet Siphon", 18, 8350, 1850, glowDeep],
        ["Moonstone Labyrinth", 19, 8950, 1950, glowDeep],
        ["Wispwater Drop", 19, 9550, 2050, glowDeep],
        ["Prism Gorge", 20, 10150, 2150, glowDeep],
        ["Leviathan's Cradle", 20, 10750, 2500, glowDeep,
          { name: "Prism Leviathan", sprite: "prism_leviathan", health: 30, reward: 6500, ability: "regen" }],
      ],
    }),
  ].map(Object.freeze));

  const categories = {
    hook: [
      { id: "reel_distance", label: "Reel Distance", unit: "m",
        values: [100, 150, 200, 250, 300, 350, 400, 450, 500, 550, 600, 650, 700, 750, 800, 850, 900],
        prices: [0, 400, 800, 1400, 2200, 2700, 3300, 3900, 4600, 5400, 6300, 7200, 8000, 8800, 9600, 10400, 11200] },
      { id: "hook_capacity", label: "Hook Capacity", unit: "", values: [30, 35, 40, 45, 50], prices: [0, 350, 750, 1300, 2200] }
    ],
    pistol: [
      { id: "pistol_damage", label: "Pistol Damage", unit: "", values: [1, 2, 3, 4], prices: [0, 500, 1100, 2000] },
      { id: "pistol_reload", label: "Pistol Reload", unit: "s", values: [1, .85, .7, .55], prices: [0, 300, 700, 1300] }
    ],
    shotgun: [
      { id: "shotgun_damage", label: "Shotgun Damage", unit: "", values: [1, 2, 3, 4], prices: [0, 600, 1300, 2400] },
      { id: "shotgun_spread", label: "Shotgun Spread", unit: "", values: [1.5, 1.8, 2.1, 2.5], prices: [0, 400, 900, 1700] },
      { id: "shotgun_capacity", label: "Shotgun Shells", unit: "", values: [2, 3, 4, 5], prices: [0, 700, 1500, 2600] },
      { id: "shotgun_reload", label: "Shotgun Reload", unit: "s", values: [1.5, 1.25, 1, .75], prices: [0, 350, 800, 1500] }
    ],
    laser: [
      { id: "laser_damage", label: "Laser Damage", unit: "", values: [1, 2, 3, 4], prices: [0, 800, 1700, 3000] },
      { id: "laser_radius", label: "Laser Radius", unit: "", values: [.35, .55, .8, 1.1], prices: [0, 600, 1300, 2400] },
      { id: "laser_fire_interval", label: "Laser Tick Interval", unit: "s", values: [.2, .16, .12, .08], prices: [0, 700, 1500, 2700] }
    ]
  };
  const weapons = Object.freeze({ pistol: "Pistol", shotgun: "Shotgun", laser: "Laser" });
  const items = Object.freeze({
    line_shield: Object.freeze({ label: "Line Shield", price: 400, description: "Block the next hard obstacle during descent." }),
    trash_release: Object.freeze({ label: "Trash Release", price: 250, description: "Drop all snagged trash before surfacing." }),
    current_brake: Object.freeze({ label: "Current Brake", price: 300, description: "Halve descent speed for 8 seconds while you steer." }),
    power_shot: Object.freeze({ label: "Power Shot", price: 200, description: "Add 3 damage to your next shot." }),
    quick_reload: Object.freeze({ label: "Quick Reload", price: 150, description: "Instantly refill your Pistol or Shotgun during the shootout." }),
  });
  const demoPack = Object.freeze({ bucks: 1000, price: "$0.99" });
  const unlocks = {
    pistol: { price: 0, requires: "" },
    shotgun: { price: 1500, requires: "pistol" },
    laser: { price: 3500, requires: "shotgun" }
  };
  const upgrades = new Map();
  const products = new Map();
  for (const [tab, entries] of Object.entries(categories)) {
    for (const entry of entries) {
      upgrades.set(entry.id, entry);
      entry.prices.forEach((price, tier) => {
        products.set(`${entry.id}_${tier}`, { tab, upgrade: entry.id, price, tier });
      });
    }
  }
  for (const [weapon, { price, requires }] of Object.entries(unlocks)) {
    products.set(`weapon_${weapon}`, { weapon, price, requires });
  }
  for (const [id, { price }] of Object.entries(items)) {
    products.set(id, { tab: "items", price });
  }

  let storage;
  let initialSave;
  try {
    storage = globalThis.localStorage;
    initialSave = storage?.getItem(saveKey);
  } catch {
    storage = undefined;
  }

  function readSave(snapshot) {
    let save;
    try {
      save = JSON.parse(snapshot ?? "null");
    } catch {
      // The game can start with defaults when the saved data is damaged.
    }
    let wallet = Number.isInteger(save?.wallet) && save.wallet >= 0 && save.wallet <= maxWallet ? save.wallet : 0;
    let savedTiers = save?.tiers;
    let migrate = false;
    if (Object.hasOwn(savedTiers ?? {}, "line_depth")) {
      const { line_depth: retiredTier, ...remainingTiers } = savedTiers;
      if (Number.isInteger(retiredTier) && retiredTier > 0 && retiredTier <= retiredLineDepthPrices.length) {
        const refund = retiredLineDepthPrices.slice(0, retiredTier).reduce((total, price) => total + price, 0);
        wallet = Math.min(maxWallet, wallet + refund);
      }
      savedTiers = remainingTiers;
      migrate = true;
    }
    const unlocked = ["pistol"];
    for (const weapon of ["shotgun", "laser"]) {
      if (Array.isArray(save?.unlocked) && save.unlocked.includes(weapon) && unlocked.includes(unlocks[weapon].requires)) {
        unlocked.push(weapon);
      }
    }
    const tiers = {};
    for (const [tab, entries] of Object.entries(categories)) {
      if (tab !== "hook" && !unlocked.includes(tab)) continue;
      for (const { id, values } of entries) {
        const tier = savedTiers?.[id];
        if (Number.isInteger(tier) && tier > 0 && tier < values.length) tiers[id] = tier;
      }
    }
    const inventory = {};
    for (const id of Object.keys(items)) {
      const count = save?.inventory?.[id];
      if (Number.isSafeInteger(count) && count > 0) inventory[id] = count;
    }
    const completed = Array.isArray(save?.completedMaps) ? maps.filter(map => save.completedMaps.includes(map.id)) : [];
    const deepestCompleted = completed.reduce((depth, map) => Math.max(depth, map.depth), 0);
    const requiredTier = upgrades.get("reel_distance").values.findIndex(distance => distance >= deepestCompleted);
    if (requiredTier > (tiers.reel_distance ?? 0)) {
      tiers.reel_distance = requiredTier;
      savedTiers = { ...savedTiers, reel_distance: requiredTier };
      migrate = true;
    }
    // Store the earned range and any retired-tier refund in the same save.
    if (migrate) writeSave({ ...save, wallet, tiers: savedTiers }, snapshot);
    return {
      wallet, unlocked, tiers, inventory,
      weapon: unlocked.includes(save?.weapon) ? save.weapon : "pistol",
      allMapsUnlocked: save?.allMapsUnlocked === true,
      completedMaps: completed.map(map => map.id),
      tutorial: tutorialSteps.filter(step => Array.isArray(save?.tutorial) && save.tutorial.includes(step)),
      lastSettledRun: typeof save?.lastSettledRun === "string" ? save.lastSettledRun : ""
    };
  }

  let state = readSave(initialSave);
  const settledRuns = new Set(state.lastSettledRun ? [state.lastSettledRun] : []);

  globalThis.addEventListener?.("storage", event => {
    if (storage && event.key === saveKey && event.storageArea === storage) {
      state = readSave(event.newValue);
      if (state.lastSettledRun) settledRuns.add(state.lastSettledRun);
      else settledRuns.clear();
    }
  });

  function writeSave(save, expectedSnapshot) {
    try {
      if (storage && (expectedSnapshot === undefined || storage.getItem(saveKey) === expectedSnapshot)) {
        storage.setItem(saveKey, JSON.stringify(save));
      }
    } catch {
      // Keep the current session playable when the browser blocks persistence.
      storage = undefined;
    }
  }

  function commit(changes) {
    state = { ...state, ...changes };
    writeSave(state);
  }

  const ownedTier = id => state.tiers[id] ?? 0;
  const itemCount = id => typeof id === "string" && Object.hasOwn(items, id) ? state.inventory[id] ?? 0 : 0;
  const effect = id => upgrades.get(id).values[ownedTier(id)];
  const isUnlocked = weapon => state.unlocked.includes(weapon);
  const isMapCompleted = id => state.completedMaps.includes(id);

  function isMapUnlocked(id) {
    const map = maps.find(entry => entry.id === id);
    return Boolean(map && (state.allMapsUnlocked || !map.requires || isMapCompleted(map.requires) || isMapCompleted(id)));
  }

  function unlockAllMaps() {
    commit({ allMapsUnlocked: true });
  }

  function completeMap(id) {
    if (!isMapUnlocked(id)) return false;
    if (!isMapCompleted(id)) commit({ completedMaps: [...state.completedMaps, id] });
    return true;
  }

  function stats(weapon = state.weapon) {
    const hook = { reelDistance: effect("reel_distance"), capacity: effect("hook_capacity") };
    if (weapon === "shotgun") {
      const radius = effect("shotgun_spread");
      return { ...hook, damage: effect("shotgun_damage"), reload: effect("shotgun_reload"),
        ammo: effect("shotgun_capacity"), radius, spread: radius, interval: 0.35 };
    }
    if (weapon === "laser") {
      return { ...hook, damage: effect("laser_damage"), reload: 0, ammo: 0,
        radius: effect("laser_radius"), spread: 0, interval: effect("laser_fire_interval") };
    }
    return { ...hook, damage: effect("pistol_damage"), reload: effect("pistol_reload"),
      ammo: 7, radius: 0, spread: 0, interval: 0 };
  }

  function shop(tab) {
    if (tab === "items") {
      return Object.entries(items).map(([id, item]) => {
        const count = itemCount(id);
        return { id, ...item, count, available: count < Number.MAX_SAFE_INTEGER && state.wallet >= item.price };
      });
    }
    if (!Object.hasOwn(categories, tab)) return [];
    if (tab !== "hook" && !isUnlocked(tab)) {
      const { price, requires } = unlocks[tab];
      const prerequisite = isUnlocked(requires);
      return [{
        id: `weapon_${tab}`, label: weapons[tab], weapon: tab, tier: 0, maxTier: 0,
        value: null, nextValue: null, unit: "", price, maxed: false,
        available: prerequisite && state.wallet >= price,
        reason: !prerequisite ? `Unlock ${weapons[requires]} first.` : state.wallet < price ? "Not enough Fish Bucks." : ""
      }];
    }
    return categories[tab].map(({ id, label, unit, values, prices }) => {
      const tier = ownedTier(id);
      const maxTier = values.length - 1;
      const maxed = tier === maxTier;
      const price = maxed ? null : prices[tier + 1];
      return {
        id: maxed ? null : `${id}_${tier + 1}`, label, unit, tier, maxTier, price, maxed,
        value: values[tier], nextValue: maxed ? null : values[tier + 1],
        available: !maxed && state.wallet >= price,
        reason: !maxed && state.wallet < price ? "Not enough Fish Bucks." : ""
      };
    });
  }

  const reject = message => ({ ok: false, message, wallet: state.wallet });

  function buy(id) {
    const product = products.get(id);
    if (!product) return reject("Unknown Harbor Shop product.");
    const { tab, upgrade, tier, weapon, price, requires } = product;
    const consumable = tab === "items";
    if (consumable) {
      if (itemCount(id) === Number.MAX_SAFE_INTEGER) return reject("Your stock of this item is full.");
    } else {
      if (weapon ? isUnlocked(weapon) : ownedTier(upgrade) >= tier) return reject("This product is already owned.");
      if (weapon ? !isUnlocked(requires) : (tab !== "hook" && !isUnlocked(tab)) || ownedTier(upgrade) + 1 !== tier) {
        return reject("Purchase the previous item first.");
      }
    }
    if (state.wallet < price) return reject("Not enough Fish Bucks.");
    const wallet = state.wallet - price;
    if (consumable) commit({ wallet, inventory: { ...state.inventory, [id]: itemCount(id) + 1 } });
    else if (weapon) commit({ wallet, unlocked: [...state.unlocked, weapon] });
    else commit({ wallet, tiers: { ...state.tiers, [upgrade]: tier } });
    return { ok: true, price, wallet, message: "" };
  }

  function useItem(id) {
    const count = itemCount(id);
    if (count === 0) return false;
    commit({ inventory: { ...state.inventory, [id]: count - 1 } });
    return true;
  }

  function equip(weapon) {
    if (!isUnlocked(weapon)) return false;
    if (weapon !== state.weapon) commit({ weapon });
    return true;
  }

  function grantBucks(amount) {
    if (!Number.isSafeInteger(amount) || amount <= 0) return reject("Enter a positive whole number of Fish Bucks.");
    const wallet = state.wallet + amount;
    if (wallet > maxWallet) return reject("Your wallet is full.");
    commit({ wallet });
    return { ok: true, wallet, message: "" };
  }

  function buyDemoPack() {
    return grantBucks(demoPack.bucks);
  }

  function unlockAllUpgrades() {
    const tiers = Object.fromEntries([...upgrades].map(([id, { values }]) => [id, values.length - 1]));
    commit({ unlocked: Object.keys(weapons), tiers });
  }

  function resetProgress() {
    settledRuns.clear();
    commit(readSave());
  }

  function settle(run, multiplier = 1) {
    const { id, balance } = run ?? {};
    if (typeof id !== "string" || !id.trim() || !Number.isInteger(balance) || balance < 0) {
      return reject("A finalized run is required.");
    }
    if (multiplier !== 1 && multiplier !== 2) return reject("Payout multiplier must be 1 or 2.");
    if (settledRuns.has(id)) return reject("This run was already collected.");
    const payout = balance * multiplier;
    const wallet = state.wallet + payout;
    if (wallet > maxWallet) return reject("This payout exceeds the supported wallet balance.");
    commit({ wallet, lastSettledRun: id });
    settledRuns.add(id);
    return { ok: true, payout, wallet, message: "" };
  }

  function completeTutorial(step) {
    if (step === undefined && state.tutorial.length !== tutorialSteps.length) {
      commit({ tutorial: [...tutorialSteps] });
    }
    else if (tutorialSteps.includes(step) && !state.tutorial.includes(step)) {
      commit({ tutorial: [...state.tutorial, step] });
    }
  }

  globalThis.FishProgress = Object.freeze({
    maps, regions, weapons, items, itemCount, useItem, tutorialSteps, demoPack, buyDemoPack,
    unlockAllMaps, grantBucks, unlockAllUpgrades, resetProgress,
    get wallet() { return state.wallet; },
    get weapon() { return state.weapon; },
    get tutorialSeen() { return state.tutorial.length === tutorialSteps.length; },
    get persistent() { return Boolean(storage); },
    hasTutorialStep: step => state.tutorial.includes(step),
    completeTutorial, isUnlocked, isMapCompleted, isMapUnlocked, completeMap, stats, shop, buy, equip, settle
  });
})();
