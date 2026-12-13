"use strict";
var TidySource = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // projects/tidy-room/src/model/index.ts
  var index_exports = {};
  __export(index_exports, {
    CanvasHitSource: () => CanvasHitSource,
    CanvasMaskSource: () => CanvasMaskSource,
    RoomBinCompletion: () => RoomBinCompletion,
    RoomCameraController: () => RoomCameraController,
    RoomCelebrationView: () => RoomCelebrationView,
    RoomEffectScope: () => RoomEffectScope,
    RoomFailureFlow: () => RoomFailureFlow,
    RoomFeedbackView: () => RoomFeedbackView,
    RoomFlightView: () => RoomFlightView,
    RoomHudView: () => RoomHudView,
    RoomImageLifecycle: () => RoomImageLifecycle,
    RoomInstructionBubble: () => RoomInstructionBubble,
    RoomIntroView: () => RoomIntroView,
    RoomOcclusion: () => RoomOcclusion,
    RoomPointerController: () => RoomPointerController,
    RoomRound: () => RoomRound,
    RoomSortingView: () => RoomSortingView,
    RoomSpriteView: () => RoomSpriteView,
    RoomTutorialController: () => RoomTutorialController,
    allItemsCleared: () => allItemsCleared,
    applyRoomRules: () => applyRoomRules,
    bakeRoomImage: () => bakeRoomImage,
    beginCollection: () => beginCollection,
    beginTray: () => beginTray,
    beginTrayTransfer: () => beginTrayTransfer,
    binReady: () => binReady,
    bindRoomImages: () => bindRoomImages,
    blurSpriteAlpha: () => blurSpriteAlpha,
    bootRoomProject: () => bootRoomProject,
    buildCategoryQueue: () => buildCategoryQueue,
    buildRoomItems: () => buildRoomItems,
    canFinish: () => canFinish,
    canPick: () => canPick,
    categoryQuotas: () => categoryQuotas,
    categoryRemaining: () => categoryRemaining,
    categoryScores: () => categoryScores,
    categoryTarget: () => categoryTarget,
    completeBin: () => completeBin,
    createRoomAudio: () => createRoomAudio,
    createRoomBootstrap: () => createRoomBootstrap,
    createRoomConfig: () => createRoomConfig,
    createRoomGame: () => createRoomGame,
    createRoomLocalHost: () => createRoomLocalHost,
    createRoomLocalization: () => createRoomLocalization,
    createRoomResponsive: () => createRoomResponsive,
    createRoomTutorialHand: () => createRoomTutorialHand,
    createRoomUi: () => createRoomUi,
    discardRoomProgress: () => discardRoomProgress,
    findMatchingBin: () => findMatchingBin,
    firstCategory: () => firstCategory,
    flightOutQuad: () => flightOutQuad,
    getRoomDocument: () => getRoomDocument,
    getRoomLevel: () => getRoomLevel,
    getRoomTutorialClock: () => getRoomTutorialClock,
    installRoomAssetBindings: () => installRoomAssetBindings,
    installRoomCreator: () => installRoomCreator,
    installRoomPlatform: () => installRoomPlatform,
    installRoomProgress: () => installRoomProgress,
    landInBin: () => landInBin,
    landInTray: () => landInTray,
    maskAt: () => maskAt,
    nextCategory: () => nextCategory,
    overlapRatio: () => overlapRatio,
    parseRoomDocument: () => parseRoomDocument,
    parseRoomLevel: () => parseRoomLevel,
    pickRoomItem: () => pickRoomItem,
    pointInPolygon: () => pointInPolygon,
    roomOutBack: () => roomOutBack,
    roomPunchFrames: () => roomPunchFrames,
    seededRandom: () => seededRandom,
    setRoomPause: () => setRoomPause,
    showRoomResult: () => showRoomResult,
    squaredSpriteDistance: () => squaredSpriteDistance,
    thinRoomItems: () => thinRoomItems,
    tutorialSteps: () => tutorialSteps
  });

  // projects/tidy-room/src/model/RoomOcclusion.ts
  function pointInPolygon(x, y, polygon) {
    let inside = false;
    for (let index = 0, previous = polygon.length - 2; index < polygon.length; previous = index, index += 2) {
      const ax = polygon[index], ay = polygon[index + 1], bx = polygon[previous], by = polygon[previous + 1];
      if (ay > y !== by > y && x < (bx - ax) * (y - ay) / (by - ay) + ax)
        inside = !inside;
    }
    return inside;
  }
  function overlapRatio(item, cover) {
    const left = Math.max(item.x - item.w / 2, cover.x - cover.w / 2), right = Math.min(item.x + item.w / 2, cover.x + cover.w / 2), top = Math.max(item.y - item.h / 2, cover.y - cover.h / 2), bottom = Math.min(item.y + item.h / 2, cover.y + cover.h / 2);
    return Math.max(0, right - left) * Math.max(0, bottom - top) / Math.min(item.w * item.h, cover.w * cover.h);
  }
  function maskAt(item, mask, x, y) {
    let u = (x - (item.x - item.w / 2)) / item.w;
    const v = (y - (item.y - item.h / 2)) / item.h;
    if (u < 0 || v < 0 || u >= 1 || v >= 1)
      return 0;
    if (item.flip)
      u = 0.9999 - u;
    return mask.bits[Math.floor(v * mask.h) * mask.w + Math.floor(u * mask.w)];
  }
  var RoomOcclusion = class {
    source;
    coverageCache = /* @__PURE__ */ new Map();
    threshold;
    constructor(source, threshold = 0.05) {
      if (!Number.isFinite(threshold) || threshold < 0 || threshold > 1)
        throw Error("Invalid occlusion threshold.");
      this.source = source;
      this.threshold = threshold;
    }
    reset() {
      this.coverageCache.clear();
      this.source.reset();
    }
    mask(item) {
      return this.source.mask(item);
    }
    coverage(item, cover) {
      const key = item.id + "|" + cover.id, cached = this.coverageCache.get(key);
      if (cached !== void 0)
        return cached;
      const base = this.mask(item), other = this.mask(cover);
      if (!base || !other)
        return overlapRatio(item, cover) > 0 ? 1 : 0;
      const left = Math.max(item.x - item.w / 2, cover.x - cover.w / 2), right = Math.min(item.x + item.w / 2, cover.x + cover.w / 2), top = Math.max(item.y - item.h / 2, cover.y - cover.h / 2), bottom = Math.min(item.y + item.h / 2, cover.y + cover.h / 2);
      let result2 = 0;
      if (right > left && bottom > top) {
        let covered = 0;
        for (let row = 0; row < base.h; row++) {
          const y = item.y - item.h / 2 + (row + 0.5) / base.h * item.h;
          if (y < top || y > bottom)
            continue;
          for (let col = 0; col < base.w; col++) {
            if (!base.bits[row * base.w + col])
              continue;
            const u = (col + 0.5) / base.w, x = item.x - item.w / 2 + (item.flip ? 1 - u : u) * item.w;
            if (x < left || x > right)
              continue;
            if (maskAt(cover, other, x, y))
              covered++;
          }
        }
        result2 = base.count ? covered / base.count : 0;
      }
      this.coverageCache.set(key, result2);
      return result2;
    }
    blockers(items, item, strict = false) {
      const children = [], covering = [];
      let total = 0;
      for (const cover of items) {
        if (cover === item || cover.done || cover.inTray || cover.z <= item.z)
          continue;
        if (cover.onBase === item) {
          children.push(cover);
          continue;
        }
        if (overlapRatio(item, cover) <= 0)
          continue;
        const coverage = this.coverage(item, cover);
        if (coverage > 0) {
          covering.push(cover);
          total += coverage;
        }
      }
      const visible = total > (strict ? 0 : this.threshold) ? covering : [];
      return children.length ? children.concat(visible) : visible;
    }
  };

  // projects/tidy-room/src/model/CategoryRules.ts
  function categoryRemaining(state, category, fallback = []) {
    let count = 0;
    for (const item of state.items.length ? state.items : fallback)
      if (item.cat === category && (!item.done || item.inTray))
        count++;
    for (const bin of state.bins)
      if (bin.cat === category && !bin.done)
        count -= Math.max(0, bin.target - bin.count);
    return Math.max(0, count);
  }
  function categoryTarget(state, category, maximum, fallback = []) {
    const remaining = categoryRemaining(state, category, fallback);
    return remaining <= maximum ? Math.max(1, remaining) : Math.ceil(remaining / Math.ceil(remaining / maximum));
  }
  function findMatchingBin(bins, category) {
    for (const bin of bins)
      if (bin.cat === category && !bin.done && bin.count < bin.target)
        return bin;
    return null;
  }
  function categoryScores(state, blockers) {
    const scores = {};
    for (const item of state.tray)
      scores[item.cat] = (scores[item.cat] || 0) + 3;
    for (const item of state.items) {
      if (item.done || item.inTray)
        continue;
      const covers = blockers(item), weight = !covers.length ? 1 : covers.every((cover) => !blockers(cover).length) ? 0.25 : 0;
      if (weight)
        scores[item.cat] = (scores[item.cat] || 0) + weight;
    }
    return scores;
  }
  function nextCategory(state, blockers, preferred, force = false, fallback = []) {
    if (state.items.length) {
      const available = {}, queued = {};
      for (const item of state.items)
        if ((!item.done || item.inTray) && available[item.cat] === void 0)
          available[item.cat] = categoryRemaining(state, item.cat, fallback) > 0;
      state.catQueue = state.catQueue.filter((category) => available[category]);
      for (const category of state.catQueue)
        queued[category] = true;
      for (const category in available)
        if (available[category] && !queued[category])
          state.catQueue.push(category);
    }
    if (!state.catQueue.length)
      return null;
    const active = {};
    for (const bin of state.bins)
      if (!bin.done)
        active[String(bin.cat)] = true;
    let candidates = [];
    state.catQueue.forEach((category, index) => {
      if (!active[category])
        candidates.push(index);
    });
    if (!candidates.length)
      candidates = state.catQueue.map((_, index) => index);
    const scores = categoryScores(state, blockers);
    let selected2 = candidates[0], highest = -1;
    for (const index of candidates) {
      const category = state.catQueue[index], score = (scores[category] || 0) + (category === preferred && (force || (scores[category] || 0) >= 2) ? 100 : 0);
      if (score > highest) {
        highest = score;
        selected2 = index;
      }
    }
    return state.catQueue.splice(selected2, 1)[0];
  }
  function allItemsCleared(items) {
    for (const item of items)
      if (!item.done || item.inTray)
        return false;
    return items.length > 0;
  }

  // projects/tidy-room/src/model/SortingActions.ts
  function canPick(item, paused, finished) {
    return !finished && !paused && !item.done && !item.inTray;
  }
  function beginCollection(state, item, bin) {
    item.done = true;
    bin.count++;
    state.busy++;
  }
  function beginTray(state, item) {
    item.done = true;
    item.inTray = true;
    state.tray.push(item);
    state.busy++;
  }
  function beginTrayTransfer(state, item, bin) {
    state.tray.splice(state.tray.indexOf(item), 1);
    item.inTray = false;
    bin.count++;
    state.busy++;
  }
  function landInBin(state, bin) {
    state.busy--;
    bin.landed++;
  }
  function landInTray(state) {
    state.busy--;
  }
  function binReady(bin) {
    return bin.landed >= bin.target && !bin.done;
  }
  function completeBin(state, bin) {
    if (bin.done)
      return false;
    bin.done = true;
    state.binsDone++;
    state.busy++;
    return true;
  }
  function canFinish(state, inFlight, flightCount) {
    let remaining = 0;
    for (const item of state.items)
      if (!item.done || item.inTray)
        remaining++;
    if (state.bins.length !== 0 && remaining !== 0)
      return "playing";
    return flightCount > 0 || state.busy > 0 || inFlight > 0 || state.bins.some((bin) => bin.count > bin.landed) ? "waiting" : "ready";
  }

  // projects/tidy-room/src/model/RoomRound.ts
  var RoomRound = class {
    score = 0;
    wrongCount = 0;
    firstInteracted = false;
    started = false;
    over = false;
    generation = 0;
    timers = /* @__PURE__ */ new Set();
    ports;
    constructor(ports) {
      this.ports = ports;
    }
    get isOver() {
      return this.over;
    }
    set isOver(value) {
      if (!value && this.over)
        this.cancelPending();
      this.over = value;
    }
    init() {
      this.cancelPending();
      this.score = 0;
      this.wrongCount = 0;
      this.over = false;
      this.firstInteracted = false;
      this.started = true;
    }
    onFirstInteraction() {
      if (this.firstInteracted)
        return;
      this.firstInteracted = true;
      this.ports.firstInteraction();
    }
    onCorrect() {
      if (!this.over)
        this.score++;
    }
    onWrong() {
      if (this.over)
        return;
      this.ports.playWrong();
      this.ports.feedback(4, 300);
      this.wrongCount++;
    }
    win() {
      if (this.over)
        return;
      this.over = true;
      this.later(500, () => this.ports.result("win"));
    }
    fail() {
      if (this.over)
        return;
      this.over = true;
      this.ports.feedback(8, 500);
      this.later(800, () => this.ports.result("fail"));
    }
    checkScore(target, success) {
      if (!(this.score >= target))
        return false;
      success();
      return true;
    }
    later(delay, callback) {
      const generation = this.generation;
      let token;
      token = this.ports.schedule(() => {
        this.timers.delete(token);
        if (generation === this.generation)
          callback();
      }, delay);
      this.timers.add(token);
    }
    cancelPending() {
      this.generation++;
      for (const token of this.timers)
        this.ports.cancel(token);
      this.timers.clear();
    }
    dispose() {
      this.cancelPending();
    }
  };

  // projects/tidy-room/src/model/RoomBuild.ts
  function seededRandom(seed) {
    let state = seed >>> 0 || 1;
    return () => {
      state = state + 1831565813 >>> 0;
      let value = state;
      value = Math.imul(value ^ value >>> 15, value | 1);
      value ^= value + Math.imul(value ^ value >>> 7, value | 61);
      return ((value ^ value >>> 14) >>> 0) / 4294967296;
    };
  }
  function categoryQuotas(counts, desired, protectedCounts = {}) {
    const categories = Object.keys(counts).filter((category) => counts[category] > 0).sort((a, b) => counts[a] - counts[b] || (a < b ? -1 : a > b ? 1 : 0)), minimum = (category) => Math.max(Math.min(3, counts[category]), protectedCounts[category] || 0), result2 = {};
    for (; ; ) {
      let total = 0, required2 = 0;
      for (const category of categories) {
        total += counts[category];
        required2 += minimum(category);
      }
      const budget = Math.min(desired, total), removable = categories.findIndex((category) => !protectedCounts[category]);
      if (removable >= 0 && categories.length > 1 && (required2 > budget || counts[categories[removable]] * budget / total < 2)) {
        categories.splice(removable, 1);
        continue;
      }
      const fixed = {};
      let changed = true, remaining = budget, weight = total;
      while (changed) {
        changed = false;
        remaining = budget;
        weight = 0;
        for (const category of categories)
          if (fixed[category])
            remaining -= minimum(category);
          else
            weight += counts[category];
        for (const category of categories)
          if (!fixed[category] && counts[category] * Math.max(0, remaining) / weight < minimum(category)) {
            fixed[category] = true;
            changed = true;
          }
      }
      const fractions = [];
      let assigned = 0;
      for (const category of categories) {
        const ideal = fixed[category] ? minimum(category) : counts[category] * remaining / weight;
        result2[category] = Math.min(counts[category], Math.floor(ideal + 1e-9));
        assigned += result2[category];
        fractions.push({ category, fraction: ideal - result2[category] });
      }
      fractions.sort((a, b) => b.fraction - a.fraction || (a.category < b.category ? -1 : 1));
      let left = budget - assigned;
      for (let index = 0; left > 0 && index < fractions.length; index++) {
        const category = fractions[index].category;
        if (result2[category] < counts[category]) {
          result2[category]++;
          left--;
        }
      }
      return result2;
    }
  }
  function tutorialSteps(level) {
    return level.tutSteps?.length ? level.tutSteps.slice(0, 3) : level.tutorial ? [level.tutorial] : [];
  }
  function thinRoomItems(items, level, keepPercent) {
    if (level.dist || keepPercent == null || keepPercent >= 100 || !items.length)
      return items;
    const ratio = Math.max(0, keepPercent) / 100, ordered = items.slice().sort((a, b) => b.z - a.z), depth = {}, layers = [];
    for (let index = 0; index < ordered.length; index++) {
      const item = ordered[index];
      let layer = 0;
      for (let cover = 0; cover < index; cover++) {
        const other = ordered[cover];
        if (other.z > item.z && depth[other.id] + 1 > layer && overlapRatio(item, other) > 0.15)
          layer = depth[other.id] + 1;
      }
      depth[item.id] = layer;
      (layers[layer] ??= []).push(item);
    }
    const random = seededRandom(((level.seed || 1) ^ 1540483477) >>> 0), rank = {}, tutorial = new Set(tutorialSteps(level));
    for (const layer of layers) {
      if (!layer)
        continue;
      for (let index = layer.length - 1; index > 0; index--) {
        const target = Math.floor(random() * (index + 1));
        [layer[index], layer[target]] = [layer[target], layer[index]];
      }
      layer.forEach((item, index) => rank[item.id] = (index + 0.5) / layer.length);
    }
    const counts = {}, protectedCounts = {}, categories = {};
    for (const item of items) {
      counts[item.cat] = (counts[item.cat] || 0) + 1;
      (categories[item.cat] ??= []).push(item);
      if (tutorial.has(item.id) || item.kids.length) {
        protectedCounts[item.cat] = (protectedCounts[item.cat] || 0) + 1;
        rank[item.id] = -1;
      }
    }
    const quotas = categoryQuotas(counts, Math.max(1, Math.round(items.length * ratio)), protectedCounts), retained = /* @__PURE__ */ new Set();
    for (const [category, group] of Object.entries(categories)) {
      group.sort((a, b) => rank[a.id] - rank[b.id]);
      for (let index = 0; index < (quotas[category] || 0) && index < group.length; index++)
        retained.add(group[index].id);
    }
    const result2 = items.filter((item) => retained.has(item.id));
    for (const item of result2)
      if (item.kids.length) {
        item.kids = item.kids.filter((child) => retained.has(child.id));
        item.stack = item.kids.length;
      }
    return result2;
  }
  function buildRoomItems(level, keepPercent = 100) {
    const zones = new Map(level.zones.map((zone) => [zone.id, zone.h || 0])), byId = /* @__PURE__ */ new Map();
    let items = level.items.map((definition) => {
      const b = definition.b, item = { id: definition.id, cat: definition.cat, src: definition.src, surf: definition.surf || null, poly: definition.poly || null, w: definition.w, h: definition.h, x: b[0] + definition.w / 2, y: b[1] + definition.h / 2, z: b[2], zone: definition.zone, stack: 0, level: definition.on ? 1 : 0, onBase: null, kids: [], fp: { x0: b[3], y0: b[4], x1: b[5], y1: b[6] }, floorX: 0, floorY: 0, key: 0, flip: !!definition.fl, drape: !!definition.dr, done: false, inTray: false };
      byId.set(item.id, item);
      return item;
    });
    level.items.forEach((definition, index) => {
      if (!definition.on)
        return;
      const parent = byId.get(definition.on);
      if (!parent)
        throw Error("Missing stack parent.");
      items[index].onBase = parent;
      parent.kids.push(items[index]);
      parent.stack++;
    });
    items = thinRoomItems(items, level, keepPercent);
    for (const item of items) {
      let root = item;
      const visited = /* @__PURE__ */ new Set();
      while (root.onBase) {
        if (visited.has(root.id))
          throw Error("Cyclic item stack.");
        visited.add(root.id);
        root = root.onBase;
      }
      item.floorX = (root.fp.x0 + root.fp.x1) / 2;
      item.floorY = root.fp.y1 + (zones.get(root.zone) || 0);
      item.key = item.drape ? -1e6 + item.floorY : item.floorY + item.level * 0.01 + (item.onBase ? item.fp.y1 * 1e-6 : 0);
    }
    items.sort((a, b) => a.z - b.z);
    return items;
  }
  function firstCategory(level) {
    return level.tutorial && level.items.find((item) => item.id === level.tutorial)?.cat || level.first;
  }
  function buildCategoryQueue(level, items, binTarget) {
    if (level.order?.length)
      return level.order.slice();
    const counts = {};
    for (const item of items)
      counts[item.cat] = (counts[item.cat] || 0) + 1;
    const queue = [];
    for (const category of Object.keys(level.cats))
      for (let bin = 0; bin < Math.max(1, Math.ceil((counts[category] || 0) / binTarget)); bin++)
        queue.push(category);
    const random = seededRandom(level.seed || 1);
    for (let index2 = queue.length - 1; index2 > 0; index2--) {
      const target = Math.floor(random() * (index2 + 1));
      [queue[index2], queue[target]] = [queue[target], queue[index2]];
    }
    const first = firstCategory(level), index = queue.indexOf(first);
    if (index > 0) {
      queue.splice(index, 1);
      queue.unshift(first);
    }
    if (queue[1] === first) {
      for (let candidate = 2; candidate < queue.length; candidate++)
        if (queue[candidate] !== first) {
          [queue[1], queue[candidate]] = [queue[candidate], queue[1]];
          break;
        }
    }
    return queue;
  }

  // projects/tidy-room/src/platform/CanvasMaskSource.ts
  var CanvasMaskSource = class {
    masks = /* @__PURE__ */ new Map();
    reset() {
      this.masks.clear();
    }
    mask(item) {
      const cached = this.masks.get(item.src);
      if (cached)
        return cached;
      const image4 = item.el;
      if (!image4?.complete || !image4.naturalWidth)
        return null;
      const width = image4.naturalWidth >= image4.naturalHeight ? 64 : Math.max(4, Math.round(64 * image4.naturalWidth / image4.naturalHeight)), height = image4.naturalHeight >= image4.naturalWidth ? 64 : Math.max(4, Math.round(64 * image4.naturalHeight / image4.naturalWidth));
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext("2d", { willReadFrequently: true });
      if (!context)
        throw Error("Image mask canvas is unavailable.");
      if (item.poly) {
        context.fillStyle = "#000";
        context.beginPath();
        for (let index = 0; index < item.poly.length; index += 2)
          context.lineTo(item.poly[index] / 1e3 * width, item.poly[index + 1] / 1e3 * height);
        context.closePath();
        context.fill();
      } else
        context.drawImage(image4, 0, 0, width, height);
      const rgba = context.getImageData(0, 0, width, height).data, bits = new Uint8Array(width * height);
      let count = 0;
      for (let pixel = 0; pixel < bits.length; pixel++)
        if (rgba[pixel * 4 + 3] > 50) {
          bits[pixel] = 1;
          count++;
        }
      const mask = { w: width, h: height, bits, count };
      this.masks.set(item.src, mask);
      return mask;
    }
  };

  // projects/tidy-room/src/content/RoomContent.ts
  function object(value, label) {
    if (!value || typeof value !== "object" || Array.isArray(value))
      throw Error(label + " must be an object.");
    return value;
  }
  function finite(value, label, minimum = -Infinity, maximum = Infinity) {
    if (typeof value !== "number" || !Number.isFinite(value) || value < minimum || value > maximum)
      throw Error(label + " is outside its allowed range.");
    return value;
  }
  function integer(value, label, minimum, maximum = Infinity) {
    const number = finite(value, label, minimum, maximum);
    if (!Number.isInteger(number))
      throw Error(label + " must be an integer.");
    return number;
  }
  function text(value, label) {
    if (typeof value !== "string" || !value.length || value.length > 200)
      throw Error(label + " must be nonempty text.");
    return value;
  }
  function id(value, label) {
    const result2 = text(value, label);
    if (!/^[a-zA-Z0-9_-]+$/.test(result2) || ["__proto__", "constructor", "toString", "prototype"].includes(result2))
      throw Error(label + " is not a valid id.");
    return result2;
  }
  function image(value, label) {
    const result2 = text(value, label);
    if (!/^\.\/assets\/images\/[a-zA-Z0-9_./-]+\.(?:png|jpe?g|webp)$/i.test(result2) || result2.split("/").includes(".."))
      throw Error(label + " must be a local source image file.");
    return result2;
  }
  function array(value, label) {
    if (!Array.isArray(value) || value.length > 5e3)
      throw Error(label + " must be an array of at most 5000 entries.");
    return value;
  }
  function parseRoomLevel(value) {
    const level = object(value, "Room");
    id(level.id, "Room id");
    text(level.name, "Room name");
    integer(level.seed, "Seed", 0, 4294967295);
    const world = object(level.world, "World");
    finite(world.w, "World width", 64, 1e4);
    finite(world.h, "World height", 64, 1e4);
    image(world.src, "World image");
    const zones = array(level.zones, "Zones"), zoneIds = /* @__PURE__ */ new Set();
    for (const entry of zones) {
      const zone = object(entry, "Zone"), name = id(zone.id, "Zone id");
      if (zoneIds.has(name))
        throw Error("Duplicate zone id.");
      zoneIds.add(name);
      finite(zone.h, "Zone height");
    }
    if (!zones.length)
      throw Error("A room needs a zone.");
    const categories = object(level.cats, "Categories");
    if (!Object.keys(categories).length)
      throw Error("A room needs a category.");
    for (const [key, entry] of Object.entries(categories)) {
      id(key, "Category id");
      const category = object(entry, "Category");
      text(category.name, "Category name");
      if (category.zones !== null) {
        for (const zone of array(category.zones, "Category zones"))
          if (!zoneIds.has(text(zone, "Category zone")))
            throw Error("Unknown category zone.");
      }
    }
    const entries = array(level.items, "Items");
    if (!entries.length)
      throw Error("A room needs an item.");
    const ids = /* @__PURE__ */ new Map(), present = /* @__PURE__ */ new Set();
    for (const entry of entries) {
      const item = object(entry, "Item"), name = id(item.id, "Item id");
      if (ids.has(name))
        throw Error("Duplicate item id.");
      ids.set(name, item);
      const category = id(item.cat, "Item category");
      if (!Object.hasOwn(categories, category))
        throw Error("Unknown item category.");
      present.add(category);
      finite(item.w, "Item width", 1, world.w);
      finite(item.h, "Item height", 1, world.h);
      image(item.src, "Item image");
      if (!zoneIds.has(id(item.zone, "Item zone")))
        throw Error("Unknown item zone.");
      const bounds = array(item.b, "Item bounds");
      if (bounds.length !== 7)
        throw Error("Item bounds need seven coordinates.");
      bounds.forEach((number, index) => finite(number, "Item coordinate " + index));
      integer(bounds[2], "Item depth", 0);
      if (bounds[5] < bounds[3] || bounds[6] < bounds[4])
        throw Error("Invalid item footprint.");
      if (item.fl !== void 0)
        integer(item.fl, "Item flip", 0, 1);
      if (item.dr !== void 0)
        integer(item.dr, "Item drape", 0, 1);
      if (item.r !== void 0)
        finite(item.r, "Item rotation", -360, 360);
      if (item.on !== void 0)
        id(item.on, "Parent item");
      if (item.poly !== void 0) {
        const polygon = array(item.poly, "Item polygon");
        if (polygon.length < 6 || polygon.length % 2)
          throw Error("A polygon needs at least three coordinate pairs.");
        polygon.forEach((number) => finite(number, "Polygon coordinate", 0, 1e3));
      }
    }
    for (const [name, item] of ids) {
      const visited = /* @__PURE__ */ new Set([name]);
      let current = item;
      while (current.on !== void 0) {
        const parent = id(current.on, "Parent item");
        if (visited.has(parent))
          throw Error("Cyclic item stack.");
        visited.add(parent);
        const next = ids.get(parent);
        if (!next)
          throw Error("Missing parent item.");
        if (next.b[2] >= current.b[2])
          throw Error("Stacked items must be above their parents.");
        current = next;
      }
    }
    const first = id(level.first, "First category");
    if (!present.has(first))
      throw Error("First category has no items.");
    if (level.order !== void 0) {
      for (const category of array(level.order, "Category order"))
        if (!present.has(id(category, "Ordered category")))
          throw Error("Ordered category has no items.");
    }
    if (level.tutorial !== void 0 && !ids.has(id(level.tutorial, "Tutorial item")))
      throw Error("Tutorial item is missing.");
    if (level.tutSteps !== void 0) {
      for (const step of array(level.tutSteps, "Tutorial steps"))
        if (!ids.has(id(step, "Tutorial step")))
          throw Error("Tutorial step is missing.");
    }
    if (level.camera !== void 0) {
      const camera = object(level.camera, "Camera");
      finite(camera.x, "Camera X", 0, world.w);
      finite(camera.y, "Camera Y", 0, world.h);
    }
    if (level.rules !== void 0) {
      const rules = object(level.rules, "Rules");
      for (const key of Object.keys(rules))
        if (!["binTarget", "traySlots", "activeBins", "itemKeep", "intro", "introDrop"].includes(key))
          throw Error("Unknown room rule.");
      integer(rules.binTarget, "Bin target", 1, 12);
      integer(rules.traySlots, "Tray slots", 3, 7);
      integer(rules.activeBins, "Active bins", 1, 3);
      integer(rules.itemKeep, "Item percentage", 1, 100);
      for (const key of ["intro", "introDrop"])
        if (rules[key] !== void 0 && typeof rules[key] !== "boolean")
          throw Error("Invalid intro option.");
    }
    if ((level.rules?.activeBins ?? 3) > present.size)
      throw Error("Choose no more active bins than item categories.");
    if (level.title !== void 0)
      object(level.title, "Title");
    if (level.source !== void 0)
      object(level.source, "Source notes");
    if (level.traySlots !== void 0 && (typeof level.traySlots !== "number" || !Number.isFinite(level.traySlots)))
      throw Error("Invalid legacy tray size.");
    if (level.dist !== void 0 && typeof level.dist !== "boolean")
      throw Error("Unsupported distribution mode.");
    if (level.camLimit !== void 0) {
      const limits = object(level.camLimit, "Camera limits");
      for (const [key, number] of Object.entries(limits)) {
        if (!["l", "r", "t", "b", "x", "y"].includes(key))
          throw Error("Unknown camera limit.");
        finite(number, "Camera limit", 0, 100);
      }
    }
    if (level.tutHand !== void 0 && typeof level.tutHand !== "boolean")
      throw Error("Invalid tutorial hand option.");
    if (level.tutAfter !== void 0 && typeof level.tutAfter !== "string")
      throw Error("Invalid post-tutorial hint option.");
    return structuredClone(value);
  }
  function parseRoomDocument(value) {
    const document3 = object(value, "Room document");
    if (document3.version !== 1)
      throw Error("Unsupported room document.");
    const levels = array(document3.levels, "Levels").map(parseRoomLevel);
    if (!levels.length)
      throw Error("A document needs a room.");
    const selected2 = id(document3.selected, "Selected room"), ids = /* @__PURE__ */ new Set();
    for (const level of levels) {
      if (ids.has(level.id))
        throw Error("Duplicate room id.");
      ids.add(level.id);
    }
    if (!ids.has(selected2))
      throw Error("Selected room is missing.");
    return { version: 1, selected: selected2, levels };
  }
  function applyRoomRules(config, level) {
    if (level.rules) {
      for (const key of ["binTarget", "traySlots", "activeBins", "itemKeep", "intro", "introDrop"])
        if (level.rules[key] !== void 0)
          config[key] = level.rules[key];
    }
  }

  // projects/tidy-room/src/content/RoomMediaPaths.ts
  var local = (value) => typeof value === "string" && /^\.\/assets\/(images|audio|fonts)\/[a-zA-Z0-9_./-]+$/.test(value) && !value.includes("..");
  function parseRoomMediaPaths(input) {
    if (!input || typeof input !== "object" || Array.isArray(input))
      throw Error("Invalid room media paths.");
    const data = input;
    if (data.version !== 1 || !data.paths || typeof data.paths !== "object" || Array.isArray(data.paths))
      throw Error("Invalid room media paths.");
    const result2 = /* @__PURE__ */ Object.create(null);
    for (const [from, to] of Object.entries(data.paths)) {
      if (!local(from) || !local(to))
        throw Error("Unsafe room media path.");
      result2[from] = to;
    }
    for (const [from, to] of Object.entries(result2))
      if (from !== to && Object.hasOwn(result2, to) && result2[to] !== to)
        throw Error("Room media paths must resolve in one step.");
    return result2;
  }
  function migrateRoomLevelMedia(level, paths) {
    const copy = structuredClone(level), resolve = (file) => Object.hasOwn(paths, file) ? paths[file] : file;
    copy.world.src = resolve(copy.world.src);
    for (const item of copy.items)
      item.src = resolve(item.src);
    return copy;
  }
  function migrateRoomMediaScope(scope, paths) {
    try {
      const data = JSON.parse(scope);
      if (!data || typeof data !== "object" || !data.level)
        return scope;
      const level = parseRoomLevel(data.level);
      return JSON.stringify({ ...data, level: migrateRoomLevelMedia(level, paths) });
    } catch {
      return scope;
    }
  }

  // projects/tidy-room/src/content/RoomRepository.ts
  var ROOM_DESIGNS_KEY = "new01.tidy.designs.v1";
  var RoomRepository = class {
    storage;
    media;
    constructor(storage, media2 = {}) {
      this.storage = storage;
      this.media = media2;
    }
    read() {
      const text2 = this.storage.getItem(ROOM_DESIGNS_KEY);
      if (!text2)
        return { version: 1, selected: null, levels: [] };
      const data = JSON.parse(text2);
      if (data.version !== 1 || !Array.isArray(data.levels) || data.selected !== null && typeof data.selected !== "string")
        throw Error("Saved room designs are invalid.");
      const levels = data.levels.map(parseRoomLevel).map((level) => migrateRoomLevelMedia(level, this.media)), ids = /* @__PURE__ */ new Set();
      for (const level of levels) {
        if (!level.id.startsWith("custom-room-") || ids.has(level.id))
          throw Error("Invalid custom room id.");
        ids.add(level.id);
      }
      if (data.selected && !ids.has(data.selected))
        throw Error("Selected room design is missing.");
      return { version: 1, selected: data.selected ?? null, levels };
    }
    saveAndSelect(level) {
      const valid = parseRoomLevel(level);
      if (!valid.id.startsWith("custom-room-"))
        throw Error("Only custom rooms may be saved.");
      const document3 = this.read(), index = document3.levels.findIndex((level2) => level2.id === valid.id);
      if (index < 0)
        document3.levels.push(valid);
      else
        document3.levels[index] = valid;
      document3.selected = valid.id;
      this.storage.setItem(ROOM_DESIGNS_KEY, JSON.stringify(document3));
    }
    select(id2) {
      const document3 = this.read();
      if (id2 && !document3.levels.some((level) => level.id === id2))
        throw Error("Choose an existing room.");
      document3.selected = id2;
      this.storage.setItem(ROOM_DESIGNS_KEY, JSON.stringify(document3));
    }
    selected() {
      const document3 = this.read();
      return document3.levels.find((level) => level.id === document3.selected) ?? null;
    }
    remove(id2) {
      const document3 = this.read();
      document3.levels = document3.levels.filter((level) => level.id !== id2);
      if (document3.selected === id2)
        document3.selected = null;
      this.storage.setItem(ROOM_DESIGNS_KEY, JSON.stringify(document3));
    }
  };

  // projects/tidy-room/src/model/InstructionFrame.ts
  var instructionArt = { body: { x: 24, y: 116, w: 2120, h: 460 }, cap: 228, stripX: 650, stripWidth: 256, tail: { x: 1004, y: 548, w: 164, h: 92 }, tailOverlap: 28 };
  function placeInstruction(size, area, target, hudBottom) {
    const left = Math.max(8, Math.min(area.width - size.width - 8, target.x - size.width / 2));
    let below = false, top = target.above - size.height;
    if (top < hudBottom + 8 && target.below + size.height < area.height - 8) {
      below = true;
      top = target.below;
    } else
      top = Math.max(10, Math.min(area.height - size.height - 8, top));
    return { left, top, tailX: Math.max(18, Math.min(size.width - 18, target.x - left)), below };
  }

  // projects/tidy-room/src/model/TutorialHandLayout.ts
  function tutorialHandSize(viewport) {
    const minimum = Math.min(viewport.width || 360, viewport.height || 640), height = Math.max(99, Math.min(164, minimum * 0.3168)) * 0.744;
    return { w: height * (204 / 262), h: height };
  }
  function tutorialHandClearance(viewport) {
    const size = tutorialHandSize(viewport);
    return (size.h + size.w * 0.14) * 1.06 + 8;
  }

  // projects/tidy-room/src/ui/MintPaperFrame.ts
  var image2 = null;
  function frameImage() {
    if (!image2) {
      image2 = new Image();
      image2.src = "./assets/images/ui/mint-instruction-frame.png";
    }
    return image2;
  }
  async function preloadMintFrame() {
    await frameImage().decode();
  }
  function paintMintFrame(canvas, size, options) {
    const bitmap2 = frameImage(), art = instructionArt, scale = size.corner / art.cap, tailWidth = art.tail.w * scale, tailHeight = art.tail.h * scale, overlap = art.tailOverlap * scale, extra = options.plain ? 0 : tailHeight - overlap, dpr = Math.min(3, options.dpr || 1), origin = options.below ? extra : 0;
    canvas.width = Math.ceil(size.width * dpr);
    canvas.height = Math.ceil((size.height + extra) * dpr);
    canvas.style.width = size.width + "px";
    canvas.style.height = size.height + extra + "px";
    canvas.style.top = (options.below ? -extra : 0) + "px";
    const context = canvas.getContext("2d");
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    context.clearRect(0, 0, size.width, size.height + extra);
    const { x, y, w, h } = art.body, c = art.cap, corner = size.corner, middleWidth = size.width - corner * 2, middleHeight = size.height - corner * 2;
    const patch = (sx, sy, sw, sh, dx, dy, dw, dh) => {
      if (dw > 0 && dh > 0)
        context.drawImage(bitmap2, sx, sy, sw, sh, dx, origin + dy, dw, dh);
    };
    patch(x, y, c, c, 0, 0, corner, corner);
    patch(x + w - c, y, c, c, size.width - corner, 0, corner, corner);
    patch(x, y + h - c, c, c, 0, size.height - corner, corner, corner);
    patch(x + w - c, y + h - c, c, c, size.width - corner, size.height - corner, corner, corner);
    patch(art.stripX, y, art.stripWidth, c, corner, 0, middleWidth, corner);
    patch(art.stripX, y + h - c, art.stripWidth, c, corner, size.height - corner, middleWidth, corner);
    patch(x, y + c, c, h - c * 2, 0, corner, corner, middleHeight);
    patch(x + w - c, y + c, c, h - c * 2, size.width - corner, corner, corner, middleHeight);
    patch(art.stripX, y + c, art.stripWidth, h - c * 2, corner, corner, middleWidth, middleHeight);
    if (!options.plain) {
      context.save();
      if (options.below) {
        context.translate(options.tailX, origin + overlap);
        context.rotate(Math.PI);
        context.drawImage(bitmap2, art.tail.x, art.tail.y, art.tail.w, art.tail.h, -tailWidth / 2, 0, tailWidth, tailHeight);
      } else
        context.drawImage(bitmap2, art.tail.x, art.tail.y, art.tail.w, art.tail.h, options.tailX - tailWidth / 2, origin + size.height - overlap, tailWidth, tailHeight);
      context.restore();
    }
  }

  // projects/tidy-room/src/ui/RoomInstructionBubble.ts
  var RoomInstructionBubble = class {
    ports;
    canvas = document.createElement("canvas");
    text = document.createElement("span");
    constructor(ports) {
      this.ports = ports;
      const element = ports.element();
      const style = document.createElement("style");
      style.textContent = "#tut-bubble::before{display:none!important}";
      document.head.append(style);
      element.style.background = "transparent";
      element.style.border = "0";
      element.style.borderRadius = "0";
      element.style.boxShadow = "none";
      element.style.padding = "0";
      element.style.whiteSpace = "normal";
      element.style.transform = "none";
      element.style.isolation = "isolate";
      element.style.boxSizing = "border-box";
      this.canvas.style.cssText = "position:absolute;left:0;pointer-events:none;z-index:0";
      this.canvas.setAttribute("aria-hidden", "true");
      this.text.style.cssText = "position:relative;display:inline-block;text-align:center;line-height:1.2;overflow-wrap:anywhere;z-index:1";
      element.replaceChildren(this.canvas, this.text);
    }
    measure(message) {
      const element = this.ports.element(), area = this.ports.area(), minimum = Math.min(area.width, area.height), paddingX = Math.max(12, minimum * 0.032), paddingY = Math.max(6, minimum * 0.016);
      this.text.innerHTML = message;
      this.text.style.whiteSpace = "nowrap";
      this.text.style.width = "auto";
      this.text.style.margin = "0";
      const natural = this.text.getBoundingClientRect().width, width = Math.min(area.width - 16, Math.max(80, natural + paddingX * 2));
      this.text.style.whiteSpace = "normal";
      this.text.style.width = width - paddingX * 2 + "px";
      this.text.style.margin = paddingY + "px " + paddingX + "px";
      const height = Math.max(32, this.text.getBoundingClientRect().height + paddingY * 2), corner = Math.min(height / 2, Math.max(12, Math.min(24, minimum * 0.045)));
      element.style.width = width + "px";
      element.style.height = height + "px";
      return { width, height, corner };
    }
    draw(size, tailX, below, plain) {
      paintMintFrame(this.canvas, size, { tailX, below, plain, dpr: this.ports.dpr() });
    }
    show(message, x, above, below) {
      const element = this.ports.element(), area = this.ports.area(), size = this.measure(message), handBottom = (above + below - 4) / 2 + tutorialHandClearance(area), placement = placeInstruction(size, area, { x: x - area.left, above: above - area.top, below: Math.max(below, handBottom) - area.top }, this.ports.hudBottom() - area.top);
      element.style.zIndex = "320";
      element.classList.remove("plain");
      element.classList.add("show");
      element.classList.toggle("below", placement.below);
      element.style.left = placement.left + "px";
      element.style.top = placement.top + "px";
      element.style.setProperty("--tail-x", placement.tailX + "px");
      this.draw(size, placement.tailX, placement.below, false);
    }
    rest(message) {
      const element = this.ports.element(), area = this.ports.area(), size = this.measure(message);
      element.classList.remove("below");
      element.classList.add("plain", "show");
      element.style.left = (area.width - size.width) / 2 + "px";
      element.style.top = Math.max(10, area.height * 0.5 - size.height) + "px";
      this.draw(size, size.width / 2, false, true);
    }
  };

  // projects/tidy-room/src/ui/RoomCelebrationArt.ts
  var celebrationArt = { file: "./assets/images/ui/mint-celebration-atlas-v2.png", size: 1254, cell: 627, regions: { star: { x: 0, y: 0 }, spark: { x: 627, y: 0 }, glow: { x: 0, y: 627 }, ring: { x: 627, y: 627 } } };
  var bitmap = null;
  function image3() {
    if (!bitmap) {
      bitmap = new Image();
      bitmap.src = celebrationArt.file;
    }
    return bitmap;
  }
  async function preloadCelebrationArt() {
    await image3().decode();
  }
  function celebrationParticle(kind, size, dpr) {
    const canvas = document.createElement("canvas"), scale = Math.min(3, dpr || 1), region = celebrationArt.regions[kind];
    canvas.width = canvas.height = Math.max(1, Math.round(size * scale));
    canvas.style.width = canvas.style.height = size + "px";
    canvas.style.position = "absolute";
    canvas.style.pointerEvents = "none";
    canvas.setAttribute("aria-hidden", "true");
    canvas.dataset.particle = kind;
    if (image3().complete && image3().naturalWidth)
      canvas.getContext("2d").drawImage(image3(), region.x, region.y, celebrationArt.cell, celebrationArt.cell, 0, 0, canvas.width, canvas.height);
    return canvas;
  }

  // projects/tidy-room/src/content/RoomAssets.ts
  function parseRoomAssets(value) {
    if (!value || typeof value !== "object")
      throw Error("Invalid room asset registry.");
    const data = value;
    if (data.version !== 1 || !Array.isArray(data.entries) || data.entries.length < 15)
      throw Error("Invalid room asset registry version/entries.");
    const ids = /* @__PURE__ */ new Set();
    const entries = data.entries.map((entry) => {
      if (!entry || typeof entry !== "object")
        throw Error("Invalid room UI asset.");
      const row = entry;
      if (typeof row.id !== "string" || !/^[a-zA-Z0-9_-]+$/.test(row.id) || ids.has(row.id))
        throw Error("Invalid/duplicate room UI asset id.");
      if (typeof row.file !== "string" || !/^\.\/assets\/(images|audio|fonts)\/[a-zA-Z0-9_./-]+$/.test(row.file) || row.file.includes(".."))
        throw Error("Unsafe room UI asset path.");
      ids.add(row.id);
      return { id: row.id, file: row.file };
    });
    return { version: 1, entries };
  }
  var RoomAssets = class {
    data;
    constructor(data) {
      this.data = structuredClone(data);
    }
    file(index) {
      if (!Number.isInteger(index) || index < 0 || index >= this.data.entries.length)
        throw Error("Unknown room UI asset index " + index);
      return this.data.entries[index].file;
    }
    urls() {
      return this.data.entries.map((entry) => entry.file);
    }
    install(root) {
      for (const index of [0, 1, 2, 3])
        root.style.setProperty("--d" + index, 'url("' + this.file(index) + '")');
      return this.urls();
    }
    bind(root) {
      for (const image4 of root.querySelectorAll("img[data-d]"))
        image4.src = this.file(Number(image4.getAttribute("data-d")));
    }
  };

  // projects/tidy-room/src/content/RoomStrings.ts
  function object2(value, label) {
    if (!value || typeof value !== "object" || Array.isArray(value))
      throw Error("Invalid " + label);
    return value;
  }
  function parseRoomStrings(value) {
    const data = object2(value, "room localization");
    if (data.version !== 1 || !Array.isArray(data.languages) || !data.languages.length || data.languages[0] !== "en" || data.languages.some((code) => typeof code !== "string" || !/^[a-z]{2,3}(?:-[a-z0-9]+)*$/.test(code)) || new Set(data.languages).size !== data.languages.length)
      throw Error("Invalid room languages.");
    const languages = data.languages;
    const table = (value2, label) => Object.fromEntries(Object.entries(object2(value2, label)).map(([key, row]) => {
      if (!key || !Array.isArray(row) || row.length !== languages.length || row.some((text2) => typeof text2 !== "string"))
        throw Error("Invalid " + label + " row " + key);
      return [key, [...row]];
    }));
    const lower = object2(data.lowerInSentence, "sentence case flags");
    for (const [code, flag] of Object.entries(lower))
      if (!languages.includes(code) || typeof flag !== "boolean")
        throw Error("Invalid sentence case flag.");
    return { version: 1, languages: [...languages], text: table(data.text, "room text"), phrases: table(data.phrases, "room phrases"), items: table(data.items, "item labels"), lowerInSentence: { ...lower } };
  }

  // projects/tidy-room/src/platform/RoomLocalization.ts
  function normalizeRoomLanguage(value) {
    const code = String(value || "").toLowerCase().replace(/_/g, "-"), base = code.split("-")[0];
    if (base === "zh")
      return /-(hant|tw|hk|mo)\b/.test(code) ? "zh-tw" : "zh";
    const aliases = { in: "id", iw: "he", nb: "no", nn: "no", tl: "fil" };
    return Object.hasOwn(aliases, base) ? aliases[base] : base;
  }
  var RoomLocalization = class {
    code = "en";
    idx = 0;
    langs;
    text;
    phrases;
    items;
    lowerInSentence;
    ports;
    constructor(data, ports) {
      this.ports = ports;
      const copy = structuredClone(data);
      this.langs = copy.languages;
      this.text = copy.text;
      this.phrases = copy.phrases;
      this.items = copy.items;
      this.lowerInSentence = copy.lowerInSentence;
    }
    init() {
      const query = (this.ports.search().match(/[?&]lang=([a-z]{2,3}(?:[-_][a-z0-9]+)*)/i) || [])[1], configured = this.ports.configuredLanguage(), candidates = [...query ? [query] : [], ...configured && configured !== "auto" ? [configured] : [], ...this.ports.languages(), this.ports.primaryLanguage() || "en"];
      for (const candidate of candidates) {
        const code = this.normalize(candidate), index = this.langs.indexOf(code);
        if (index >= 0) {
          this.code = code;
          this.idx = index;
          break;
        }
      }
      this.ports.setDocumentLanguage(this.code);
    }
    normalize(value) {
      return normalizeRoomLanguage(value);
    }
    t(key, value) {
      const row = Object.hasOwn(this.text, key) ? this.text[key] : void 0, text2 = row ? row[this.idx] || row[0] : key;
      return value === void 0 ? text2 : text2.replace("{x}", String(value));
    }
    phrase(value) {
      const key = String(value || "").trim(), row = Object.hasOwn(this.phrases, key) ? this.phrases[key] : void 0;
      return row ? row[this.idx] || row[0] : value;
    }
    cat(category, fallback) {
      const key = String(category).replace(/^g/, ""), row = Object.hasOwn(this.items, key) ? this.items[key] : void 0;
      if (row && (!fallback || fallback === row[0]))
        return row[this.idx] || row[0];
      return fallback || row?.[0] || String(category);
    }
    catInSentence(category, fallback) {
      const name = this.cat(category, fallback);
      return this.lowerInSentence[this.code] === true ? name.toLowerCase() : name;
    }
  };

  // projects/tidy-room/src/platform/RoomProject.ts
  var document2 = null;
  var selected = null;
  var assets = null;
  var strings = null;
  var media = {};
  function getRoomMediaPaths() {
    return { ...media };
  }
  function installRoomAssetBindings() {
    if (!assets)
      throw Error("Room assets are not ready.");
    return assets.install(window.document.documentElement);
  }
  function bindRoomImages(root) {
    if (!assets)
      throw Error("Room assets are not ready.");
    assets.bind(root);
  }
  function createRoomLocalization() {
    if (!strings)
      throw Error("Room localization is not ready.");
    const locale = new RoomLocalization(strings, { search: () => location.search, configuredLanguage: () => window.Config.lang, languages: () => navigator.languages || [], primaryLanguage: () => navigator.language || navigator.userLanguage || "en", setDocumentLanguage: (code) => {
      window.document.documentElement.lang = code;
    } });
    locale.init();
    return locale;
  }
  function getRoomLevel() {
    if (!selected)
      throw Error("Room project is not ready.");
    return structuredClone(selected);
  }
  function getRoomDocument() {
    if (!document2)
      throw Error("Room project is not ready.");
    return structuredClone(document2);
  }
  async function json(url) {
    const response = await fetch(url);
    if (!response.ok)
      throw Error("Room project request failed: " + response.status);
    return response.json();
  }
  function script(name) {
    return new Promise((resolve, reject) => {
      const element = window.document.createElement("script");
      element.src = "./" + name;
      element.onload = () => resolve();
      element.onerror = () => reject(Error("Room script failed: " + name));
      window.document.body.append(element);
    });
  }
  async function bootRoomProject() {
    const runtime2 = await json("./content/runtime.json");
    if (!runtime2 || !Array.isArray(runtime2.scripts) || !runtime2.scripts.length || !runtime2.scripts.every((name) => typeof name === "string" && /^[a-zA-Z0-9_-]+\.js$/.test(name)))
      throw Error("Invalid room runtime manifest.");
    const [levels, uiAssets, localization, mediaPaths] = await Promise.all([json("./content/levels.json"), json("./content/ui-assets.json"), json("./content/localization.json"), json("./content/media-paths.json")]);
    media = parseRoomMediaPaths(mediaPaths);
    document2 = parseRoomDocument(levels);
    document2.levels = document2.levels.map((level) => migrateRoomLevelMedia(level, media));
    assets = new RoomAssets(parseRoomAssets(uiAssets));
    strings = parseRoomStrings(localization);
    selected = new RoomRepository(localStorage, media).selected() ?? document2.levels.find((level) => level.id === document2.selected);
    await Promise.all([preloadMintFrame(), preloadCelebrationArt()]);
    for (const name of runtime2.scripts)
      await script(name);
  }

  // projects/tidy-room/src/platform/RoomResponsive.ts
  function roomSafeTop(height, portrait, inset, screen2) {
    return portrait && inset < 1 && Math.max(screen2.width || 0, screen2.height || 0) - height < 20 ? Math.round(Math.min(56, Math.max(40, height * 0.05))) : null;
  }
  function applyRoomPlatform(root, userAgent, maxTouchPoints, search) {
    if (/Android/i.test(userAgent))
      root.classList.add("is-android");
    if (/iPad/.test(userAgent) || /Macintosh/.test(userAgent) && maxTouchPoints > 1 || /[?&]ipad=1\b/.test(search))
      root.classList.add("is-ipad");
  }
  var RoomResponsive = class {
    isPortrait = true;
    width = 0;
    height = 0;
    callbacks = [];
    ports;
    initialized = false;
    resizeTimer = null;
    timers = /* @__PURE__ */ new Set();
    constructor(ports) {
      this.ports = ports;
    }
    init() {
      if (this.initialized)
        return;
      this.initialized = true;
      this.update();
      this.ports.events.addEventListener("resize", this.onResizeEvent);
      this.ports.events.addEventListener("orientationchange", this.onOrientation);
    }
    later(callback, delay) {
      let token;
      token = this.ports.schedule(() => {
        if (!this.timers.delete(token))
          return;
        callback();
      }, delay);
      this.timers.add(token);
      return token;
    }
    onResizeEvent = () => {
      if (!this.initialized)
        return;
      if (this.resizeTimer !== null) {
        this.ports.cancel(this.resizeTimer);
        this.timers.delete(this.resizeTimer);
      }
      this.resizeTimer = this.later(() => {
        this.resizeTimer = null;
        this.update();
      }, 50);
    };
    onOrientation = () => {
      if (!this.initialized)
        return;
      this.later(this.update, 100);
      this.later(this.update, 300);
    };
    update = () => {
      const size = this.ports.viewport();
      this.width = size.width;
      this.height = size.height;
      this.isPortrait = size.height >= size.width;
      this.ports.body.classList.toggle("portrait", this.isPortrait);
      this.ports.body.classList.toggle("landscape", !this.isPortrait);
      this.updateSafeTop(this.height, this.isPortrait);
      for (const callback of [...this.callbacks])
        callback(this.width, this.height, this.isPortrait);
    };
    updateSafeTop(height, portrait) {
      if (!this.ports.root.classList.contains("is-android"))
        return;
      const value = roomSafeTop(height, portrait, this.ports.safeInset(), this.ports.screen());
      if (value === null)
        this.ports.root.style.removeProperty("--safe-top");
      else
        this.ports.root.style.setProperty("--safe-top", value + "px");
    }
    onResize(callback) {
      if (!this.callbacks.includes(callback))
        this.callbacks.push(callback);
      return () => {
        const index = this.callbacks.indexOf(callback);
        if (index >= 0)
          this.callbacks.splice(index, 1);
      };
    }
    vw(value) {
      return this.width * value / 100;
    }
    vh(value) {
      return this.height * value / 100;
    }
    vmin(value) {
      return Math.min(this.width, this.height) * value / 100;
    }
    vmax(value) {
      return Math.max(this.width, this.height) * value / 100;
    }
    dispose() {
      this.ports.events.removeEventListener("resize", this.onResizeEvent);
      this.ports.events.removeEventListener("orientationchange", this.onOrientation);
      for (const token of this.timers)
        this.ports.cancel(token);
      this.timers.clear();
      this.resizeTimer = null;
      this.callbacks.length = 0;
      this.ports.disposeInset();
      this.initialized = false;
    }
  };
  function installRoomPlatform() {
    applyRoomPlatform(document.documentElement, navigator.userAgent, navigator.maxTouchPoints, location.search);
  }
  function createRoomResponsive() {
    let probe = null;
    return new RoomResponsive({ root: document.documentElement, body: document.body, events: window, viewport: () => ({ width: innerWidth, height: innerHeight }), screen: () => ({ width: screen.width, height: screen.height }), safeInset: () => {
      if (!probe) {
        probe = document.createElement("div");
        probe.style.cssText = "position:fixed;left:0;top:0;width:0;visibility:hidden;pointer-events:none;padding-top:env(safe-area-inset-top, 0px)";
        document.body.append(probe);
      }
      return parseFloat(getComputedStyle(probe).paddingTop) || 0;
    }, schedule: (callback, delay) => window.setTimeout(callback, delay), cancel: (token) => window.clearTimeout(token), disposeInset: () => {
      probe?.remove();
      probe = null;
    } });
  }

  // projects/tidy-room/src/platform/RoomAudio.ts
  var RoomAudio = class {
    sfxHowl = null;
    bgHowl = null;
    _devHowls = /* @__PURE__ */ Object.create(null);
    activeSfxIds = /* @__PURE__ */ Object.create(null);
    bgMusicId = null;
    muted = false;
    _useSprite = false;
    ports;
    initialized = false;
    disposed = false;
    epoch = 0;
    bgRequest = 0;
    requests = /* @__PURE__ */ new Map();
    constructor(ports) {
      this.ports = ports;
      ports.engine.autoSuspend = false;
    }
    allowed() {
      return !this.disposed && !this.muted && this.ports.interacted() && this.ports.visible();
    }
    init() {
      if (this.initialized || this.disposed)
        return;
      this.initialized = true;
      const config = this.ports.config();
      this._useSprite = !!config.spriteMap && Object.keys(config.spriteMap).length > 0;
      if (this._useSprite)
        this.sfxHowl = this.ports.create({ src: [config.sfxSprite], format: ["m4a"], sprite: config.spriteMap, volume: config.sfxVolume, preload: true, pool: 10, onloaderror: (_id, error) => this.ports.warn("SFX load failed.", error), onplayerror: (id2, error) => {
          this.ports.warn("SFX playback is waiting for audio unlock.", error);
          const epoch = this.epoch, howl = this.sfxHowl;
          howl?.once("unlock", () => {
            if (this.allowed() && epoch === this.epoch && Object.values(this.activeSfxIds).includes(id2))
              howl.play(id2);
          });
        } });
      if (config.bgMusic)
        this.bgHowl = this.ports.create({ src: [config.bgMusic], format: ["m4a"], loop: true, volume: config.bgVolume, preload: true, onloaderror: (_id, error) => this.ports.warn("Background audio load failed.", error), onplayerror: (_id, error) => {
          this.ports.warn("Background playback is waiting for audio unlock.", error);
          const request = this.bgRequest;
          this.bgHowl?.once("unlock", () => {
            if (this.allowed() && request === this.bgRequest)
              this.playBg();
          });
        } });
    }
    unlockCtx() {
      const context = this.ports.engine.ctx;
      if (!context || this.disposed)
        return;
      this.resumeContext();
      try {
        const buffer = context.createBuffer(1, 1, 22050), source = context.createBufferSource();
        source.buffer = buffer;
        source.connect(context.destination);
        if (source.start)
          source.start(0);
        else
          source.noteOn?.(0);
      } catch {
      }
    }
    resumeContext() {
      const context = this.ports.engine.ctx;
      if (!context || context.state === "running")
        return;
      try {
        const result2 = context.resume();
        if (result2)
          void result2.catch((error) => this.ports.warn("Audio context could not resume yet.", error));
      } catch (error) {
        this.ports.warn("Audio context could not resume yet.", error);
      }
    }
    _getDevHowl(name) {
      if (!/^[a-zA-Z0-9_-]+$/.test(name))
        return null;
      if (this._devHowls[name])
        return this._devHowls[name];
      const config = this.ports.config(), howl = this.ports.create({ src: ["./assets/audio/" + name + ".m4a", "./assets/audio/" + name + ".mp3"], format: ["m4a", "mpeg"], volume: config.sfxVolume, preload: true, onloaderror: (_id, error) => this.ports.warn("Local sound could not load: " + name, error), onplayerror: () => {
        const epoch = this.epoch, request = this.requests.get(name);
        howl.once("unlock", () => {
          if (this.allowed() && epoch === this.epoch && request === this.requests.get(name))
            this.play(name);
        });
      } });
      this._devHowls[name] = howl;
      return howl;
    }
    play(name, loop = false, volume) {
      if (!this.allowed())
        return null;
      this.init();
      const config = this.ports.config(), request = (this.requests.get(name) || 0) + 1;
      this.requests.set(name, request);
      const epoch = this.epoch;
      if (this._useSprite) {
        const howl2 = this.sfxHowl;
        if (!howl2 || !Object.hasOwn(config.spriteMap || {}, name))
          return null;
        if (howl2.state() !== "loaded") {
          howl2.once("load", () => {
            if (this.allowed() && epoch === this.epoch && this.requests.get(name) === request)
              this.play(name, loop, volume);
          });
          return null;
        }
        this.stop(name);
        const id3 = howl2.play(name);
        if (id3 == null)
          return null;
        howl2.volume(volume === void 0 ? config.sfxVolume : volume, id3);
        if (loop)
          howl2.loop(true, id3);
        this.activeSfxIds[name] = id3;
        if (!loop)
          howl2.once("end", () => {
            if (this.activeSfxIds[name] === id3)
              delete this.activeSfxIds[name];
          }, id3);
        return id3;
      }
      const howl = this._getDevHowl(name);
      if (!howl)
        return null;
      if (howl.state() !== "loaded") {
        howl.once("load", () => {
          if (this.allowed() && epoch === this.epoch && request === this.requests.get(name))
            this.play(name, loop, volume);
        });
        return null;
      }
      howl.stop();
      const id2 = howl.play();
      if (id2 == null)
        return null;
      if (volume !== void 0)
        howl.volume(volume, id2);
      if (loop)
        howl.loop(true, id2);
      return id2;
    }
    stop(name) {
      this.requests.set(name, (this.requests.get(name) || 0) + 1);
      if (this._useSprite) {
        const id2 = this.activeSfxIds[name];
        if (id2 !== void 0 && this.sfxHowl) {
          this.sfxHowl.stop(id2);
          delete this.activeSfxIds[name];
        }
      } else
        this._devHowls[name]?.stop();
    }
    fade(name, duration = 300) {
      duration = duration || 300;
      if (this._useSprite) {
        const id2 = this.activeSfxIds[name], howl = this.sfxHowl;
        if (id2 === void 0 || !howl)
          return;
        const value = howl.volume(id2), epoch = this.epoch;
        howl.fade(typeof value === "number" ? value : this.ports.config().sfxVolume, 0, duration, id2);
        howl.once("fade", () => {
          if (this.disposed || epoch !== this.epoch)
            return;
          howl.stop(id2);
          if (this.activeSfxIds[name] === id2)
            delete this.activeSfxIds[name];
        }, id2);
      } else {
        const howl = this._devHowls[name];
        if (howl) {
          const value = howl.volume();
          howl.fade(typeof value === "number" ? value : this.ports.config().sfxVolume, 0, duration);
        }
      }
    }
    fadeAll(duration) {
      for (const name of this._useSprite ? Object.keys(this.activeSfxIds) : Object.keys(this._devHowls))
        this.fade(name, duration);
    }
    stopAllSfx() {
      this.epoch++;
      this.sfxHowl?.stop();
      this.activeSfxIds = /* @__PURE__ */ Object.create(null);
      for (const howl of Object.values(this._devHowls))
        howl.stop();
    }
    playBg() {
      if (!this.allowed())
        return;
      this.init();
      const howl = this.bgHowl;
      if (!howl)
        return;
      const request = ++this.bgRequest;
      if (howl.state() !== "loaded") {
        howl.once("load", () => {
          if (this.allowed() && request === this.bgRequest)
            this.playBg();
        });
        return;
      }
      if (!howl.playing(this.bgMusicId))
        this.bgMusicId = howl.play() ?? null;
    }
    fadeBg(duration = 500) {
      const howl = this.bgHowl, id2 = this.bgMusicId;
      if (!howl || id2 === null || !howl.playing(id2))
        return;
      const volume = this.ports.config().bgVolume;
      howl.fade(volume, 0, duration || 500, id2);
      howl.once("fade", () => {
        if (this.disposed)
          return;
        howl.stop(id2);
        howl.volume(volume, id2);
        if (this.bgMusicId === id2)
          this.bgMusicId = null;
      }, id2);
    }
    stopBg() {
      this.bgRequest++;
      this.bgHowl?.stop();
      this.bgMusicId = null;
    }
    stopAll() {
      this.muted = true;
      this.ports.engine.mute(true);
      this.stopBg();
      this.stopAllSfx();
    }
    resume() {
      if (this.disposed || !this.ports.visible())
        return;
      this.muted = false;
      this.ports.engine.mute(false);
      if (this.ports.interacted()) {
        this.resumeContext();
        this.playBg();
      }
    }
    recoverContext() {
      if (!this.disposed && this.ports.engine.ctx?.state === "interrupted")
        this.resumeContext();
    }
    setupMraid() {
    }
    dispose() {
      if (this.disposed)
        return;
      this.stopAll();
      this.disposed = true;
      this.sfxHowl?.unload();
      this.bgHowl?.unload();
      for (const howl of Object.values(this._devHowls))
        howl.unload();
    }
  };

  // projects/tidy-room/src/platform/RoomLocalHost.ts
  var RoomLocalHost = class {
    ready = false;
    available = false;
    userHasInteracted = false;
    firstTapDone = false;
    ports;
    initialized = false;
    tracking = false;
    disposed = false;
    firstTimer = null;
    waiting = /* @__PURE__ */ new Set();
    constructor(ports) {
      this.ports = ports;
      ports.documentEvents.addEventListener("visibilitychange", this.onVisibility);
    }
    getStoreUrl() {
      return "";
    }
    openStore() {
    }
    openStoreSafe() {
    }
    init() {
      if (this.initialized || this.disposed)
        return;
      this.initialized = true;
      this.ready = true;
      this.ports.ready();
    }
    start() {
      this.init();
    }
    onReady() {
      this.init();
    }
    whenViewable(callback) {
      if (this.disposed)
        return;
      if (this.ports.visible())
        callback();
      else
        this.waiting.add(callback);
    }
    onVisibility = () => {
      if (this.disposed || !this.ports.visible())
        return;
      const callbacks = [...this.waiting];
      this.waiting.clear();
      for (const callback of callbacks)
        callback();
    };
    unlockAudio(callback) {
      if (this.disposed)
        return;
      const audio = this.ports.audio();
      audio.init();
      audio.unlockCtx();
      this.userHasInteracted = true;
      audio.playBg();
      callback?.();
    }
    firstInteraction = () => {
      if (this.disposed || this.userHasInteracted)
        return;
      this.firstTimer = this.ports.schedule(() => {
        this.firstTimer = null;
        if (!this.disposed)
          this.firstTapDone = true;
      }, 0);
      this.unlockAudio();
      for (const type of ["pointerdown", "touchstart", "mousedown"])
        this.ports.events.removeEventListener(type, this.firstInteraction, true);
    };
    touchRecovery = () => {
      if (!this.disposed && this.userHasInteracted && this.ports.visible())
        this.ports.audio().recoverContext?.();
    };
    trackFirstInteraction() {
      if (this.tracking || this.disposed)
        return;
      this.tracking = true;
      for (const type of ["pointerdown", "touchstart", "mousedown"])
        this.ports.events.addEventListener(type, this.firstInteraction, { capture: true, passive: true });
      this.ports.events.addEventListener("touchstart", this.touchRecovery, { passive: true });
    }
    dispose() {
      if (this.disposed)
        return;
      this.disposed = true;
      this.waiting.clear();
      if (this.firstTimer !== null)
        this.ports.cancel(this.firstTimer);
      this.firstTimer = null;
      for (const type of ["pointerdown", "touchstart", "mousedown"])
        this.ports.events.removeEventListener(type, this.firstInteraction, true);
      this.ports.events.removeEventListener("touchstart", this.touchRecovery);
      this.ports.documentEvents.removeEventListener("visibilitychange", this.onVisibility);
    }
  };

  // projects/tidy-room/src/platform/RoomBootstrap.ts
  var RoomBootstrap = class {
    tapCount = 0;
    tapListenerAdded = false;
    ports;
    running = false;
    initializing = false;
    displayed = false;
    disposed = false;
    generation = 0;
    frames = /* @__PURE__ */ new Set();
    constructor(ports) {
      this.ports = ports;
    }
    setupTapToStore() {
    }
    initAd() {
      if (!this.ports.host.ready || this.initializing || this.disposed)
        return;
      this.initializing = true;
      const generation = this.generation;
      this.ports.audio.init();
      this.ports.announce("LOADING");
      this.ports.preload(() => {
        if (this.disposed || generation !== this.generation)
          return;
        this.ports.announce("LOADED");
        this.ports.host.whenViewable(() => {
          if (this.disposed || generation !== this.generation || this.displayed)
            return;
          this.displayed = true;
          this.ports.showGame();
          this.ports.initializeRound();
          this.ports.startGame();
          this.ports.announce("DISPLAYED");
          this.ports.debug();
          this.frame(() => this.frame(() => this.ports.hidePreloader()));
        });
      });
    }
    frame(callback) {
      const generation = this.generation;
      let token;
      token = this.ports.frame(() => {
        this.frames.delete(token);
        if (!this.disposed && generation === this.generation)
          callback();
      });
      this.frames.add(token);
    }
    onVisibility = () => {
      if (this.disposed)
        return;
      const hidden = !this.ports.visible();
      if (hidden)
        this.ports.audio.stopAll();
      else
        this.ports.audio.resume();
      this.ports.pause("visibility", hidden);
    };
    onPageHide = () => {
      if (this.disposed)
        return;
      this.ports.audio.stopAll();
      this.ports.pause("pagehide", true);
    };
    onPageShow = (event) => {
      if (this.disposed)
        return;
      if (event.persisted) {
        this.ports.reload();
        return;
      }
      this.ports.pause("pagehide", false);
      if (this.ports.visible())
        this.ports.audio.resume();
    };
    onReady = () => {
      if (this.disposed)
        return;
      this.ports.documentEvents.removeEventListener("DOMContentLoaded", this.onReady);
      this.ports.host.init();
    };
    run() {
      if (this.running || this.disposed)
        return;
      this.running = true;
      this.ports.responsive.init();
      this.ports.host.trackFirstInteraction();
      this.ports.documentEvents.addEventListener("visibilitychange", this.onVisibility);
      this.ports.windowEvents.addEventListener("pagehide", this.onPageHide);
      this.ports.windowEvents.addEventListener("pageshow", this.onPageShow);
      if (this.ports.readyState() === "complete" || this.ports.readyState() === "interactive")
        this.ports.host.init();
      else
        this.ports.documentEvents.addEventListener("DOMContentLoaded", this.onReady);
    }
    dispose() {
      if (this.disposed)
        return;
      this.disposed = true;
      this.generation++;
      for (const token of this.frames)
        this.ports.cancelFrame(token);
      this.frames.clear();
      this.ports.documentEvents.removeEventListener("DOMContentLoaded", this.onReady);
      this.ports.documentEvents.removeEventListener("visibilitychange", this.onVisibility);
      this.ports.windowEvents.removeEventListener("pagehide", this.onPageHide);
      this.ports.windowEvents.removeEventListener("pageshow", this.onPageShow);
      this.ports.disposeGame?.();
      this.ports.disposeBrowserHost?.();
      this.ports.disposeUi?.();
      this.ports.host.dispose();
      this.ports.responsive.dispose();
      this.ports.audio.dispose();
    }
  };

  // projects/tidy-room/src/platform/RoomPause.ts
  var reasons = /* @__PURE__ */ new Set();
  var applied = false;
  function setRoomPause(reason, value) {
    if (value)
      reasons.add(reason);
    else
      reasons.delete(reason);
    const game = window.Game;
    if (!game)
      return;
    const paused = reasons.size > 0;
    if (paused === applied)
      return;
    applied = paused;
    window.Tutorial?.setPaused(paused);
    if (paused)
      game.pause();
    else
      game.resume();
  }

  // projects/tidy-room/src/model/RoomLoadingProgress.ts
  var RoomLoadingProgress = class {
    first = 0;
    previous = 0;
    value = 0;
    step(time, loaded, total, minimum = 1100) {
      if (!this.first) {
        this.first = time;
        this.previous = time;
      }
      const delta = Math.min(0.05, (time - this.previous) / 1e3);
      this.previous = time;
      const elapsed = Math.min(1, (time - this.first) / minimum), eased = 1 - Math.pow(1 - elapsed, 2.2), resources = total ? loaded / total : 1, target = Math.min(eased, resources < 1 ? Math.min(0.97, resources) : 1);
      this.value += (target - this.value) * (1 - Math.exp(-10 * delta));
      if (target >= 1 && this.value > 0.995)
        this.value = 1;
      return this.value;
    }
  };
  function roomScreenShake(elapsed, strength, duration, random) {
    if (elapsed >= duration)
      return { x: 0, y: 0, finished: true };
    const remaining = 1 - elapsed / duration;
    return { x: (random() * 2 - 1) * strength * remaining, y: (random() * 2 - 1) * strength * remaining, finished: false };
  }

  // projects/tidy-room/src/platform/RoomPreloader.ts
  var RoomPreloader = class {
    PRELOAD_MIN_MS = 1100;
    images = [];
    ports;
    timers = /* @__PURE__ */ new Set();
    frames = /* @__PURE__ */ new Set();
    listeners = /* @__PURE__ */ new Set();
    revision = 0;
    disposed = false;
    constructor(ports) {
      this.ports = ports;
    }
    delay(callback, duration, revision) {
      const token = this.ports.schedule(() => {
        this.timers.delete(token);
        if (!this.disposed && revision === this.revision)
          callback();
      }, duration);
      this.timers.add(token);
    }
    preload(done) {
      if (this.disposed)
        return;
      this.reset();
      const revision = this.revision;
      const files = [...new Set(this.ports.files().filter((file) => /^data:image\//i.test(file) || /\.(png|jpe?g|webp|avif|gif|svg)(?:[?#]|$)/i.test(file)))], progress2 = new RoomLoadingProgress();
      let loaded = 0, finished = false;
      this.ports.ready();
      this.ports.paint(0);
      const request = (file, attempt) => {
        if (this.disposed || revision !== this.revision)
          return;
        const image4 = this.ports.image();
        this.images.push(image4);
        let settled = false;
        const clean = () => {
          image4.removeEventListener("load", onLoad);
          image4.removeEventListener("error", onError);
          this.listeners.delete(clean);
        };
        const current = () => !this.disposed && revision === this.revision;
        const complete = () => {
          if (!current())
            return;
          loaded++;
        };
        const onLoad = () => {
          if (settled)
            return;
          settled = true;
          clean();
          if (!current())
            return;
          if (image4.decode)
            void image4.decode().then(complete, complete);
          else
            complete();
        };
        const onError = () => {
          if (settled)
            return;
          settled = true;
          clean();
          if (!current())
            return;
          if (attempt < 4)
            this.delay(() => request(file, attempt + 1), 400 * (attempt + 1), revision);
          else
            complete();
        };
        this.listeners.add(clean);
        image4.addEventListener("load", onLoad);
        image4.addEventListener("error", onError);
        const hash = file.indexOf("#"), base = hash < 0 ? file : file.slice(0, hash), fragment = hash < 0 ? "" : file.slice(hash);
        image4.src = attempt > 0 && !file.startsWith("data:") ? base + (base.includes("?") ? "&" : "?") + "r=" + attempt + fragment : file;
        if (image4.complete) {
          if (image4.naturalWidth)
            onLoad();
          else
            onError();
        }
      };
      const frame = (time) => {
        if (this.disposed || revision !== this.revision || finished)
          return;
        const value = progress2.step(time, loaded, files.length, this.PRELOAD_MIN_MS);
        this.ports.paint(value);
        if (value >= 1) {
          finished = true;
          this.delay(done, 120, revision);
          return;
        }
        const token2 = this.ports.frame((time2) => {
          this.frames.delete(token2);
          frame(time2);
        });
        this.frames.add(token2);
      };
      for (const file of files)
        request(file, 0);
      const token = this.ports.frame((time) => {
        this.frames.delete(token);
        frame(time);
      });
      this.frames.add(token);
    }
    reset() {
      this.revision++;
      for (const token of this.timers)
        this.ports.cancel(token);
      for (const token of this.frames)
        this.ports.cancelFrame(token);
      for (const clean of [...this.listeners])
        clean();
      this.timers.clear();
      this.frames.clear();
      this.listeners.clear();
      this.images.length = 0;
    }
    dispose() {
      this.reset();
      this.disposed = true;
    }
  };

  // projects/tidy-room/src/ui/RoomLoadingArt.ts
  var RoomLoadingArt = class {
    canvas;
    star = null;
    constructor(canvas) {
      this.canvas = canvas;
    }
    paint(width, progress2, dpr) {
      width = Math.max(100, width);
      const height = 40, corner = 18;
      paintMintFrame(this.canvas, { width, height, corner }, { plain: true, below: false, tailX: width / 2, dpr });
      const context = this.canvas.getContext("2d");
      this.star ??= celebrationParticle("star", 24, 3);
      context.save();
      context.beginPath();
      context.rect(13, 7, (width - 26) * Math.max(0, Math.min(1, progress2)), 26);
      context.clip();
      for (let x = 13; x < width - 13; x += 23)
        context.drawImage(this.star, x, 8, 24, 24);
      context.restore();
    }
  };

  // projects/tidy-room/src/model/RoomHudArtworkLayout.ts
  var roomHudArtwork = {
    bin: { file: "./assets/images/ui/mint-craft-bin.png", source: { x: 0, y: 0, width: 1498, height: 1050 } },
    // Reviewed visible strips exclude the generator's empty padding/near-zero
    // alpha speckles. The complete material silhouette is retained.
    tray: { file: "./assets/images/ui/mint-craft-tray.png", source: { x: 0, y: 159, width: 2170, height: 394 } },
    lid: { file: "./assets/images/ui/mint-craft-lid.png", source: { x: 0, y: 148, width: 2169, height: 418 } }
  };
  var roomHudArtworkUrls = Object.values(roomHudArtwork).map((art) => art.file);
  function containHudArtwork(source, width, height) {
    const scale = Math.min(width / source.width, height / source.height);
    const w = source.width * scale, h = source.height * scale;
    return { x: (width - w) / 2, y: (height - h) / 2, width: w, height: h };
  }

  // projects/tidy-room/src/platform/RoomUiView.ts
  var RoomUiView = class {
    loader;
    ports;
    art;
    meter;
    warning;
    warningCanvas;
    progress = 0;
    flashTimer = null;
    shakeFrame = null;
    restoreShake = null;
    timers = /* @__PURE__ */ new Set();
    frames = /* @__PURE__ */ new Set();
    unresize;
    disposed = false;
    constructor(ports) {
      this.ports = ports;
      const doc = ports.document;
      const meter = doc.getElementById("progress-bar-bg");
      if (!meter)
        throw Error("Missing room loading meter.");
      this.meter = meter;
      const canvas = doc.createElement("canvas");
      canvas.style.cssText = "display:block;position:relative;pointer-events:none";
      canvas.setAttribute("aria-hidden", "true");
      meter.replaceChildren(canvas);
      meter.setAttribute("role", "progressbar");
      meter.setAttribute("aria-label", "Loading");
      meter.setAttribute("aria-valuemin", "0");
      meter.setAttribute("aria-valuemax", "100");
      this.art = new RoomLoadingArt(canvas);
      this.warning = new Image();
      this.warning.src = "./assets/images/ui/coral-feedback-corners.png";
      this.warningCanvas = doc.createElement("canvas");
      this.warningCanvas.style.cssText = "width:100%;height:100%;display:block";
      this.warningCanvas.setAttribute("aria-hidden", "true");
      doc.getElementById("vignette-flash")?.replaceChildren(this.warningCanvas);
      this.warning.addEventListener("load", this.paintWarning);
      this.loader = new RoomPreloader({ files: () => [...ports.assets(), ...roomHudArtworkUrls, ...Array.from(doc.querySelectorAll("img[src]"), (image4) => image4.getAttribute("src") || "")], image: () => new Image(), frame: ports.frame, cancelFrame: ports.cancelFrame, schedule: ports.schedule, cancel: ports.cancel, ready: () => doc.getElementById("preloader")?.classList.add("ready"), paint: (progress2) => {
        this.progress = progress2;
        this.paintProgress();
      } });
      this.unresize = ports.onResize(() => {
        this.applyHudLayout();
        this.paintProgress();
        this.paintWarning();
      });
      this.applyHudLayout();
      this.paintProgress();
      this.paintWarning();
    }
    get PRELOAD_MIN_MS() {
      return this.loader.PRELOAD_MIN_MS;
    }
    set PRELOAD_MIN_MS(value) {
      this.loader.PRELOAD_MIN_MS = value;
    }
    get _preImgs() {
      return this.loader.images;
    }
    preload(done) {
      this.loader.preload(done);
    }
    paintProgress() {
      if (this.disposed)
        return;
      this.art.paint(this.meter.clientWidth || 240, this.progress, this.ports.dpr());
      this.meter.setAttribute("aria-valuenow", String(Math.round(this.progress * 100)));
    }
    paintWarning = () => {
      if (this.disposed || !this.warning.complete || !this.warning.naturalWidth)
        return;
      const box = this.ports.document.getElementById("vignette-flash")?.getBoundingClientRect();
      if (!box)
        return;
      const dpr = Math.min(3, this.ports.dpr() || 1), canvas = this.warningCanvas;
      canvas.width = Math.ceil(box.width * dpr);
      canvas.height = Math.ceil(box.height * dpr);
      const context = canvas.getContext("2d");
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cell = this.warning.naturalWidth / 2, size = Math.min(box.width, box.height) * 0.5;
      for (let y = 0; y < 2; y++)
        for (let x = 0; x < 2; x++)
          context.drawImage(this.warning, x * cell, y * cell, cell, cell, x ? box.width - size : 0, y ? box.height - size : 0, size, size);
    };
    later(callback, delay) {
      const token = this.ports.schedule(() => {
        this.timers.delete(token);
        if (!this.disposed)
          callback();
      }, delay);
      this.timers.add(token);
    }
    frame(callback) {
      const token = this.ports.frame(() => {
        this.frames.delete(token);
        if (!this.disposed)
          callback();
      });
      this.frames.add(token);
    }
    hidePreloader() {
      if (this.disposed)
        return;
      const element = this.ports.document.getElementById("preloader");
      if (element) {
        element.classList.add("fade-out");
        this.later(() => {
          element.style.display = "none";
        }, 500);
      }
    }
    showGame() {
      if (this.disposed)
        return;
      const element = this.ports.document.getElementById("game-container");
      if (!element)
        return;
      element.style.display = "block";
      this.applyHudLayout();
      this.frame(() => this.frame(() => element.classList.add("visible")));
    }
    applyHudLayout(_value) {
      if (this.disposed)
        return;
      for (const id2 of ["logo", "cta-btn"]) {
        const node = this.ports.document.getElementById(id2);
        if (node) {
          node.hidden = true;
          node.setAttribute("aria-hidden", "true");
          node.classList.add("is-hidden");
        }
      }
      const top = this.ports.document.getElementById("top-bar");
      top?.classList.add("hud-shell", "is-empty");
    }
    hideTopBar() {
      if (this.disposed)
        return;
      for (const id2 of ["top-bar", "logo", "cta-btn"]) {
        const node = this.ports.document.getElementById(id2);
        if (node) {
          node.style.transition = "opacity 0.4s ease";
          node.style.opacity = "0";
          node.style.pointerEvents = "none";
        }
      }
    }
    flashVignette() {
      if (this.disposed)
        return;
      const element = this.ports.document.getElementById("vignette-flash");
      if (!element)
        return;
      this.paintWarning();
      if (this.flashTimer !== null)
        this.ports.scope.cancelDelay(this.flashTimer);
      element.classList.add("active");
      this.flashTimer = this.ports.scope.delay(() => {
        this.flashTimer = null;
        element.classList.remove("active");
      }, 350);
    }
    screenShake(strength = 6, duration = 400) {
      if (this.disposed)
        return;
      this.stopShake();
      const element = this.ports.document.getElementById("game-container");
      if (!element)
        return;
      strength = strength || 6;
      duration = duration || 400;
      const scope = this.ports.scope, start = scope.now(), original = element.style.transform, willChange = element.style.willChange;
      let previous = -1;
      element.style.willChange = "transform";
      this.restoreShake = () => {
        element.style.transform = original;
        element.style.willChange = willChange;
      };
      const tick = () => {
        this.shakeFrame = null;
        const elapsed = scope.now() - start;
        if (elapsed !== previous) {
          previous = elapsed;
          const pose = roomScreenShake(elapsed, strength, duration, this.ports.random);
          if (pose.finished) {
            this.stopShake();
            return;
          }
          element.style.transform = (original && original !== "none" ? original + " " : "") + "translate3d(" + pose.x + "px," + pose.y + "px,0)";
        }
        this.shakeFrame = scope.frame(tick);
      };
      this.shakeFrame = scope.frame(tick);
    }
    stopShake() {
      if (this.shakeFrame !== null)
        this.ports.scope.cancelFrame(this.shakeFrame);
      this.shakeFrame = null;
      this.restoreShake?.();
      this.restoreShake = null;
    }
    resetFeedback() {
      this.stopShake();
      if (this.flashTimer !== null)
        this.ports.scope.cancelDelay(this.flashTimer);
      this.flashTimer = null;
      this.ports.document.getElementById("vignette-flash")?.classList.remove("active");
    }
    failFeedback(strength, duration) {
      this.flashVignette();
      this.screenShake(strength, duration);
    }
    hideGameUI() {
      if (this.disposed)
        return;
      for (const [id2, duration] of [["game-title", 0.3], ["tutorial-hand", 0.2], ["hud", 0.3], ["toast", 0.3]]) {
        const element = this.ports.document.getElementById(id2);
        if (element) {
          element.style.transition = "opacity " + duration + "s ease";
          element.style.opacity = "0";
        }
      }
    }
    dispose() {
      if (this.disposed)
        return;
      this.resetFeedback();
      this.disposed = true;
      this.loader.dispose();
      this.unresize();
      this.warning.removeEventListener("load", this.paintWarning);
      for (const token of this.frames)
        this.ports.cancelFrame(token);
      for (const token of this.timers)
        this.ports.cancel(token);
      this.frames.clear();
      this.timers.clear();
      this.ports.scope.reset();
    }
  };

  // projects/tidy-room/src/platform/RoomEffectScope.ts
  var RoomEffectScope = class {
    ports;
    generation = 0;
    timers = /* @__PURE__ */ new Set();
    frames = /* @__PURE__ */ new Set();
    animations = /* @__PURE__ */ new Set();
    nodes = /* @__PURE__ */ new Set();
    constructor(ports) {
      this.ports = ports;
    }
    now() {
      return this.ports.clock.now();
    }
    own(element) {
      this.nodes.add(element);
      return element;
    }
    remove(element) {
      element.remove();
      this.nodes.delete(element);
    }
    delay(callback, duration) {
      const generation = this.generation;
      let token;
      token = this.ports.clock.delay(() => {
        this.timers.delete(token);
        if (generation === this.generation)
          callback();
      }, duration);
      this.timers.add(token);
      return token;
    }
    frame(callback) {
      const generation = this.generation;
      let token;
      token = this.ports.frame(() => {
        this.frames.delete(token);
        if (generation === this.generation)
          callback(this.now());
      });
      this.frames.add(token);
      return token;
    }
    cancelDelay(token) {
      this.timers.delete(token);
      this.ports.clock.cancel(token);
    }
    cancelFrame(token) {
      this.frames.delete(token);
      this.ports.cancelFrame(token);
    }
    /** Raw handles are needed by skippable intros and replaceable feedback.
     * Completion still belongs to this scope's current generation. */
    startAnimation(element, frames, options, done) {
      const generation = this.generation, animation = element.animate(frames, options);
      this.animations.add(animation);
      animation.onfinish = () => {
        this.animations.delete(animation);
        if (generation === this.generation)
          done?.();
      };
      animation.oncancel = () => {
        this.animations.delete(animation);
      };
      return animation;
    }
    animate(element, frames, options) {
      const generation = this.generation;
      if (!element.animate)
        return { then: (callback) => {
          this.delay(callback, Number(options.duration || 0) + Number(options.delay || 0));
        } };
      const animation = element.animate(frames, options);
      this.animations.add(animation);
      animation.onfinish = () => {
        this.animations.delete(animation);
      };
      animation.oncancel = () => {
        this.animations.delete(animation);
      };
      return { then: (callback) => {
        animation.onfinish = () => {
          this.animations.delete(animation);
          if (generation === this.generation)
            callback();
        };
      } };
    }
    reset() {
      this.generation++;
      for (const token of this.timers)
        this.ports.clock.cancel(token);
      this.timers.clear();
      for (const token of this.frames)
        this.ports.cancelFrame(token);
      this.frames.clear();
      for (const animation of this.animations) {
        animation.onfinish = null;
        animation.cancel();
      }
      this.animations.clear();
      for (const element of this.nodes)
        element.remove();
      this.nodes.clear();
    }
  };

  // projects/tidy-room/src/platform/RoomTutorialClock.ts
  var RoomTutorialClock = class {
    ports;
    alarms = /* @__PURE__ */ new Set();
    offset = 0;
    pausedAt = null;
    constructor(ports) {
      this.ports = ports;
    }
    get paused() {
      return this.pausedAt !== null;
    }
    now(wall = this.ports.now()) {
      return (this.pausedAt ?? wall) - this.offset;
    }
    setPaused(value) {
      if (value === this.paused)
        return;
      if (value) {
        this.pausedAt = this.ports.now();
        for (const alarm of this.alarms) {
          alarm.revision++;
          if (alarm.native !== null)
            this.ports.cancel(alarm.native);
          alarm.native = null;
        }
      } else {
        this.offset += this.ports.now() - this.pausedAt;
        this.pausedAt = null;
        for (const alarm of this.alarms)
          this.arm(alarm);
      }
    }
    delay(callback, duration) {
      const alarm = { deadline: this.now() + Math.max(0, duration), callback, native: null, revision: 0 };
      this.alarms.add(alarm);
      this.arm(alarm);
      return alarm;
    }
    cancel(token) {
      const alarm = token;
      if (!this.alarms.delete(alarm))
        return;
      if (alarm.native !== null)
        this.ports.cancel(alarm.native);
      alarm.native = null;
    }
    arm(alarm) {
      if (this.paused || !this.alarms.has(alarm))
        return;
      const revision = ++alarm.revision;
      alarm.native = this.ports.schedule(() => {
        if (alarm.revision !== revision)
          return;
        alarm.native = null;
        if (!this.alarms.has(alarm) || this.paused)
          return;
        if (this.now() < alarm.deadline) {
          this.arm(alarm);
          return;
        }
        this.alarms.delete(alarm);
        alarm.callback();
      }, Math.max(0, alarm.deadline - this.now()));
    }
    dispose() {
      for (const alarm of [...this.alarms])
        this.cancel(alarm);
    }
  };

  // projects/tidy-room/src/ui/RoomTutorialHand.ts
  var tips = [{ x: 0.179, y: 0.015 }, { x: 0.17, y: 0.019 }, { x: 0.158, y: 0.027 }, { x: 0.146, y: 0.038 }];
  var RoomTutorialHand = class {
    active = false;
    firstActionDone = false;
    hand = null;
    ports;
    target = null;
    state = null;
    frameToken = null;
    idle = null;
    generation = 0;
    constructor(ports) {
      this.ports = ports;
    }
    setTarget(target) {
      this.target = target;
    }
    ensureElement() {
      return this.hand ??= this.ports.element();
    }
    setPaused(value) {
      this.ports.clock.setPaused(value);
    }
    init() {
      this.firstActionDone = false;
      this.start();
    }
    onAction() {
      this.firstActionDone = true;
      this.stop();
      this.resetIdle();
    }
    resetIdle() {
      this.ports.clock.cancel(this.idle);
      this.idle = this.ports.clock.delay(() => {
        this.idle = null;
        if (!this.active)
          this.start();
      }, this.ports.idleDuration() || 3e3);
    }
    size() {
      return tutorialHandSize(this.ports.viewport());
    }
    draw() {
      const state = this.state, hand2 = this.hand;
      if (!state || !hand2)
        return;
      const viewport = this.ports.viewport(), target = state.hold || (this.target ? this.target() : { startX: viewport.width / 2, startY: viewport.height * 0.5 });
      state.last = target;
      const hidden = !target || target.startX < -100 || target.startY < -100, frame = Math.max(0, Math.min(3, Math.round(state.frame))), tip = tips[frame], size = this.size(), style = hand2.style;
      style.width = size.w + "px";
      style.height = size.h + "px";
      style.backgroundPosition = frame % 2 * 100 + "% " + Math.floor(frame / 2) * 100 + "%";
      style.transformOrigin = tip.x * 100 + "% " + tip.y * 100 + "%";
      if (!hidden)
        style.transform = "translate3d(" + (target.startX + size.w * 0.22 * state.openOffset - tip.x * size.w) + "px," + (target.startY - tip.y * size.h) + "px,0) rotate(" + state.rotation + "rad) scale(" + state.scale + ")";
      style.opacity = String(hidden ? 0 : state.opacity);
    }
    to(target, duration, delay = 0, complete) {
      const state = this.state;
      if (!state)
        return;
      this.cancelTween();
      const generation = this.generation, keys = Object.keys(target), before = { ...state }, start = this.ports.clock.now() + delay;
      const tick = (wall) => {
        this.frameToken = null;
        if (generation !== this.generation || this.state !== state)
          return;
        if (this.ports.clock.paused) {
          this.frameToken = this.ports.frame(tick);
          return;
        }
        const now = this.ports.clock.now(wall), progress2 = duration > 0 ? Math.max(0, Math.min(1, (now - start) / duration)) : 1;
        if (now >= start) {
          const eased = -(Math.cos(Math.PI * progress2) - 1) / 2;
          for (const key of keys)
            state[key] = before[key] + (target[key] - before[key]) * eased;
        }
        this.draw();
        if (progress2 < 1 || now < start)
          this.frameToken = this.ports.frame(tick);
        else
          complete?.();
      };
      this.frameToken = this.ports.frame(tick);
    }
    start() {
      this.active = true;
      this.hand = this.ports.element();
      if (!this.hand)
        return;
      this.cancelTween();
      this.hand.replaceChildren();
      const style = this.hand.style;
      style.left = "0px";
      style.top = "0px";
      style.transition = "none";
      style.backgroundImage = 'url("' + this.ports.image() + '")';
      style.backgroundRepeat = "no-repeat";
      style.backgroundSize = "200% 200%";
      const state = this.state = { frame: 0, openOffset: 1, scale: 1.06, rotation: 0.14, opacity: 0 };
      const press = () => {
        if (this.state !== state)
          return;
        this.to({ frame: 3, openOffset: 0, scale: 0.9, rotation: 0 }, 160, 0, release);
      };
      const release = () => {
        if (this.state !== state)
          return;
        this.to({ frame: 0, openOffset: 1, scale: 1.06, rotation: 0.14 }, 160, 180, () => this.to({}, 0, 280, press));
      };
      this.draw();
      this.to({ opacity: 1 }, 380, 0, press);
    }
    stop() {
      this.active = false;
      const state = this.state;
      if (!state)
        return;
      state.hold = state.last;
      this.to({ opacity: 0 }, 260, 0, () => {
        if (this.state === state)
          this.state = null;
      });
    }
    destroy() {
      this.stop();
      this.ports.clock.cancel(this.idle);
      this.idle = null;
    }
    cancelTween() {
      this.generation++;
      if (this.frameToken !== null)
        this.ports.cancelFrame(this.frameToken);
      this.frameToken = null;
    }
    dispose() {
      this.cancelTween();
      this.ports.clock.cancel(this.idle);
      this.idle = null;
      this.state = null;
      this.active = false;
      if (this.hand)
        this.hand.style.opacity = "0";
    }
  };

  // projects/tidy-room/src/platform/RoomTutorialRuntime.ts
  var clock = null;
  var hand = null;
  function getRoomTutorialClock() {
    return clock ??= new RoomTutorialClock({ now: () => performance.now(), schedule: (callback, delay) => window.setTimeout(callback, delay), cancel: (token) => window.clearTimeout(token) });
  }
  function createRoomTutorialHand() {
    return hand ??= new RoomTutorialHand({ clock: getRoomTutorialClock(), element: () => document.getElementById("tutorial-hand"), viewport: () => ({ width: innerWidth, height: innerHeight }), image: () => window.__D[11], idleDuration: () => window.Config.tutorialIdleMs, frame: (callback) => requestAnimationFrame(callback), cancelFrame: (token) => cancelAnimationFrame(token) });
  }

  // projects/tidy-room/src/model/RoomSceneRules.ts
  function chooseRoomStartingBins(ports) {
    for (const bin of ports.bins)
      if (bin.cat !== null)
        ports.queue.push(bin.cat);
    for (const bin of ports.bins)
      bin.done = true;
    const pinned = ports.pin(), steps = ports.steps();
    let secondary = null;
    for (let index = 1; index < steps.length && !secondary; index++) {
      const category = ports.category(steps[index]);
      if (category && (!pinned || category !== pinned.cat))
        secondary = category;
    }
    return ports.bins.map((bin, index) => {
      const category = index === 0 ? ports.next(pinned ? pinned.cat : ports.first, !!pinned) : ports.next(secondary, !!secondary), target = ports.target(category);
      bin.cat = category;
      bin.count = 0;
      bin.landed = 0;
      bin.done = false;
      bin.target = target;
      ports.render(bin);
      return category;
    });
  }
  function lowEndRoomDevice(profile) {
    const agent = profile.userAgent;
    if (/iPhone|iPad|iPod/.test(agent) || /Macintosh/.test(agent) && profile.maxTouchPoints > 1)
      return false;
    if (!/Android/i.test(agent))
      return false;
    if (profile.renderer)
      return !/Adreno\D*(6[4-9]\d|[7-9]\d\d)|Mali-G(7[6-9]|[7-9]\d\d)\b|Immortalis|Xclipse|Maleoon/i.test(profile.renderer);
    return !(profile.memory >= 8 && profile.cores >= 8);
  }

  // projects/tidy-room/src/model/RoomHitTest.ts
  function roomToScreen(camera, x, y) {
    return { x: camera.tx + x * camera.scale, y: camera.ty + y * camera.scale };
  }
  function screenToRoom(camera, x, y) {
    return { x: (x - camera.tx) / camera.scale, y: (y - camera.ty) / camera.scale };
  }
  function pickRoomItem(items, camera, x, y, alpha) {
    const point = screenToRoom(camera, x, y), margin = 6 / camera.scale;
    let selected2 = null;
    for (const item of items) {
      if (item.done || item.inTray)
        continue;
      if (point.x < item.x - item.w / 2 - margin || point.x > item.x + item.w / 2 + margin || point.y < item.y - item.h / 2 - margin || point.y > item.y + item.h / 2 + margin)
        continue;
      if (!alpha(item, point.x, point.y))
        continue;
      if (!selected2 || item.z > selected2.z)
        selected2 = item;
    }
    return selected2;
  }

  // projects/tidy-room/src/platform/CanvasHitSource.ts
  var CanvasHitSource = class {
    pixels = /* @__PURE__ */ new Map();
    reset() {
      this.pixels.clear();
    }
    alphaAt(item, x, y) {
      let u = (x - (item.x - item.w / 2)) / item.w;
      const v = (y - (item.y - item.h / 2)) / item.h;
      if (item.flip)
        u = 1 - u;
      if (item.poly)
        return pointInPolygon(u * 1e3, v * 1e3, item.poly);
      let pixels = this.pixels.get(item.src);
      if (!pixels) {
        const image4 = item.el;
        if (!image4.complete || !image4.naturalWidth)
          return true;
        const canvas = document.createElement("canvas");
        canvas.width = image4.naturalWidth;
        canvas.height = image4.naturalHeight;
        const context = canvas.getContext("2d", { willReadFrequently: true });
        if (!context)
          throw Error("Native image hit canvas is unavailable.");
        context.drawImage(image4, 0, 0);
        pixels = { context, width: canvas.width, height: canvas.height };
        this.pixels.set(item.src, pixels);
      }
      const column = Math.floor(u * pixels.width), row = Math.floor(v * pixels.height);
      if (column < 0 || row < 0 || column >= pixels.width || row >= pixels.height)
        return false;
      try {
        return pixels.context.getImageData(column, row, 1, 1).data[3] > 40;
      } catch {
        return true;
      }
    }
  };

  // projects/tidy-room/src/model/RoomOutline.ts
  function blurSpriteAlpha(alpha, width, height, radius) {
    const scratch = new Float32Array(Math.max(width, height)), inverse = 1 / (radius * 2 + 1);
    const line = (start, stride, length) => {
      let sum = 0;
      const last = length - 1;
      for (let index = -radius; index <= radius; index++)
        sum += alpha[start + stride * (index < 0 ? 0 : index > last ? last : index)];
      for (let index = 0; index < length; index++) {
        scratch[index] = sum * inverse;
        const enter = index + radius + 1, leave = index - radius;
        sum += alpha[start + stride * (enter > last ? last : enter)] - alpha[start + stride * (leave < 0 ? 0 : leave)];
      }
      for (let index = 0; index < length; index++)
        alpha[start + stride * index] = scratch[index];
    };
    for (let row = 0; row < height; row++)
      line(row * width, 1, width);
    for (let column = 0; column < width; column++)
      line(column, width, height);
  }
  function squaredSpriteDistance(distance, width, height) {
    const length = Math.max(width, height), sites = new Int32Array(length), cuts = new Float64Array(length + 1), input = new Float64Array(length), output = new Float64Array(length);
    const line = (size) => {
      let envelope = 0;
      sites[0] = 0;
      cuts[0] = -1e20;
      cuts[1] = 1e20;
      for (let point = 1; point < size; point++) {
        let intersection;
        while (true) {
          intersection = (input[point] + point * point - (input[sites[envelope]] + sites[envelope] * sites[envelope])) / (2 * point - 2 * sites[envelope]);
          if (intersection <= cuts[envelope]) {
            envelope--;
            continue;
          }
          break;
        }
        envelope++;
        sites[envelope] = point;
        cuts[envelope] = intersection;
        cuts[envelope + 1] = 1e20;
      }
      envelope = 0;
      for (let point = 0; point < size; point++) {
        while (cuts[envelope + 1] < point)
          envelope++;
        output[point] = (point - sites[envelope]) * (point - sites[envelope]) + input[sites[envelope]];
      }
    };
    for (let column = 0; column < width; column++) {
      for (let row = 0; row < height; row++)
        input[row] = distance[row * width + column];
      line(height);
      for (let row = 0; row < height; row++)
        distance[row * width + column] = output[row];
    }
    for (let row = 0; row < height; row++) {
      for (let column = 0; column < width; column++)
        input[column] = distance[row * width + column];
      line(width);
      for (let column = 0; column < width; column++)
        distance[row * width + column] = output[column];
    }
  }
  function colorSpriteOutline(rgba, width, height, scale, stroke) {
    const pixels = width * height, alpha = new Float32Array(pixels), distance = new Float64Array(pixels);
    for (let pixel = 0; pixel < pixels; pixel++)
      alpha[pixel] = rgba[pixel * 4 + 3];
    const radius = Math.max(1, Math.round(scale * 0.7));
    blurSpriteAlpha(alpha, width, height, radius);
    blurSpriteAlpha(alpha, width, height, radius);
    for (let pixel = 0; pixel < pixels; pixel++)
      distance[pixel] = alpha[pixel] >= 128 ? 0 : 1e20;
    squaredSpriteDistance(distance, width, height);
    for (let pixel = 0; pixel < pixels; pixel++) {
      let opacity = rgba[pixel * 4 + 3] >= 128 ? 1 : Math.max(0, Math.min(1, stroke + 0.5 - Math.sqrt(distance[pixel])));
      if (rgba[pixel * 4 + 3] > 0)
        opacity = Math.max(opacity, rgba[pixel * 4 + 3] / 255);
      rgba[pixel * 4] = 255;
      rgba[pixel * 4 + 1] = 249;
      rgba[pixel * 4 + 2] = 43;
      rgba[pixel * 4 + 3] = Math.round(opacity * 255);
    }
  }

  // projects/tidy-room/src/platform/RoomImageLifecycle.ts
  function bakeRoomImage(item, image4, canvas) {
    const angle = (item.r || 0) * Math.PI / 180, cosine = Math.abs(Math.cos(angle)), sine = Math.abs(Math.sin(angle));
    canvas.width = Math.max(1, Math.round(image4.naturalWidth * cosine + image4.naturalHeight * sine));
    canvas.height = Math.max(1, Math.round(image4.naturalWidth * sine + image4.naturalHeight * cosine));
    const context = canvas.getContext("2d");
    if (!context)
      return null;
    context.translate(canvas.width / 2, canvas.height / 2);
    context.rotate(item.fl ? angle : -angle);
    context.drawImage(image4, -image4.naturalWidth / 2, -image4.naturalHeight / 2);
    try {
      return canvas.toDataURL("image/png");
    } catch {
      return null;
    }
  }
  var RoomImageLifecycle = class {
    ports;
    generation = 0;
    disposed = false;
    cancelers = /* @__PURE__ */ new Set();
    constructor(ports = { image: () => new Image(), canvas: () => document.createElement("canvas") }) {
      this.ports = ports;
    }
    ready(image4, done) {
      const generation = this.generation;
      let finished = false;
      const clean = () => {
        image4.removeEventListener("load", loaded);
        image4.removeEventListener("error", settle);
        this.cancelers.delete(cancel);
      };
      const settle = () => {
        if (finished)
          return;
        finished = true;
        clean();
        if (!this.disposed && generation === this.generation)
          done();
      };
      const loaded = () => {
        if (typeof image4.decode === "function")
          void image4.decode().then(settle, settle);
        else
          settle();
      };
      const cancel = () => {
        finished = true;
        clean();
      };
      this.cancelers.add(cancel);
      if (image4.complete) {
        if (image4.naturalWidth)
          loaded();
        else
          settle();
      } else {
        image4.addEventListener("load", loaded);
        image4.addEventListener("error", settle);
      }
    }
    wait(images, done) {
      if (this.disposed)
        return;
      const list = Array.from(images);
      let remaining = list.length;
      if (!remaining) {
        done();
        return;
      }
      for (const image4 of list)
        this.ready(image4, () => {
          if (--remaining === 0)
            done();
        });
    }
    bake(items, done) {
      if (this.disposed)
        return;
      const pending = items.filter((item) => item.r && !item.rsrc), cache = /* @__PURE__ */ new Map();
      let remaining = pending.length;
      if (!remaining) {
        done();
        return;
      }
      for (const item of pending) {
        const original = item.src, key = original + "|" + item.r + "|" + (item.fl ? 1 : 0), image4 = this.ports.image();
        const generation = this.generation;
        let finished = false;
        const clean = () => {
          image4.removeEventListener("load", loaded);
          image4.removeEventListener("error", failed);
          this.cancelers.delete(cancel);
        };
        const finish = (success) => {
          if (finished)
            return;
          finished = true;
          clean();
          if (this.disposed || generation !== this.generation)
            return;
          if (success && image4.naturalWidth) {
            if (!cache.has(key))
              cache.set(key, bakeRoomImage(item, image4, this.ports.canvas()));
            const baked = cache.get(key);
            if (baked) {
              item.rsrc = original;
              item.src = baked;
            }
          }
          if (--remaining === 0)
            done();
        };
        const loaded = () => finish(true), failed = () => finish(false), cancel = () => {
          finished = true;
          clean();
        };
        this.cancelers.add(cancel);
        image4.addEventListener("load", loaded);
        image4.addEventListener("error", failed);
        image4.src = original;
        if (image4.complete)
          finish(image4.naturalWidth > 0);
      }
    }
    reset() {
      this.generation++;
      for (const cancel of [...this.cancelers])
        cancel();
      this.cancelers.clear();
    }
    dispose() {
      this.reset();
      this.disposed = true;
    }
  };

  // projects/tidy-room/src/model/BinLabelLayout.ts
  function fitLabelScale(fits, minimum = 0.3) {
    let lower = minimum, upper = 1;
    for (let attempt = 0; attempt < 12; attempt++) {
      const middle = (lower + upper) / 2;
      if (fits(middle))
        lower = middle;
      else
        upper = middle;
    }
    return fits(1) ? 1 : lower;
  }
  function wrapBinLabel(text2, width, measure, graphemes = false) {
    const words = text2.split(/\s+/), lines = [];
    let line = "";
    for (const word of words) {
      const joined = line ? line + " " + word : word;
      if (line && measure(joined) > width + 0.5) {
        lines.push(line);
        line = word;
      } else
        line = joined;
    }
    lines.push(line);
    if (!graphemes)
      return lines;
    const segmenter = typeof Intl.Segmenter === "function" ? new Intl.Segmenter(void 0, { granularity: "grapheme" }) : null, result2 = [];
    for (const source of lines) {
      if (measure(source) <= width + 0.5) {
        result2.push(source);
        continue;
      }
      let part = "";
      const letters = segmenter ? [...segmenter.segment(source)].map((item) => item.segment) : Array.from(source);
      for (const letter of letters) {
        if (part && measure(part + letter) > width + 0.5) {
          result2.push(part);
          part = letter;
        } else
          part += letter;
      }
      result2.push(part);
    }
    return result2;
  }
  function binLabelBaseline(padding, height, lineHeight, lines, ascent, descent) {
    return padding + height / 2 - lineHeight * lines / 2 + lineHeight / 2 + (ascent - descent) / 2;
  }

  // projects/tidy-room/src/ui/BinLabelCanvas.ts
  var BinLabelCanvas = class {
    fit(element) {
      element.style.fontSize = "";
      element.style.overflowWrap = "";
      element.dataset.labelWrap = "words";
      element.classList.remove("wrap");
      const text2 = element.textContent || "";
      if (!element.clientWidth || !text2) {
        this.paint(element);
        return;
      }
      const style = getComputedStyle(element), base = parseFloat(style.fontSize), width = element.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight), height = element.clientHeight, span = document.createElement("span");
      span.style.display = "inline-block";
      span.textContent = text2;
      element.textContent = "";
      element.append(span);
      const fits = (scale2, wrap2) => {
        element.classList.toggle("wrap", wrap2);
        span.style.maxWidth = wrap2 ? width + "px" : "";
        element.style.fontSize = base * scale2 + "px";
        const rect = span.getBoundingClientRect();
        return rect.width <= width + 0.5 && rect.height <= height + 0.5 && (!wrap2 || span.scrollWidth <= width + 0.5);
      };
      const single = fitLabelScale((scale2) => fits(scale2, false));
      let wrapped = 0;
      if (single < 0.9 && /\s/.test(text2.trim()))
        wrapped = fitLabelScale((scale2) => fits(scale2, true));
      let wrap = wrapped > single * 1.08, scale = wrap ? wrapped : single;
      if (!fits(scale, wrap)) {
        element.style.overflowWrap = "anywhere";
        element.dataset.labelWrap = "graphemes";
        wrap = true;
        scale = fitLabelScale((value) => fits(value, true), 0.08);
      }
      element.textContent = text2;
      element.classList.toggle("wrap", wrap);
      element.style.fontSize = base * scale + "px";
      element.setAttribute("aria-label", text2);
      this.paint(element);
    }
    paint(element, colors = { fill: "#f9f5ea", outline: "#2a6aaf", shadow: "#1f5188" }) {
      let canvas = element._cv;
      if (!canvas) {
        canvas = document.createElement("canvas");
        canvas.className = "bin-name-cv";
        canvas.setAttribute("aria-hidden", "true");
        canvas.style.position = "absolute";
        canvas.style.pointerEvents = "none";
        canvas.style.display = "none";
        element._cv = canvas;
        element.parentNode.insertBefore(canvas, element.nextSibling);
      }
      const text2 = (element.textContent || "").trim(), width = element.offsetWidth, height = element.offsetHeight;
      if (!text2 || !width || !height) {
        canvas.style.display = "none";
        element.classList.remove("cv");
        return null;
      }
      const style = getComputedStyle(element), fontSize = parseFloat(style.fontSize), padding = Math.ceil(fontSize * 0.4), dpr = Math.min(3, window.devicePixelRatio || 1) * 1.25, totalWidth = width + padding * 2, totalHeight = height + padding * 2;
      canvas.style.display = "block";
      canvas.style.left = element.offsetLeft - padding + "px";
      canvas.style.top = element.offsetTop - padding + "px";
      canvas.style.width = totalWidth + "px";
      canvas.style.height = totalHeight + "px";
      canvas.width = Math.round(totalWidth * dpr);
      canvas.height = Math.round(totalHeight * dpr);
      const context = canvas.getContext("2d");
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.clearRect(0, 0, totalWidth, totalHeight);
      context.font = "normal " + fontSize + "px " + style.fontFamily;
      context.textAlign = "center";
      context.textBaseline = "alphabetic";
      if (style.direction)
        context.direction = style.direction;
      if ("letterSpacing" in context)
        context.letterSpacing = (parseFloat(style.letterSpacing) || 0) + "px";
      const contentWidth = width - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight), lines = element.classList.contains("wrap") ? wrapBinLabel(text2, contentWidth, (value) => context.measureText(value).width, element.dataset.labelWrap === "graphemes") : [text2], metrics = context.measureText(text2), ascent = metrics.fontBoundingBoxAscent || fontSize * 0.8, descent = metrics.fontBoundingBoxDescent || fontSize * 0.2, lineHeight = fontSize * (parseFloat(style.lineHeight) / fontSize || 1.05), baseline = binLabelBaseline(padding, height, lineHeight, lines.length, ascent, descent), center = padding + width / 2;
      context.lineJoin = "round";
      context.lineWidth = fontSize * 0.21;
      lines.forEach((line, index) => {
        const y = baseline + index * lineHeight;
        context.fillStyle = context.strokeStyle = colors.shadow;
        context.strokeText(line, center, y + fontSize * 0.095);
        context.fillText(line, center, y + fontSize * 0.095);
        context.strokeStyle = colors.outline;
        context.strokeText(line, center, y);
        context.fillStyle = colors.fill;
        context.fillText(line, center, y);
      });
      element.classList.add("cv");
      return { lines: lines.length, minimumHeight: Math.ceil(Math.max(ascent, metrics.actualBoundingBoxAscent || 0) + Math.max(descent, metrics.actualBoundingBoxDescent || 0) + lineHeight * (lines.length - 1) + fontSize * 0.305) };
    }
  };

  // projects/tidy-room/src/ui/RoomTrayWarning.ts
  var RoomTrayWarning = class {
    image = new Image();
    entries = /* @__PURE__ */ new Map();
    style = document.createElement("style");
    disposed = false;
    constructor() {
      this.style.textContent = ".slot.danger{animation:none!important;box-shadow:none!important;background:transparent!important}.room-tray-warning{position:absolute;pointer-events:none;z-index:2;animation:roomTrayWarning .7s ease-in-out infinite alternate}@keyframes roomTrayWarning{from{opacity:.18}to{opacity:1}}";
      document.head.append(this.style);
      this.image.addEventListener("load", this.repaint);
      this.image.src = "./assets/images/ui/coral-feedback-corners.png";
    }
    sync(slot, tray) {
      if (this.disposed)
        return;
      let entry = this.entries.get(slot);
      if (!slot.classList.contains("danger") || slot.firstChild) {
        entry?.canvas.remove();
        this.entries.delete(slot);
        return;
      }
      if (!entry) {
        const canvas = document.createElement("canvas");
        canvas.className = "room-tray-warning";
        canvas.setAttribute("aria-hidden", "true");
        tray.append(canvas);
        entry = { slot, tray, canvas };
        this.entries.set(slot, entry);
      }
      this.paint(entry);
    }
    repaint = () => {
      if (!this.disposed)
        for (const entry of this.entries.values())
          this.paint(entry);
    };
    paint({ slot, tray, canvas }) {
      const box = slot.getBoundingClientRect(), root = tray.getBoundingClientRect();
      canvas.style.left = box.left - root.left + "px";
      canvas.style.top = box.top - root.top + "px";
      canvas.style.width = box.width + "px";
      canvas.style.height = box.height + "px";
      const dpr = Math.min(3, devicePixelRatio || 1);
      canvas.width = Math.ceil(box.width * dpr);
      canvas.height = Math.ceil(box.height * dpr);
      if (!this.image.complete || !this.image.naturalWidth)
        return;
      const context = canvas.getContext("2d");
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cell = this.image.naturalWidth / 2, size = Math.min(box.width, box.height) / 2;
      for (let row = 0; row < 2; row++)
        for (let column = 0; column < 2; column++)
          context.drawImage(this.image, column * cell, row * cell, cell, cell, column ? box.width - size : 0, row ? box.height - size : 0, size, size);
    }
    clear() {
      for (const entry of this.entries.values())
        entry.canvas.remove();
      this.entries.clear();
    }
    dispose() {
      if (this.disposed)
        return;
      this.disposed = true;
      this.clear();
      this.image.removeEventListener("load", this.repaint);
      this.style.remove();
    }
  };

  // projects/tidy-room/src/ui/HudBitmapLabels.ts
  var HudBitmapLabels = class {
    counters = /* @__PURE__ */ new WeakMap();
    slots = /* @__PURE__ */ new WeakMap();
    panels = /* @__PURE__ */ new Set();
    warning = new RoomTrayWarning();
    style = document.createElement("style");
    constructor() {
      const style = this.style;
      style.textContent = ".slot.label-pop::after,.slot.label-out::after{display:none!important}.hud-slot-label{position:absolute;z-index:3;pointer-events:none;opacity:0;font-family:var(--font);font-weight:bold;color:#111;font-size:calc(18 * var(--u));line-height:1;text-align:center;isolation:isolate}.hud-slot-label canvas{position:absolute;left:0;top:0;z-index:0}.hud-slot-label span{position:relative;display:inline-block;z-index:1;overflow-wrap:anywhere;white-space:normal}";
      document.head.append(style);
    }
    counter(element, message) {
      let entry = this.counters.get(element);
      if (!entry) {
        const canvas = document.createElement("canvas"), text2 = document.createElement("span");
        canvas.setAttribute("aria-hidden", "true");
        canvas.style.cssText = "position:absolute;pointer-events:none;z-index:0";
        text2.style.cssText = "position:relative;display:inline-block;z-index:1";
        element.style.background = "transparent";
        element.style.borderColor = "transparent";
        element.style.boxShadow = "none";
        element.style.overflow = "visible";
        element.style.isolation = "isolate";
        element.replaceChildren(canvas, text2);
        entry = { canvas, text: text2 };
        this.counters.set(element, entry);
      }
      entry.text.textContent = message;
      entry.text.style.fontSize = "";
      const style = getComputedStyle(element), width = element.offsetWidth, height = element.offsetHeight;
      if (!width || !height)
        return;
      const inside = element.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight), textWidth = entry.text.getBoundingClientRect().width;
      if (textWidth > inside)
        entry.text.style.fontSize = parseFloat(style.fontSize) * inside / textWidth + "px";
      const corner = Math.min(height / 2, parseFloat(style.borderTopLeftRadius) || 0);
      paintMintFrame(entry.canvas, { width, height, corner }, { tailX: width / 2, below: false, plain: true, dpr: devicePixelRatio });
      entry.canvas.style.left = -parseFloat(style.borderLeftWidth) + "px";
      entry.canvas.style.top = -parseFloat(style.borderTopWidth) + "px";
      element.setAttribute("aria-label", message);
    }
    syncSlot(slot, tray, unit) {
      this.warning.sync(slot, tray);
      const message = slot.dataset.label ?? "", mode = slot.classList.contains("label-pop") ? "pop" : slot.classList.contains("label-out") ? "out" : "";
      let entry = this.slots.get(slot);
      if (!mode || !message) {
        if (entry) {
          entry.panel.style.display = "none";
          entry.mode = "";
        }
        return;
      }
      if (!entry) {
        const panel = document.createElement("div"), canvas = document.createElement("canvas"), text2 = document.createElement("span");
        panel.className = "hud-slot-label";
        panel.addEventListener("animationend", (event) => {
          const current = this.slots.get(slot);
          if (current?.panel !== panel)
            return;
          if (event.animationName === "slotLabel" && current.mode === "pop" || event.animationName === "slotLabelOut" && current.mode === "out")
            slot.classList.remove("label-pop", "label-out");
        });
        canvas.setAttribute("aria-hidden", "true");
        panel.append(canvas, text2);
        tray.append(panel);
        entry = { canvas, text: text2, panel, mode: "", message: "" };
        this.slots.set(slot, entry);
        this.panels.add(panel);
      }
      const changed = entry.mode !== mode || entry.message !== message;
      entry.panel.style.display = "block";
      entry.text.textContent = message;
      entry.text.style.whiteSpace = "nowrap";
      entry.text.style.width = "auto";
      entry.text.style.margin = "0";
      const paddingX = 10 * unit, paddingY = 5 * unit, width = Math.min((innerWidth - 16) / 1.15, Math.max(32, entry.text.getBoundingClientRect().width + paddingX * 2));
      entry.text.style.whiteSpace = "normal";
      entry.text.style.width = width - paddingX * 2 + "px";
      entry.text.style.margin = paddingY + "px " + paddingX + "px";
      const height = entry.text.getBoundingClientRect().height + paddingY * 2;
      entry.panel.style.width = width + "px";
      entry.panel.style.height = height + "px";
      const from = slot.getBoundingClientRect(), root = tray.getBoundingClientRect(), center = from.left + from.width / 2, safe = width * 1.15 / 2 + 8;
      entry.panel.style.left = Math.max(safe, Math.min(innerWidth - safe, center)) - root.left + "px";
      entry.panel.style.top = from.top - root.top + from.height + 4 * unit + "px";
      paintMintFrame(entry.canvas, { width, height, corner: Math.min(height / 2, 8 * unit) }, { tailX: width / 2, below: false, plain: true, dpr: devicePixelRatio });
      if (changed) {
        entry.panel.style.animation = "none";
        void entry.panel.offsetWidth;
        entry.panel.style.animation = mode === "pop" ? "slotLabel 1.3s ease-out forwards" : "slotLabelOut .15s ease-in forwards";
        entry.mode = mode;
        entry.message = message;
      }
    }
    clearSlots() {
      this.warning.clear();
      for (const panel of this.panels)
        panel.remove();
      this.panels.clear();
    }
    dispose() {
      this.clearSlots();
      this.warning.dispose();
      this.style.remove();
    }
  };

  // projects/tidy-room/src/ui/RoomHudArtwork.ts
  var RoomHudArtwork = class {
    images = { bin: new Image(), tray: new Image(), lid: new Image() };
    bins = /* @__PURE__ */ new Map();
    parts = /* @__PURE__ */ new Map();
    disposed = false;
    constructor() {
      for (const key of ["bin", "tray", "lid"]) {
        this.images[key].addEventListener("load", this.refresh);
        this.images[key].src = roomHudArtwork[key].file;
      }
    }
    canvas(className) {
      const canvas = document.createElement("canvas");
      canvas.className = className;
      canvas.setAttribute("aria-hidden", "true");
      canvas.style.cssText = "position:absolute;left:0;top:0;pointer-events:none;z-index:0";
      return canvas;
    }
    bin(element) {
      const canvas = this.canvas("room-bin-art");
      element.style.backgroundImage = "none";
      const info = element.querySelector(".info");
      if (info) info.style.zIndex = "1";
      element.prepend(canvas);
      const entry = { element, canvas };
      this.bins.set(element, entry);
      this.paintBin(entry);
    }
    tray(element, sourceX) {
      const canvas = this.canvas("room-tray-art");
      element.style.backgroundImage = "none";
      element.append(canvas);
      const entry = { element, canvas, sourceX };
      this.parts.set(element, entry);
      this.paintTray(entry);
    }
    surface(canvas, width, height) {
      const dpr = Math.min(3, devicePixelRatio || 1);
      canvas.style.width = width + "px";
      canvas.style.height = height + "px";
      canvas.width = Math.ceil(width * dpr);
      canvas.height = Math.ceil(height * dpr);
      const context = canvas.getContext("2d");
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      return context;
    }
    draw(context, key, target) {
      const image4 = this.images[key], source = roomHudArtwork[key].source;
      if (!image4.complete || !image4.naturalWidth) return;
      context.drawImage(image4, source.x, source.y, source.width, source.height, target.x, target.y, target.width, target.height);
    }
    paintBin({ element, canvas }) {
      const width = parseFloat(getComputedStyle(element).width), height = width * 134 / 191;
      if (!(width > 0)) return;
      const context = this.surface(canvas, width, height);
      this.draw(context, "bin", containHudArtwork(roomHudArtwork.bin.source, width, height));
    }
    paintTray({ element, canvas, sourceX }) {
      const style = getComputedStyle(element), width = parseFloat(style.width), height = parseFloat(style.height);
      if (!(width > 0 && height > 0)) return;
      const unit = height / 196, target = containHudArtwork(roomHudArtwork.tray.source, 1097 * unit, height);
      target.x -= sourceX * unit;
      this.draw(this.surface(canvas, width, height), "tray", target);
    }
    lid() {
      const canvas = this.canvas("bin-lid");
      const context = this.surface(canvas, 199, 39);
      canvas.style.cssText = "";
      this.draw(context, "lid", containHudArtwork(roomHudArtwork.lid.source, 199, 39));
      return canvas;
    }
    refresh = () => {
      if (this.disposed) return;
      for (const entry of this.bins.values()) {
        if (!entry.element.isConnected) {
          this.bins.delete(entry.element);
          continue;
        }
        this.paintBin(entry);
      }
      for (const entry of this.parts.values()) {
        if (!entry.element.isConnected) {
          this.parts.delete(entry.element);
          continue;
        }
        this.paintTray(entry);
      }
    };
    clear() {
      for (const entry of [...this.bins.values(), ...this.parts.values()]) entry.canvas.remove();
      this.bins.clear();
      this.parts.clear();
    }
    dispose() {
      if (this.disposed) return;
      this.disposed = true;
      this.clear();
      for (const image4 of Object.values(this.images)) image4.removeEventListener("load", this.refresh);
    }
  };

  // projects/tidy-room/src/model/RoomHudLayout.ts
  function trayFrameSlices(slots) {
    const source = [[0, 208]];
    for (let index = 0; index < slots - 2; index++)
      source.push([208, 136]);
    source.push([889, 208]);
    let left = 208;
    return source.map(([sourceX, width], index) => {
      const result2 = { sourceX, width, left: index === 0 ? 0 : left, paintWidth: width + (index < source.length - 1 ? 1 : 0) };
      if (index > 0)
        left += width;
      return result2;
    });
  }
  var trayLogicalWidth = (slots) => 144 + 136 * slots;
  var traySlotLeft = (index) => 82 + 136 * index;
  function effectiveTraySlots(level) {
    return Math.max(3, Math.min(7, Math.round(level.rules ? level.rules.traySlots : level.traySlots || 7)));
  }
  function binFlightTarget(rect) {
    const width = rect.width * 0.45, top = rect.top + rect.width * 134 / 191 * 0.17;
    return { x: rect.left + rect.width / 2, y: top + width * 0.55, w: width, hole: { top, left: rect.left - 4, right: rect.right + 4, bottom: rect.bottom + 4 } };
  }

  // projects/tidy-room/src/platform/RoomHudView.ts
  var RoomHudView = class {
    names = new BinLabelCanvas();
    plates = new HudBitmapLabels();
    artwork = new RoomHudArtwork();
    ports;
    observer = null;
    generation = 0;
    constructor(ports) {
      this.ports = ports;
    }
    build() {
      const container = document.getElementById("bins");
      container.replaceChildren();
      this.ports.state.bins = [];
      for (let index = 0; index < this.ports.config.activeBins; index++) {
        const bin = this.makeBin(this.ports.state.catQueue.shift() ?? null);
        container.append(bin.el);
        this.ports.state.bins.push(bin);
      }
      this.ports.applyTitle();
      this.ports.state.tray = [];
      this.buildTray();
      const generation = this.generation;
      if (document.fonts?.ready)
        void document.fonts.ready.then(() => {
          if (generation !== this.generation)
            return;
          this.ports.fitTitle();
          this.fitNames();
        });
    }
    makeBin(category) {
      const element = document.createElement("div");
      element.className = "bin";
      const info = document.createElement("div");
      info.className = "info";
      const name = document.createElement("div");
      name.className = "bin-name";
      const count = document.createElement("div");
      count.className = "bin-count";
      info.append(name, count);
      element.append(info);
      this.artwork.bin(element);
      const bin = { cat: category, count: 0, landed: 0, target: this.ports.target(category), el: element, done: false };
      this.render(bin);
      return bin;
    }
    render(bin) {
      const name = bin.el.querySelector(".bin-name"), label = bin.cat ? this.ports.categoryName(bin.cat) : "";
      if (name.textContent !== label) {
        name.textContent = label;
        this.names.fit(name);
      }
      this.plates.counter(bin.el.querySelector(".bin-count"), String(bin.landed || 0) + "/" + bin.target);
    }
    fitName(element) {
      this.names.fit(element);
      const bin = this.ports.state.bins.find((bin2) => bin2.el.contains(element));
      if (bin)
        this.plates.counter(bin.el.querySelector(".bin-count"), String(bin.landed || 0) + "/" + bin.target);
      this.artwork.refresh();
    }
    fitNames() {
      document.querySelectorAll("#bins .bin-name").forEach((element) => this.fitName(element));
      this.artwork.refresh();
      this.syncSlots();
    }
    buildTray() {
      this.observer?.disconnect();
      this.generation++;
      this.plates.clearSlots();
      const tray = document.getElementById("tray");
      tray.replaceChildren();
      this.ports.config.traySlots = effectiveTraySlots(this.ports.level());
      this.frame(tray, this.ports.config.traySlots);
      for (let index = 0; index < this.ports.config.traySlots; index++) {
        const slot = document.createElement("div");
        slot.className = "slot";
        slot.style.left = "calc(var(--tw) * " + traySlotLeft(index) + " / 1097)";
        slot.addEventListener("animationend", (event) => {
          if (event.animationName === "slotLabel" || event.animationName === "slotLabelOut")
            slot.classList.remove("label-pop", "label-out");
        });
        tray.append(slot);
      }
      const generation = this.generation;
      this.observer = new MutationObserver((records) => {
        if (generation !== this.generation)
          return;
        if (records.some((record2) => record2.target instanceof Element && record2.target.classList.contains("slot")))
          this.syncSlots();
      });
      this.observer.observe(tray, { subtree: true, childList: true, attributes: true, attributeFilter: ["class", "data-label"] });
    }
    frame(element, slots) {
      element.style.width = "calc(var(--tw) * " + trayLogicalWidth(slots) + " / 1097)";
      for (const slice of trayFrameSlices(slots)) {
        const part = document.createElement("div");
        part.className = "tray-pc";
        part.style.left = "calc(var(--tw) * " + slice.left + " / 1097)";
        part.style.width = "calc(var(--tw) * " + slice.paintWidth + " / 1097)";
        part.style.backgroundPosition = "calc(var(--tw) * " + -slice.sourceX + " / 1097) 0";
        element.append(part);
        this.artwork.tray(part, slice.sourceX);
      }
    }
    freeSlot() {
      const slots = document.querySelectorAll("#tray .slot");
      for (let index = 0; index < this.ports.config.traySlots; index++)
        if (!slots[index].firstChild)
          return slots[index];
      return null;
    }
    danger() {
      const slots = document.querySelectorAll("#tray .slot"), warn = this.ports.state.tray.length >= this.ports.config.traySlots - 1;
      for (let index = 0; index < this.ports.config.traySlots; index++)
        slots[index].classList.toggle("danger", warn && !slots[index].firstChild);
    }
    binWidth() {
      return this.ports.state.bins[0]?.el.offsetWidth || 118 * this.ports.unit() * 1.08;
    }
    binTarget(bin) {
      return binFlightTarget(bin.el.getBoundingClientRect());
    }
    syncSlots() {
      const tray = document.getElementById("tray");
      if (!tray)
        return;
      tray.querySelectorAll(".slot").forEach((slot) => this.plates.syncSlot(slot, tray, this.ports.unit()));
    }
    reset() {
      this.generation++;
      this.observer?.disconnect();
      this.observer = null;
      this.plates.clearSlots();
      this.artwork.clear();
    }
    dispose() {
      this.reset();
      this.plates.dispose();
      this.artwork.dispose();
    }
  };

  // projects/tidy-room/src/model/RoomFlightPath.ts
  var flightOutQuad = (value) => 1 - (1 - value) * (1 - value);
  var easeInOut = (value) => value < 0.5 ? 2 * value * value : 1 - 2 * (1 - value) * (1 - value);
  function createFlightPath(sprite, target, width, binWidth, timeScale, random, hole) {
    const scale = Math.min(1, width / Math.max(sprite.w, sprite.h)), start = { x: sprite.x + sprite.w / 2, y: sprite.y + sprite.h / 2 }, end = { ...target };
    let sinkY = end.y;
    if (hole) {
      const height = sprite.h * scale, padding = 0.15 * height;
      end.y = hole.top - padding - height / 2;
      sinkY = hole.top + padding + height * 1.25 / 2;
    }
    const arc = binWidth * 0.257, distance = Math.sqrt((end.x - start.x) ** 2 + (end.y - start.y) ** 2), control = { x: end.x, y: Math.min(start.y, end.y) - arc };
    if (hole) {
      const above = end.y - binWidth * 0.35;
      if (start.y > above)
        control.y = above - Math.sqrt((start.y - above) * (end.y - above));
    }
    return { sprite, start, target: end, sinkY, control, scale, lift: 240 / timeScale, travel: 1e3 * Math.min(0.7, Math.max(0.35, distance / (binWidth * 12.09))) / timeScale, sink: hole ? 200 / timeScale : 0, rotation: (random * 2 - 1) * 30, arc, hole };
  }
  function flightTravelPoint(path, progress2) {
    const eased = easeInOut(Math.min(1, Math.max(0, progress2))), inverse = 1 - eased;
    return path.hole ? { x: inverse * inverse * path.start.x + 2 * inverse * eased * path.control.x + eased * eased * path.target.x, y: inverse * inverse * path.start.y + 2 * inverse * eased * path.control.y + eased * eased * path.target.y, e: eased } : { x: path.start.x + (path.target.x - path.start.x) * eased, y: path.start.y + (path.target.y - path.start.y) * eased - path.arc * 4 * eased * (1 - eased), e: eased };
  }
  function flightTrailPoint(path, progress2) {
    const elapsed = progress2 * (path.travel + path.sink);
    if (elapsed <= path.travel || !path.sink)
      return flightTravelPoint(path, elapsed / path.travel);
    return { x: path.target.x, y: path.target.y + (path.sinkY - path.target.y) * flightOutQuad(Math.min(1, (elapsed - path.travel) / path.sink)) };
  }
  function flightPose(path, elapsed) {
    const finished = elapsed >= path.lift + path.travel + path.sink;
    if (elapsed < path.lift) {
      const progress3 = elapsed / path.lift;
      return { ...path.start, scale: 1 + 0.2 * (progress3 < 1 / 3 ? flightOutQuad(progress3 * 3) : 1 - flightOutQuad((progress3 - 1 / 3) * 1.5)), rotation: 0, clipped: false, finished };
    }
    if (elapsed < path.lift + path.travel) {
      const progress3 = (elapsed - path.lift) / path.travel, point = flightTravelPoint(path, progress3);
      return { ...point, scale: 1 + (path.scale - 1) * point.e, rotation: path.rotation * (progress3 < 0.5 ? flightOutQuad(progress3 * 2) : 1 - flightOutQuad(progress3 * 2 - 1)), clipped: false, finished };
    }
    const progress2 = path.sink ? flightOutQuad(Math.min(1, (elapsed - path.lift - path.travel) / path.sink)) : 1;
    return { x: path.target.x, y: path.target.y + (path.sinkY - path.target.y) * progress2, scale: path.scale, rotation: 0, clipped: !!path.hole, finished };
  }
  function flightTransform(sprite, pose) {
    return "translate3d(" + (pose.x - sprite.w / 2) + "px," + (pose.y - sprite.h / 2) + "px,0) scale(" + pose.scale + "," + pose.scale + ") rotate(" + pose.rotation + "deg)" + (sprite.flip ? " scaleX(-1)" : "");
  }
  function flightClip(hole) {
    return "polygon(0 0, 0 100%, " + hole.left + "px 100%, " + hole.left + "px " + hole.top + "px, " + hole.right + "px " + hole.top + "px, " + hole.right + "px " + hole.bottom + "px, " + hole.left + "px " + hole.bottom + "px, " + hole.left + "px 100%, 100% 100%, 100% 0)";
  }

  // projects/tidy-room/src/platform/RoomTrailCanvas.ts
  var roomTrailStyles = { rainbow: { len: 0.42, width: 0.042, alpha: 1, samples: 36 }, thin: { len: 0.3, width: 0.011, alpha: 0.6, samples: 24 } };
  var RoomTrailCanvas = class {
    scratch = null;
    draw(context, trail, time, unit, dpr) {
      const style = roomTrailStyles[trail.kind] || roomTrailStyles.rainbow, rainbow = trail.kind !== "thin", end = Math.min(1, (time - trail.t0) / trail.dur), start = Math.max(0, (time - trail.t0) / trail.dur - style.len);
      if (end - start < 5e-3)
        return;
      const samples = style.samples, points = [], fractions = [];
      for (let index = 0; index <= samples; index++) {
        fractions.push(start + (end - start) * index / samples);
        points.push(trail.at(fractions[index]));
      }
      const scratch = this.scratch ??= document.createElement("canvas");
      if (scratch.width !== context.canvas.width || scratch.height !== context.canvas.height) {
        scratch.width = context.canvas.width;
        scratch.height = context.canvas.height;
      }
      const paint = scratch.getContext("2d"), fade = Math.min(1, (1 + style.len - (time - trail.t0) / trail.dur) / style.len), width = unit * style.width * (0.35 + 0.65 * fade), outline = Math.max(1, unit * 4e-3);
      const segment = (from, to) => {
        paint.setTransform(1, 0, 0, 1, 0, 0);
        paint.clearRect(0, 0, scratch.width, scratch.height);
        paint.setTransform(dpr, 0, 0, dpr, 0, 0);
        paint.lineCap = "round";
        paint.lineJoin = "round";
        for (let layer = rainbow ? -1 : 0; layer < 2; layer++)
          for (let index = from; index < to; index++) {
            const progress2 = (index + 1) / samples, hue = ((trail.hue0 + progress2 * 300 - time * 0.12) % 360 + 360) % 360;
            let stroke = width * Math.pow(progress2, 0.9);
            if (layer === -1) {
              stroke += outline * 2 * progress2;
              paint.strokeStyle = "hsl(" + hue + ",55%,58%)";
            } else if (layer === 0)
              paint.strokeStyle = rainbow ? "hsl(" + hue + ",90%,80%)" : "rgb(255,252,244)";
            else {
              if (!rainbow)
                break;
              stroke *= 0.36 * progress2;
              paint.strokeStyle = "#fff";
            }
            paint.lineWidth = Math.max(0.5, stroke);
            paint.beginPath();
            paint.moveTo(points[index].x, points[index].y);
            paint.lineTo(points[index + 1].x, points[index + 1].y);
            paint.stroke();
          }
      };
      context.globalAlpha = style.alpha;
      let split = samples;
      if (trail.hole) {
        split = 0;
        while (split < samples && fractions[split] < trail.split)
          split++;
      }
      if (split > 0) {
        segment(0, split);
        context.drawImage(scratch, 0, 0);
      }
      if (split < samples) {
        segment(split, samples);
        context.save();
        context.setTransform(dpr, 0, 0, dpr, 0, 0);
        context.beginPath();
        context.rect(0, 0, context.canvas.width / dpr, context.canvas.height / dpr);
        context.rect(trail.hole.x, trail.hole.y, trail.hole.w, trail.hole.h);
        context.clip("evenodd");
        context.setTransform(1, 0, 0, 1, 0, 0);
        context.drawImage(scratch, 0, 0);
        context.restore();
      }
      context.globalAlpha = 1;
    }
    reset() {
      this.scratch = null;
    }
  };

  // projects/tidy-room/src/model/RoomFlightReflow.ts
  function projectFlightSprite(sprite, from, to) {
    const scale = Math.min(to.width, to.height) / Math.max(1, Math.min(from.width, from.height)), width = sprite.w * scale, height = sprite.h * scale;
    return { x: (sprite.x + sprite.w / 2) * to.width / Math.max(1, from.width) - width / 2, y: (sprite.y + sprite.h / 2) * to.height / Math.max(1, from.height) - height / 2, w: width, h: height, flip: sprite.flip };
  }
  function reflowFlightPath(original, from, to, target, binWidth) {
    const sprite = projectFlightSprite(original.sprite, from, to), hole = target.hole ? { left: target.hole.left - to.left, right: target.hole.right - to.left, top: target.hole.top - to.top, bottom: target.hole.bottom - to.top } : null;
    const next = createFlightPath(sprite, { x: target.x - to.left, y: target.y - to.top }, target.width, binWidth, 1, 0.5, hole);
    return { ...next, lift: original.lift, travel: original.travel, sink: original.sink, rotation: original.rotation };
  }
  function sameFlightDestination(left, right) {
    return left.x === right.x && left.y === right.y && left.width === right.width && (!left.hole && !right.hole || !!left.hole && !!right.hole && left.hole.left === right.hole.left && left.hole.right === right.hole.right && left.hole.top === right.hole.top && left.hole.bottom === right.hole.bottom);
  }

  // projects/tidy-room/src/platform/RoomFlightView.ts
  var RoomFlightView = class {
    trails = new RoomTrailCanvas();
    ports;
    staged = /* @__PURE__ */ new Map();
    motions = /* @__PURE__ */ new Map();
    constructor(ports) {
      this.ports = ports;
    }
    lift(item) {
      const rect = item.el.getBoundingClientRect(), area = this.ports.area(), outer = this.ports.scope.own(document.createElement("div")), inner = document.createElement("div"), image4 = document.createElement("img"), flash = this.ports.silhouette(item);
      outer.className = "fly";
      inner.className = "fly-in";
      image4.src = item.src;
      image4.style.objectFit = "contain";
      flash.className = "fly-flash";
      inner.append(image4, flash);
      outer.append(inner);
      outer.style.width = rect.width + "px";
      outer.style.height = rect.height + "px";
      outer.style.transform = "translate3d(" + (rect.left - area.left) + "px," + (rect.top - area.top) + "px,0)" + (item.flip ? " scaleX(-1)" : "");
      this.ports.effects().append(outer);
      item.el.classList.add("hidden");
      for (const ghost of this.ports.world().querySelectorAll(".hint-ghost"))
        if (ghost._item === item)
          ghost.remove();
      this.ports.scope.animate(flash, [{ opacity: 0, easing: "ease-out" }, { opacity: 0.6, offset: 0.15, easing: "cubic-bezier(.3,0,.4,1)" }, { opacity: 0 }], { duration: 440 / this.ports.timeScale(), fill: "forwards" });
      return { el: outer, x: rect.left - area.left, y: rect.top - area.top, w: rect.width, h: rect.height, flip: item.flip };
    }
    canvas() {
      const canvas = this.ports.canvas(), area = this.ports.area(), dpr = Math.min(2, this.ports.dpr() || 1), width = Math.round(area.width * dpr), height = Math.round(area.height * dpr);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      return { c: canvas, ctx: canvas.getContext("2d"), dpr };
    }
    trailLoop() {
      if (this.ports.state._trailRaf)
        return;
      const tick = (time) => {
        const surface = this.canvas(), context = surface.ctx;
        context.setTransform(1, 0, 0, 1, 0, 0);
        context.clearRect(0, 0, surface.c.width, surface.c.height);
        const area = this.ports.area(), unit = Math.min(area.width, area.height), active = [];
        for (const trail of this.ports.state._flights) {
          const style = roomTrailStyles[trail.kind] || roomTrailStyles.rainbow;
          if ((time - trail.t0) / trail.dur > 1 + style.len) {
            this.motions.delete(trail);
            continue;
          }
          this.motions.get(trail)?.refresh();
          active.push(trail);
          this.trails.draw(context, trail, time, unit, surface.dpr);
        }
        this.ports.state._flights = active;
        if (active.length)
          this.ports.state._trailRaf = this.ports.scope.frame(tick);
        else {
          this.ports.state._trailRaf = null;
          context.clearRect(0, 0, surface.c.width, surface.c.height);
        }
      };
      this.ports.state._trailRaf = this.ports.scope.frame(tick);
    }
    /** Delayed tray transfers remain anchored to their source slot until launch. */
    stage(sprite, origin) {
      this.staged.set(sprite.el, { sprite, origin });
    }
    refreshStaged() {
      for (const entry of this.staged.values()) {
        Object.assign(entry.sprite, entry.origin());
        const { sprite } = entry;
        sprite.el.style.width = sprite.w + "px";
        sprite.el.style.height = sprite.h + "px";
        sprite.el.style.transform = "translate3d(" + sprite.x + "px," + sprite.y + "px,0)" + (sprite.flip ? " scaleX(-1)" : "");
      }
    }
    reflow() {
      this.refreshStaged();
      for (const motion of [...this.motions.values()])
        motion.render(this.ports.scope.now());
    }
    fly(sprite, x, y, width, complete, kind = "rainbow", targetHole, resolve) {
      this.refreshStaged();
      this.staged.delete(sprite.el);
      const area = this.ports.area(), hole = targetHole ? { left: targetHole.left - area.left, right: targetHole.right - area.left, top: targetHole.top - area.top, bottom: targetHole.bottom - area.top } : null, original = createFlightPath({ ...sprite }, { x: x - area.left, y: y - area.top }, width, this.ports.binWidth(), this.ports.timeScale(), Math.random(), hole), element = sprite.el;
      let path = original, wrapper = null, finished = false, clipped = false, lastArea = { left: area.left, top: area.top, width: area.width, height: area.height }, lastTarget = { x, y, width, hole: targetHole ? { ...targetHole } : null }, lastBin = this.ports.binWidth();
      this.ports.scope.own(element);
      if (hole) {
        wrapper = this.ports.scope.own(document.createElement("div"));
        wrapper.className = "fly-wrap";
        element.parentNode.insertBefore(wrapper, element);
        wrapper.append(element);
      }
      element.style.transition = "none";
      element.style.zIndex = "5";
      this.ports.state._inFlight = (this.ports.state._inFlight || 0) + 1;
      const started = this.ports.scope.now(), trail = { t0: started + path.lift, dur: path.travel + path.sink, at: (progress2) => flightTrailPoint(path, progress2), kind, hue0: Math.random() * 360, hole: null, split: path.travel / (path.travel + path.sink) };
      this.ports.state._flights.push(trail);
      this.trailLoop();
      const refresh = () => {
        if (!resolve)
          return;
        const current = this.ports.area(), target = resolve(), bin = this.ports.binWidth();
        if (current.left === lastArea.left && current.top === lastArea.top && current.width === lastArea.width && current.height === lastArea.height && sameFlightDestination(lastTarget, target) && bin === lastBin)
          return;
        path = reflowFlightPath(original, area, current, target, bin);
        lastArea = { left: current.left, top: current.top, width: current.width, height: current.height };
        lastTarget = { ...target, hole: target.hole ? { ...target.hole } : null };
        lastBin = bin;
        if (!finished) {
          element.style.width = path.sprite.w + "px";
          element.style.height = path.sprite.h + "px";
        }
        if (clipped && path.hole)
          trail.hole = { x: path.hole.left, y: path.hole.top, w: path.hole.right - path.hole.left, h: path.hole.bottom - path.hole.top };
      };
      const cancel = () => {
        finished = true;
        this.ports.scope.remove(wrapper || element);
        if (wrapper)
          this.ports.scope.remove(element);
      };
      const render = (time) => {
        if (!this.motions.has(trail))
          return true;
        refresh();
        if (finished)
          return true;
        const pose = flightPose(path, time - started);
        clipped = pose.clipped;
        if (pose.clipped && wrapper && path.hole) {
          const clip = flightClip(path.hole);
          wrapper.style.clipPath = clip;
          wrapper.style.setProperty("-webkit-clip-path", clip);
          trail.hole = { x: path.hole.left, y: path.hole.top, w: path.hole.right - path.hole.left, h: path.hole.bottom - path.hole.top };
        }
        element.style.transform = flightTransform(path.sprite, pose);
        if (pose.finished) {
          cancel();
          this.ports.state._inFlight = Math.max(0, (this.ports.state._inFlight || 0) - 1);
          complete?.();
        }
        return finished;
      };
      this.motions.set(trail, { refresh, render, cancel });
      const tick = (time) => {
        if (!render(time))
          this.ports.scope.frame(tick);
      };
      this.ports.scope.frame(tick);
    }
    reset() {
      for (const motion of this.motions.values())
        motion.cancel();
      for (const element of this.staged.keys())
        this.ports.scope.remove(element);
      this.motions.clear();
      this.staged.clear();
      this.ports.state._flights = [];
      this.ports.state._inFlight = 0;
      this.ports.state._trailRaf = null;
      this.trails.reset();
      const canvas = this.ports.canvas();
      canvas.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  // projects/tidy-room/src/platform/RoomCelebrationView.ts
  var roomEasing = { outQuad: "cubic-bezier(.5,1,.89,1)", inQuad: "cubic-bezier(.11,0,.5,0)", outBack: "cubic-bezier(.34,1.56,.64,1)", inBack: "cubic-bezier(.36,0,.66,-.56)" };
  var roomOutBack = (value) => {
    const amount = 1.70158, progress2 = value - 1;
    return 1 + (amount + 1) * progress2 * progress2 * progress2 + amount * progress2 * progress2;
  };
  function roomPunchFrames(x, y, prefix = "", suffix = "") {
    return [{ transform: prefix + "scale(1)" + suffix, easing: roomEasing.outQuad }, { transform: prefix + "scale(" + (1 + x) + "," + (1 + y) + ")" + suffix, offset: 1 / 3, easing: roomEasing.outQuad }, { transform: prefix + "scale(1)" + suffix }];
  }
  var RoomCelebrationView = class {
    ports;
    constructor(ports) {
      this.ports = ports;
    }
    image(source, x, y, width) {
      const area = this.ports.area(), image4 = this.ports.scope.own(document.createElement("img"));
      image4.src = source;
      image4.className = "fxi";
      image4.style.width = width + "px";
      image4.style.height = "auto";
      image4.style.left = x - area.left - width / 2 + "px";
      image4.style.top = y - area.top - width * 0.42 + "px";
      this.ports.effects().append(image4);
      return image4;
    }
    dot(className, x, y, size, parent = this.ports.effects()) {
      const kind = className.includes("glow") ? "glow" : className.includes("ring") ? "ring" : className.includes("spark") || className.includes(" w") ? "spark" : "star", area = this.ports.area(), canvas = this.ports.scope.own(celebrationParticle(kind, size, this.ports.dpr()));
      canvas.className = "room-particle";
      canvas.style.left = x - area.left - size / 2 + "px";
      canvas.style.top = y - area.top - size / 2 + "px";
      parent.append(canvas);
      return canvas;
    }
    land(bin) {
      this.ports.scope.animate(bin.el, roomPunchFrames(0.1, 0.1), { duration: this.ports.ms(240) });
      this.ports.scope.animate(bin.el.querySelector(".bin-count"), roomPunchFrames(0.5, 0.5, "translateX(-50%) "), { duration: this.ports.ms(220) });
    }
    tick(x, y) {
      const bin = this.ports.binWidth(), width = bin * 0.338, lift = bin * 0.12, image4 = this.image(this.ports.checkImage(), x, y, width);
      image4.style.top = parseFloat(image4.style.top) + width * 0.42 - width * 0.435 + "px";
      const frames = [];
      for (let index = 0; index <= 30; index++) {
        const time = 600 * index / 30, scale = time < 180 ? 0.2 + 0.8 * roomOutBack(time / 180) : 1;
        frames.push({ transform: "translateY(" + -lift * flightOutQuad(time / 600) + "px) scale(" + scale + ")", opacity: time < 400 ? 1 : 1 - (time - 400) / 200 });
      }
      this.ports.scope.animate(image4, frames, { duration: this.ports.ms(600), fill: "forwards" }).then(() => this.ports.scope.remove(image4));
    }
    sparkle(bin) {
      const hole = this.ports.binTarget(bin).hole, area = this.ports.area(), rect = bin.el.getBoundingClientRect(), height = rect.width * 134 / 191, wrapper = this.ports.scope.own(document.createElement("div")), clip = flightClip({ left: hole.left - area.left, right: hole.right - area.left, top: hole.top - area.top, bottom: hole.bottom - area.top });
      wrapper.className = "fly-wrap";
      wrapper.style.clipPath = clip;
      wrapper.style.setProperty("-webkit-clip-path", clip);
      this.ports.effects().append(wrapper);
      let remaining = 4;
      for (let index = 0; index < 4; index++) {
        const x = rect.left + rect.width * (0.2 + 0.6 * (index + 0.2 + Math.random() * 0.6) / 4), size = rect.width * (0.07 + Math.random() * 0.05), particle = this.dot("fx-star w", x, hole.top + height * 0.12, size, wrapper), dx = (x - (rect.left + rect.width / 2)) * 0.5, dy = -(height * 0.12 + rect.width * (0.28 + Math.random() * 0.18));
        this.ports.scope.animate(particle, [{ transform: "translate(0,0) scale(.7) rotate(0)", opacity: 1 }, { transform: "translate(" + dx * 0.6 + "px," + dy * 0.7 + "px) scale(1) rotate(90deg)", opacity: 1, offset: 0.5 }, { transform: "translate(" + dx + "px," + dy + "px) scale(.3) rotate(160deg)", opacity: 0 }], { duration: this.ports.ms(440 + Math.random() * 100), delay: this.ports.ms(index * 25), easing: "cubic-bezier(.2,.65,.35,1)", fill: "forwards" }).then(() => {
          this.ports.scope.remove(particle);
          if (--remaining === 0)
            this.ports.scope.remove(wrapper);
        });
      }
    }
    burst(x, y, width) {
      const glow = this.dot("fx-glow", x, y, width * 1.3);
      this.ports.scope.animate(glow, [{ transform: "scale(.3)", opacity: 0 }, { transform: "scale(1)", opacity: 1, offset: 0.3 }, { transform: "scale(1.15)", opacity: 0 }], { duration: this.ports.ms(480), easing: "ease-out", fill: "forwards" }).then(() => this.ports.scope.remove(glow));
      const ring = this.dot("fx-ring", x, y, width * 1.1);
      this.ports.scope.animate(ring, [{ transform: "scale(.25)", opacity: 1 }, { transform: "scale(1.15)", opacity: 0 }], { duration: this.ports.ms(420), easing: "cubic-bezier(.2,.7,.3,1)", fill: "forwards" }).then(() => this.ports.scope.remove(ring));
      for (let index = 0; index < 10; index++) {
        const angle = index / 10 * Math.PI * 2 + (Math.random() - 0.5) * 0.4, distance = width * (0.55 + Math.random() * 0.3), size = width * (index % 2 ? 0.1 : 0.15), particle = this.dot("fx-star" + (index % 3 === 0 ? "" : " w"), x, y, size), dx = Math.cos(angle) * distance, dy = Math.sin(angle) * distance * 0.8, rotation = (Math.random() - 0.5) * 300;
        this.ports.scope.animate(particle, [{ transform: "translate(0,0) scale(.3) rotate(0)", opacity: 1 }, { transform: "translate(" + dx * 0.75 + "px," + dy * 0.75 + "px) scale(1) rotate(" + rotation * 0.6 + "deg)", opacity: 1, offset: 0.55 }, { transform: "translate(" + dx + "px," + (dy + width * 0.12) + "px) scale(.4) rotate(" + rotation + "deg)", opacity: 0 }], { duration: this.ports.ms(520 + Math.random() * 120), easing: "cubic-bezier(.15,.7,.3,1)", fill: "forwards" }).then(() => this.ports.scope.remove(particle));
      }
    }
    fadeTray() {
      if (this.ports.state._trayFaded)
        return;
      this.ports.state._trayFaded = true;
      const tray = this.ports.tray(), duration = this.ports.ms(300);
      tray.style.transition = "opacity " + duration + "ms ease";
      tray.style.opacity = "0";
      this.ports.scope.delay(() => {
        if (this.ports.state._trayFaded)
          tray.style.visibility = "hidden";
      }, duration + this.ports.ms(40));
    }
    winShine() {
      const delay = this.ports.state._trayFaded ? 0 : this.ports.ms(300);
      this.fadeTray();
      this.ports.scope.delay(() => this.winSparkles(), delay);
    }
    winSparkles() {
      const { width, height } = this.ports.viewport(), unit = Math.min(width, height), easing = "cubic-bezier(.37,0,.63,1)";
      for (let index = 0; index < 18; index++) {
        const x = width * (0.08 + 0.84 * Math.random()), y = height * (0.12 + 0.78 * Math.random()), size = unit * (0.06 + Math.random() * 0.06), delay = this.ports.ms(index / 18 * 550 + Math.random() * 60), glow = this.dot("fx-glow", x, y, size * 0.9);
        this.ports.scope.animate(glow, [{ transform: "scale(.4)", opacity: 0 }, { transform: "scale(1)", opacity: 0.35, offset: 0.5 }, { transform: "scale(.6)", opacity: 0 }], { duration: this.ports.ms(650), delay, easing, fill: "both" }).then(() => this.ports.scope.remove(glow));
        const spark = this.dot("fx-spark", x, y, size), rotation = Math.random() * 90;
        this.ports.scope.animate(spark, [{ transform: "scale(0) rotate(" + rotation + "deg)", opacity: 0 }, { transform: "scale(1) rotate(" + (rotation + 30) + "deg)", opacity: 1, offset: 0.5 }, { transform: "scale(0) rotate(" + (rotation + 60) + "deg)", opacity: 0 }], { duration: this.ports.ms(650), delay, easing, fill: "both" }).then(() => this.ports.scope.remove(spark));
      }
      this.ports.scope.delay(() => this.ports.win(), this.ports.ms(850));
    }
  };

  // projects/tidy-room/src/platform/RoomBinCompletion.ts
  var RoomBinCompletion = class {
    ports;
    constructor(ports) {
      this.ports = ports;
    }
    close(bin) {
      if (!this.ports.state.bins.includes(bin))
        return;
      const element = bin.el, width = element.offsetWidth;
      const count = element.querySelector(".bin-count");
      count.style.visibility = "hidden";
      const check = this.ports.scope.own(document.createElement("img"));
      check.className = "bin-check";
      check.src = this.ports.checkImage();
      element.append(check);
      this.ports.scope.animate(check, [{ transform: "scale(0)" }, { transform: "scale(1)" }], { duration: this.ports.ms(170), easing: roomEasing.outBack, fill: "forwards" });
      const lid = this.ports.scope.own(this.ports.lidElement());
      lid.className = "bin-lid";
      const drop = this.ports.ms(90), burst = drop + this.ports.ms(140), leave = burst + this.ports.ms(210);
      this.ports.scope.delay(() => {
        element.append(lid);
        this.ports.scope.animate(lid, [{ transform: "translateY(" + -width * 0.46 + "px)" }, { transform: "none" }], { duration: this.ports.ms(140), easing: roomEasing.inQuad, fill: "forwards" });
        this.ports.scope.animate(lid, [{ opacity: 0 }, { opacity: 1 }], { duration: this.ports.ms(80), fill: "forwards" });
      }, drop);
      this.ports.scope.delay(() => {
        this.ports.playSuccess();
        this.ports.scope.animate(element, roomPunchFrames(0.08, 0.08), { duration: this.ports.ms(150) });
        const rect = element.getBoundingClientRect();
        this.ports.burst(rect.left + rect.width / 2, rect.top + rect.width * 134 / 191 * 0.55, rect.width);
      }, burst);
      this.ports.scope.delay(() => {
        bin.leaving = true;
        if (this.ports.allCleared() && !this.ports.state._inFlight && this.ports.state.bins.every((bin2) => bin2.leaving))
          this.ports.fadeTray();
        this.ports.scope.animate(element, [{ transform: "scale(1)", opacity: 1 }, { transform: "scale(0.6)", opacity: 1, offset: 0.6 }, { transform: "scale(0)", opacity: 0 }], { duration: this.ports.ms(320), easing: "cubic-bezier(.5,0,.75,0)", fill: "forwards" }).then(() => {
          const category = this.ports.nextCategory(), index = this.ports.state.bins.indexOf(bin);
          if (index < 0)
            return;
          this.ports.scope.remove(check);
          this.ports.scope.remove(lid);
          if (!category) {
            element.style.visibility = "hidden";
            this.ports.state.bins.splice(index, 1);
            if (!this.ports.state.bins.length)
              document.getElementById("bins").style.visibility = "hidden";
            this.ports.state.busy--;
            this.ports.checkWin();
            return;
          }
          const replacement = this.ports.makeBin(category);
          element.replaceWith(replacement.el);
          this.ports.state.bins[index] = replacement;
          this.ports.fitName(replacement.el.querySelector(".bin-name"));
          this.ports.scope.animate(replacement.el, [{ transform: "scale(0)" }, { transform: "scale(1)" }], { duration: this.ports.ms(380), easing: roomEasing.outBack }).then(() => {
            this.ports.state.busy--;
            this.ports.drain(replacement);
          });
        });
      }, leave);
    }
  };

  // projects/tidy-room/src/platform/RoomSortingView.ts
  var RoomSortingView = class {
    ports;
    waiting = null;
    constructor(ports) {
      this.ports = ports;
    }
    destination(bin) {
      const target = this.ports.target(bin);
      return { x: target.x, y: target.y, width: target.w, hole: target.hole };
    }
    slotDestination(slot) {
      const rect = slot.getBoundingClientRect();
      return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, width: rect.width * 0.8, hole: null };
    }
    landed(bin) {
      landInBin(this.ports.state, bin);
      this.ports.play("match");
      this.ports.render(bin);
      this.ports.land(bin);
      this.ports.sparkle(bin);
      if (binReady(bin))
        this.ports.complete(bin);
      this.checkWin();
    }
    collect(item, bin) {
      const point = this.ports.toScreen(item.x, item.y), sprite = this.ports.flights.lift(item);
      this.ports.tick(point.x, point.y);
      this.ports.correct();
      beginCollection(this.ports.state, item, bin);
      const target = this.ports.target(bin);
      this.ports.flights.fly(sprite, target.x, target.y, target.w, () => this.landed(bin), "rainbow", target.hole, () => this.destination(bin));
      this.ports.advanceTutorial();
    }
    toTray(item) {
      const slot = this.ports.freeSlot();
      if (!slot)
        return;
      const sprite = this.ports.flights.lift(item);
      beginTray(this.ports.state, item);
      const image4 = document.createElement("img");
      image4.src = item.src;
      image4.style.opacity = "0";
      image4.style.objectFit = "contain";
      if (item.flip) {
        image4.className = "flip";
        image4.style.transform = "scaleX(-1)";
      }
      image4.dataset.id = item.id;
      slot.append(image4);
      const rect = slot.getBoundingClientRect();
      this.ports.flights.fly(sprite, rect.left + rect.width / 2, rect.top + rect.height / 2, rect.width * 0.8, () => {
        landInTray(this.ports.state);
        image4.style.opacity = "1";
        slot.classList.add("full");
        slot.dataset.label = this.ports.categoryName(item.cat);
        for (const other of document.querySelectorAll("#tray .slot.label-pop")) {
          other.classList.remove("label-pop");
          if (other !== slot)
            other.classList.add("label-out");
        }
        slot.classList.remove("label-out");
        void slot.offsetWidth;
        slot.classList.add("label-pop");
        const waitingBin = this.ports.state.bins.find((bin) => bin.cat === item.cat && !bin.done && !bin.leaving && bin.count < bin.target);
        if (waitingBin)
          this.drain(waitingBin);
        this.ports.play(this.ports.state.tray.length >= this.ports.slots() ? "wrong" : "down");
        if (this.ports.state.tray.length === this.ports.slots() - 1 && !this.ports.state._warned) {
          this.ports.state._warned = true;
          this.ports.oneSlotWarning();
        }
        this.ports.danger();
        if (this.ports.state.tray.length >= this.ports.slots())
          this.ports.stuck();
      }, "thin", void 0, () => this.slotDestination(slot));
      this.ports.advanceTutorial();
    }
    drain(bin) {
      const slots = document.querySelectorAll("#tray .slot");
      let transferred = 0;
      for (let index = 0; index < this.ports.slots(); index++) {
        const slot = slots[index], image4 = slot.firstElementChild;
        if (!image4)
          continue;
        if (image4.style.opacity === "0")
          continue;
        const item = this.ports.state.byId[image4.dataset.id];
        if (!item || item.cat !== bin.cat || bin.count >= bin.target)
          continue;
        beginTrayTransfer(this.ports.state, item, bin);
        image4.remove();
        slot.classList.remove("full", "label-pop", "label-out");
        delete slot.dataset.label;
        const rect = slot.getBoundingClientRect(), area = this.ports.area(), clone = this.ports.scope.own(document.createElement("img")), size = rect.width * 0.8;
        clone.className = "fly";
        clone.src = item.src;
        clone.style.width = clone.style.height = size + "px";
        clone.style.objectFit = "contain";
        const x = rect.left + (rect.width - size) / 2 - area.left, y = rect.top + (rect.height - size) / 2 - area.top;
        clone.style.transform = "translate3d(" + x + "px," + y + "px,0)" + (item.flip ? " scaleX(-1)" : "");
        this.ports.effects().append(clone);
        const sprite = { el: clone, x, y, w: size, h: size, flip: item.flip };
        this.ports.flights.stage(sprite, () => {
          const rect2 = slot.getBoundingClientRect(), area2 = this.ports.area(), size2 = rect2.width * 0.8;
          return { x: rect2.left + (rect2.width - size2) / 2 - area2.left, y: rect2.top + (rect2.height - size2) / 2 - area2.top, w: size2, h: size2, flip: item.flip };
        });
        transferred++;
        this.ports.scope.delay(() => {
          const target = this.ports.target(bin);
          this.ports.flights.fly(sprite, target.x, target.y, target.w, () => this.landed(bin), "rainbow", target.hole, () => this.destination(bin));
        }, this.ports.ms(transferred * 90));
      }
      if (this.ports.state.tray.length < this.ports.slots() - 1)
        this.ports.state._warned = false;
      this.ports.danger();
      if (transferred)
        this.ports.scope.delay(() => this.compact(), this.ports.ms(transferred * 90 + 240 + 140));
    }
    compact() {
      const slots = document.querySelectorAll("#tray .slot"), entries = [];
      for (let index = 0; index < this.ports.slots(); index++) {
        const image4 = slots[index].firstElementChild;
        if (!image4)
          continue;
        if (image4.style.opacity === "0") {
          this.ports.scope.delay(() => this.compact(), 100);
          return;
        }
        entries.push({ image: image4, from: index, rect: image4.getBoundingClientRect() });
      }
      if (!entries.some((entry, index) => entry.from !== index))
        return;
      for (let index = 0; index < this.ports.slots(); index++) {
        slots[index].classList.remove("full", "label-pop", "label-out");
        delete slots[index].dataset.label;
      }
      entries.forEach((entry, index) => {
        entry.image.style.animation = "none";
        slots[index].append(entry.image);
        slots[index].classList.add("full");
        if (entry.from === index)
          return;
        const rect = entry.image.getBoundingClientRect(), flip = entry.image.classList.contains("flip") ? " scaleX(-1)" : "";
        this.ports.scope.animate(entry.image, [{ transform: "translate(" + (entry.rect.left - rect.left) + "px," + (entry.rect.top - rect.top) + "px)" + flip }, { transform: "translate(0,0)" + flip }], { duration: this.ports.ms(260), easing: "cubic-bezier(.3,.8,.4,1)" });
      });
      this.ports.danger();
    }
    checkWin() {
      if (this.ports.over())
        return;
      const status = canFinish(this.ports.state, this.ports.state._inFlight, this.ports.state._flights.length);
      if (status === "playing" || this.ports.state._winT)
        return;
      if (status === "waiting") {
        if (!this.waiting)
          this.waiting = this.ports.scope.delay(() => {
            this.waiting = null;
            this.checkWin();
          }, this.ports.ms(200));
        return;
      }
      this.ports.state._winT = this.ports.scope.delay(() => this.ports.winShine(), this.ports.ms(250));
    }
    reset() {
      this.waiting = null;
      this.ports.state._winT = null;
    }
  };

  // projects/tidy-room/src/model/RoomIntroPlan.ts
  function roomSweepPlan(home, viewport, world, maximumScale, items, hudBottom) {
    const { width, height } = viewport, scale = Math.min(maximumScale, home.s * 1.3), steps = [{ frame: { cx: home.cx, cy: home.cy, s: scale }, duration: 1150 }];
    if (height >= width && world.width * scale - width >= 40) {
      steps.push({ frame: { cx: world.width - width / 2 / scale, cy: home.cy, s: scale }, duration: 850 }, { frame: { cx: width / 2 / scale, cy: home.cy, s: scale }, duration: 1300 });
    } else if (world.height * scale - height >= 40) {
      let top = world.height, bottom = 0;
      for (const item of items) {
        top = Math.min(top, item.y - item.h / 2);
        bottom = Math.max(bottom, item.y + item.h / 2);
      }
      const upper = Math.max(height / 2 / scale, top + (height / 2 - hudBottom - 16) / scale), lower = Math.max(upper, Math.min(world.height - height / 2 / scale, bottom - (height / 2 - 16) / scale));
      steps.push({ frame: { cx: home.cx, cy: lower, s: scale }, duration: 1400 }, { frame: { cx: home.cx, cy: upper, s: scale }, duration: 2100 });
    }
    steps.push({ frame: { ...home }, duration: 900 });
    return steps;
  }
  var introInOutCubic = (value) => value < 0.5 ? 4 * value * value * value : 1 - Math.pow(-2 * value + 2, 3) / 2;
  var introOutCubic = (value) => 1 - Math.pow(1 - value, 3);
  function interpolateIntroFrame(from, to, progress2) {
    return { cx: from.cx + (to.cx - from.cx) * progress2, cy: from.cy + (to.cy - from.cy) * progress2, s: from.s + (to.s - from.s) * progress2 };
  }
  function roomDropPlan(items, camera, height, timeScale) {
    const sorted = [...items].sort((a, b) => a.z - b.z), largest = [...sorted].sort((a, b) => b.w * b.h - a.w * a.h).slice(0, Math.max(3, Math.round(items.length * 0.08))), dust = new Set(largest.map((item) => item.id)), top = -camera.ty / camera.scale, visibleHeight = height / camera.scale, spread = Math.min(1100, 260 + items.length * 22) / timeScale;
    return sorted.map((item, index) => {
      const distance = Math.max(0, item.y + item.h / 2 - top) + item.h * 0.2 + 30 / camera.scale, fall = (220 + 110 * Math.min(1, distance / visibleHeight)) / timeScale, duration = fall + 170 / timeScale;
      return { item, distance, fall, duration, delay: sorted.length > 1 ? spread * index / (sorted.length - 1) : 0, landingOffset: fall / duration, dust: dust.has(item.id) };
    });
  }
  function roomDropFrames(plan) {
    const flip = plan.item.flip ? " scaleX(-1)" : "";
    return [{ transform: "translate3d(0," + (-plan.distance).toFixed(1) + "px,0) scale(1,1)" + flip, easing: "cubic-bezier(.45,0,.8,.75)" }, { transform: "translate3d(0,0,0) scale(1.045,1.045)" + flip, offset: plan.landingOffset, easing: "cubic-bezier(.3,.6,.4,1)" }, { transform: "translate3d(0,0,0) scale(.99,.99)" + flip, offset: plan.landingOffset + (1 - plan.landingOffset) * 0.55, easing: "ease-in-out" }, { transform: "translate3d(0,0,0) scale(1,1)" + flip }];
  }

  // projects/tidy-room/src/platform/RoomIntroView.ts
  var RoomIntroView = class {
    ports;
    constructor(ports) {
      this.ports = ports;
    }
    sweep(done) {
      if (this.ports.state._sweep || this.ports.over()) {
        done?.();
        return;
      }
      const home = this.ports.frame(), steps = roomSweepPlan(home, this.ports.viewport(), this.ports.worldSize(), this.ports.camera().maximumScale, this.ports.items(), this.ports.hudBottom());
      const sweep = { raf: 0, home, skipping: false, finish: () => {
        if (this.ports.state._sweep !== sweep)
          return;
        this.ports.state._sweep = null;
        this.ports.setFrame(sweep.home);
        this.ports.state._lastAct = this.ports.scope.now();
        done?.();
      } };
      this.ports.state._sweep = sweep;
      let index = 0, from = home, started = null;
      const tick = (time) => {
        if (this.ports.state._sweep !== sweep)
          return;
        started ??= time;
        const step = steps[index], progress2 = Math.min(1, (time - started) / (step.duration / this.ports.timeScale()));
        this.ports.setFrame(interpolateIntroFrame(from, step.frame, introInOutCubic(progress2)));
        if (progress2 >= 1) {
          if (++index >= steps.length) {
            sweep.finish();
            return;
          }
          from = this.ports.frame();
          started = time;
        }
        sweep.raf = this.ports.scope.frame(tick);
      };
      sweep.raf = this.ports.scope.frame(tick);
    }
    skipSweep() {
      const sweep = this.ports.state._sweep;
      if (!sweep || sweep.skipping)
        return;
      sweep.skipping = true;
      this.ports.scope.cancelFrame(sweep.raf);
      const from = this.ports.frame(), duration = 380 / this.ports.timeScale();
      let started = null;
      const tick = (time) => {
        if (this.ports.state._sweep !== sweep)
          return;
        started ??= time;
        const progress2 = Math.min(1, (time - started) / duration);
        this.ports.setFrame(interpolateIntroFrame(from, sweep.home, introOutCubic(progress2)));
        if (progress2 >= 1) {
          sweep.finish();
          return;
        }
        sweep.raf = this.ports.scope.frame(tick);
      };
      sweep.raf = this.ports.scope.frame(tick);
    }
    stopSweep() {
      const sweep = this.ports.state._sweep;
      if (!sweep)
        return;
      this.ports.scope.cancelFrame(sweep.raf);
      sweep.finish();
    }
    drop(done) {
      const items = this.ports.items();
      if (this.ports.state._drop || this.ports.over() || !items.length) {
        done?.();
        return;
      }
      const plans = roomDropPlan(items, this.ports.camera(), this.ports.viewport().height, this.ports.timeScale()), byId = new Map(items.map((item) => [item.id, item])), drop = { anims: [], fx: [], timers: [], done: done ?? null };
      let remaining = plans.length;
      this.ports.state._drop = drop;
      for (const plan of plans) {
        const item = byId.get(plan.item.id), element = item.el;
        if (!element?.animate) {
          remaining--;
          continue;
        }
        element.style.transformOrigin = "50% 100%";
        const animation = this.ports.scope.startAnimation(element, roomDropFrames(plan), { duration: plan.duration, delay: plan.delay, fill: "backwards" }, () => {
          if (this.ports.state._drop === drop && --remaining === 0)
            this.endDrop(drop);
        });
        drop.anims.push(animation);
        if (plan.dust)
          drop.timers.push(this.ports.scope.delay(() => {
            if (this.ports.state._drop === drop)
              this.dust(drop, item);
          }, plan.delay + plan.fall));
      }
      if (remaining <= 0)
        this.endDrop(drop);
    }
    dust(drop, item) {
      const bottom = item.y + item.h / 2, radius = Math.max(item.w * 0.16, 14 / this.ports.camera().scale);
      for (let index = 0; index < 7; index++) {
        const direction = index % 2 ? 1 : -1, size = radius * (0.6 + Math.random() * 0.6), particle = this.ports.scope.own(celebrationParticle("glow", size, this.ports.dpr() * this.ports.camera().scale));
        particle.className = "room-fall-dust";
        particle.style.left = item.x + direction * item.w * (0.15 + Math.random() * 0.25) - size / 2 + "px";
        particle.style.top = bottom - size * 0.7 + "px";
        particle.style.zIndex = "99999";
        this.ports.world().append(particle);
        drop.fx.push(particle);
        const dx = direction * item.w * (0.25 + Math.random() * 0.3), dy = -size * (0.3 + Math.random() * 0.6);
        this.ports.scope.animate(particle, [{ transform: "translate(0,0) scale(.4)", opacity: 0.9 }, { transform: "translate(" + (dx * 0.7).toFixed(1) + "px," + (dy * 0.6).toFixed(1) + "px) scale(1.1)", opacity: 0.7, offset: 0.45 }, { transform: "translate(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px) scale(1.5)", opacity: 0 }], { duration: (420 + Math.random() * 160) / this.ports.timeScale(), easing: "cubic-bezier(.2,.7,.3,1)", fill: "forwards" }).then(() => this.ports.scope.remove(particle));
      }
    }
    endDrop(drop) {
      if (this.ports.state._drop !== drop)
        return;
      this.ports.state._drop = null;
      for (const item of this.ports.items())
        if (item.el)
          item.el.style.transformOrigin = "";
      this.ports.state._lastAct = this.ports.scope.now();
      const done = drop.done;
      drop.done = null;
      done?.();
    }
    skipDrop(silent = false) {
      const drop = this.ports.state._drop;
      if (!drop)
        return;
      if (silent)
        drop.done = null;
      for (const animation of drop.anims) {
        animation.onfinish = null;
        animation.cancel();
      }
      for (const token of drop.timers)
        this.ports.scope.cancelDelay(token);
      for (const element of drop.fx)
        this.ports.scope.remove(element);
      this.endDrop(drop);
    }
    reset() {
      const sweep = this.ports.state._sweep;
      if (sweep) {
        this.ports.scope.cancelFrame(sweep.raf);
        this.ports.state._sweep = null;
      }
      this.skipDrop(true);
    }
  };

  // projects/tidy-room/src/model/RoomFeedback.ts
  function roomShakePose(elapsed, scale, flip) {
    const suffix = flip ? " scaleX(-1)" : "", progress2 = elapsed / 80, cycle = Math.floor(progress2 / 2);
    if (cycle >= 3)
      return { transform: suffix, finished: true };
    const amplitude = 6 / scale * (1 - cycle / 3);
    return { transform: "translate3d(" + (Math.sin(progress2 * Math.PI) * amplitude).toFixed(2) + "px,0,0)" + suffix, finished: false };
  }
  var roomToastTiming = { enter: 260, hold: 1200, exit: 200, total: 1660 };
  function roomToastFont(base, natural, budget) {
    return natural > budget ? Math.max(Math.min(base, Math.max(10, base * 0.85)), base * budget / natural) : base;
  }
  function roomToastFrames() {
    const { enter, hold, total } = roomToastTiming;
    return [{ transform: "translateX(-50%) scale(0)", easing: "cubic-bezier(.34,1.56,.64,1)" }, { transform: "translateX(-50%) scale(1)", offset: enter / total }, { transform: "translateX(-50%) scale(1)", offset: (enter + hold) / total, easing: "cubic-bezier(.36,0,.66,-.56)" }, { transform: "translateX(-50%) scale(0)" }];
  }

  // projects/tidy-room/src/ui/RoomToastView.ts
  var RoomToastView = class {
    ports;
    glyphs = new BinLabelCanvas();
    frame = document.createElement("canvas");
    animation = null;
    timer = null;
    message = "";
    warning = false;
    constructor(ports) {
      this.ports = ports;
      const style = document.createElement("style");
      style.textContent = "#toast::before{display:none!important}#toast .toast-tx.cv{color:transparent!important;text-shadow:none!important}";
      document.head.append(style);
      const element = ports.element();
      this.frame.style.cssText = "position:absolute;left:0;top:0;z-index:0;pointer-events:none";
      this.frame.setAttribute("aria-hidden", "true");
      element.prepend(this.frame);
      element.style.isolation = "isolate";
      element.style.width = "max-content";
      element.style.height = "auto";
      element.setAttribute("role", "status");
      element.setAttribute("aria-live", "polite");
      for (const child of element.querySelectorAll("img,.toast-tx")) {
        child.style.position = "relative";
        child.style.zIndex = "1";
      }
    }
    measure() {
      const element = this.ports.element(), text2 = element.querySelector(".toast-tx"), area = this.ports.area(), height = this.ports.binWidth() * 0.5226;
      element.style.setProperty("--tbw", this.ports.binWidth() + "px");
      element.style.top = this.ports.hudBottom() - area.top + 14 * this.ports.unit() + "px";
      element.style.minHeight = height + "px";
      element.style.maxWidth = "none";
      element.style.paddingTop = "";
      element.style.paddingBottom = "";
      text2.style.fontSize = "";
      text2.style.maxWidth = "none";
      text2.style.whiteSpace = "nowrap";
      text2.style.overflowWrap = "anywhere";
      text2.style.minWidth = "0";
      text2.style.minHeight = "";
      text2.classList.remove("wrap");
      text2.textContent = this.message;
      const style = getComputedStyle(element), padding = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight), maximum = Math.max(80, Math.min(this.ports.viewportWidth() * 0.94, area.width - 16));
      let iconWidth = 0;
      for (const icon of element.querySelectorAll(".toast-ic")) {
        const css = getComputedStyle(icon);
        if (css.display !== "none")
          iconWidth += icon.offsetWidth + parseFloat(css.marginLeft) + parseFloat(css.marginRight);
      }
      const budget = Math.max(8, maximum - padding - iconWidth), natural = text2.scrollWidth, base = parseFloat(getComputedStyle(text2).fontSize);
      if (natural > budget)
        text2.style.fontSize = roomToastFont(base, natural, budget) + "px";
      text2.style.maxWidth = budget + "px";
      text2.style.whiteSpace = "normal";
      text2.classList.add("wrap");
      element.style.maxWidth = Math.max(8, maximum - padding) + "px";
      text2.dataset.labelWrap = "graphemes";
      const colors = this.warning ? { fill: "#fff", outline: "#7b0104", shadow: "#690004" } : void 0, metrics = this.glyphs.paint(text2, colors);
      if (metrics && metrics.minimumHeight > text2.offsetHeight) {
        text2.style.minHeight = metrics.minimumHeight + "px";
        this.glyphs.paint(text2, colors);
      }
      if (text2.offsetHeight >= height - 1) {
        const inset = Math.max(4, height * 0.12);
        element.style.paddingTop = inset + "px";
        element.style.paddingBottom = inset + "px";
        this.glyphs.paint(text2, colors);
      }
      const glyph = element.querySelector(".bin-name-cv");
      if (glyph)
        glyph.style.zIndex = "1";
      paintMintFrame(this.frame, { width: element.offsetWidth, height: element.offsetHeight, corner: Math.min(element.offsetHeight / 2, height * 0.22) }, { tailX: element.offsetWidth / 2, below: false, plain: true, dpr: this.ports.dpr() });
    }
    show(message, kind) {
      this.message = message;
      this.warning = kind === "warn";
      const element = this.ports.element();
      element.className = this.warning ? "warn" : "";
      this.measure();
      element.classList.add("show");
      this.animation?.cancel();
      if (this.timer !== null)
        this.ports.scope.cancelDelay(this.timer);
      this.timer = null;
      if (!element.animate) {
        element.style.transform = "translateX(-50%)";
        this.timer = this.ports.scope.delay(() => {
          this.timer = null;
          element.classList.remove("show");
        }, roomToastTiming.total);
        return;
      }
      const animation = this.ports.scope.startAnimation(element, roomToastFrames(), { duration: roomToastTiming.total, fill: "forwards" }, () => {
        if (this.animation === animation) {
          element.classList.remove("show");
          this.animation = null;
        }
      });
      this.animation = animation;
    }
    reflow() {
      if (this.ports.element().classList.contains("show"))
        this.measure();
    }
    reset() {
      this.animation?.cancel();
      this.animation = null;
      if (this.timer !== null)
        this.ports.scope.cancelDelay(this.timer);
      this.timer = null;
      this.ports.element().classList.remove("show");
    }
  };

  // projects/tidy-room/src/platform/RoomFeedbackView.ts
  var RoomFeedbackView = class {
    toast;
    ports;
    shaking = /* @__PURE__ */ new Map();
    constructor(ports) {
      this.ports = ports;
      this.toast = new RoomToastView(ports.toast);
    }
    shake(item) {
      if (item.shaking)
        return;
      item.shaking = true;
      const token = {}, start = this.ports.scope.now();
      this.shaking.set(item, token);
      item.el.style.willChange = "transform";
      const tick = (time) => {
        if (this.shaking.get(item) !== token)
          return;
        const pose = roomShakePose(time - start, this.ports.scale(), item.flip);
        item.el.style.transform = pose.transform;
        if (item.tint)
          item.tint.style.transform = pose.transform;
        if (pose.finished) {
          item.el.style.willChange = "";
          item.shaking = false;
          this.shaking.delete(item);
        } else
          this.ports.scope.frame(tick);
      };
      this.ports.scope.frame(tick);
    }
    reset() {
      for (const item of this.shaking.keys()) {
        item.shaking = false;
        item.el.style.willChange = "";
        item.el.style.transform = item.flip ? " scaleX(-1)" : "";
        if (item.tint)
          item.tint.style.transform = item.el.style.transform;
      }
      this.shaking.clear();
      this.toast.reset();
    }
  };

  // projects/tidy-room/src/platform/RoomFailureFlow.ts
  var RoomFailureFlow = class {
    ports;
    constructor(ports) {
      this.ports = ports;
    }
    fail() {
      if (this.ports.over())
        return;
      this.ports.finish();
      this.ports.toast();
      this.ports.feedback(8, 500);
      const tray = this.ports.tray();
      tray.classList.remove("anim-shake");
      void tray.offsetWidth;
      tray.classList.add("anim-shake");
      const restart = this.ports.autoRestart() && !this.ports.restarted();
      this.ports.scope.delay(() => this.ports.showResult(restart), 900);
    }
  };

  // projects/tidy-room/src/model/RoomCamera.ts
  function roomCameraBounds(camera, room, viewport, limits = {}) {
    const fraction = (side, axis) => (limits[side] ?? limits[axis] ?? 0) / 100, minimum = camera.minScale || camera.scale || 1;
    const extend = (start, end, required2, total) => {
      if (end - start >= required2)
        return [start, end];
      const middle = (start + end) / 2, left = Math.max(0, Math.min(total - required2, middle - required2 / 2));
      return [left, Math.min(total, left + required2)];
    };
    const horizontal = extend(room.width * fraction("l", "x"), room.width * (1 - fraction("r", "x")), viewport.width / minimum, room.width), vertical = extend(room.height * fraction("t", "y"), room.height * (1 - fraction("b", "y")), viewport.height / minimum, room.height);
    return [horizontal[0], vertical[0], horizontal[1], vertical[1]];
  }
  function clampRoomCamera(camera, room, viewport, bounds) {
    const scale = camera.scale;
    const axis = (offset, size, start, end) => {
      if ((end - start) * scale <= size)
        return size / 2 - (start + end) / 2 * scale;
      return Math.min(-start * scale, Math.max(size - end * scale, offset));
    };
    camera.tx = Math.min(0, Math.max(viewport.width - room.width * scale, axis(camera.tx, viewport.width, bounds[0], bounds[2])));
    camera.ty = Math.min(0, Math.max(viewport.height - room.height * scale, axis(camera.ty, viewport.height, bounds[1], bounds[3])));
  }
  function roomCameraFrame(camera, viewport) {
    return { cx: (viewport.width / 2 - camera.tx) / camera.scale, cy: (viewport.height / 2 - camera.ty) / camera.scale, s: camera.scale };
  }
  function applyRoomCameraFrame(camera, viewport, frame) {
    camera.scale = frame.s;
    camera.tx = viewport.width / 2 - frame.cx * frame.s;
    camera.ty = viewport.height / 2 - frame.cy * frame.s;
  }
  function fitRoomCamera(camera, room, viewport, first) {
    camera.minScale = Math.max(viewport.width / room.width, viewport.height / room.height);
    camera.maxScale = camera.minScale * 2.6;
    if (first)
      camera.scale = camera.minScale;
    camera.scale = Math.max(camera.minScale, Math.min(camera.maxScale, camera.scale));
  }
  function reframeRoomCamera(camera, viewport, previous, before) {
    const changedOrientation = previous.h >= previous.w !== viewport.height >= viewport.width, zoom = changedOrientation ? 1 : before.s / previous.min;
    const scale = Math.max(camera.minScale, Math.min(camera.maxScale, camera.minScale * zoom));
    applyRoomCameraFrame(camera, viewport, { cx: (previous.w / 2 - before.tx) / before.s, cy: (previous.h / 2 - before.ty) / before.s, s: scale });
  }
  function roomPlayCenter(viewport, hudHeight) {
    return { x: viewport.width / 2, y: hudHeight + (viewport.height - hudHeight) / 2 };
  }
  function roomTutorialHeadroom(camera, viewport, item, hudBottom, bubbleHeight) {
    const y = camera.ty + item.y * camera.scale, radius = item.h * camera.scale * 0.55, needed = hudBottom + Math.max(52, bubbleHeight) + 16 - (y - radius - 14), available = viewport.height - 10 - (y + radius);
    return Math.min(needed, available);
  }

  // projects/tidy-room/src/platform/RoomCameraController.ts
  var RoomCameraController = class {
    ports;
    previous = null;
    transition = null;
    generation = 0;
    constructor(ports) {
      this.ports = ports;
    }
    bounds() {
      return roomCameraBounds(this.ports.camera, this.ports.room(), this.ports.viewport(), this.ports.limits());
    }
    clamp() {
      clampRoomCamera(this.ports.camera, this.ports.room(), this.ports.viewport(), this.bounds());
    }
    present() {
      const camera = this.ports.camera;
      this.ports.world().style.transform = "translate3d(" + camera.tx + "px," + camera.ty + "px,0) scale(" + camera.scale + ")";
    }
    toScreen(x, y) {
      return roomToScreen(this.ports.camera, x, y);
    }
    toWorld(x, y) {
      return screenToRoom(this.ports.camera, x, y);
    }
    frame() {
      return roomCameraFrame(this.ports.camera, this.ports.viewport());
    }
    restore(frame) {
      applyRoomCameraFrame(this.ports.camera, this.ports.viewport(), frame);
      this.clamp();
      this.present();
    }
    playCenter() {
      return roomPlayCenter(this.ports.viewport(), this.ports.hud().height);
    }
    layout() {
      const camera = this.ports.camera, size = this.ports.viewport(), before = { s: camera.scale, tx: camera.tx, ty: camera.ty };
      this.ports.fitLabels();
      fitRoomCamera(camera, this.ports.room(), size, !this.previous);
      this.clamp();
      this.present();
      if (this.previous && (this.previous.w !== size.width || this.previous.h !== size.height))
        this.reframe(this.previous, before);
      this.previous = { w: size.width, h: size.height, min: camera.minScale };
    }
    reframe(previous, before) {
      this.clearTransition();
      const camera = this.ports.camera, phase = this.ports.intro();
      if (phase === "sweep") {
        this.ports.cancelSweepFrame();
        camera.scale = camera.minScale;
        this.initial();
        this.ports.setSweepHome(this.frame());
        this.ports.finishSweep();
        return;
      }
      if (phase === "drop") {
        camera.scale = camera.minScale;
        this.initial();
        this.ports.finishDrop();
        return;
      }
      if (!this.ports.firstDone()) {
        camera.scale = camera.minScale;
        this.initial();
        this.ports.refreshTutorial();
        return;
      }
      reframeRoomCamera(camera, this.ports.viewport(), previous, before);
      this.clamp();
      this.present();
    }
    initial() {
      const camera = this.ports.camera, size = this.ports.viewport(), focus = this.ports.contentFocus();
      if (focus) {
        const center = this.playCenter();
        camera.tx = center.x - focus.x * camera.scale;
        camera.ty = center.y - focus.y * camera.scale;
        this.clamp();
        this.present();
        this.roomAbove();
        return;
      }
      const tutorial = this.ports.tutorialFocus();
      if (!tutorial) {
        const room = this.ports.room();
        this.centerOn(room.width / 2, room.height * 0.55, true);
        return;
      }
      const hud = this.ports.hud().height;
      camera.tx = size.width / 2 - tutorial.x * camera.scale;
      camera.ty = hud + (size.height - hud) * 0.55 - tutorial.y * camera.scale;
      this.clamp();
      this.present();
      this.roomAbove();
    }
    roomAbove() {
      if (this.ports.firstDone())
        return;
      const item = this.ports.tutorialFocus();
      if (!item)
        return;
      const shift = roomTutorialHeadroom(this.ports.camera, this.ports.viewport(), item, this.ports.hud().bottom, this.ports.bubbleHeight());
      if (shift <= 0)
        return;
      this.ports.camera.ty += shift;
      this.clamp();
      this.present();
    }
    centerOn(x, y, immediate = false) {
      this.clearTransition();
      const camera = this.ports.camera, size = this.ports.viewport();
      if (!immediate)
        this.ports.world().style.transition = "transform 0.55s ease-in-out";
      camera.tx = size.width / 2 - x * camera.scale;
      camera.ty = (size.height + this.ports.hud().height) / 2 - y * camera.scale;
      this.clamp();
      this.present();
      if (!immediate) {
        const generation = this.generation;
        this.transition = this.ports.schedule(() => {
          if (generation !== this.generation)
            return;
          this.transition = null;
          this.ports.world().style.transition = "";
        }, 580);
      }
    }
    clearTransition() {
      this.generation++;
      if (this.transition !== null)
        this.ports.cancel(this.transition);
      this.transition = null;
      this.ports.world().style.transition = "";
    }
    dispose() {
      this.clearTransition();
    }
  };

  // projects/tidy-room/src/input/RoomPointerController.ts
  var RoomPointerController = class {
    port;
    pointers = /* @__PURE__ */ new Map();
    drag = null;
    pinch = null;
    moved = false;
    last = { x: 0, y: 0, time: 0 };
    velocity = { x: 0, y: 0 };
    inertia = null;
    installed = false;
    constructor(port) {
      this.port = port;
    }
    available() {
      return !this.port.camera.paused && !this.port.over();
    }
    stopInertia() {
      if (this.inertia !== null)
        this.port.cancelFrame(this.inertia);
      this.inertia = null;
    }
    clear() {
      this.stopInertia();
      this.pointers.clear();
      this.drag = null;
      this.pinch = null;
      this.moved = false;
    }
    down(id2, x, y) {
      this.port.activity();
      if (!this.available())
        return false;
      if (this.port.skipIntro())
        return true;
      this.stopInertia();
      this.pointers.set(id2, { x, y });
      this.port.world.style.transition = "";
      const camera = this.port.camera;
      if (this.pointers.size === 1) {
        this.drag = { x, y, tx: camera.tx, ty: camera.ty };
        this.moved = false;
        this.velocity = { x: 0, y: 0 };
        this.last = { x, y, time: this.port.now() };
      } else if (this.pointers.size === 2) {
        const [a, b] = [...this.pointers.values()];
        this.pinch = { distance: Math.hypot(a.x - b.x, a.y - b.y), scale: camera.scale, cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2, tx: camera.tx, ty: camera.ty };
        this.moved = true;
        this.port.dismissSpot();
      }
      return true;
    }
    move(id2, x, y) {
      if (!this.pointers.has(id2))
        return false;
      if (!this.available()) {
        this.clear();
        return false;
      }
      this.pointers.set(id2, { x, y });
      const camera = this.port.camera;
      if (this.pointers.size >= 2 && this.pinch) {
        const [a, b] = [...this.pointers.values()], anchor = this.pinch;
        if (anchor.distance <= 0)
          return true;
        camera.scale = Math.min(camera.maxScale, Math.max(camera.minScale, anchor.scale * Math.hypot(a.x - b.x, a.y - b.y) / anchor.distance));
        camera.tx = (a.x + b.x) / 2 - (anchor.cx - anchor.tx) / anchor.scale * camera.scale;
        camera.ty = (a.y + b.y) / 2 - (anchor.cy - anchor.ty) / anchor.scale * camera.scale;
        this.port.present();
        return true;
      }
      if (!this.drag)
        return true;
      const dx = x - this.drag.x, dy = y - this.drag.y;
      if (!this.moved && Math.hypot(dx, dy) > 8) {
        this.moved = true;
        this.port.dismissSpot();
      }
      if (this.moved && !camera.panLock) {
        camera.tx = this.drag.tx + dx;
        camera.ty = this.drag.ty + dy;
        this.port.present();
        const time = this.port.now(), elapsed = Math.max(1, time - this.last.time);
        this.velocity = { x: (x - this.last.x) / elapsed, y: (y - this.last.y) / elapsed };
        this.last = { x, y, time };
      }
      return true;
    }
    up(id2, x, y, cancelled = false) {
      if (!this.pointers.has(id2))
        return false;
      this.pointers.delete(id2);
      if (cancelled || !this.available()) {
        this.clear();
        return true;
      }
      if (!this.pointers.size) {
        if (this.pinch) {
          this.pinch = null;
          this.drag = null;
          return true;
        }
        if (this.drag && !this.moved)
          this.port.tap(x, y);
        else if (this.drag && !this.port.camera.panLock && (Math.abs(this.velocity.x) > 0.05 || Math.abs(this.velocity.y) > 0.05))
          this.startInertia();
        this.drag = null;
      } else if (this.pointers.size === 1) {
        const point = [...this.pointers.values()][0], camera = this.port.camera;
        this.pinch = null;
        this.drag = { ...point, tx: camera.tx, ty: camera.ty };
        this.moved = true;
      }
      return true;
    }
    startInertia() {
      let dx = this.velocity.x * 16, dy = this.velocity.y * 16;
      const tick = () => {
        this.inertia = null;
        if (!this.available() || this.port.camera.panLock)
          return;
        dx *= 0.92;
        dy *= 0.92;
        if (Math.abs(dx) < 0.3 && Math.abs(dy) < 0.3)
          return;
        this.port.camera.tx += dx;
        this.port.camera.ty += dy;
        this.port.present();
        this.inertia = this.port.frame(tick);
      };
      tick();
    }
    wheel(x, y, delta) {
      if (!this.available())
        return false;
      this.port.activity();
      if (this.port.skipIntro())
        return true;
      this.stopInertia();
      const camera = this.port.camera, wx = (x - camera.tx) / camera.scale, wy = (y - camera.ty) / camera.scale;
      camera.scale = Math.min(camera.maxScale, Math.max(camera.minScale, camera.scale * (delta < 0 ? 1.1 : 0.9)));
      camera.tx = x - wx * camera.scale;
      camera.ty = y - wy * camera.scale;
      this.port.present();
      return true;
    }
    onDown = (event) => {
      if (this.down(event.pointerId, event.clientX, event.clientY)) {
        event.preventDefault();
        if (this.pointers.has(event.pointerId))
          this.port.viewport.setPointerCapture?.(event.pointerId);
      }
    };
    onMove = (event) => {
      if (this.move(event.pointerId, event.clientX, event.clientY))
        event.preventDefault();
    };
    onUp = (event) => {
      if (this.up(event.pointerId, event.clientX, event.clientY, event.type === "pointercancel"))
        event.preventDefault();
    };
    onWheel = (event) => {
      if (this.wheel(event.clientX, event.clientY, event.deltaY))
        event.preventDefault();
    };
    onBlur = () => this.clear();
    install() {
      if (this.installed)
        return;
      this.installed = true;
      const target = this.port.viewport;
      target.addEventListener("pointerdown", this.onDown);
      target.addEventListener("pointermove", this.onMove);
      target.addEventListener("pointerup", this.onUp);
      target.addEventListener("pointercancel", this.onUp);
      target.addEventListener("wheel", this.onWheel, { passive: false });
      window.addEventListener("blur", this.onBlur);
    }
    dispose() {
      this.clear();
      if (!this.installed)
        return;
      this.installed = false;
      const target = this.port.viewport;
      target.removeEventListener("pointerdown", this.onDown);
      target.removeEventListener("pointermove", this.onMove);
      target.removeEventListener("pointerup", this.onUp);
      target.removeEventListener("pointercancel", this.onUp);
      target.removeEventListener("wheel", this.onWheel);
      window.removeEventListener("blur", this.onBlur);
    }
  };

  // projects/tidy-room/src/model/RoomTutorialSelection.ts
  function pinnedTutorialItem(scene, index = 0) {
    const id2 = scene.steps[index || 0], item = id2 && scene.byId[id2];
    return !item || item.done || item.inTray || scene.blockers(item, true).length ? null : item;
  }
  function selectTutorialItem(scene, category) {
    if (!scene.done) {
      const pinned = pinnedTutorialItem(scene, scene.index);
      if (pinned && (!category || pinned.cat === category) && scene.bin(pinned.cat))
        return pinned;
    }
    let chosen = null, best = 1e18;
    for (const item of scene.items) {
      if (item.done || item.inTray || !scene.bin(item.cat) || category && item.cat !== category || scene.blockers(item, true).length)
        continue;
      let score;
      if (!scene.firstDone) {
        if (item.stack > 0)
          continue;
        score = (item.x - scene.width / 2) ** 2 + (item.y - scene.height * 0.58) ** 2;
        if (item.surf)
          score *= 0.35;
        if (item.id.startsWith("hats_") && item.id !== "hats_4")
          score *= 0.02;
        if (item.id === "hats_4")
          score *= 50;
      } else {
        const point = scene.toScreen(item.x, item.y);
        score = (point.x - scene.viewportWidth / 2) ** 2 + (point.y - scene.viewportHeight * 0.6) ** 2;
      }
      if (score < best) {
        best = score;
        chosen = item;
      }
    }
    return chosen;
  }
  function selectHintItem(scene) {
    let chosen = null, best = 1e18;
    for (const item of scene.items) {
      if (item.done || item.inTray || !scene.bin(item.cat) || scene.blockers(item, true).length)
        continue;
      const point = scene.toScreen(item.x, item.y), score = (point.x - scene.viewportWidth / 2) ** 2 + (point.y - scene.viewportHeight * 0.6) ** 2;
      if (score < best) {
        best = score;
        chosen = item;
      }
    }
    return chosen;
  }

  // projects/tidy-room/src/platform/RoomTutorialController.ts
  var RoomTutorialController = class {
    ports;
    idle = null;
    rest = null;
    constructor(ports) {
      this.ports = ports;
    }
    context() {
      const port = this.ports, state = port.state, size = port.size();
      return { items: state.items, byId: state.byId, steps: port.steps(), index: state._tutIdx, firstDone: state.firstDone, done: state.tutDone, width: size.worldWidth, height: size.worldHeight, viewportWidth: size.width, viewportHeight: size.height, blockers: port.blockers, bin: port.bin, toScreen: port.toScreen };
    }
    pin(index = 0) {
      return pinnedTutorialItem(this.context(), index);
    }
    pick(category) {
      return selectTutorialItem(this.context(), category);
    }
    pickHint() {
      return selectHintItem(this.context());
    }
    count() {
      return Math.max(1, this.ports.steps().length);
    }
    start() {
      const port = this.ports, state = port.state;
      if (state.firstDone || port.over())
        return;
      port.clock.cancel(this.rest);
      this.rest = null;
      state._tutStep = 2;
      let bin = state.bins[0], item = bin ? this.pick(bin.cat) : null;
      if (!item && state.bins[1]) {
        bin = state.bins[1];
        item = this.pick(bin.cat);
      }
      if (!item) {
        this.end();
        return;
      }
      state._tutItem = item;
      state._tutBin = bin;
      port.glow(item);
      this.refresh();
      port.hand.setTarget(() => this.target());
      if (port.handEnabled())
        port.hand.init();
    }
    refresh() {
      const port = this.ports, state = port.state, item = state._tutItem, bin = state._tutBin;
      if (state._tutStep !== 2 || !item || !bin)
        return;
      port.clock.cancel(this.rest);
      this.rest = null;
      const point = port.toScreen(item.x, item.y), radius = item.h * port.size().scale * 0.55;
      port.dim(item, bin);
      port.bubble(port.tapMessage(item), point.x, point.y - radius - 14, point.y + radius + 18);
    }
    target() {
      const port = this.ports, state = port.state;
      let item = state._tutItem;
      if (state._tutStep !== 2 || !item || item.done || item.inTray || port.blockers(item, true).length) {
        item = this.pick();
        state._tutItem = item;
      }
      const hidden = { startX: -500, startY: -500, endX: -500, endY: -500 };
      if (!item)
        return hidden;
      const point = port.toScreen(item.x, item.y), size = port.size();
      if (point.x < 20 || point.x > size.width - 20 || point.y < size.hudBottom || point.y > size.height - 20)
        return hidden;
      return { startX: point.x, startY: point.y, endX: point.x, endY: point.y };
    }
    advance() {
      const state = this.ports.state;
      if (state.tutDone)
        return;
      state.firstDone = true;
      this.hideStep();
      state._tutIdx++;
      if (state._tutIdx >= this.count()) {
        state.tutDone = true;
        this.end();
        return;
      }
      this.end(true);
      state._lastAct = this.ports.clock.now();
    }
    clearOverlay(overlay) {
      if (!overlay)
        return;
      for (const timer of overlay.timers)
        this.ports.clock.cancel(timer);
      this.ports.fade(overlay.el);
    }
    showStep(delay = 0) {
      this.hideStep();
      const port = this.ports, state = port.state, overlay = { timers: [] };
      state._step = overlay;
      overlay.timers.push(port.clock.delay(() => {
        if (state._step !== overlay || port.over())
          return;
        const item = this.pin(state._tutIdx) || this.pick();
        if (!item)
          return;
        let wait = 0;
        if (!this.visible(item)) {
          port.center(item.x, item.y);
          wait = 600;
        }
        overlay.timers.push(port.clock.delay(() => {
          if (state._step !== overlay || port.over() || item.done || item.inTray)
            return;
          if (port.blockers(item, true).length) {
            state._step = null;
            return;
          }
          overlay.el = port.ghost(item);
          if (!port.handEnabled())
            return;
          port.hand.setTarget(() => {
            const point = port.toScreen(item.x, item.y);
            return { startX: point.x, startY: point.y, endX: point.x, endY: point.y };
          });
          port.hand.start();
        }, wait));
      }, delay || 0));
    }
    hideStep() {
      const port = this.ports, overlay = port.state._step;
      if (!overlay)
        return;
      port.state._step = null;
      this.clearOverlay(overlay);
      port.hand.stop();
      port.hand.setTarget(() => this.target());
    }
    visible(item) {
      const point = this.ports.toScreen(item.x, item.y), size = this.ports.size();
      return point.x > 30 && point.x < size.width - 30 && point.y > size.hudBottom + 20 && point.y < size.height - 30;
    }
    showHint(item, withHand = true) {
      this.hideHint();
      const port = this.ports, state = port.state, overlay = { timers: [] };
      state._hint = overlay;
      let wait = 0;
      if (!this.visible(item)) {
        port.center(item.x, item.y);
        wait = 600;
      }
      overlay.timers.push(port.clock.delay(() => {
        if (state._hint !== overlay || port.over() || item.done || item.inTray)
          return;
        if (port.blockers(item, true).length) {
          state._hint = null;
          return;
        }
        overlay.el = port.ghost(item);
        overlay.item = item;
        if (withHand === false)
          return;
        port.hand.setTarget(() => {
          const point = port.toScreen(item.x, item.y);
          return { startX: point.x, startY: point.y, endX: point.x, endY: point.y };
        });
        port.hand.start();
      }, wait));
    }
    hideHint() {
      const port = this.ports, overlay = port.state._hint;
      if (!overlay)
        return;
      port.state._hint = null;
      this.clearOverlay(overlay);
      port.hand.stop();
      port.hand.setTarget(() => this.target());
    }
    end(silent = false) {
      const port = this.ports, state = port.state;
      port.clock.cancel(this.rest);
      this.rest = null;
      port.hideDim();
      port.unglow();
      const hadStep = state._tutStep > 0;
      state._tutStep = 0;
      if (!silent && hadStep) {
        port.restBubble();
        this.rest = port.clock.delay(() => {
          this.rest = null;
          port.hideBubble();
        }, 1500);
      } else
        port.hideBubble();
      port.hand.ensureElement();
      port.hand.setTarget(() => this.target());
    }
    dismiss() {
      const port = this.ports, state = port.state;
      port.unglow();
      this.hideStep();
      if (state._idleSpot) {
        state._idleSpot = false;
        port.hideDim();
        port.hand.destroy();
      }
      if (state._tutStep === 0)
        return;
      state._tutStep = 0;
      port.hideDim();
      port.hideBubble();
      port.hand.setTarget(() => this.target());
      port.hand.destroy();
    }
    initHint() {
      const port = this.ports;
      port.clock.cancel(this.idle);
      port.state._lastAct = port.clock.now();
      const tick = () => {
        this.idle = port.clock.delay(tick, 300);
        const state = port.state;
        if (state._hint || port.over() || state.busy > 0 || state._tutStep || state._sweep || state._drop)
          return;
        if (port.clock.now() - state._lastAct < (port.hintDelay() || 5e3))
          return;
        if (!state.tutDone) {
          if (!state._step)
            this.showStep();
          return;
        }
        const mode = port.hintAfter() || "hand";
        if (mode === "none")
          return;
        const item = this.pickHint();
        if (item)
          this.showHint(item, mode === "hand");
      };
      this.idle = port.clock.delay(tick, 300);
    }
    dispose() {
      const port = this.ports;
      port.clock.cancel(this.idle);
      port.clock.cancel(this.rest);
      this.idle = this.rest = null;
      this.hideStep();
      this.hideHint();
      port.hand.destroy();
    }
  };

  // projects/tidy-room/src/platform/CanvasSpriteGraphics.ts
  var CanvasSpriteGraphics = class {
    ports;
    outlines = /* @__PURE__ */ new Map();
    silhouettes = /* @__PURE__ */ new Map();
    constructor(ports) {
      this.ports = ports;
    }
    reset() {
      this.outlines.clear();
      this.silhouettes.clear();
    }
    outline(item, radius) {
      const image4 = item.el;
      if (!image4 || !image4.complete || !image4.naturalWidth)
        return null;
      const dpr = Math.min(3, this.ports.dpr() || 1), scale = Math.max(1, Math.min(Math.max(3, item.w * this.ports.scale() * dpr / image4.naturalWidth), 1400 / Math.max(image4.naturalWidth, image4.naturalHeight), Math.sqrt(this.ports.pixelBudget() / (image4.naturalWidth * image4.naturalHeight))));
      const width = image4.naturalWidth * scale, height = image4.naturalHeight * scale, pixelsX = width / item.w, pixelsY = height / item.h, stroke = radius * pixelsX, key = item.src + "|" + Math.round(stroke * 4) + "|" + Math.round(scale * 8);
      let cached = this.outlines.get(key);
      if (!cached) {
        try {
          const pad = Math.ceil(stroke) + 2, canvas = document.createElement("canvas");
          canvas.width = Math.ceil(width) + pad * 2;
          canvas.height = Math.ceil(height) + pad * 2;
          const context = canvas.getContext("2d", { willReadFrequently: true });
          if (!context)
            return null;
          context.imageSmoothingQuality = "high";
          context.drawImage(image4, pad, pad, width, height);
          const bitmap2 = context.getImageData(0, 0, canvas.width, canvas.height);
          colorSpriteOutline(bitmap2.data, canvas.width, canvas.height, scale, stroke);
          context.putImageData(bitmap2, 0, 0);
          cached = { canvas, pad };
          this.outlines.set(key, cached);
        } catch {
          return null;
        }
      }
      return { canvas: cached.canvas, px: cached.pad / pixelsX, py: cached.pad / pixelsY };
    }
    silhouette(item, color) {
      const key = item.src + "|" + color, cached = this.silhouettes.get(key);
      if (cached)
        return cached;
      const image4 = item.el;
      if (!image4 || !image4.complete || !image4.naturalWidth)
        return null;
      const scale = Math.min(1, 512 / Math.max(image4.naturalWidth, image4.naturalHeight)), canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image4.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image4.naturalHeight * scale));
      const context = canvas.getContext("2d");
      if (!context)
        return null;
      context.drawImage(image4, 0, 0, canvas.width, canvas.height);
      context.globalCompositeOperation = "source-in";
      context.fillStyle = color;
      context.fillRect(0, 0, canvas.width, canvas.height);
      this.silhouettes.set(key, canvas);
      return canvas;
    }
    silhouetteElement(item, color) {
      const source = this.silhouette(item, color), canvas = document.createElement("canvas");
      if (source) {
        canvas.width = source.width;
        canvas.height = source.height;
        canvas.getContext("2d").drawImage(source, 0, 0);
      } else {
        canvas.width = 1;
        canvas.height = 1;
      }
      return canvas;
    }
  };

  // projects/tidy-room/src/platform/RoomSpriteView.ts
  var RoomSpriteView = class {
    graphics;
    ports;
    timers = /* @__PURE__ */ new Set();
    ghosts = /* @__PURE__ */ new Set();
    constructor(ports) {
      this.ports = ports;
      this.graphics = new CanvasSpriteGraphics(ports);
    }
    ghost(item, z) {
      const element = Object.assign(document.createElement("div"), { _item: item });
      element.className = "hint-ghost";
      element.style.left = item.x - item.w / 2 + "px";
      element.style.top = item.y - item.h / 2 + "px";
      element.style.width = item.w + "px";
      element.style.height = item.h + "px";
      element.style.zIndex = String(z);
      const inner = document.createElement("div");
      inner.className = "in";
      if (item.flip)
        inner.style.transform = "scaleX(-1)";
      const outline = this.graphics.outline(item, 5 / this.ports.scale());
      if (outline) {
        const canvas = document.createElement("canvas");
        canvas.className = "hs-img";
        canvas.width = outline.canvas.width;
        canvas.height = outline.canvas.height;
        canvas.style.left = (-outline.px).toFixed(2) + "px";
        canvas.style.top = (-outline.py).toFixed(2) + "px";
        canvas.style.width = (item.w + 2 * outline.px).toFixed(2) + "px";
        canvas.style.height = (item.h + 2 * outline.py).toFixed(2) + "px";
        canvas.getContext("2d").drawImage(outline.canvas, 0, 0);
        inner.append(canvas);
      }
      const image4 = document.createElement("img");
      image4.src = item.src;
      image4.alt = "";
      inner.append(image4);
      element.append(inner);
      element._item = item;
      this.ports.world().append(element);
      this.ghosts.add(element);
      return element;
    }
    fade(element) {
      if (!element?.parentNode || element.classList.contains("out"))
        return;
      element.classList.add("out");
      this.removeLater(element, 320);
    }
    glow(item) {
      this.unglow();
      if (item)
        this.ports.state._glow = this.ghost(item, 1e5);
    }
    unglow() {
      this.fade(this.ports.state._glow);
      this.ports.state._glow = null;
    }
    tint(item) {
      if (item.tint)
        return;
      const image4 = item.el, element = this.graphics.silhouetteElement(item, "#ff2a2a");
      element.className = "item-tint";
      for (const field of ["left", "top", "width", "height", "zIndex", "transform"])
        element.style[field] = image4.style[field];
      image4.parentNode.insertBefore(element, image4.nextSibling);
      item.tint = element;
      this.ports.animate(element, [{ opacity: 0, easing: "ease-out" }, { opacity: 0.42, offset: 0.2, easing: "cubic-bezier(.3,0,.4,1)" }, { opacity: 0 }], { duration: this.ports.ms(480), fill: "forwards" });
      this.removeLater(element, this.ports.ms(500), item);
    }
    removeLater(element, delay, item) {
      const visual = { element, token: null, item };
      visual.token = this.ports.schedule(() => {
        if (!this.timers.delete(visual))
          return;
        element.remove();
        this.ghosts.delete(element);
        if (item?.tint === element)
          item.tint = null;
      }, delay);
      this.timers.add(visual);
    }
    tutorialDim(item, bin) {
      const area = this.ports.area(), canvas = this.ports.dim(), dpr = Math.min(3, this.ports.dpr() || 1), width = Math.round(area.width * dpr), height = Math.round(area.height * dpr);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      const context = canvas.getContext("2d");
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.globalCompositeOperation = "source-over";
      context.clearRect(0, 0, area.width, area.height);
      context.fillStyle = "rgba(0,0,0,0.72)";
      context.fillRect(0, 0, area.width, area.height);
      context.globalCompositeOperation = "destination-out";
      const box = bin.el.getBoundingClientRect(), boxImage = this.ports.boxImage(), inset = 0.6, boxHeight = box.width * 134 / 191;
      if (boxImage?.complete && boxImage.naturalWidth)
        context.drawImage(boxImage, box.left - area.left + inset, box.top - area.top + inset, box.width - inset * 2, boxHeight - inset * 2);
      else {
        context.fillStyle = "#000";
        context.fillRect(box.left - area.left + inset, box.top - area.top + inset, box.width - inset * 2, boxHeight - inset * 2);
      }
      const count = bin.el.querySelector(".bin-count"), countBox = count.getBoundingClientRect(), radius = Math.max(0, (parseFloat(getComputedStyle(count).borderTopLeftRadius) || 0) - inset), countX = countBox.left - area.left + inset, countY = countBox.top - area.top + inset, countWidth = countBox.width - inset * 2, countHeight = countBox.height - inset * 2;
      context.fillStyle = "#000";
      context.beginPath();
      if (typeof context.roundRect === "function")
        context.roundRect(countX, countY, countWidth, countHeight, radius);
      else
        context.rect(countX, countY, countWidth, countHeight);
      context.fill();
      const point = this.ports.toScreen(item.x - item.w / 2, item.y - item.h / 2), spriteWidth = item.w * this.ports.scale(), spriteHeight = item.h * this.ports.scale(), x = point.x - area.left, y = point.y - area.top, outline = this.graphics.outline(item, 5 / this.ports.scale());
      if (outline) {
        const padX = outline.px * this.ports.scale(), padY = outline.py * this.ports.scale();
        context.save();
        if (item.flip) {
          context.translate(x + spriteWidth + padX, y - padY);
          context.scale(-1, 1);
        } else
          context.translate(x - padX, y - padY);
        context.drawImage(outline.canvas, 0, 0, spriteWidth + 2 * padX, spriteHeight + 2 * padY);
        context.restore();
        canvas.classList.add("show");
        return;
      }
      const spread = 6, offsets = [[0, 0], [spread, 0], [-spread, 0], [0, spread], [0, -spread], [spread * 0.7, spread * 0.7], [-spread * 0.7, spread * 0.7], [spread * 0.7, -spread * 0.7], [-spread * 0.7, -spread * 0.7]];
      for (const [dx, dy] of offsets) {
        context.save();
        if (item.flip) {
          context.translate(x + spriteWidth + dx, y + dy);
          context.scale(-1, 1);
        } else
          context.translate(x + dx, y + dy);
        context.drawImage(item.el, 0, 0, spriteWidth, spriteHeight);
        context.restore();
      }
      canvas.classList.add("show");
    }
    spots(points) {
      const area = this.ports.area(), canvas = this.ports.dim(), dpr = Math.min(2, this.ports.dpr() || 1), width = Math.round(area.width * dpr), height = Math.round(area.height * dpr);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      const context = canvas.getContext("2d");
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.globalCompositeOperation = "source-over";
      context.clearRect(0, 0, area.width, area.height);
      context.fillStyle = "rgba(0,0,0,0.62)";
      context.fillRect(0, 0, area.width, area.height);
      context.globalCompositeOperation = "destination-out";
      for (const point of points) {
        const x = point.x - area.left, y = point.y - area.top, radius = point.r, gradient = context.createRadialGradient(x, y, radius * 0.65, x, y, radius * 1.35);
        gradient.addColorStop(0, "rgba(0,0,0,1)");
        gradient.addColorStop(1, "rgba(0,0,0,0)");
        context.fillStyle = gradient;
        context.fillRect(x - radius * 1.5, y - radius * 1.5, radius * 3, radius * 3);
      }
      canvas.classList.add("show");
    }
    reset() {
      for (const visual of this.timers) {
        this.ports.cancel(visual.token);
        visual.element.remove();
        if (visual.item?.tint === visual.element)
          visual.item.tint = null;
      }
      this.timers.clear();
      for (const ghost of this.ghosts)
        ghost.remove();
      this.ghosts.clear();
      this.ports.state._glow?.remove();
      this.ports.state._glow = null;
      this.graphics.reset();
    }
  };

  // projects/tidy-room/src/platform/RoomGame.ts
  var RoomGame = class {
    started = false;
    paused = false;
    panLock = false;
    restarted = false;
    world;
    viewport;
    W = 0;
    H = 0;
    tx = 0;
    ty = 0;
    scale = 1;
    minScale = 0.1;
    maxScale = 1;
    timeScale = 1;
    items = [];
    byId = /* @__PURE__ */ Object.create(null);
    bins = [];
    tray = [];
    catQueue = [];
    busy = 0;
    binsDone = 0;
    firstDone = false;
    tutDone = false;
    storeArmed = false;
    endcardArmed = false;
    _tutIdx = 0;
    _tutStep = 0;
    _tutItem = null;
    _tutBin = null;
    _step = null;
    _hint = null;
    _lastAct = 0;
    _idleSpot = false;
    _warned = false;
    _coverHint = false;
    _trayFaded = false;
    _sweep = null;
    _drop = null;
    _glow = null;
    _inFlight = 0;
    _flights = [];
    _trailRaf = null;
    _winT = null;
    _boxImg = null;
    pointerController = null;
    images = new RoomImageLifecycle();
    hits = new CanvasHitSource();
    occlusion = new RoomOcclusion(new CanvasMaskSource());
    scope;
    hud;
    flights;
    celebration;
    completion;
    sorting;
    intro;
    feedback;
    failure;
    camera;
    tutorial;
    sprites;
    instruction;
    EASE = roomEasing;
    _trailCfg = roomTrailStyles;
    ports;
    revision = 0;
    disposed = false;
    initialized = false;
    unresize = null;
    pausedAnimations = null;
    constructor(ports) {
      this.ports = ports;
      this.world = this.element("world");
      this.viewport = this.element("viewport");
      const known = new Set(ports.config.assets);
      for (const item of ports.level.items)
        if (!known.has(item.src)) {
          known.add(item.src);
          ports.config.assets.push(item.src);
        }
      this.scope = new RoomEffectScope({
        clock: ports.clock,
        frame: (callback) => requestAnimationFrame(callback),
        cancelFrame: (token) => cancelAnimationFrame(token)
      });
      this.hud = new RoomHudView({
        state: this,
        config: ports.config,
        level: () => ports.level,
        categoryName: (category) => ports.locale.cat(category, ports.level.cats[category].name),
        target: (category) => this.catTarget(category),
        unit: () => this.unit(),
        fitTitle: () => this.fitTitle(),
        applyTitle: () => this.applyTitle()
      });
      this.flights = new RoomFlightView({
        state: this,
        scope: this.scope,
        area: () => this.area(),
        world: () => this.world,
        effects: () => this.element("fx"),
        canvas: () => this.element("fx-canvas"),
        dpr: () => devicePixelRatio || 1,
        binWidth: () => this.binW(),
        timeScale: () => this.timeScale,
        silhouette: (item) => this.silhouetteEl(item, "#fff")
      });
      this.celebration = new RoomCelebrationView({
        state: this,
        scope: this.scope,
        area: () => this.area(),
        effects: () => this.element("fx"),
        tray: () => this.element("tray"),
        viewport: () => this.size(),
        dpr: () => devicePixelRatio || 1,
        ms: (duration) => this.ms(duration),
        binWidth: () => this.binW(),
        checkImage: () => ports.aliases[13],
        binTarget: (bin) => this.binTarget(bin),
        win: () => ports.round.win()
      });
      this.completion = new RoomBinCompletion({
        state: this,
        scope: this.scope,
        ms: (duration) => this.ms(duration),
        checkImage: () => ports.aliases[13],
        lidElement: () => this.hud.artwork.lid(),
        playSuccess: () => {
          ports.audio.play("success");
        },
        burst: (x, y, width) => this.binBurst(x, y, width),
        allCleared: () => this.allCleared(),
        fadeTray: () => this.fadeTray(),
        nextCategory: () => this.nextCategory(),
        makeBin: (category) => this.makeBin(category),
        fitName: (element) => this.fitBinName(element),
        drain: (bin) => this.drainTray(bin),
        checkWin: () => this.checkWin()
      });
      this.sorting = new RoomSortingView({
        state: this,
        scope: this.scope,
        flights: this.flights,
        slots: () => ports.config.traySlots,
        area: () => this.area(),
        effects: () => this.element("fx"),
        ms: (duration) => this.ms(duration),
        over: () => ports.round.isOver,
        correct: () => ports.round.onCorrect(),
        toScreen: (x, y) => this.toScreen(x, y),
        categoryName: (category) => ports.locale.cat(category, ports.level.cats[category].name),
        freeSlot: () => this.freeSlot(),
        target: (bin) => this.binTarget(bin),
        render: (bin) => this.renderBin(bin),
        land: (bin) => this.binLand(bin),
        sparkle: (bin) => this.binSparkle(bin),
        complete: (bin) => this.completeBin(bin),
        tick: (x, y) => this.tickAt(x, y),
        play: (name) => {
          ports.audio.play(name);
        },
        oneSlotWarning: () => this.toast(ports.locale.t("oneSlot"), "warn"),
        danger: () => this.checkTrayDanger(),
        stuck: () => this.stuck(),
        advanceTutorial: () => this.advanceTutorial(),
        winShine: () => this.winShine()
      });
      this.intro = new RoomIntroView({
        state: this,
        scope: this.scope,
        items: () => this.items,
        camera: () => ({
          ty: this.ty,
          scale: this.scale,
          maximumScale: this.maxScale
        }),
        worldSize: () => ({
          width: this.W,
          height: this.H
        }),
        viewport: () => this.size(),
        world: () => this.world,
        hudBottom: () => this.element("hud").getBoundingClientRect().bottom,
        frame: () => this.camState(),
        setFrame: (frame) => this.setCamState(frame),
        over: () => ports.round.isOver,
        timeScale: () => this.timeScale,
        dpr: () => devicePixelRatio || 1
      });
      this.feedback = new RoomFeedbackView({
        scope: this.scope,
        scale: () => this.scale,
        toast: {
          scope: this.scope,
          element: () => this.element("toast"),
          area: () => this.area(),
          hudBottom: () => Math.max(this.element("tray").getBoundingClientRect().bottom, this.element("bins").getBoundingClientRect().bottom),
          binWidth: () => this.binW(),
          unit: () => this.unit(),
          viewportWidth: () => ports.responsive.width,
          dpr: () => devicePixelRatio || 1
        }
      });
      this.failure = new RoomFailureFlow({
        scope: this.scope,
        over: () => ports.round.isOver,
        finish: () => {
          ports.round.isOver = true;
        },
        toast: () => this.toast(ports.locale.t("stuck"), "warn"),
        feedback: (strength, duration) => ports.ui.failFeedback(strength, duration),
        tray: () => this.element("tray"),
        autoRestart: () => ports.config.failRestart,
        restarted: () => this.restarted,
        showResult: (restart) => ports.showResult("fail", restart ? {
          skipAutoStore: true,
          onBadgeDone: this.restart
        } : {})
      });
      this.camera = new RoomCameraController({
        camera: this,
        room: () => ({
          width: this.W,
          height: this.H
        }),
        viewport: () => this.size(),
        world: () => this.world,
        limits: () => ports.level.camLimit || {},
        hud: () => this.element("hud").getBoundingClientRect(),
        bubbleHeight: () => this.element("tut-bubble").offsetHeight,
        contentFocus: () => ports.level.camera,
        tutorialFocus: () => this.pickTutorialItem(this.bins[0]?.cat) || this.pickTutorialItem(this.bins[1]?.cat),
        firstDone: () => this.firstDone,
        fitLabels: () => {
          this.fitTitle();
          this.fitBinNames();
        },
        refreshTutorial: () => this.refreshTutorial(),
        intro: () => this._sweep ? "sweep" : this._drop ? "drop" : null,
        cancelSweepFrame: () => {
          if (this._sweep)
            this.scope.cancelFrame(this._sweep.raf);
        },
        setSweepHome: (frame) => {
          if (this._sweep)
            this._sweep.home = frame;
        },
        finishSweep: () => this._sweep?.finish(),
        finishDrop: () => this.skipDrop(),
        schedule: (callback, delay) => window.setTimeout(callback, delay),
        cancel: (token) => window.clearTimeout(token)
      });
      this.tutorial = new RoomTutorialController({
        state: this,
        clock: ports.clock,
        hand: ports.hand,
        over: () => ports.round.isOver,
        steps: () => this.tutSteps(),
        handEnabled: () => ports.level.tutHand !== false,
        hintAfter: () => ports.level.tutAfter || "hand",
        hintDelay: () => ports.config.hintIdleMs,
        size: () => ({
          ...this.size(),
          worldWidth: this.W,
          worldHeight: this.H,
          scale: this.scale,
          hudBottom: this.element("hud").getBoundingClientRect().bottom
        }),
        blockers: (item, strict) => this.blockers(item, strict),
        bin: (category) => this.findBin(category),
        toScreen: (x, y) => this.toScreen(x, y),
        glow: (item) => {
          this.glowItem(item);
          this._glow?.classList.add("still");
        },
        unglow: () => this.unglow(),
        dim: (item, bin) => {
          const view = this.bins.find((candidate) => candidate === bin);
          if (view)
            this.tutDim(item, view);
        },
        hideDim: () => this.element("tut-dim").classList.remove("show"),
        bubble: (message, x, above, below) => this.bubble(message, x, above, below),
        hideBubble: () => this.element("tut-bubble").classList.remove("show"),
        restBubble: () => this.instruction.rest(ports.locale.t("rest")),
        tapMessage: (item) => ports.locale.t("tapInto", ports.locale.catInSentence(item.cat, ports.level.cats[item.cat].name)),
        ghost: (item) => this.strokeGhost(item, 1e5),
        fade: (element) => this.fadeOut(element),
        center: (x, y) => this.centerOn(x, y)
      });
      const budget = this.outlineBudget();
      this.sprites = new RoomSpriteView({
        state: this,
        world: () => this.world,
        area: () => this.area(),
        dim: () => this.element("tut-dim"),
        scale: () => this.scale,
        dpr: () => devicePixelRatio || 1,
        pixelBudget: () => budget,
        boxImage: () => this._boxImg,
        toScreen: (x, y) => this.toScreen(x, y),
        ms: (duration) => this.ms(duration),
        animate: (element, frames, options) => {
          this.anim(element, frames, options);
        },
        schedule: (callback, delay) => this.scope.delay(callback, delay),
        cancel: (token) => this.scope.cancelDelay(token)
      });
      this.instruction = new RoomInstructionBubble({
        element: () => this.element("tut-bubble"),
        area: () => this.area(),
        hudBottom: () => this.element("hud").getBoundingClientRect().bottom,
        dpr: () => devicePixelRatio || 1
      });
    }
    element(id2) {
      const element = this.ports.document.getElementById(id2);
      if (!element)
        throw Error("Missing room scene element: " + id2);
      return element;
    }
    area() {
      return this.element("game-area").getBoundingClientRect();
    }
    size() {
      return {
        width: this.ports.responsive.width,
        height: this.ports.responsive.height
      };
    }
    outlineBudget() {
      const nav = this.ports.navigator;
      let renderer = "";
      if (/Android/i.test(nav.userAgent) && !/iPhone|iPad|iPod/.test(nav.userAgent))
        try {
          const gl = this.ports.document.createElement("canvas").getContext("webgl"), info = gl?.getExtension("WEBGL_debug_renderer_info");
          if (gl && info)
            renderer = String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL) || "");
          gl?.getExtension("WEBGL_lose_context")?.loseContext();
        } catch {
        }
      return lowEndRoomDevice({
        userAgent: nav.userAgent,
        maxTouchPoints: nav.maxTouchPoints,
        memory: nav.deviceMemory || 0,
        cores: nav.hardwareConcurrency || 0,
        renderer
      }) ? 2e5 : 1e9;
    }
    pause() {
      if (this.paused || !this.started || this.disposed)
        return;
      this.paused = true;
      try {
        this.pausedAnimations = this.ports.document.getAnimations().filter((animation) => animation.playState === "running");
        for (const animation of this.pausedAnimations)
          animation.pause();
      } catch {
        this.pausedAnimations = null;
      }
      this.ports.document.body.classList.add("ad-paused");
    }
    resume() {
      if (!this.paused || this.disposed)
        return;
      this.paused = false;
      this.ports.document.body.classList.remove("ad-paused");
      for (const animation of this.pausedAnimations || [])
        try {
          animation.play();
        } catch {
        }
      this.pausedAnimations = null;
    }
    start() {
      if (this.started || this.disposed)
        return;
      this.started = true;
      this.W = this.ports.level.world.w;
      this.H = this.ports.level.world.h;
      this.world.style.width = this.W + "px";
      this.world.style.height = this.H + "px";
      const scenery = this.ports.document.createElement("img");
      scenery.className = "bg";
      scenery.src = this.ports.level.world.src;
      scenery.width = this.W;
      scenery.height = this.H;
      scenery.style.objectFit = "cover";
      this.world.append(scenery);
      this._boxImg = this.ports.document.createElement("img");
      this._boxImg.src = this.ports.aliases[0];
      this.bakeRotations(() => this.startLevel());
    }
    resetViews() {
      this.revision++;
      this.ports.ui.resetFeedback();
      this.images.reset();
      this.intro.reset();
      this.feedback.reset();
      this.scope.reset();
      this.flights.reset();
      this.sorting.reset();
      this.occlusion.reset();
      this.hits.reset();
      this.sprites.reset();
      this.camera.dispose();
    }
    startLevel = () => {
      if (this.disposed || this.initialized)
        return;
      this.initialized = true;
      this.resetViews();
      const revision = this.revision;
      this.buildLevel();
      this.buildHud();
      this.setupInput();
      this.unresize?.();
      this.unresize = this.ports.responsive.onResize(this.layout);
      this.layout();
      this.initialCamera();
      this.world.style.visibility = "hidden";
      this.waitImages(this.world.querySelectorAll("img"), () => {
        if (this.disposed || revision !== this.revision)
          return;
        this.world.style.visibility = "";
        this.chooseStartBins();
        this.initialCamera();
        const restored = this.ports.restoreProgress();
        if (!restored) {
          if (this.ports.config.introDrop)
            this.introDrop(this.startTutorial);
          else if (this.ports.config.intro)
            this.introSweep(this.startTutorial);
          else
            this.startTutorial();
        }
        this.initHint();
        this.ports.installCreator();
      });
    };
    buildLevel() {
      const built = buildRoomItems(this.ports.level, this.ports.config.itemKeep);
      this.items = built.map((item) => {
        const image4 = this.ports.document.createElement("img");
        image4.className = "item";
        image4.src = item.src;
        image4.draggable = false;
        image4.style.width = item.w + "px";
        image4.style.height = item.h + "px";
        image4.style.left = item.x - item.w / 2 + "px";
        image4.style.top = item.y - item.h / 2 + "px";
        image4.style.zIndex = String(item.z);
        if (item.flip)
          image4.style.transform = "scaleX(-1)";
        this.world.append(image4);
        const visible = Object.assign(item, {
          el: image4
        });
        this.byId[item.id] = visible;
        return visible;
      });
      this.catQueue = buildCategoryQueue(this.ports.level, this.items, this.ports.config.binTarget);
    }
    bakeRotations(done) {
      this.images.bake(this.ports.level.items, done);
    }
    waitImages(images, done) {
      this.images.wait(images, done);
    }
    setupInput() {
      this.pointerController?.dispose();
      this.pointerController = new RoomPointerController({
        camera: this,
        viewport: this.viewport,
        world: this.world,
        over: () => this.ports.round.isOver,
        activity: () => {
          this._lastAct = this.ports.clock.now();
          this.hideHint();
        },
        skipIntro: () => {
          if (this._sweep) {
            this.skipSweep();
            return true;
          }
          if (this._drop) {
            this.skipDrop();
            return true;
          }
          return false;
        },
        dismissSpot: () => this.dismissSpot(),
        tap: (x, y) => this.onTap(x, y),
        present: () => {
          this.clamp();
          this.applyCam();
        },
        now: () => Date.now(),
        frame: (callback) => requestAnimationFrame(callback),
        cancelFrame: (token) => cancelAnimationFrame(token)
      });
      this.pointerController.install();
    }
    onTap(x, y) {
      if (this.disposed || this.ports.round.isOver)
        return;
      const item = this.hitTest(x, y);
      if (item)
        this.tapItem(item);
    }
    tapItem(item) {
      if (this.disposed || !canPick(item, this.paused, this.ports.round.isOver))
        return;
      this.dismissSpot();
      this.ports.hand.destroy();
      this.ports.round.onFirstInteraction();
      if (this.blockers(item).length) {
        this.ports.audio.play("wrong");
        this.ports.round.wrongCount++;
        this.tintItem(item);
        this.shakeItem(item);
        if (!this._coverHint) {
          this._coverHint = true;
          this.toast(this.ports.locale.t("covered"));
        }
        return;
      }
      this.ports.audio.play("pickup");
      const bin = this.findBin(item.cat);
      if (bin)
        this.collect(item, bin);
      else
        this.toTray(item);
    }
    chooseStartBins() {
      return chooseRoomStartingBins({
        bins: this.bins,
        queue: this.catQueue,
        pin: () => this.tutorialPin(),
        steps: () => this.tutSteps(),
        category: (id2) => this.byId[id2]?.cat,
        first: this.ports.level.first,
        next: (preferred, force) => this.nextCategory(preferred, force),
        target: (category) => this.catTarget(category),
        render: (bin) => this.renderBin(bin)
      });
    }
    completeBin(bin) {
      if (completeBin(this, bin))
        this.closeBin(bin);
    }
    restart = () => {
      if (this.disposed)
        return;
      this.restarted = true;
      this.rebuild();
      this.startTutorial();
      this.initHint();
      this.ports.audio.playBg();
      this._lastAct = this.ports.clock.now();
    };
    rebuild() {
      if (this.disposed || !this.started)
        return;
      this.resetViews();
      this.tutorial.dispose();
      this.pointerController?.dispose();
      this.hud.reset();
      for (const item of this.items)
        item.el.remove();
      for (const ghost of this.world.querySelectorAll(".hint-ghost"))
        ghost.remove();
      for (const fly of this.element("fx").querySelectorAll(".fly,.fly-wrap"))
        fly.remove();
      this.items = [];
      this.byId = /* @__PURE__ */ Object.create(null);
      this.tray = [];
      this.bins = [];
      this.catQueue = [];
      this.busy = 0;
      this.firstDone = false;
      this._tutIdx = 0;
      this._tutStep = 0;
      this.tutDone = false;
      this._tutItem = null;
      this._tutBin = null;
      this._warned = false;
      this._coverHint = false;
      this.binsDone = 0;
      this._trayFaded = false;
      this.ports.round.init();
      for (const id2 of ["hud", "toast", "tray", "bins"]) {
        const element = this.element(id2);
        element.style.opacity = "";
        element.style.visibility = "";
      }
      const hand2 = this.element("tutorial-hand");
      hand2.style.transition = "";
      hand2.style.opacity = "";
      this.element("tray").classList.remove("anim-shake");
      this.buildLevel();
      this.buildHud();
      this.setupInput();
      this.chooseStartBins();
      this.initialCamera();
    }
    dispose() {
      if (this.disposed)
        return;
      this.ports.stopSession();
      this.disposed = true;
      this.ports.round.dispose();
      this.resetViews();
      this.images.dispose();
      this.pointerController?.dispose();
      this.pointerController = null;
      this.unresize?.();
      this.unresize = null;
      this.tutorial.dispose();
      this.hud.dispose();
      this.ports.hand.dispose();
      for (const animation of this.pausedAnimations || [])
        animation.cancel();
      this.pausedAnimations = null;
      this.ports.document.body.classList.remove("ad-paused");
      this.started = false;
    }
    // Stable named operations used by the view/controllers and development QA.
    unit() {
      return Math.min(this.ports.responsive.width, this.ports.responsive.height) * 215e-5;
    }
    ms(duration) {
      return duration / this.timeScale;
    }
    rng = seededRandom;
    pointInFlat = pointInPolygon;
    overlapRatio = overlapRatio;
    catQuota = categoryQuotas;
    thinItems(items) {
      return thinRoomItems(items, this.ports.level, this.ports.config.itemKeep);
    }
    mask(item) {
      return this.occlusion.mask(item);
    }
    maskAt = maskAt;
    coverage(item, cover) {
      return this.occlusion.coverage(item, cover);
    }
    blockers(item, strict = false) {
      return this.occlusion.blockers(this.items, item, strict);
    }
    alphaAt(item, x, y) {
      return this.hits.alphaAt(item, x, y);
    }
    hitTest(x, y) {
      return pickRoomItem(this.items, this, x, y, (item, u, v) => this.hits.alphaAt(item, u, v));
    }
    buildHud() {
      this.hud.build();
    }
    buildTray() {
      this.hud.buildTray();
    }
    makeBin(category) {
      return this.hud.makeBin(category);
    }
    binW() {
      return this.hud.binWidth();
    }
    renderBin(bin) {
      this.hud.render(bin);
    }
    fitBinName(element) {
      this.hud.fitName(element);
    }
    paintBinName(element) {
      this.hud.names.paint(element);
    }
    fitBinNames() {
      this.hud.fitNames();
    }
    buildTrayFrame(element, slots) {
      this.hud.frame(element, slots);
    }
    freeSlot() {
      return this.hud.freeSlot();
    }
    binTarget(bin) {
      return this.hud.binTarget(bin);
    }
    checkTrayDanger() {
      this.hud.danger();
    }
    applyTitle(_value) {
      const top = this.element("topbar");
      top.hidden = true;
      top.setAttribute("aria-hidden", "true");
      top.classList.add("no-title");
      this.element("title").textContent = "";
    }
    fitTitle() {
    }
    catLeft(category) {
      return categoryRemaining(this, category, this.ports.level.items);
    }
    catTarget(category) {
      return categoryTarget(this, category, this.ports.config.binTarget, this.ports.level.items);
    }
    findBin(category) {
      return findMatchingBin(this.bins, category);
    }
    catScores() {
      return categoryScores(this, (item) => this.blockers(item));
    }
    firstCat() {
      return firstCategory(this.ports.level);
    }
    nextCategory(preferred, force = false) {
      return nextCategory(this, (item) => this.blockers(item), preferred, force, this.ports.level.items);
    }
    allCleared() {
      return allItemsCleared(this.items);
    }
    anim(element, frames, options) {
      return this.scope.animate(element, frames, options);
    }
    outQuad = flightOutQuad;
    outBack = roomOutBack;
    punchFrames = roomPunchFrames;
    liftClone(item) {
      return this.flights.lift(item);
    }
    _fxCanvas() {
      return this.flights.canvas();
    }
    _trailLoop() {
      this.flights.trailLoop();
    }
    _drawTrail(context, trail, time, unit, dpr) {
      this.flights.trails.draw(context, trail, time, unit, dpr);
    }
    flyTo(sprite, x, y, width, complete, kind, hole) {
      this.flights.fly(sprite, x, y, width, complete, kind, hole);
    }
    tickAt(x, y) {
      this.celebration.tick(x, y);
    }
    fxImg(source, x, y, width) {
      return this.celebration.image(source, x, y, width);
    }
    binLand(bin) {
      this.celebration.land(bin);
    }
    binSparkle(bin) {
      this.celebration.sparkle(bin);
    }
    binBurst(x, y, width) {
      this.celebration.burst(x, y, width);
    }
    _fxDot(className, x, y, size, parent) {
      return this.celebration.dot(className, x, y, size, parent);
    }
    winShine() {
      this.celebration.winShine();
    }
    fadeTray() {
      this.celebration.fadeTray();
    }
    winSparkles() {
      this.celebration.winSparkles();
    }
    collect(item, bin) {
      this.sorting.collect(item, bin);
    }
    toTray(item) {
      this.sorting.toTray(item);
    }
    drainTray(bin) {
      this.sorting.drain(bin);
    }
    compactTray() {
      this.sorting.compact();
    }
    checkWin() {
      this.sorting.checkWin();
    }
    closeBin(bin) {
      this.completion.close(bin);
    }
    stuck() {
      this.failure.fail();
    }
    toast(message, kind) {
      this.feedback.toast.show(message, kind);
    }
    shakeItem(item) {
      this.feedback.shake(item);
    }
    tintItem(item) {
      this.sprites.tint(item);
    }
    silhouette(item, color) {
      return this.sprites.graphics.silhouette(item, color);
    }
    silhouetteEl(item, color) {
      return this.sprites.graphics.silhouetteElement(item, color);
    }
    spot(x, y, radius) {
      this.spots([{
        x,
        y,
        r: radius
      }]);
    }
    spots(points) {
      this.sprites.spots(points);
    }
    tutDim(item, bin) {
      this.sprites.tutorialDim(item, bin);
    }
    strokeGhost(item, z) {
      return this.sprites.ghost(item, z);
    }
    strokeImage(item, radius) {
      return this.sprites.graphics.outline(item, radius);
    }
    boxBlur = blurSpriteAlpha;
    edt = squaredSpriteDistance;
    fadeOut(element) {
      this.sprites.fade(element);
    }
    glowItem(item) {
      this.sprites.glow(item);
    }
    unglow() {
      this.sprites.unglow();
    }
    bubble(message, x, above, below) {
      this.instruction.show(message, x, above, below);
    }
    layout = () => {
      if (this.disposed)
        return;
      this.camera.layout();
      this.flights.reflow();
      this.feedback.toast.reflow();
    };
    reframe(previous, before) {
      this.camera.reframe(previous, before);
    }
    camBounds() {
      return this.camera.bounds();
    }
    clamp() {
      this.camera.clamp();
    }
    applyCam() {
      this.camera.present();
    }
    centerOn(x, y, immediate) {
      this.camera.centerOn(x, y, immediate);
    }
    camState() {
      return this.camera.frame();
    }
    setCamState(frame) {
      this.camera.restore(frame);
    }
    initialCamera() {
      this.camera.initial();
    }
    roomAbove() {
      this.camera.roomAbove();
    }
    playCenter() {
      return this.camera.playCenter();
    }
    camCenter() {
      const center = this.playCenter();
      return {
        x: Math.round((center.x - this.tx) / this.scale),
        y: Math.round((center.y - this.ty) / this.scale)
      };
    }
    toScreen(x, y) {
      return this.camera.toScreen(x, y);
    }
    toWorld(x, y) {
      return this.camera.toWorld(x, y);
    }
    introSweep(done) {
      this.intro.sweep(done);
    }
    skipSweep() {
      this.intro.skipSweep();
    }
    stopSweep() {
      this.intro.stopSweep();
    }
    introDrop(done) {
      this.intro.drop(done);
    }
    landDust(drop, item) {
      this.intro.dust(drop, item);
    }
    endDrop(drop) {
      this.intro.endDrop(drop);
    }
    skipDrop(silent) {
      this.intro.skipDrop(silent);
    }
    tutSteps() {
      return tutorialSteps(this.ports.level);
    }
    tutCount() {
      return this.tutorial.count();
    }
    tutorialPin(index = 0) {
      return this.tutorial.pin(index);
    }
    pickTutorialItem(category) {
      return this.tutorial.pick(category);
    }
    startTutorial = () => this.tutorial.start();
    advanceTutorial() {
      this.tutorial.advance();
    }
    showStep(delay) {
      this.tutorial.showStep(delay);
    }
    hideStep() {
      this.tutorial.hideStep();
    }
    refreshTutorial() {
      this.tutorial.refresh();
    }
    handTarget() {
      return this.tutorial.target();
    }
    dismissSpot() {
      this.tutorial.dismiss();
    }
    initHint() {
      this.tutorial.initHint();
    }
    pickHintItem() {
      return this.tutorial.pickHint();
    }
    hintVisible(item) {
      return this.tutorial.visible(item);
    }
    showHint(item, hand2) {
      this.tutorial.showHint(item, hand2);
    }
    hideHint() {
      this.tutorial.hideHint();
    }
    endTutorial(preserve) {
      this.tutorial.end(preserve);
    }
    storeNow() {
    }
    countRestartTaps() {
    }
  };

  // projects/tidy-room/src/model/RoomCheckpoint.ts
  function integer2(value, min, max) {
    if (typeof value !== "number" || !Number.isSafeInteger(value) || value < min || value > max)
      throw Error("Invalid checkpoint count.");
  }
  function finite2(value, min, max) {
    if (typeof value !== "number" || !Number.isFinite(value) || value < min || value > max)
      throw Error("Invalid checkpoint camera.");
  }
  function record(value) {
    if (!value || typeof value !== "object" || Array.isArray(value))
      throw Error("Invalid room checkpoint.");
    return value;
  }
  function parseRoomCheckpoint(value, state, limits) {
    const input = record(value), byId = new Map(state.items.map((item) => [item.id, item])), categories = new Set(state.items.map((item) => item.cat)), used = /* @__PURE__ */ new Set();
    const ids = (list) => {
      if (!Array.isArray(list))
        throw Error("Invalid saved item list.");
      return list.map((id2) => {
        if (typeof id2 !== "string" || !byId.has(id2) || used.has(id2))
          throw Error("Invalid or duplicate saved item.");
        used.add(id2);
        return id2;
      });
    };
    const picked = ids(input.picked), tray = ids(input.tray);
    if (tray.length > limits.traySlots)
      throw Error("Saved tray exceeds capacity.");
    if (!Array.isArray(input.bins) || input.bins.length > limits.activeBins)
      throw Error("Invalid saved bins.");
    const pickedCounts = {}, available = {}, reservations = {}, currentCounts = {};
    for (const item of state.items)
      if (picked.includes(item.id))
        pickedCounts[item.cat] = (pickedCounts[item.cat] ?? 0) + 1;
      else
        available[item.cat] = (available[item.cat] ?? 0) + 1;
    const bins = input.bins.map((raw) => {
      const bin = record(raw);
      if (typeof bin.cat !== "string" || !categories.has(bin.cat) || bin.done !== false)
        throw Error("Invalid saved bin category.");
      integer2(bin.target, 1, limits.binTarget);
      integer2(bin.count, 0, bin.target - 1);
      integer2(bin.landed, bin.count, bin.count);
      reservations[bin.cat] = (reservations[bin.cat] ?? 0) + bin.target - bin.count;
      currentCounts[bin.cat] = (currentCounts[bin.cat] ?? 0) + bin.count;
      return { cat: bin.cat, count: bin.count, landed: bin.landed, target: bin.target, done: false };
    });
    for (const category of categories) {
      if ((reservations[category] ?? 0) > (available[category] ?? 0) || (currentCounts[category] ?? 0) > (pickedCounts[category] ?? 0))
        throw Error("Saved category counts are not conserved.");
    }
    if (!Array.isArray(input.queue) || !input.queue.every((cat) => typeof cat === "string" && categories.has(cat)))
      throw Error("Invalid saved category queue.");
    integer2(input.binsDone, 0, state.items.length);
    integer2(input.score, 0, picked.length);
    integer2(input.wrong, 0, 1e9);
    integer2(input.tutorialIndex, 0, limits.tutorialCount);
    for (const field of ["firstInteracted", "firstDone", "tutorialDone"])
      if (typeof input[field] !== "boolean")
        throw Error("Invalid saved tutorial state.");
    const retired = picked.length - bins.reduce((sum, bin) => sum + bin.count, 0);
    const minimumCompleted = [...categories].reduce((sum, category) => sum + Math.ceil(((pickedCounts[category] ?? 0) - (currentCounts[category] ?? 0)) / limits.binTarget), 0);
    if (retired < input.binsDone || input.binsDone < minimumCompleted || retired > input.binsDone * limits.binTarget)
      throw Error("Saved completed-bin counts are not conserved.");
    const remaining = state.items.length - picked.length;
    if (input.result === "win") {
      if (remaining !== 0 || bins.length !== 0 || tray.length)
        throw Error("Saved win is incomplete.");
    } else if (input.result === "fail") {
      if (tray.length !== limits.traySlots || !remaining)
        throw Error("Saved failure has no full tray.");
    } else if (input.result !== "playing" || !remaining || !bins.length || tray.length === limits.traySlots)
      throw Error("Invalid playing checkpoint.");
    const camera = record(input.camera);
    finite2(camera.x, 0, limits.width);
    finite2(camera.y, 0, limits.height);
    finite2(camera.zoom, 1, 2.6);
    return { picked, tray, bins, queue: input.queue, binsDone: input.binsDone, score: input.score, wrong: input.wrong, firstInteracted: input.firstInteracted, firstDone: input.firstDone, tutorialDone: input.tutorialDone, tutorialIndex: input.tutorialIndex, result: input.result, camera: { x: camera.x, y: camera.y, zoom: camera.zoom } };
  }
  function restoreRoomCheckpoint(state, checkpoint) {
    const picked = new Set(checkpoint.picked), tray = new Set(checkpoint.tray);
    for (const item of state.items) {
      item.inTray = tray.has(item.id);
      item.done = item.inTray || picked.has(item.id);
    }
    state.tray = checkpoint.tray.map((id2) => state.items.find((item) => item.id === id2));
    state.bins = checkpoint.bins.map((bin) => ({ ...bin }));
    state.catQueue = checkpoint.queue.slice();
    state.binsDone = checkpoint.binsDone;
    state.busy = 0;
  }

  // projects/tidy-room/src/content/RoomCheckpointStore.ts
  var roomProgressKey = (id2) => "new01.tidy.progress.v1:" + JSON.stringify(id2);
  var RoomCheckpointStore = class {
    storage;
    key;
    scope;
    media;
    constructor(storage, id2, scope, media2 = {}) {
      this.storage = storage;
      this.key = roomProgressKey(id2);
      this.scope = scope;
      this.media = media2;
    }
    read(state, limits) {
      const text2 = this.storage.getItem(this.key);
      if (!text2)
        return null;
      const input = JSON.parse(text2);
      if (!input || input.version !== 1 || typeof input.scope !== "string" || input.scope !== this.scope && migrateRoomMediaScope(input.scope, this.media) !== this.scope)
        throw Error("Saved room content or rules changed.");
      return parseRoomCheckpoint(input.checkpoint, state, limits);
    }
    write(checkpoint) {
      this.storage.setItem(this.key, JSON.stringify({ version: 1, scope: this.scope, checkpoint }));
    }
    clear() {
      this.storage.removeItem(this.key);
    }
  };

  // projects/tidy-room/src/model/RoomResultFlow.ts
  var RoomResultFlow = class {
    ports;
    timers = /* @__PURE__ */ new Set();
    generation = 0;
    constructor(ports) {
      this.ports = ports;
    }
    show(kind = "win", options = {}) {
      this.dispose();
      this.ports.begin(kind);
      if (options.skipBadge) {
        this.ports.hideBadge();
        this.ports.showReplay(kind);
        return;
      }
      this.later(300, () => this.ports.revealBadge(kind));
      this.later(1500, () => this.ports.leaveBadge());
      this.later(1900, () => {
        this.ports.hideBadge();
        if (options.onBadgeDone) {
          this.ports.close();
          options.onBadgeDone();
        } else
          this.ports.showReplay(kind);
      });
    }
    later(delay, callback) {
      const generation = this.generation;
      let token;
      token = this.ports.schedule(() => {
        this.timers.delete(token);
        if (generation === this.generation)
          callback();
      }, delay);
      this.timers.add(token);
    }
    dispose() {
      this.generation++;
      for (const token of this.timers)
        this.ports.cancel(token);
      this.timers.clear();
    }
  };

  // projects/tidy-room/src/platform/RoomResultView.ts
  function required(id2) {
    const element = document.getElementById(id2);
    if (!element)
      throw Error("Missing room result element: " + id2);
    return element;
  }
  function createResult() {
    const runtime2 = window;
    const overlay = required("endcard-overlay"), badge = required("endcard-badge");
    const badgeImage = required("badge-img");
    overlay.style.background = "transparent";
    const surface = document.createElement("div");
    surface.style.cssText = "position:absolute;inset:0;display:none;align-items:center;justify-content:center;flex-direction:column;gap:12px;color:#473c36;font:700 24px/1.3 system-ui;text-align:center;isolation:isolate";
    const scenery = document.createElement("img");
    scenery.src = "./assets/images/editor/craft-room.png";
    scenery.alt = "";
    scenery.style.cssText = "position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-1";
    const heading = document.createElement("h2");
    heading.style.cssText = "font:inherit;margin:0;padding:0 16px";
    const replay = document.createElement("button");
    replay.type = "button";
    replay.setAttribute("aria-label", "Play again");
    replay.style.cssText = "position:relative;isolation:isolate;width:108px;height:108px;padding:14px;border:0;background:transparent;color:inherit;font:700 16px/1.2 system-ui;cursor:pointer";
    const tile = document.createElement("img");
    tile.src = "./assets/images/editor/action-tile.png";
    tile.alt = "";
    tile.style.cssText = "position:absolute;inset:0;width:100%;height:100%;object-fit:contain;z-index:-1";
    replay.append(tile, document.createTextNode("Play again"));
    replay.addEventListener("click", () => {
      const event = new Event("new01:restart", { cancelable: true });
      if (window.dispatchEvent(event))
        location.reload();
    });
    surface.append(scenery, heading, replay);
    overlay.append(surface);
    return new RoomResultFlow({
      begin(kind) {
        runtime2.Sound.fadeBg(600);
        runtime2.UI.hideTopBar();
        runtime2.UI.hideGameUI();
        runtime2.Tutorial.destroy();
        for (const id2 of ["tut-bubble", "tut-dim"])
          document.getElementById(id2)?.classList.remove("show");
        surface.style.display = "none";
        badge.classList.remove("show", "hide");
        badge.style.display = "";
        badgeImage.src = runtime2.__D[kind === "fail" ? 12 : 9];
        badgeImage.alt = kind === "fail" ? "Fail!" : "Win!";
        overlay.style.display = "flex";
        void overlay.offsetHeight;
        overlay.classList.add("active");
      },
      revealBadge(kind) {
        badge.classList.add("show");
        runtime2.Sound.play(kind);
      },
      leaveBadge() {
        badge.classList.remove("show");
        badge.classList.add("hide");
      },
      hideBadge() {
        badge.style.display = "none";
      },
      showReplay(kind) {
        heading.textContent = kind === "win" ? "Room sorted" : "Tray full";
        surface.style.display = "flex";
        replay.focus({ preventScroll: true });
      },
      close() {
        overlay.classList.remove("active");
        overlay.style.display = "none";
        surface.style.display = "none";
        badge.classList.remove("hide");
        badge.style.display = "";
      },
      schedule: (callback, delay) => window.setTimeout(callback, delay),
      cancel: (token) => window.clearTimeout(token)
    });
  }
  var result = null;
  function disposeRoomResult() {
    result?.dispose();
    result = null;
  }
  function showRoomResult(kind = "win", options = {}) {
    result ??= createResult();
    result.show(kind, options);
  }

  // projects/tidy-room/src/platform/RoomProgress.ts
  var RoomProgress = class {
    id = getRoomLevel().id;
    runtime = window;
    limits;
    store;
    timer = null;
    stopped = false;
    warned = false;
    last = "";
    constructor() {
      const level = getRoomLevel(), config = this.runtime.Config;
      this.limits = { binTarget: config.binTarget, activeBins: config.activeBins, traySlots: config.traySlots, tutorialCount: Math.max(1, level.tutSteps?.length ?? 1), width: level.world.w, height: level.world.h };
      this.store = new RoomCheckpointStore(localStorage, level.id, JSON.stringify({ level, rules: { binTarget: config.binTarget, activeBins: config.activeBins, traySlots: config.traySlots, itemKeep: config.itemKeep } }), getRoomMediaPaths());
    }
    notice(error) {
      if (this.warned)
        return;
      this.warned = true;
      console.warn("Room progress:", error);
      this.runtime.Game.toast("Progress could not be loaded or saved. Keep this tab open.", "warn");
    }
    start() {
      let checkpoint = null;
      try {
        checkpoint = this.store.read(this.runtime.Game, this.limits);
      } catch (error) {
        this.notice(error);
        try {
          this.store.clear();
        } catch (clearError) {
          this.notice(clearError);
        }
      }
      if (checkpoint)
        this.restore(checkpoint);
      this.timer = window.setInterval(() => this.save(), 500);
      window.addEventListener("pagehide", this.onPageHide);
      document.addEventListener("visibilitychange", this.onVisibility);
      window.addEventListener("new01:restart", this.onRestart);
      return checkpoint !== null;
    }
    snapshot() {
      const { Game: game, GameState: round } = this.runtime;
      if (game.busy || game._sweep || game._drop || game._inFlight || game._flights.length || game.bins.some((bin) => bin.done || bin.leaving || bin.count !== bin.landed))
        return null;
      const picked = game.items.filter((item) => item.done && !item.inTray).map((item) => item.id), remaining = game.items.length - picked.length;
      if (!round.isOver && (!remaining || !game.bins.length || game.tray.length >= this.limits.traySlots))
        return null;
      const result2 = round.isOver ? remaining === 0 ? "win" : "fail" : "playing", frame = game.camState();
      return parseRoomCheckpoint({ picked, tray: game.tray.map((item) => item.id), bins: game.bins.map((bin) => ({ cat: bin.cat, count: bin.count, landed: bin.landed, target: bin.target, done: false })), queue: game.catQueue.slice(), binsDone: game.binsDone, score: round.score, wrong: round.wrongCount, firstInteracted: round.firstInteracted, firstDone: game.firstDone, tutorialDone: !!game.tutDone, tutorialIndex: game._tutIdx ?? 0, result: result2, camera: { x: frame.cx, y: frame.cy, zoom: Math.max(1, Math.min(2.6, game.scale / game.minScale)) } }, game, this.limits);
    }
    save() {
      if (this.stopped)
        return;
      try {
        const checkpoint = this.snapshot();
        if (!checkpoint)
          return;
        const text2 = JSON.stringify(checkpoint);
        if (text2 === this.last)
          return;
        this.store.write(checkpoint);
        this.last = text2;
      } catch (error) {
        this.notice(error);
      }
    }
    restore(checkpoint) {
      const { Game: game, GameState: round, Lang } = this.runtime, level = getRoomLevel();
      restoreRoomCheckpoint(game, checkpoint);
      const bins = document.getElementById("bins");
      bins.replaceChildren();
      game.bins = [];
      for (const saved of checkpoint.bins) {
        const bin = game.makeBin(saved.cat);
        Object.assign(bin, saved);
        game.bins.push(bin);
        game.renderBin(bin);
        bins.append(bin.el);
      }
      bins.style.visibility = game.bins.length ? "" : "hidden";
      for (const item of game.items)
        item.el.classList.toggle("hidden", item.done);
      const slots = [...document.querySelectorAll("#tray .slot")];
      checkpoint.tray.forEach((id2, index) => {
        const item = game.items.find((item2) => item2.id === id2), image4 = document.createElement("img");
        image4.src = item.src;
        image4.setAttribute("data-id", id2);
        if (item.flip) {
          image4.className = "flip";
          image4.style.transform = "scaleX(-1)";
        }
        const slot = slots[index];
        slot.replaceChildren(image4);
        slot.classList.add("full");
        slot.dataset.label = Lang.cat(item.cat, level.cats[item.cat].name);
      });
      game.checkTrayDanger();
      game.fitBinNames();
      game.firstDone = checkpoint.firstDone;
      game.tutDone = checkpoint.tutorialDone;
      game._tutIdx = checkpoint.tutorialIndex;
      round.score = checkpoint.score;
      round.wrongCount = checkpoint.wrong;
      round.firstInteracted = checkpoint.firstInteracted;
      round.isOver = checkpoint.result !== "playing";
      game.setCamState({ cx: checkpoint.camera.x, cy: checkpoint.camera.y, s: Math.min(game.maxScale, game.minScale * checkpoint.camera.zoom) });
      if (checkpoint.result === "playing") {
        if (!game.firstDone)
          game.startTutorial();
      } else
        showRoomResult(checkpoint.result, { skipBadge: true });
    }
    discard() {
      this.store.clear();
      this.stop();
    }
    stop() {
      this.stopped = true;
      if (this.timer !== null)
        window.clearInterval(this.timer);
      this.timer = null;
      window.removeEventListener("pagehide", this.onPageHide);
      document.removeEventListener("visibilitychange", this.onVisibility);
      window.removeEventListener("new01:restart", this.onRestart);
    }
    dispose() {
      this.save();
      this.stop();
    }
    onPageHide = () => {
      this.save();
      this.stop();
    };
    onVisibility = () => {
      if (document.hidden)
        this.save();
    };
    onRestart = (event) => {
      if (event.defaultPrevented || document.querySelector(".room-creator[open]"))
        return;
      event.preventDefault();
      try {
        this.discard();
        location.reload();
      } catch (error) {
        this.notice(error);
      }
    };
  };
  var progress = null;
  function disposeRoomProgress() {
    progress?.dispose();
    progress = null;
  }
  function installRoomProgress() {
    if (progress)
      throw Error("Room progress already installed.");
    progress = new RoomProgress();
    return progress.start();
  }
  function discardRoomProgress(id2) {
    if (progress?.id === id2)
      progress.discard();
    else
      localStorage.removeItem(roomProgressKey(id2));
  }

  // projects/tidy-room/src/content/RoomDesign.ts
  function makeRoomDesign(template, id2, categories, count, rules) {
    if (!id2.startsWith("custom-room-"))
      throw Error("Custom rooms need an isolated id.");
    if (!Number.isInteger(count) || count < 1 || count > 12)
      throw Error("Choose 1 to 12 items per category.");
    if (!categories.length || categories.length > 4 || new Set(categories).size !== categories.length)
      throw Error("Choose 1 to 4 different categories.");
    const level = structuredClone(template);
    level.id = id2;
    level.name = "Custom room";
    level.items = [];
    level.cats = {};
    for (const category of categories) {
      const available = template.items.filter((item) => item.cat === category);
      if (!available.length)
        throw Error("Choose a category with source artwork.");
      if (available.length < count)
        throw Error(template.cats[category].name + " has only " + available.length + " source items.");
      level.cats[category] = structuredClone(template.cats[category]);
      for (const source of available.slice(0, count)) {
        const item = structuredClone(source);
        item.id = "design-item-" + (level.items.length + 1);
        delete item.on;
        level.items.push(item);
      }
    }
    level.first = categories[0];
    level.order = categories.slice();
    level.tutorial = level.items[0].id;
    level.tutSteps = [level.items[0].id];
    level.rules = { ...rules };
    level.title = { show: false };
    level.source = { authored: true, template: template.id };
    const first = level.items[0];
    level.camera = { x: first.b[0] + first.w / 2, y: first.b[1] + first.h / 2 };
    return parseRoomLevel(level);
  }
  function moveRoomItem(level, id2, x, y, depth) {
    const item = level.items.find((item2) => item2.id === id2);
    if (!item)
      throw Error("Choose an item.");
    if (!Number.isFinite(x) || !Number.isFinite(y) || x < 0 || y < 0 || x + item.w > level.world.w || y + item.h > level.world.h)
      throw Error("Keep the complete item inside the room.");
    if (!Number.isInteger(depth) || depth < 0)
      throw Error("Depth must be a nonnegative integer.");
    const dx = x - item.b[0], dy = y - item.b[1];
    item.b = [x, y, depth, item.b[3] + dx, item.b[4] + dy, item.b[5] + dx, item.b[6] + dy];
    if (item.id === level.tutorial)
      level.camera = { x: x + item.w / 2, y: y + item.h / 2 };
  }

  // projects/tidy-room/src/editor/RoomCreator.ts
  var RoomCreator = class {
    lifecycle = new AbortController();
    style = document.createElement("style");
    trigger = document.createElement("button");
    repository = new RoomRepository(localStorage, getRoomMediaPaths());
    template = getRoomDocument().levels[0];
    dialog = document.createElement("dialog");
    message = document.createElement("p");
    saved = document.createElement("select");
    selected = document.createElement("select");
    preview = document.createElement("img");
    fields = /* @__PURE__ */ new Map();
    categories = [];
    draft = null;
    opened = false;
    setupDirty = false;
    constructor() {
      const style = this.style;
      style.textContent = `.room-creator{position:fixed;inset:0;width:100vw;height:100dvh;max-width:none;max-height:none;padding:0;margin:0;border:0;background:transparent;overflow:auto;color:#473c36;font-family:system-ui,sans-serif}.room-creator[open]{display:block}.room-creator::backdrop{background:transparent}.room-editor-scenery{position:fixed;inset:0;width:100%;height:100%;object-fit:cover;z-index:-1;pointer-events:none}.room-editor-content{max-width:680px;max-height:calc(100dvh - 220px);overflow:auto;padding:12px;margin:120px auto 100px;box-sizing:border-box;text-align:center}.room-editor-content h1{font:800 23px/1.2 system-ui;margin:0 0 8px;color:inherit}.room-editor-content p{font:14px/1.4 system-ui}.room-editor-grid,.room-editor-actions{display:flex;justify-content:center;gap:8px;flex-wrap:wrap}.room-editor-tile,.room-editor-button{isolation:isolate;position:relative;width:108px;height:108px;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:5px;box-sizing:border-box;padding:12px;border:0;background:transparent;color:inherit;font:700 13px/1.2 system-ui}.room-editor-tile>img,.room-editor-button>img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;z-index:-1;pointer-events:none}.room-editor-tile label{font-size:12px;max-width:84px}.room-editor-tile input{font:700 16px system-ui;width:78px;border:0;background:transparent;color:inherit;padding:2px;text-align:center;box-sizing:border-box}.room-editor-button{cursor:pointer}.room-editor-button span{max-width:78px}.room-editor-select{display:block;width:min(280px,95%);font:14px system-ui;color:inherit;border:0;background:transparent;margin:8px auto;padding:6px}.room-editor-category{display:block;font:13px system-ui;margin:8px auto}.room-editor-category[hidden]{display:none}.room-editor-preview{display:block;width:80px;height:80px;object-fit:contain;margin:8px auto}.room-editor-trigger{position:fixed;right:12px;bottom:12px;z-index:10001;width:56px;height:56px;padding:0;border:0;background:transparent;cursor:pointer}.room-editor-trigger img{width:100%;height:100%;object-fit:contain}`;
      document.head.append(style);
      this.dialog.className = "room-creator";
      this.dialog.setAttribute("aria-label", "Room level creator");
      const scenery = this.image("craft-room.png");
      scenery.className = "room-editor-scenery";
      const content = document.createElement("div");
      content.className = "room-editor-content";
      const heading = document.createElement("h1");
      heading.textContent = "Create a sorting room";
      const description = document.createElement("p");
      description.textContent = "Choose source objects, build a draft, and move items without changing their artwork. Save & play opens your room.";
      const controls = document.createElement("div");
      controls.className = "room-editor-grid";
      for (const [key, label, value, min, max] of [["categories", "Categories", 2, 1, 4], ["copies", "Items each", 2, 1, 12], ["active", "Active bins", 2, 1, 3], ["target", "Bin target", 6, 1, 12], ["slots", "Tray slots", 7, 3, 7]]) {
        const input = this.number(key, label, value, min, max);
        controls.append(this.tile(label, input));
        if (key === "categories")
          input.addEventListener("change", () => this.showCategories());
      }
      const categoryArea = document.createElement("div");
      for (let index = 0; index < 4; index++) {
        const label = document.createElement("label");
        label.className = "room-editor-category";
        label.textContent = "Category " + (index + 1);
        const select = document.createElement("select");
        select.className = "room-editor-select";
        select.setAttribute("aria-label", "Room category " + (index + 1));
        for (const [key, category] of Object.entries(this.template.cats))
          select.add(new Option(category.name, key));
        select.value = index === 0 ? this.template.first : Object.keys(this.template.cats).filter((cat) => cat !== this.template.first)[index - 1] ?? this.template.first;
        select.addEventListener("change", () => this.dirty());
        this.categories.push(select);
        label.append(select);
        categoryArea.append(label);
      }
      this.selected.className = "room-editor-select";
      this.selected.setAttribute("aria-label", "Edit room item");
      this.selected.addEventListener("change", () => this.showItem());
      this.preview.className = "room-editor-preview";
      this.preview.alt = "Selected source object";
      const positions = document.createElement("div");
      positions.className = "room-editor-grid";
      for (const [key, label] of [["x", "Item X"], ["y", "Item Y"], ["z", "Item depth"]]) {
        const input = this.number(key, label, 0, 0, 1e4);
        input.addEventListener("change", () => {
          try {
            this.move();
          } catch (error) {
            this.notice(error);
          }
        });
        positions.append(this.tile(label, input));
      }
      this.saved.className = "room-editor-select";
      this.saved.setAttribute("aria-label", "Saved rooms");
      const actions = document.createElement("div");
      actions.className = "room-editor-actions";
      actions.append(this.button("Save & play", () => this.save()), this.button("Open saved", () => this.load()), this.button("Delete saved", () => this.remove()), this.button("Original room", () => this.original()), this.button("Back", () => this.close()));
      this.message.setAttribute("role", "status");
      content.append(heading, description, controls, categoryArea, this.button("Build draft", () => this.build()), this.selected, this.preview, positions, this.message, this.saved, actions);
      this.dialog.append(scenery, content);
      document.body.append(this.dialog);
      this.dialog.addEventListener("cancel", (event) => {
        event.preventDefault();
        this.close();
      });
      const trigger = this.trigger;
      trigger.className = "room-editor-trigger";
      trigger.setAttribute("aria-label", "Create a room");
      trigger.append(this.image("create-level.png"));
      trigger.addEventListener("click", () => this.open());
      document.body.append(trigger);
      document.addEventListener("keydown", (event) => {
        if (event.code === "KeyE" && !event.ctrlKey && !event.metaKey && !/INPUT|TEXTAREA|SELECT/.test(event.target?.tagName ?? "")) {
          event.preventDefault();
          if (this.opened)
            this.close();
          else
            this.open();
        }
      }, { signal: this.lifecycle.signal });
      window.addEventListener("new01:restart", (event) => {
        if (this.opened)
          event.preventDefault();
      }, { signal: this.lifecycle.signal });
      window.addEventListener("blur", () => setRoomPause("focus", true), { signal: this.lifecycle.signal });
      window.addEventListener("focus", () => setRoomPause("focus", false), { signal: this.lifecycle.signal });
      this.showCategories();
    }
    image(name) {
      const image4 = document.createElement("img");
      image4.src = "./assets/images/editor/" + name;
      image4.alt = "";
      return image4;
    }
    number(key, label, value, min, max) {
      const input = document.createElement("input");
      input.type = "number";
      input.min = String(min);
      input.max = String(max);
      input.value = String(value);
      if (["categories", "copies", "active", "target", "slots"].includes(key))
        input.addEventListener("change", () => this.dirty());
      input.setAttribute("aria-label", label);
      this.fields.set(key, input);
      return input;
    }
    tile(label, input) {
      const tile = document.createElement("div"), caption = document.createElement("label");
      tile.className = "room-editor-tile";
      caption.textContent = label;
      tile.append(this.image("action-tile.png"), caption, input);
      return tile;
    }
    button(label, action) {
      const button = document.createElement("button"), text2 = document.createElement("span");
      button.type = "button";
      button.className = "room-editor-button";
      text2.textContent = label;
      button.append(this.image("action-tile.png"), text2);
      button.addEventListener("click", () => {
        try {
          action();
        } catch (error) {
          this.notice(error);
        }
      });
      return button;
    }
    value(key) {
      return Number(this.fields.get(key).value);
    }
    notice(error) {
      this.message.textContent = error instanceof Error ? error.message : String(error);
    }
    showCategories() {
      this.categories.forEach((select, index) => {
        select.parentElement.hidden = index >= this.value("categories");
      });
    }
    dirty() {
      if (this.draft) {
        this.setupDirty = true;
        this.message.textContent = "Choose Build draft to apply category or rule changes.";
      }
    }
    build() {
      const count = this.value("categories");
      if (!Number.isInteger(count) || count < 1 || count > 4)
        throw Error("Choose 1 to 4 categories.");
      const rules = { binTarget: this.value("target"), traySlots: this.value("slots"), activeBins: this.value("active"), itemKeep: 100, intro: false, introDrop: false };
      this.draft = makeRoomDesign(this.template, "custom-room-" + Date.now().toString(36), this.categories.slice(0, count).map((select) => select.value), this.value("copies"), rules);
      this.setupDirty = false;
      this.refreshItems();
      this.message.textContent = "Draft built. Positions use original room pixels; artwork sizes stay unchanged.";
    }
    refreshItems() {
      this.selected.replaceChildren(...(this.draft?.items ?? []).map((item, index) => new Option("Item " + (index + 1) + " \xB7 " + this.draft.cats[item.cat].name, item.id)));
      this.showItem();
    }
    showItem() {
      const item = this.draft?.items.find((item2) => item2.id === this.selected.value);
      if (!item)
        return;
      this.fields.get("x").value = String(item.b[0]);
      this.fields.get("y").value = String(item.b[1]);
      this.fields.get("z").value = String(item.b[2]);
      this.preview.src = item.src;
    }
    move() {
      if (this.draft)
        moveRoomItem(this.draft, this.selected.value, this.value("x"), this.value("y"), this.value("z"));
    }
    refreshSaved() {
      this.saved.replaceChildren(new Option("Choose a saved room", ""), ...this.repository.read().levels.map((level, index) => new Option("Room " + (index + 1) + " \xB7 " + level.items.length + " items", level.id)));
    }
    open() {
      if (this.opened)
        return;
      this.opened = true;
      setRoomPause("editor", true);
      this.dialog.showModal();
      try {
        if (!this.draft)
          this.build();
        this.refreshSaved();
      } catch (error) {
        this.notice(error);
      }
    }
    close() {
      if (!this.opened)
        return;
      this.opened = false;
      this.dialog.close();
      setRoomPause("editor", false);
    }
    save() {
      if (!this.draft)
        throw Error("Build a draft first.");
      if (this.setupDirty)
        throw Error("Choose Build draft to apply category or rule changes.");
      this.move();
      this.repository.saveAndSelect(parseRoomLevel(this.draft));
      discardRoomProgress(this.draft.id);
      window.location.reload();
    }
    load() {
      const level = this.repository.read().levels.find((level2) => level2.id === this.saved.value);
      if (!level)
        throw Error("Choose a saved room.");
      this.draft = structuredClone(level);
      const categories = Object.keys(level.cats);
      this.fields.get("categories").value = String(categories.length);
      this.fields.get("copies").value = String(level.items.filter((item) => item.cat === categories[0]).length);
      this.fields.get("active").value = String(level.rules?.activeBins ?? 3);
      this.fields.get("target").value = String(level.rules?.binTarget ?? 6);
      this.fields.get("slots").value = String(level.rules?.traySlots ?? 7);
      this.categories.forEach((select, index) => {
        if (categories[index])
          select.value = categories[index];
      });
      this.showCategories();
      this.setupDirty = false;
      this.refreshItems();
      this.message.textContent = "Saved room reopened for item editing.";
    }
    remove() {
      if (!this.saved.value)
        throw Error("Choose a saved room.");
      discardRoomProgress(this.saved.value);
      this.repository.remove(this.saved.value);
      this.refreshSaved();
      this.message.textContent = "Saved room deleted.";
    }
    original() {
      this.repository.select(null);
      window.location.reload();
    }
    dispose() {
      this.close();
      this.lifecycle.abort();
      this.dialog.remove();
      this.trigger.remove();
      this.style.remove();
      setRoomPause("focus", false);
    }
  };
  var creator = null;
  function installRoomCreator() {
    creator ??= new RoomCreator();
  }
  function disposeRoomCreator() {
    creator?.dispose();
    creator = null;
  }

  // projects/tidy-room/src/platform/RoomRuntime.ts
  var runtime = () => window;
  function createRoomGame() {
    const api = runtime();
    return new RoomGame({ document, navigator, level: api.LevelData, config: api.Config, aliases: api.__D, audio: api.Sound, locale: api.Lang, responsive: api.Responsive, ui: api.UI, round: api.TidyRound, hand: api.Tutorial, clock: getRoomTutorialClock(), showResult: showRoomResult, restoreProgress: installRoomProgress, installCreator: installRoomCreator, stopSession: () => {
      disposeRoomProgress();
      disposeRoomCreator();
      disposeRoomResult();
    } });
  }
  function createRoomUi() {
    const api = runtime();
    return new RoomUiView({ document, assets: () => api.Config.assets, scope: new RoomEffectScope({ clock: getRoomTutorialClock(), frame: (callback) => requestAnimationFrame(callback), cancelFrame: (token) => cancelAnimationFrame(token) }), frame: (callback) => requestAnimationFrame(callback), cancelFrame: (token) => cancelAnimationFrame(token), schedule: (callback, delay) => window.setTimeout(callback, delay), cancel: (token) => window.clearTimeout(token), onResize: (callback) => api.Responsive.onResize(callback), dpr: () => devicePixelRatio || 1, random: () => Math.random() });
  }
  function createRoomAudio() {
    const api = runtime();
    if (!api.Howl || !api.Howler)
      throw Error("Room audio engine is not available.");
    return new RoomAudio({ config: () => api.Config, create: (options) => new api.Howl(options), engine: api.Howler, interacted: () => !!api.Mraid?.userHasInteracted, visible: () => !document.hidden, warn: (message, error) => console.warn(message, error) });
  }
  function createRoomLocalHost() {
    return new RoomLocalHost({ events: document, documentEvents: document, visible: () => !document.hidden, audio: () => runtime().Sound, ready: () => runtime().Boot.initAd(), schedule: (callback, delay) => window.setTimeout(callback, delay), cancel: (token) => window.clearTimeout(token) });
  }
  function createRoomBootstrap() {
    const api = runtime();
    return new RoomBootstrap({ documentEvents: document, windowEvents: window, readyState: () => document.readyState, visible: () => !document.hidden, host: api.Mraid, responsive: api.Responsive, audio: api.Sound, preload: (done) => api.UI.preload(done), showGame: () => api.UI.showGame(), hidePreloader: () => api.UI.hidePreloader(), initializeRound: () => api.GameState.init(), startGame: () => api.Game.start(), pause: setRoomPause, debug: () => api.Solver?.initPanel(), frame: (callback) => requestAnimationFrame(callback), cancelFrame: (token) => cancelAnimationFrame(token), reload: () => location.reload(), announce: (stage) => api.__alt?.(stage), disposeUi: () => api.UI.dispose(), disposeGame: () => api.Game.dispose(), disposeBrowserHost: () => api.disposeRoomBrowserHost?.() });
  }

  // projects/tidy-room/src/content/RoomConfig.ts
  function neutralRoomUi(_value) {
    return { logo: { portrait: { show: false, side: "left", y: 2 }, landscape: { show: false, side: "left", y: 2 } }, cta: { portrait: { show: false, scale: 1, side: "right", y: 2 }, landscape: { show: false, scale: 1, side: "right", y: 2 } }, showLogo: false };
  }
  function createRoomConfig(aliases) {
    const required2 = [5, 6, 11, 4, 6, 9, 12, 0, 1, 13, 14, 2, 3, 7, 8], assets2 = required2.map((index) => {
      const file = aliases[index];
      if (typeof file !== "string" || !/^\.\/assets\/(images|audio|fonts)\/[a-zA-Z0-9_./-]+$/.test(file) || file.includes(".."))
        throw Error("Missing or unsafe room UI asset " + index);
      return file;
    });
    return { assets: assets2, binTarget: 6, traySlots: 7, activeBins: 3, itemKeep: 100, intro: true, introDrop: false, failRestart: false, devPanel: false, bgMusic: "./assets/audio/room-music.m4a", sfxSprite: "./assets/audio/sorting-effects.m4a", spriteMap: { pickup: [100, 50], down: [650, 198], success: [1348, 493], match: [2341, 680], wrong: [3521, 250], win: [4271, 3948], fail: [8719, 1715] }, lang: "auto", bgVolume: 0.1, sfxVolume: 1, tutorialIdleMs: 3e3, hintIdleMs: 5e3, IOS_URL: "", ANDROID_URL: "", noStore: true, tapToStore: 0, wrongToStore: 0, binsToStore: 0, tapToEndcard: 0, binsToEndcard: 0, restartTapsToStore: 0, endcardAutoStoreMs: 0, ui: neutralRoomUi(), normalizeUi: neutralRoomUi, layers: { BG: 1, GAME_BACK: 5, GAME_MID: 10, GAME_FRONT: 15, UI: 50, DRAG: 100, TOP_BAR: 150, VIGNETTE: 180, OVERLAY: 200, TUTORIAL: 300, ENDCARD: 500, PRELOADER: 9999 } };
  }
  return __toCommonJS(index_exports);
})();
