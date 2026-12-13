"use strict";
(() => {
  // projects/sandy-bus/src/model/SandRandom.ts
  var SandRandom = class {
    state = new Uint32Array(624);
    index = 624;
    constructor(seed = 0) {
      this.state[0] = seed >>> 0;
      for (let i2 = 1; i2 < 624; i2++)
        this.state[i2] = Math.imul(1812433253, this.state[i2 - 1] ^ this.state[i2 - 1] >>> 30) + i2 >>> 0;
    }
    nextUInt() {
      if (this.index === 624) {
        for (let i2 = 0; i2 < 624; i2++) {
          const word2 = this.state[i2] & 2147483648 | this.state[(i2 + 1) % 624] & 2147483647;
          this.state[i2] = this.state[(i2 + 397) % 624] ^ word2 >>> 1 ^ (word2 & 1 ? 2567483615 : 0);
        }
        this.index = 0;
      }
      let word = this.state[this.index++];
      word ^= word >>> 11;
      word ^= word << 7 & 2636928640;
      word ^= word << 15 & 4022730752;
      word ^= word >>> 18;
      return word >>> 0;
    }
    next() {
      return Math.fround(this.nextUInt() / 4294967296);
    }
    range(min, max) {
      const f3 = Math.fround;
      return f3(f3(min) + f3(this.next() * f3(f3(max) - f3(min))));
    }
    snapshot() {
      return { state: Array.from(this.state), index: this.index };
    }
    restore(checkpoint) {
      if (checkpoint.state.length !== 624 || !Number.isInteger(checkpoint.index) || checkpoint.index < 0 || checkpoint.index > 624 || checkpoint.state.some((n2) => !Number.isInteger(n2) || n2 < 0 || n2 > 4294967295))
        throw Error("Invalid random checkpoint");
      this.state.set(checkpoint.state);
      this.index = checkpoint.index;
      return this;
    }
  };

  // projects/sandy-bus/src/model/SandField.ts
  function validatePainting(painting) {
    if (!Number.isInteger(painting.width) || !Number.isInteger(painting.height) || painting.width < 1 || painting.height < 1 || painting.width * painting.height > 1e6 || painting.data.length !== painting.width * painting.height)
      throw Error("Sand dimensions/data do not match");
    if (painting.is3D !== void 0 && typeof painting.is3D !== "boolean")
      throw Error("Invalid 3D painting flag");
    if (painting.is3D) {
      if (painting.schema !== "buspixel-sand-painting-3d" || painting.schemaVersion !== 1 || !painting.displayPalette?.length || painting.displayPalette.some((c2) => !/^#[0-9a-f]{6}$/i.test(c2)) || painting.displayIndices?.length !== painting.data.length || painting.displayIndices.some((i2) => !Number.isInteger(i2) || i2 < 0 || i2 >= painting.displayPalette.length))
        throw Error("Invalid display-color painting");
    } else if (painting.displayPalette !== void 0 || painting.displayIndices !== void 0)
      throw Error("Display colors require a 3D painting");
  }
  var SandField = class {
    width;
    height;
    allocationSampleSize;
    colors;
    canonical = {};
    cells;
    rawCells;
    states;
    display;
    brightness;
    aux;
    initialCount;
    counts = {};
    count = 0;
    frameCounter = 0;
    steps = 0;
    revision = 1;
    stable = false;
    constructor(painting, seed = 1) {
      validatePainting(painting);
      this.width = painting.width;
      this.height = painting.height;
      this.allocationSampleSize = painting.allocationSampleSize ?? 1;
      this.colors = { ...painting.colors };
      const colorIds = /* @__PURE__ */ new Map();
      for (const id of Object.keys(this.colors).map(Number).sort((a2, b2) => a2 - b2)) {
        const key = this.colors[id].toUpperCase();
        this.canonical[id] = colorIds.get(key) ?? id;
        if (!colorIds.has(key))
          colorIds.set(key, id);
      }
      this.cells = Int16Array.from(painting.data);
      this.rawCells = this.cells.slice();
      this.states = Uint8Array.from(this.cells, (c2) => c2 > 0 ? 1 : 0);
      this.display = painting.is3D ? Int32Array.from(painting.displayIndices) : new Int32Array(this.cells.length);
      this.brightness = new Float32Array(this.cells.length).fill(1);
      this.aux = new Uint8Array(this.cells.length);
      const random = new SandRandom(seed);
      for (let y2 = this.height - 1; y2 >= 0; y2--)
        for (let x2 = 0; x2 < this.width; x2++) {
          const index = y2 * this.width + x2, color = this.cells[index];
          if (!painting.is3D)
            this.display[index] = (this.height - 1 - y2) * this.width + x2;
          if (color > 0) {
            if (!this.colors[color])
              throw Error("Undeclared sand color: " + color);
            this.count++;
            this.counts[color] = (this.counts[color] ?? 0) + 1;
            if (random.next() < Math.fround(0.08))
              this.brightness[index] = Math.fround(1 + random.range(-0.2, 0));
          }
        }
      this.initialCount = this.count;
    }
    canonicalColor(id) {
      return this.canonical[id] ?? id;
    }
    erase(index) {
      if (this.states[index] !== 1)
        return false;
      this.states[index] = 2;
      this.cells[index] = 0;
      this.count--;
      this.counts[this.rawCells[index]]--;
      this.revision++;
      this.stable = false;
      return true;
    }
    collect(requests, settings = {}) {
      const depth = settings.suctionRowCount ?? 6, limit = settings.maxCollectPerSlotPerFrame ?? 40, parts = settings.columnPartFactor ?? 48;
      return requests.map((request) => {
        const color = this.canonicalColor(request.color), maximum = Math.min(request.remaining, limit), cells = [];
        for (let x2 = 0; x2 < this.width && cells.length < maximum; x2++) {
          const part = Math.floor(x2 * parts / this.width);
          if (part < request.columnPart - 1 || part > request.columnPart + 1)
            continue;
          for (let y2 = this.height - 1; y2 >= Math.max(0, this.height - depth) && cells.length < maximum; y2--) {
            const index = y2 * this.width + x2;
            if (this.states[index] === 1 && this.canonicalColor(this.rawCells[index]) === color) {
              cells.push({ index, x: x2, y: y2, color: this.rawCells[index], display: this.display[index], brightness: this.brightness[index] });
              this.erase(index);
            }
          }
        }
        return { carId: request.id, id: request.id, count: cells.length, cells };
      });
    }
    reachableColors(depth = 6) {
      const colors = /* @__PURE__ */ new Set();
      for (let y2 = Math.max(0, this.height - depth); y2 < this.height; y2++)
        for (let x2 = 0; x2 < this.width; x2++) {
          const i2 = y2 * this.width + x2;
          if (this.states[i2] === 1)
            colors.add(this.canonicalColor(this.rawCells[i2]));
        }
      return [...colors];
    }
    stepPhysics() {
      const width = this.width, height = this.height;
      let moved = false;
      const clear = (i2) => {
        this.rawCells[i2] = 0;
        this.states[i2] = 0;
        this.display[i2] = -1;
        this.brightness[i2] = 1;
      };
      const fall = (x2, y2, side) => {
        const from = y2 * width + x2;
        if (this.states[from] !== 1)
          return;
        for (const offset of [side, -side, 0]) {
          if (x2 + offset < 0 || x2 + offset >= width)
            continue;
          const to3 = (y2 + 1) * width + x2 + offset;
          if (this.states[to3] === 1)
            continue;
          const old = { color: this.rawCells[to3], state: this.states[to3], display: this.display[to3], brightness: this.brightness[to3], aux: this.aux[to3] };
          this.rawCells[to3] = this.rawCells[from];
          this.states[to3] = this.states[from];
          this.display[to3] = this.display[from];
          this.brightness[to3] = this.brightness[from];
          this.aux[to3] = this.aux[from];
          if (old.state === 2) {
            this.rawCells[from] = old.color;
            this.states[from] = old.state;
            this.display[from] = old.display;
            this.brightness[from] = old.brightness;
            this.aux[from] = old.aux;
          } else
            clear(from);
          moved = true;
          return;
        }
      };
      for (let y2 = height - 2; y2 >= 0; y2--) {
        for (let x2 = 0; x2 < Math.floor(width / 2); x2++)
          fall(x2, y2, -1);
        for (let x2 = width - 1; x2 >= Math.floor(width / 2); x2--)
          fall(x2, y2, 1);
      }
      for (let y2 = 0; y2 < height; y2++)
        for (let x2 = 0; x2 < width; x2++) {
          const i2 = y2 * width + x2;
          if (this.states[i2] !== 2)
            continue;
          let supported = false;
          if (y2 > 0) {
            for (let offset = -1; offset <= 1; offset++)
              if (x2 + offset >= 0 && x2 + offset < width && this.states[(y2 - 1) * width + x2 + offset] !== 0)
                supported = true;
          }
          if (!supported) {
            clear(i2);
            moved = true;
          }
        }
      if (moved) {
        for (let i2 = 0; i2 < this.cells.length; i2++)
          this.cells[i2] = this.states[i2] === 1 ? this.rawCells[i2] : 0;
        this.revision++;
      }
      this.stable = !moved;
      return moved;
    }
    step() {
      if (++this.frameCounter < 3)
        return false;
      this.frameCounter = 0;
      this.steps++;
      return this.stepPhysics();
    }
    snapshot() {
      return { rawCells: Array.from(this.rawCells), states: Array.from(this.states), display: Array.from(this.display), brightness: Array.from(this.brightness), aux: Array.from(this.aux), count: this.count, counts: { ...this.counts }, frameCounter: this.frameCounter, steps: this.steps, revision: this.revision, stable: this.stable };
    }
    restore(checkpoint) {
      const size = this.width * this.height;
      for (const array of [checkpoint.rawCells, checkpoint.states, checkpoint.display, checkpoint.brightness, checkpoint.aux])
        if (!Array.isArray(array) || array.length !== size || array.some((n2) => !Number.isFinite(n2)))
          throw Error("Invalid field checkpoint dimensions");
      const counts = {};
      let count = 0;
      for (let i2 = 0; i2 < size; i2++) {
        const state = checkpoint.states[i2], color = checkpoint.rawCells[i2];
        if (![0, 1, 2].includes(state) || !Number.isInteger(color) || color < 0 || color > 0 && !this.colors[color] || state === 1 && color === 0 || checkpoint.brightness[i2] < 0 || checkpoint.brightness[i2] > 2 || !Number.isInteger(checkpoint.display[i2]) || !Number.isInteger(checkpoint.aux[i2]) || checkpoint.aux[i2] < 0 || checkpoint.aux[i2] > 255)
          throw Error("Invalid saved sand grain");
        if (state === 1) {
          count++;
          counts[color] = (counts[color] ?? 0) + 1;
        }
      }
      if (count !== checkpoint.count || count > this.initialCount || !Number.isInteger(checkpoint.frameCounter) || checkpoint.frameCounter < 0 || checkpoint.frameCounter > 2 || !Number.isInteger(checkpoint.steps) || checkpoint.steps < 0)
        throw Error("Invalid saved sand accounting");
      this.rawCells.set(checkpoint.rawCells);
      this.states.set(checkpoint.states);
      this.display.set(checkpoint.display);
      this.brightness.set(checkpoint.brightness);
      this.aux.set(checkpoint.aux);
      for (let i2 = 0; i2 < size; i2++)
        this.cells[i2] = this.states[i2] === 1 ? this.rawCells[i2] : 0;
      this.count = count;
      this.counts = Object.fromEntries(Object.keys(this.colors).map((id) => [id, counts[+id] ?? 0]));
      this.frameCounter = checkpoint.frameCounter;
      this.steps = checkpoint.steps;
      this.revision++;
      this.stable = false;
    }
  };

  // projects/sandy-bus/src/model/SimulationCheckpoint.ts
  function contentSignature(value) {
    const text = JSON.stringify(value);
    let hash = 2166136261;
    for (let i2 = 0; i2 < text.length; i2++)
      hash = Math.imul(hash ^ text.charCodeAt(i2), 16777619);
    return (hash >>> 0).toString(16) + ":" + text.length;
  }

  // projects/sandy-bus/src/model/SandSimulation.ts
  var f = Math.fround;
  var FIXED_STEP = 1 / 60;
  var DEFAULT_TRACK = Object.freeze({ MinX: -135, MaxX: 1215, MatchMinX: 0, MatchMaxX: 1080, TrackY: 1184, Speed: 200, SandLeft: 28, SandBottom: 1292, CellSize: 4, InitialCapacity: 6, CollectionInterval: f(0.02), CollectionLimit: 40, CollectionDepth: 6, CollectionParts: 48, FailDelay: f(0.5) });
  var onTrack = (car) => car.state === "track" || car.state === "filling";
  var SandSimulation = class _SandSimulation {
    editorDraft;
    level;
    seed;
    field;
    settings;
    slotCapacity;
    cars;
    carMap;
    config;
    particleRandom;
    initialByColor;
    initialCount;
    particles = [];
    portal = [];
    events = [];
    frame = 0;
    time = 0;
    status = "playing";
    collectionClock = 0;
    jamClock = 0;
    jamActive = false;
    totalCollected = 0;
    lastCollectFrame = 0;
    nextFlight = 0;
    collectionLeft;
    collectionWidth;
    constructor(level, seedOrOptions = level.seed ?? 1, options = {}) {
      this.level = level;
      this.seed = (typeof seedOrOptions === "number" ? seedOrOptions : level.seed ?? 1) >>> 0;
      const draft = level.allocation?.mode === "fixed-colors" && level.allocation.status === "draft";
      this.editorDraft = draft && (typeof seedOrOptions === "number" ? options : seedOrOptions).editorDraft === true;
      if (draft && !this.editorDraft)
        throw Error("Allocate draft vehicle capacities before play");
      const tuning = { trackSpeedMultiplier: 1, collectDepthRows: 10, maxCollectPerTick: 100, ...level.tuning };
      for (const [key, min, max, integer] of [["trackSpeedMultiplier", 1, 3, false], ["collectDepthRows", 6, 20, true], ["maxCollectPerTick", 40, 300, true]]) {
        const value = tuning[key];
        if (!Number.isFinite(value) || value < min || value > max || integer && !Number.isInteger(value))
          throw Error("Invalid tuning: " + key);
      }
      this.settings = { ...DEFAULT_TRACK, CellSize: f(1024 / level.sand.width), ...level.runtime?.trackSettings, InitialCapacity: level.slotCapacity ?? 6 };
      this.settings.Speed = f(this.settings.Speed * tuning.trackSpeedMultiplier);
      if (level.tuning) {
        this.settings.CollectionDepth = tuning.collectDepthRows;
        this.settings.CollectionLimit = tuning.maxCollectPerTick;
      }
      for (const key of Object.keys(this.settings))
        this.settings[key] = f(this.settings[key]);
      this.slotCapacity = this.settings.InitialCapacity;
      if (!Number.isInteger(this.slotCapacity) || this.slotCapacity < 1 || this.slotCapacity > 24 || this.settings.MaxX <= this.settings.MinX || this.settings.MatchMaxX <= this.settings.MatchMinX || this.settings.CellSize <= 0)
        throw Error("Invalid track/slot geometry");
      this.field = new SandField(level.sand, this.seed);
      this.collectionLeft = this.settings.SandLeft;
      this.collectionWidth = f(this.field.width * this.settings.CellSize);
      if (level.runtime?.collectionLeft !== void 0 && level.runtime.collectionRight !== void 0)
        this.setCollectionRange(level.runtime.collectionLeft, level.runtime.collectionRight);
      this.config = { suctionRowCount: this.settings.CollectionDepth, columnPartFactor: this.settings.CollectionParts, maxCollectPerSlotPerFrame: this.settings.CollectionLimit };
      this.cars = level.cars.map((car) => ({ ...car, blockers: [...car.blockers ?? []], state: "parked", trackX: this.settings.MinX, filled: 0, inFlight: 0, remaining: car.capacity, occupiesSlot: false, parkingRemoved: false, span: car.weight === 10 ? 280 : 200, laps: 0 })).sort((a2, b2) => a2.id - b2.id);
      this.carMap = new Map(this.cars.map((car) => [car.id, car]));
      this.particleRandom = new SandRandom(this.seed);
      this.initialByColor = { ...this.field.counts };
      this.initialCount = this.field.count;
      this.validateAllocation();
    }
    get occupied() {
      return this.cars.reduce((n2, car) => n2 + Number(car.occupiesSlot), 0);
    }
    get inFlight() {
      return this.particles.length;
    }
    get parkingEmpty() {
      return this.cars.every((car) => car.parkingRemoved);
    }
    setCollectionRange(left, right) {
      if (!Number.isFinite(left) || !Number.isFinite(right) || right <= left)
        throw Error("Invalid collection range");
      this.collectionLeft = f(left);
      this.collectionWidth = f(f(right) - this.collectionLeft);
    }
    remaining(car) {
      return car.remaining = Math.max(0, car.capacity - car.filled - car.inFlight);
    }
    event(type, id, count) {
      this.events.push({ type, id, frame: this.frame, time: this.time, ...count === void 0 ? {} : { count } });
    }
    drainEvents() {
      return this.events.splice(0);
    }
    blockers(id) {
      return (this.carMap.get(id)?.blockers ?? []).filter((id2) => this.carMap.get(id2)?.state === "parked");
    }
    canLaunch(id) {
      return !this.editorDraft && this.status === "playing" && this.carMap.get(id)?.state === "parked" && !this.blockers(id).length && this.occupied < this.slotCapacity;
    }
    launch(id) {
      const car = this.carMap.get(id);
      if (!car || !this.canLaunch(id))
        return false;
      car.state = "entering";
      car.occupiesSlot = true;
      car.parkingRemoved = true;
      this.event("dispatch", id);
      return true;
    }
    completeEntry(id) {
      if (this.editorDraft)
        return;
      const car = this.carMap.get(id);
      if (!car || car.state !== "entering")
        return;
      const clearance = f(f(car.span + 200) * f(0.45));
      for (const other of this.cars)
        if (onTrack(other)) {
          const distance2 = f(other.trackX - this.settings.MinX);
          if (distance2 < clearance || this.occupied < this.slotCapacity && distance2 < f(f(200 + other.span) * f(0.45))) {
            car.state = "portal";
            this.portal.unshift(id);
            this.event("entryQueued", id);
            return;
          }
        }
      car.state = "track";
      this.event("entered", id);
    }
    cancelEntry(id) {
      const car = this.carMap.get(id);
      if (this.editorDraft || !car || car.state !== "entering")
        return false;
      this.releaseSlot(car);
      car.state = "parked";
      car.parkingRemoved = false;
      this.event("entryCancelled", id);
      return true;
    }
    releaseSlot(car) {
      if (car.occupiesSlot) {
        car.occupiesSlot = false;
        this.event("slotReleased", car.id);
      }
    }
    arrivals(delta) {
      let removed = this.particles.length;
      for (let i2 = this.particles.length - 1; i2 >= 0; i2--) {
        const grain = this.particles[i2];
        let pending = grain.delay > 0;
        if (pending)
          grain.delay = f(grain.delay - delta);
        else {
          grain.elapsed = f(grain.elapsed + delta);
          pending = grain.elapsed < grain.duration;
        }
        if (pending) {
          removed--;
          if (removed !== i2)
            this.particles[removed] = grain;
        } else {
          const car = this.carMap.get(grain.carId);
          car.inFlight--;
          car.filled++;
          this.remaining(car);
          if (car.filled === car.capacity) {
            this.releaseSlot(car);
            this.event("full", car.id);
          }
        }
      }
      if (removed > 0)
        this.particles.splice(0, removed);
    }
    gap(a2, b2) {
      return f(f(a2.span + b2.span) * f(0.45));
    }
    admitPortal() {
      if (!this.portal.length)
        return;
      const car = this.carMap.get(this.portal[0]);
      for (const other of this.cars)
        if (onTrack(other) && f(other.trackX - this.settings.MinX) < this.gap(car, other))
          return;
      if (this.occupied < this.slotCapacity) {
        let active = 0, free = Infinity, hasGap = false;
        for (const other of this.cars)
          if (onTrack(other)) {
            active++;
            free = Math.min(free, f(f(other.trackX - this.settings.MinX) - this.gap(car, other)));
            const next = this.cars.filter((c2) => onTrack(c2) && c2.trackX > other.trackX).sort((a2, b2) => a2.trackX - b2.trackX)[0];
            if (next && f(f(next.trackX - other.trackX) - this.gap(other, next)) >= 180)
              hasGap = true;
          }
        if (active >= 2 && !hasGap && free < 180)
          return;
      }
      this.portal.shift();
      car.trackX = this.settings.MinX;
      car.state = this.remaining(car) > 0 ? "track" : "filling";
      this.event("portalRelease", car.id);
    }
    move(delta) {
      const s2 = this.settings;
      for (const car of this.cars)
        if (onTrack(car)) {
          let x2 = f(car.trackX + f(s2.Speed * delta));
          for (const other of this.cars)
            if (other !== car && onTrack(other) && other.trackX > car.trackX)
              x2 = Math.min(x2, f(other.trackX - this.gap(other, car)));
          car.trackX = Math.min(s2.MaxX, Math.max(car.trackX, x2));
        }
      for (const car of this.cars)
        if (onTrack(car) && car.trackX >= s2.MaxX) {
          if (this.remaining(car) === 0) {
            car.state = "exiting";
            car.trackX = s2.MaxX;
            this.event("exit", car.id);
          } else {
            car.state = "portal";
            car.trackX = s2.MinX;
            car.laps = Math.min(2, car.laps + 1);
            this.portal.push(car.id);
          }
        }
      this.admitPortal();
      for (const car of this.cars)
        if (car.state === "exiting") {
          car.trackX = f(car.trackX + f(f(2 * s2.Speed) * delta));
          if (car.trackX > f(s2.MatchMaxX + 300) && !car.inFlight && car.filled === car.capacity) {
            car.state = "done";
            this.event("done", car.id);
          }
        }
    }
    offsets(car) {
      return { x: car.weight === 10 ? -26 : car.weight === 6 ? -17 : f(-18.99996948), y: f(car.weight === 4 ? 13.9999847 : 21.0000153) };
    }
    getCarTarget(car) {
      const s2 = this.settings, o2 = this.offsets(car), x2 = f(s2.SandLeft + f(f(f(car.trackX - this.collectionLeft) / this.collectionWidth) * f(this.field.width * s2.CellSize)));
      return { x: f(x2 + f(o2.x * f(0.9))), y: f(s2.TrackY + f(o2.y * f(0.9))) };
    }
    send(car, cells) {
      const s2 = this.settings, target = this.getCarTarget(car), offset = this.offsets(car);
      for (const cell of cells) {
        const x2 = f(s2.SandLeft + f(f(cell.x + f(0.5)) * s2.CellSize)), y2 = f(f(s2.SandBottom + f((this.field.height - 1 - cell.y) * s2.CellSize)) + f(3.5));
        const jitterX = this.particleRandom.range(-27.5, 27.5), jitterY = this.particleRandom.range(-27.5, 27.5), speed = f(this.particleRandom.range(23.5, 24.5) * f(s2.CellSize / f(0.1))), dx = f(f(target.x + jitterX) - x2), dy = f(f(target.y + jitterY) - y2), distance2 = f(Math.sqrt(f(f(dx * dx) + f(dy * dy)))), delay = this.particleRandom.range(0, 0.1), duration = Math.max(f(0.01), f(distance2 / speed));
        this.particles.push({ id: ++this.nextFlight, carId: car.id, color: cell.color, brightness: cell.brightness, display: cell.display, x: x2, y: y2, sourceX: cell.x, sourceY: cell.y, elapsed: 0, duration, delay, targetOffsetX: f(f(offset.x * f(0.9)) + jitterX), targetOffsetY: f(f(offset.y * f(0.9)) + jitterY), jitterX, jitterY, createdFrame: this.frame });
        car.inFlight++;
      }
      if (this.remaining(car) === 0) {
        this.releaseSlot(car);
        if (car.state === "track")
          car.state = "filling";
      }
    }
    collect() {
      for (const car of this.cars)
        if (car.state === "track" && this.remaining(car) > 0) {
          const part = Math.floor(f(f(f(car.trackX - this.collectionLeft) / this.collectionWidth) * this.settings.CollectionParts));
          if (part < 0 || part >= this.settings.CollectionParts)
            continue;
          const result = this.field.collect([{ id: car.id, color: car.color, remaining: car.remaining, columnPart: part }], this.config)[0];
          this.send(car, result.cells);
          this.totalCollected += result.count;
          if (result.count) {
            this.lastCollectFrame = this.frame;
            this.event("collect", car.id, result.count);
          }
        }
    }
    clearFailure() {
      this.jamActive = false;
      this.jamClock = 0;
    }
    checkFailure(delta, reachable) {
      if (this.field.count === 0 || this.occupied < this.slotCapacity) {
        this.clearFailure();
        return;
      }
      let collecting = false;
      if (reachable.size) {
        collecting = this.particles.length > 0;
        for (const car of this.cars)
          if (car.state === "entering" || this.remaining(car) > 0 && reachable.has(this.field.canonicalColor(car.color)) && (car.state === "portal" || car.state === "track"))
            collecting = true;
      }
      if (collecting) {
        this.jamClock = 0;
        this.jamActive = true;
        return;
      }
      if (this.jamActive) {
        this.jamClock = f(this.jamClock + delta);
        if (this.jamClock >= this.settings.FailDelay) {
          this.status = "failed";
          this.event("failed", null);
        }
      } else {
        this.jamActive = true;
        this.jamClock = 0;
      }
    }
    advanceContinuous(delta, fast) {
      this.arrivals(delta);
      this.move(f(delta * (fast ? 3 : 1)));
      this.collectionClock = f(this.collectionClock + delta);
    }
    advanceSimulationFrame(delta) {
      const reachable = new Set(this.field.reachableColors(this.settings.CollectionDepth));
      if (this.collectionClock >= this.settings.CollectionInterval) {
        this.collectionClock = 0;
        this.collect();
      }
      this.field.step();
      if (this.field.initialCount > 0 && this.field.count === 0 && !this.particles.length) {
        this.status = "won";
        this.clearFailure();
        this.event("won", null);
        return;
      }
      this.checkFailure(delta, reachable);
    }
    step(delta = FIXED_STEP, fast = this.parkingEmpty) {
      if (this.editorDraft)
        return this.status;
      if (!Number.isFinite(delta) || delta < 0)
        throw Error("Invalid simulation delta");
      delta = f(delta);
      this.frame++;
      this.time += delta;
      if (this.status === "failed")
        return this.status;
      if (this.status === "won") {
        this.move(f(delta * (fast ? 3 : 1)));
        return this.status;
      }
      this.advanceContinuous(delta, fast);
      this.advanceSimulationFrame(delta);
      return this.status;
    }
    validateAllocation() {
      const capacities = {}, sand = {}, ids = /* @__PURE__ */ new Set();
      for (const car of this.cars) {
        if (!Number.isInteger(car.id) || car.id < 0 || ids.has(car.id) || !Number.isInteger(car.capacity) || (this.editorDraft ? car.capacity !== 0 : car.capacity <= 0) || ![4, 6, 10].includes(car.weight))
          throw Error("Invalid vehicle allocation");
        ids.add(car.id);
        const color = this.field.canonicalColor(car.color);
        capacities[color] = (capacities[color] ?? 0) + car.capacity;
      }
      for (const car of this.cars)
        if (car.blockers.some((id) => !ids.has(id) || id === car.id))
          throw Error("Unknown/self vehicle blocker");
      if (this.editorDraft)
        return;
      for (const [key, count] of Object.entries(this.initialByColor)) {
        const color = this.field.canonicalColor(Number(key));
        sand[color] = (sand[color] ?? 0) + count;
      }
      for (const color of /* @__PURE__ */ new Set([...Object.keys(capacities), ...Object.keys(sand)]))
        if ((capacities[+color] ?? 0) !== (sand[+color] ?? 0))
          throw Error("Vehicle capacity does not conserve color " + color);
    }
    assertConservation() {
      const actual = {}, expected = {};
      const add = (map, color, count) => {
        color = this.field.canonicalColor(color);
        map[color] = (map[color] ?? 0) + count;
      };
      for (const [color, count] of Object.entries(this.initialByColor))
        add(expected, +color, count);
      for (const [color, count] of Object.entries(this.field.counts))
        add(actual, +color, count);
      for (const car of this.cars) {
        if (car.filled < 0 || car.inFlight < 0 || car.filled + car.inFlight > car.capacity)
          throw Error("Vehicle over capacity");
        add(actual, car.color, car.filled);
      }
      for (const grain of this.particles)
        add(actual, grain.color, 1);
      for (const color of Object.keys(expected))
        if (actual[+color] !== expected[+color])
          throw Error("Sand conservation failed: " + color);
      if (this.cars.reduce((n2, c2) => n2 + c2.inFlight, 0) !== this.particles.length || this.occupied > this.slotCapacity)
        throw Error("Flight/slot conservation failed");
      return true;
    }
    snapshot() {
      return { version: 1, signature: contentSignature(this.level), field: this.field.snapshot(), random: this.particleRandom.snapshot(), cars: structuredClone(this.cars), particles: structuredClone(this.particles), portal: [...this.portal], frame: this.frame, time: this.time, status: this.status, collectionClock: this.collectionClock, jamClock: this.jamClock, jamActive: this.jamActive, totalCollected: this.totalCollected, lastCollectFrame: this.lastCollectFrame, nextFlight: this.nextFlight, collectionLeft: this.collectionLeft, collectionWidth: this.collectionWidth };
    }
    restore(value) {
      if (!value || typeof value !== "object")
        throw Error("Invalid simulation checkpoint");
      const data = value;
      if (data.version !== 1 || data.signature !== contentSignature(this.level) || !Array.isArray(data.cars) || data.cars.length !== this.cars.length || !Array.isArray(data.particles) || data.particles.length > this.initialCount || !Array.isArray(data.portal) || data.portal.length > this.cars.length)
        throw Error("Incompatible simulation checkpoint");
      for (const key of ["frame", "time", "collectionClock", "jamClock", "totalCollected", "lastCollectFrame", "nextFlight", "collectionLeft", "collectionWidth"])
        if (typeof data[key] !== "number" || !Number.isFinite(data[key]))
          throw Error("Invalid simulation clock");
      if (!Number.isInteger(data.frame) || data.frame < 0 || data.time < 0 || data.collectionClock < 0 || data.jamClock < 0 || !Number.isInteger(data.nextFlight) || data.nextFlight < 0 || data.collectionWidth <= 0 || !["playing", "won", "failed"].includes(data.status) || typeof data.jamActive !== "boolean")
        throw Error("Invalid simulation state");
      const ids = /* @__PURE__ */ new Set();
      for (let i2 = 0; i2 < this.cars.length; i2++) {
        const saved = data.cars[i2], car = this.cars[i2];
        if (!saved || saved.id !== car.id || saved.color !== car.color || saved.capacity !== car.capacity || saved.weight !== car.weight || !["parked", "portal", "track", "filling", "exiting", "done"].includes(saved.state) || typeof saved.occupiesSlot !== "boolean" || typeof saved.parkingRemoved !== "boolean")
          throw Error("Invalid saved vehicle");
        for (const n2 of [saved.filled, saved.inFlight, saved.remaining, saved.laps])
          if (!Number.isInteger(n2) || n2 < 0)
            throw Error("Invalid saved vehicle counts");
        if (!Number.isFinite(saved.trackX) || saved.filled + saved.inFlight > car.capacity || saved.remaining !== car.capacity - saved.filled - saved.inFlight || saved.laps > Number.MAX_SAFE_INTEGER || saved.state === "parked" && (saved.filled !== 0 || saved.inFlight !== 0 || saved.occupiesSlot || saved.parkingRemoved) || saved.state !== "parked" && !saved.parkingRemoved)
          throw Error("Inconsistent saved vehicle");
        ids.add(car.id);
      }
      const flights = /* @__PURE__ */ new Set(), pending = {};
      for (const grain of data.particles) {
        if (!grain || !ids.has(grain.carId) || !Number.isInteger(grain.id) || grain.id < 1 || flights.has(grain.id) || grain.id > data.nextFlight)
          throw Error("Invalid saved flight");
        flights.add(grain.id);
        const car = this.carMap.get(grain.carId);
        if (grain.color !== car.color && !this.field.canonical[grain.color] || this.field.canonicalColor(grain.color) !== this.field.canonicalColor(car.color))
          throw Error("Flight color mismatch");
        for (const n2 of Object.values(grain))
          if (typeof n2 !== "number" || !Number.isFinite(n2))
            throw Error("Invalid flight coordinates");
        if (grain.duration <= 0 || grain.elapsed < 0 || grain.elapsed > grain.duration + 0.1 || grain.brightness < 0 || grain.brightness > 2)
          throw Error("Invalid flight timing");
        pending[car.id] = (pending[car.id] ?? 0) + 1;
      }
      for (const car of data.cars)
        if (car.inFlight !== (pending[car.id] ?? 0))
          throw Error("Saved in-flight count mismatch");
      if (new Set(data.portal).size !== data.portal.length || data.portal.some((id) => !ids.has(id) || data.cars.find((car) => car.id === id).state !== "portal"))
        throw Error("Invalid saved portal");
      const candidate = new _SandSimulation(this.level, this.seed);
      candidate.field.restore(data.field);
      candidate.particleRandom.restore(data.random);
      data.cars.forEach((saved, i2) => Object.assign(candidate.cars[i2], saved, { blockers: [...candidate.cars[i2].blockers] }));
      candidate.particles = structuredClone(data.particles);
      candidate.assertConservation();
      if (data.status === "won" && (candidate.field.count || candidate.particles.length))
        throw Error("Forged saved completion");
      this.field.restore(data.field);
      this.particleRandom.restore(data.random);
      data.cars.forEach((saved, i2) => Object.assign(this.cars[i2], saved, { blockers: [...this.cars[i2].blockers] }));
      this.particles = structuredClone(data.particles);
      this.portal = [...data.portal];
      for (const key of ["frame", "time", "collectionClock", "jamClock", "totalCollected", "lastCollectFrame", "nextFlight", "collectionLeft", "collectionWidth"])
        this[key] = data[key];
      this.status = data.status;
      this.jamActive = data.jamActive;
      this.events = [];
    }
  };

  // projects/sandy-bus/src/content/SandyContent.ts
  function record(value) {
    return !!value && typeof value === "object" && !Array.isArray(value);
  }
  function parseClientLevel(value) {
    if (!record(value) || !record(value.sand) || !record(value.gameplay) || value.gameplay.mode !== "sand" || !record(value.rules) || !record(value.assets) || !Array.isArray(value.vehicles))
      throw Error("Invalid sand-bus content");
    const level = value;
    if (!Number.isInteger(level.rules.guideSteps) || level.rules.guideSteps < 0 || level.rules.guideSteps > 20 || level.vehicles.length !== level.sand.cars.length || level.vehicles.length < 1 || level.vehicles.length > 200)
      throw Error("Invalid vehicle/tutorial content");
    const simulation = new SandSimulation(level.sand), ids = /* @__PURE__ */ new Set();
    for (const vehicle of level.vehicles) {
      const car = simulation.carMap.get(vehicle.id);
      if (!car || ids.has(vehicle.id) || car.color !== vehicle.color || car.weight !== vehicle.weight || !["car", "minibus", "bus"].includes(vehicle.loadType) || !record(vehicle.position) || ![vehicle.position.x, vehicle.position.y, vehicle.position.z, vehicle.rotationY].every((n2) => typeof n2 === "number" && Number.isFinite(n2)))
        throw Error("Invalid rendered vehicle");
      ids.add(vehicle.id);
    }
    const paths = (item) => {
      if (Array.isArray(item))
        item.forEach(paths);
      else if (record(item))
        for (const [key, v2] of Object.entries(item)) {
          if (["dataUrl", "base64", "dataUrlRef", "base64Ref"].includes(key))
            throw Error("Embedded media are not editable source");
          if (key === "publicPath" && v2 !== "" && (typeof v2 !== "string" || !/^\.\/assets\/[a-zA-Z0-9/_.-]+$/.test(v2) || v2.includes("..")))
            throw Error("Unsafe asset path");
          paths(v2);
        }
    };
    paths(level.assets);
    paths(level.pickupZone);
    return structuredClone(level);
  }
  var DESIGNS_KEY = "new01.sandy.designs.v1";
  function loadLibrary(storage = localStorage) {
    try {
      const raw = JSON.parse(storage.getItem(DESIGNS_KEY) ?? "null");
      if (!record(raw) || raw.version !== 1 || !Array.isArray(raw.rooms) || raw.rooms.length > 20)
        throw Error("Invalid room library");
      const rooms = raw.rooms.map((value) => {
        if (!record(value) || typeof value.id !== "string" || !/^custom-sandy-[a-z0-9-]+$/.test(value.id) || typeof value.name !== "string" || value.name.length > 60)
          throw Error("Invalid custom room");
        return { id: value.id, name: value.name, level: parseClientLevel(value.level) };
      });
      if (new Set(rooms.map((r2) => r2.id)).size !== rooms.length)
        throw Error("Duplicate room");
      const selected = typeof raw.selected === "string" && rooms.some((r2) => r2.id === raw.selected) ? raw.selected : null;
      return { version: 1, selected, rooms };
    } catch {
      return { version: 1, selected: null, rooms: [] };
    }
  }
  async function loadSandyLevels() {
    const response = await fetch("./content/client-level.json");
    if (!response.ok)
      throw Error("Missing sand-bus content");
    const original = parseClientLevel(await response.json()), library = loadLibrary();
    const selected = library.rooms.find((r2) => r2.id === library.selected);
    return [selected?.level ?? original];
  }

  // projects/sandy-bus/src/theme/ClayTheme.ts
  var palette = Object.freeze({
    "#FFB235": "#E8AE55",
    "#FFF4DF": "#FFF2D2",
    "#04EFFF": "#71C9D0",
    "#F3302F": "#DC776A",
    "#1168CA": "#719EC9",
    "#009A00": "#83B78D",
    "#FFF71A": "#EACD65",
    "#9618D7": "#B39AC9"
  });
  var clayBackground = "#E9E3D5";
  function clayColor(hex) {
    return palette[hex.toUpperCase()] ?? hex;
  }
  var clayAssets = { replay: "./assets/images/theme/replay.png", creator: "./assets/images/theme/creator.png", sound: "./assets/images/theme/sound.png", continue: "./assets/images/theme/continue.png", pause: "./assets/images/theme/pause.png", counter: "./assets/images/theme/counter.png" };

  // projects/sandy-bus/vendor/engine.js
  var rt = "179";
  var at = 0;
  var st = 1;
  var ot = 2;
  var lt = 100;
  var ct = 101;
  var ht = 102;
  var dt = 200;
  var ut = 201;
  var pt = 202;
  var ft = 203;
  var mt = 204;
  var gt = 205;
  var vt = 206;
  var xt = 207;
  var yt = 208;
  var Mt = 209;
  var _t = 210;
  var St = 211;
  var bt = 212;
  var Et = 213;
  var wt = 214;
  var Tt = 0;
  var At = 1;
  var Rt = 2;
  var Ct = 3;
  var Pt = 4;
  var Lt = 5;
  var It = 6;
  var Ut = 7;
  var Dt = 301;
  var Nt = 302;
  var Ot = 306;
  var Ft = 1e3;
  var Bt = 1001;
  var zt = 1002;
  var kt = 1003;
  var Vt = 1004;
  var Ht = 1005;
  var Gt = 1006;
  var Wt = 1007;
  var Xt = 1008;
  var jt = 1009;
  var Yt = 1012;
  var qt = 1013;
  var Kt = 1014;
  var Zt = 1015;
  var Qt = 1016;
  var Jt = 1017;
  var $t = 1018;
  var te = 1020;
  var ee = 1023;
  var ie = 1026;
  var ne = 1027;
  var re = 1029;
  var ae = 1031;
  var se = 1033;
  var oe = 33776;
  var le = 33777;
  var ce = 33778;
  var he = 33779;
  var de = 35840;
  var ue = 35841;
  var pe = 35842;
  var fe = 35843;
  var me = 36196;
  var ge = 37492;
  var ve = 37496;
  var xe = 37808;
  var ye = 37809;
  var Me = 37810;
  var _e = 37811;
  var Se = 37812;
  var be = 37813;
  var Ee = 37814;
  var we = 37815;
  var Te = 37816;
  var Ae = 37817;
  var Re = 37818;
  var Ce = 37819;
  var Pe = 37820;
  var Le = 37821;
  var Ie = 36492;
  var Ue = 36494;
  var De = 36495;
  var Ne = 36284;
  var Oe = 36285;
  var Fe = 36286;
  var Be = "";
  var ze = "srgb";
  var ke = "srgb-linear";
  var Ve = "linear";
  var He = "srgb";
  var Ge = 7680;
  var We = 512;
  var Xe = 513;
  var je = 514;
  var Ye = 515;
  var qe = 516;
  var Ke = 517;
  var Ze = 518;
  var Qe = 519;
  var Je = 35044;
  var $e = 35048;
  var ti = "300 es";
  var ei = 2e3;
  var ii = 2001;
  var ni = class {
    addEventListener(t2, e2) {
      void 0 === this._listeners && (this._listeners = {});
      const i2 = this._listeners;
      void 0 === i2[t2] && (i2[t2] = []), -1 === i2[t2].indexOf(e2) && i2[t2].push(e2);
    }
    hasEventListener(t2, e2) {
      const i2 = this._listeners;
      return void 0 !== i2 && void 0 !== i2[t2] && -1 !== i2[t2].indexOf(e2);
    }
    removeEventListener(t2, e2) {
      const i2 = this._listeners;
      if (void 0 === i2)
        return;
      const n2 = i2[t2];
      if (void 0 !== n2) {
        const t3 = n2.indexOf(e2);
        -1 !== t3 && n2.splice(t3, 1);
      }
    }
    dispatchEvent(t2) {
      const e2 = this._listeners;
      if (void 0 === e2)
        return;
      const i2 = e2[t2.type];
      if (void 0 !== i2) {
        t2.target = this;
        const e3 = i2.slice(0);
        for (let i3 = 0, n2 = e3.length; i3 < n2; i3++)
          e3[i3].call(this, t2);
        t2.target = null;
      }
    }
  };
  var ri = ["00", "01", "02", "03", "04", "05", "06", "07", "08", "09", "0a", "0b", "0c", "0d", "0e", "0f", "10", "11", "12", "13", "14", "15", "16", "17", "18", "19", "1a", "1b", "1c", "1d", "1e", "1f", "20", "21", "22", "23", "24", "25", "26", "27", "28", "29", "2a", "2b", "2c", "2d", "2e", "2f", "30", "31", "32", "33", "34", "35", "36", "37", "38", "39", "3a", "3b", "3c", "3d", "3e", "3f", "40", "41", "42", "43", "44", "45", "46", "47", "48", "49", "4a", "4b", "4c", "4d", "4e", "4f", "50", "51", "52", "53", "54", "55", "56", "57", "58", "59", "5a", "5b", "5c", "5d", "5e", "5f", "60", "61", "62", "63", "64", "65", "66", "67", "68", "69", "6a", "6b", "6c", "6d", "6e", "6f", "70", "71", "72", "73", "74", "75", "76", "77", "78", "79", "7a", "7b", "7c", "7d", "7e", "7f", "80", "81", "82", "83", "84", "85", "86", "87", "88", "89", "8a", "8b", "8c", "8d", "8e", "8f", "90", "91", "92", "93", "94", "95", "96", "97", "98", "99", "9a", "9b", "9c", "9d", "9e", "9f", "a0", "a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "a9", "aa", "ab", "ac", "ad", "ae", "af", "b0", "b1", "b2", "b3", "b4", "b5", "b6", "b7", "b8", "b9", "ba", "bb", "bc", "bd", "be", "bf", "c0", "c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "ca", "cb", "cc", "cd", "ce", "cf", "d0", "d1", "d2", "d3", "d4", "d5", "d6", "d7", "d8", "d9", "da", "db", "dc", "dd", "de", "df", "e0", "e1", "e2", "e3", "e4", "e5", "e6", "e7", "e8", "e9", "ea", "eb", "ec", "ed", "ee", "ef", "f0", "f1", "f2", "f3", "f4", "f5", "f6", "f7", "f8", "f9", "fa", "fb", "fc", "fd", "fe", "ff"];
  var ai = Math.PI / 180;
  var si = 180 / Math.PI;
  function oi() {
    const t2 = 4294967295 * Math.random() | 0, e2 = 4294967295 * Math.random() | 0, i2 = 4294967295 * Math.random() | 0, n2 = 4294967295 * Math.random() | 0;
    return (ri[255 & t2] + ri[t2 >> 8 & 255] + ri[t2 >> 16 & 255] + ri[t2 >> 24 & 255] + "-" + ri[255 & e2] + ri[e2 >> 8 & 255] + "-" + ri[e2 >> 16 & 15 | 64] + ri[e2 >> 24 & 255] + "-" + ri[63 & i2 | 128] + ri[i2 >> 8 & 255] + "-" + ri[i2 >> 16 & 255] + ri[i2 >> 24 & 255] + ri[255 & n2] + ri[n2 >> 8 & 255] + ri[n2 >> 16 & 255] + ri[n2 >> 24 & 255]).toLowerCase();
  }
  function li(t2, e2, i2) {
    return Math.max(e2, Math.min(i2, t2));
  }
  function ci(t2, e2, i2) {
    return (1 - i2) * t2 + i2 * e2;
  }
  function hi(t2, e2) {
    switch (e2.constructor) {
      case Float32Array:
        return t2;
      case Uint32Array:
        return t2 / 4294967295;
      case Uint16Array:
        return t2 / 65535;
      case Uint8Array:
        return t2 / 255;
      case Int32Array:
        return Math.max(t2 / 2147483647, -1);
      case Int16Array:
        return Math.max(t2 / 32767, -1);
      case Int8Array:
        return Math.max(t2 / 127, -1);
      default:
        throw new Error("Invalid component type.");
    }
  }
  function di(t2, e2) {
    switch (e2.constructor) {
      case Float32Array:
        return t2;
      case Uint32Array:
        return Math.round(4294967295 * t2);
      case Uint16Array:
        return Math.round(65535 * t2);
      case Uint8Array:
        return Math.round(255 * t2);
      case Int32Array:
        return Math.round(2147483647 * t2);
      case Int16Array:
        return Math.round(32767 * t2);
      case Int8Array:
        return Math.round(127 * t2);
      default:
        throw new Error("Invalid component type.");
    }
  }
  var ui = class _ui {
    constructor(t2 = 0, e2 = 0) {
      _ui.prototype.isVector2 = true, this.x = t2, this.y = e2;
    }
    get width() {
      return this.x;
    }
    set width(t2) {
      this.x = t2;
    }
    get height() {
      return this.y;
    }
    set height(t2) {
      this.y = t2;
    }
    set(t2, e2) {
      return this.x = t2, this.y = e2, this;
    }
    setScalar(t2) {
      return this.x = t2, this.y = t2, this;
    }
    setX(t2) {
      return this.x = t2, this;
    }
    setY(t2) {
      return this.y = t2, this;
    }
    setComponent(t2, e2) {
      switch (t2) {
        case 0:
          this.x = e2;
          break;
        case 1:
          this.y = e2;
          break;
        default:
          throw new Error("index is out of range: " + t2);
      }
      return this;
    }
    getComponent(t2) {
      switch (t2) {
        case 0:
          return this.x;
        case 1:
          return this.y;
        default:
          throw new Error("index is out of range: " + t2);
      }
    }
    clone() {
      return new this.constructor(this.x, this.y);
    }
    copy(t2) {
      return this.x = t2.x, this.y = t2.y, this;
    }
    add(t2) {
      return this.x += t2.x, this.y += t2.y, this;
    }
    addScalar(t2) {
      return this.x += t2, this.y += t2, this;
    }
    addVectors(t2, e2) {
      return this.x = t2.x + e2.x, this.y = t2.y + e2.y, this;
    }
    addScaledVector(t2, e2) {
      return this.x += t2.x * e2, this.y += t2.y * e2, this;
    }
    sub(t2) {
      return this.x -= t2.x, this.y -= t2.y, this;
    }
    subScalar(t2) {
      return this.x -= t2, this.y -= t2, this;
    }
    subVectors(t2, e2) {
      return this.x = t2.x - e2.x, this.y = t2.y - e2.y, this;
    }
    multiply(t2) {
      return this.x *= t2.x, this.y *= t2.y, this;
    }
    multiplyScalar(t2) {
      return this.x *= t2, this.y *= t2, this;
    }
    divide(t2) {
      return this.x /= t2.x, this.y /= t2.y, this;
    }
    divideScalar(t2) {
      return this.multiplyScalar(1 / t2);
    }
    applyMatrix3(t2) {
      const e2 = this.x, i2 = this.y, n2 = t2.elements;
      return this.x = n2[0] * e2 + n2[3] * i2 + n2[6], this.y = n2[1] * e2 + n2[4] * i2 + n2[7], this;
    }
    min(t2) {
      return this.x = Math.min(this.x, t2.x), this.y = Math.min(this.y, t2.y), this;
    }
    max(t2) {
      return this.x = Math.max(this.x, t2.x), this.y = Math.max(this.y, t2.y), this;
    }
    clamp(t2, e2) {
      return this.x = li(this.x, t2.x, e2.x), this.y = li(this.y, t2.y, e2.y), this;
    }
    clampScalar(t2, e2) {
      return this.x = li(this.x, t2, e2), this.y = li(this.y, t2, e2), this;
    }
    clampLength(t2, e2) {
      const i2 = this.length();
      return this.divideScalar(i2 || 1).multiplyScalar(li(i2, t2, e2));
    }
    floor() {
      return this.x = Math.floor(this.x), this.y = Math.floor(this.y), this;
    }
    ceil() {
      return this.x = Math.ceil(this.x), this.y = Math.ceil(this.y), this;
    }
    round() {
      return this.x = Math.round(this.x), this.y = Math.round(this.y), this;
    }
    roundToZero() {
      return this.x = Math.trunc(this.x), this.y = Math.trunc(this.y), this;
    }
    negate() {
      return this.x = -this.x, this.y = -this.y, this;
    }
    dot(t2) {
      return this.x * t2.x + this.y * t2.y;
    }
    cross(t2) {
      return this.x * t2.y - this.y * t2.x;
    }
    lengthSq() {
      return this.x * this.x + this.y * this.y;
    }
    length() {
      return Math.sqrt(this.x * this.x + this.y * this.y);
    }
    manhattanLength() {
      return Math.abs(this.x) + Math.abs(this.y);
    }
    normalize() {
      return this.divideScalar(this.length() || 1);
    }
    angle() {
      return Math.atan2(-this.y, -this.x) + Math.PI;
    }
    angleTo(t2) {
      const e2 = Math.sqrt(this.lengthSq() * t2.lengthSq());
      if (0 === e2)
        return Math.PI / 2;
      const i2 = this.dot(t2) / e2;
      return Math.acos(li(i2, -1, 1));
    }
    distanceTo(t2) {
      return Math.sqrt(this.distanceToSquared(t2));
    }
    distanceToSquared(t2) {
      const e2 = this.x - t2.x, i2 = this.y - t2.y;
      return e2 * e2 + i2 * i2;
    }
    manhattanDistanceTo(t2) {
      return Math.abs(this.x - t2.x) + Math.abs(this.y - t2.y);
    }
    setLength(t2) {
      return this.normalize().multiplyScalar(t2);
    }
    lerp(t2, e2) {
      return this.x += (t2.x - this.x) * e2, this.y += (t2.y - this.y) * e2, this;
    }
    lerpVectors(t2, e2, i2) {
      return this.x = t2.x + (e2.x - t2.x) * i2, this.y = t2.y + (e2.y - t2.y) * i2, this;
    }
    equals(t2) {
      return t2.x === this.x && t2.y === this.y;
    }
    fromArray(t2, e2 = 0) {
      return this.x = t2[e2], this.y = t2[e2 + 1], this;
    }
    toArray(t2 = [], e2 = 0) {
      return t2[e2] = this.x, t2[e2 + 1] = this.y, t2;
    }
    fromBufferAttribute(t2, e2) {
      return this.x = t2.getX(e2), this.y = t2.getY(e2), this;
    }
    rotateAround(t2, e2) {
      const i2 = Math.cos(e2), n2 = Math.sin(e2), r2 = this.x - t2.x, a2 = this.y - t2.y;
      return this.x = r2 * i2 - a2 * n2 + t2.x, this.y = r2 * n2 + a2 * i2 + t2.y, this;
    }
    random() {
      return this.x = Math.random(), this.y = Math.random(), this;
    }
    *[Symbol.iterator]() {
      yield this.x, yield this.y;
    }
  };
  var pi = class {
    constructor(t2 = 0, e2 = 0, i2 = 0, n2 = 1) {
      this.isQuaternion = true, this._x = t2, this._y = e2, this._z = i2, this._w = n2;
    }
    static slerpFlat(t2, e2, i2, n2, r2, a2, s2) {
      let o2 = i2[n2 + 0], l2 = i2[n2 + 1], c2 = i2[n2 + 2], h2 = i2[n2 + 3];
      const d2 = r2[a2 + 0], u2 = r2[a2 + 1], p2 = r2[a2 + 2], f3 = r2[a2 + 3];
      if (0 === s2)
        return t2[e2 + 0] = o2, t2[e2 + 1] = l2, t2[e2 + 2] = c2, void (t2[e2 + 3] = h2);
      if (1 === s2)
        return t2[e2 + 0] = d2, t2[e2 + 1] = u2, t2[e2 + 2] = p2, void (t2[e2 + 3] = f3);
      if (h2 !== f3 || o2 !== d2 || l2 !== u2 || c2 !== p2) {
        let t3 = 1 - s2;
        const e3 = o2 * d2 + l2 * u2 + c2 * p2 + h2 * f3, i3 = e3 >= 0 ? 1 : -1, n3 = 1 - e3 * e3;
        if (n3 > Number.EPSILON) {
          const r4 = Math.sqrt(n3), a3 = Math.atan2(r4, e3 * i3);
          t3 = Math.sin(t3 * a3) / r4, s2 = Math.sin(s2 * a3) / r4;
        }
        const r3 = s2 * i3;
        if (o2 = o2 * t3 + d2 * r3, l2 = l2 * t3 + u2 * r3, c2 = c2 * t3 + p2 * r3, h2 = h2 * t3 + f3 * r3, t3 === 1 - s2) {
          const t4 = 1 / Math.sqrt(o2 * o2 + l2 * l2 + c2 * c2 + h2 * h2);
          o2 *= t4, l2 *= t4, c2 *= t4, h2 *= t4;
        }
      }
      t2[e2] = o2, t2[e2 + 1] = l2, t2[e2 + 2] = c2, t2[e2 + 3] = h2;
    }
    static multiplyQuaternionsFlat(t2, e2, i2, n2, r2, a2) {
      const s2 = i2[n2], o2 = i2[n2 + 1], l2 = i2[n2 + 2], c2 = i2[n2 + 3], h2 = r2[a2], d2 = r2[a2 + 1], u2 = r2[a2 + 2], p2 = r2[a2 + 3];
      return t2[e2] = s2 * p2 + c2 * h2 + o2 * u2 - l2 * d2, t2[e2 + 1] = o2 * p2 + c2 * d2 + l2 * h2 - s2 * u2, t2[e2 + 2] = l2 * p2 + c2 * u2 + s2 * d2 - o2 * h2, t2[e2 + 3] = c2 * p2 - s2 * h2 - o2 * d2 - l2 * u2, t2;
    }
    get x() {
      return this._x;
    }
    set x(t2) {
      this._x = t2, this._onChangeCallback();
    }
    get y() {
      return this._y;
    }
    set y(t2) {
      this._y = t2, this._onChangeCallback();
    }
    get z() {
      return this._z;
    }
    set z(t2) {
      this._z = t2, this._onChangeCallback();
    }
    get w() {
      return this._w;
    }
    set w(t2) {
      this._w = t2, this._onChangeCallback();
    }
    set(t2, e2, i2, n2) {
      return this._x = t2, this._y = e2, this._z = i2, this._w = n2, this._onChangeCallback(), this;
    }
    clone() {
      return new this.constructor(this._x, this._y, this._z, this._w);
    }
    copy(t2) {
      return this._x = t2.x, this._y = t2.y, this._z = t2.z, this._w = t2.w, this._onChangeCallback(), this;
    }
    setFromEuler(t2, e2 = true) {
      const i2 = t2._x, n2 = t2._y, r2 = t2._z, a2 = t2._order, s2 = Math.cos, o2 = Math.sin, l2 = s2(i2 / 2), c2 = s2(n2 / 2), h2 = s2(r2 / 2), d2 = o2(i2 / 2), u2 = o2(n2 / 2), p2 = o2(r2 / 2);
      switch (a2) {
        case "XYZ":
          this._x = d2 * c2 * h2 + l2 * u2 * p2, this._y = l2 * u2 * h2 - d2 * c2 * p2, this._z = l2 * c2 * p2 + d2 * u2 * h2, this._w = l2 * c2 * h2 - d2 * u2 * p2;
          break;
        case "YXZ":
          this._x = d2 * c2 * h2 + l2 * u2 * p2, this._y = l2 * u2 * h2 - d2 * c2 * p2, this._z = l2 * c2 * p2 - d2 * u2 * h2, this._w = l2 * c2 * h2 + d2 * u2 * p2;
          break;
        case "ZXY":
          this._x = d2 * c2 * h2 - l2 * u2 * p2, this._y = l2 * u2 * h2 + d2 * c2 * p2, this._z = l2 * c2 * p2 + d2 * u2 * h2, this._w = l2 * c2 * h2 - d2 * u2 * p2;
          break;
        case "ZYX":
          this._x = d2 * c2 * h2 - l2 * u2 * p2, this._y = l2 * u2 * h2 + d2 * c2 * p2, this._z = l2 * c2 * p2 - d2 * u2 * h2, this._w = l2 * c2 * h2 + d2 * u2 * p2;
          break;
        case "YZX":
          this._x = d2 * c2 * h2 + l2 * u2 * p2, this._y = l2 * u2 * h2 + d2 * c2 * p2, this._z = l2 * c2 * p2 - d2 * u2 * h2, this._w = l2 * c2 * h2 - d2 * u2 * p2;
          break;
        case "XZY":
          this._x = d2 * c2 * h2 - l2 * u2 * p2, this._y = l2 * u2 * h2 - d2 * c2 * p2, this._z = l2 * c2 * p2 + d2 * u2 * h2, this._w = l2 * c2 * h2 + d2 * u2 * p2;
          break;
        default:
          console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: " + a2);
      }
      return true === e2 && this._onChangeCallback(), this;
    }
    setFromAxisAngle(t2, e2) {
      const i2 = e2 / 2, n2 = Math.sin(i2);
      return this._x = t2.x * n2, this._y = t2.y * n2, this._z = t2.z * n2, this._w = Math.cos(i2), this._onChangeCallback(), this;
    }
    setFromRotationMatrix(t2) {
      const e2 = t2.elements, i2 = e2[0], n2 = e2[4], r2 = e2[8], a2 = e2[1], s2 = e2[5], o2 = e2[9], l2 = e2[2], c2 = e2[6], h2 = e2[10], d2 = i2 + s2 + h2;
      if (d2 > 0) {
        const t3 = 0.5 / Math.sqrt(d2 + 1);
        this._w = 0.25 / t3, this._x = (c2 - o2) * t3, this._y = (r2 - l2) * t3, this._z = (a2 - n2) * t3;
      } else if (i2 > s2 && i2 > h2) {
        const t3 = 2 * Math.sqrt(1 + i2 - s2 - h2);
        this._w = (c2 - o2) / t3, this._x = 0.25 * t3, this._y = (n2 + a2) / t3, this._z = (r2 + l2) / t3;
      } else if (s2 > h2) {
        const t3 = 2 * Math.sqrt(1 + s2 - i2 - h2);
        this._w = (r2 - l2) / t3, this._x = (n2 + a2) / t3, this._y = 0.25 * t3, this._z = (o2 + c2) / t3;
      } else {
        const t3 = 2 * Math.sqrt(1 + h2 - i2 - s2);
        this._w = (a2 - n2) / t3, this._x = (r2 + l2) / t3, this._y = (o2 + c2) / t3, this._z = 0.25 * t3;
      }
      return this._onChangeCallback(), this;
    }
    setFromUnitVectors(t2, e2) {
      let i2 = t2.dot(e2) + 1;
      return i2 < 1e-8 ? (i2 = 0, Math.abs(t2.x) > Math.abs(t2.z) ? (this._x = -t2.y, this._y = t2.x, this._z = 0, this._w = i2) : (this._x = 0, this._y = -t2.z, this._z = t2.y, this._w = i2)) : (this._x = t2.y * e2.z - t2.z * e2.y, this._y = t2.z * e2.x - t2.x * e2.z, this._z = t2.x * e2.y - t2.y * e2.x, this._w = i2), this.normalize();
    }
    angleTo(t2) {
      return 2 * Math.acos(Math.abs(li(this.dot(t2), -1, 1)));
    }
    rotateTowards(t2, e2) {
      const i2 = this.angleTo(t2);
      if (0 === i2)
        return this;
      const n2 = Math.min(1, e2 / i2);
      return this.slerp(t2, n2), this;
    }
    identity() {
      return this.set(0, 0, 0, 1);
    }
    invert() {
      return this.conjugate();
    }
    conjugate() {
      return this._x *= -1, this._y *= -1, this._z *= -1, this._onChangeCallback(), this;
    }
    dot(t2) {
      return this._x * t2._x + this._y * t2._y + this._z * t2._z + this._w * t2._w;
    }
    lengthSq() {
      return this._x * this._x + this._y * this._y + this._z * this._z + this._w * this._w;
    }
    length() {
      return Math.sqrt(this._x * this._x + this._y * this._y + this._z * this._z + this._w * this._w);
    }
    normalize() {
      let t2 = this.length();
      return 0 === t2 ? (this._x = 0, this._y = 0, this._z = 0, this._w = 1) : (t2 = 1 / t2, this._x = this._x * t2, this._y = this._y * t2, this._z = this._z * t2, this._w = this._w * t2), this._onChangeCallback(), this;
    }
    multiply(t2) {
      return this.multiplyQuaternions(this, t2);
    }
    premultiply(t2) {
      return this.multiplyQuaternions(t2, this);
    }
    multiplyQuaternions(t2, e2) {
      const i2 = t2._x, n2 = t2._y, r2 = t2._z, a2 = t2._w, s2 = e2._x, o2 = e2._y, l2 = e2._z, c2 = e2._w;
      return this._x = i2 * c2 + a2 * s2 + n2 * l2 - r2 * o2, this._y = n2 * c2 + a2 * o2 + r2 * s2 - i2 * l2, this._z = r2 * c2 + a2 * l2 + i2 * o2 - n2 * s2, this._w = a2 * c2 - i2 * s2 - n2 * o2 - r2 * l2, this._onChangeCallback(), this;
    }
    slerp(t2, e2) {
      if (0 === e2)
        return this;
      if (1 === e2)
        return this.copy(t2);
      const i2 = this._x, n2 = this._y, r2 = this._z, a2 = this._w;
      let s2 = a2 * t2._w + i2 * t2._x + n2 * t2._y + r2 * t2._z;
      if (s2 < 0 ? (this._w = -t2._w, this._x = -t2._x, this._y = -t2._y, this._z = -t2._z, s2 = -s2) : this.copy(t2), s2 >= 1)
        return this._w = a2, this._x = i2, this._y = n2, this._z = r2, this;
      const o2 = 1 - s2 * s2;
      if (o2 <= Number.EPSILON) {
        const t3 = 1 - e2;
        return this._w = t3 * a2 + e2 * this._w, this._x = t3 * i2 + e2 * this._x, this._y = t3 * n2 + e2 * this._y, this._z = t3 * r2 + e2 * this._z, this.normalize(), this;
      }
      const l2 = Math.sqrt(o2), c2 = Math.atan2(l2, s2), h2 = Math.sin((1 - e2) * c2) / l2, d2 = Math.sin(e2 * c2) / l2;
      return this._w = a2 * h2 + this._w * d2, this._x = i2 * h2 + this._x * d2, this._y = n2 * h2 + this._y * d2, this._z = r2 * h2 + this._z * d2, this._onChangeCallback(), this;
    }
    slerpQuaternions(t2, e2, i2) {
      return this.copy(t2).slerp(e2, i2);
    }
    random() {
      const t2 = 2 * Math.PI * Math.random(), e2 = 2 * Math.PI * Math.random(), i2 = Math.random(), n2 = Math.sqrt(1 - i2), r2 = Math.sqrt(i2);
      return this.set(n2 * Math.sin(t2), n2 * Math.cos(t2), r2 * Math.sin(e2), r2 * Math.cos(e2));
    }
    equals(t2) {
      return t2._x === this._x && t2._y === this._y && t2._z === this._z && t2._w === this._w;
    }
    fromArray(t2, e2 = 0) {
      return this._x = t2[e2], this._y = t2[e2 + 1], this._z = t2[e2 + 2], this._w = t2[e2 + 3], this._onChangeCallback(), this;
    }
    toArray(t2 = [], e2 = 0) {
      return t2[e2] = this._x, t2[e2 + 1] = this._y, t2[e2 + 2] = this._z, t2[e2 + 3] = this._w, t2;
    }
    fromBufferAttribute(t2, e2) {
      return this._x = t2.getX(e2), this._y = t2.getY(e2), this._z = t2.getZ(e2), this._w = t2.getW(e2), this._onChangeCallback(), this;
    }
    toJSON() {
      return this.toArray();
    }
    _onChange(t2) {
      return this._onChangeCallback = t2, this;
    }
    _onChangeCallback() {
    }
    *[Symbol.iterator]() {
      yield this._x, yield this._y, yield this._z, yield this._w;
    }
  };
  var fi = class _fi {
    constructor(t2 = 0, e2 = 0, i2 = 0) {
      _fi.prototype.isVector3 = true, this.x = t2, this.y = e2, this.z = i2;
    }
    set(t2, e2, i2) {
      return void 0 === i2 && (i2 = this.z), this.x = t2, this.y = e2, this.z = i2, this;
    }
    setScalar(t2) {
      return this.x = t2, this.y = t2, this.z = t2, this;
    }
    setX(t2) {
      return this.x = t2, this;
    }
    setY(t2) {
      return this.y = t2, this;
    }
    setZ(t2) {
      return this.z = t2, this;
    }
    setComponent(t2, e2) {
      switch (t2) {
        case 0:
          this.x = e2;
          break;
        case 1:
          this.y = e2;
          break;
        case 2:
          this.z = e2;
          break;
        default:
          throw new Error("index is out of range: " + t2);
      }
      return this;
    }
    getComponent(t2) {
      switch (t2) {
        case 0:
          return this.x;
        case 1:
          return this.y;
        case 2:
          return this.z;
        default:
          throw new Error("index is out of range: " + t2);
      }
    }
    clone() {
      return new this.constructor(this.x, this.y, this.z);
    }
    copy(t2) {
      return this.x = t2.x, this.y = t2.y, this.z = t2.z, this;
    }
    add(t2) {
      return this.x += t2.x, this.y += t2.y, this.z += t2.z, this;
    }
    addScalar(t2) {
      return this.x += t2, this.y += t2, this.z += t2, this;
    }
    addVectors(t2, e2) {
      return this.x = t2.x + e2.x, this.y = t2.y + e2.y, this.z = t2.z + e2.z, this;
    }
    addScaledVector(t2, e2) {
      return this.x += t2.x * e2, this.y += t2.y * e2, this.z += t2.z * e2, this;
    }
    sub(t2) {
      return this.x -= t2.x, this.y -= t2.y, this.z -= t2.z, this;
    }
    subScalar(t2) {
      return this.x -= t2, this.y -= t2, this.z -= t2, this;
    }
    subVectors(t2, e2) {
      return this.x = t2.x - e2.x, this.y = t2.y - e2.y, this.z = t2.z - e2.z, this;
    }
    multiply(t2) {
      return this.x *= t2.x, this.y *= t2.y, this.z *= t2.z, this;
    }
    multiplyScalar(t2) {
      return this.x *= t2, this.y *= t2, this.z *= t2, this;
    }
    multiplyVectors(t2, e2) {
      return this.x = t2.x * e2.x, this.y = t2.y * e2.y, this.z = t2.z * e2.z, this;
    }
    applyEuler(t2) {
      return this.applyQuaternion(gi.setFromEuler(t2));
    }
    applyAxisAngle(t2, e2) {
      return this.applyQuaternion(gi.setFromAxisAngle(t2, e2));
    }
    applyMatrix3(t2) {
      const e2 = this.x, i2 = this.y, n2 = this.z, r2 = t2.elements;
      return this.x = r2[0] * e2 + r2[3] * i2 + r2[6] * n2, this.y = r2[1] * e2 + r2[4] * i2 + r2[7] * n2, this.z = r2[2] * e2 + r2[5] * i2 + r2[8] * n2, this;
    }
    applyNormalMatrix(t2) {
      return this.applyMatrix3(t2).normalize();
    }
    applyMatrix4(t2) {
      const e2 = this.x, i2 = this.y, n2 = this.z, r2 = t2.elements, a2 = 1 / (r2[3] * e2 + r2[7] * i2 + r2[11] * n2 + r2[15]);
      return this.x = (r2[0] * e2 + r2[4] * i2 + r2[8] * n2 + r2[12]) * a2, this.y = (r2[1] * e2 + r2[5] * i2 + r2[9] * n2 + r2[13]) * a2, this.z = (r2[2] * e2 + r2[6] * i2 + r2[10] * n2 + r2[14]) * a2, this;
    }
    applyQuaternion(t2) {
      const e2 = this.x, i2 = this.y, n2 = this.z, r2 = t2.x, a2 = t2.y, s2 = t2.z, o2 = t2.w, l2 = 2 * (a2 * n2 - s2 * i2), c2 = 2 * (s2 * e2 - r2 * n2), h2 = 2 * (r2 * i2 - a2 * e2);
      return this.x = e2 + o2 * l2 + a2 * h2 - s2 * c2, this.y = i2 + o2 * c2 + s2 * l2 - r2 * h2, this.z = n2 + o2 * h2 + r2 * c2 - a2 * l2, this;
    }
    project(t2) {
      return this.applyMatrix4(t2.matrixWorldInverse).applyMatrix4(t2.projectionMatrix);
    }
    unproject(t2) {
      return this.applyMatrix4(t2.projectionMatrixInverse).applyMatrix4(t2.matrixWorld);
    }
    transformDirection(t2) {
      const e2 = this.x, i2 = this.y, n2 = this.z, r2 = t2.elements;
      return this.x = r2[0] * e2 + r2[4] * i2 + r2[8] * n2, this.y = r2[1] * e2 + r2[5] * i2 + r2[9] * n2, this.z = r2[2] * e2 + r2[6] * i2 + r2[10] * n2, this.normalize();
    }
    divide(t2) {
      return this.x /= t2.x, this.y /= t2.y, this.z /= t2.z, this;
    }
    divideScalar(t2) {
      return this.multiplyScalar(1 / t2);
    }
    min(t2) {
      return this.x = Math.min(this.x, t2.x), this.y = Math.min(this.y, t2.y), this.z = Math.min(this.z, t2.z), this;
    }
    max(t2) {
      return this.x = Math.max(this.x, t2.x), this.y = Math.max(this.y, t2.y), this.z = Math.max(this.z, t2.z), this;
    }
    clamp(t2, e2) {
      return this.x = li(this.x, t2.x, e2.x), this.y = li(this.y, t2.y, e2.y), this.z = li(this.z, t2.z, e2.z), this;
    }
    clampScalar(t2, e2) {
      return this.x = li(this.x, t2, e2), this.y = li(this.y, t2, e2), this.z = li(this.z, t2, e2), this;
    }
    clampLength(t2, e2) {
      const i2 = this.length();
      return this.divideScalar(i2 || 1).multiplyScalar(li(i2, t2, e2));
    }
    floor() {
      return this.x = Math.floor(this.x), this.y = Math.floor(this.y), this.z = Math.floor(this.z), this;
    }
    ceil() {
      return this.x = Math.ceil(this.x), this.y = Math.ceil(this.y), this.z = Math.ceil(this.z), this;
    }
    round() {
      return this.x = Math.round(this.x), this.y = Math.round(this.y), this.z = Math.round(this.z), this;
    }
    roundToZero() {
      return this.x = Math.trunc(this.x), this.y = Math.trunc(this.y), this.z = Math.trunc(this.z), this;
    }
    negate() {
      return this.x = -this.x, this.y = -this.y, this.z = -this.z, this;
    }
    dot(t2) {
      return this.x * t2.x + this.y * t2.y + this.z * t2.z;
    }
    lengthSq() {
      return this.x * this.x + this.y * this.y + this.z * this.z;
    }
    length() {
      return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z);
    }
    manhattanLength() {
      return Math.abs(this.x) + Math.abs(this.y) + Math.abs(this.z);
    }
    normalize() {
      return this.divideScalar(this.length() || 1);
    }
    setLength(t2) {
      return this.normalize().multiplyScalar(t2);
    }
    lerp(t2, e2) {
      return this.x += (t2.x - this.x) * e2, this.y += (t2.y - this.y) * e2, this.z += (t2.z - this.z) * e2, this;
    }
    lerpVectors(t2, e2, i2) {
      return this.x = t2.x + (e2.x - t2.x) * i2, this.y = t2.y + (e2.y - t2.y) * i2, this.z = t2.z + (e2.z - t2.z) * i2, this;
    }
    cross(t2) {
      return this.crossVectors(this, t2);
    }
    crossVectors(t2, e2) {
      const i2 = t2.x, n2 = t2.y, r2 = t2.z, a2 = e2.x, s2 = e2.y, o2 = e2.z;
      return this.x = n2 * o2 - r2 * s2, this.y = r2 * a2 - i2 * o2, this.z = i2 * s2 - n2 * a2, this;
    }
    projectOnVector(t2) {
      const e2 = t2.lengthSq();
      if (0 === e2)
        return this.set(0, 0, 0);
      const i2 = t2.dot(this) / e2;
      return this.copy(t2).multiplyScalar(i2);
    }
    projectOnPlane(t2) {
      return mi.copy(this).projectOnVector(t2), this.sub(mi);
    }
    reflect(t2) {
      return this.sub(mi.copy(t2).multiplyScalar(2 * this.dot(t2)));
    }
    angleTo(t2) {
      const e2 = Math.sqrt(this.lengthSq() * t2.lengthSq());
      if (0 === e2)
        return Math.PI / 2;
      const i2 = this.dot(t2) / e2;
      return Math.acos(li(i2, -1, 1));
    }
    distanceTo(t2) {
      return Math.sqrt(this.distanceToSquared(t2));
    }
    distanceToSquared(t2) {
      const e2 = this.x - t2.x, i2 = this.y - t2.y, n2 = this.z - t2.z;
      return e2 * e2 + i2 * i2 + n2 * n2;
    }
    manhattanDistanceTo(t2) {
      return Math.abs(this.x - t2.x) + Math.abs(this.y - t2.y) + Math.abs(this.z - t2.z);
    }
    setFromSpherical(t2) {
      return this.setFromSphericalCoords(t2.radius, t2.phi, t2.theta);
    }
    setFromSphericalCoords(t2, e2, i2) {
      const n2 = Math.sin(e2) * t2;
      return this.x = n2 * Math.sin(i2), this.y = Math.cos(e2) * t2, this.z = n2 * Math.cos(i2), this;
    }
    setFromCylindrical(t2) {
      return this.setFromCylindricalCoords(t2.radius, t2.theta, t2.y);
    }
    setFromCylindricalCoords(t2, e2, i2) {
      return this.x = t2 * Math.sin(e2), this.y = i2, this.z = t2 * Math.cos(e2), this;
    }
    setFromMatrixPosition(t2) {
      const e2 = t2.elements;
      return this.x = e2[12], this.y = e2[13], this.z = e2[14], this;
    }
    setFromMatrixScale(t2) {
      const e2 = this.setFromMatrixColumn(t2, 0).length(), i2 = this.setFromMatrixColumn(t2, 1).length(), n2 = this.setFromMatrixColumn(t2, 2).length();
      return this.x = e2, this.y = i2, this.z = n2, this;
    }
    setFromMatrixColumn(t2, e2) {
      return this.fromArray(t2.elements, 4 * e2);
    }
    setFromMatrix3Column(t2, e2) {
      return this.fromArray(t2.elements, 3 * e2);
    }
    setFromEuler(t2) {
      return this.x = t2._x, this.y = t2._y, this.z = t2._z, this;
    }
    setFromColor(t2) {
      return this.x = t2.r, this.y = t2.g, this.z = t2.b, this;
    }
    equals(t2) {
      return t2.x === this.x && t2.y === this.y && t2.z === this.z;
    }
    fromArray(t2, e2 = 0) {
      return this.x = t2[e2], this.y = t2[e2 + 1], this.z = t2[e2 + 2], this;
    }
    toArray(t2 = [], e2 = 0) {
      return t2[e2] = this.x, t2[e2 + 1] = this.y, t2[e2 + 2] = this.z, t2;
    }
    fromBufferAttribute(t2, e2) {
      return this.x = t2.getX(e2), this.y = t2.getY(e2), this.z = t2.getZ(e2), this;
    }
    random() {
      return this.x = Math.random(), this.y = Math.random(), this.z = Math.random(), this;
    }
    randomDirection() {
      const t2 = Math.random() * Math.PI * 2, e2 = 2 * Math.random() - 1, i2 = Math.sqrt(1 - e2 * e2);
      return this.x = i2 * Math.cos(t2), this.y = e2, this.z = i2 * Math.sin(t2), this;
    }
    *[Symbol.iterator]() {
      yield this.x, yield this.y, yield this.z;
    }
  };
  var mi = new fi();
  var gi = new pi();
  var vi = class _vi {
    constructor(t2, e2, i2, n2, r2, a2, s2, o2, l2) {
      _vi.prototype.isMatrix3 = true, this.elements = [1, 0, 0, 0, 1, 0, 0, 0, 1], void 0 !== t2 && this.set(t2, e2, i2, n2, r2, a2, s2, o2, l2);
    }
    set(t2, e2, i2, n2, r2, a2, s2, o2, l2) {
      const c2 = this.elements;
      return c2[0] = t2, c2[1] = n2, c2[2] = s2, c2[3] = e2, c2[4] = r2, c2[5] = o2, c2[6] = i2, c2[7] = a2, c2[8] = l2, this;
    }
    identity() {
      return this.set(1, 0, 0, 0, 1, 0, 0, 0, 1), this;
    }
    copy(t2) {
      const e2 = this.elements, i2 = t2.elements;
      return e2[0] = i2[0], e2[1] = i2[1], e2[2] = i2[2], e2[3] = i2[3], e2[4] = i2[4], e2[5] = i2[5], e2[6] = i2[6], e2[7] = i2[7], e2[8] = i2[8], this;
    }
    extractBasis(t2, e2, i2) {
      return t2.setFromMatrix3Column(this, 0), e2.setFromMatrix3Column(this, 1), i2.setFromMatrix3Column(this, 2), this;
    }
    setFromMatrix4(t2) {
      const e2 = t2.elements;
      return this.set(e2[0], e2[4], e2[8], e2[1], e2[5], e2[9], e2[2], e2[6], e2[10]), this;
    }
    multiply(t2) {
      return this.multiplyMatrices(this, t2);
    }
    premultiply(t2) {
      return this.multiplyMatrices(t2, this);
    }
    multiplyMatrices(t2, e2) {
      const i2 = t2.elements, n2 = e2.elements, r2 = this.elements, a2 = i2[0], s2 = i2[3], o2 = i2[6], l2 = i2[1], c2 = i2[4], h2 = i2[7], d2 = i2[2], u2 = i2[5], p2 = i2[8], f3 = n2[0], m2 = n2[3], g2 = n2[6], v2 = n2[1], x2 = n2[4], y2 = n2[7], M2 = n2[2], _2 = n2[5], S2 = n2[8];
      return r2[0] = a2 * f3 + s2 * v2 + o2 * M2, r2[3] = a2 * m2 + s2 * x2 + o2 * _2, r2[6] = a2 * g2 + s2 * y2 + o2 * S2, r2[1] = l2 * f3 + c2 * v2 + h2 * M2, r2[4] = l2 * m2 + c2 * x2 + h2 * _2, r2[7] = l2 * g2 + c2 * y2 + h2 * S2, r2[2] = d2 * f3 + u2 * v2 + p2 * M2, r2[5] = d2 * m2 + u2 * x2 + p2 * _2, r2[8] = d2 * g2 + u2 * y2 + p2 * S2, this;
    }
    multiplyScalar(t2) {
      const e2 = this.elements;
      return e2[0] *= t2, e2[3] *= t2, e2[6] *= t2, e2[1] *= t2, e2[4] *= t2, e2[7] *= t2, e2[2] *= t2, e2[5] *= t2, e2[8] *= t2, this;
    }
    determinant() {
      const t2 = this.elements, e2 = t2[0], i2 = t2[1], n2 = t2[2], r2 = t2[3], a2 = t2[4], s2 = t2[5], o2 = t2[6], l2 = t2[7], c2 = t2[8];
      return e2 * a2 * c2 - e2 * s2 * l2 - i2 * r2 * c2 + i2 * s2 * o2 + n2 * r2 * l2 - n2 * a2 * o2;
    }
    invert() {
      const t2 = this.elements, e2 = t2[0], i2 = t2[1], n2 = t2[2], r2 = t2[3], a2 = t2[4], s2 = t2[5], o2 = t2[6], l2 = t2[7], c2 = t2[8], h2 = c2 * a2 - s2 * l2, d2 = s2 * o2 - c2 * r2, u2 = l2 * r2 - a2 * o2, p2 = e2 * h2 + i2 * d2 + n2 * u2;
      if (0 === p2)
        return this.set(0, 0, 0, 0, 0, 0, 0, 0, 0);
      const f3 = 1 / p2;
      return t2[0] = h2 * f3, t2[1] = (n2 * l2 - c2 * i2) * f3, t2[2] = (s2 * i2 - n2 * a2) * f3, t2[3] = d2 * f3, t2[4] = (c2 * e2 - n2 * o2) * f3, t2[5] = (n2 * r2 - s2 * e2) * f3, t2[6] = u2 * f3, t2[7] = (i2 * o2 - l2 * e2) * f3, t2[8] = (a2 * e2 - i2 * r2) * f3, this;
    }
    transpose() {
      let t2;
      const e2 = this.elements;
      return t2 = e2[1], e2[1] = e2[3], e2[3] = t2, t2 = e2[2], e2[2] = e2[6], e2[6] = t2, t2 = e2[5], e2[5] = e2[7], e2[7] = t2, this;
    }
    getNormalMatrix(t2) {
      return this.setFromMatrix4(t2).invert().transpose();
    }
    transposeIntoArray(t2) {
      const e2 = this.elements;
      return t2[0] = e2[0], t2[1] = e2[3], t2[2] = e2[6], t2[3] = e2[1], t2[4] = e2[4], t2[5] = e2[7], t2[6] = e2[2], t2[7] = e2[5], t2[8] = e2[8], this;
    }
    setUvTransform(t2, e2, i2, n2, r2, a2, s2) {
      const o2 = Math.cos(r2), l2 = Math.sin(r2);
      return this.set(i2 * o2, i2 * l2, -i2 * (o2 * a2 + l2 * s2) + a2 + t2, -n2 * l2, n2 * o2, -n2 * (-l2 * a2 + o2 * s2) + s2 + e2, 0, 0, 1), this;
    }
    scale(t2, e2) {
      return this.premultiply(xi.makeScale(t2, e2)), this;
    }
    rotate(t2) {
      return this.premultiply(xi.makeRotation(-t2)), this;
    }
    translate(t2, e2) {
      return this.premultiply(xi.makeTranslation(t2, e2)), this;
    }
    makeTranslation(t2, e2) {
      return t2.isVector2 ? this.set(1, 0, t2.x, 0, 1, t2.y, 0, 0, 1) : this.set(1, 0, t2, 0, 1, e2, 0, 0, 1), this;
    }
    makeRotation(t2) {
      const e2 = Math.cos(t2), i2 = Math.sin(t2);
      return this.set(e2, -i2, 0, i2, e2, 0, 0, 0, 1), this;
    }
    makeScale(t2, e2) {
      return this.set(t2, 0, 0, 0, e2, 0, 0, 0, 1), this;
    }
    equals(t2) {
      const e2 = this.elements, i2 = t2.elements;
      for (let n2 = 0; n2 < 9; n2++)
        if (e2[n2] !== i2[n2])
          return false;
      return true;
    }
    fromArray(t2, e2 = 0) {
      for (let i2 = 0; i2 < 9; i2++)
        this.elements[i2] = t2[i2 + e2];
      return this;
    }
    toArray(t2 = [], e2 = 0) {
      const i2 = this.elements;
      return t2[e2] = i2[0], t2[e2 + 1] = i2[1], t2[e2 + 2] = i2[2], t2[e2 + 3] = i2[3], t2[e2 + 4] = i2[4], t2[e2 + 5] = i2[5], t2[e2 + 6] = i2[6], t2[e2 + 7] = i2[7], t2[e2 + 8] = i2[8], t2;
    }
    clone() {
      return new this.constructor().fromArray(this.elements);
    }
  };
  var xi = new vi();
  function yi(t2) {
    for (let e2 = t2.length - 1; e2 >= 0; --e2)
      if (t2[e2] >= 65535)
        return true;
    return false;
  }
  function Mi(t2) {
    return document.createElementNS("http://www.w3.org/1999/xhtml", t2);
  }
  function _i() {
    const t2 = Mi("canvas");
    return t2.style.display = "block", t2;
  }
  var Si = {};
  function bi(t2) {
    t2 in Si || (Si[t2] = true, console.warn(t2));
  }
  var Ei = new vi().set(0.4123908, 0.3575843, 0.1804808, 0.212639, 0.7151687, 0.0721923, 0.0193308, 0.1191948, 0.9505322);
  var wi = new vi().set(3.2409699, -1.5373832, -0.4986108, -0.9692436, 1.8759675, 0.0415551, 0.0556301, -0.203977, 1.0569715);
  var Ti = (function() {
    const t2 = { enabled: true, workingColorSpace: ke, spaces: {}, convert: function(t3, e3, i3) {
      return false === this.enabled || e3 === i3 || !e3 || !i3 || (this.spaces[e3].transfer === He && (t3.r = Ai(t3.r), t3.g = Ai(t3.g), t3.b = Ai(t3.b)), this.spaces[e3].primaries !== this.spaces[i3].primaries && (t3.applyMatrix3(this.spaces[e3].toXYZ), t3.applyMatrix3(this.spaces[i3].fromXYZ)), this.spaces[i3].transfer === He && (t3.r = Ri(t3.r), t3.g = Ri(t3.g), t3.b = Ri(t3.b))), t3;
    }, workingToColorSpace: function(t3, e3) {
      return this.convert(t3, this.workingColorSpace, e3);
    }, colorSpaceToWorking: function(t3, e3) {
      return this.convert(t3, e3, this.workingColorSpace);
    }, getPrimaries: function(t3) {
      return this.spaces[t3].primaries;
    }, getTransfer: function(t3) {
      return t3 === Be ? Ve : this.spaces[t3].transfer;
    }, getLuminanceCoefficients: function(t3, e3 = this.workingColorSpace) {
      return t3.fromArray(this.spaces[e3].luminanceCoefficients);
    }, define: function(t3) {
      Object.assign(this.spaces, t3);
    }, _getMatrix: function(t3, e3, i3) {
      return t3.copy(this.spaces[e3].toXYZ).multiply(this.spaces[i3].fromXYZ);
    }, _getDrawingBufferColorSpace: function(t3) {
      return this.spaces[t3].outputColorSpaceConfig.drawingBufferColorSpace;
    }, _getUnpackColorSpace: function(t3 = this.workingColorSpace) {
      return this.spaces[t3].workingColorSpaceConfig.unpackColorSpace;
    }, fromWorkingColorSpace: function(e3, i3) {
      return bi("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."), t2.workingToColorSpace(e3, i3);
    }, toWorkingColorSpace: function(e3, i3) {
      return bi("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."), t2.colorSpaceToWorking(e3, i3);
    } }, e2 = [0.64, 0.33, 0.3, 0.6, 0.15, 0.06], i2 = [0.2126, 0.7152, 0.0722], n2 = [0.3127, 0.329];
    return t2.define({ [ke]: { primaries: e2, whitePoint: n2, transfer: Ve, toXYZ: Ei, fromXYZ: wi, luminanceCoefficients: i2, workingColorSpaceConfig: { unpackColorSpace: ze }, outputColorSpaceConfig: { drawingBufferColorSpace: ze } }, [ze]: { primaries: e2, whitePoint: n2, transfer: He, toXYZ: Ei, fromXYZ: wi, luminanceCoefficients: i2, outputColorSpaceConfig: { drawingBufferColorSpace: ze } } }), t2;
  })();
  function Ai(t2) {
    return t2 < 0.04045 ? 0.0773993808 * t2 : Math.pow(0.9478672986 * t2 + 0.0521327014, 2.4);
  }
  function Ri(t2) {
    return t2 < 31308e-7 ? 12.92 * t2 : 1.055 * Math.pow(t2, 0.41666) - 0.055;
  }
  var Ci;
  var Pi = class {
    static getDataURL(t2, e2 = "image/png") {
      if (/^data:/i.test(t2.src) || typeof HTMLCanvasElement > "u")
        return t2.src;
      let i2;
      if (t2 instanceof HTMLCanvasElement)
        i2 = t2;
      else {
        void 0 === Ci && (Ci = Mi("canvas")), Ci.width = t2.width, Ci.height = t2.height;
        const e3 = Ci.getContext("2d");
        t2 instanceof ImageData ? e3.putImageData(t2, 0, 0) : e3.drawImage(t2, 0, 0, t2.width, t2.height), i2 = Ci;
      }
      return i2.toDataURL(e2);
    }
    static sRGBToLinear(t2) {
      if (typeof HTMLImageElement < "u" && t2 instanceof HTMLImageElement || typeof HTMLCanvasElement < "u" && t2 instanceof HTMLCanvasElement || typeof ImageBitmap < "u" && t2 instanceof ImageBitmap) {
        const e2 = Mi("canvas");
        e2.width = t2.width, e2.height = t2.height;
        const i2 = e2.getContext("2d");
        i2.drawImage(t2, 0, 0, t2.width, t2.height);
        const n2 = i2.getImageData(0, 0, t2.width, t2.height), r2 = n2.data;
        for (let t3 = 0; t3 < r2.length; t3++)
          r2[t3] = 255 * Ai(r2[t3] / 255);
        return i2.putImageData(n2, 0, 0), e2;
      }
      if (t2.data) {
        const e2 = t2.data.slice(0);
        for (let t3 = 0; t3 < e2.length; t3++)
          e2[t3] = e2 instanceof Uint8Array || e2 instanceof Uint8ClampedArray ? Math.floor(255 * Ai(e2[t3] / 255)) : Ai(e2[t3]);
        return { data: e2, width: t2.width, height: t2.height };
      }
      return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."), t2;
    }
  };
  var Li = 0;
  var Ii = class {
    constructor(t2 = null) {
      this.isSource = true, Object.defineProperty(this, "id", { value: Li++ }), this.uuid = oi(), this.data = t2, this.dataReady = true, this.version = 0;
    }
    getSize(t2) {
      const e2 = this.data;
      return e2 instanceof HTMLVideoElement ? t2.set(e2.videoWidth, e2.videoHeight, 0) : e2 instanceof VideoFrame ? t2.set(e2.displayHeight, e2.displayWidth, 0) : null !== e2 ? t2.set(e2.width, e2.height, e2.depth || 0) : t2.set(0, 0, 0), t2;
    }
    set needsUpdate(t2) {
      true === t2 && this.version++;
    }
    toJSON(t2) {
      const e2 = void 0 === t2 || "string" == typeof t2;
      if (!e2 && void 0 !== t2.images[this.uuid])
        return t2.images[this.uuid];
      const i2 = { uuid: this.uuid, url: "" }, n2 = this.data;
      if (null !== n2) {
        let t3;
        if (Array.isArray(n2)) {
          t3 = [];
          for (let e3 = 0, i3 = n2.length; e3 < i3; e3++)
            t3.push(Ui(n2[e3].isDataTexture ? n2[e3].image : n2[e3]));
        } else
          t3 = Ui(n2);
        i2.url = t3;
      }
      return e2 || (t2.images[this.uuid] = i2), i2;
    }
  };
  function Ui(t2) {
    return typeof HTMLImageElement < "u" && t2 instanceof HTMLImageElement || typeof HTMLCanvasElement < "u" && t2 instanceof HTMLCanvasElement || typeof ImageBitmap < "u" && t2 instanceof ImageBitmap ? Pi.getDataURL(t2) : t2.data ? { data: Array.from(t2.data), width: t2.width, height: t2.height, type: t2.data.constructor.name } : (console.warn("THREE.Texture: Unable to serialize Texture."), {});
  }
  var Di = 0;
  var Ni = new fi();
  var Oi = class _Oi extends ni {
    constructor(t2 = _Oi.DEFAULT_IMAGE, e2 = _Oi.DEFAULT_MAPPING, i2 = Bt, n2 = Bt, r2 = Gt, a2 = Xt, s2 = ee, o2 = jt, l2 = _Oi.DEFAULT_ANISOTROPY, c2 = "") {
      super(), this.isTexture = true, Object.defineProperty(this, "id", { value: Di++ }), this.uuid = oi(), this.name = "", this.source = new Ii(t2), this.mipmaps = [], this.mapping = e2, this.channel = 0, this.wrapS = i2, this.wrapT = n2, this.magFilter = r2, this.minFilter = a2, this.anisotropy = l2, this.format = s2, this.internalFormat = null, this.type = o2, this.offset = new ui(0, 0), this.repeat = new ui(1, 1), this.center = new ui(0, 0), this.rotation = 0, this.matrixAutoUpdate = true, this.matrix = new vi(), this.generateMipmaps = true, this.premultiplyAlpha = false, this.flipY = true, this.unpackAlignment = 4, this.colorSpace = c2, this.userData = {}, this.updateRanges = [], this.version = 0, this.onUpdate = null, this.renderTarget = null, this.isRenderTargetTexture = false, this.isArrayTexture = !!(t2 && t2.depth && t2.depth > 1), this.pmremVersion = 0;
    }
    get width() {
      return this.source.getSize(Ni).x;
    }
    get height() {
      return this.source.getSize(Ni).y;
    }
    get depth() {
      return this.source.getSize(Ni).z;
    }
    get image() {
      return this.source.data;
    }
    set image(t2 = null) {
      this.source.data = t2;
    }
    updateMatrix() {
      this.matrix.setUvTransform(this.offset.x, this.offset.y, this.repeat.x, this.repeat.y, this.rotation, this.center.x, this.center.y);
    }
    addUpdateRange(t2, e2) {
      this.updateRanges.push({ start: t2, count: e2 });
    }
    clearUpdateRanges() {
      this.updateRanges.length = 0;
    }
    clone() {
      return new this.constructor().copy(this);
    }
    copy(t2) {
      return this.name = t2.name, this.source = t2.source, this.mipmaps = t2.mipmaps.slice(0), this.mapping = t2.mapping, this.channel = t2.channel, this.wrapS = t2.wrapS, this.wrapT = t2.wrapT, this.magFilter = t2.magFilter, this.minFilter = t2.minFilter, this.anisotropy = t2.anisotropy, this.format = t2.format, this.internalFormat = t2.internalFormat, this.type = t2.type, this.offset.copy(t2.offset), this.repeat.copy(t2.repeat), this.center.copy(t2.center), this.rotation = t2.rotation, this.matrixAutoUpdate = t2.matrixAutoUpdate, this.matrix.copy(t2.matrix), this.generateMipmaps = t2.generateMipmaps, this.premultiplyAlpha = t2.premultiplyAlpha, this.flipY = t2.flipY, this.unpackAlignment = t2.unpackAlignment, this.colorSpace = t2.colorSpace, this.renderTarget = t2.renderTarget, this.isRenderTargetTexture = t2.isRenderTargetTexture, this.isArrayTexture = t2.isArrayTexture, this.userData = JSON.parse(JSON.stringify(t2.userData)), this.needsUpdate = true, this;
    }
    setValues(t2) {
      for (const e2 in t2) {
        const i2 = t2[e2];
        if (void 0 === i2) {
          console.warn(`THREE.Texture.setValues(): parameter '${e2}' has value of undefined.`);
          continue;
        }
        const n2 = this[e2];
        void 0 !== n2 ? n2 && i2 && n2.isVector2 && i2.isVector2 || n2 && i2 && n2.isVector3 && i2.isVector3 || n2 && i2 && n2.isMatrix3 && i2.isMatrix3 ? n2.copy(i2) : this[e2] = i2 : console.warn(`THREE.Texture.setValues(): property '${e2}' does not exist.`);
      }
    }
    toJSON(t2) {
      const e2 = void 0 === t2 || "string" == typeof t2;
      if (!e2 && void 0 !== t2.textures[this.uuid])
        return t2.textures[this.uuid];
      const i2 = { metadata: { version: 4.7, type: "Texture", generator: "Texture.toJSON" }, uuid: this.uuid, name: this.name, image: this.source.toJSON(t2).uuid, mapping: this.mapping, channel: this.channel, repeat: [this.repeat.x, this.repeat.y], offset: [this.offset.x, this.offset.y], center: [this.center.x, this.center.y], rotation: this.rotation, wrap: [this.wrapS, this.wrapT], format: this.format, internalFormat: this.internalFormat, type: this.type, colorSpace: this.colorSpace, minFilter: this.minFilter, magFilter: this.magFilter, anisotropy: this.anisotropy, flipY: this.flipY, generateMipmaps: this.generateMipmaps, premultiplyAlpha: this.premultiplyAlpha, unpackAlignment: this.unpackAlignment };
      return Object.keys(this.userData).length > 0 && (i2.userData = this.userData), e2 || (t2.textures[this.uuid] = i2), i2;
    }
    dispose() {
      this.dispatchEvent({ type: "dispose" });
    }
    transformUv(t2) {
      if (300 !== this.mapping)
        return t2;
      if (t2.applyMatrix3(this.matrix), t2.x < 0 || t2.x > 1)
        switch (this.wrapS) {
          case Ft:
            t2.x = t2.x - Math.floor(t2.x);
            break;
          case Bt:
            t2.x = t2.x < 0 ? 0 : 1;
            break;
          case zt:
            t2.x = 1 === Math.abs(Math.floor(t2.x) % 2) ? Math.ceil(t2.x) - t2.x : t2.x - Math.floor(t2.x);
        }
      if (t2.y < 0 || t2.y > 1)
        switch (this.wrapT) {
          case Ft:
            t2.y = t2.y - Math.floor(t2.y);
            break;
          case Bt:
            t2.y = t2.y < 0 ? 0 : 1;
            break;
          case zt:
            t2.y = 1 === Math.abs(Math.floor(t2.y) % 2) ? Math.ceil(t2.y) - t2.y : t2.y - Math.floor(t2.y);
        }
      return this.flipY && (t2.y = 1 - t2.y), t2;
    }
    set needsUpdate(t2) {
      true === t2 && (this.version++, this.source.needsUpdate = true);
    }
    set needsPMREMUpdate(t2) {
      true === t2 && this.pmremVersion++;
    }
  };
  Oi.DEFAULT_IMAGE = null, Oi.DEFAULT_MAPPING = 300, Oi.DEFAULT_ANISOTROPY = 1;
  var Fi = class _Fi {
    constructor(t2 = 0, e2 = 0, i2 = 0, n2 = 1) {
      _Fi.prototype.isVector4 = true, this.x = t2, this.y = e2, this.z = i2, this.w = n2;
    }
    get width() {
      return this.z;
    }
    set width(t2) {
      this.z = t2;
    }
    get height() {
      return this.w;
    }
    set height(t2) {
      this.w = t2;
    }
    set(t2, e2, i2, n2) {
      return this.x = t2, this.y = e2, this.z = i2, this.w = n2, this;
    }
    setScalar(t2) {
      return this.x = t2, this.y = t2, this.z = t2, this.w = t2, this;
    }
    setX(t2) {
      return this.x = t2, this;
    }
    setY(t2) {
      return this.y = t2, this;
    }
    setZ(t2) {
      return this.z = t2, this;
    }
    setW(t2) {
      return this.w = t2, this;
    }
    setComponent(t2, e2) {
      switch (t2) {
        case 0:
          this.x = e2;
          break;
        case 1:
          this.y = e2;
          break;
        case 2:
          this.z = e2;
          break;
        case 3:
          this.w = e2;
          break;
        default:
          throw new Error("index is out of range: " + t2);
      }
      return this;
    }
    getComponent(t2) {
      switch (t2) {
        case 0:
          return this.x;
        case 1:
          return this.y;
        case 2:
          return this.z;
        case 3:
          return this.w;
        default:
          throw new Error("index is out of range: " + t2);
      }
    }
    clone() {
      return new this.constructor(this.x, this.y, this.z, this.w);
    }
    copy(t2) {
      return this.x = t2.x, this.y = t2.y, this.z = t2.z, this.w = void 0 !== t2.w ? t2.w : 1, this;
    }
    add(t2) {
      return this.x += t2.x, this.y += t2.y, this.z += t2.z, this.w += t2.w, this;
    }
    addScalar(t2) {
      return this.x += t2, this.y += t2, this.z += t2, this.w += t2, this;
    }
    addVectors(t2, e2) {
      return this.x = t2.x + e2.x, this.y = t2.y + e2.y, this.z = t2.z + e2.z, this.w = t2.w + e2.w, this;
    }
    addScaledVector(t2, e2) {
      return this.x += t2.x * e2, this.y += t2.y * e2, this.z += t2.z * e2, this.w += t2.w * e2, this;
    }
    sub(t2) {
      return this.x -= t2.x, this.y -= t2.y, this.z -= t2.z, this.w -= t2.w, this;
    }
    subScalar(t2) {
      return this.x -= t2, this.y -= t2, this.z -= t2, this.w -= t2, this;
    }
    subVectors(t2, e2) {
      return this.x = t2.x - e2.x, this.y = t2.y - e2.y, this.z = t2.z - e2.z, this.w = t2.w - e2.w, this;
    }
    multiply(t2) {
      return this.x *= t2.x, this.y *= t2.y, this.z *= t2.z, this.w *= t2.w, this;
    }
    multiplyScalar(t2) {
      return this.x *= t2, this.y *= t2, this.z *= t2, this.w *= t2, this;
    }
    applyMatrix4(t2) {
      const e2 = this.x, i2 = this.y, n2 = this.z, r2 = this.w, a2 = t2.elements;
      return this.x = a2[0] * e2 + a2[4] * i2 + a2[8] * n2 + a2[12] * r2, this.y = a2[1] * e2 + a2[5] * i2 + a2[9] * n2 + a2[13] * r2, this.z = a2[2] * e2 + a2[6] * i2 + a2[10] * n2 + a2[14] * r2, this.w = a2[3] * e2 + a2[7] * i2 + a2[11] * n2 + a2[15] * r2, this;
    }
    divide(t2) {
      return this.x /= t2.x, this.y /= t2.y, this.z /= t2.z, this.w /= t2.w, this;
    }
    divideScalar(t2) {
      return this.multiplyScalar(1 / t2);
    }
    setAxisAngleFromQuaternion(t2) {
      this.w = 2 * Math.acos(t2.w);
      const e2 = Math.sqrt(1 - t2.w * t2.w);
      return e2 < 1e-4 ? (this.x = 1, this.y = 0, this.z = 0) : (this.x = t2.x / e2, this.y = t2.y / e2, this.z = t2.z / e2), this;
    }
    setAxisAngleFromRotationMatrix(t2) {
      let e2, i2, n2, r2;
      const a2 = t2.elements, s2 = a2[0], o2 = a2[4], l2 = a2[8], c2 = a2[1], h2 = a2[5], d2 = a2[9], u2 = a2[2], p2 = a2[6], f3 = a2[10];
      if (Math.abs(o2 - c2) < 0.01 && Math.abs(l2 - u2) < 0.01 && Math.abs(d2 - p2) < 0.01) {
        if (Math.abs(o2 + c2) < 0.1 && Math.abs(l2 + u2) < 0.1 && Math.abs(d2 + p2) < 0.1 && Math.abs(s2 + h2 + f3 - 3) < 0.1)
          return this.set(1, 0, 0, 0), this;
        e2 = Math.PI;
        const t3 = (s2 + 1) / 2, a3 = (h2 + 1) / 2, m3 = (f3 + 1) / 2, g2 = (o2 + c2) / 4, v2 = (l2 + u2) / 4, x2 = (d2 + p2) / 4;
        return t3 > a3 && t3 > m3 ? t3 < 0.01 ? (i2 = 0, n2 = 0.707106781, r2 = 0.707106781) : (i2 = Math.sqrt(t3), n2 = g2 / i2, r2 = v2 / i2) : a3 > m3 ? a3 < 0.01 ? (i2 = 0.707106781, n2 = 0, r2 = 0.707106781) : (n2 = Math.sqrt(a3), i2 = g2 / n2, r2 = x2 / n2) : m3 < 0.01 ? (i2 = 0.707106781, n2 = 0.707106781, r2 = 0) : (r2 = Math.sqrt(m3), i2 = v2 / r2, n2 = x2 / r2), this.set(i2, n2, r2, e2), this;
      }
      let m2 = Math.sqrt((p2 - d2) * (p2 - d2) + (l2 - u2) * (l2 - u2) + (c2 - o2) * (c2 - o2));
      return Math.abs(m2) < 1e-3 && (m2 = 1), this.x = (p2 - d2) / m2, this.y = (l2 - u2) / m2, this.z = (c2 - o2) / m2, this.w = Math.acos((s2 + h2 + f3 - 1) / 2), this;
    }
    setFromMatrixPosition(t2) {
      const e2 = t2.elements;
      return this.x = e2[12], this.y = e2[13], this.z = e2[14], this.w = e2[15], this;
    }
    min(t2) {
      return this.x = Math.min(this.x, t2.x), this.y = Math.min(this.y, t2.y), this.z = Math.min(this.z, t2.z), this.w = Math.min(this.w, t2.w), this;
    }
    max(t2) {
      return this.x = Math.max(this.x, t2.x), this.y = Math.max(this.y, t2.y), this.z = Math.max(this.z, t2.z), this.w = Math.max(this.w, t2.w), this;
    }
    clamp(t2, e2) {
      return this.x = li(this.x, t2.x, e2.x), this.y = li(this.y, t2.y, e2.y), this.z = li(this.z, t2.z, e2.z), this.w = li(this.w, t2.w, e2.w), this;
    }
    clampScalar(t2, e2) {
      return this.x = li(this.x, t2, e2), this.y = li(this.y, t2, e2), this.z = li(this.z, t2, e2), this.w = li(this.w, t2, e2), this;
    }
    clampLength(t2, e2) {
      const i2 = this.length();
      return this.divideScalar(i2 || 1).multiplyScalar(li(i2, t2, e2));
    }
    floor() {
      return this.x = Math.floor(this.x), this.y = Math.floor(this.y), this.z = Math.floor(this.z), this.w = Math.floor(this.w), this;
    }
    ceil() {
      return this.x = Math.ceil(this.x), this.y = Math.ceil(this.y), this.z = Math.ceil(this.z), this.w = Math.ceil(this.w), this;
    }
    round() {
      return this.x = Math.round(this.x), this.y = Math.round(this.y), this.z = Math.round(this.z), this.w = Math.round(this.w), this;
    }
    roundToZero() {
      return this.x = Math.trunc(this.x), this.y = Math.trunc(this.y), this.z = Math.trunc(this.z), this.w = Math.trunc(this.w), this;
    }
    negate() {
      return this.x = -this.x, this.y = -this.y, this.z = -this.z, this.w = -this.w, this;
    }
    dot(t2) {
      return this.x * t2.x + this.y * t2.y + this.z * t2.z + this.w * t2.w;
    }
    lengthSq() {
      return this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w;
    }
    length() {
      return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w);
    }
    manhattanLength() {
      return Math.abs(this.x) + Math.abs(this.y) + Math.abs(this.z) + Math.abs(this.w);
    }
    normalize() {
      return this.divideScalar(this.length() || 1);
    }
    setLength(t2) {
      return this.normalize().multiplyScalar(t2);
    }
    lerp(t2, e2) {
      return this.x += (t2.x - this.x) * e2, this.y += (t2.y - this.y) * e2, this.z += (t2.z - this.z) * e2, this.w += (t2.w - this.w) * e2, this;
    }
    lerpVectors(t2, e2, i2) {
      return this.x = t2.x + (e2.x - t2.x) * i2, this.y = t2.y + (e2.y - t2.y) * i2, this.z = t2.z + (e2.z - t2.z) * i2, this.w = t2.w + (e2.w - t2.w) * i2, this;
    }
    equals(t2) {
      return t2.x === this.x && t2.y === this.y && t2.z === this.z && t2.w === this.w;
    }
    fromArray(t2, e2 = 0) {
      return this.x = t2[e2], this.y = t2[e2 + 1], this.z = t2[e2 + 2], this.w = t2[e2 + 3], this;
    }
    toArray(t2 = [], e2 = 0) {
      return t2[e2] = this.x, t2[e2 + 1] = this.y, t2[e2 + 2] = this.z, t2[e2 + 3] = this.w, t2;
    }
    fromBufferAttribute(t2, e2) {
      return this.x = t2.getX(e2), this.y = t2.getY(e2), this.z = t2.getZ(e2), this.w = t2.getW(e2), this;
    }
    random() {
      return this.x = Math.random(), this.y = Math.random(), this.z = Math.random(), this.w = Math.random(), this;
    }
    *[Symbol.iterator]() {
      yield this.x, yield this.y, yield this.z, yield this.w;
    }
  };
  var Bi = class extends ni {
    constructor(t2 = 1, e2 = 1, i2 = {}) {
      super(), i2 = Object.assign({ generateMipmaps: false, internalFormat: null, minFilter: Gt, depthBuffer: true, stencilBuffer: false, resolveDepthBuffer: true, resolveStencilBuffer: true, depthTexture: null, samples: 0, count: 1, depth: 1, multiview: false }, i2), this.isRenderTarget = true, this.width = t2, this.height = e2, this.depth = i2.depth, this.scissor = new Fi(0, 0, t2, e2), this.scissorTest = false, this.viewport = new Fi(0, 0, t2, e2);
      const n2 = new Oi({ width: t2, height: e2, depth: i2.depth });
      this.textures = [];
      const r2 = i2.count;
      for (let a2 = 0; a2 < r2; a2++)
        this.textures[a2] = n2.clone(), this.textures[a2].isRenderTargetTexture = true, this.textures[a2].renderTarget = this;
      this._setTextureOptions(i2), this.depthBuffer = i2.depthBuffer, this.stencilBuffer = i2.stencilBuffer, this.resolveDepthBuffer = i2.resolveDepthBuffer, this.resolveStencilBuffer = i2.resolveStencilBuffer, this._depthTexture = null, this.depthTexture = i2.depthTexture, this.samples = i2.samples, this.multiview = i2.multiview;
    }
    _setTextureOptions(t2 = {}) {
      const e2 = { minFilter: Gt, generateMipmaps: false, flipY: false, internalFormat: null };
      void 0 !== t2.mapping && (e2.mapping = t2.mapping), void 0 !== t2.wrapS && (e2.wrapS = t2.wrapS), void 0 !== t2.wrapT && (e2.wrapT = t2.wrapT), void 0 !== t2.wrapR && (e2.wrapR = t2.wrapR), void 0 !== t2.magFilter && (e2.magFilter = t2.magFilter), void 0 !== t2.minFilter && (e2.minFilter = t2.minFilter), void 0 !== t2.format && (e2.format = t2.format), void 0 !== t2.type && (e2.type = t2.type), void 0 !== t2.anisotropy && (e2.anisotropy = t2.anisotropy), void 0 !== t2.colorSpace && (e2.colorSpace = t2.colorSpace), void 0 !== t2.flipY && (e2.flipY = t2.flipY), void 0 !== t2.generateMipmaps && (e2.generateMipmaps = t2.generateMipmaps), void 0 !== t2.internalFormat && (e2.internalFormat = t2.internalFormat);
      for (let i2 = 0; i2 < this.textures.length; i2++)
        this.textures[i2].setValues(e2);
    }
    get texture() {
      return this.textures[0];
    }
    set texture(t2) {
      this.textures[0] = t2;
    }
    set depthTexture(t2) {
      null !== this._depthTexture && (this._depthTexture.renderTarget = null), null !== t2 && (t2.renderTarget = this), this._depthTexture = t2;
    }
    get depthTexture() {
      return this._depthTexture;
    }
    setSize(t2, e2, i2 = 1) {
      if (this.width !== t2 || this.height !== e2 || this.depth !== i2) {
        this.width = t2, this.height = e2, this.depth = i2;
        for (let n2 = 0, r2 = this.textures.length; n2 < r2; n2++)
          this.textures[n2].image.width = t2, this.textures[n2].image.height = e2, this.textures[n2].image.depth = i2, this.textures[n2].isArrayTexture = this.textures[n2].image.depth > 1;
        this.dispose();
      }
      this.viewport.set(0, 0, t2, e2), this.scissor.set(0, 0, t2, e2);
    }
    clone() {
      return new this.constructor().copy(this);
    }
    copy(t2) {
      this.width = t2.width, this.height = t2.height, this.depth = t2.depth, this.scissor.copy(t2.scissor), this.scissorTest = t2.scissorTest, this.viewport.copy(t2.viewport), this.textures.length = 0;
      for (let e2 = 0, i2 = t2.textures.length; e2 < i2; e2++) {
        this.textures[e2] = t2.textures[e2].clone(), this.textures[e2].isRenderTargetTexture = true, this.textures[e2].renderTarget = this;
        const i3 = Object.assign({}, t2.textures[e2].image);
        this.textures[e2].source = new Ii(i3);
      }
      return this.depthBuffer = t2.depthBuffer, this.stencilBuffer = t2.stencilBuffer, this.resolveDepthBuffer = t2.resolveDepthBuffer, this.resolveStencilBuffer = t2.resolveStencilBuffer, null !== t2.depthTexture && (this.depthTexture = t2.depthTexture.clone()), this.samples = t2.samples, this;
    }
    dispose() {
      this.dispatchEvent({ type: "dispose" });
    }
  };
  var zi = class extends Bi {
    constructor(t2 = 1, e2 = 1, i2 = {}) {
      super(t2, e2, i2), this.isWebGLRenderTarget = true;
    }
  };
  var ki = class extends Oi {
    constructor(t2 = null, e2 = 1, i2 = 1, n2 = 1) {
      super(null), this.isDataArrayTexture = true, this.image = { data: t2, width: e2, height: i2, depth: n2 }, this.magFilter = kt, this.minFilter = kt, this.wrapR = Bt, this.generateMipmaps = false, this.flipY = false, this.unpackAlignment = 1, this.layerUpdates = /* @__PURE__ */ new Set();
    }
    addLayerUpdate(t2) {
      this.layerUpdates.add(t2);
    }
    clearLayerUpdates() {
      this.layerUpdates.clear();
    }
  };
  var Vi = class {
    constructor(t2 = new fi(1 / 0, 1 / 0, 1 / 0), e2 = new fi(-1 / 0, -1 / 0, -1 / 0)) {
      this.isBox3 = true, this.min = t2, this.max = e2;
    }
    set(t2, e2) {
      return this.min.copy(t2), this.max.copy(e2), this;
    }
    setFromArray(t2) {
      this.makeEmpty();
      for (let e2 = 0, i2 = t2.length; e2 < i2; e2 += 3)
        this.expandByPoint(Gi.fromArray(t2, e2));
      return this;
    }
    setFromBufferAttribute(t2) {
      this.makeEmpty();
      for (let e2 = 0, i2 = t2.count; e2 < i2; e2++)
        this.expandByPoint(Gi.fromBufferAttribute(t2, e2));
      return this;
    }
    setFromPoints(t2) {
      this.makeEmpty();
      for (let e2 = 0, i2 = t2.length; e2 < i2; e2++)
        this.expandByPoint(t2[e2]);
      return this;
    }
    setFromCenterAndSize(t2, e2) {
      const i2 = Gi.copy(e2).multiplyScalar(0.5);
      return this.min.copy(t2).sub(i2), this.max.copy(t2).add(i2), this;
    }
    setFromObject(t2, e2 = false) {
      return this.makeEmpty(), this.expandByObject(t2, e2);
    }
    clone() {
      return new this.constructor().copy(this);
    }
    copy(t2) {
      return this.min.copy(t2.min), this.max.copy(t2.max), this;
    }
    makeEmpty() {
      return this.min.x = this.min.y = this.min.z = 1 / 0, this.max.x = this.max.y = this.max.z = -1 / 0, this;
    }
    isEmpty() {
      return this.max.x < this.min.x || this.max.y < this.min.y || this.max.z < this.min.z;
    }
    getCenter(t2) {
      return this.isEmpty() ? t2.set(0, 0, 0) : t2.addVectors(this.min, this.max).multiplyScalar(0.5);
    }
    getSize(t2) {
      return this.isEmpty() ? t2.set(0, 0, 0) : t2.subVectors(this.max, this.min);
    }
    expandByPoint(t2) {
      return this.min.min(t2), this.max.max(t2), this;
    }
    expandByVector(t2) {
      return this.min.sub(t2), this.max.add(t2), this;
    }
    expandByScalar(t2) {
      return this.min.addScalar(-t2), this.max.addScalar(t2), this;
    }
    expandByObject(t2, e2 = false) {
      t2.updateWorldMatrix(false, false);
      const i2 = t2.geometry;
      if (void 0 !== i2) {
        const n3 = i2.getAttribute("position");
        if (true === e2 && void 0 !== n3 && true !== t2.isInstancedMesh)
          for (let e3 = 0, i3 = n3.count; e3 < i3; e3++)
            true === t2.isMesh ? t2.getVertexPosition(e3, Gi) : Gi.fromBufferAttribute(n3, e3), Gi.applyMatrix4(t2.matrixWorld), this.expandByPoint(Gi);
        else
          void 0 !== t2.boundingBox ? (null === t2.boundingBox && t2.computeBoundingBox(), Wi.copy(t2.boundingBox)) : (null === i2.boundingBox && i2.computeBoundingBox(), Wi.copy(i2.boundingBox)), Wi.applyMatrix4(t2.matrixWorld), this.union(Wi);
      }
      const n2 = t2.children;
      for (let r2 = 0, a2 = n2.length; r2 < a2; r2++)
        this.expandByObject(n2[r2], e2);
      return this;
    }
    containsPoint(t2) {
      return t2.x >= this.min.x && t2.x <= this.max.x && t2.y >= this.min.y && t2.y <= this.max.y && t2.z >= this.min.z && t2.z <= this.max.z;
    }
    containsBox(t2) {
      return this.min.x <= t2.min.x && t2.max.x <= this.max.x && this.min.y <= t2.min.y && t2.max.y <= this.max.y && this.min.z <= t2.min.z && t2.max.z <= this.max.z;
    }
    getParameter(t2, e2) {
      return e2.set((t2.x - this.min.x) / (this.max.x - this.min.x), (t2.y - this.min.y) / (this.max.y - this.min.y), (t2.z - this.min.z) / (this.max.z - this.min.z));
    }
    intersectsBox(t2) {
      return t2.max.x >= this.min.x && t2.min.x <= this.max.x && t2.max.y >= this.min.y && t2.min.y <= this.max.y && t2.max.z >= this.min.z && t2.min.z <= this.max.z;
    }
    intersectsSphere(t2) {
      return this.clampPoint(t2.center, Gi), Gi.distanceToSquared(t2.center) <= t2.radius * t2.radius;
    }
    intersectsPlane(t2) {
      let e2, i2;
      return t2.normal.x > 0 ? (e2 = t2.normal.x * this.min.x, i2 = t2.normal.x * this.max.x) : (e2 = t2.normal.x * this.max.x, i2 = t2.normal.x * this.min.x), t2.normal.y > 0 ? (e2 += t2.normal.y * this.min.y, i2 += t2.normal.y * this.max.y) : (e2 += t2.normal.y * this.max.y, i2 += t2.normal.y * this.min.y), t2.normal.z > 0 ? (e2 += t2.normal.z * this.min.z, i2 += t2.normal.z * this.max.z) : (e2 += t2.normal.z * this.max.z, i2 += t2.normal.z * this.min.z), e2 <= -t2.constant && i2 >= -t2.constant;
    }
    intersectsTriangle(t2) {
      if (this.isEmpty())
        return false;
      this.getCenter(Qi), Ji.subVectors(this.max, Qi), Xi.subVectors(t2.a, Qi), ji.subVectors(t2.b, Qi), Yi.subVectors(t2.c, Qi), qi.subVectors(ji, Xi), Ki.subVectors(Yi, ji), Zi.subVectors(Xi, Yi);
      let e2 = [0, -qi.z, qi.y, 0, -Ki.z, Ki.y, 0, -Zi.z, Zi.y, qi.z, 0, -qi.x, Ki.z, 0, -Ki.x, Zi.z, 0, -Zi.x, -qi.y, qi.x, 0, -Ki.y, Ki.x, 0, -Zi.y, Zi.x, 0];
      return !(!en(e2, Xi, ji, Yi, Ji) || (e2 = [1, 0, 0, 0, 1, 0, 0, 0, 1], !en(e2, Xi, ji, Yi, Ji))) && ($i.crossVectors(qi, Ki), e2 = [$i.x, $i.y, $i.z], en(e2, Xi, ji, Yi, Ji));
    }
    clampPoint(t2, e2) {
      return e2.copy(t2).clamp(this.min, this.max);
    }
    distanceToPoint(t2) {
      return this.clampPoint(t2, Gi).distanceTo(t2);
    }
    getBoundingSphere(t2) {
      return this.isEmpty() ? t2.makeEmpty() : (this.getCenter(t2.center), t2.radius = 0.5 * this.getSize(Gi).length()), t2;
    }
    intersect(t2) {
      return this.min.max(t2.min), this.max.min(t2.max), this.isEmpty() && this.makeEmpty(), this;
    }
    union(t2) {
      return this.min.min(t2.min), this.max.max(t2.max), this;
    }
    applyMatrix4(t2) {
      return this.isEmpty() || (Hi[0].set(this.min.x, this.min.y, this.min.z).applyMatrix4(t2), Hi[1].set(this.min.x, this.min.y, this.max.z).applyMatrix4(t2), Hi[2].set(this.min.x, this.max.y, this.min.z).applyMatrix4(t2), Hi[3].set(this.min.x, this.max.y, this.max.z).applyMatrix4(t2), Hi[4].set(this.max.x, this.min.y, this.min.z).applyMatrix4(t2), Hi[5].set(this.max.x, this.min.y, this.max.z).applyMatrix4(t2), Hi[6].set(this.max.x, this.max.y, this.min.z).applyMatrix4(t2), Hi[7].set(this.max.x, this.max.y, this.max.z).applyMatrix4(t2), this.setFromPoints(Hi)), this;
    }
    translate(t2) {
      return this.min.add(t2), this.max.add(t2), this;
    }
    equals(t2) {
      return t2.min.equals(this.min) && t2.max.equals(this.max);
    }
    toJSON() {
      return { min: this.min.toArray(), max: this.max.toArray() };
    }
    fromJSON(t2) {
      return this.min.fromArray(t2.min), this.max.fromArray(t2.max), this;
    }
  };
  var Hi = [new fi(), new fi(), new fi(), new fi(), new fi(), new fi(), new fi(), new fi()];
  var Gi = new fi();
  var Wi = new Vi();
  var Xi = new fi();
  var ji = new fi();
  var Yi = new fi();
  var qi = new fi();
  var Ki = new fi();
  var Zi = new fi();
  var Qi = new fi();
  var Ji = new fi();
  var $i = new fi();
  var tn = new fi();
  function en(t2, e2, i2, n2, r2) {
    for (let a2 = 0, s2 = t2.length - 3; a2 <= s2; a2 += 3) {
      tn.fromArray(t2, a2);
      const s3 = r2.x * Math.abs(tn.x) + r2.y * Math.abs(tn.y) + r2.z * Math.abs(tn.z), o2 = e2.dot(tn), l2 = i2.dot(tn), c2 = n2.dot(tn);
      if (Math.max(-Math.max(o2, l2, c2), Math.min(o2, l2, c2)) > s3)
        return false;
    }
    return true;
  }
  var nn = new Vi();
  var rn = new fi();
  var an = new fi();
  var sn = class {
    constructor(t2 = new fi(), e2 = -1) {
      this.isSphere = true, this.center = t2, this.radius = e2;
    }
    set(t2, e2) {
      return this.center.copy(t2), this.radius = e2, this;
    }
    setFromPoints(t2, e2) {
      const i2 = this.center;
      void 0 !== e2 ? i2.copy(e2) : nn.setFromPoints(t2).getCenter(i2);
      let n2 = 0;
      for (let r2 = 0, a2 = t2.length; r2 < a2; r2++)
        n2 = Math.max(n2, i2.distanceToSquared(t2[r2]));
      return this.radius = Math.sqrt(n2), this;
    }
    copy(t2) {
      return this.center.copy(t2.center), this.radius = t2.radius, this;
    }
    isEmpty() {
      return this.radius < 0;
    }
    makeEmpty() {
      return this.center.set(0, 0, 0), this.radius = -1, this;
    }
    containsPoint(t2) {
      return t2.distanceToSquared(this.center) <= this.radius * this.radius;
    }
    distanceToPoint(t2) {
      return t2.distanceTo(this.center) - this.radius;
    }
    intersectsSphere(t2) {
      const e2 = this.radius + t2.radius;
      return t2.center.distanceToSquared(this.center) <= e2 * e2;
    }
    intersectsBox(t2) {
      return t2.intersectsSphere(this);
    }
    intersectsPlane(t2) {
      return Math.abs(t2.distanceToPoint(this.center)) <= this.radius;
    }
    clampPoint(t2, e2) {
      const i2 = this.center.distanceToSquared(t2);
      return e2.copy(t2), i2 > this.radius * this.radius && (e2.sub(this.center).normalize(), e2.multiplyScalar(this.radius).add(this.center)), e2;
    }
    getBoundingBox(t2) {
      return this.isEmpty() ? (t2.makeEmpty(), t2) : (t2.set(this.center, this.center), t2.expandByScalar(this.radius), t2);
    }
    applyMatrix4(t2) {
      return this.center.applyMatrix4(t2), this.radius = this.radius * t2.getMaxScaleOnAxis(), this;
    }
    translate(t2) {
      return this.center.add(t2), this;
    }
    expandByPoint(t2) {
      if (this.isEmpty())
        return this.center.copy(t2), this.radius = 0, this;
      rn.subVectors(t2, this.center);
      const e2 = rn.lengthSq();
      if (e2 > this.radius * this.radius) {
        const t3 = Math.sqrt(e2), i2 = 0.5 * (t3 - this.radius);
        this.center.addScaledVector(rn, i2 / t3), this.radius += i2;
      }
      return this;
    }
    union(t2) {
      return t2.isEmpty() ? this : this.isEmpty() ? (this.copy(t2), this) : (true === this.center.equals(t2.center) ? this.radius = Math.max(this.radius, t2.radius) : (an.subVectors(t2.center, this.center).setLength(t2.radius), this.expandByPoint(rn.copy(t2.center).add(an)), this.expandByPoint(rn.copy(t2.center).sub(an))), this);
    }
    equals(t2) {
      return t2.center.equals(this.center) && t2.radius === this.radius;
    }
    clone() {
      return new this.constructor().copy(this);
    }
    toJSON() {
      return { radius: this.radius, center: this.center.toArray() };
    }
    fromJSON(t2) {
      return this.radius = t2.radius, this.center.fromArray(t2.center), this;
    }
  };
  var on = new fi();
  var ln = new fi();
  var cn = new fi();
  var hn = new fi();
  var dn = new fi();
  var un = new fi();
  var pn = new fi();
  var fn = class {
    constructor(t2 = new fi(), e2 = new fi(0, 0, -1)) {
      this.origin = t2, this.direction = e2;
    }
    set(t2, e2) {
      return this.origin.copy(t2), this.direction.copy(e2), this;
    }
    copy(t2) {
      return this.origin.copy(t2.origin), this.direction.copy(t2.direction), this;
    }
    at(t2, e2) {
      return e2.copy(this.origin).addScaledVector(this.direction, t2);
    }
    lookAt(t2) {
      return this.direction.copy(t2).sub(this.origin).normalize(), this;
    }
    recast(t2) {
      return this.origin.copy(this.at(t2, on)), this;
    }
    closestPointToPoint(t2, e2) {
      e2.subVectors(t2, this.origin);
      const i2 = e2.dot(this.direction);
      return i2 < 0 ? e2.copy(this.origin) : e2.copy(this.origin).addScaledVector(this.direction, i2);
    }
    distanceToPoint(t2) {
      return Math.sqrt(this.distanceSqToPoint(t2));
    }
    distanceSqToPoint(t2) {
      const e2 = on.subVectors(t2, this.origin).dot(this.direction);
      return e2 < 0 ? this.origin.distanceToSquared(t2) : (on.copy(this.origin).addScaledVector(this.direction, e2), on.distanceToSquared(t2));
    }
    distanceSqToSegment(t2, e2, i2, n2) {
      ln.copy(t2).add(e2).multiplyScalar(0.5), cn.copy(e2).sub(t2).normalize(), hn.copy(this.origin).sub(ln);
      const r2 = 0.5 * t2.distanceTo(e2), a2 = -this.direction.dot(cn), s2 = hn.dot(this.direction), o2 = -hn.dot(cn), l2 = hn.lengthSq(), c2 = Math.abs(1 - a2 * a2);
      let h2, d2, u2, p2;
      if (c2 > 0)
        if (h2 = a2 * o2 - s2, d2 = a2 * s2 - o2, p2 = r2 * c2, h2 >= 0)
          if (d2 >= -p2)
            if (d2 <= p2) {
              const t3 = 1 / c2;
              h2 *= t3, d2 *= t3, u2 = h2 * (h2 + a2 * d2 + 2 * s2) + d2 * (a2 * h2 + d2 + 2 * o2) + l2;
            } else
              d2 = r2, h2 = Math.max(0, -(a2 * d2 + s2)), u2 = -h2 * h2 + d2 * (d2 + 2 * o2) + l2;
          else
            d2 = -r2, h2 = Math.max(0, -(a2 * d2 + s2)), u2 = -h2 * h2 + d2 * (d2 + 2 * o2) + l2;
        else
          d2 <= -p2 ? (h2 = Math.max(0, -(-a2 * r2 + s2)), d2 = h2 > 0 ? -r2 : Math.min(Math.max(-r2, -o2), r2), u2 = -h2 * h2 + d2 * (d2 + 2 * o2) + l2) : d2 <= p2 ? (h2 = 0, d2 = Math.min(Math.max(-r2, -o2), r2), u2 = d2 * (d2 + 2 * o2) + l2) : (h2 = Math.max(0, -(a2 * r2 + s2)), d2 = h2 > 0 ? r2 : Math.min(Math.max(-r2, -o2), r2), u2 = -h2 * h2 + d2 * (d2 + 2 * o2) + l2);
      else
        d2 = a2 > 0 ? -r2 : r2, h2 = Math.max(0, -(a2 * d2 + s2)), u2 = -h2 * h2 + d2 * (d2 + 2 * o2) + l2;
      return i2 && i2.copy(this.origin).addScaledVector(this.direction, h2), n2 && n2.copy(ln).addScaledVector(cn, d2), u2;
    }
    intersectSphere(t2, e2) {
      on.subVectors(t2.center, this.origin);
      const i2 = on.dot(this.direction), n2 = on.dot(on) - i2 * i2, r2 = t2.radius * t2.radius;
      if (n2 > r2)
        return null;
      const a2 = Math.sqrt(r2 - n2), s2 = i2 - a2, o2 = i2 + a2;
      return o2 < 0 ? null : this.at(s2 < 0 ? o2 : s2, e2);
    }
    intersectsSphere(t2) {
      return !(t2.radius < 0) && this.distanceSqToPoint(t2.center) <= t2.radius * t2.radius;
    }
    distanceToPlane(t2) {
      const e2 = t2.normal.dot(this.direction);
      if (0 === e2)
        return 0 === t2.distanceToPoint(this.origin) ? 0 : null;
      const i2 = -(this.origin.dot(t2.normal) + t2.constant) / e2;
      return i2 >= 0 ? i2 : null;
    }
    intersectPlane(t2, e2) {
      const i2 = this.distanceToPlane(t2);
      return null === i2 ? null : this.at(i2, e2);
    }
    intersectsPlane(t2) {
      const e2 = t2.distanceToPoint(this.origin);
      return 0 === e2 || t2.normal.dot(this.direction) * e2 < 0;
    }
    intersectBox(t2, e2) {
      let i2, n2, r2, a2, s2, o2;
      const l2 = 1 / this.direction.x, c2 = 1 / this.direction.y, h2 = 1 / this.direction.z, d2 = this.origin;
      return l2 >= 0 ? (i2 = (t2.min.x - d2.x) * l2, n2 = (t2.max.x - d2.x) * l2) : (i2 = (t2.max.x - d2.x) * l2, n2 = (t2.min.x - d2.x) * l2), c2 >= 0 ? (r2 = (t2.min.y - d2.y) * c2, a2 = (t2.max.y - d2.y) * c2) : (r2 = (t2.max.y - d2.y) * c2, a2 = (t2.min.y - d2.y) * c2), i2 > a2 || r2 > n2 || ((r2 > i2 || isNaN(i2)) && (i2 = r2), (a2 < n2 || isNaN(n2)) && (n2 = a2), h2 >= 0 ? (s2 = (t2.min.z - d2.z) * h2, o2 = (t2.max.z - d2.z) * h2) : (s2 = (t2.max.z - d2.z) * h2, o2 = (t2.min.z - d2.z) * h2), i2 > o2 || s2 > n2) || ((s2 > i2 || i2 != i2) && (i2 = s2), (o2 < n2 || n2 != n2) && (n2 = o2), n2 < 0) ? null : this.at(i2 >= 0 ? i2 : n2, e2);
    }
    intersectsBox(t2) {
      return null !== this.intersectBox(t2, on);
    }
    intersectTriangle(t2, e2, i2, n2, r2) {
      dn.subVectors(e2, t2), un.subVectors(i2, t2), pn.crossVectors(dn, un);
      let a2, s2 = this.direction.dot(pn);
      if (s2 > 0) {
        if (n2)
          return null;
        a2 = 1;
      } else {
        if (!(s2 < 0))
          return null;
        a2 = -1, s2 = -s2;
      }
      hn.subVectors(this.origin, t2);
      const o2 = a2 * this.direction.dot(un.crossVectors(hn, un));
      if (o2 < 0)
        return null;
      const l2 = a2 * this.direction.dot(dn.cross(hn));
      if (l2 < 0 || o2 + l2 > s2)
        return null;
      const c2 = -a2 * hn.dot(pn);
      return c2 < 0 ? null : this.at(c2 / s2, r2);
    }
    applyMatrix4(t2) {
      return this.origin.applyMatrix4(t2), this.direction.transformDirection(t2), this;
    }
    equals(t2) {
      return t2.origin.equals(this.origin) && t2.direction.equals(this.direction);
    }
    clone() {
      return new this.constructor().copy(this);
    }
  };
  var mn = class _mn {
    constructor(t2, e2, i2, n2, r2, a2, s2, o2, l2, c2, h2, d2, u2, p2, f3, m2) {
      _mn.prototype.isMatrix4 = true, this.elements = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], void 0 !== t2 && this.set(t2, e2, i2, n2, r2, a2, s2, o2, l2, c2, h2, d2, u2, p2, f3, m2);
    }
    set(t2, e2, i2, n2, r2, a2, s2, o2, l2, c2, h2, d2, u2, p2, f3, m2) {
      const g2 = this.elements;
      return g2[0] = t2, g2[4] = e2, g2[8] = i2, g2[12] = n2, g2[1] = r2, g2[5] = a2, g2[9] = s2, g2[13] = o2, g2[2] = l2, g2[6] = c2, g2[10] = h2, g2[14] = d2, g2[3] = u2, g2[7] = p2, g2[11] = f3, g2[15] = m2, this;
    }
    identity() {
      return this.set(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1), this;
    }
    clone() {
      return new _mn().fromArray(this.elements);
    }
    copy(t2) {
      const e2 = this.elements, i2 = t2.elements;
      return e2[0] = i2[0], e2[1] = i2[1], e2[2] = i2[2], e2[3] = i2[3], e2[4] = i2[4], e2[5] = i2[5], e2[6] = i2[6], e2[7] = i2[7], e2[8] = i2[8], e2[9] = i2[9], e2[10] = i2[10], e2[11] = i2[11], e2[12] = i2[12], e2[13] = i2[13], e2[14] = i2[14], e2[15] = i2[15], this;
    }
    copyPosition(t2) {
      const e2 = this.elements, i2 = t2.elements;
      return e2[12] = i2[12], e2[13] = i2[13], e2[14] = i2[14], this;
    }
    setFromMatrix3(t2) {
      const e2 = t2.elements;
      return this.set(e2[0], e2[3], e2[6], 0, e2[1], e2[4], e2[7], 0, e2[2], e2[5], e2[8], 0, 0, 0, 0, 1), this;
    }
    extractBasis(t2, e2, i2) {
      return t2.setFromMatrixColumn(this, 0), e2.setFromMatrixColumn(this, 1), i2.setFromMatrixColumn(this, 2), this;
    }
    makeBasis(t2, e2, i2) {
      return this.set(t2.x, e2.x, i2.x, 0, t2.y, e2.y, i2.y, 0, t2.z, e2.z, i2.z, 0, 0, 0, 0, 1), this;
    }
    extractRotation(t2) {
      const e2 = this.elements, i2 = t2.elements, n2 = 1 / gn.setFromMatrixColumn(t2, 0).length(), r2 = 1 / gn.setFromMatrixColumn(t2, 1).length(), a2 = 1 / gn.setFromMatrixColumn(t2, 2).length();
      return e2[0] = i2[0] * n2, e2[1] = i2[1] * n2, e2[2] = i2[2] * n2, e2[3] = 0, e2[4] = i2[4] * r2, e2[5] = i2[5] * r2, e2[6] = i2[6] * r2, e2[7] = 0, e2[8] = i2[8] * a2, e2[9] = i2[9] * a2, e2[10] = i2[10] * a2, e2[11] = 0, e2[12] = 0, e2[13] = 0, e2[14] = 0, e2[15] = 1, this;
    }
    makeRotationFromEuler(t2) {
      const e2 = this.elements, i2 = t2.x, n2 = t2.y, r2 = t2.z, a2 = Math.cos(i2), s2 = Math.sin(i2), o2 = Math.cos(n2), l2 = Math.sin(n2), c2 = Math.cos(r2), h2 = Math.sin(r2);
      if ("XYZ" === t2.order) {
        const t3 = a2 * c2, i3 = a2 * h2, n3 = s2 * c2, r3 = s2 * h2;
        e2[0] = o2 * c2, e2[4] = -o2 * h2, e2[8] = l2, e2[1] = i3 + n3 * l2, e2[5] = t3 - r3 * l2, e2[9] = -s2 * o2, e2[2] = r3 - t3 * l2, e2[6] = n3 + i3 * l2, e2[10] = a2 * o2;
      } else if ("YXZ" === t2.order) {
        const t3 = o2 * c2, i3 = o2 * h2, n3 = l2 * c2, r3 = l2 * h2;
        e2[0] = t3 + r3 * s2, e2[4] = n3 * s2 - i3, e2[8] = a2 * l2, e2[1] = a2 * h2, e2[5] = a2 * c2, e2[9] = -s2, e2[2] = i3 * s2 - n3, e2[6] = r3 + t3 * s2, e2[10] = a2 * o2;
      } else if ("ZXY" === t2.order) {
        const t3 = o2 * c2, i3 = o2 * h2, n3 = l2 * c2, r3 = l2 * h2;
        e2[0] = t3 - r3 * s2, e2[4] = -a2 * h2, e2[8] = n3 + i3 * s2, e2[1] = i3 + n3 * s2, e2[5] = a2 * c2, e2[9] = r3 - t3 * s2, e2[2] = -a2 * l2, e2[6] = s2, e2[10] = a2 * o2;
      } else if ("ZYX" === t2.order) {
        const t3 = a2 * c2, i3 = a2 * h2, n3 = s2 * c2, r3 = s2 * h2;
        e2[0] = o2 * c2, e2[4] = n3 * l2 - i3, e2[8] = t3 * l2 + r3, e2[1] = o2 * h2, e2[5] = r3 * l2 + t3, e2[9] = i3 * l2 - n3, e2[2] = -l2, e2[6] = s2 * o2, e2[10] = a2 * o2;
      } else if ("YZX" === t2.order) {
        const t3 = a2 * o2, i3 = a2 * l2, n3 = s2 * o2, r3 = s2 * l2;
        e2[0] = o2 * c2, e2[4] = r3 - t3 * h2, e2[8] = n3 * h2 + i3, e2[1] = h2, e2[5] = a2 * c2, e2[9] = -s2 * c2, e2[2] = -l2 * c2, e2[6] = i3 * h2 + n3, e2[10] = t3 - r3 * h2;
      } else if ("XZY" === t2.order) {
        const t3 = a2 * o2, i3 = a2 * l2, n3 = s2 * o2, r3 = s2 * l2;
        e2[0] = o2 * c2, e2[4] = -h2, e2[8] = l2 * c2, e2[1] = t3 * h2 + r3, e2[5] = a2 * c2, e2[9] = i3 * h2 - n3, e2[2] = n3 * h2 - i3, e2[6] = s2 * c2, e2[10] = r3 * h2 + t3;
      }
      return e2[3] = 0, e2[7] = 0, e2[11] = 0, e2[12] = 0, e2[13] = 0, e2[14] = 0, e2[15] = 1, this;
    }
    makeRotationFromQuaternion(t2) {
      return this.compose(xn, t2, yn);
    }
    lookAt(t2, e2, i2) {
      const n2 = this.elements;
      return Sn.subVectors(t2, e2), 0 === Sn.lengthSq() && (Sn.z = 1), Sn.normalize(), Mn.crossVectors(i2, Sn), 0 === Mn.lengthSq() && (1 === Math.abs(i2.z) ? Sn.x += 1e-4 : Sn.z += 1e-4, Sn.normalize(), Mn.crossVectors(i2, Sn)), Mn.normalize(), _n.crossVectors(Sn, Mn), n2[0] = Mn.x, n2[4] = _n.x, n2[8] = Sn.x, n2[1] = Mn.y, n2[5] = _n.y, n2[9] = Sn.y, n2[2] = Mn.z, n2[6] = _n.z, n2[10] = Sn.z, this;
    }
    multiply(t2) {
      return this.multiplyMatrices(this, t2);
    }
    premultiply(t2) {
      return this.multiplyMatrices(t2, this);
    }
    multiplyMatrices(t2, e2) {
      const i2 = t2.elements, n2 = e2.elements, r2 = this.elements, a2 = i2[0], s2 = i2[4], o2 = i2[8], l2 = i2[12], c2 = i2[1], h2 = i2[5], d2 = i2[9], u2 = i2[13], p2 = i2[2], f3 = i2[6], m2 = i2[10], g2 = i2[14], v2 = i2[3], x2 = i2[7], y2 = i2[11], M2 = i2[15], _2 = n2[0], S2 = n2[4], b2 = n2[8], E2 = n2[12], w2 = n2[1], T2 = n2[5], A2 = n2[9], R2 = n2[13], C2 = n2[2], P2 = n2[6], L2 = n2[10], I2 = n2[14], U = n2[3], D = n2[7], N = n2[11], O2 = n2[15];
      return r2[0] = a2 * _2 + s2 * w2 + o2 * C2 + l2 * U, r2[4] = a2 * S2 + s2 * T2 + o2 * P2 + l2 * D, r2[8] = a2 * b2 + s2 * A2 + o2 * L2 + l2 * N, r2[12] = a2 * E2 + s2 * R2 + o2 * I2 + l2 * O2, r2[1] = c2 * _2 + h2 * w2 + d2 * C2 + u2 * U, r2[5] = c2 * S2 + h2 * T2 + d2 * P2 + u2 * D, r2[9] = c2 * b2 + h2 * A2 + d2 * L2 + u2 * N, r2[13] = c2 * E2 + h2 * R2 + d2 * I2 + u2 * O2, r2[2] = p2 * _2 + f3 * w2 + m2 * C2 + g2 * U, r2[6] = p2 * S2 + f3 * T2 + m2 * P2 + g2 * D, r2[10] = p2 * b2 + f3 * A2 + m2 * L2 + g2 * N, r2[14] = p2 * E2 + f3 * R2 + m2 * I2 + g2 * O2, r2[3] = v2 * _2 + x2 * w2 + y2 * C2 + M2 * U, r2[7] = v2 * S2 + x2 * T2 + y2 * P2 + M2 * D, r2[11] = v2 * b2 + x2 * A2 + y2 * L2 + M2 * N, r2[15] = v2 * E2 + x2 * R2 + y2 * I2 + M2 * O2, this;
    }
    multiplyScalar(t2) {
      const e2 = this.elements;
      return e2[0] *= t2, e2[4] *= t2, e2[8] *= t2, e2[12] *= t2, e2[1] *= t2, e2[5] *= t2, e2[9] *= t2, e2[13] *= t2, e2[2] *= t2, e2[6] *= t2, e2[10] *= t2, e2[14] *= t2, e2[3] *= t2, e2[7] *= t2, e2[11] *= t2, e2[15] *= t2, this;
    }
    determinant() {
      const t2 = this.elements, e2 = t2[0], i2 = t2[4], n2 = t2[8], r2 = t2[12], a2 = t2[1], s2 = t2[5], o2 = t2[9], l2 = t2[13], c2 = t2[2], h2 = t2[6], d2 = t2[10], u2 = t2[14];
      return t2[3] * (+r2 * o2 * h2 - n2 * l2 * h2 - r2 * s2 * d2 + i2 * l2 * d2 + n2 * s2 * u2 - i2 * o2 * u2) + t2[7] * (+e2 * o2 * u2 - e2 * l2 * d2 + r2 * a2 * d2 - n2 * a2 * u2 + n2 * l2 * c2 - r2 * o2 * c2) + t2[11] * (+e2 * l2 * h2 - e2 * s2 * u2 - r2 * a2 * h2 + i2 * a2 * u2 + r2 * s2 * c2 - i2 * l2 * c2) + t2[15] * (-n2 * s2 * c2 - e2 * o2 * h2 + e2 * s2 * d2 + n2 * a2 * h2 - i2 * a2 * d2 + i2 * o2 * c2);
    }
    transpose() {
      const t2 = this.elements;
      let e2;
      return e2 = t2[1], t2[1] = t2[4], t2[4] = e2, e2 = t2[2], t2[2] = t2[8], t2[8] = e2, e2 = t2[6], t2[6] = t2[9], t2[9] = e2, e2 = t2[3], t2[3] = t2[12], t2[12] = e2, e2 = t2[7], t2[7] = t2[13], t2[13] = e2, e2 = t2[11], t2[11] = t2[14], t2[14] = e2, this;
    }
    setPosition(t2, e2, i2) {
      const n2 = this.elements;
      return t2.isVector3 ? (n2[12] = t2.x, n2[13] = t2.y, n2[14] = t2.z) : (n2[12] = t2, n2[13] = e2, n2[14] = i2), this;
    }
    invert() {
      const t2 = this.elements, e2 = t2[0], i2 = t2[1], n2 = t2[2], r2 = t2[3], a2 = t2[4], s2 = t2[5], o2 = t2[6], l2 = t2[7], c2 = t2[8], h2 = t2[9], d2 = t2[10], u2 = t2[11], p2 = t2[12], f3 = t2[13], m2 = t2[14], g2 = t2[15], v2 = h2 * m2 * l2 - f3 * d2 * l2 + f3 * o2 * u2 - s2 * m2 * u2 - h2 * o2 * g2 + s2 * d2 * g2, x2 = p2 * d2 * l2 - c2 * m2 * l2 - p2 * o2 * u2 + a2 * m2 * u2 + c2 * o2 * g2 - a2 * d2 * g2, y2 = c2 * f3 * l2 - p2 * h2 * l2 + p2 * s2 * u2 - a2 * f3 * u2 - c2 * s2 * g2 + a2 * h2 * g2, M2 = p2 * h2 * o2 - c2 * f3 * o2 - p2 * s2 * d2 + a2 * f3 * d2 + c2 * s2 * m2 - a2 * h2 * m2, _2 = e2 * v2 + i2 * x2 + n2 * y2 + r2 * M2;
      if (0 === _2)
        return this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
      const S2 = 1 / _2;
      return t2[0] = v2 * S2, t2[1] = (f3 * d2 * r2 - h2 * m2 * r2 - f3 * n2 * u2 + i2 * m2 * u2 + h2 * n2 * g2 - i2 * d2 * g2) * S2, t2[2] = (s2 * m2 * r2 - f3 * o2 * r2 + f3 * n2 * l2 - i2 * m2 * l2 - s2 * n2 * g2 + i2 * o2 * g2) * S2, t2[3] = (h2 * o2 * r2 - s2 * d2 * r2 - h2 * n2 * l2 + i2 * d2 * l2 + s2 * n2 * u2 - i2 * o2 * u2) * S2, t2[4] = x2 * S2, t2[5] = (c2 * m2 * r2 - p2 * d2 * r2 + p2 * n2 * u2 - e2 * m2 * u2 - c2 * n2 * g2 + e2 * d2 * g2) * S2, t2[6] = (p2 * o2 * r2 - a2 * m2 * r2 - p2 * n2 * l2 + e2 * m2 * l2 + a2 * n2 * g2 - e2 * o2 * g2) * S2, t2[7] = (a2 * d2 * r2 - c2 * o2 * r2 + c2 * n2 * l2 - e2 * d2 * l2 - a2 * n2 * u2 + e2 * o2 * u2) * S2, t2[8] = y2 * S2, t2[9] = (p2 * h2 * r2 - c2 * f3 * r2 - p2 * i2 * u2 + e2 * f3 * u2 + c2 * i2 * g2 - e2 * h2 * g2) * S2, t2[10] = (a2 * f3 * r2 - p2 * s2 * r2 + p2 * i2 * l2 - e2 * f3 * l2 - a2 * i2 * g2 + e2 * s2 * g2) * S2, t2[11] = (c2 * s2 * r2 - a2 * h2 * r2 - c2 * i2 * l2 + e2 * h2 * l2 + a2 * i2 * u2 - e2 * s2 * u2) * S2, t2[12] = M2 * S2, t2[13] = (c2 * f3 * n2 - p2 * h2 * n2 + p2 * i2 * d2 - e2 * f3 * d2 - c2 * i2 * m2 + e2 * h2 * m2) * S2, t2[14] = (p2 * s2 * n2 - a2 * f3 * n2 - p2 * i2 * o2 + e2 * f3 * o2 + a2 * i2 * m2 - e2 * s2 * m2) * S2, t2[15] = (a2 * h2 * n2 - c2 * s2 * n2 + c2 * i2 * o2 - e2 * h2 * o2 - a2 * i2 * d2 + e2 * s2 * d2) * S2, this;
    }
    scale(t2) {
      const e2 = this.elements, i2 = t2.x, n2 = t2.y, r2 = t2.z;
      return e2[0] *= i2, e2[4] *= n2, e2[8] *= r2, e2[1] *= i2, e2[5] *= n2, e2[9] *= r2, e2[2] *= i2, e2[6] *= n2, e2[10] *= r2, e2[3] *= i2, e2[7] *= n2, e2[11] *= r2, this;
    }
    getMaxScaleOnAxis() {
      const t2 = this.elements;
      return Math.sqrt(Math.max(t2[0] * t2[0] + t2[1] * t2[1] + t2[2] * t2[2], t2[4] * t2[4] + t2[5] * t2[5] + t2[6] * t2[6], t2[8] * t2[8] + t2[9] * t2[9] + t2[10] * t2[10]));
    }
    makeTranslation(t2, e2, i2) {
      return t2.isVector3 ? this.set(1, 0, 0, t2.x, 0, 1, 0, t2.y, 0, 0, 1, t2.z, 0, 0, 0, 1) : this.set(1, 0, 0, t2, 0, 1, 0, e2, 0, 0, 1, i2, 0, 0, 0, 1), this;
    }
    makeRotationX(t2) {
      const e2 = Math.cos(t2), i2 = Math.sin(t2);
      return this.set(1, 0, 0, 0, 0, e2, -i2, 0, 0, i2, e2, 0, 0, 0, 0, 1), this;
    }
    makeRotationY(t2) {
      const e2 = Math.cos(t2), i2 = Math.sin(t2);
      return this.set(e2, 0, i2, 0, 0, 1, 0, 0, -i2, 0, e2, 0, 0, 0, 0, 1), this;
    }
    makeRotationZ(t2) {
      const e2 = Math.cos(t2), i2 = Math.sin(t2);
      return this.set(e2, -i2, 0, 0, i2, e2, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1), this;
    }
    makeRotationAxis(t2, e2) {
      const i2 = Math.cos(e2), n2 = Math.sin(e2), r2 = 1 - i2, a2 = t2.x, s2 = t2.y, o2 = t2.z, l2 = r2 * a2, c2 = r2 * s2;
      return this.set(l2 * a2 + i2, l2 * s2 - n2 * o2, l2 * o2 + n2 * s2, 0, l2 * s2 + n2 * o2, c2 * s2 + i2, c2 * o2 - n2 * a2, 0, l2 * o2 - n2 * s2, c2 * o2 + n2 * a2, r2 * o2 * o2 + i2, 0, 0, 0, 0, 1), this;
    }
    makeScale(t2, e2, i2) {
      return this.set(t2, 0, 0, 0, 0, e2, 0, 0, 0, 0, i2, 0, 0, 0, 0, 1), this;
    }
    makeShear(t2, e2, i2, n2, r2, a2) {
      return this.set(1, i2, r2, 0, t2, 1, a2, 0, e2, n2, 1, 0, 0, 0, 0, 1), this;
    }
    compose(t2, e2, i2) {
      const n2 = this.elements, r2 = e2._x, a2 = e2._y, s2 = e2._z, o2 = e2._w, l2 = r2 + r2, c2 = a2 + a2, h2 = s2 + s2, d2 = r2 * l2, u2 = r2 * c2, p2 = r2 * h2, f3 = a2 * c2, m2 = a2 * h2, g2 = s2 * h2, v2 = o2 * l2, x2 = o2 * c2, y2 = o2 * h2, M2 = i2.x, _2 = i2.y, S2 = i2.z;
      return n2[0] = (1 - (f3 + g2)) * M2, n2[1] = (u2 + y2) * M2, n2[2] = (p2 - x2) * M2, n2[3] = 0, n2[4] = (u2 - y2) * _2, n2[5] = (1 - (d2 + g2)) * _2, n2[6] = (m2 + v2) * _2, n2[7] = 0, n2[8] = (p2 + x2) * S2, n2[9] = (m2 - v2) * S2, n2[10] = (1 - (d2 + f3)) * S2, n2[11] = 0, n2[12] = t2.x, n2[13] = t2.y, n2[14] = t2.z, n2[15] = 1, this;
    }
    decompose(t2, e2, i2) {
      const n2 = this.elements;
      let r2 = gn.set(n2[0], n2[1], n2[2]).length();
      const a2 = gn.set(n2[4], n2[5], n2[6]).length(), s2 = gn.set(n2[8], n2[9], n2[10]).length();
      this.determinant() < 0 && (r2 = -r2), t2.x = n2[12], t2.y = n2[13], t2.z = n2[14], vn.copy(this);
      const o2 = 1 / r2, l2 = 1 / a2, c2 = 1 / s2;
      return vn.elements[0] *= o2, vn.elements[1] *= o2, vn.elements[2] *= o2, vn.elements[4] *= l2, vn.elements[5] *= l2, vn.elements[6] *= l2, vn.elements[8] *= c2, vn.elements[9] *= c2, vn.elements[10] *= c2, e2.setFromRotationMatrix(vn), i2.x = r2, i2.y = a2, i2.z = s2, this;
    }
    makePerspective(t2, e2, i2, n2, r2, a2, s2 = ei, o2 = false) {
      const l2 = this.elements, c2 = 2 * r2 / (e2 - t2), h2 = 2 * r2 / (i2 - n2), d2 = (e2 + t2) / (e2 - t2), u2 = (i2 + n2) / (i2 - n2);
      let p2, f3;
      if (o2)
        p2 = r2 / (a2 - r2), f3 = a2 * r2 / (a2 - r2);
      else if (s2 === ei)
        p2 = -(a2 + r2) / (a2 - r2), f3 = -2 * a2 * r2 / (a2 - r2);
      else {
        if (s2 !== ii)
          throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: " + s2);
        p2 = -a2 / (a2 - r2), f3 = -a2 * r2 / (a2 - r2);
      }
      return l2[0] = c2, l2[4] = 0, l2[8] = d2, l2[12] = 0, l2[1] = 0, l2[5] = h2, l2[9] = u2, l2[13] = 0, l2[2] = 0, l2[6] = 0, l2[10] = p2, l2[14] = f3, l2[3] = 0, l2[7] = 0, l2[11] = -1, l2[15] = 0, this;
    }
    makeOrthographic(t2, e2, i2, n2, r2, a2, s2 = ei, o2 = false) {
      const l2 = this.elements, c2 = 2 / (e2 - t2), h2 = 2 / (i2 - n2), d2 = -(e2 + t2) / (e2 - t2), u2 = -(i2 + n2) / (i2 - n2);
      let p2, f3;
      if (o2)
        p2 = 1 / (a2 - r2), f3 = a2 / (a2 - r2);
      else if (s2 === ei)
        p2 = -2 / (a2 - r2), f3 = -(a2 + r2) / (a2 - r2);
      else {
        if (s2 !== ii)
          throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: " + s2);
        p2 = -1 / (a2 - r2), f3 = -r2 / (a2 - r2);
      }
      return l2[0] = c2, l2[4] = 0, l2[8] = 0, l2[12] = d2, l2[1] = 0, l2[5] = h2, l2[9] = 0, l2[13] = u2, l2[2] = 0, l2[6] = 0, l2[10] = p2, l2[14] = f3, l2[3] = 0, l2[7] = 0, l2[11] = 0, l2[15] = 1, this;
    }
    equals(t2) {
      const e2 = this.elements, i2 = t2.elements;
      for (let n2 = 0; n2 < 16; n2++)
        if (e2[n2] !== i2[n2])
          return false;
      return true;
    }
    fromArray(t2, e2 = 0) {
      for (let i2 = 0; i2 < 16; i2++)
        this.elements[i2] = t2[i2 + e2];
      return this;
    }
    toArray(t2 = [], e2 = 0) {
      const i2 = this.elements;
      return t2[e2] = i2[0], t2[e2 + 1] = i2[1], t2[e2 + 2] = i2[2], t2[e2 + 3] = i2[3], t2[e2 + 4] = i2[4], t2[e2 + 5] = i2[5], t2[e2 + 6] = i2[6], t2[e2 + 7] = i2[7], t2[e2 + 8] = i2[8], t2[e2 + 9] = i2[9], t2[e2 + 10] = i2[10], t2[e2 + 11] = i2[11], t2[e2 + 12] = i2[12], t2[e2 + 13] = i2[13], t2[e2 + 14] = i2[14], t2[e2 + 15] = i2[15], t2;
    }
  };
  var gn = new fi();
  var vn = new mn();
  var xn = new fi(0, 0, 0);
  var yn = new fi(1, 1, 1);
  var Mn = new fi();
  var _n = new fi();
  var Sn = new fi();
  var bn = new mn();
  var En = new pi();
  var wn = class _wn {
    constructor(t2 = 0, e2 = 0, i2 = 0, n2 = _wn.DEFAULT_ORDER) {
      this.isEuler = true, this._x = t2, this._y = e2, this._z = i2, this._order = n2;
    }
    get x() {
      return this._x;
    }
    set x(t2) {
      this._x = t2, this._onChangeCallback();
    }
    get y() {
      return this._y;
    }
    set y(t2) {
      this._y = t2, this._onChangeCallback();
    }
    get z() {
      return this._z;
    }
    set z(t2) {
      this._z = t2, this._onChangeCallback();
    }
    get order() {
      return this._order;
    }
    set order(t2) {
      this._order = t2, this._onChangeCallback();
    }
    set(t2, e2, i2, n2 = this._order) {
      return this._x = t2, this._y = e2, this._z = i2, this._order = n2, this._onChangeCallback(), this;
    }
    clone() {
      return new this.constructor(this._x, this._y, this._z, this._order);
    }
    copy(t2) {
      return this._x = t2._x, this._y = t2._y, this._z = t2._z, this._order = t2._order, this._onChangeCallback(), this;
    }
    setFromRotationMatrix(t2, e2 = this._order, i2 = true) {
      const n2 = t2.elements, r2 = n2[0], a2 = n2[4], s2 = n2[8], o2 = n2[1], l2 = n2[5], c2 = n2[9], h2 = n2[2], d2 = n2[6], u2 = n2[10];
      switch (e2) {
        case "XYZ":
          this._y = Math.asin(li(s2, -1, 1)), Math.abs(s2) < 0.9999999 ? (this._x = Math.atan2(-c2, u2), this._z = Math.atan2(-a2, r2)) : (this._x = Math.atan2(d2, l2), this._z = 0);
          break;
        case "YXZ":
          this._x = Math.asin(-li(c2, -1, 1)), Math.abs(c2) < 0.9999999 ? (this._y = Math.atan2(s2, u2), this._z = Math.atan2(o2, l2)) : (this._y = Math.atan2(-h2, r2), this._z = 0);
          break;
        case "ZXY":
          this._x = Math.asin(li(d2, -1, 1)), Math.abs(d2) < 0.9999999 ? (this._y = Math.atan2(-h2, u2), this._z = Math.atan2(-a2, l2)) : (this._y = 0, this._z = Math.atan2(o2, r2));
          break;
        case "ZYX":
          this._y = Math.asin(-li(h2, -1, 1)), Math.abs(h2) < 0.9999999 ? (this._x = Math.atan2(d2, u2), this._z = Math.atan2(o2, r2)) : (this._x = 0, this._z = Math.atan2(-a2, l2));
          break;
        case "YZX":
          this._z = Math.asin(li(o2, -1, 1)), Math.abs(o2) < 0.9999999 ? (this._x = Math.atan2(-c2, l2), this._y = Math.atan2(-h2, r2)) : (this._x = 0, this._y = Math.atan2(s2, u2));
          break;
        case "XZY":
          this._z = Math.asin(-li(a2, -1, 1)), Math.abs(a2) < 0.9999999 ? (this._x = Math.atan2(d2, l2), this._y = Math.atan2(s2, r2)) : (this._x = Math.atan2(-c2, u2), this._y = 0);
          break;
        default:
          console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: " + e2);
      }
      return this._order = e2, true === i2 && this._onChangeCallback(), this;
    }
    setFromQuaternion(t2, e2, i2) {
      return bn.makeRotationFromQuaternion(t2), this.setFromRotationMatrix(bn, e2, i2);
    }
    setFromVector3(t2, e2 = this._order) {
      return this.set(t2.x, t2.y, t2.z, e2);
    }
    reorder(t2) {
      return En.setFromEuler(this), this.setFromQuaternion(En, t2);
    }
    equals(t2) {
      return t2._x === this._x && t2._y === this._y && t2._z === this._z && t2._order === this._order;
    }
    fromArray(t2) {
      return this._x = t2[0], this._y = t2[1], this._z = t2[2], void 0 !== t2[3] && (this._order = t2[3]), this._onChangeCallback(), this;
    }
    toArray(t2 = [], e2 = 0) {
      return t2[e2] = this._x, t2[e2 + 1] = this._y, t2[e2 + 2] = this._z, t2[e2 + 3] = this._order, t2;
    }
    _onChange(t2) {
      return this._onChangeCallback = t2, this;
    }
    _onChangeCallback() {
    }
    *[Symbol.iterator]() {
      yield this._x, yield this._y, yield this._z, yield this._order;
    }
  };
  wn.DEFAULT_ORDER = "XYZ";
  var Tn = class {
    constructor() {
      this.mask = 1;
    }
    set(t2) {
      this.mask = 1 << t2 >>> 0;
    }
    enable(t2) {
      this.mask |= 1 << t2;
    }
    enableAll() {
      this.mask = -1;
    }
    toggle(t2) {
      this.mask ^= 1 << t2;
    }
    disable(t2) {
      this.mask &= ~(1 << t2);
    }
    disableAll() {
      this.mask = 0;
    }
    test(t2) {
      return 0 !== (this.mask & t2.mask);
    }
    isEnabled(t2) {
      return !!(this.mask & 1 << t2);
    }
  };
  var An = 0;
  var Rn = new fi();
  var Cn = new pi();
  var Pn = new mn();
  var Ln = new fi();
  var In = new fi();
  var Un = new fi();
  var Dn = new pi();
  var Nn = new fi(1, 0, 0);
  var On = new fi(0, 1, 0);
  var Fn = new fi(0, 0, 1);
  var Bn = { type: "added" };
  var zn = { type: "removed" };
  var kn = { type: "childadded", child: null };
  var Vn = { type: "childremoved", child: null };
  var Hn = class _Hn extends ni {
    constructor() {
      super(), this.isObject3D = true, Object.defineProperty(this, "id", { value: An++ }), this.uuid = oi(), this.name = "", this.type = "Object3D", this.parent = null, this.children = [], this.up = _Hn.DEFAULT_UP.clone();
      const t2 = new fi(), e2 = new wn(), i2 = new pi(), n2 = new fi(1, 1, 1);
      e2._onChange(function() {
        i2.setFromEuler(e2, false);
      }), i2._onChange(function() {
        e2.setFromQuaternion(i2, void 0, false);
      }), Object.defineProperties(this, { position: { configurable: true, enumerable: true, value: t2 }, rotation: { configurable: true, enumerable: true, value: e2 }, quaternion: { configurable: true, enumerable: true, value: i2 }, scale: { configurable: true, enumerable: true, value: n2 }, modelViewMatrix: { value: new mn() }, normalMatrix: { value: new vi() } }), this.matrix = new mn(), this.matrixWorld = new mn(), this.matrixAutoUpdate = _Hn.DEFAULT_MATRIX_AUTO_UPDATE, this.matrixWorldAutoUpdate = _Hn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE, this.matrixWorldNeedsUpdate = false, this.layers = new Tn(), this.visible = true, this.castShadow = false, this.receiveShadow = false, this.frustumCulled = true, this.renderOrder = 0, this.animations = [], this.customDepthMaterial = void 0, this.customDistanceMaterial = void 0, this.userData = {};
    }
    onBeforeShadow() {
    }
    onAfterShadow() {
    }
    onBeforeRender() {
    }
    onAfterRender() {
    }
    applyMatrix4(t2) {
      this.matrixAutoUpdate && this.updateMatrix(), this.matrix.premultiply(t2), this.matrix.decompose(this.position, this.quaternion, this.scale);
    }
    applyQuaternion(t2) {
      return this.quaternion.premultiply(t2), this;
    }
    setRotationFromAxisAngle(t2, e2) {
      this.quaternion.setFromAxisAngle(t2, e2);
    }
    setRotationFromEuler(t2) {
      this.quaternion.setFromEuler(t2, true);
    }
    setRotationFromMatrix(t2) {
      this.quaternion.setFromRotationMatrix(t2);
    }
    setRotationFromQuaternion(t2) {
      this.quaternion.copy(t2);
    }
    rotateOnAxis(t2, e2) {
      return Cn.setFromAxisAngle(t2, e2), this.quaternion.multiply(Cn), this;
    }
    rotateOnWorldAxis(t2, e2) {
      return Cn.setFromAxisAngle(t2, e2), this.quaternion.premultiply(Cn), this;
    }
    rotateX(t2) {
      return this.rotateOnAxis(Nn, t2);
    }
    rotateY(t2) {
      return this.rotateOnAxis(On, t2);
    }
    rotateZ(t2) {
      return this.rotateOnAxis(Fn, t2);
    }
    translateOnAxis(t2, e2) {
      return Rn.copy(t2).applyQuaternion(this.quaternion), this.position.add(Rn.multiplyScalar(e2)), this;
    }
    translateX(t2) {
      return this.translateOnAxis(Nn, t2);
    }
    translateY(t2) {
      return this.translateOnAxis(On, t2);
    }
    translateZ(t2) {
      return this.translateOnAxis(Fn, t2);
    }
    localToWorld(t2) {
      return this.updateWorldMatrix(true, false), t2.applyMatrix4(this.matrixWorld);
    }
    worldToLocal(t2) {
      return this.updateWorldMatrix(true, false), t2.applyMatrix4(Pn.copy(this.matrixWorld).invert());
    }
    lookAt(t2, e2, i2) {
      t2.isVector3 ? Ln.copy(t2) : Ln.set(t2, e2, i2);
      const n2 = this.parent;
      this.updateWorldMatrix(true, false), In.setFromMatrixPosition(this.matrixWorld), this.isCamera || this.isLight ? Pn.lookAt(In, Ln, this.up) : Pn.lookAt(Ln, In, this.up), this.quaternion.setFromRotationMatrix(Pn), n2 && (Pn.extractRotation(n2.matrixWorld), Cn.setFromRotationMatrix(Pn), this.quaternion.premultiply(Cn.invert()));
    }
    add(t2) {
      if (arguments.length > 1) {
        for (let t3 = 0; t3 < arguments.length; t3++)
          this.add(arguments[t3]);
        return this;
      }
      return t2 === this ? (console.error("THREE.Object3D.add: object can't be added as a child of itself.", t2), this) : (t2 && t2.isObject3D ? (t2.removeFromParent(), t2.parent = this, this.children.push(t2), t2.dispatchEvent(Bn), kn.child = t2, this.dispatchEvent(kn), kn.child = null) : console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.", t2), this);
    }
    remove(t2) {
      if (arguments.length > 1) {
        for (let t3 = 0; t3 < arguments.length; t3++)
          this.remove(arguments[t3]);
        return this;
      }
      const e2 = this.children.indexOf(t2);
      return -1 !== e2 && (t2.parent = null, this.children.splice(e2, 1), t2.dispatchEvent(zn), Vn.child = t2, this.dispatchEvent(Vn), Vn.child = null), this;
    }
    removeFromParent() {
      const t2 = this.parent;
      return null !== t2 && t2.remove(this), this;
    }
    clear() {
      return this.remove(...this.children);
    }
    attach(t2) {
      return this.updateWorldMatrix(true, false), Pn.copy(this.matrixWorld).invert(), null !== t2.parent && (t2.parent.updateWorldMatrix(true, false), Pn.multiply(t2.parent.matrixWorld)), t2.applyMatrix4(Pn), t2.removeFromParent(), t2.parent = this, this.children.push(t2), t2.updateWorldMatrix(false, true), t2.dispatchEvent(Bn), kn.child = t2, this.dispatchEvent(kn), kn.child = null, this;
    }
    getObjectById(t2) {
      return this.getObjectByProperty("id", t2);
    }
    getObjectByName(t2) {
      return this.getObjectByProperty("name", t2);
    }
    getObjectByProperty(t2, e2) {
      if (this[t2] === e2)
        return this;
      for (let i2 = 0, n2 = this.children.length; i2 < n2; i2++) {
        const n3 = this.children[i2].getObjectByProperty(t2, e2);
        if (void 0 !== n3)
          return n3;
      }
    }
    getObjectsByProperty(t2, e2, i2 = []) {
      this[t2] === e2 && i2.push(this);
      const n2 = this.children;
      for (let r2 = 0, a2 = n2.length; r2 < a2; r2++)
        n2[r2].getObjectsByProperty(t2, e2, i2);
      return i2;
    }
    getWorldPosition(t2) {
      return this.updateWorldMatrix(true, false), t2.setFromMatrixPosition(this.matrixWorld);
    }
    getWorldQuaternion(t2) {
      return this.updateWorldMatrix(true, false), this.matrixWorld.decompose(In, t2, Un), t2;
    }
    getWorldScale(t2) {
      return this.updateWorldMatrix(true, false), this.matrixWorld.decompose(In, Dn, t2), t2;
    }
    getWorldDirection(t2) {
      this.updateWorldMatrix(true, false);
      const e2 = this.matrixWorld.elements;
      return t2.set(e2[8], e2[9], e2[10]).normalize();
    }
    raycast() {
    }
    traverse(t2) {
      t2(this);
      const e2 = this.children;
      for (let i2 = 0, n2 = e2.length; i2 < n2; i2++)
        e2[i2].traverse(t2);
    }
    traverseVisible(t2) {
      if (false === this.visible)
        return;
      t2(this);
      const e2 = this.children;
      for (let i2 = 0, n2 = e2.length; i2 < n2; i2++)
        e2[i2].traverseVisible(t2);
    }
    traverseAncestors(t2) {
      const e2 = this.parent;
      null !== e2 && (t2(e2), e2.traverseAncestors(t2));
    }
    updateMatrix() {
      this.matrix.compose(this.position, this.quaternion, this.scale), this.matrixWorldNeedsUpdate = true;
    }
    updateMatrixWorld(t2) {
      this.matrixAutoUpdate && this.updateMatrix(), (this.matrixWorldNeedsUpdate || t2) && (true === this.matrixWorldAutoUpdate && (null === this.parent ? this.matrixWorld.copy(this.matrix) : this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix)), this.matrixWorldNeedsUpdate = false, t2 = true);
      const e2 = this.children;
      for (let i2 = 0, n2 = e2.length; i2 < n2; i2++)
        e2[i2].updateMatrixWorld(t2);
    }
    updateWorldMatrix(t2, e2) {
      const i2 = this.parent;
      if (true === t2 && null !== i2 && i2.updateWorldMatrix(true, false), this.matrixAutoUpdate && this.updateMatrix(), true === this.matrixWorldAutoUpdate && (null === this.parent ? this.matrixWorld.copy(this.matrix) : this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix)), true === e2) {
        const t3 = this.children;
        for (let e3 = 0, i3 = t3.length; e3 < i3; e3++)
          t3[e3].updateWorldMatrix(false, true);
      }
    }
    toJSON(t2) {
      const e2 = void 0 === t2 || "string" == typeof t2, i2 = {};
      e2 && (t2 = { geometries: {}, materials: {}, textures: {}, images: {}, shapes: {}, skeletons: {}, animations: {}, nodes: {} }, i2.metadata = { version: 4.7, type: "Object", generator: "Object3D.toJSON" });
      const n2 = {};
      function r2(e3, i3) {
        return void 0 === e3[i3.uuid] && (e3[i3.uuid] = i3.toJSON(t2)), i3.uuid;
      }
      if (n2.uuid = this.uuid, n2.type = this.type, "" !== this.name && (n2.name = this.name), true === this.castShadow && (n2.castShadow = true), true === this.receiveShadow && (n2.receiveShadow = true), false === this.visible && (n2.visible = false), false === this.frustumCulled && (n2.frustumCulled = false), 0 !== this.renderOrder && (n2.renderOrder = this.renderOrder), Object.keys(this.userData).length > 0 && (n2.userData = this.userData), n2.layers = this.layers.mask, n2.matrix = this.matrix.toArray(), n2.up = this.up.toArray(), false === this.matrixAutoUpdate && (n2.matrixAutoUpdate = false), this.isInstancedMesh && (n2.type = "InstancedMesh", n2.count = this.count, n2.instanceMatrix = this.instanceMatrix.toJSON(), null !== this.instanceColor && (n2.instanceColor = this.instanceColor.toJSON())), this.isBatchedMesh && (n2.type = "BatchedMesh", n2.perObjectFrustumCulled = this.perObjectFrustumCulled, n2.sortObjects = this.sortObjects, n2.drawRanges = this._drawRanges, n2.reservedRanges = this._reservedRanges, n2.geometryInfo = this._geometryInfo.map((t3) => ({ ...t3, boundingBox: t3.boundingBox ? t3.boundingBox.toJSON() : void 0, boundingSphere: t3.boundingSphere ? t3.boundingSphere.toJSON() : void 0 })), n2.instanceInfo = this._instanceInfo.map((t3) => ({ ...t3 })), n2.availableInstanceIds = this._availableInstanceIds.slice(), n2.availableGeometryIds = this._availableGeometryIds.slice(), n2.nextIndexStart = this._nextIndexStart, n2.nextVertexStart = this._nextVertexStart, n2.geometryCount = this._geometryCount, n2.maxInstanceCount = this._maxInstanceCount, n2.maxVertexCount = this._maxVertexCount, n2.maxIndexCount = this._maxIndexCount, n2.geometryInitialized = this._geometryInitialized, n2.matricesTexture = this._matricesTexture.toJSON(t2), n2.indirectTexture = this._indirectTexture.toJSON(t2), null !== this._colorsTexture && (n2.colorsTexture = this._colorsTexture.toJSON(t2)), null !== this.boundingSphere && (n2.boundingSphere = this.boundingSphere.toJSON()), null !== this.boundingBox && (n2.boundingBox = this.boundingBox.toJSON())), this.isScene)
        this.background && (this.background.isColor ? n2.background = this.background.toJSON() : this.background.isTexture && (n2.background = this.background.toJSON(t2).uuid)), this.environment && this.environment.isTexture && true !== this.environment.isRenderTargetTexture && (n2.environment = this.environment.toJSON(t2).uuid);
      else if (this.isMesh || this.isLine || this.isPoints) {
        n2.geometry = r2(t2.geometries, this.geometry);
        const e3 = this.geometry.parameters;
        if (void 0 !== e3 && void 0 !== e3.shapes) {
          const i3 = e3.shapes;
          if (Array.isArray(i3))
            for (let e4 = 0, n3 = i3.length; e4 < n3; e4++)
              r2(t2.shapes, i3[e4]);
          else
            r2(t2.shapes, i3);
        }
      }
      if (this.isSkinnedMesh && (n2.bindMode = this.bindMode, n2.bindMatrix = this.bindMatrix.toArray(), void 0 !== this.skeleton && (r2(t2.skeletons, this.skeleton), n2.skeleton = this.skeleton.uuid)), void 0 !== this.material)
        if (Array.isArray(this.material)) {
          const e3 = [];
          for (let i3 = 0, n3 = this.material.length; i3 < n3; i3++)
            e3.push(r2(t2.materials, this.material[i3]));
          n2.material = e3;
        } else
          n2.material = r2(t2.materials, this.material);
      if (this.children.length > 0) {
        n2.children = [];
        for (let e3 = 0; e3 < this.children.length; e3++)
          n2.children.push(this.children[e3].toJSON(t2).object);
      }
      if (this.animations.length > 0) {
        n2.animations = [];
        for (let e3 = 0; e3 < this.animations.length; e3++)
          n2.animations.push(r2(t2.animations, this.animations[e3]));
      }
      if (e2) {
        const e3 = a2(t2.geometries), n3 = a2(t2.materials), r3 = a2(t2.textures), s2 = a2(t2.images), o2 = a2(t2.shapes), l2 = a2(t2.skeletons), c2 = a2(t2.animations), h2 = a2(t2.nodes);
        e3.length > 0 && (i2.geometries = e3), n3.length > 0 && (i2.materials = n3), r3.length > 0 && (i2.textures = r3), s2.length > 0 && (i2.images = s2), o2.length > 0 && (i2.shapes = o2), l2.length > 0 && (i2.skeletons = l2), c2.length > 0 && (i2.animations = c2), h2.length > 0 && (i2.nodes = h2);
      }
      return i2.object = n2, i2;
      function a2(t3) {
        const e3 = [];
        for (const i3 in t3) {
          const n3 = t3[i3];
          delete n3.metadata, e3.push(n3);
        }
        return e3;
      }
    }
    clone(t2) {
      return new this.constructor().copy(this, t2);
    }
    copy(t2, e2 = true) {
      if (this.name = t2.name, this.up.copy(t2.up), this.position.copy(t2.position), this.rotation.order = t2.rotation.order, this.quaternion.copy(t2.quaternion), this.scale.copy(t2.scale), this.matrix.copy(t2.matrix), this.matrixWorld.copy(t2.matrixWorld), this.matrixAutoUpdate = t2.matrixAutoUpdate, this.matrixWorldAutoUpdate = t2.matrixWorldAutoUpdate, this.matrixWorldNeedsUpdate = t2.matrixWorldNeedsUpdate, this.layers.mask = t2.layers.mask, this.visible = t2.visible, this.castShadow = t2.castShadow, this.receiveShadow = t2.receiveShadow, this.frustumCulled = t2.frustumCulled, this.renderOrder = t2.renderOrder, this.animations = t2.animations.slice(), this.userData = JSON.parse(JSON.stringify(t2.userData)), true === e2)
        for (let i2 = 0; i2 < t2.children.length; i2++)
          this.add(t2.children[i2].clone());
      return this;
    }
  };
  Hn.DEFAULT_UP = new fi(0, 1, 0), Hn.DEFAULT_MATRIX_AUTO_UPDATE = true, Hn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE = true;
  var Gn = new fi();
  var Wn = new fi();
  var Xn = new fi();
  var jn = new fi();
  var Yn = new fi();
  var qn = new fi();
  var Kn = new fi();
  var Zn = new fi();
  var Qn = new fi();
  var Jn = new fi();
  var $n = new Fi();
  var tr = new Fi();
  var er = new Fi();
  var ir = class _ir {
    constructor(t2 = new fi(), e2 = new fi(), i2 = new fi()) {
      this.a = t2, this.b = e2, this.c = i2;
    }
    static getNormal(t2, e2, i2, n2) {
      n2.subVectors(i2, e2), Gn.subVectors(t2, e2), n2.cross(Gn);
      const r2 = n2.lengthSq();
      return r2 > 0 ? n2.multiplyScalar(1 / Math.sqrt(r2)) : n2.set(0, 0, 0);
    }
    static getBarycoord(t2, e2, i2, n2, r2) {
      Gn.subVectors(n2, e2), Wn.subVectors(i2, e2), Xn.subVectors(t2, e2);
      const a2 = Gn.dot(Gn), s2 = Gn.dot(Wn), o2 = Gn.dot(Xn), l2 = Wn.dot(Wn), c2 = Wn.dot(Xn), h2 = a2 * l2 - s2 * s2;
      if (0 === h2)
        return r2.set(0, 0, 0), null;
      const d2 = 1 / h2, u2 = (l2 * o2 - s2 * c2) * d2, p2 = (a2 * c2 - s2 * o2) * d2;
      return r2.set(1 - u2 - p2, p2, u2);
    }
    static containsPoint(t2, e2, i2, n2) {
      return null !== this.getBarycoord(t2, e2, i2, n2, jn) && jn.x >= 0 && jn.y >= 0 && jn.x + jn.y <= 1;
    }
    static getInterpolation(t2, e2, i2, n2, r2, a2, s2, o2) {
      return null === this.getBarycoord(t2, e2, i2, n2, jn) ? (o2.x = 0, o2.y = 0, "z" in o2 && (o2.z = 0), "w" in o2 && (o2.w = 0), null) : (o2.setScalar(0), o2.addScaledVector(r2, jn.x), o2.addScaledVector(a2, jn.y), o2.addScaledVector(s2, jn.z), o2);
    }
    static getInterpolatedAttribute(t2, e2, i2, n2, r2, a2) {
      return $n.setScalar(0), tr.setScalar(0), er.setScalar(0), $n.fromBufferAttribute(t2, e2), tr.fromBufferAttribute(t2, i2), er.fromBufferAttribute(t2, n2), a2.setScalar(0), a2.addScaledVector($n, r2.x), a2.addScaledVector(tr, r2.y), a2.addScaledVector(er, r2.z), a2;
    }
    static isFrontFacing(t2, e2, i2, n2) {
      return Gn.subVectors(i2, e2), Wn.subVectors(t2, e2), Gn.cross(Wn).dot(n2) < 0;
    }
    set(t2, e2, i2) {
      return this.a.copy(t2), this.b.copy(e2), this.c.copy(i2), this;
    }
    setFromPointsAndIndices(t2, e2, i2, n2) {
      return this.a.copy(t2[e2]), this.b.copy(t2[i2]), this.c.copy(t2[n2]), this;
    }
    setFromAttributeAndIndices(t2, e2, i2, n2) {
      return this.a.fromBufferAttribute(t2, e2), this.b.fromBufferAttribute(t2, i2), this.c.fromBufferAttribute(t2, n2), this;
    }
    clone() {
      return new this.constructor().copy(this);
    }
    copy(t2) {
      return this.a.copy(t2.a), this.b.copy(t2.b), this.c.copy(t2.c), this;
    }
    getArea() {
      return Gn.subVectors(this.c, this.b), Wn.subVectors(this.a, this.b), 0.5 * Gn.cross(Wn).length();
    }
    getMidpoint(t2) {
      return t2.addVectors(this.a, this.b).add(this.c).multiplyScalar(1 / 3);
    }
    getNormal(t2) {
      return _ir.getNormal(this.a, this.b, this.c, t2);
    }
    getPlane(t2) {
      return t2.setFromCoplanarPoints(this.a, this.b, this.c);
    }
    getBarycoord(t2, e2) {
      return _ir.getBarycoord(t2, this.a, this.b, this.c, e2);
    }
    getInterpolation(t2, e2, i2, n2, r2) {
      return _ir.getInterpolation(t2, this.a, this.b, this.c, e2, i2, n2, r2);
    }
    containsPoint(t2) {
      return _ir.containsPoint(t2, this.a, this.b, this.c);
    }
    isFrontFacing(t2) {
      return _ir.isFrontFacing(this.a, this.b, this.c, t2);
    }
    intersectsBox(t2) {
      return t2.intersectsTriangle(this);
    }
    closestPointToPoint(t2, e2) {
      const i2 = this.a, n2 = this.b, r2 = this.c;
      let a2, s2;
      Yn.subVectors(n2, i2), qn.subVectors(r2, i2), Zn.subVectors(t2, i2);
      const o2 = Yn.dot(Zn), l2 = qn.dot(Zn);
      if (o2 <= 0 && l2 <= 0)
        return e2.copy(i2);
      Qn.subVectors(t2, n2);
      const c2 = Yn.dot(Qn), h2 = qn.dot(Qn);
      if (c2 >= 0 && h2 <= c2)
        return e2.copy(n2);
      const d2 = o2 * h2 - c2 * l2;
      if (d2 <= 0 && o2 >= 0 && c2 <= 0)
        return a2 = o2 / (o2 - c2), e2.copy(i2).addScaledVector(Yn, a2);
      Jn.subVectors(t2, r2);
      const u2 = Yn.dot(Jn), p2 = qn.dot(Jn);
      if (p2 >= 0 && u2 <= p2)
        return e2.copy(r2);
      const f3 = u2 * l2 - o2 * p2;
      if (f3 <= 0 && l2 >= 0 && p2 <= 0)
        return s2 = l2 / (l2 - p2), e2.copy(i2).addScaledVector(qn, s2);
      const m2 = c2 * p2 - u2 * h2;
      if (m2 <= 0 && h2 - c2 >= 0 && u2 - p2 >= 0)
        return Kn.subVectors(r2, n2), s2 = (h2 - c2) / (h2 - c2 + (u2 - p2)), e2.copy(n2).addScaledVector(Kn, s2);
      const g2 = 1 / (m2 + f3 + d2);
      return a2 = f3 * g2, s2 = d2 * g2, e2.copy(i2).addScaledVector(Yn, a2).addScaledVector(qn, s2);
    }
    equals(t2) {
      return t2.a.equals(this.a) && t2.b.equals(this.b) && t2.c.equals(this.c);
    }
  };
  var nr = { aliceblue: 15792383, antiquewhite: 16444375, aqua: 65535, aquamarine: 8388564, azure: 15794175, beige: 16119260, bisque: 16770244, black: 0, blanchedalmond: 16772045, blue: 255, blueviolet: 9055202, brown: 10824234, burlywood: 14596231, cadetblue: 6266528, chartreuse: 8388352, chocolate: 13789470, coral: 16744272, cornflowerblue: 6591981, cornsilk: 16775388, crimson: 14423100, cyan: 65535, darkblue: 139, darkcyan: 35723, darkgoldenrod: 12092939, darkgray: 11119017, darkgreen: 25600, darkgrey: 11119017, darkkhaki: 12433259, darkmagenta: 9109643, darkolivegreen: 5597999, darkorange: 16747520, darkorchid: 10040012, darkred: 9109504, darksalmon: 15308410, darkseagreen: 9419919, darkslateblue: 4734347, darkslategray: 3100495, darkslategrey: 3100495, darkturquoise: 52945, darkviolet: 9699539, deeppink: 16716947, deepskyblue: 49151, dimgray: 6908265, dimgrey: 6908265, dodgerblue: 2003199, firebrick: 11674146, floralwhite: 16775920, forestgreen: 2263842, fuchsia: 16711935, gainsboro: 14474460, ghostwhite: 16316671, gold: 16766720, goldenrod: 14329120, gray: 8421504, green: 32768, greenyellow: 11403055, grey: 8421504, honeydew: 15794160, hotpink: 16738740, indianred: 13458524, indigo: 4915330, ivory: 16777200, khaki: 15787660, lavender: 15132410, lavenderblush: 16773365, lawngreen: 8190976, lemonchiffon: 16775885, lightblue: 11393254, lightcoral: 15761536, lightcyan: 14745599, lightgoldenrodyellow: 16448210, lightgray: 13882323, lightgreen: 9498256, lightgrey: 13882323, lightpink: 16758465, lightsalmon: 16752762, lightseagreen: 2142890, lightskyblue: 8900346, lightslategray: 7833753, lightslategrey: 7833753, lightsteelblue: 11584734, lightyellow: 16777184, lime: 65280, limegreen: 3329330, linen: 16445670, magenta: 16711935, maroon: 8388608, mediumaquamarine: 6737322, mediumblue: 205, mediumorchid: 12211667, mediumpurple: 9662683, mediumseagreen: 3978097, mediumslateblue: 8087790, mediumspringgreen: 64154, mediumturquoise: 4772300, mediumvioletred: 13047173, midnightblue: 1644912, mintcream: 16121850, mistyrose: 16770273, moccasin: 16770229, navajowhite: 16768685, navy: 128, oldlace: 16643558, olive: 8421376, olivedrab: 7048739, orange: 16753920, orangered: 16729344, orchid: 14315734, palegoldenrod: 15657130, palegreen: 10025880, paleturquoise: 11529966, palevioletred: 14381203, papayawhip: 16773077, peachpuff: 16767673, peru: 13468991, pink: 16761035, plum: 14524637, powderblue: 11591910, purple: 8388736, rebeccapurple: 6697881, red: 16711680, rosybrown: 12357519, royalblue: 4286945, saddlebrown: 9127187, salmon: 16416882, sandybrown: 16032864, seagreen: 3050327, seashell: 16774638, sienna: 10506797, silver: 12632256, skyblue: 8900331, slateblue: 6970061, slategray: 7372944, slategrey: 7372944, snow: 16775930, springgreen: 65407, steelblue: 4620980, tan: 13808780, teal: 32896, thistle: 14204888, tomato: 16737095, turquoise: 4251856, violet: 15631086, wheat: 16113331, white: 16777215, whitesmoke: 16119285, yellow: 16776960, yellowgreen: 10145074 };
  var rr = { h: 0, s: 0, l: 0 };
  var ar = { h: 0, s: 0, l: 0 };
  function sr(t2, e2, i2) {
    return i2 < 0 && (i2 += 1), i2 > 1 && (i2 -= 1), i2 < 1 / 6 ? t2 + 6 * (e2 - t2) * i2 : i2 < 0.5 ? e2 : i2 < 2 / 3 ? t2 + 6 * (e2 - t2) * (2 / 3 - i2) : t2;
  }
  var or = class {
    constructor(t2, e2, i2) {
      return this.isColor = true, this.r = 1, this.g = 1, this.b = 1, this.set(t2, e2, i2);
    }
    set(t2, e2, i2) {
      if (void 0 === e2 && void 0 === i2) {
        const e3 = t2;
        e3 && e3.isColor ? this.copy(e3) : "number" == typeof e3 ? this.setHex(e3) : "string" == typeof e3 && this.setStyle(e3);
      } else
        this.setRGB(t2, e2, i2);
      return this;
    }
    setScalar(t2) {
      return this.r = t2, this.g = t2, this.b = t2, this;
    }
    setHex(t2, e2 = ze) {
      return t2 = Math.floor(t2), this.r = (t2 >> 16 & 255) / 255, this.g = (t2 >> 8 & 255) / 255, this.b = (255 & t2) / 255, Ti.colorSpaceToWorking(this, e2), this;
    }
    setRGB(t2, e2, i2, n2 = Ti.workingColorSpace) {
      return this.r = t2, this.g = e2, this.b = i2, Ti.colorSpaceToWorking(this, n2), this;
    }
    setHSL(t2, e2, i2, n2 = Ti.workingColorSpace) {
      if (t2 = (t2 % 1 + 1) % 1, e2 = li(e2, 0, 1), i2 = li(i2, 0, 1), 0 === e2)
        this.r = this.g = this.b = i2;
      else {
        const n3 = i2 <= 0.5 ? i2 * (1 + e2) : i2 + e2 - i2 * e2, r2 = 2 * i2 - n3;
        this.r = sr(r2, n3, t2 + 1 / 3), this.g = sr(r2, n3, t2), this.b = sr(r2, n3, t2 - 1 / 3);
      }
      return Ti.colorSpaceToWorking(this, n2), this;
    }
    setStyle(t2, e2 = ze) {
      function i2(e3) {
        void 0 !== e3 && parseFloat(e3) < 1 && console.warn("THREE.Color: Alpha component of " + t2 + " will be ignored.");
      }
      let n2;
      if (n2 = /^(\w+)\(([^\)]*)\)/.exec(t2)) {
        let r2;
        const a2 = n2[2];
        switch (n2[1]) {
          case "rgb":
          case "rgba":
            if (r2 = /^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a2))
              return i2(r2[4]), this.setRGB(Math.min(255, parseInt(r2[1], 10)) / 255, Math.min(255, parseInt(r2[2], 10)) / 255, Math.min(255, parseInt(r2[3], 10)) / 255, e2);
            if (r2 = /^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a2))
              return i2(r2[4]), this.setRGB(Math.min(100, parseInt(r2[1], 10)) / 100, Math.min(100, parseInt(r2[2], 10)) / 100, Math.min(100, parseInt(r2[3], 10)) / 100, e2);
            break;
          case "hsl":
          case "hsla":
            if (r2 = /^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a2))
              return i2(r2[4]), this.setHSL(parseFloat(r2[1]) / 360, parseFloat(r2[2]) / 100, parseFloat(r2[3]) / 100, e2);
            break;
          default:
            console.warn("THREE.Color: Unknown color model " + t2);
        }
      } else if (n2 = /^\#([A-Fa-f\d]+)$/.exec(t2)) {
        const i3 = n2[1], r2 = i3.length;
        if (3 === r2)
          return this.setRGB(parseInt(i3.charAt(0), 16) / 15, parseInt(i3.charAt(1), 16) / 15, parseInt(i3.charAt(2), 16) / 15, e2);
        if (6 === r2)
          return this.setHex(parseInt(i3, 16), e2);
        console.warn("THREE.Color: Invalid hex color " + t2);
      } else if (t2 && t2.length > 0)
        return this.setColorName(t2, e2);
      return this;
    }
    setColorName(t2, e2 = ze) {
      const i2 = nr[t2.toLowerCase()];
      return void 0 !== i2 ? this.setHex(i2, e2) : console.warn("THREE.Color: Unknown color " + t2), this;
    }
    clone() {
      return new this.constructor(this.r, this.g, this.b);
    }
    copy(t2) {
      return this.r = t2.r, this.g = t2.g, this.b = t2.b, this;
    }
    copySRGBToLinear(t2) {
      return this.r = Ai(t2.r), this.g = Ai(t2.g), this.b = Ai(t2.b), this;
    }
    copyLinearToSRGB(t2) {
      return this.r = Ri(t2.r), this.g = Ri(t2.g), this.b = Ri(t2.b), this;
    }
    convertSRGBToLinear() {
      return this.copySRGBToLinear(this), this;
    }
    convertLinearToSRGB() {
      return this.copyLinearToSRGB(this), this;
    }
    getHex(t2 = ze) {
      return Ti.workingToColorSpace(lr.copy(this), t2), 65536 * Math.round(li(255 * lr.r, 0, 255)) + 256 * Math.round(li(255 * lr.g, 0, 255)) + Math.round(li(255 * lr.b, 0, 255));
    }
    getHexString(t2 = ze) {
      return ("000000" + this.getHex(t2).toString(16)).slice(-6);
    }
    getHSL(t2, e2 = Ti.workingColorSpace) {
      Ti.workingToColorSpace(lr.copy(this), e2);
      const i2 = lr.r, n2 = lr.g, r2 = lr.b, a2 = Math.max(i2, n2, r2), s2 = Math.min(i2, n2, r2);
      let o2, l2;
      const c2 = (s2 + a2) / 2;
      if (s2 === a2)
        o2 = 0, l2 = 0;
      else {
        const t3 = a2 - s2;
        switch (l2 = c2 <= 0.5 ? t3 / (a2 + s2) : t3 / (2 - a2 - s2), a2) {
          case i2:
            o2 = (n2 - r2) / t3 + (n2 < r2 ? 6 : 0);
            break;
          case n2:
            o2 = (r2 - i2) / t3 + 2;
            break;
          case r2:
            o2 = (i2 - n2) / t3 + 4;
        }
        o2 /= 6;
      }
      return t2.h = o2, t2.s = l2, t2.l = c2, t2;
    }
    getRGB(t2, e2 = Ti.workingColorSpace) {
      return Ti.workingToColorSpace(lr.copy(this), e2), t2.r = lr.r, t2.g = lr.g, t2.b = lr.b, t2;
    }
    getStyle(t2 = ze) {
      Ti.workingToColorSpace(lr.copy(this), t2);
      const e2 = lr.r, i2 = lr.g, n2 = lr.b;
      return t2 !== ze ? `color(${t2} ${e2.toFixed(3)} ${i2.toFixed(3)} ${n2.toFixed(3)})` : `rgb(${Math.round(255 * e2)},${Math.round(255 * i2)},${Math.round(255 * n2)})`;
    }
    offsetHSL(t2, e2, i2) {
      return this.getHSL(rr), this.setHSL(rr.h + t2, rr.s + e2, rr.l + i2);
    }
    add(t2) {
      return this.r += t2.r, this.g += t2.g, this.b += t2.b, this;
    }
    addColors(t2, e2) {
      return this.r = t2.r + e2.r, this.g = t2.g + e2.g, this.b = t2.b + e2.b, this;
    }
    addScalar(t2) {
      return this.r += t2, this.g += t2, this.b += t2, this;
    }
    sub(t2) {
      return this.r = Math.max(0, this.r - t2.r), this.g = Math.max(0, this.g - t2.g), this.b = Math.max(0, this.b - t2.b), this;
    }
    multiply(t2) {
      return this.r *= t2.r, this.g *= t2.g, this.b *= t2.b, this;
    }
    multiplyScalar(t2) {
      return this.r *= t2, this.g *= t2, this.b *= t2, this;
    }
    lerp(t2, e2) {
      return this.r += (t2.r - this.r) * e2, this.g += (t2.g - this.g) * e2, this.b += (t2.b - this.b) * e2, this;
    }
    lerpColors(t2, e2, i2) {
      return this.r = t2.r + (e2.r - t2.r) * i2, this.g = t2.g + (e2.g - t2.g) * i2, this.b = t2.b + (e2.b - t2.b) * i2, this;
    }
    lerpHSL(t2, e2) {
      this.getHSL(rr), t2.getHSL(ar);
      const i2 = ci(rr.h, ar.h, e2), n2 = ci(rr.s, ar.s, e2), r2 = ci(rr.l, ar.l, e2);
      return this.setHSL(i2, n2, r2), this;
    }
    setFromVector3(t2) {
      return this.r = t2.x, this.g = t2.y, this.b = t2.z, this;
    }
    applyMatrix3(t2) {
      const e2 = this.r, i2 = this.g, n2 = this.b, r2 = t2.elements;
      return this.r = r2[0] * e2 + r2[3] * i2 + r2[6] * n2, this.g = r2[1] * e2 + r2[4] * i2 + r2[7] * n2, this.b = r2[2] * e2 + r2[5] * i2 + r2[8] * n2, this;
    }
    equals(t2) {
      return t2.r === this.r && t2.g === this.g && t2.b === this.b;
    }
    fromArray(t2, e2 = 0) {
      return this.r = t2[e2], this.g = t2[e2 + 1], this.b = t2[e2 + 2], this;
    }
    toArray(t2 = [], e2 = 0) {
      return t2[e2] = this.r, t2[e2 + 1] = this.g, t2[e2 + 2] = this.b, t2;
    }
    fromBufferAttribute(t2, e2) {
      return this.r = t2.getX(e2), this.g = t2.getY(e2), this.b = t2.getZ(e2), this;
    }
    toJSON() {
      return this.getHex();
    }
    *[Symbol.iterator]() {
      yield this.r, yield this.g, yield this.b;
    }
  };
  var lr = new or();
  or.NAMES = nr;
  var cr = 0;
  var hr = class extends ni {
    constructor() {
      super(), this.isMaterial = true, Object.defineProperty(this, "id", { value: cr++ }), this.uuid = oi(), this.name = "", this.type = "Material", this.blending = 1, this.side = 0, this.vertexColors = false, this.opacity = 1, this.transparent = false, this.alphaHash = false, this.blendSrc = 204, this.blendDst = 205, this.blendEquation = lt, this.blendSrcAlpha = null, this.blendDstAlpha = null, this.blendEquationAlpha = null, this.blendColor = new or(0, 0, 0), this.blendAlpha = 0, this.depthFunc = 3, this.depthTest = true, this.depthWrite = true, this.stencilWriteMask = 255, this.stencilFunc = 519, this.stencilRef = 0, this.stencilFuncMask = 255, this.stencilFail = Ge, this.stencilZFail = Ge, this.stencilZPass = Ge, this.stencilWrite = false, this.clippingPlanes = null, this.clipIntersection = false, this.clipShadows = false, this.shadowSide = null, this.colorWrite = true, this.precision = null, this.polygonOffset = false, this.polygonOffsetFactor = 0, this.polygonOffsetUnits = 0, this.dithering = false, this.alphaToCoverage = false, this.premultipliedAlpha = false, this.forceSinglePass = false, this.allowOverride = true, this.visible = true, this.toneMapped = true, this.userData = {}, this.version = 0, this._alphaTest = 0;
    }
    get alphaTest() {
      return this._alphaTest;
    }
    set alphaTest(t2) {
      this._alphaTest > 0 != t2 > 0 && this.version++, this._alphaTest = t2;
    }
    onBeforeRender() {
    }
    onBeforeCompile() {
    }
    customProgramCacheKey() {
      return this.onBeforeCompile.toString();
    }
    setValues(t2) {
      if (void 0 !== t2)
        for (const e2 in t2) {
          const i2 = t2[e2];
          if (void 0 === i2) {
            console.warn(`THREE.Material: parameter '${e2}' has value of undefined.`);
            continue;
          }
          const n2 = this[e2];
          void 0 !== n2 ? n2 && n2.isColor ? n2.set(i2) : n2 && n2.isVector3 && i2 && i2.isVector3 ? n2.copy(i2) : this[e2] = i2 : console.warn(`THREE.Material: '${e2}' is not a property of THREE.${this.type}.`);
        }
    }
    toJSON(t2) {
      const e2 = void 0 === t2 || "string" == typeof t2;
      e2 && (t2 = { textures: {}, images: {} });
      const i2 = { metadata: { version: 4.7, type: "Material", generator: "Material.toJSON" } };
      function n2(t3) {
        const e3 = [];
        for (const i3 in t3) {
          const n3 = t3[i3];
          delete n3.metadata, e3.push(n3);
        }
        return e3;
      }
      if (i2.uuid = this.uuid, i2.type = this.type, "" !== this.name && (i2.name = this.name), this.color && this.color.isColor && (i2.color = this.color.getHex()), void 0 !== this.roughness && (i2.roughness = this.roughness), void 0 !== this.metalness && (i2.metalness = this.metalness), void 0 !== this.sheen && (i2.sheen = this.sheen), this.sheenColor && this.sheenColor.isColor && (i2.sheenColor = this.sheenColor.getHex()), void 0 !== this.sheenRoughness && (i2.sheenRoughness = this.sheenRoughness), this.emissive && this.emissive.isColor && (i2.emissive = this.emissive.getHex()), void 0 !== this.emissiveIntensity && 1 !== this.emissiveIntensity && (i2.emissiveIntensity = this.emissiveIntensity), this.specular && this.specular.isColor && (i2.specular = this.specular.getHex()), void 0 !== this.specularIntensity && (i2.specularIntensity = this.specularIntensity), this.specularColor && this.specularColor.isColor && (i2.specularColor = this.specularColor.getHex()), void 0 !== this.shininess && (i2.shininess = this.shininess), void 0 !== this.clearcoat && (i2.clearcoat = this.clearcoat), void 0 !== this.clearcoatRoughness && (i2.clearcoatRoughness = this.clearcoatRoughness), this.clearcoatMap && this.clearcoatMap.isTexture && (i2.clearcoatMap = this.clearcoatMap.toJSON(t2).uuid), this.clearcoatRoughnessMap && this.clearcoatRoughnessMap.isTexture && (i2.clearcoatRoughnessMap = this.clearcoatRoughnessMap.toJSON(t2).uuid), this.clearcoatNormalMap && this.clearcoatNormalMap.isTexture && (i2.clearcoatNormalMap = this.clearcoatNormalMap.toJSON(t2).uuid, i2.clearcoatNormalScale = this.clearcoatNormalScale.toArray()), void 0 !== this.dispersion && (i2.dispersion = this.dispersion), void 0 !== this.iridescence && (i2.iridescence = this.iridescence), void 0 !== this.iridescenceIOR && (i2.iridescenceIOR = this.iridescenceIOR), void 0 !== this.iridescenceThicknessRange && (i2.iridescenceThicknessRange = this.iridescenceThicknessRange), this.iridescenceMap && this.iridescenceMap.isTexture && (i2.iridescenceMap = this.iridescenceMap.toJSON(t2).uuid), this.iridescenceThicknessMap && this.iridescenceThicknessMap.isTexture && (i2.iridescenceThicknessMap = this.iridescenceThicknessMap.toJSON(t2).uuid), void 0 !== this.anisotropy && (i2.anisotropy = this.anisotropy), void 0 !== this.anisotropyRotation && (i2.anisotropyRotation = this.anisotropyRotation), this.anisotropyMap && this.anisotropyMap.isTexture && (i2.anisotropyMap = this.anisotropyMap.toJSON(t2).uuid), this.map && this.map.isTexture && (i2.map = this.map.toJSON(t2).uuid), this.matcap && this.matcap.isTexture && (i2.matcap = this.matcap.toJSON(t2).uuid), this.alphaMap && this.alphaMap.isTexture && (i2.alphaMap = this.alphaMap.toJSON(t2).uuid), this.lightMap && this.lightMap.isTexture && (i2.lightMap = this.lightMap.toJSON(t2).uuid, i2.lightMapIntensity = this.lightMapIntensity), this.aoMap && this.aoMap.isTexture && (i2.aoMap = this.aoMap.toJSON(t2).uuid, i2.aoMapIntensity = this.aoMapIntensity), this.bumpMap && this.bumpMap.isTexture && (i2.bumpMap = this.bumpMap.toJSON(t2).uuid, i2.bumpScale = this.bumpScale), this.normalMap && this.normalMap.isTexture && (i2.normalMap = this.normalMap.toJSON(t2).uuid, i2.normalMapType = this.normalMapType, i2.normalScale = this.normalScale.toArray()), this.displacementMap && this.displacementMap.isTexture && (i2.displacementMap = this.displacementMap.toJSON(t2).uuid, i2.displacementScale = this.displacementScale, i2.displacementBias = this.displacementBias), this.roughnessMap && this.roughnessMap.isTexture && (i2.roughnessMap = this.roughnessMap.toJSON(t2).uuid), this.metalnessMap && this.metalnessMap.isTexture && (i2.metalnessMap = this.metalnessMap.toJSON(t2).uuid), this.emissiveMap && this.emissiveMap.isTexture && (i2.emissiveMap = this.emissiveMap.toJSON(t2).uuid), this.specularMap && this.specularMap.isTexture && (i2.specularMap = this.specularMap.toJSON(t2).uuid), this.specularIntensityMap && this.specularIntensityMap.isTexture && (i2.specularIntensityMap = this.specularIntensityMap.toJSON(t2).uuid), this.specularColorMap && this.specularColorMap.isTexture && (i2.specularColorMap = this.specularColorMap.toJSON(t2).uuid), this.envMap && this.envMap.isTexture && (i2.envMap = this.envMap.toJSON(t2).uuid, void 0 !== this.combine && (i2.combine = this.combine)), void 0 !== this.envMapRotation && (i2.envMapRotation = this.envMapRotation.toArray()), void 0 !== this.envMapIntensity && (i2.envMapIntensity = this.envMapIntensity), void 0 !== this.reflectivity && (i2.reflectivity = this.reflectivity), void 0 !== this.refractionRatio && (i2.refractionRatio = this.refractionRatio), this.gradientMap && this.gradientMap.isTexture && (i2.gradientMap = this.gradientMap.toJSON(t2).uuid), void 0 !== this.transmission && (i2.transmission = this.transmission), this.transmissionMap && this.transmissionMap.isTexture && (i2.transmissionMap = this.transmissionMap.toJSON(t2).uuid), void 0 !== this.thickness && (i2.thickness = this.thickness), this.thicknessMap && this.thicknessMap.isTexture && (i2.thicknessMap = this.thicknessMap.toJSON(t2).uuid), void 0 !== this.attenuationDistance && this.attenuationDistance !== 1 / 0 && (i2.attenuationDistance = this.attenuationDistance), void 0 !== this.attenuationColor && (i2.attenuationColor = this.attenuationColor.getHex()), void 0 !== this.size && (i2.size = this.size), null !== this.shadowSide && (i2.shadowSide = this.shadowSide), void 0 !== this.sizeAttenuation && (i2.sizeAttenuation = this.sizeAttenuation), 1 !== this.blending && (i2.blending = this.blending), 0 !== this.side && (i2.side = this.side), true === this.vertexColors && (i2.vertexColors = true), this.opacity < 1 && (i2.opacity = this.opacity), true === this.transparent && (i2.transparent = true), 204 !== this.blendSrc && (i2.blendSrc = this.blendSrc), 205 !== this.blendDst && (i2.blendDst = this.blendDst), this.blendEquation !== lt && (i2.blendEquation = this.blendEquation), null !== this.blendSrcAlpha && (i2.blendSrcAlpha = this.blendSrcAlpha), null !== this.blendDstAlpha && (i2.blendDstAlpha = this.blendDstAlpha), null !== this.blendEquationAlpha && (i2.blendEquationAlpha = this.blendEquationAlpha), this.blendColor && this.blendColor.isColor && (i2.blendColor = this.blendColor.getHex()), 0 !== this.blendAlpha && (i2.blendAlpha = this.blendAlpha), 3 !== this.depthFunc && (i2.depthFunc = this.depthFunc), false === this.depthTest && (i2.depthTest = this.depthTest), false === this.depthWrite && (i2.depthWrite = this.depthWrite), false === this.colorWrite && (i2.colorWrite = this.colorWrite), 255 !== this.stencilWriteMask && (i2.stencilWriteMask = this.stencilWriteMask), 519 !== this.stencilFunc && (i2.stencilFunc = this.stencilFunc), 0 !== this.stencilRef && (i2.stencilRef = this.stencilRef), 255 !== this.stencilFuncMask && (i2.stencilFuncMask = this.stencilFuncMask), this.stencilFail !== Ge && (i2.stencilFail = this.stencilFail), this.stencilZFail !== Ge && (i2.stencilZFail = this.stencilZFail), this.stencilZPass !== Ge && (i2.stencilZPass = this.stencilZPass), true === this.stencilWrite && (i2.stencilWrite = this.stencilWrite), void 0 !== this.rotation && 0 !== this.rotation && (i2.rotation = this.rotation), true === this.polygonOffset && (i2.polygonOffset = true), 0 !== this.polygonOffsetFactor && (i2.polygonOffsetFactor = this.polygonOffsetFactor), 0 !== this.polygonOffsetUnits && (i2.polygonOffsetUnits = this.polygonOffsetUnits), void 0 !== this.linewidth && 1 !== this.linewidth && (i2.linewidth = this.linewidth), void 0 !== this.dashSize && (i2.dashSize = this.dashSize), void 0 !== this.gapSize && (i2.gapSize = this.gapSize), void 0 !== this.scale && (i2.scale = this.scale), true === this.dithering && (i2.dithering = true), this.alphaTest > 0 && (i2.alphaTest = this.alphaTest), true === this.alphaHash && (i2.alphaHash = true), true === this.alphaToCoverage && (i2.alphaToCoverage = true), true === this.premultipliedAlpha && (i2.premultipliedAlpha = true), true === this.forceSinglePass && (i2.forceSinglePass = true), true === this.wireframe && (i2.wireframe = true), this.wireframeLinewidth > 1 && (i2.wireframeLinewidth = this.wireframeLinewidth), "round" !== this.wireframeLinecap && (i2.wireframeLinecap = this.wireframeLinecap), "round" !== this.wireframeLinejoin && (i2.wireframeLinejoin = this.wireframeLinejoin), true === this.flatShading && (i2.flatShading = true), false === this.visible && (i2.visible = false), false === this.toneMapped && (i2.toneMapped = false), false === this.fog && (i2.fog = false), Object.keys(this.userData).length > 0 && (i2.userData = this.userData), e2) {
        const e3 = n2(t2.textures), r2 = n2(t2.images);
        e3.length > 0 && (i2.textures = e3), r2.length > 0 && (i2.images = r2);
      }
      return i2;
    }
    clone() {
      return new this.constructor().copy(this);
    }
    copy(t2) {
      this.name = t2.name, this.blending = t2.blending, this.side = t2.side, this.vertexColors = t2.vertexColors, this.opacity = t2.opacity, this.transparent = t2.transparent, this.blendSrc = t2.blendSrc, this.blendDst = t2.blendDst, this.blendEquation = t2.blendEquation, this.blendSrcAlpha = t2.blendSrcAlpha, this.blendDstAlpha = t2.blendDstAlpha, this.blendEquationAlpha = t2.blendEquationAlpha, this.blendColor.copy(t2.blendColor), this.blendAlpha = t2.blendAlpha, this.depthFunc = t2.depthFunc, this.depthTest = t2.depthTest, this.depthWrite = t2.depthWrite, this.stencilWriteMask = t2.stencilWriteMask, this.stencilFunc = t2.stencilFunc, this.stencilRef = t2.stencilRef, this.stencilFuncMask = t2.stencilFuncMask, this.stencilFail = t2.stencilFail, this.stencilZFail = t2.stencilZFail, this.stencilZPass = t2.stencilZPass, this.stencilWrite = t2.stencilWrite;
      const e2 = t2.clippingPlanes;
      let i2 = null;
      if (null !== e2) {
        const t3 = e2.length;
        i2 = new Array(t3);
        for (let n2 = 0; n2 !== t3; ++n2)
          i2[n2] = e2[n2].clone();
      }
      return this.clippingPlanes = i2, this.clipIntersection = t2.clipIntersection, this.clipShadows = t2.clipShadows, this.shadowSide = t2.shadowSide, this.colorWrite = t2.colorWrite, this.precision = t2.precision, this.polygonOffset = t2.polygonOffset, this.polygonOffsetFactor = t2.polygonOffsetFactor, this.polygonOffsetUnits = t2.polygonOffsetUnits, this.dithering = t2.dithering, this.alphaTest = t2.alphaTest, this.alphaHash = t2.alphaHash, this.alphaToCoverage = t2.alphaToCoverage, this.premultipliedAlpha = t2.premultipliedAlpha, this.forceSinglePass = t2.forceSinglePass, this.visible = t2.visible, this.toneMapped = t2.toneMapped, this.userData = JSON.parse(JSON.stringify(t2.userData)), this;
    }
    dispose() {
      this.dispatchEvent({ type: "dispose" });
    }
    set needsUpdate(t2) {
      true === t2 && this.version++;
    }
  };
  var dr = class extends hr {
    constructor(t2) {
      super(), this.isMeshBasicMaterial = true, this.type = "MeshBasicMaterial", this.color = new or(16777215), this.map = null, this.lightMap = null, this.lightMapIntensity = 1, this.aoMap = null, this.aoMapIntensity = 1, this.specularMap = null, this.alphaMap = null, this.envMap = null, this.envMapRotation = new wn(), this.combine = 0, this.reflectivity = 1, this.refractionRatio = 0.98, this.wireframe = false, this.wireframeLinewidth = 1, this.wireframeLinecap = "round", this.wireframeLinejoin = "round", this.fog = true, this.setValues(t2);
    }
    copy(t2) {
      return super.copy(t2), this.color.copy(t2.color), this.map = t2.map, this.lightMap = t2.lightMap, this.lightMapIntensity = t2.lightMapIntensity, this.aoMap = t2.aoMap, this.aoMapIntensity = t2.aoMapIntensity, this.specularMap = t2.specularMap, this.alphaMap = t2.alphaMap, this.envMap = t2.envMap, this.envMapRotation.copy(t2.envMapRotation), this.combine = t2.combine, this.reflectivity = t2.reflectivity, this.refractionRatio = t2.refractionRatio, this.wireframe = t2.wireframe, this.wireframeLinewidth = t2.wireframeLinewidth, this.wireframeLinecap = t2.wireframeLinecap, this.wireframeLinejoin = t2.wireframeLinejoin, this.fog = t2.fog, this;
    }
  };
  var ur = new fi();
  var pr = new ui();
  var fr = 0;
  var mr = class {
    constructor(t2, e2, i2 = false) {
      if (Array.isArray(t2))
        throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");
      this.isBufferAttribute = true, Object.defineProperty(this, "id", { value: fr++ }), this.name = "", this.array = t2, this.itemSize = e2, this.count = void 0 !== t2 ? t2.length / e2 : 0, this.normalized = i2, this.usage = Je, this.updateRanges = [], this.gpuType = Zt, this.version = 0;
    }
    onUploadCallback() {
    }
    set needsUpdate(t2) {
      true === t2 && this.version++;
    }
    setUsage(t2) {
      return this.usage = t2, this;
    }
    addUpdateRange(t2, e2) {
      this.updateRanges.push({ start: t2, count: e2 });
    }
    clearUpdateRanges() {
      this.updateRanges.length = 0;
    }
    copy(t2) {
      return this.name = t2.name, this.array = new t2.array.constructor(t2.array), this.itemSize = t2.itemSize, this.count = t2.count, this.normalized = t2.normalized, this.usage = t2.usage, this.gpuType = t2.gpuType, this;
    }
    copyAt(t2, e2, i2) {
      t2 *= this.itemSize, i2 *= e2.itemSize;
      for (let n2 = 0, r2 = this.itemSize; n2 < r2; n2++)
        this.array[t2 + n2] = e2.array[i2 + n2];
      return this;
    }
    copyArray(t2) {
      return this.array.set(t2), this;
    }
    applyMatrix3(t2) {
      if (2 === this.itemSize)
        for (let e2 = 0, i2 = this.count; e2 < i2; e2++)
          pr.fromBufferAttribute(this, e2), pr.applyMatrix3(t2), this.setXY(e2, pr.x, pr.y);
      else if (3 === this.itemSize)
        for (let e2 = 0, i2 = this.count; e2 < i2; e2++)
          ur.fromBufferAttribute(this, e2), ur.applyMatrix3(t2), this.setXYZ(e2, ur.x, ur.y, ur.z);
      return this;
    }
    applyMatrix4(t2) {
      for (let e2 = 0, i2 = this.count; e2 < i2; e2++)
        ur.fromBufferAttribute(this, e2), ur.applyMatrix4(t2), this.setXYZ(e2, ur.x, ur.y, ur.z);
      return this;
    }
    applyNormalMatrix(t2) {
      for (let e2 = 0, i2 = this.count; e2 < i2; e2++)
        ur.fromBufferAttribute(this, e2), ur.applyNormalMatrix(t2), this.setXYZ(e2, ur.x, ur.y, ur.z);
      return this;
    }
    transformDirection(t2) {
      for (let e2 = 0, i2 = this.count; e2 < i2; e2++)
        ur.fromBufferAttribute(this, e2), ur.transformDirection(t2), this.setXYZ(e2, ur.x, ur.y, ur.z);
      return this;
    }
    set(t2, e2 = 0) {
      return this.array.set(t2, e2), this;
    }
    getComponent(t2, e2) {
      let i2 = this.array[t2 * this.itemSize + e2];
      return this.normalized && (i2 = hi(i2, this.array)), i2;
    }
    setComponent(t2, e2, i2) {
      return this.normalized && (i2 = di(i2, this.array)), this.array[t2 * this.itemSize + e2] = i2, this;
    }
    getX(t2) {
      let e2 = this.array[t2 * this.itemSize];
      return this.normalized && (e2 = hi(e2, this.array)), e2;
    }
    setX(t2, e2) {
      return this.normalized && (e2 = di(e2, this.array)), this.array[t2 * this.itemSize] = e2, this;
    }
    getY(t2) {
      let e2 = this.array[t2 * this.itemSize + 1];
      return this.normalized && (e2 = hi(e2, this.array)), e2;
    }
    setY(t2, e2) {
      return this.normalized && (e2 = di(e2, this.array)), this.array[t2 * this.itemSize + 1] = e2, this;
    }
    getZ(t2) {
      let e2 = this.array[t2 * this.itemSize + 2];
      return this.normalized && (e2 = hi(e2, this.array)), e2;
    }
    setZ(t2, e2) {
      return this.normalized && (e2 = di(e2, this.array)), this.array[t2 * this.itemSize + 2] = e2, this;
    }
    getW(t2) {
      let e2 = this.array[t2 * this.itemSize + 3];
      return this.normalized && (e2 = hi(e2, this.array)), e2;
    }
    setW(t2, e2) {
      return this.normalized && (e2 = di(e2, this.array)), this.array[t2 * this.itemSize + 3] = e2, this;
    }
    setXY(t2, e2, i2) {
      return t2 *= this.itemSize, this.normalized && (e2 = di(e2, this.array), i2 = di(i2, this.array)), this.array[t2 + 0] = e2, this.array[t2 + 1] = i2, this;
    }
    setXYZ(t2, e2, i2, n2) {
      return t2 *= this.itemSize, this.normalized && (e2 = di(e2, this.array), i2 = di(i2, this.array), n2 = di(n2, this.array)), this.array[t2 + 0] = e2, this.array[t2 + 1] = i2, this.array[t2 + 2] = n2, this;
    }
    setXYZW(t2, e2, i2, n2, r2) {
      return t2 *= this.itemSize, this.normalized && (e2 = di(e2, this.array), i2 = di(i2, this.array), n2 = di(n2, this.array), r2 = di(r2, this.array)), this.array[t2 + 0] = e2, this.array[t2 + 1] = i2, this.array[t2 + 2] = n2, this.array[t2 + 3] = r2, this;
    }
    onUpload(t2) {
      return this.onUploadCallback = t2, this;
    }
    clone() {
      return new this.constructor(this.array, this.itemSize).copy(this);
    }
    toJSON() {
      const t2 = { itemSize: this.itemSize, type: this.array.constructor.name, array: Array.from(this.array), normalized: this.normalized };
      return "" !== this.name && (t2.name = this.name), this.usage !== Je && (t2.usage = this.usage), t2;
    }
  };
  var gr = class extends mr {
    constructor(t2, e2, i2) {
      super(new Uint16Array(t2), e2, i2);
    }
  };
  var vr = class extends mr {
    constructor(t2, e2, i2) {
      super(new Uint32Array(t2), e2, i2);
    }
  };
  var xr = class extends mr {
    constructor(t2, e2, i2) {
      super(new Float32Array(t2), e2, i2);
    }
  };
  var yr = 0;
  var Mr = new mn();
  var _r = new Hn();
  var Sr = new fi();
  var br = new Vi();
  var Er = new Vi();
  var wr = new fi();
  var Tr = class _Tr extends ni {
    constructor() {
      super(), this.isBufferGeometry = true, Object.defineProperty(this, "id", { value: yr++ }), this.uuid = oi(), this.name = "", this.type = "BufferGeometry", this.index = null, this.indirect = null, this.attributes = {}, this.morphAttributes = {}, this.morphTargetsRelative = false, this.groups = [], this.boundingBox = null, this.boundingSphere = null, this.drawRange = { start: 0, count: 1 / 0 }, this.userData = {};
    }
    getIndex() {
      return this.index;
    }
    setIndex(t2) {
      return this.index = Array.isArray(t2) ? new (yi(t2) ? vr : gr)(t2, 1) : t2, this;
    }
    setIndirect(t2) {
      return this.indirect = t2, this;
    }
    getIndirect() {
      return this.indirect;
    }
    getAttribute(t2) {
      return this.attributes[t2];
    }
    setAttribute(t2, e2) {
      return this.attributes[t2] = e2, this;
    }
    deleteAttribute(t2) {
      return delete this.attributes[t2], this;
    }
    hasAttribute(t2) {
      return void 0 !== this.attributes[t2];
    }
    addGroup(t2, e2, i2 = 0) {
      this.groups.push({ start: t2, count: e2, materialIndex: i2 });
    }
    clearGroups() {
      this.groups = [];
    }
    setDrawRange(t2, e2) {
      this.drawRange.start = t2, this.drawRange.count = e2;
    }
    applyMatrix4(t2) {
      const e2 = this.attributes.position;
      void 0 !== e2 && (e2.applyMatrix4(t2), e2.needsUpdate = true);
      const i2 = this.attributes.normal;
      if (void 0 !== i2) {
        const e3 = new vi().getNormalMatrix(t2);
        i2.applyNormalMatrix(e3), i2.needsUpdate = true;
      }
      const n2 = this.attributes.tangent;
      return void 0 !== n2 && (n2.transformDirection(t2), n2.needsUpdate = true), null !== this.boundingBox && this.computeBoundingBox(), null !== this.boundingSphere && this.computeBoundingSphere(), this;
    }
    applyQuaternion(t2) {
      return Mr.makeRotationFromQuaternion(t2), this.applyMatrix4(Mr), this;
    }
    rotateX(t2) {
      return Mr.makeRotationX(t2), this.applyMatrix4(Mr), this;
    }
    rotateY(t2) {
      return Mr.makeRotationY(t2), this.applyMatrix4(Mr), this;
    }
    rotateZ(t2) {
      return Mr.makeRotationZ(t2), this.applyMatrix4(Mr), this;
    }
    translate(t2, e2, i2) {
      return Mr.makeTranslation(t2, e2, i2), this.applyMatrix4(Mr), this;
    }
    scale(t2, e2, i2) {
      return Mr.makeScale(t2, e2, i2), this.applyMatrix4(Mr), this;
    }
    lookAt(t2) {
      return _r.lookAt(t2), _r.updateMatrix(), this.applyMatrix4(_r.matrix), this;
    }
    center() {
      return this.computeBoundingBox(), this.boundingBox.getCenter(Sr).negate(), this.translate(Sr.x, Sr.y, Sr.z), this;
    }
    setFromPoints(t2) {
      const e2 = this.getAttribute("position");
      if (void 0 === e2) {
        const e3 = [];
        for (let i2 = 0, n2 = t2.length; i2 < n2; i2++) {
          const n3 = t2[i2];
          e3.push(n3.x, n3.y, n3.z || 0);
        }
        this.setAttribute("position", new xr(e3, 3));
      } else {
        const i2 = Math.min(t2.length, e2.count);
        for (let n2 = 0; n2 < i2; n2++) {
          const i3 = t2[n2];
          e2.setXYZ(n2, i3.x, i3.y, i3.z || 0);
        }
        t2.length > e2.count && console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."), e2.needsUpdate = true;
      }
      return this;
    }
    computeBoundingBox() {
      null === this.boundingBox && (this.boundingBox = new Vi());
      const t2 = this.attributes.position, e2 = this.morphAttributes.position;
      if (t2 && t2.isGLBufferAttribute)
        return console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.", this), void this.boundingBox.set(new fi(-1 / 0, -1 / 0, -1 / 0), new fi(1 / 0, 1 / 0, 1 / 0));
      if (void 0 !== t2) {
        if (this.boundingBox.setFromBufferAttribute(t2), e2)
          for (let i2 = 0, n2 = e2.length; i2 < n2; i2++)
            br.setFromBufferAttribute(e2[i2]), this.morphTargetsRelative ? (wr.addVectors(this.boundingBox.min, br.min), this.boundingBox.expandByPoint(wr), wr.addVectors(this.boundingBox.max, br.max), this.boundingBox.expandByPoint(wr)) : (this.boundingBox.expandByPoint(br.min), this.boundingBox.expandByPoint(br.max));
      } else
        this.boundingBox.makeEmpty();
      (isNaN(this.boundingBox.min.x) || isNaN(this.boundingBox.min.y) || isNaN(this.boundingBox.min.z)) && console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.', this);
    }
    computeBoundingSphere() {
      null === this.boundingSphere && (this.boundingSphere = new sn());
      const t2 = this.attributes.position, e2 = this.morphAttributes.position;
      if (t2 && t2.isGLBufferAttribute)
        return console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.", this), void this.boundingSphere.set(new fi(), 1 / 0);
      if (t2) {
        const i2 = this.boundingSphere.center;
        if (br.setFromBufferAttribute(t2), e2)
          for (let t3 = 0, r2 = e2.length; t3 < r2; t3++)
            Er.setFromBufferAttribute(e2[t3]), this.morphTargetsRelative ? (wr.addVectors(br.min, Er.min), br.expandByPoint(wr), wr.addVectors(br.max, Er.max), br.expandByPoint(wr)) : (br.expandByPoint(Er.min), br.expandByPoint(Er.max));
        br.getCenter(i2);
        let n2 = 0;
        for (let e3 = 0, r2 = t2.count; e3 < r2; e3++)
          wr.fromBufferAttribute(t2, e3), n2 = Math.max(n2, i2.distanceToSquared(wr));
        if (e2)
          for (let r2 = 0, a2 = e2.length; r2 < a2; r2++) {
            const a3 = e2[r2], s2 = this.morphTargetsRelative;
            for (let e3 = 0, r3 = a3.count; e3 < r3; e3++)
              wr.fromBufferAttribute(a3, e3), s2 && (Sr.fromBufferAttribute(t2, e3), wr.add(Sr)), n2 = Math.max(n2, i2.distanceToSquared(wr));
          }
        this.boundingSphere.radius = Math.sqrt(n2), isNaN(this.boundingSphere.radius) && console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.', this);
      }
    }
    computeTangents() {
      const t2 = this.index, e2 = this.attributes;
      if (null === t2 || void 0 === e2.position || void 0 === e2.normal || void 0 === e2.uv)
        return void console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");
      const i2 = e2.position, n2 = e2.normal, r2 = e2.uv;
      false === this.hasAttribute("tangent") && this.setAttribute("tangent", new mr(new Float32Array(4 * i2.count), 4));
      const a2 = this.getAttribute("tangent"), s2 = [], o2 = [];
      for (let b2 = 0; b2 < i2.count; b2++)
        s2[b2] = new fi(), o2[b2] = new fi();
      const l2 = new fi(), c2 = new fi(), h2 = new fi(), d2 = new ui(), u2 = new ui(), p2 = new ui(), f3 = new fi(), m2 = new fi();
      function g2(t3, e3, n3) {
        l2.fromBufferAttribute(i2, t3), c2.fromBufferAttribute(i2, e3), h2.fromBufferAttribute(i2, n3), d2.fromBufferAttribute(r2, t3), u2.fromBufferAttribute(r2, e3), p2.fromBufferAttribute(r2, n3), c2.sub(l2), h2.sub(l2), u2.sub(d2), p2.sub(d2);
        const a3 = 1 / (u2.x * p2.y - p2.x * u2.y);
        isFinite(a3) && (f3.copy(c2).multiplyScalar(p2.y).addScaledVector(h2, -u2.y).multiplyScalar(a3), m2.copy(h2).multiplyScalar(u2.x).addScaledVector(c2, -p2.x).multiplyScalar(a3), s2[t3].add(f3), s2[e3].add(f3), s2[n3].add(f3), o2[t3].add(m2), o2[e3].add(m2), o2[n3].add(m2));
      }
      let v2 = this.groups;
      0 === v2.length && (v2 = [{ start: 0, count: t2.count }]);
      for (let b2 = 0, E2 = v2.length; b2 < E2; ++b2) {
        const e3 = v2[b2], i3 = e3.start;
        for (let n3 = i3, r3 = i3 + e3.count; n3 < r3; n3 += 3)
          g2(t2.getX(n3 + 0), t2.getX(n3 + 1), t2.getX(n3 + 2));
      }
      const x2 = new fi(), y2 = new fi(), M2 = new fi(), _2 = new fi();
      function S2(t3) {
        M2.fromBufferAttribute(n2, t3), _2.copy(M2);
        const e3 = s2[t3];
        x2.copy(e3), x2.sub(M2.multiplyScalar(M2.dot(e3))).normalize(), y2.crossVectors(_2, e3);
        const i3 = y2.dot(o2[t3]) < 0 ? -1 : 1;
        a2.setXYZW(t3, x2.x, x2.y, x2.z, i3);
      }
      for (let b2 = 0, E2 = v2.length; b2 < E2; ++b2) {
        const e3 = v2[b2], i3 = e3.start;
        for (let n3 = i3, r3 = i3 + e3.count; n3 < r3; n3 += 3)
          S2(t2.getX(n3 + 0)), S2(t2.getX(n3 + 1)), S2(t2.getX(n3 + 2));
      }
    }
    computeVertexNormals() {
      const t2 = this.index, e2 = this.getAttribute("position");
      if (void 0 !== e2) {
        let i2 = this.getAttribute("normal");
        if (void 0 === i2)
          i2 = new mr(new Float32Array(3 * e2.count), 3), this.setAttribute("normal", i2);
        else
          for (let t3 = 0, e3 = i2.count; t3 < e3; t3++)
            i2.setXYZ(t3, 0, 0, 0);
        const n2 = new fi(), r2 = new fi(), a2 = new fi(), s2 = new fi(), o2 = new fi(), l2 = new fi(), c2 = new fi(), h2 = new fi();
        if (t2)
          for (let d2 = 0, u2 = t2.count; d2 < u2; d2 += 3) {
            const u3 = t2.getX(d2 + 0), p2 = t2.getX(d2 + 1), f3 = t2.getX(d2 + 2);
            n2.fromBufferAttribute(e2, u3), r2.fromBufferAttribute(e2, p2), a2.fromBufferAttribute(e2, f3), c2.subVectors(a2, r2), h2.subVectors(n2, r2), c2.cross(h2), s2.fromBufferAttribute(i2, u3), o2.fromBufferAttribute(i2, p2), l2.fromBufferAttribute(i2, f3), s2.add(c2), o2.add(c2), l2.add(c2), i2.setXYZ(u3, s2.x, s2.y, s2.z), i2.setXYZ(p2, o2.x, o2.y, o2.z), i2.setXYZ(f3, l2.x, l2.y, l2.z);
          }
        else
          for (let t3 = 0, d2 = e2.count; t3 < d2; t3 += 3)
            n2.fromBufferAttribute(e2, t3 + 0), r2.fromBufferAttribute(e2, t3 + 1), a2.fromBufferAttribute(e2, t3 + 2), c2.subVectors(a2, r2), h2.subVectors(n2, r2), c2.cross(h2), i2.setXYZ(t3 + 0, c2.x, c2.y, c2.z), i2.setXYZ(t3 + 1, c2.x, c2.y, c2.z), i2.setXYZ(t3 + 2, c2.x, c2.y, c2.z);
        this.normalizeNormals(), i2.needsUpdate = true;
      }
    }
    normalizeNormals() {
      const t2 = this.attributes.normal;
      for (let e2 = 0, i2 = t2.count; e2 < i2; e2++)
        wr.fromBufferAttribute(t2, e2), wr.normalize(), t2.setXYZ(e2, wr.x, wr.y, wr.z);
    }
    toNonIndexed() {
      function t2(t3, e3) {
        const i3 = t3.array, n3 = t3.itemSize, r3 = t3.normalized, a3 = new i3.constructor(e3.length * n3);
        let s2 = 0, o2 = 0;
        for (let l2 = 0, c2 = e3.length; l2 < c2; l2++) {
          s2 = t3.isInterleavedBufferAttribute ? e3[l2] * t3.data.stride + t3.offset : e3[l2] * n3;
          for (let t4 = 0; t4 < n3; t4++)
            a3[o2++] = i3[s2++];
        }
        return new mr(a3, n3, r3);
      }
      if (null === this.index)
        return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."), this;
      const e2 = new _Tr(), i2 = this.index.array, n2 = this.attributes;
      for (const s2 in n2) {
        const r3 = t2(n2[s2], i2);
        e2.setAttribute(s2, r3);
      }
      const r2 = this.morphAttributes;
      for (const s2 in r2) {
        const n3 = [], a3 = r2[s2];
        for (let e3 = 0, r3 = a3.length; e3 < r3; e3++) {
          const r4 = t2(a3[e3], i2);
          n3.push(r4);
        }
        e2.morphAttributes[s2] = n3;
      }
      e2.morphTargetsRelative = this.morphTargetsRelative;
      const a2 = this.groups;
      for (let s2 = 0, o2 = a2.length; s2 < o2; s2++) {
        const t3 = a2[s2];
        e2.addGroup(t3.start, t3.count, t3.materialIndex);
      }
      return e2;
    }
    toJSON() {
      const t2 = { metadata: { version: 4.7, type: "BufferGeometry", generator: "BufferGeometry.toJSON" } };
      if (t2.uuid = this.uuid, t2.type = this.type, "" !== this.name && (t2.name = this.name), Object.keys(this.userData).length > 0 && (t2.userData = this.userData), void 0 !== this.parameters) {
        const e3 = this.parameters;
        for (const i3 in e3)
          void 0 !== e3[i3] && (t2[i3] = e3[i3]);
        return t2;
      }
      t2.data = { attributes: {} };
      const e2 = this.index;
      null !== e2 && (t2.data.index = { type: e2.array.constructor.name, array: Array.prototype.slice.call(e2.array) });
      const i2 = this.attributes;
      for (const o2 in i2)
        t2.data.attributes[o2] = i2[o2].toJSON(t2.data);
      const n2 = {};
      let r2 = false;
      for (const o2 in this.morphAttributes) {
        const e3 = this.morphAttributes[o2], i3 = [];
        for (let n3 = 0, r3 = e3.length; n3 < r3; n3++)
          i3.push(e3[n3].toJSON(t2.data));
        i3.length > 0 && (n2[o2] = i3, r2 = true);
      }
      r2 && (t2.data.morphAttributes = n2, t2.data.morphTargetsRelative = this.morphTargetsRelative);
      const a2 = this.groups;
      a2.length > 0 && (t2.data.groups = JSON.parse(JSON.stringify(a2)));
      const s2 = this.boundingSphere;
      return null !== s2 && (t2.data.boundingSphere = s2.toJSON()), t2;
    }
    clone() {
      return new this.constructor().copy(this);
    }
    copy(t2) {
      this.index = null, this.attributes = {}, this.morphAttributes = {}, this.groups = [], this.boundingBox = null, this.boundingSphere = null;
      const e2 = {};
      this.name = t2.name;
      const i2 = t2.index;
      null !== i2 && this.setIndex(i2.clone());
      const n2 = t2.attributes;
      for (const l2 in n2)
        this.setAttribute(l2, n2[l2].clone(e2));
      const r2 = t2.morphAttributes;
      for (const l2 in r2) {
        const t3 = [], i3 = r2[l2];
        for (let n3 = 0, r3 = i3.length; n3 < r3; n3++)
          t3.push(i3[n3].clone(e2));
        this.morphAttributes[l2] = t3;
      }
      this.morphTargetsRelative = t2.morphTargetsRelative;
      const a2 = t2.groups;
      for (let l2 = 0, c2 = a2.length; l2 < c2; l2++) {
        const t3 = a2[l2];
        this.addGroup(t3.start, t3.count, t3.materialIndex);
      }
      const s2 = t2.boundingBox;
      null !== s2 && (this.boundingBox = s2.clone());
      const o2 = t2.boundingSphere;
      return null !== o2 && (this.boundingSphere = o2.clone()), this.drawRange.start = t2.drawRange.start, this.drawRange.count = t2.drawRange.count, this.userData = t2.userData, this;
    }
    dispose() {
      this.dispatchEvent({ type: "dispose" });
    }
  };
  var Ar = new mn();
  var Rr = new fn();
  var Cr = new sn();
  var Pr = new fi();
  var Lr = new fi();
  var Ir = new fi();
  var Ur = new fi();
  var Dr = new fi();
  var Nr = new fi();
  var Or = new fi();
  var Fr = new fi();
  var Br = class extends Hn {
    constructor(t2 = new Tr(), e2 = new dr()) {
      super(), this.isMesh = true, this.type = "Mesh", this.geometry = t2, this.material = e2, this.morphTargetDictionary = void 0, this.morphTargetInfluences = void 0, this.count = 1, this.updateMorphTargets();
    }
    copy(t2, e2) {
      return super.copy(t2, e2), void 0 !== t2.morphTargetInfluences && (this.morphTargetInfluences = t2.morphTargetInfluences.slice()), void 0 !== t2.morphTargetDictionary && (this.morphTargetDictionary = Object.assign({}, t2.morphTargetDictionary)), this.material = Array.isArray(t2.material) ? t2.material.slice() : t2.material, this.geometry = t2.geometry, this;
    }
    updateMorphTargets() {
      const t2 = this.geometry.morphAttributes, e2 = Object.keys(t2);
      if (e2.length > 0) {
        const i2 = t2[e2[0]];
        if (void 0 !== i2) {
          this.morphTargetInfluences = [], this.morphTargetDictionary = {};
          for (let t3 = 0, e3 = i2.length; t3 < e3; t3++) {
            const e4 = i2[t3].name || String(t3);
            this.morphTargetInfluences.push(0), this.morphTargetDictionary[e4] = t3;
          }
        }
      }
    }
    getVertexPosition(t2, e2) {
      const i2 = this.geometry, n2 = i2.morphAttributes.position, r2 = i2.morphTargetsRelative;
      e2.fromBufferAttribute(i2.attributes.position, t2);
      const a2 = this.morphTargetInfluences;
      if (n2 && a2) {
        Nr.set(0, 0, 0);
        for (let i3 = 0, s2 = n2.length; i3 < s2; i3++) {
          const s3 = a2[i3];
          0 !== s3 && (Dr.fromBufferAttribute(n2[i3], t2), Nr.addScaledVector(r2 ? Dr : Dr.sub(e2), s3));
        }
        e2.add(Nr);
      }
      return e2;
    }
    raycast(t2, e2) {
      const i2 = this.geometry, n2 = this.matrixWorld;
      void 0 !== this.material && (null === i2.boundingSphere && i2.computeBoundingSphere(), Cr.copy(i2.boundingSphere), Cr.applyMatrix4(n2), Rr.copy(t2.ray).recast(t2.near), (false !== Cr.containsPoint(Rr.origin) || !(null === Rr.intersectSphere(Cr, Pr) || Rr.origin.distanceToSquared(Pr) > (t2.far - t2.near) ** 2)) && (Ar.copy(n2).invert(), Rr.copy(t2.ray).applyMatrix4(Ar), (null === i2.boundingBox || false !== Rr.intersectsBox(i2.boundingBox)) && this._computeIntersections(t2, e2, Rr)));
    }
    _computeIntersections(t2, e2, i2) {
      let n2;
      const r2 = this.geometry, a2 = this.material, s2 = r2.index, o2 = r2.attributes.position, l2 = r2.attributes.uv, c2 = r2.attributes.uv1, h2 = r2.attributes.normal, d2 = r2.groups, u2 = r2.drawRange;
      if (null !== s2)
        if (Array.isArray(a2))
          for (let p2 = 0, f3 = d2.length; p2 < f3; p2++) {
            const r3 = d2[p2], o3 = a2[r3.materialIndex];
            for (let a3 = Math.max(r3.start, u2.start), d3 = Math.min(s2.count, Math.min(r3.start + r3.count, u2.start + u2.count)); a3 < d3; a3 += 3)
              n2 = zr(this, o3, t2, i2, l2, c2, h2, s2.getX(a3), s2.getX(a3 + 1), s2.getX(a3 + 2)), n2 && (n2.faceIndex = Math.floor(a3 / 3), n2.face.materialIndex = r3.materialIndex, e2.push(n2));
          }
        else
          for (let p2 = Math.max(0, u2.start), f3 = Math.min(s2.count, u2.start + u2.count); p2 < f3; p2 += 3)
            n2 = zr(this, a2, t2, i2, l2, c2, h2, s2.getX(p2), s2.getX(p2 + 1), s2.getX(p2 + 2)), n2 && (n2.faceIndex = Math.floor(p2 / 3), e2.push(n2));
      else if (void 0 !== o2)
        if (Array.isArray(a2))
          for (let p2 = 0, f3 = d2.length; p2 < f3; p2++) {
            const r3 = d2[p2], s3 = a2[r3.materialIndex];
            for (let a3 = Math.max(r3.start, u2.start), d3 = Math.min(o2.count, Math.min(r3.start + r3.count, u2.start + u2.count)); a3 < d3; a3 += 3)
              n2 = zr(this, s3, t2, i2, l2, c2, h2, a3, a3 + 1, a3 + 2), n2 && (n2.faceIndex = Math.floor(a3 / 3), n2.face.materialIndex = r3.materialIndex, e2.push(n2));
          }
        else
          for (let p2 = Math.max(0, u2.start), f3 = Math.min(o2.count, u2.start + u2.count); p2 < f3; p2 += 3)
            n2 = zr(this, a2, t2, i2, l2, c2, h2, p2, p2 + 1, p2 + 2), n2 && (n2.faceIndex = Math.floor(p2 / 3), e2.push(n2));
    }
  };
  function zr(t2, e2, i2, n2, r2, a2, s2, o2, l2, c2) {
    t2.getVertexPosition(o2, Lr), t2.getVertexPosition(l2, Ir), t2.getVertexPosition(c2, Ur);
    const h2 = (function(t3, e3, i3, n3, r3, a3, s3, o3) {
      let l3;
      if (l3 = 1 === e3.side ? n3.intersectTriangle(s3, a3, r3, true, o3) : n3.intersectTriangle(r3, a3, s3, 0 === e3.side, o3), null === l3)
        return null;
      Fr.copy(o3), Fr.applyMatrix4(t3.matrixWorld);
      const c3 = i3.ray.origin.distanceTo(Fr);
      return c3 < i3.near || c3 > i3.far ? null : { distance: c3, point: Fr.clone(), object: t3 };
    })(t2, e2, i2, n2, Lr, Ir, Ur, Or);
    if (h2) {
      const t3 = new fi();
      ir.getBarycoord(Or, Lr, Ir, Ur, t3), r2 && (h2.uv = ir.getInterpolatedAttribute(r2, o2, l2, c2, t3, new ui())), a2 && (h2.uv1 = ir.getInterpolatedAttribute(a2, o2, l2, c2, t3, new ui())), s2 && (h2.normal = ir.getInterpolatedAttribute(s2, o2, l2, c2, t3, new fi()), h2.normal.dot(n2.direction) > 0 && h2.normal.multiplyScalar(-1));
      const e3 = { a: o2, b: l2, c: c2, normal: new fi(), materialIndex: 0 };
      ir.getNormal(Lr, Ir, Ur, e3.normal), h2.face = e3, h2.barycoord = t3;
    }
    return h2;
  }
  var kr = class _kr extends Tr {
    constructor(t2 = 1, e2 = 1, i2 = 1, n2 = 1, r2 = 1, a2 = 1) {
      super(), this.type = "BoxGeometry", this.parameters = { width: t2, height: e2, depth: i2, widthSegments: n2, heightSegments: r2, depthSegments: a2 };
      const s2 = this;
      n2 = Math.floor(n2), r2 = Math.floor(r2), a2 = Math.floor(a2);
      const o2 = [], l2 = [], c2 = [], h2 = [];
      let d2 = 0, u2 = 0;
      function p2(t3, e3, i3, n3, r3, a3, p3, f3, m2, g2, v2) {
        const x2 = a3 / m2, y2 = p3 / g2, M2 = a3 / 2, _2 = p3 / 2, S2 = f3 / 2, b2 = m2 + 1, E2 = g2 + 1;
        let w2 = 0, T2 = 0;
        const A2 = new fi();
        for (let s3 = 0; s3 < E2; s3++) {
          const a4 = s3 * y2 - _2;
          for (let o3 = 0; o3 < b2; o3++)
            A2[t3] = (o3 * x2 - M2) * n3, A2[e3] = a4 * r3, A2[i3] = S2, l2.push(A2.x, A2.y, A2.z), A2[t3] = 0, A2[e3] = 0, A2[i3] = f3 > 0 ? 1 : -1, c2.push(A2.x, A2.y, A2.z), h2.push(o3 / m2), h2.push(1 - s3 / g2), w2 += 1;
        }
        for (let s3 = 0; s3 < g2; s3++)
          for (let t4 = 0; t4 < m2; t4++) {
            const e4 = d2 + t4 + b2 * (s3 + 1), i4 = d2 + (t4 + 1) + b2 * (s3 + 1), n4 = d2 + (t4 + 1) + b2 * s3;
            o2.push(d2 + t4 + b2 * s3, e4, n4), o2.push(e4, i4, n4), T2 += 6;
          }
        s2.addGroup(u2, T2, v2), u2 += T2, d2 += w2;
      }
      p2("z", "y", "x", -1, -1, i2, e2, t2, a2, r2, 0), p2("z", "y", "x", 1, -1, i2, e2, -t2, a2, r2, 1), p2("x", "z", "y", 1, 1, t2, i2, e2, n2, a2, 2), p2("x", "z", "y", 1, -1, t2, i2, -e2, n2, a2, 3), p2("x", "y", "z", 1, -1, t2, e2, i2, n2, r2, 4), p2("x", "y", "z", -1, -1, t2, e2, -i2, n2, r2, 5), this.setIndex(o2), this.setAttribute("position", new xr(l2, 3)), this.setAttribute("normal", new xr(c2, 3)), this.setAttribute("uv", new xr(h2, 2));
    }
    copy(t2) {
      return super.copy(t2), this.parameters = Object.assign({}, t2.parameters), this;
    }
    static fromJSON(t2) {
      return new _kr(t2.width, t2.height, t2.depth, t2.widthSegments, t2.heightSegments, t2.depthSegments);
    }
  };
  function Vr(t2) {
    const e2 = {};
    for (const i2 in t2) {
      e2[i2] = {};
      for (const n2 in t2[i2]) {
        const r2 = t2[i2][n2];
        r2 && (r2.isColor || r2.isMatrix3 || r2.isMatrix4 || r2.isVector2 || r2.isVector3 || r2.isVector4 || r2.isTexture || r2.isQuaternion) ? r2.isRenderTargetTexture ? (console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."), e2[i2][n2] = null) : e2[i2][n2] = r2.clone() : e2[i2][n2] = Array.isArray(r2) ? r2.slice() : r2;
      }
    }
    return e2;
  }
  function Hr(t2) {
    const e2 = {};
    for (let i2 = 0; i2 < t2.length; i2++) {
      const n2 = Vr(t2[i2]);
      for (const t3 in n2)
        e2[t3] = n2[t3];
    }
    return e2;
  }
  function Gr(t2) {
    const e2 = t2.getRenderTarget();
    return null === e2 ? t2.outputColorSpace : true === e2.isXRRenderTarget ? e2.texture.colorSpace : Ti.workingColorSpace;
  }
  var Wr = { clone: Vr, merge: Hr };
  var Xr = class extends hr {
    constructor(t2) {
      super(), this.isShaderMaterial = true, this.type = "ShaderMaterial", this.defines = {}, this.uniforms = {}, this.uniformsGroups = [], this.vertexShader = "void main() {\n	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );\n}", this.fragmentShader = "void main() {\n	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );\n}", this.linewidth = 1, this.wireframe = false, this.wireframeLinewidth = 1, this.fog = false, this.lights = false, this.clipping = false, this.forceSinglePass = true, this.extensions = { clipCullDistance: false, multiDraw: false }, this.defaultAttributeValues = { color: [1, 1, 1], uv: [0, 0], uv1: [0, 0] }, this.index0AttributeName = void 0, this.uniformsNeedUpdate = false, this.glslVersion = null, void 0 !== t2 && this.setValues(t2);
    }
    copy(t2) {
      return super.copy(t2), this.fragmentShader = t2.fragmentShader, this.vertexShader = t2.vertexShader, this.uniforms = Vr(t2.uniforms), this.uniformsGroups = (function(t3) {
        const e2 = [];
        for (let i2 = 0; i2 < t3.length; i2++)
          e2.push(t3[i2].clone());
        return e2;
      })(t2.uniformsGroups), this.defines = Object.assign({}, t2.defines), this.wireframe = t2.wireframe, this.wireframeLinewidth = t2.wireframeLinewidth, this.fog = t2.fog, this.lights = t2.lights, this.clipping = t2.clipping, this.extensions = Object.assign({}, t2.extensions), this.glslVersion = t2.glslVersion, this;
    }
    toJSON(t2) {
      const e2 = super.toJSON(t2);
      e2.glslVersion = this.glslVersion, e2.uniforms = {};
      for (const n2 in this.uniforms) {
        const i3 = this.uniforms[n2].value;
        e2.uniforms[n2] = i3 && i3.isTexture ? { type: "t", value: i3.toJSON(t2).uuid } : i3 && i3.isColor ? { type: "c", value: i3.getHex() } : i3 && i3.isVector2 ? { type: "v2", value: i3.toArray() } : i3 && i3.isVector3 ? { type: "v3", value: i3.toArray() } : i3 && i3.isVector4 ? { type: "v4", value: i3.toArray() } : i3 && i3.isMatrix3 ? { type: "m3", value: i3.toArray() } : i3 && i3.isMatrix4 ? { type: "m4", value: i3.toArray() } : { value: i3 };
      }
      Object.keys(this.defines).length > 0 && (e2.defines = this.defines), e2.vertexShader = this.vertexShader, e2.fragmentShader = this.fragmentShader, e2.lights = this.lights, e2.clipping = this.clipping;
      const i2 = {};
      for (const n2 in this.extensions)
        true === this.extensions[n2] && (i2[n2] = true);
      return Object.keys(i2).length > 0 && (e2.extensions = i2), e2;
    }
  };
  var jr = class extends Hn {
    constructor() {
      super(), this.isCamera = true, this.type = "Camera", this.matrixWorldInverse = new mn(), this.projectionMatrix = new mn(), this.projectionMatrixInverse = new mn(), this.coordinateSystem = ei, this._reversedDepth = false;
    }
    get reversedDepth() {
      return this._reversedDepth;
    }
    copy(t2, e2) {
      return super.copy(t2, e2), this.matrixWorldInverse.copy(t2.matrixWorldInverse), this.projectionMatrix.copy(t2.projectionMatrix), this.projectionMatrixInverse.copy(t2.projectionMatrixInverse), this.coordinateSystem = t2.coordinateSystem, this;
    }
    getWorldDirection(t2) {
      return super.getWorldDirection(t2).negate();
    }
    updateMatrixWorld(t2) {
      super.updateMatrixWorld(t2), this.matrixWorldInverse.copy(this.matrixWorld).invert();
    }
    updateWorldMatrix(t2, e2) {
      super.updateWorldMatrix(t2, e2), this.matrixWorldInverse.copy(this.matrixWorld).invert();
    }
    clone() {
      return new this.constructor().copy(this);
    }
  };
  var Yr = new fi();
  var qr = new ui();
  var Kr = new ui();
  var Zr = class extends jr {
    constructor(t2 = 50, e2 = 1, i2 = 0.1, n2 = 2e3) {
      super(), this.isPerspectiveCamera = true, this.type = "PerspectiveCamera", this.fov = t2, this.zoom = 1, this.near = i2, this.far = n2, this.focus = 10, this.aspect = e2, this.view = null, this.filmGauge = 35, this.filmOffset = 0, this.updateProjectionMatrix();
    }
    copy(t2, e2) {
      return super.copy(t2, e2), this.fov = t2.fov, this.zoom = t2.zoom, this.near = t2.near, this.far = t2.far, this.focus = t2.focus, this.aspect = t2.aspect, this.view = null === t2.view ? null : Object.assign({}, t2.view), this.filmGauge = t2.filmGauge, this.filmOffset = t2.filmOffset, this;
    }
    setFocalLength(t2) {
      const e2 = 0.5 * this.getFilmHeight() / t2;
      this.fov = 2 * si * Math.atan(e2), this.updateProjectionMatrix();
    }
    getFocalLength() {
      const t2 = Math.tan(0.5 * ai * this.fov);
      return 0.5 * this.getFilmHeight() / t2;
    }
    getEffectiveFOV() {
      return 2 * si * Math.atan(Math.tan(0.5 * ai * this.fov) / this.zoom);
    }
    getFilmWidth() {
      return this.filmGauge * Math.min(this.aspect, 1);
    }
    getFilmHeight() {
      return this.filmGauge / Math.max(this.aspect, 1);
    }
    getViewBounds(t2, e2, i2) {
      Yr.set(-1, -1, 0.5).applyMatrix4(this.projectionMatrixInverse), e2.set(Yr.x, Yr.y).multiplyScalar(-t2 / Yr.z), Yr.set(1, 1, 0.5).applyMatrix4(this.projectionMatrixInverse), i2.set(Yr.x, Yr.y).multiplyScalar(-t2 / Yr.z);
    }
    getViewSize(t2, e2) {
      return this.getViewBounds(t2, qr, Kr), e2.subVectors(Kr, qr);
    }
    setViewOffset(t2, e2, i2, n2, r2, a2) {
      this.aspect = t2 / e2, null === this.view && (this.view = { enabled: true, fullWidth: 1, fullHeight: 1, offsetX: 0, offsetY: 0, width: 1, height: 1 }), this.view.enabled = true, this.view.fullWidth = t2, this.view.fullHeight = e2, this.view.offsetX = i2, this.view.offsetY = n2, this.view.width = r2, this.view.height = a2, this.updateProjectionMatrix();
    }
    clearViewOffset() {
      null !== this.view && (this.view.enabled = false), this.updateProjectionMatrix();
    }
    updateProjectionMatrix() {
      const t2 = this.near;
      let e2 = t2 * Math.tan(0.5 * ai * this.fov) / this.zoom, i2 = 2 * e2, n2 = this.aspect * i2, r2 = -0.5 * n2;
      const a2 = this.view;
      if (null !== this.view && this.view.enabled) {
        const t3 = a2.fullWidth, s3 = a2.fullHeight;
        r2 += a2.offsetX * n2 / t3, e2 -= a2.offsetY * i2 / s3, n2 *= a2.width / t3, i2 *= a2.height / s3;
      }
      const s2 = this.filmOffset;
      0 !== s2 && (r2 += t2 * s2 / this.getFilmWidth()), this.projectionMatrix.makePerspective(r2, r2 + n2, e2, e2 - i2, t2, this.far, this.coordinateSystem, this.reversedDepth), this.projectionMatrixInverse.copy(this.projectionMatrix).invert();
    }
    toJSON(t2) {
      const e2 = super.toJSON(t2);
      return e2.object.fov = this.fov, e2.object.zoom = this.zoom, e2.object.near = this.near, e2.object.far = this.far, e2.object.focus = this.focus, e2.object.aspect = this.aspect, null !== this.view && (e2.object.view = Object.assign({}, this.view)), e2.object.filmGauge = this.filmGauge, e2.object.filmOffset = this.filmOffset, e2;
    }
  };
  var Qr = -90;
  var Jr = class extends Hn {
    constructor(t2, e2, i2) {
      super(), this.type = "CubeCamera", this.renderTarget = i2, this.coordinateSystem = null, this.activeMipmapLevel = 0;
      const n2 = new Zr(Qr, 1, t2, e2);
      n2.layers = this.layers, this.add(n2);
      const r2 = new Zr(Qr, 1, t2, e2);
      r2.layers = this.layers, this.add(r2);
      const a2 = new Zr(Qr, 1, t2, e2);
      a2.layers = this.layers, this.add(a2);
      const s2 = new Zr(Qr, 1, t2, e2);
      s2.layers = this.layers, this.add(s2);
      const o2 = new Zr(Qr, 1, t2, e2);
      o2.layers = this.layers, this.add(o2);
      const l2 = new Zr(Qr, 1, t2, e2);
      l2.layers = this.layers, this.add(l2);
    }
    updateCoordinateSystem() {
      const t2 = this.coordinateSystem, e2 = this.children.concat(), [i2, n2, r2, a2, s2, o2] = e2;
      for (const l2 of e2)
        this.remove(l2);
      if (t2 === ei)
        i2.up.set(0, 1, 0), i2.lookAt(1, 0, 0), n2.up.set(0, 1, 0), n2.lookAt(-1, 0, 0), r2.up.set(0, 0, -1), r2.lookAt(0, 1, 0), a2.up.set(0, 0, 1), a2.lookAt(0, -1, 0), s2.up.set(0, 1, 0), s2.lookAt(0, 0, 1), o2.up.set(0, 1, 0), o2.lookAt(0, 0, -1);
      else {
        if (t2 !== ii)
          throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: " + t2);
        i2.up.set(0, -1, 0), i2.lookAt(-1, 0, 0), n2.up.set(0, -1, 0), n2.lookAt(1, 0, 0), r2.up.set(0, 0, 1), r2.lookAt(0, 1, 0), a2.up.set(0, 0, -1), a2.lookAt(0, -1, 0), s2.up.set(0, -1, 0), s2.lookAt(0, 0, 1), o2.up.set(0, -1, 0), o2.lookAt(0, 0, -1);
      }
      for (const l2 of e2)
        this.add(l2), l2.updateMatrixWorld();
    }
    update(t2, e2) {
      null === this.parent && this.updateMatrixWorld();
      const { renderTarget: i2, activeMipmapLevel: n2 } = this;
      this.coordinateSystem !== t2.coordinateSystem && (this.coordinateSystem = t2.coordinateSystem, this.updateCoordinateSystem());
      const [r2, a2, s2, o2, l2, c2] = this.children, h2 = t2.getRenderTarget(), d2 = t2.getActiveCubeFace(), u2 = t2.getActiveMipmapLevel(), p2 = t2.xr.enabled;
      t2.xr.enabled = false;
      const f3 = i2.texture.generateMipmaps;
      i2.texture.generateMipmaps = false, t2.setRenderTarget(i2, 0, n2), t2.render(e2, r2), t2.setRenderTarget(i2, 1, n2), t2.render(e2, a2), t2.setRenderTarget(i2, 2, n2), t2.render(e2, s2), t2.setRenderTarget(i2, 3, n2), t2.render(e2, o2), t2.setRenderTarget(i2, 4, n2), t2.render(e2, l2), i2.texture.generateMipmaps = f3, t2.setRenderTarget(i2, 5, n2), t2.render(e2, c2), t2.setRenderTarget(h2, d2, u2), t2.xr.enabled = p2, i2.texture.needsPMREMUpdate = true;
    }
  };
  var $r = class extends Oi {
    constructor(t2 = [], e2 = Dt, i2, n2, r2, a2, s2, o2, l2, c2) {
      super(t2, e2, i2, n2, r2, a2, s2, o2, l2, c2), this.isCubeTexture = true, this.flipY = false;
    }
    get images() {
      return this.image;
    }
    set images(t2) {
      this.image = t2;
    }
  };
  var ta = class extends zi {
    constructor(t2 = 1, e2 = {}) {
      super(t2, t2, e2), this.isWebGLCubeRenderTarget = true;
      const i2 = { width: t2, height: t2, depth: 1 };
      this.texture = new $r([i2, i2, i2, i2, i2, i2]), this._setTextureOptions(e2), this.texture.isRenderTargetTexture = true;
    }
    fromEquirectangularTexture(t2, e2) {
      this.texture.type = e2.type, this.texture.colorSpace = e2.colorSpace, this.texture.generateMipmaps = e2.generateMipmaps, this.texture.minFilter = e2.minFilter, this.texture.magFilter = e2.magFilter;
      const i2 = { tEquirect: { value: null } }, n2 = "\n\n				varying vec3 vWorldDirection;\n\n				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {\n\n					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );\n\n				}\n\n				void main() {\n\n					vWorldDirection = transformDirection( position, modelMatrix );\n\n					#include <begin_vertex>\n					#include <project_vertex>\n\n				}\n			", r2 = "\n\n				uniform sampler2D tEquirect;\n\n				varying vec3 vWorldDirection;\n\n				#include <common>\n\n				void main() {\n\n					vec3 direction = normalize( vWorldDirection );\n\n					vec2 sampleUV = equirectUv( direction );\n\n					gl_FragColor = texture2D( tEquirect, sampleUV );\n\n				}\n			", a2 = new kr(5, 5, 5), s2 = new Xr({ name: "CubemapFromEquirect", uniforms: Vr(i2), vertexShader: n2, fragmentShader: r2, side: 1, blending: 0 });
      s2.uniforms.tEquirect.value = e2;
      const o2 = new Br(a2, s2), l2 = e2.minFilter;
      return e2.minFilter === Xt && (e2.minFilter = Gt), new Jr(1, 10, this).update(t2, o2), e2.minFilter = l2, o2.geometry.dispose(), o2.material.dispose(), this;
    }
    clear(t2, e2 = true, i2 = true, n2 = true) {
      const r2 = t2.getRenderTarget();
      for (let a2 = 0; a2 < 6; a2++)
        t2.setRenderTarget(this, a2), t2.clear(e2, i2, n2);
      t2.setRenderTarget(r2);
    }
  };
  var ea = class extends Hn {
    constructor() {
      super(), this.isGroup = true, this.type = "Group";
    }
  };
  var ia = { type: "move" };
  var na = class {
    constructor() {
      this._targetRay = null, this._grip = null, this._hand = null;
    }
    getHandSpace() {
      return null === this._hand && (this._hand = new ea(), this._hand.matrixAutoUpdate = false, this._hand.visible = false, this._hand.joints = {}, this._hand.inputState = { pinching: false }), this._hand;
    }
    getTargetRaySpace() {
      return null === this._targetRay && (this._targetRay = new ea(), this._targetRay.matrixAutoUpdate = false, this._targetRay.visible = false, this._targetRay.hasLinearVelocity = false, this._targetRay.linearVelocity = new fi(), this._targetRay.hasAngularVelocity = false, this._targetRay.angularVelocity = new fi()), this._targetRay;
    }
    getGripSpace() {
      return null === this._grip && (this._grip = new ea(), this._grip.matrixAutoUpdate = false, this._grip.visible = false, this._grip.hasLinearVelocity = false, this._grip.linearVelocity = new fi(), this._grip.hasAngularVelocity = false, this._grip.angularVelocity = new fi()), this._grip;
    }
    dispatchEvent(t2) {
      return null !== this._targetRay && this._targetRay.dispatchEvent(t2), null !== this._grip && this._grip.dispatchEvent(t2), null !== this._hand && this._hand.dispatchEvent(t2), this;
    }
    connect(t2) {
      if (t2 && t2.hand) {
        const e2 = this._hand;
        if (e2)
          for (const i2 of t2.hand.values())
            this._getHandJoint(e2, i2);
      }
      return this.dispatchEvent({ type: "connected", data: t2 }), this;
    }
    disconnect(t2) {
      return this.dispatchEvent({ type: "disconnected", data: t2 }), null !== this._targetRay && (this._targetRay.visible = false), null !== this._grip && (this._grip.visible = false), null !== this._hand && (this._hand.visible = false), this;
    }
    update(t2, e2, i2) {
      let n2 = null, r2 = null, a2 = null;
      const s2 = this._targetRay, o2 = this._grip, l2 = this._hand;
      if (t2 && "visible-blurred" !== e2.session.visibilityState) {
        if (l2 && t2.hand) {
          a2 = true;
          for (const a3 of t2.hand.values()) {
            const t3 = e2.getJointPose(a3, i2), n4 = this._getHandJoint(l2, a3);
            null !== t3 && (n4.matrix.fromArray(t3.transform.matrix), n4.matrix.decompose(n4.position, n4.rotation, n4.scale), n4.matrixWorldNeedsUpdate = true, n4.jointRadius = t3.radius), n4.visible = null !== t3;
          }
          const n3 = l2.joints["index-finger-tip"].position.distanceTo(l2.joints["thumb-tip"].position), r3 = 0.02, s3 = 5e-3;
          l2.inputState.pinching && n3 > r3 + s3 ? (l2.inputState.pinching = false, this.dispatchEvent({ type: "pinchend", handedness: t2.handedness, target: this })) : !l2.inputState.pinching && n3 <= r3 - s3 && (l2.inputState.pinching = true, this.dispatchEvent({ type: "pinchstart", handedness: t2.handedness, target: this }));
        } else
          null !== o2 && t2.gripSpace && (r2 = e2.getPose(t2.gripSpace, i2), null !== r2 && (o2.matrix.fromArray(r2.transform.matrix), o2.matrix.decompose(o2.position, o2.rotation, o2.scale), o2.matrixWorldNeedsUpdate = true, r2.linearVelocity ? (o2.hasLinearVelocity = true, o2.linearVelocity.copy(r2.linearVelocity)) : o2.hasLinearVelocity = false, r2.angularVelocity ? (o2.hasAngularVelocity = true, o2.angularVelocity.copy(r2.angularVelocity)) : o2.hasAngularVelocity = false));
        null !== s2 && (n2 = e2.getPose(t2.targetRaySpace, i2), null === n2 && null !== r2 && (n2 = r2), null !== n2 && (s2.matrix.fromArray(n2.transform.matrix), s2.matrix.decompose(s2.position, s2.rotation, s2.scale), s2.matrixWorldNeedsUpdate = true, n2.linearVelocity ? (s2.hasLinearVelocity = true, s2.linearVelocity.copy(n2.linearVelocity)) : s2.hasLinearVelocity = false, n2.angularVelocity ? (s2.hasAngularVelocity = true, s2.angularVelocity.copy(n2.angularVelocity)) : s2.hasAngularVelocity = false, this.dispatchEvent(ia)));
      }
      return null !== s2 && (s2.visible = null !== n2), null !== o2 && (o2.visible = null !== r2), null !== l2 && (l2.visible = null !== a2), this;
    }
    _getHandJoint(t2, e2) {
      if (void 0 === t2.joints[e2.jointName]) {
        const i2 = new ea();
        i2.matrixAutoUpdate = false, i2.visible = false, t2.joints[e2.jointName] = i2, t2.add(i2);
      }
      return t2.joints[e2.jointName];
    }
  };
  var ra = class extends Hn {
    constructor() {
      super(), this.isScene = true, this.type = "Scene", this.background = null, this.environment = null, this.fog = null, this.backgroundBlurriness = 0, this.backgroundIntensity = 1, this.backgroundRotation = new wn(), this.environmentIntensity = 1, this.environmentRotation = new wn(), this.overrideMaterial = null, typeof __THREE_DEVTOOLS__ < "u" && __THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe", { detail: this }));
    }
    copy(t2, e2) {
      return super.copy(t2, e2), null !== t2.background && (this.background = t2.background.clone()), null !== t2.environment && (this.environment = t2.environment.clone()), null !== t2.fog && (this.fog = t2.fog.clone()), this.backgroundBlurriness = t2.backgroundBlurriness, this.backgroundIntensity = t2.backgroundIntensity, this.backgroundRotation.copy(t2.backgroundRotation), this.environmentIntensity = t2.environmentIntensity, this.environmentRotation.copy(t2.environmentRotation), null !== t2.overrideMaterial && (this.overrideMaterial = t2.overrideMaterial.clone()), this.matrixAutoUpdate = t2.matrixAutoUpdate, this;
    }
    toJSON(t2) {
      const e2 = super.toJSON(t2);
      return null !== this.fog && (e2.object.fog = this.fog.toJSON()), this.backgroundBlurriness > 0 && (e2.object.backgroundBlurriness = this.backgroundBlurriness), 1 !== this.backgroundIntensity && (e2.object.backgroundIntensity = this.backgroundIntensity), e2.object.backgroundRotation = this.backgroundRotation.toArray(), 1 !== this.environmentIntensity && (e2.object.environmentIntensity = this.environmentIntensity), e2.object.environmentRotation = this.environmentRotation.toArray(), e2;
    }
  };
  var aa = class {
    constructor(t2, e2) {
      this.isInterleavedBuffer = true, this.array = t2, this.stride = e2, this.count = void 0 !== t2 ? t2.length / e2 : 0, this.usage = Je, this.updateRanges = [], this.version = 0, this.uuid = oi();
    }
    onUploadCallback() {
    }
    set needsUpdate(t2) {
      true === t2 && this.version++;
    }
    setUsage(t2) {
      return this.usage = t2, this;
    }
    addUpdateRange(t2, e2) {
      this.updateRanges.push({ start: t2, count: e2 });
    }
    clearUpdateRanges() {
      this.updateRanges.length = 0;
    }
    copy(t2) {
      return this.array = new t2.array.constructor(t2.array), this.count = t2.count, this.stride = t2.stride, this.usage = t2.usage, this;
    }
    copyAt(t2, e2, i2) {
      t2 *= this.stride, i2 *= e2.stride;
      for (let n2 = 0, r2 = this.stride; n2 < r2; n2++)
        this.array[t2 + n2] = e2.array[i2 + n2];
      return this;
    }
    set(t2, e2 = 0) {
      return this.array.set(t2, e2), this;
    }
    clone(t2) {
      void 0 === t2.arrayBuffers && (t2.arrayBuffers = {}), void 0 === this.array.buffer._uuid && (this.array.buffer._uuid = oi()), void 0 === t2.arrayBuffers[this.array.buffer._uuid] && (t2.arrayBuffers[this.array.buffer._uuid] = this.array.slice(0).buffer);
      const e2 = new this.array.constructor(t2.arrayBuffers[this.array.buffer._uuid]), i2 = new this.constructor(e2, this.stride);
      return i2.setUsage(this.usage), i2;
    }
    onUpload(t2) {
      return this.onUploadCallback = t2, this;
    }
    toJSON(t2) {
      return void 0 === t2.arrayBuffers && (t2.arrayBuffers = {}), void 0 === this.array.buffer._uuid && (this.array.buffer._uuid = oi()), void 0 === t2.arrayBuffers[this.array.buffer._uuid] && (t2.arrayBuffers[this.array.buffer._uuid] = Array.from(new Uint32Array(this.array.buffer))), { uuid: this.uuid, buffer: this.array.buffer._uuid, type: this.array.constructor.name, stride: this.stride };
    }
  };
  var sa = new fi();
  var oa = class _oa {
    constructor(t2, e2, i2, n2 = false) {
      this.isInterleavedBufferAttribute = true, this.name = "", this.data = t2, this.itemSize = e2, this.offset = i2, this.normalized = n2;
    }
    get count() {
      return this.data.count;
    }
    get array() {
      return this.data.array;
    }
    set needsUpdate(t2) {
      this.data.needsUpdate = t2;
    }
    applyMatrix4(t2) {
      for (let e2 = 0, i2 = this.data.count; e2 < i2; e2++)
        sa.fromBufferAttribute(this, e2), sa.applyMatrix4(t2), this.setXYZ(e2, sa.x, sa.y, sa.z);
      return this;
    }
    applyNormalMatrix(t2) {
      for (let e2 = 0, i2 = this.count; e2 < i2; e2++)
        sa.fromBufferAttribute(this, e2), sa.applyNormalMatrix(t2), this.setXYZ(e2, sa.x, sa.y, sa.z);
      return this;
    }
    transformDirection(t2) {
      for (let e2 = 0, i2 = this.count; e2 < i2; e2++)
        sa.fromBufferAttribute(this, e2), sa.transformDirection(t2), this.setXYZ(e2, sa.x, sa.y, sa.z);
      return this;
    }
    getComponent(t2, e2) {
      let i2 = this.array[t2 * this.data.stride + this.offset + e2];
      return this.normalized && (i2 = hi(i2, this.array)), i2;
    }
    setComponent(t2, e2, i2) {
      return this.normalized && (i2 = di(i2, this.array)), this.data.array[t2 * this.data.stride + this.offset + e2] = i2, this;
    }
    setX(t2, e2) {
      return this.normalized && (e2 = di(e2, this.array)), this.data.array[t2 * this.data.stride + this.offset] = e2, this;
    }
    setY(t2, e2) {
      return this.normalized && (e2 = di(e2, this.array)), this.data.array[t2 * this.data.stride + this.offset + 1] = e2, this;
    }
    setZ(t2, e2) {
      return this.normalized && (e2 = di(e2, this.array)), this.data.array[t2 * this.data.stride + this.offset + 2] = e2, this;
    }
    setW(t2, e2) {
      return this.normalized && (e2 = di(e2, this.array)), this.data.array[t2 * this.data.stride + this.offset + 3] = e2, this;
    }
    getX(t2) {
      let e2 = this.data.array[t2 * this.data.stride + this.offset];
      return this.normalized && (e2 = hi(e2, this.array)), e2;
    }
    getY(t2) {
      let e2 = this.data.array[t2 * this.data.stride + this.offset + 1];
      return this.normalized && (e2 = hi(e2, this.array)), e2;
    }
    getZ(t2) {
      let e2 = this.data.array[t2 * this.data.stride + this.offset + 2];
      return this.normalized && (e2 = hi(e2, this.array)), e2;
    }
    getW(t2) {
      let e2 = this.data.array[t2 * this.data.stride + this.offset + 3];
      return this.normalized && (e2 = hi(e2, this.array)), e2;
    }
    setXY(t2, e2, i2) {
      return t2 = t2 * this.data.stride + this.offset, this.normalized && (e2 = di(e2, this.array), i2 = di(i2, this.array)), this.data.array[t2 + 0] = e2, this.data.array[t2 + 1] = i2, this;
    }
    setXYZ(t2, e2, i2, n2) {
      return t2 = t2 * this.data.stride + this.offset, this.normalized && (e2 = di(e2, this.array), i2 = di(i2, this.array), n2 = di(n2, this.array)), this.data.array[t2 + 0] = e2, this.data.array[t2 + 1] = i2, this.data.array[t2 + 2] = n2, this;
    }
    setXYZW(t2, e2, i2, n2, r2) {
      return t2 = t2 * this.data.stride + this.offset, this.normalized && (e2 = di(e2, this.array), i2 = di(i2, this.array), n2 = di(n2, this.array), r2 = di(r2, this.array)), this.data.array[t2 + 0] = e2, this.data.array[t2 + 1] = i2, this.data.array[t2 + 2] = n2, this.data.array[t2 + 3] = r2, this;
    }
    clone(t2) {
      if (void 0 === t2) {
        console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");
        const t3 = [];
        for (let e2 = 0; e2 < this.count; e2++) {
          const i2 = e2 * this.data.stride + this.offset;
          for (let e3 = 0; e3 < this.itemSize; e3++)
            t3.push(this.data.array[i2 + e3]);
        }
        return new mr(new this.array.constructor(t3), this.itemSize, this.normalized);
      }
      return void 0 === t2.interleavedBuffers && (t2.interleavedBuffers = {}), void 0 === t2.interleavedBuffers[this.data.uuid] && (t2.interleavedBuffers[this.data.uuid] = this.data.clone(t2)), new _oa(t2.interleavedBuffers[this.data.uuid], this.itemSize, this.offset, this.normalized);
    }
    toJSON(t2) {
      if (void 0 === t2) {
        console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");
        const t3 = [];
        for (let e2 = 0; e2 < this.count; e2++) {
          const i2 = e2 * this.data.stride + this.offset;
          for (let e3 = 0; e3 < this.itemSize; e3++)
            t3.push(this.data.array[i2 + e3]);
        }
        return { itemSize: this.itemSize, type: this.array.constructor.name, array: t3, normalized: this.normalized };
      }
      return void 0 === t2.interleavedBuffers && (t2.interleavedBuffers = {}), void 0 === t2.interleavedBuffers[this.data.uuid] && (t2.interleavedBuffers[this.data.uuid] = this.data.toJSON(t2)), { isInterleavedBufferAttribute: true, itemSize: this.itemSize, data: this.data.uuid, offset: this.offset, normalized: this.normalized };
    }
  };
  var la = class extends hr {
    constructor(t2) {
      super(), this.isSpriteMaterial = true, this.type = "SpriteMaterial", this.color = new or(16777215), this.map = null, this.alphaMap = null, this.rotation = 0, this.sizeAttenuation = true, this.transparent = true, this.fog = true, this.setValues(t2);
    }
    copy(t2) {
      return super.copy(t2), this.color.copy(t2.color), this.map = t2.map, this.alphaMap = t2.alphaMap, this.rotation = t2.rotation, this.sizeAttenuation = t2.sizeAttenuation, this.fog = t2.fog, this;
    }
  };
  var ca;
  var ha = new fi();
  var da = new fi();
  var ua = new fi();
  var pa = new ui();
  var fa = new ui();
  var ma = new mn();
  var ga = new fi();
  var va = new fi();
  var xa = new fi();
  var ya = new ui();
  var Ma = new ui();
  var _a = new ui();
  var Sa = class extends Hn {
    constructor(t2 = new la()) {
      if (super(), this.isSprite = true, this.type = "Sprite", void 0 === ca) {
        ca = new Tr();
        const t3 = new Float32Array([-0.5, -0.5, 0, 0, 0, 0.5, -0.5, 0, 1, 0, 0.5, 0.5, 0, 1, 1, -0.5, 0.5, 0, 0, 1]), e2 = new aa(t3, 5);
        ca.setIndex([0, 1, 2, 0, 2, 3]), ca.setAttribute("position", new oa(e2, 3, 0, false)), ca.setAttribute("uv", new oa(e2, 2, 3, false));
      }
      this.geometry = ca, this.material = t2, this.center = new ui(0.5, 0.5), this.count = 1;
    }
    raycast(t2, e2) {
      null === t2.camera && console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'), da.setFromMatrixScale(this.matrixWorld), ma.copy(t2.camera.matrixWorld), this.modelViewMatrix.multiplyMatrices(t2.camera.matrixWorldInverse, this.matrixWorld), ua.setFromMatrixPosition(this.modelViewMatrix), t2.camera.isPerspectiveCamera && false === this.material.sizeAttenuation && da.multiplyScalar(-ua.z);
      const i2 = this.material.rotation;
      let n2, r2;
      0 !== i2 && (r2 = Math.cos(i2), n2 = Math.sin(i2));
      const a2 = this.center;
      ba(ga.set(-0.5, -0.5, 0), ua, a2, da, n2, r2), ba(va.set(0.5, -0.5, 0), ua, a2, da, n2, r2), ba(xa.set(0.5, 0.5, 0), ua, a2, da, n2, r2), ya.set(0, 0), Ma.set(1, 0), _a.set(1, 1);
      let s2 = t2.ray.intersectTriangle(ga, va, xa, false, ha);
      if (null === s2 && (ba(va.set(-0.5, 0.5, 0), ua, a2, da, n2, r2), Ma.set(0, 1), s2 = t2.ray.intersectTriangle(ga, xa, va, false, ha), null === s2))
        return;
      const o2 = t2.ray.origin.distanceTo(ha);
      o2 < t2.near || o2 > t2.far || e2.push({ distance: o2, point: ha.clone(), uv: ir.getInterpolation(ha, ga, va, xa, ya, Ma, _a, new ui()), face: null, object: this });
    }
    copy(t2, e2) {
      return super.copy(t2, e2), void 0 !== t2.center && this.center.copy(t2.center), this.material = t2.material, this;
    }
  };
  function ba(t2, e2, i2, n2, r2, a2) {
    pa.subVectors(t2, i2).addScalar(0.5).multiply(n2), void 0 !== r2 ? (fa.x = a2 * pa.x - r2 * pa.y, fa.y = r2 * pa.x + a2 * pa.y) : fa.copy(pa), t2.copy(e2), t2.x += fa.x, t2.y += fa.y, t2.applyMatrix4(ma);
  }
  var Ea = class extends Oi {
    constructor(t2 = null, e2 = 1, i2 = 1, n2, r2, a2, s2, o2, l2 = kt, c2 = kt, h2, d2) {
      super(null, a2, s2, o2, l2, c2, n2, r2, h2, d2), this.isDataTexture = true, this.image = { data: t2, width: e2, height: i2 }, this.generateMipmaps = false, this.flipY = false, this.unpackAlignment = 1;
    }
  };
  var wa = new fi();
  var Ta = new fi();
  var Aa = new vi();
  var Ra = class {
    constructor(t2 = new fi(1, 0, 0), e2 = 0) {
      this.isPlane = true, this.normal = t2, this.constant = e2;
    }
    set(t2, e2) {
      return this.normal.copy(t2), this.constant = e2, this;
    }
    setComponents(t2, e2, i2, n2) {
      return this.normal.set(t2, e2, i2), this.constant = n2, this;
    }
    setFromNormalAndCoplanarPoint(t2, e2) {
      return this.normal.copy(t2), this.constant = -e2.dot(this.normal), this;
    }
    setFromCoplanarPoints(t2, e2, i2) {
      const n2 = wa.subVectors(i2, e2).cross(Ta.subVectors(t2, e2)).normalize();
      return this.setFromNormalAndCoplanarPoint(n2, t2), this;
    }
    copy(t2) {
      return this.normal.copy(t2.normal), this.constant = t2.constant, this;
    }
    normalize() {
      const t2 = 1 / this.normal.length();
      return this.normal.multiplyScalar(t2), this.constant *= t2, this;
    }
    negate() {
      return this.constant *= -1, this.normal.negate(), this;
    }
    distanceToPoint(t2) {
      return this.normal.dot(t2) + this.constant;
    }
    distanceToSphere(t2) {
      return this.distanceToPoint(t2.center) - t2.radius;
    }
    projectPoint(t2, e2) {
      return e2.copy(t2).addScaledVector(this.normal, -this.distanceToPoint(t2));
    }
    intersectLine(t2, e2) {
      const i2 = t2.delta(wa), n2 = this.normal.dot(i2);
      if (0 === n2)
        return 0 === this.distanceToPoint(t2.start) ? e2.copy(t2.start) : null;
      const r2 = -(t2.start.dot(this.normal) + this.constant) / n2;
      return r2 < 0 || r2 > 1 ? null : e2.copy(t2.start).addScaledVector(i2, r2);
    }
    intersectsLine(t2) {
      const e2 = this.distanceToPoint(t2.start), i2 = this.distanceToPoint(t2.end);
      return e2 < 0 && i2 > 0 || i2 < 0 && e2 > 0;
    }
    intersectsBox(t2) {
      return t2.intersectsPlane(this);
    }
    intersectsSphere(t2) {
      return t2.intersectsPlane(this);
    }
    coplanarPoint(t2) {
      return t2.copy(this.normal).multiplyScalar(-this.constant);
    }
    applyMatrix4(t2, e2) {
      const i2 = e2 || Aa.getNormalMatrix(t2), n2 = this.coplanarPoint(wa).applyMatrix4(t2), r2 = this.normal.applyMatrix3(i2).normalize();
      return this.constant = -n2.dot(r2), this;
    }
    translate(t2) {
      return this.constant -= t2.dot(this.normal), this;
    }
    equals(t2) {
      return t2.normal.equals(this.normal) && t2.constant === this.constant;
    }
    clone() {
      return new this.constructor().copy(this);
    }
  };
  var Ca = new sn();
  var Pa = new ui(0.5, 0.5);
  var La = new fi();
  var Ia = class {
    constructor(t2 = new Ra(), e2 = new Ra(), i2 = new Ra(), n2 = new Ra(), r2 = new Ra(), a2 = new Ra()) {
      this.planes = [t2, e2, i2, n2, r2, a2];
    }
    set(t2, e2, i2, n2, r2, a2) {
      const s2 = this.planes;
      return s2[0].copy(t2), s2[1].copy(e2), s2[2].copy(i2), s2[3].copy(n2), s2[4].copy(r2), s2[5].copy(a2), this;
    }
    copy(t2) {
      const e2 = this.planes;
      for (let i2 = 0; i2 < 6; i2++)
        e2[i2].copy(t2.planes[i2]);
      return this;
    }
    setFromProjectionMatrix(t2, e2 = ei, i2 = false) {
      const n2 = this.planes, r2 = t2.elements, a2 = r2[0], s2 = r2[1], o2 = r2[2], l2 = r2[3], c2 = r2[4], h2 = r2[5], d2 = r2[6], u2 = r2[7], p2 = r2[8], f3 = r2[9], m2 = r2[10], g2 = r2[11], v2 = r2[12], x2 = r2[13], y2 = r2[14], M2 = r2[15];
      if (n2[0].setComponents(l2 - a2, u2 - c2, g2 - p2, M2 - v2).normalize(), n2[1].setComponents(l2 + a2, u2 + c2, g2 + p2, M2 + v2).normalize(), n2[2].setComponents(l2 + s2, u2 + h2, g2 + f3, M2 + x2).normalize(), n2[3].setComponents(l2 - s2, u2 - h2, g2 - f3, M2 - x2).normalize(), i2)
        n2[4].setComponents(o2, d2, m2, y2).normalize(), n2[5].setComponents(l2 - o2, u2 - d2, g2 - m2, M2 - y2).normalize();
      else if (n2[4].setComponents(l2 - o2, u2 - d2, g2 - m2, M2 - y2).normalize(), e2 === ei)
        n2[5].setComponents(l2 + o2, u2 + d2, g2 + m2, M2 + y2).normalize();
      else {
        if (e2 !== ii)
          throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: " + e2);
        n2[5].setComponents(o2, d2, m2, y2).normalize();
      }
      return this;
    }
    intersectsObject(t2) {
      if (void 0 !== t2.boundingSphere)
        null === t2.boundingSphere && t2.computeBoundingSphere(), Ca.copy(t2.boundingSphere).applyMatrix4(t2.matrixWorld);
      else {
        const e2 = t2.geometry;
        null === e2.boundingSphere && e2.computeBoundingSphere(), Ca.copy(e2.boundingSphere).applyMatrix4(t2.matrixWorld);
      }
      return this.intersectsSphere(Ca);
    }
    intersectsSprite(t2) {
      Ca.center.set(0, 0, 0);
      const e2 = Pa.distanceTo(t2.center);
      return Ca.radius = 0.7071067811865476 + e2, Ca.applyMatrix4(t2.matrixWorld), this.intersectsSphere(Ca);
    }
    intersectsSphere(t2) {
      const e2 = this.planes, i2 = t2.center, n2 = -t2.radius;
      for (let r2 = 0; r2 < 6; r2++)
        if (e2[r2].distanceToPoint(i2) < n2)
          return false;
      return true;
    }
    intersectsBox(t2) {
      const e2 = this.planes;
      for (let i2 = 0; i2 < 6; i2++) {
        const n2 = e2[i2];
        if (La.x = n2.normal.x > 0 ? t2.max.x : t2.min.x, La.y = n2.normal.y > 0 ? t2.max.y : t2.min.y, La.z = n2.normal.z > 0 ? t2.max.z : t2.min.z, n2.distanceToPoint(La) < 0)
          return false;
      }
      return true;
    }
    containsPoint(t2) {
      const e2 = this.planes;
      for (let i2 = 0; i2 < 6; i2++)
        if (e2[i2].distanceToPoint(t2) < 0)
          return false;
      return true;
    }
    clone() {
      return new this.constructor().copy(this);
    }
  };
  var Ua = class extends Oi {
    constructor(t2, e2, i2 = Kt, n2, r2, a2, s2 = kt, o2 = kt, l2, c2 = ie, h2 = 1) {
      if (c2 !== ie && c2 !== ne)
        throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");
      super({ width: t2, height: e2, depth: h2 }, n2, r2, a2, s2, o2, c2, i2, l2), this.isDepthTexture = true, this.flipY = false, this.generateMipmaps = false, this.compareFunction = null;
    }
    copy(t2) {
      return super.copy(t2), this.source = new Ii(Object.assign({}, t2.image)), this.compareFunction = t2.compareFunction, this;
    }
    toJSON(t2) {
      const e2 = super.toJSON(t2);
      return null !== this.compareFunction && (e2.compareFunction = this.compareFunction), e2;
    }
  };
  var Da = class _Da extends Tr {
    constructor(t2 = 1, e2 = 1, i2 = 1, n2 = 1) {
      super(), this.type = "PlaneGeometry", this.parameters = { width: t2, height: e2, widthSegments: i2, heightSegments: n2 };
      const r2 = t2 / 2, a2 = e2 / 2, s2 = Math.floor(i2), o2 = Math.floor(n2), l2 = s2 + 1, c2 = o2 + 1, h2 = t2 / s2, d2 = e2 / o2, u2 = [], p2 = [], f3 = [], m2 = [];
      for (let g2 = 0; g2 < c2; g2++) {
        const t3 = g2 * d2 - a2;
        for (let e3 = 0; e3 < l2; e3++)
          p2.push(e3 * h2 - r2, -t3, 0), f3.push(0, 0, 1), m2.push(e3 / s2), m2.push(1 - g2 / o2);
      }
      for (let g2 = 0; g2 < o2; g2++)
        for (let t3 = 0; t3 < s2; t3++) {
          const e3 = t3 + l2 * (g2 + 1), i3 = t3 + 1 + l2 * (g2 + 1), n3 = t3 + 1 + l2 * g2;
          u2.push(t3 + l2 * g2, e3, n3), u2.push(e3, i3, n3);
        }
      this.setIndex(u2), this.setAttribute("position", new xr(p2, 3)), this.setAttribute("normal", new xr(f3, 3)), this.setAttribute("uv", new xr(m2, 2));
    }
    copy(t2) {
      return super.copy(t2), this.parameters = Object.assign({}, t2.parameters), this;
    }
    static fromJSON(t2) {
      return new _Da(t2.width, t2.height, t2.widthSegments, t2.heightSegments);
    }
  };
  var Na = class extends hr {
    constructor(t2) {
      super(), this.isMeshDepthMaterial = true, this.type = "MeshDepthMaterial", this.depthPacking = 3200, this.map = null, this.alphaMap = null, this.displacementMap = null, this.displacementScale = 1, this.displacementBias = 0, this.wireframe = false, this.wireframeLinewidth = 1, this.setValues(t2);
    }
    copy(t2) {
      return super.copy(t2), this.depthPacking = t2.depthPacking, this.map = t2.map, this.alphaMap = t2.alphaMap, this.displacementMap = t2.displacementMap, this.displacementScale = t2.displacementScale, this.displacementBias = t2.displacementBias, this.wireframe = t2.wireframe, this.wireframeLinewidth = t2.wireframeLinewidth, this;
    }
  };
  var Oa = class extends hr {
    constructor(t2) {
      super(), this.isMeshDistanceMaterial = true, this.type = "MeshDistanceMaterial", this.map = null, this.alphaMap = null, this.displacementMap = null, this.displacementScale = 1, this.displacementBias = 0, this.setValues(t2);
    }
    copy(t2) {
      return super.copy(t2), this.map = t2.map, this.alphaMap = t2.alphaMap, this.displacementMap = t2.displacementMap, this.displacementScale = t2.displacementScale, this.displacementBias = t2.displacementBias, this;
    }
  };
  var Fa = { enabled: false, files: {}, add: function(t2, e2) {
    false !== this.enabled && (this.files[t2] = e2);
  }, get: function(t2) {
    if (false !== this.enabled)
      return this.files[t2];
  }, remove: function(t2) {
    delete this.files[t2];
  }, clear: function() {
    this.files = {};
  } };
  var Ba = new class {
    constructor(t2, e2, i2) {
      const n2 = this;
      let r2, a2 = false, s2 = 0, o2 = 0;
      const l2 = [];
      this.onStart = void 0, this.onLoad = t2, this.onProgress = e2, this.onError = i2, this.abortController = new AbortController(), this.itemStart = function(t3) {
        o2++, false === a2 && void 0 !== n2.onStart && n2.onStart(t3, s2, o2), a2 = true;
      }, this.itemEnd = function(t3) {
        s2++, void 0 !== n2.onProgress && n2.onProgress(t3, s2, o2), s2 === o2 && (a2 = false, void 0 !== n2.onLoad && n2.onLoad());
      }, this.itemError = function(t3) {
        void 0 !== n2.onError && n2.onError(t3);
      }, this.resolveURL = function(t3) {
        return r2 ? r2(t3) : t3;
      }, this.setURLModifier = function(t3) {
        return r2 = t3, this;
      }, this.addHandler = function(t3, e3) {
        return l2.push(t3, e3), this;
      }, this.removeHandler = function(t3) {
        const e3 = l2.indexOf(t3);
        return -1 !== e3 && l2.splice(e3, 2), this;
      }, this.getHandler = function(t3) {
        for (let e3 = 0, i3 = l2.length; e3 < i3; e3 += 2) {
          const i4 = l2[e3], n3 = l2[e3 + 1];
          if (i4.global && (i4.lastIndex = 0), i4.test(t3))
            return n3;
        }
        return null;
      }, this.abort = function() {
        return this.abortController.abort(), this.abortController = new AbortController(), this;
      };
    }
  }();
  var za = class {
    constructor(t2) {
      this.manager = void 0 !== t2 ? t2 : Ba, this.crossOrigin = "anonymous", this.withCredentials = false, this.path = "", this.resourcePath = "", this.requestHeader = {};
    }
    load() {
    }
    loadAsync(t2, e2) {
      const i2 = this;
      return new Promise(function(n2, r2) {
        i2.load(t2, n2, e2, r2);
      });
    }
    parse() {
    }
    setCrossOrigin(t2) {
      return this.crossOrigin = t2, this;
    }
    setWithCredentials(t2) {
      return this.withCredentials = t2, this;
    }
    setPath(t2) {
      return this.path = t2, this;
    }
    setResourcePath(t2) {
      return this.resourcePath = t2, this;
    }
    setRequestHeader(t2) {
      return this.requestHeader = t2, this;
    }
    abort() {
      return this;
    }
  };
  za.DEFAULT_MATERIAL_NAME = "__DEFAULT";
  var ka = /* @__PURE__ */ new WeakMap();
  var Va = class extends za {
    constructor(t2) {
      super(t2);
    }
    load(t2, e2, i2, n2) {
      void 0 !== this.path && (t2 = this.path + t2), t2 = this.manager.resolveURL(t2);
      const r2 = this, a2 = Fa.get(`image:${t2}`);
      if (void 0 !== a2) {
        if (true === a2.complete)
          r2.manager.itemStart(t2), setTimeout(function() {
            e2 && e2(a2), r2.manager.itemEnd(t2);
          }, 0);
        else {
          let t3 = ka.get(a2);
          void 0 === t3 && (t3 = [], ka.set(a2, t3)), t3.push({ onLoad: e2, onError: n2 });
        }
        return a2;
      }
      const s2 = Mi("img");
      function o2() {
        c2(), e2 && e2(this);
        const i3 = ka.get(this) || [];
        for (let t3 = 0; t3 < i3.length; t3++) {
          const e3 = i3[t3];
          e3.onLoad && e3.onLoad(this);
        }
        ka.delete(this), r2.manager.itemEnd(t2);
      }
      function l2(e3) {
        c2(), n2 && n2(e3), Fa.remove(`image:${t2}`);
        const i3 = ka.get(this) || [];
        for (let t3 = 0; t3 < i3.length; t3++) {
          const n3 = i3[t3];
          n3.onError && n3.onError(e3);
        }
        ka.delete(this), r2.manager.itemError(t2), r2.manager.itemEnd(t2);
      }
      function c2() {
        s2.removeEventListener("load", o2, false), s2.removeEventListener("error", l2, false);
      }
      return s2.addEventListener("load", o2, false), s2.addEventListener("error", l2, false), "data:" !== t2.slice(0, 5) && void 0 !== this.crossOrigin && (s2.crossOrigin = this.crossOrigin), Fa.add(`image:${t2}`, s2), r2.manager.itemStart(t2), s2.src = t2, s2;
    }
  };
  var Ha = class extends za {
    constructor(t2) {
      super(t2);
    }
    load(t2, e2, i2, n2) {
      const r2 = new Oi(), a2 = new Va(this.manager);
      return a2.setCrossOrigin(this.crossOrigin), a2.setPath(this.path), a2.load(t2, function(t3) {
        r2.image = t3, r2.needsUpdate = true, void 0 !== e2 && e2(r2);
      }, i2, n2), r2;
    }
  };
  var Ga = class extends jr {
    constructor(t2 = -1, e2 = 1, i2 = 1, n2 = -1, r2 = 0.1, a2 = 2e3) {
      super(), this.isOrthographicCamera = true, this.type = "OrthographicCamera", this.zoom = 1, this.view = null, this.left = t2, this.right = e2, this.top = i2, this.bottom = n2, this.near = r2, this.far = a2, this.updateProjectionMatrix();
    }
    copy(t2, e2) {
      return super.copy(t2, e2), this.left = t2.left, this.right = t2.right, this.top = t2.top, this.bottom = t2.bottom, this.near = t2.near, this.far = t2.far, this.zoom = t2.zoom, this.view = null === t2.view ? null : Object.assign({}, t2.view), this;
    }
    setViewOffset(t2, e2, i2, n2, r2, a2) {
      null === this.view && (this.view = { enabled: true, fullWidth: 1, fullHeight: 1, offsetX: 0, offsetY: 0, width: 1, height: 1 }), this.view.enabled = true, this.view.fullWidth = t2, this.view.fullHeight = e2, this.view.offsetX = i2, this.view.offsetY = n2, this.view.width = r2, this.view.height = a2, this.updateProjectionMatrix();
    }
    clearViewOffset() {
      null !== this.view && (this.view.enabled = false), this.updateProjectionMatrix();
    }
    updateProjectionMatrix() {
      const t2 = (this.right - this.left) / (2 * this.zoom), e2 = (this.top - this.bottom) / (2 * this.zoom), i2 = (this.right + this.left) / 2, n2 = (this.top + this.bottom) / 2;
      let r2 = i2 - t2, a2 = i2 + t2, s2 = n2 + e2, o2 = n2 - e2;
      if (null !== this.view && this.view.enabled) {
        const t3 = (this.right - this.left) / this.view.fullWidth / this.zoom, e3 = (this.top - this.bottom) / this.view.fullHeight / this.zoom;
        r2 += t3 * this.view.offsetX, a2 = r2 + t3 * this.view.width, s2 -= e3 * this.view.offsetY, o2 = s2 - e3 * this.view.height;
      }
      this.projectionMatrix.makeOrthographic(r2, a2, s2, o2, this.near, this.far, this.coordinateSystem, this.reversedDepth), this.projectionMatrixInverse.copy(this.projectionMatrix).invert();
    }
    toJSON(t2) {
      const e2 = super.toJSON(t2);
      return e2.object.zoom = this.zoom, e2.object.left = this.left, e2.object.right = this.right, e2.object.top = this.top, e2.object.bottom = this.bottom, e2.object.near = this.near, e2.object.far = this.far, null !== this.view && (e2.object.view = Object.assign({}, this.view)), e2;
    }
  };
  var Wa = class extends Zr {
    constructor(t2 = []) {
      super(), this.isArrayCamera = true, this.isMultiViewCamera = false, this.cameras = t2;
    }
  };
  var Xa = new mn();
  var ja = class {
    constructor(t2, e2, i2 = 0, n2 = 1 / 0) {
      this.ray = new fn(t2, e2), this.near = i2, this.far = n2, this.camera = null, this.layers = new Tn(), this.params = { Mesh: {}, Line: { threshold: 1 }, LOD: {}, Points: { threshold: 1 }, Sprite: {} };
    }
    set(t2, e2) {
      this.ray.set(t2, e2);
    }
    setFromCamera(t2, e2) {
      e2.isPerspectiveCamera ? (this.ray.origin.setFromMatrixPosition(e2.matrixWorld), this.ray.direction.set(t2.x, t2.y, 0.5).unproject(e2).sub(this.ray.origin).normalize(), this.camera = e2) : e2.isOrthographicCamera ? (this.ray.origin.set(t2.x, t2.y, (e2.near + e2.far) / (e2.near - e2.far)).unproject(e2), this.ray.direction.set(0, 0, -1).transformDirection(e2.matrixWorld), this.camera = e2) : console.error("THREE.Raycaster: Unsupported camera type: " + e2.type);
    }
    setFromXRController(t2) {
      return Xa.identity().extractRotation(t2.matrixWorld), this.ray.origin.setFromMatrixPosition(t2.matrixWorld), this.ray.direction.set(0, 0, -1).applyMatrix4(Xa), this;
    }
    intersectObject(t2, e2 = true, i2 = []) {
      return qa(t2, this, i2, e2), i2.sort(Ya), i2;
    }
    intersectObjects(t2, e2 = true, i2 = []) {
      for (let n2 = 0, r2 = t2.length; n2 < r2; n2++)
        qa(t2[n2], this, i2, e2);
      return i2.sort(Ya), i2;
    }
  };
  function Ya(t2, e2) {
    return t2.distance - e2.distance;
  }
  function qa(t2, e2, i2, n2) {
    let r2 = true;
    if (t2.layers.test(e2.layers) && false === t2.raycast(e2, i2) && (r2 = false), true === r2 && true === n2) {
      const n3 = t2.children;
      for (let t3 = 0, r3 = n3.length; t3 < r3; t3++)
        qa(n3[t3], e2, i2, true);
    }
  }
  function Ka(t2, e2, i2, n2) {
    const r2 = (function(t3) {
      switch (t3) {
        case jt:
        case 1010:
          return { byteLength: 1, components: 1 };
        case Yt:
        case 1011:
        case Qt:
          return { byteLength: 2, components: 1 };
        case Jt:
        case $t:
          return { byteLength: 2, components: 4 };
        case Kt:
        case qt:
        case Zt:
          return { byteLength: 4, components: 1 };
        case 35902:
          return { byteLength: 4, components: 3 };
      }
      throw new Error(`Unknown texture type ${t3}.`);
    })(n2);
    switch (i2) {
      case 1021:
        return t2 * e2;
      case 1028:
      case re:
        return t2 * e2 / r2.components * r2.byteLength;
      case 1030:
      case ae:
        return t2 * e2 * 2 / r2.components * r2.byteLength;
      case 1022:
        return t2 * e2 * 3 / r2.components * r2.byteLength;
      case ee:
      case se:
        return t2 * e2 * 4 / r2.components * r2.byteLength;
      case oe:
      case le:
        return Math.floor((t2 + 3) / 4) * Math.floor((e2 + 3) / 4) * 8;
      case ce:
      case he:
        return Math.floor((t2 + 3) / 4) * Math.floor((e2 + 3) / 4) * 16;
      case ue:
      case fe:
        return Math.max(t2, 16) * Math.max(e2, 8) / 4;
      case de:
      case pe:
        return Math.max(t2, 8) * Math.max(e2, 8) / 2;
      case me:
      case ge:
        return Math.floor((t2 + 3) / 4) * Math.floor((e2 + 3) / 4) * 8;
      case ve:
      case xe:
        return Math.floor((t2 + 3) / 4) * Math.floor((e2 + 3) / 4) * 16;
      case ye:
        return Math.floor((t2 + 4) / 5) * Math.floor((e2 + 3) / 4) * 16;
      case Me:
        return Math.floor((t2 + 4) / 5) * Math.floor((e2 + 4) / 5) * 16;
      case _e:
        return Math.floor((t2 + 5) / 6) * Math.floor((e2 + 4) / 5) * 16;
      case Se:
        return Math.floor((t2 + 5) / 6) * Math.floor((e2 + 5) / 6) * 16;
      case be:
        return Math.floor((t2 + 7) / 8) * Math.floor((e2 + 4) / 5) * 16;
      case Ee:
        return Math.floor((t2 + 7) / 8) * Math.floor((e2 + 5) / 6) * 16;
      case we:
        return Math.floor((t2 + 7) / 8) * Math.floor((e2 + 7) / 8) * 16;
      case Te:
        return Math.floor((t2 + 9) / 10) * Math.floor((e2 + 4) / 5) * 16;
      case Ae:
        return Math.floor((t2 + 9) / 10) * Math.floor((e2 + 5) / 6) * 16;
      case Re:
        return Math.floor((t2 + 9) / 10) * Math.floor((e2 + 7) / 8) * 16;
      case Ce:
        return Math.floor((t2 + 9) / 10) * Math.floor((e2 + 9) / 10) * 16;
      case Pe:
        return Math.floor((t2 + 11) / 12) * Math.floor((e2 + 9) / 10) * 16;
      case Le:
        return Math.floor((t2 + 11) / 12) * Math.floor((e2 + 11) / 12) * 16;
      case Ie:
      case Ue:
      case De:
        return Math.ceil(t2 / 4) * Math.ceil(e2 / 4) * 16;
      case 36283:
      case Ne:
        return Math.ceil(t2 / 4) * Math.ceil(e2 / 4) * 8;
      case Oe:
      case Fe:
        return Math.ceil(t2 / 4) * Math.ceil(e2 / 4) * 16;
    }
    throw new Error(`Unable to determine texture byte length for ${i2} format.`);
  }
  function Za() {
    let t2 = null, e2 = false, i2 = null, n2 = null;
    function r2(e3, a2) {
      i2(e3, a2), n2 = t2.requestAnimationFrame(r2);
    }
    return { start: function() {
      true !== e2 && null !== i2 && (n2 = t2.requestAnimationFrame(r2), e2 = true);
    }, stop: function() {
      t2.cancelAnimationFrame(n2), e2 = false;
    }, setAnimationLoop: function(t3) {
      i2 = t3;
    }, setContext: function(e3) {
      t2 = e3;
    } };
  }
  function Qa(t2) {
    const e2 = /* @__PURE__ */ new WeakMap();
    return { get: function(t3) {
      return t3.isInterleavedBufferAttribute && (t3 = t3.data), e2.get(t3);
    }, remove: function(i2) {
      i2.isInterleavedBufferAttribute && (i2 = i2.data);
      const n2 = e2.get(i2);
      n2 && (t2.deleteBuffer(n2.buffer), e2.delete(i2));
    }, update: function(i2, n2) {
      if (i2.isInterleavedBufferAttribute && (i2 = i2.data), i2.isGLBufferAttribute) {
        const t3 = e2.get(i2);
        return void ((!t3 || t3.version < i2.version) && e2.set(i2, { buffer: i2.buffer, type: i2.type, bytesPerElement: i2.elementSize, version: i2.version }));
      }
      const r2 = e2.get(i2);
      if (void 0 === r2)
        e2.set(i2, (function(e3, i3) {
          const n3 = e3.array, r3 = e3.usage, a2 = n3.byteLength, s2 = t2.createBuffer();
          let o2;
          if (t2.bindBuffer(i3, s2), t2.bufferData(i3, n3, r3), e3.onUploadCallback(), n3 instanceof Float32Array)
            o2 = t2.FLOAT;
          else if (typeof Float16Array < "u" && n3 instanceof Float16Array)
            o2 = t2.HALF_FLOAT;
          else if (n3 instanceof Uint16Array)
            o2 = e3.isFloat16BufferAttribute ? t2.HALF_FLOAT : t2.UNSIGNED_SHORT;
          else if (n3 instanceof Int16Array)
            o2 = t2.SHORT;
          else if (n3 instanceof Uint32Array)
            o2 = t2.UNSIGNED_INT;
          else if (n3 instanceof Int32Array)
            o2 = t2.INT;
          else if (n3 instanceof Int8Array)
            o2 = t2.BYTE;
          else if (n3 instanceof Uint8Array)
            o2 = t2.UNSIGNED_BYTE;
          else {
            if (!(n3 instanceof Uint8ClampedArray))
              throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: " + n3);
            o2 = t2.UNSIGNED_BYTE;
          }
          return { buffer: s2, type: o2, bytesPerElement: n3.BYTES_PER_ELEMENT, version: e3.version, size: a2 };
        })(i2, n2));
      else if (r2.version < i2.version) {
        if (r2.size !== i2.array.byteLength)
          throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");
        (function(e3, i3, n3) {
          const r3 = i3.array, a2 = i3.updateRanges;
          if (t2.bindBuffer(n3, e3), 0 === a2.length)
            t2.bufferSubData(n3, 0, r3);
          else {
            a2.sort((t3, e5) => t3.start - e5.start);
            let e4 = 0;
            for (let t3 = 1; t3 < a2.length; t3++) {
              const i4 = a2[e4], n4 = a2[t3];
              n4.start <= i4.start + i4.count + 1 ? i4.count = Math.max(i4.count, n4.start + n4.count - i4.start) : (++e4, a2[e4] = n4);
            }
            a2.length = e4 + 1;
            for (let i4 = 0, s2 = a2.length; i4 < s2; i4++) {
              const e5 = a2[i4];
              t2.bufferSubData(n3, e5.start * r3.BYTES_PER_ELEMENT, r3, e5.start, e5.count);
            }
            i3.clearUpdateRanges();
          }
          i3.onUploadCallback();
        })(r2.buffer, i2, n2), r2.version = i2.version;
      }
    } };
  }
  typeof __THREE_DEVTOOLS__ < "u" && __THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register", { detail: { revision: rt } })), typeof window < "u" && (window.__THREE__ ? console.warn("WARNING: Multiple instances of Three.js being imported.") : window.__THREE__ = rt);
  var Ja = { alphahash_fragment: "#ifdef USE_ALPHAHASH\n	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;\n#endif", alphahash_pars_fragment: "#ifdef USE_ALPHAHASH\n	const float ALPHA_HASH_SCALE = 0.05;\n	float hash2D( vec2 value ) {\n		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );\n	}\n	float hash3D( vec3 value ) {\n		return hash2D( vec2( hash2D( value.xy ), value.z ) );\n	}\n	float getAlphaHashThreshold( vec3 position ) {\n		float maxDeriv = max(\n			length( dFdx( position.xyz ) ),\n			length( dFdy( position.xyz ) )\n		);\n		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );\n		vec2 pixScales = vec2(\n			exp2( floor( log2( pixScale ) ) ),\n			exp2( ceil( log2( pixScale ) ) )\n		);\n		vec2 alpha = vec2(\n			hash3D( floor( pixScales.x * position.xyz ) ),\n			hash3D( floor( pixScales.y * position.xyz ) )\n		);\n		float lerpFactor = fract( log2( pixScale ) );\n		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;\n		float a = min( lerpFactor, 1.0 - lerpFactor );\n		vec3 cases = vec3(\n			x * x / ( 2.0 * a * ( 1.0 - a ) ),\n			( x - 0.5 * a ) / ( 1.0 - a ),\n			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )\n		);\n		float threshold = ( x < ( 1.0 - a ) )\n			? ( ( x < a ) ? cases.x : cases.y )\n			: cases.z;\n		return clamp( threshold , 1.0e-6, 1.0 );\n	}\n#endif", alphamap_fragment: "#ifdef USE_ALPHAMAP\n	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;\n#endif", alphamap_pars_fragment: "#ifdef USE_ALPHAMAP\n	uniform sampler2D alphaMap;\n#endif", alphatest_fragment: "#ifdef USE_ALPHATEST\n	#ifdef ALPHA_TO_COVERAGE\n	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );\n	if ( diffuseColor.a == 0.0 ) discard;\n	#else\n	if ( diffuseColor.a < alphaTest ) discard;\n	#endif\n#endif", alphatest_pars_fragment: "#ifdef USE_ALPHATEST\n	uniform float alphaTest;\n#endif", aomap_fragment: "#ifdef USE_AOMAP\n	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;\n	reflectedLight.indirectDiffuse *= ambientOcclusion;\n	#if defined( USE_CLEARCOAT ) \n		clearcoatSpecularIndirect *= ambientOcclusion;\n	#endif\n	#if defined( USE_SHEEN ) \n		sheenSpecularIndirect *= ambientOcclusion;\n	#endif\n	#if defined( USE_ENVMAP ) && defined( STANDARD )\n		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );\n		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );\n	#endif\n#endif", aomap_pars_fragment: "#ifdef USE_AOMAP\n	uniform sampler2D aoMap;\n	uniform float aoMapIntensity;\n#endif", batching_pars_vertex: "#ifdef USE_BATCHING\n	#if ! defined( GL_ANGLE_multi_draw )\n	#define gl_DrawID _gl_DrawID\n	uniform int _gl_DrawID;\n	#endif\n	uniform highp sampler2D batchingTexture;\n	uniform highp usampler2D batchingIdTexture;\n	mat4 getBatchingMatrix( const in float i ) {\n		int size = textureSize( batchingTexture, 0 ).x;\n		int j = int( i ) * 4;\n		int x = j % size;\n		int y = j / size;\n		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );\n		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );\n		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );\n		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );\n		return mat4( v1, v2, v3, v4 );\n	}\n	float getIndirectIndex( const in int i ) {\n		int size = textureSize( batchingIdTexture, 0 ).x;\n		int x = i % size;\n		int y = i / size;\n		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );\n	}\n#endif\n#ifdef USE_BATCHING_COLOR\n	uniform sampler2D batchingColorTexture;\n	vec3 getBatchingColor( const in float i ) {\n		int size = textureSize( batchingColorTexture, 0 ).x;\n		int j = int( i );\n		int x = j % size;\n		int y = j / size;\n		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;\n	}\n#endif", batching_vertex: "#ifdef USE_BATCHING\n	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );\n#endif", begin_vertex: "vec3 transformed = vec3( position );\n#ifdef USE_ALPHAHASH\n	vPosition = vec3( position );\n#endif", beginnormal_vertex: "vec3 objectNormal = vec3( normal );\n#ifdef USE_TANGENT\n	vec3 objectTangent = vec3( tangent.xyz );\n#endif", bsdfs: "float G_BlinnPhong_Implicit( ) {\n	return 0.25;\n}\nfloat D_BlinnPhong( const in float shininess, const in float dotNH ) {\n	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );\n}\nvec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {\n	vec3 halfDir = normalize( lightDir + viewDir );\n	float dotNH = saturate( dot( normal, halfDir ) );\n	float dotVH = saturate( dot( viewDir, halfDir ) );\n	vec3 F = F_Schlick( specularColor, 1.0, dotVH );\n	float G = G_BlinnPhong_Implicit( );\n	float D = D_BlinnPhong( shininess, dotNH );\n	return F * ( G * D );\n} // validated", iridescence_fragment: "#ifdef USE_IRIDESCENCE\n	const mat3 XYZ_TO_REC709 = mat3(\n		 3.2404542, -0.9692660,  0.0556434,\n		-1.5371385,  1.8760108, -0.2040259,\n		-0.4985314,  0.0415560,  1.0572252\n	);\n	vec3 Fresnel0ToIor( vec3 fresnel0 ) {\n		vec3 sqrtF0 = sqrt( fresnel0 );\n		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );\n	}\n	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {\n		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );\n	}\n	float IorToFresnel0( float transmittedIor, float incidentIor ) {\n		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));\n	}\n	vec3 evalSensitivity( float OPD, vec3 shift ) {\n		float phase = 2.0 * PI * OPD * 1.0e-9;\n		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );\n		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );\n		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );\n		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );\n		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );\n		xyz /= 1.0685e-7;\n		vec3 rgb = XYZ_TO_REC709 * xyz;\n		return rgb;\n	}\n	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {\n		vec3 I;\n		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );\n		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );\n		float cosTheta2Sq = 1.0 - sinTheta2Sq;\n		if ( cosTheta2Sq < 0.0 ) {\n			return vec3( 1.0 );\n		}\n		float cosTheta2 = sqrt( cosTheta2Sq );\n		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );\n		float R12 = F_Schlick( R0, 1.0, cosTheta1 );\n		float T121 = 1.0 - R12;\n		float phi12 = 0.0;\n		if ( iridescenceIOR < outsideIOR ) phi12 = PI;\n		float phi21 = PI - phi12;\n		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );\n		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );\n		vec3 phi23 = vec3( 0.0 );\n		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;\n		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;\n		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;\n		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;\n		vec3 phi = vec3( phi21 ) + phi23;\n		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );\n		vec3 r123 = sqrt( R123 );\n		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );\n		vec3 C0 = R12 + Rs;\n		I = C0;\n		vec3 Cm = Rs - T121;\n		for ( int m = 1; m <= 2; ++ m ) {\n			Cm *= r123;\n			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );\n			I += Cm * Sm;\n		}\n		return max( I, vec3( 0.0 ) );\n	}\n#endif", bumpmap_pars_fragment: "#ifdef USE_BUMPMAP\n	uniform sampler2D bumpMap;\n	uniform float bumpScale;\n	vec2 dHdxy_fwd() {\n		vec2 dSTdx = dFdx( vBumpMapUv );\n		vec2 dSTdy = dFdy( vBumpMapUv );\n		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;\n		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;\n		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;\n		return vec2( dBx, dBy );\n	}\n	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {\n		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );\n		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );\n		vec3 vN = surf_norm;\n		vec3 R1 = cross( vSigmaY, vN );\n		vec3 R2 = cross( vN, vSigmaX );\n		float fDet = dot( vSigmaX, R1 ) * faceDirection;\n		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );\n		return normalize( abs( fDet ) * surf_norm - vGrad );\n	}\n#endif", clipping_planes_fragment: "#if NUM_CLIPPING_PLANES > 0\n	vec4 plane;\n	#ifdef ALPHA_TO_COVERAGE\n		float distanceToPlane, distanceGradient;\n		float clipOpacity = 1.0;\n		#pragma unroll_loop_start\n		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {\n			plane = clippingPlanes[ i ];\n			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;\n			distanceGradient = fwidth( distanceToPlane ) / 2.0;\n			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );\n			if ( clipOpacity == 0.0 ) discard;\n		}\n		#pragma unroll_loop_end\n		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES\n			float unionClipOpacity = 1.0;\n			#pragma unroll_loop_start\n			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {\n				plane = clippingPlanes[ i ];\n				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;\n				distanceGradient = fwidth( distanceToPlane ) / 2.0;\n				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );\n			}\n			#pragma unroll_loop_end\n			clipOpacity *= 1.0 - unionClipOpacity;\n		#endif\n		diffuseColor.a *= clipOpacity;\n		if ( diffuseColor.a == 0.0 ) discard;\n	#else\n		#pragma unroll_loop_start\n		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {\n			plane = clippingPlanes[ i ];\n			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;\n		}\n		#pragma unroll_loop_end\n		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES\n			bool clipped = true;\n			#pragma unroll_loop_start\n			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {\n				plane = clippingPlanes[ i ];\n				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;\n			}\n			#pragma unroll_loop_end\n			if ( clipped ) discard;\n		#endif\n	#endif\n#endif", clipping_planes_pars_fragment: "#if NUM_CLIPPING_PLANES > 0\n	varying vec3 vClipPosition;\n	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];\n#endif", clipping_planes_pars_vertex: "#if NUM_CLIPPING_PLANES > 0\n	varying vec3 vClipPosition;\n#endif", clipping_planes_vertex: "#if NUM_CLIPPING_PLANES > 0\n	vClipPosition = - mvPosition.xyz;\n#endif", color_fragment: "#if defined( USE_COLOR_ALPHA )\n	diffuseColor *= vColor;\n#elif defined( USE_COLOR )\n	diffuseColor.rgb *= vColor;\n#endif", color_pars_fragment: "#if defined( USE_COLOR_ALPHA )\n	varying vec4 vColor;\n#elif defined( USE_COLOR )\n	varying vec3 vColor;\n#endif", color_pars_vertex: "#if defined( USE_COLOR_ALPHA )\n	varying vec4 vColor;\n#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )\n	varying vec3 vColor;\n#endif", color_vertex: "#if defined( USE_COLOR_ALPHA )\n	vColor = vec4( 1.0 );\n#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )\n	vColor = vec3( 1.0 );\n#endif\n#ifdef USE_COLOR\n	vColor *= color;\n#endif\n#ifdef USE_INSTANCING_COLOR\n	vColor.xyz *= instanceColor.xyz;\n#endif\n#ifdef USE_BATCHING_COLOR\n	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );\n	vColor.xyz *= batchingColor.xyz;\n#endif", common: "#define PI 3.141592653589793\n#define PI2 6.283185307179586\n#define PI_HALF 1.5707963267948966\n#define RECIPROCAL_PI 0.3183098861837907\n#define RECIPROCAL_PI2 0.15915494309189535\n#define EPSILON 1e-6\n#ifndef saturate\n#define saturate( a ) clamp( a, 0.0, 1.0 )\n#endif\n#define whiteComplement( a ) ( 1.0 - saturate( a ) )\nfloat pow2( const in float x ) { return x*x; }\nvec3 pow2( const in vec3 x ) { return x*x; }\nfloat pow3( const in float x ) { return x*x*x; }\nfloat pow4( const in float x ) { float x2 = x*x; return x2*x2; }\nfloat max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }\nfloat average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }\nhighp float rand( const in vec2 uv ) {\n	const highp float a = 12.9898, b = 78.233, c = 43758.5453;\n	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );\n	return fract( sin( sn ) * c );\n}\n#ifdef HIGH_PRECISION\n	float precisionSafeLength( vec3 v ) { return length( v ); }\n#else\n	float precisionSafeLength( vec3 v ) {\n		float maxComponent = max3( abs( v ) );\n		return length( v / maxComponent ) * maxComponent;\n	}\n#endif\nstruct IncidentLight {\n	vec3 color;\n	vec3 direction;\n	bool visible;\n};\nstruct ReflectedLight {\n	vec3 directDiffuse;\n	vec3 directSpecular;\n	vec3 indirectDiffuse;\n	vec3 indirectSpecular;\n};\n#ifdef USE_ALPHAHASH\n	varying vec3 vPosition;\n#endif\nvec3 transformDirection( in vec3 dir, in mat4 matrix ) {\n	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );\n}\nvec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {\n	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );\n}\nmat3 transposeMat3( const in mat3 m ) {\n	mat3 tmp;\n	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );\n	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );\n	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );\n	return tmp;\n}\nbool isPerspectiveMatrix( mat4 m ) {\n	return m[ 2 ][ 3 ] == - 1.0;\n}\nvec2 equirectUv( in vec3 dir ) {\n	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;\n	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;\n	return vec2( u, v );\n}\nvec3 BRDF_Lambert( const in vec3 diffuseColor ) {\n	return RECIPROCAL_PI * diffuseColor;\n}\nvec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {\n	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );\n	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );\n}\nfloat F_Schlick( const in float f0, const in float f90, const in float dotVH ) {\n	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );\n	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );\n} // validated", cube_uv_reflection_fragment: "#ifdef ENVMAP_TYPE_CUBE_UV\n	#define cubeUV_minMipLevel 4.0\n	#define cubeUV_minTileSize 16.0\n	float getFace( vec3 direction ) {\n		vec3 absDirection = abs( direction );\n		float face = - 1.0;\n		if ( absDirection.x > absDirection.z ) {\n			if ( absDirection.x > absDirection.y )\n				face = direction.x > 0.0 ? 0.0 : 3.0;\n			else\n				face = direction.y > 0.0 ? 1.0 : 4.0;\n		} else {\n			if ( absDirection.z > absDirection.y )\n				face = direction.z > 0.0 ? 2.0 : 5.0;\n			else\n				face = direction.y > 0.0 ? 1.0 : 4.0;\n		}\n		return face;\n	}\n	vec2 getUV( vec3 direction, float face ) {\n		vec2 uv;\n		if ( face == 0.0 ) {\n			uv = vec2( direction.z, direction.y ) / abs( direction.x );\n		} else if ( face == 1.0 ) {\n			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );\n		} else if ( face == 2.0 ) {\n			uv = vec2( - direction.x, direction.y ) / abs( direction.z );\n		} else if ( face == 3.0 ) {\n			uv = vec2( - direction.z, direction.y ) / abs( direction.x );\n		} else if ( face == 4.0 ) {\n			uv = vec2( - direction.x, direction.z ) / abs( direction.y );\n		} else {\n			uv = vec2( direction.x, direction.y ) / abs( direction.z );\n		}\n		return 0.5 * ( uv + 1.0 );\n	}\n	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {\n		float face = getFace( direction );\n		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );\n		mipInt = max( mipInt, cubeUV_minMipLevel );\n		float faceSize = exp2( mipInt );\n		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;\n		if ( face > 2.0 ) {\n			uv.y += faceSize;\n			face -= 3.0;\n		}\n		uv.x += face * faceSize;\n		uv.x += filterInt * 3.0 * cubeUV_minTileSize;\n		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );\n		uv.x *= CUBEUV_TEXEL_WIDTH;\n		uv.y *= CUBEUV_TEXEL_HEIGHT;\n		#ifdef texture2DGradEXT\n			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;\n		#else\n			return texture2D( envMap, uv ).rgb;\n		#endif\n	}\n	#define cubeUV_r0 1.0\n	#define cubeUV_m0 - 2.0\n	#define cubeUV_r1 0.8\n	#define cubeUV_m1 - 1.0\n	#define cubeUV_r4 0.4\n	#define cubeUV_m4 2.0\n	#define cubeUV_r5 0.305\n	#define cubeUV_m5 3.0\n	#define cubeUV_r6 0.21\n	#define cubeUV_m6 4.0\n	float roughnessToMip( float roughness ) {\n		float mip = 0.0;\n		if ( roughness >= cubeUV_r1 ) {\n			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;\n		} else if ( roughness >= cubeUV_r4 ) {\n			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;\n		} else if ( roughness >= cubeUV_r5 ) {\n			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;\n		} else if ( roughness >= cubeUV_r6 ) {\n			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;\n		} else {\n			mip = - 2.0 * log2( 1.16 * roughness );		}\n		return mip;\n	}\n	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {\n		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );\n		float mipF = fract( mip );\n		float mipInt = floor( mip );\n		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );\n		if ( mipF == 0.0 ) {\n			return vec4( color0, 1.0 );\n		} else {\n			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );\n			return vec4( mix( color0, color1, mipF ), 1.0 );\n		}\n	}\n#endif", defaultnormal_vertex: "vec3 transformedNormal = objectNormal;\n#ifdef USE_TANGENT\n	vec3 transformedTangent = objectTangent;\n#endif\n#ifdef USE_BATCHING\n	mat3 bm = mat3( batchingMatrix );\n	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );\n	transformedNormal = bm * transformedNormal;\n	#ifdef USE_TANGENT\n		transformedTangent = bm * transformedTangent;\n	#endif\n#endif\n#ifdef USE_INSTANCING\n	mat3 im = mat3( instanceMatrix );\n	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );\n	transformedNormal = im * transformedNormal;\n	#ifdef USE_TANGENT\n		transformedTangent = im * transformedTangent;\n	#endif\n#endif\ntransformedNormal = normalMatrix * transformedNormal;\n#ifdef FLIP_SIDED\n	transformedNormal = - transformedNormal;\n#endif\n#ifdef USE_TANGENT\n	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;\n	#ifdef FLIP_SIDED\n		transformedTangent = - transformedTangent;\n	#endif\n#endif", displacementmap_pars_vertex: "#ifdef USE_DISPLACEMENTMAP\n	uniform sampler2D displacementMap;\n	uniform float displacementScale;\n	uniform float displacementBias;\n#endif", displacementmap_vertex: "#ifdef USE_DISPLACEMENTMAP\n	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );\n#endif", emissivemap_fragment: "#ifdef USE_EMISSIVEMAP\n	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );\n	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE\n		emissiveColor = sRGBTransferEOTF( emissiveColor );\n	#endif\n	totalEmissiveRadiance *= emissiveColor.rgb;\n#endif", emissivemap_pars_fragment: "#ifdef USE_EMISSIVEMAP\n	uniform sampler2D emissiveMap;\n#endif", colorspace_fragment: "gl_FragColor = linearToOutputTexel( gl_FragColor );", colorspace_pars_fragment: "vec4 LinearTransferOETF( in vec4 value ) {\n	return value;\n}\nvec4 sRGBTransferEOTF( in vec4 value ) {\n	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );\n}\nvec4 sRGBTransferOETF( in vec4 value ) {\n	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );\n}", envmap_fragment: "#ifdef USE_ENVMAP\n	#ifdef ENV_WORLDPOS\n		vec3 cameraToFrag;\n		if ( isOrthographic ) {\n			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );\n		} else {\n			cameraToFrag = normalize( vWorldPosition - cameraPosition );\n		}\n		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );\n		#ifdef ENVMAP_MODE_REFLECTION\n			vec3 reflectVec = reflect( cameraToFrag, worldNormal );\n		#else\n			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );\n		#endif\n	#else\n		vec3 reflectVec = vReflect;\n	#endif\n	#ifdef ENVMAP_TYPE_CUBE\n		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );\n	#else\n		vec4 envColor = vec4( 0.0 );\n	#endif\n	#ifdef ENVMAP_BLENDING_MULTIPLY\n		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );\n	#elif defined( ENVMAP_BLENDING_MIX )\n		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );\n	#elif defined( ENVMAP_BLENDING_ADD )\n		outgoingLight += envColor.xyz * specularStrength * reflectivity;\n	#endif\n#endif", envmap_common_pars_fragment: "#ifdef USE_ENVMAP\n	uniform float envMapIntensity;\n	uniform float flipEnvMap;\n	uniform mat3 envMapRotation;\n	#ifdef ENVMAP_TYPE_CUBE\n		uniform samplerCube envMap;\n	#else\n		uniform sampler2D envMap;\n	#endif\n	\n#endif", envmap_pars_fragment: "#ifdef USE_ENVMAP\n	uniform float reflectivity;\n	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )\n		#define ENV_WORLDPOS\n	#endif\n	#ifdef ENV_WORLDPOS\n		varying vec3 vWorldPosition;\n		uniform float refractionRatio;\n	#else\n		varying vec3 vReflect;\n	#endif\n#endif", envmap_pars_vertex: "#ifdef USE_ENVMAP\n	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )\n		#define ENV_WORLDPOS\n	#endif\n	#ifdef ENV_WORLDPOS\n		\n		varying vec3 vWorldPosition;\n	#else\n		varying vec3 vReflect;\n		uniform float refractionRatio;\n	#endif\n#endif", envmap_physical_pars_fragment: "#ifdef USE_ENVMAP\n	vec3 getIBLIrradiance( const in vec3 normal ) {\n		#ifdef ENVMAP_TYPE_CUBE_UV\n			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );\n			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );\n			return PI * envMapColor.rgb * envMapIntensity;\n		#else\n			return vec3( 0.0 );\n		#endif\n	}\n	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {\n		#ifdef ENVMAP_TYPE_CUBE_UV\n			vec3 reflectVec = reflect( - viewDir, normal );\n			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );\n			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );\n			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );\n			return envMapColor.rgb * envMapIntensity;\n		#else\n			return vec3( 0.0 );\n		#endif\n	}\n	#ifdef USE_ANISOTROPY\n		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {\n			#ifdef ENVMAP_TYPE_CUBE_UV\n				vec3 bentNormal = cross( bitangent, viewDir );\n				bentNormal = normalize( cross( bentNormal, bitangent ) );\n				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );\n				return getIBLRadiance( viewDir, bentNormal, roughness );\n			#else\n				return vec3( 0.0 );\n			#endif\n		}\n	#endif\n#endif", envmap_vertex: "#ifdef USE_ENVMAP\n	#ifdef ENV_WORLDPOS\n		vWorldPosition = worldPosition.xyz;\n	#else\n		vec3 cameraToVertex;\n		if ( isOrthographic ) {\n			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );\n		} else {\n			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );\n		}\n		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );\n		#ifdef ENVMAP_MODE_REFLECTION\n			vReflect = reflect( cameraToVertex, worldNormal );\n		#else\n			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );\n		#endif\n	#endif\n#endif", fog_vertex: "#ifdef USE_FOG\n	vFogDepth = - mvPosition.z;\n#endif", fog_pars_vertex: "#ifdef USE_FOG\n	varying float vFogDepth;\n#endif", fog_fragment: "#ifdef USE_FOG\n	#ifdef FOG_EXP2\n		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );\n	#else\n		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );\n	#endif\n	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );\n#endif", fog_pars_fragment: "#ifdef USE_FOG\n	uniform vec3 fogColor;\n	varying float vFogDepth;\n	#ifdef FOG_EXP2\n		uniform float fogDensity;\n	#else\n		uniform float fogNear;\n		uniform float fogFar;\n	#endif\n#endif", gradientmap_pars_fragment: "#ifdef USE_GRADIENTMAP\n	uniform sampler2D gradientMap;\n#endif\nvec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {\n	float dotNL = dot( normal, lightDirection );\n	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );\n	#ifdef USE_GRADIENTMAP\n		return vec3( texture2D( gradientMap, coord ).r );\n	#else\n		vec2 fw = fwidth( coord ) * 0.5;\n		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );\n	#endif\n}", lightmap_pars_fragment: "#ifdef USE_LIGHTMAP\n	uniform sampler2D lightMap;\n	uniform float lightMapIntensity;\n#endif", lights_lambert_fragment: "LambertMaterial material;\nmaterial.diffuseColor = diffuseColor.rgb;\nmaterial.specularStrength = specularStrength;", lights_lambert_pars_fragment: "varying vec3 vViewPosition;\nstruct LambertMaterial {\n	vec3 diffuseColor;\n	float specularStrength;\n};\nvoid RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {\n	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );\n	vec3 irradiance = dotNL * directLight.color;\n	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );\n}\nvoid RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {\n	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );\n}\n#define RE_Direct				RE_Direct_Lambert\n#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert", lights_pars_begin: "uniform bool receiveShadow;\nuniform vec3 ambientLightColor;\n#if defined( USE_LIGHT_PROBES )\n	uniform vec3 lightProbe[ 9 ];\n#endif\nvec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {\n	float x = normal.x, y = normal.y, z = normal.z;\n	vec3 result = shCoefficients[ 0 ] * 0.886227;\n	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;\n	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;\n	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;\n	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;\n	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;\n	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );\n	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;\n	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );\n	return result;\n}\nvec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {\n	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );\n	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );\n	return irradiance;\n}\nvec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {\n	vec3 irradiance = ambientLightColor;\n	return irradiance;\n}\nfloat getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {\n	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );\n	if ( cutoffDistance > 0.0 ) {\n		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );\n	}\n	return distanceFalloff;\n}\nfloat getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {\n	return smoothstep( coneCosine, penumbraCosine, angleCosine );\n}\n#if NUM_DIR_LIGHTS > 0\n	struct DirectionalLight {\n		vec3 direction;\n		vec3 color;\n	};\n	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];\n	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {\n		light.color = directionalLight.color;\n		light.direction = directionalLight.direction;\n		light.visible = true;\n	}\n#endif\n#if NUM_POINT_LIGHTS > 0\n	struct PointLight {\n		vec3 position;\n		vec3 color;\n		float distance;\n		float decay;\n	};\n	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];\n	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {\n		vec3 lVector = pointLight.position - geometryPosition;\n		light.direction = normalize( lVector );\n		float lightDistance = length( lVector );\n		light.color = pointLight.color;\n		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );\n		light.visible = ( light.color != vec3( 0.0 ) );\n	}\n#endif\n#if NUM_SPOT_LIGHTS > 0\n	struct SpotLight {\n		vec3 position;\n		vec3 direction;\n		vec3 color;\n		float distance;\n		float decay;\n		float coneCos;\n		float penumbraCos;\n	};\n	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];\n	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {\n		vec3 lVector = spotLight.position - geometryPosition;\n		light.direction = normalize( lVector );\n		float angleCos = dot( light.direction, spotLight.direction );\n		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );\n		if ( spotAttenuation > 0.0 ) {\n			float lightDistance = length( lVector );\n			light.color = spotLight.color * spotAttenuation;\n			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );\n			light.visible = ( light.color != vec3( 0.0 ) );\n		} else {\n			light.color = vec3( 0.0 );\n			light.visible = false;\n		}\n	}\n#endif\n#if NUM_RECT_AREA_LIGHTS > 0\n	struct RectAreaLight {\n		vec3 color;\n		vec3 position;\n		vec3 halfWidth;\n		vec3 halfHeight;\n	};\n	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;\n	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];\n#endif\n#if NUM_HEMI_LIGHTS > 0\n	struct HemisphereLight {\n		vec3 direction;\n		vec3 skyColor;\n		vec3 groundColor;\n	};\n	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];\n	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {\n		float dotNL = dot( normal, hemiLight.direction );\n		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;\n		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );\n		return irradiance;\n	}\n#endif", lights_toon_fragment: "ToonMaterial material;\nmaterial.diffuseColor = diffuseColor.rgb;", lights_toon_pars_fragment: "varying vec3 vViewPosition;\nstruct ToonMaterial {\n	vec3 diffuseColor;\n};\nvoid RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {\n	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;\n	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );\n}\nvoid RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {\n	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );\n}\n#define RE_Direct				RE_Direct_Toon\n#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon", lights_phong_fragment: "BlinnPhongMaterial material;\nmaterial.diffuseColor = diffuseColor.rgb;\nmaterial.specularColor = specular;\nmaterial.specularShininess = shininess;\nmaterial.specularStrength = specularStrength;", lights_phong_pars_fragment: "varying vec3 vViewPosition;\nstruct BlinnPhongMaterial {\n	vec3 diffuseColor;\n	vec3 specularColor;\n	float specularShininess;\n	float specularStrength;\n};\nvoid RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {\n	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );\n	vec3 irradiance = dotNL * directLight.color;\n	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );\n	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;\n}\nvoid RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {\n	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );\n}\n#define RE_Direct				RE_Direct_BlinnPhong\n#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong", lights_physical_fragment: "PhysicalMaterial material;\nmaterial.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );\nvec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );\nfloat geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );\nmaterial.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;\nmaterial.roughness = min( material.roughness, 1.0 );\n#ifdef IOR\n	material.ior = ior;\n	#ifdef USE_SPECULAR\n		float specularIntensityFactor = specularIntensity;\n		vec3 specularColorFactor = specularColor;\n		#ifdef USE_SPECULAR_COLORMAP\n			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;\n		#endif\n		#ifdef USE_SPECULAR_INTENSITYMAP\n			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;\n		#endif\n		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );\n	#else\n		float specularIntensityFactor = 1.0;\n		vec3 specularColorFactor = vec3( 1.0 );\n		material.specularF90 = 1.0;\n	#endif\n	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );\n#else\n	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );\n	material.specularF90 = 1.0;\n#endif\n#ifdef USE_CLEARCOAT\n	material.clearcoat = clearcoat;\n	material.clearcoatRoughness = clearcoatRoughness;\n	material.clearcoatF0 = vec3( 0.04 );\n	material.clearcoatF90 = 1.0;\n	#ifdef USE_CLEARCOATMAP\n		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;\n	#endif\n	#ifdef USE_CLEARCOAT_ROUGHNESSMAP\n		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;\n	#endif\n	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );\n	material.clearcoatRoughness += geometryRoughness;\n	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );\n#endif\n#ifdef USE_DISPERSION\n	material.dispersion = dispersion;\n#endif\n#ifdef USE_IRIDESCENCE\n	material.iridescence = iridescence;\n	material.iridescenceIOR = iridescenceIOR;\n	#ifdef USE_IRIDESCENCEMAP\n		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;\n	#endif\n	#ifdef USE_IRIDESCENCE_THICKNESSMAP\n		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;\n	#else\n		material.iridescenceThickness = iridescenceThicknessMaximum;\n	#endif\n#endif\n#ifdef USE_SHEEN\n	material.sheenColor = sheenColor;\n	#ifdef USE_SHEEN_COLORMAP\n		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;\n	#endif\n	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );\n	#ifdef USE_SHEEN_ROUGHNESSMAP\n		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;\n	#endif\n#endif\n#ifdef USE_ANISOTROPY\n	#ifdef USE_ANISOTROPYMAP\n		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );\n		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;\n		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;\n	#else\n		vec2 anisotropyV = anisotropyVector;\n	#endif\n	material.anisotropy = length( anisotropyV );\n	if( material.anisotropy == 0.0 ) {\n		anisotropyV = vec2( 1.0, 0.0 );\n	} else {\n		anisotropyV /= material.anisotropy;\n		material.anisotropy = saturate( material.anisotropy );\n	}\n	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );\n	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;\n	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;\n#endif", lights_physical_pars_fragment: "struct PhysicalMaterial {\n	vec3 diffuseColor;\n	float roughness;\n	vec3 specularColor;\n	float specularF90;\n	float dispersion;\n	#ifdef USE_CLEARCOAT\n		float clearcoat;\n		float clearcoatRoughness;\n		vec3 clearcoatF0;\n		float clearcoatF90;\n	#endif\n	#ifdef USE_IRIDESCENCE\n		float iridescence;\n		float iridescenceIOR;\n		float iridescenceThickness;\n		vec3 iridescenceFresnel;\n		vec3 iridescenceF0;\n	#endif\n	#ifdef USE_SHEEN\n		vec3 sheenColor;\n		float sheenRoughness;\n	#endif\n	#ifdef IOR\n		float ior;\n	#endif\n	#ifdef USE_TRANSMISSION\n		float transmission;\n		float transmissionAlpha;\n		float thickness;\n		float attenuationDistance;\n		vec3 attenuationColor;\n	#endif\n	#ifdef USE_ANISOTROPY\n		float anisotropy;\n		float alphaT;\n		vec3 anisotropyT;\n		vec3 anisotropyB;\n	#endif\n};\nvec3 clearcoatSpecularDirect = vec3( 0.0 );\nvec3 clearcoatSpecularIndirect = vec3( 0.0 );\nvec3 sheenSpecularDirect = vec3( 0.0 );\nvec3 sheenSpecularIndirect = vec3(0.0 );\nvec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {\n    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );\n    float x2 = x * x;\n    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );\n    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );\n}\nfloat V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {\n	float a2 = pow2( alpha );\n	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );\n	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );\n	return 0.5 / max( gv + gl, EPSILON );\n}\nfloat D_GGX( const in float alpha, const in float dotNH ) {\n	float a2 = pow2( alpha );\n	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;\n	return RECIPROCAL_PI * a2 / pow2( denom );\n}\n#ifdef USE_ANISOTROPY\n	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {\n		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );\n		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );\n		float v = 0.5 / ( gv + gl );\n		return saturate(v);\n	}\n	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {\n		float a2 = alphaT * alphaB;\n		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );\n		highp float v2 = dot( v, v );\n		float w2 = a2 / v2;\n		return RECIPROCAL_PI * a2 * pow2 ( w2 );\n	}\n#endif\n#ifdef USE_CLEARCOAT\n	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {\n		vec3 f0 = material.clearcoatF0;\n		float f90 = material.clearcoatF90;\n		float roughness = material.clearcoatRoughness;\n		float alpha = pow2( roughness );\n		vec3 halfDir = normalize( lightDir + viewDir );\n		float dotNL = saturate( dot( normal, lightDir ) );\n		float dotNV = saturate( dot( normal, viewDir ) );\n		float dotNH = saturate( dot( normal, halfDir ) );\n		float dotVH = saturate( dot( viewDir, halfDir ) );\n		vec3 F = F_Schlick( f0, f90, dotVH );\n		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );\n		float D = D_GGX( alpha, dotNH );\n		return F * ( V * D );\n	}\n#endif\nvec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {\n	vec3 f0 = material.specularColor;\n	float f90 = material.specularF90;\n	float roughness = material.roughness;\n	float alpha = pow2( roughness );\n	vec3 halfDir = normalize( lightDir + viewDir );\n	float dotNL = saturate( dot( normal, lightDir ) );\n	float dotNV = saturate( dot( normal, viewDir ) );\n	float dotNH = saturate( dot( normal, halfDir ) );\n	float dotVH = saturate( dot( viewDir, halfDir ) );\n	vec3 F = F_Schlick( f0, f90, dotVH );\n	#ifdef USE_IRIDESCENCE\n		F = mix( F, material.iridescenceFresnel, material.iridescence );\n	#endif\n	#ifdef USE_ANISOTROPY\n		float dotTL = dot( material.anisotropyT, lightDir );\n		float dotTV = dot( material.anisotropyT, viewDir );\n		float dotTH = dot( material.anisotropyT, halfDir );\n		float dotBL = dot( material.anisotropyB, lightDir );\n		float dotBV = dot( material.anisotropyB, viewDir );\n		float dotBH = dot( material.anisotropyB, halfDir );\n		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );\n		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );\n	#else\n		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );\n		float D = D_GGX( alpha, dotNH );\n	#endif\n	return F * ( V * D );\n}\nvec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {\n	const float LUT_SIZE = 64.0;\n	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;\n	const float LUT_BIAS = 0.5 / LUT_SIZE;\n	float dotNV = saturate( dot( N, V ) );\n	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );\n	uv = uv * LUT_SCALE + LUT_BIAS;\n	return uv;\n}\nfloat LTC_ClippedSphereFormFactor( const in vec3 f ) {\n	float l = length( f );\n	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );\n}\nvec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {\n	float x = dot( v1, v2 );\n	float y = abs( x );\n	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;\n	float b = 3.4175940 + ( 4.1616724 + y ) * y;\n	float v = a / b;\n	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;\n	return cross( v1, v2 ) * theta_sintheta;\n}\nvec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {\n	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];\n	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];\n	vec3 lightNormal = cross( v1, v2 );\n	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );\n	vec3 T1, T2;\n	T1 = normalize( V - N * dot( V, N ) );\n	T2 = - cross( N, T1 );\n	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );\n	vec3 coords[ 4 ];\n	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );\n	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );\n	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );\n	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );\n	coords[ 0 ] = normalize( coords[ 0 ] );\n	coords[ 1 ] = normalize( coords[ 1 ] );\n	coords[ 2 ] = normalize( coords[ 2 ] );\n	coords[ 3 ] = normalize( coords[ 3 ] );\n	vec3 vectorFormFactor = vec3( 0.0 );\n	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );\n	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );\n	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );\n	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );\n	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );\n	return vec3( result );\n}\n#if defined( USE_SHEEN )\nfloat D_Charlie( float roughness, float dotNH ) {\n	float alpha = pow2( roughness );\n	float invAlpha = 1.0 / alpha;\n	float cos2h = dotNH * dotNH;\n	float sin2h = max( 1.0 - cos2h, 0.0078125 );\n	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );\n}\nfloat V_Neubelt( float dotNV, float dotNL ) {\n	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );\n}\nvec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {\n	vec3 halfDir = normalize( lightDir + viewDir );\n	float dotNL = saturate( dot( normal, lightDir ) );\n	float dotNV = saturate( dot( normal, viewDir ) );\n	float dotNH = saturate( dot( normal, halfDir ) );\n	float D = D_Charlie( sheenRoughness, dotNH );\n	float V = V_Neubelt( dotNV, dotNL );\n	return sheenColor * ( D * V );\n}\n#endif\nfloat IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {\n	float dotNV = saturate( dot( normal, viewDir ) );\n	float r2 = roughness * roughness;\n	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;\n	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;\n	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );\n	return saturate( DG * RECIPROCAL_PI );\n}\nvec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {\n	float dotNV = saturate( dot( normal, viewDir ) );\n	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );\n	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );\n	vec4 r = roughness * c0 + c1;\n	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;\n	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;\n	return fab;\n}\nvec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {\n	vec2 fab = DFGApprox( normal, viewDir, roughness );\n	return specularColor * fab.x + specularF90 * fab.y;\n}\n#ifdef USE_IRIDESCENCE\nvoid computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {\n#else\nvoid computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {\n#endif\n	vec2 fab = DFGApprox( normal, viewDir, roughness );\n	#ifdef USE_IRIDESCENCE\n		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );\n	#else\n		vec3 Fr = specularColor;\n	#endif\n	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;\n	float Ess = fab.x + fab.y;\n	float Ems = 1.0 - Ess;\n	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );\n	singleScatter += FssEss;\n	multiScatter += Fms * Ems;\n}\n#if NUM_RECT_AREA_LIGHTS > 0\n	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {\n		vec3 normal = geometryNormal;\n		vec3 viewDir = geometryViewDir;\n		vec3 position = geometryPosition;\n		vec3 lightPos = rectAreaLight.position;\n		vec3 halfWidth = rectAreaLight.halfWidth;\n		vec3 halfHeight = rectAreaLight.halfHeight;\n		vec3 lightColor = rectAreaLight.color;\n		float roughness = material.roughness;\n		vec3 rectCoords[ 4 ];\n		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;\n		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;\n		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;\n		vec2 uv = LTC_Uv( normal, viewDir, roughness );\n		vec4 t1 = texture2D( ltc_1, uv );\n		vec4 t2 = texture2D( ltc_2, uv );\n		mat3 mInv = mat3(\n			vec3( t1.x, 0, t1.y ),\n			vec3(    0, 1,    0 ),\n			vec3( t1.z, 0, t1.w )\n		);\n		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );\n		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );\n		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );\n	}\n#endif\nvoid RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {\n	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );\n	vec3 irradiance = dotNL * directLight.color;\n	#ifdef USE_CLEARCOAT\n		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );\n		vec3 ccIrradiance = dotNLcc * directLight.color;\n		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );\n	#endif\n	#ifdef USE_SHEEN\n		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );\n	#endif\n	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );\n	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );\n}\nvoid RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {\n	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );\n}\nvoid RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {\n	#ifdef USE_CLEARCOAT\n		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );\n	#endif\n	#ifdef USE_SHEEN\n		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );\n	#endif\n	vec3 singleScattering = vec3( 0.0 );\n	vec3 multiScattering = vec3( 0.0 );\n	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;\n	#ifdef USE_IRIDESCENCE\n		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );\n	#else\n		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );\n	#endif\n	vec3 totalScattering = singleScattering + multiScattering;\n	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );\n	reflectedLight.indirectSpecular += radiance * singleScattering;\n	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;\n	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;\n}\n#define RE_Direct				RE_Direct_Physical\n#define RE_Direct_RectArea		RE_Direct_RectArea_Physical\n#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical\n#define RE_IndirectSpecular		RE_IndirectSpecular_Physical\nfloat computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {\n	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );\n}", lights_fragment_begin: "\nvec3 geometryPosition = - vViewPosition;\nvec3 geometryNormal = normal;\nvec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );\nvec3 geometryClearcoatNormal = vec3( 0.0 );\n#ifdef USE_CLEARCOAT\n	geometryClearcoatNormal = clearcoatNormal;\n#endif\n#ifdef USE_IRIDESCENCE\n	float dotNVi = saturate( dot( normal, geometryViewDir ) );\n	if ( material.iridescenceThickness == 0.0 ) {\n		material.iridescence = 0.0;\n	} else {\n		material.iridescence = saturate( material.iridescence );\n	}\n	if ( material.iridescence > 0.0 ) {\n		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );\n		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );\n	}\n#endif\nIncidentLight directLight;\n#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )\n	PointLight pointLight;\n	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0\n	PointLightShadow pointLightShadow;\n	#endif\n	#pragma unroll_loop_start\n	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {\n		pointLight = pointLights[ i ];\n		getPointLightInfo( pointLight, geometryPosition, directLight );\n		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )\n		pointLightShadow = pointLightShadows[ i ];\n		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;\n		#endif\n		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );\n	}\n	#pragma unroll_loop_end\n#endif\n#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )\n	SpotLight spotLight;\n	vec4 spotColor;\n	vec3 spotLightCoord;\n	bool inSpotLightMap;\n	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0\n	SpotLightShadow spotLightShadow;\n	#endif\n	#pragma unroll_loop_start\n	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {\n		spotLight = spotLights[ i ];\n		getSpotLightInfo( spotLight, geometryPosition, directLight );\n		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )\n		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX\n		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )\n		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS\n		#else\n		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )\n		#endif\n		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )\n			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;\n			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );\n			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );\n			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;\n		#endif\n		#undef SPOT_LIGHT_MAP_INDEX\n		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )\n		spotLightShadow = spotLightShadows[ i ];\n		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;\n		#endif\n		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );\n	}\n	#pragma unroll_loop_end\n#endif\n#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )\n	DirectionalLight directionalLight;\n	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0\n	DirectionalLightShadow directionalLightShadow;\n	#endif\n	#pragma unroll_loop_start\n	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {\n		directionalLight = directionalLights[ i ];\n		getDirectionalLightInfo( directionalLight, directLight );\n		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )\n		directionalLightShadow = directionalLightShadows[ i ];\n		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;\n		#endif\n		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );\n	}\n	#pragma unroll_loop_end\n#endif\n#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )\n	RectAreaLight rectAreaLight;\n	#pragma unroll_loop_start\n	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {\n		rectAreaLight = rectAreaLights[ i ];\n		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );\n	}\n	#pragma unroll_loop_end\n#endif\n#if defined( RE_IndirectDiffuse )\n	vec3 iblIrradiance = vec3( 0.0 );\n	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );\n	#if defined( USE_LIGHT_PROBES )\n		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );\n	#endif\n	#if ( NUM_HEMI_LIGHTS > 0 )\n		#pragma unroll_loop_start\n		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {\n			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );\n		}\n		#pragma unroll_loop_end\n	#endif\n#endif\n#if defined( RE_IndirectSpecular )\n	vec3 radiance = vec3( 0.0 );\n	vec3 clearcoatRadiance = vec3( 0.0 );\n#endif", lights_fragment_maps: "#if defined( RE_IndirectDiffuse )\n	#ifdef USE_LIGHTMAP\n		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );\n		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;\n		irradiance += lightMapIrradiance;\n	#endif\n	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )\n		iblIrradiance += getIBLIrradiance( geometryNormal );\n	#endif\n#endif\n#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )\n	#ifdef USE_ANISOTROPY\n		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );\n	#else\n		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );\n	#endif\n	#ifdef USE_CLEARCOAT\n		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );\n	#endif\n#endif", lights_fragment_end: "#if defined( RE_IndirectDiffuse )\n	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );\n#endif\n#if defined( RE_IndirectSpecular )\n	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );\n#endif", logdepthbuf_fragment: "#if defined( USE_LOGDEPTHBUF )\n	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;\n#endif", logdepthbuf_pars_fragment: "#if defined( USE_LOGDEPTHBUF )\n	uniform float logDepthBufFC;\n	varying float vFragDepth;\n	varying float vIsPerspective;\n#endif", logdepthbuf_pars_vertex: "#ifdef USE_LOGDEPTHBUF\n	varying float vFragDepth;\n	varying float vIsPerspective;\n#endif", logdepthbuf_vertex: "#ifdef USE_LOGDEPTHBUF\n	vFragDepth = 1.0 + gl_Position.w;\n	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );\n#endif", map_fragment: "#ifdef USE_MAP\n	vec4 sampledDiffuseColor = texture2D( map, vMapUv );\n	#ifdef DECODE_VIDEO_TEXTURE\n		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );\n	#endif\n	diffuseColor *= sampledDiffuseColor;\n#endif", map_pars_fragment: "#ifdef USE_MAP\n	uniform sampler2D map;\n#endif", map_particle_fragment: "#if defined( USE_MAP ) || defined( USE_ALPHAMAP )\n	#if defined( USE_POINTS_UV )\n		vec2 uv = vUv;\n	#else\n		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;\n	#endif\n#endif\n#ifdef USE_MAP\n	diffuseColor *= texture2D( map, uv );\n#endif\n#ifdef USE_ALPHAMAP\n	diffuseColor.a *= texture2D( alphaMap, uv ).g;\n#endif", map_particle_pars_fragment: "#if defined( USE_POINTS_UV )\n	varying vec2 vUv;\n#else\n	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )\n		uniform mat3 uvTransform;\n	#endif\n#endif\n#ifdef USE_MAP\n	uniform sampler2D map;\n#endif\n#ifdef USE_ALPHAMAP\n	uniform sampler2D alphaMap;\n#endif", metalnessmap_fragment: "float metalnessFactor = metalness;\n#ifdef USE_METALNESSMAP\n	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );\n	metalnessFactor *= texelMetalness.b;\n#endif", metalnessmap_pars_fragment: "#ifdef USE_METALNESSMAP\n	uniform sampler2D metalnessMap;\n#endif", morphinstance_vertex: "#ifdef USE_INSTANCING_MORPH\n	float morphTargetInfluences[ MORPHTARGETS_COUNT ];\n	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;\n	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {\n		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;\n	}\n#endif", morphcolor_vertex: "#if defined( USE_MORPHCOLORS )\n	vColor *= morphTargetBaseInfluence;\n	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {\n		#if defined( USE_COLOR_ALPHA )\n			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];\n		#elif defined( USE_COLOR )\n			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];\n		#endif\n	}\n#endif", morphnormal_vertex: "#ifdef USE_MORPHNORMALS\n	objectNormal *= morphTargetBaseInfluence;\n	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {\n		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];\n	}\n#endif", morphtarget_pars_vertex: "#ifdef USE_MORPHTARGETS\n	#ifndef USE_INSTANCING_MORPH\n		uniform float morphTargetBaseInfluence;\n		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];\n	#endif\n	uniform sampler2DArray morphTargetsTexture;\n	uniform ivec2 morphTargetsTextureSize;\n	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {\n		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;\n		int y = texelIndex / morphTargetsTextureSize.x;\n		int x = texelIndex - y * morphTargetsTextureSize.x;\n		ivec3 morphUV = ivec3( x, y, morphTargetIndex );\n		return texelFetch( morphTargetsTexture, morphUV, 0 );\n	}\n#endif", morphtarget_vertex: "#ifdef USE_MORPHTARGETS\n	transformed *= morphTargetBaseInfluence;\n	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {\n		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];\n	}\n#endif", normal_fragment_begin: "float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;\n#ifdef FLAT_SHADED\n	vec3 fdx = dFdx( vViewPosition );\n	vec3 fdy = dFdy( vViewPosition );\n	vec3 normal = normalize( cross( fdx, fdy ) );\n#else\n	vec3 normal = normalize( vNormal );\n	#ifdef DOUBLE_SIDED\n		normal *= faceDirection;\n	#endif\n#endif\n#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )\n	#ifdef USE_TANGENT\n		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );\n	#else\n		mat3 tbn = getTangentFrame( - vViewPosition, normal,\n		#if defined( USE_NORMALMAP )\n			vNormalMapUv\n		#elif defined( USE_CLEARCOAT_NORMALMAP )\n			vClearcoatNormalMapUv\n		#else\n			vUv\n		#endif\n		);\n	#endif\n	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )\n		tbn[0] *= faceDirection;\n		tbn[1] *= faceDirection;\n	#endif\n#endif\n#ifdef USE_CLEARCOAT_NORMALMAP\n	#ifdef USE_TANGENT\n		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );\n	#else\n		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );\n	#endif\n	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )\n		tbn2[0] *= faceDirection;\n		tbn2[1] *= faceDirection;\n	#endif\n#endif\nvec3 nonPerturbedNormal = normal;", normal_fragment_maps: "#ifdef USE_NORMALMAP_OBJECTSPACE\n	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;\n	#ifdef FLIP_SIDED\n		normal = - normal;\n	#endif\n	#ifdef DOUBLE_SIDED\n		normal = normal * faceDirection;\n	#endif\n	normal = normalize( normalMatrix * normal );\n#elif defined( USE_NORMALMAP_TANGENTSPACE )\n	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;\n	mapN.xy *= normalScale;\n	normal = normalize( tbn * mapN );\n#elif defined( USE_BUMPMAP )\n	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );\n#endif", normal_pars_fragment: "#ifndef FLAT_SHADED\n	varying vec3 vNormal;\n	#ifdef USE_TANGENT\n		varying vec3 vTangent;\n		varying vec3 vBitangent;\n	#endif\n#endif", normal_pars_vertex: "#ifndef FLAT_SHADED\n	varying vec3 vNormal;\n	#ifdef USE_TANGENT\n		varying vec3 vTangent;\n		varying vec3 vBitangent;\n	#endif\n#endif", normal_vertex: "#ifndef FLAT_SHADED\n	vNormal = normalize( transformedNormal );\n	#ifdef USE_TANGENT\n		vTangent = normalize( transformedTangent );\n		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );\n	#endif\n#endif", normalmap_pars_fragment: "#ifdef USE_NORMALMAP\n	uniform sampler2D normalMap;\n	uniform vec2 normalScale;\n#endif\n#ifdef USE_NORMALMAP_OBJECTSPACE\n	uniform mat3 normalMatrix;\n#endif\n#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )\n	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {\n		vec3 q0 = dFdx( eye_pos.xyz );\n		vec3 q1 = dFdy( eye_pos.xyz );\n		vec2 st0 = dFdx( uv.st );\n		vec2 st1 = dFdy( uv.st );\n		vec3 N = surf_norm;\n		vec3 q1perp = cross( q1, N );\n		vec3 q0perp = cross( N, q0 );\n		vec3 T = q1perp * st0.x + q0perp * st1.x;\n		vec3 B = q1perp * st0.y + q0perp * st1.y;\n		float det = max( dot( T, T ), dot( B, B ) );\n		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );\n		return mat3( T * scale, B * scale, N );\n	}\n#endif", clearcoat_normal_fragment_begin: "#ifdef USE_CLEARCOAT\n	vec3 clearcoatNormal = nonPerturbedNormal;\n#endif", clearcoat_normal_fragment_maps: "#ifdef USE_CLEARCOAT_NORMALMAP\n	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;\n	clearcoatMapN.xy *= clearcoatNormalScale;\n	clearcoatNormal = normalize( tbn2 * clearcoatMapN );\n#endif", clearcoat_pars_fragment: "#ifdef USE_CLEARCOATMAP\n	uniform sampler2D clearcoatMap;\n#endif\n#ifdef USE_CLEARCOAT_NORMALMAP\n	uniform sampler2D clearcoatNormalMap;\n	uniform vec2 clearcoatNormalScale;\n#endif\n#ifdef USE_CLEARCOAT_ROUGHNESSMAP\n	uniform sampler2D clearcoatRoughnessMap;\n#endif", iridescence_pars_fragment: "#ifdef USE_IRIDESCENCEMAP\n	uniform sampler2D iridescenceMap;\n#endif\n#ifdef USE_IRIDESCENCE_THICKNESSMAP\n	uniform sampler2D iridescenceThicknessMap;\n#endif", opaque_fragment: "#ifdef OPAQUE\ndiffuseColor.a = 1.0;\n#endif\n#ifdef USE_TRANSMISSION\ndiffuseColor.a *= material.transmissionAlpha;\n#endif\ngl_FragColor = vec4( outgoingLight, diffuseColor.a );", packing: "vec3 packNormalToRGB( const in vec3 normal ) {\n	return normalize( normal ) * 0.5 + 0.5;\n}\nvec3 unpackRGBToNormal( const in vec3 rgb ) {\n	return 2.0 * rgb.xyz - 1.0;\n}\nconst float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;\nconst float Inv255 = 1. / 255.;\nconst vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );\nconst vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );\nconst vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );\nconst vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );\nvec4 packDepthToRGBA( const in float v ) {\n	if( v <= 0.0 )\n		return vec4( 0., 0., 0., 0. );\n	if( v >= 1.0 )\n		return vec4( 1., 1., 1., 1. );\n	float vuf;\n	float af = modf( v * PackFactors.a, vuf );\n	float bf = modf( vuf * ShiftRight8, vuf );\n	float gf = modf( vuf * ShiftRight8, vuf );\n	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );\n}\nvec3 packDepthToRGB( const in float v ) {\n	if( v <= 0.0 )\n		return vec3( 0., 0., 0. );\n	if( v >= 1.0 )\n		return vec3( 1., 1., 1. );\n	float vuf;\n	float bf = modf( v * PackFactors.b, vuf );\n	float gf = modf( vuf * ShiftRight8, vuf );\n	return vec3( vuf * Inv255, gf * PackUpscale, bf );\n}\nvec2 packDepthToRG( const in float v ) {\n	if( v <= 0.0 )\n		return vec2( 0., 0. );\n	if( v >= 1.0 )\n		return vec2( 1., 1. );\n	float vuf;\n	float gf = modf( v * 256., vuf );\n	return vec2( vuf * Inv255, gf );\n}\nfloat unpackRGBAToDepth( const in vec4 v ) {\n	return dot( v, UnpackFactors4 );\n}\nfloat unpackRGBToDepth( const in vec3 v ) {\n	return dot( v, UnpackFactors3 );\n}\nfloat unpackRGToDepth( const in vec2 v ) {\n	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;\n}\nvec4 pack2HalfToRGBA( const in vec2 v ) {\n	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );\n	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );\n}\nvec2 unpackRGBATo2Half( const in vec4 v ) {\n	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );\n}\nfloat viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {\n	return ( viewZ + near ) / ( near - far );\n}\nfloat orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {\n	return depth * ( near - far ) - near;\n}\nfloat viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {\n	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );\n}\nfloat perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {\n	return ( near * far ) / ( ( far - near ) * depth - far );\n}", premultiplied_alpha_fragment: "#ifdef PREMULTIPLIED_ALPHA\n	gl_FragColor.rgb *= gl_FragColor.a;\n#endif", project_vertex: "vec4 mvPosition = vec4( transformed, 1.0 );\n#ifdef USE_BATCHING\n	mvPosition = batchingMatrix * mvPosition;\n#endif\n#ifdef USE_INSTANCING\n	mvPosition = instanceMatrix * mvPosition;\n#endif\nmvPosition = modelViewMatrix * mvPosition;\ngl_Position = projectionMatrix * mvPosition;", dithering_fragment: "#ifdef DITHERING\n	gl_FragColor.rgb = dithering( gl_FragColor.rgb );\n#endif", dithering_pars_fragment: "#ifdef DITHERING\n	vec3 dithering( vec3 color ) {\n		float grid_position = rand( gl_FragCoord.xy );\n		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );\n		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );\n		return color + dither_shift_RGB;\n	}\n#endif", roughnessmap_fragment: "float roughnessFactor = roughness;\n#ifdef USE_ROUGHNESSMAP\n	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );\n	roughnessFactor *= texelRoughness.g;\n#endif", roughnessmap_pars_fragment: "#ifdef USE_ROUGHNESSMAP\n	uniform sampler2D roughnessMap;\n#endif", shadowmap_pars_fragment: "#if NUM_SPOT_LIGHT_COORDS > 0\n	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];\n#endif\n#if NUM_SPOT_LIGHT_MAPS > 0\n	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];\n#endif\n#ifdef USE_SHADOWMAP\n	#if NUM_DIR_LIGHT_SHADOWS > 0\n		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];\n		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];\n		struct DirectionalLightShadow {\n			float shadowIntensity;\n			float shadowBias;\n			float shadowNormalBias;\n			float shadowRadius;\n			vec2 shadowMapSize;\n		};\n		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];\n	#endif\n	#if NUM_SPOT_LIGHT_SHADOWS > 0\n		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];\n		struct SpotLightShadow {\n			float shadowIntensity;\n			float shadowBias;\n			float shadowNormalBias;\n			float shadowRadius;\n			vec2 shadowMapSize;\n		};\n		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];\n	#endif\n	#if NUM_POINT_LIGHT_SHADOWS > 0\n		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];\n		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];\n		struct PointLightShadow {\n			float shadowIntensity;\n			float shadowBias;\n			float shadowNormalBias;\n			float shadowRadius;\n			vec2 shadowMapSize;\n			float shadowCameraNear;\n			float shadowCameraFar;\n		};\n		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];\n	#endif\n	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {\n		float depth = unpackRGBAToDepth( texture2D( depths, uv ) );\n		#ifdef USE_REVERSEDEPTHBUF\n			return step( depth, compare );\n		#else\n			return step( compare, depth );\n		#endif\n	}\n	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {\n		return unpackRGBATo2Half( texture2D( shadow, uv ) );\n	}\n	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){\n		float occlusion = 1.0;\n		vec2 distribution = texture2DDistribution( shadow, uv );\n		#ifdef USE_REVERSEDEPTHBUF\n			float hard_shadow = step( distribution.x, compare );\n		#else\n			float hard_shadow = step( compare , distribution.x );\n		#endif\n		if (hard_shadow != 1.0 ) {\n			float distance = compare - distribution.x ;\n			float variance = max( 0.00000, distribution.y * distribution.y );\n			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );\n		}\n		return occlusion;\n	}\n	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {\n		float shadow = 1.0;\n		shadowCoord.xyz /= shadowCoord.w;\n		shadowCoord.z += shadowBias;\n		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;\n		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;\n		if ( frustumTest ) {\n		#if defined( SHADOWMAP_TYPE_PCF )\n			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;\n			float dx0 = - texelSize.x * shadowRadius;\n			float dy0 = - texelSize.y * shadowRadius;\n			float dx1 = + texelSize.x * shadowRadius;\n			float dy1 = + texelSize.y * shadowRadius;\n			float dx2 = dx0 / 2.0;\n			float dy2 = dy0 / 2.0;\n			float dx3 = dx1 / 2.0;\n			float dy3 = dy1 / 2.0;\n			shadow = (\n				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +\n				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +\n				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +\n				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +\n				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +\n				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +\n				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +\n				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +\n				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +\n				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +\n				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +\n				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +\n				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +\n				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +\n				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +\n				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +\n				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )\n			) * ( 1.0 / 17.0 );\n		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )\n			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;\n			float dx = texelSize.x;\n			float dy = texelSize.y;\n			vec2 uv = shadowCoord.xy;\n			vec2 f = fract( uv * shadowMapSize + 0.5 );\n			uv -= f * texelSize;\n			shadow = (\n				texture2DCompare( shadowMap, uv, shadowCoord.z ) +\n				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +\n				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +\n				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +\n				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),\n					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),\n					 f.x ) +\n				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),\n					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),\n					 f.x ) +\n				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),\n					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),\n					 f.y ) +\n				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),\n					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),\n					 f.y ) +\n				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),\n						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),\n						  f.x ),\n					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),\n						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),\n						  f.x ),\n					 f.y )\n			) * ( 1.0 / 9.0 );\n		#elif defined( SHADOWMAP_TYPE_VSM )\n			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );\n		#else\n			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );\n		#endif\n		}\n		return mix( 1.0, shadow, shadowIntensity );\n	}\n	vec2 cubeToUV( vec3 v, float texelSizeY ) {\n		vec3 absV = abs( v );\n		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );\n		absV *= scaleToCube;\n		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );\n		vec2 planar = v.xy;\n		float almostATexel = 1.5 * texelSizeY;\n		float almostOne = 1.0 - almostATexel;\n		if ( absV.z >= almostOne ) {\n			if ( v.z > 0.0 )\n				planar.x = 4.0 - v.x;\n		} else if ( absV.x >= almostOne ) {\n			float signX = sign( v.x );\n			planar.x = v.z * signX + 2.0 * signX;\n		} else if ( absV.y >= almostOne ) {\n			float signY = sign( v.y );\n			planar.x = v.x + 2.0 * signY + 2.0;\n			planar.y = v.z * signY - 2.0;\n		}\n		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );\n	}\n	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {\n		float shadow = 1.0;\n		vec3 lightToPosition = shadowCoord.xyz;\n		\n		float lightToPositionLength = length( lightToPosition );\n		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {\n			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;\n			vec3 bd3D = normalize( lightToPosition );\n			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );\n			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )\n				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;\n				shadow = (\n					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +\n					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +\n					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +\n					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +\n					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +\n					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +\n					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +\n					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +\n					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )\n				) * ( 1.0 / 9.0 );\n			#else\n				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );\n			#endif\n		}\n		return mix( 1.0, shadow, shadowIntensity );\n	}\n#endif", shadowmap_pars_vertex: "#if NUM_SPOT_LIGHT_COORDS > 0\n	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];\n	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];\n#endif\n#ifdef USE_SHADOWMAP\n	#if NUM_DIR_LIGHT_SHADOWS > 0\n		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];\n		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];\n		struct DirectionalLightShadow {\n			float shadowIntensity;\n			float shadowBias;\n			float shadowNormalBias;\n			float shadowRadius;\n			vec2 shadowMapSize;\n		};\n		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];\n	#endif\n	#if NUM_SPOT_LIGHT_SHADOWS > 0\n		struct SpotLightShadow {\n			float shadowIntensity;\n			float shadowBias;\n			float shadowNormalBias;\n			float shadowRadius;\n			vec2 shadowMapSize;\n		};\n		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];\n	#endif\n	#if NUM_POINT_LIGHT_SHADOWS > 0\n		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];\n		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];\n		struct PointLightShadow {\n			float shadowIntensity;\n			float shadowBias;\n			float shadowNormalBias;\n			float shadowRadius;\n			vec2 shadowMapSize;\n			float shadowCameraNear;\n			float shadowCameraFar;\n		};\n		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];\n	#endif\n#endif", shadowmap_vertex: "#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )\n	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );\n	vec4 shadowWorldPosition;\n#endif\n#if defined( USE_SHADOWMAP )\n	#if NUM_DIR_LIGHT_SHADOWS > 0\n		#pragma unroll_loop_start\n		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {\n			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );\n			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;\n		}\n		#pragma unroll_loop_end\n	#endif\n	#if NUM_POINT_LIGHT_SHADOWS > 0\n		#pragma unroll_loop_start\n		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {\n			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );\n			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;\n		}\n		#pragma unroll_loop_end\n	#endif\n#endif\n#if NUM_SPOT_LIGHT_COORDS > 0\n	#pragma unroll_loop_start\n	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {\n		shadowWorldPosition = worldPosition;\n		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )\n			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;\n		#endif\n		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;\n	}\n	#pragma unroll_loop_end\n#endif", shadowmask_pars_fragment: "float getShadowMask() {\n	float shadow = 1.0;\n	#ifdef USE_SHADOWMAP\n	#if NUM_DIR_LIGHT_SHADOWS > 0\n	DirectionalLightShadow directionalLight;\n	#pragma unroll_loop_start\n	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {\n		directionalLight = directionalLightShadows[ i ];\n		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;\n	}\n	#pragma unroll_loop_end\n	#endif\n	#if NUM_SPOT_LIGHT_SHADOWS > 0\n	SpotLightShadow spotLight;\n	#pragma unroll_loop_start\n	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {\n		spotLight = spotLightShadows[ i ];\n		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;\n	}\n	#pragma unroll_loop_end\n	#endif\n	#if NUM_POINT_LIGHT_SHADOWS > 0\n	PointLightShadow pointLight;\n	#pragma unroll_loop_start\n	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {\n		pointLight = pointLightShadows[ i ];\n		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;\n	}\n	#pragma unroll_loop_end\n	#endif\n	#endif\n	return shadow;\n}", skinbase_vertex: "#ifdef USE_SKINNING\n	mat4 boneMatX = getBoneMatrix( skinIndex.x );\n	mat4 boneMatY = getBoneMatrix( skinIndex.y );\n	mat4 boneMatZ = getBoneMatrix( skinIndex.z );\n	mat4 boneMatW = getBoneMatrix( skinIndex.w );\n#endif", skinning_pars_vertex: "#ifdef USE_SKINNING\n	uniform mat4 bindMatrix;\n	uniform mat4 bindMatrixInverse;\n	uniform highp sampler2D boneTexture;\n	mat4 getBoneMatrix( const in float i ) {\n		int size = textureSize( boneTexture, 0 ).x;\n		int j = int( i ) * 4;\n		int x = j % size;\n		int y = j / size;\n		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );\n		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );\n		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );\n		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );\n		return mat4( v1, v2, v3, v4 );\n	}\n#endif", skinning_vertex: "#ifdef USE_SKINNING\n	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );\n	vec4 skinned = vec4( 0.0 );\n	skinned += boneMatX * skinVertex * skinWeight.x;\n	skinned += boneMatY * skinVertex * skinWeight.y;\n	skinned += boneMatZ * skinVertex * skinWeight.z;\n	skinned += boneMatW * skinVertex * skinWeight.w;\n	transformed = ( bindMatrixInverse * skinned ).xyz;\n#endif", skinnormal_vertex: "#ifdef USE_SKINNING\n	mat4 skinMatrix = mat4( 0.0 );\n	skinMatrix += skinWeight.x * boneMatX;\n	skinMatrix += skinWeight.y * boneMatY;\n	skinMatrix += skinWeight.z * boneMatZ;\n	skinMatrix += skinWeight.w * boneMatW;\n	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;\n	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;\n	#ifdef USE_TANGENT\n		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;\n	#endif\n#endif", specularmap_fragment: "float specularStrength;\n#ifdef USE_SPECULARMAP\n	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );\n	specularStrength = texelSpecular.r;\n#else\n	specularStrength = 1.0;\n#endif", specularmap_pars_fragment: "#ifdef USE_SPECULARMAP\n	uniform sampler2D specularMap;\n#endif", tonemapping_fragment: "#if defined( TONE_MAPPING )\n	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );\n#endif", tonemapping_pars_fragment: "#ifndef saturate\n#define saturate( a ) clamp( a, 0.0, 1.0 )\n#endif\nuniform float toneMappingExposure;\nvec3 LinearToneMapping( vec3 color ) {\n	return saturate( toneMappingExposure * color );\n}\nvec3 ReinhardToneMapping( vec3 color ) {\n	color *= toneMappingExposure;\n	return saturate( color / ( vec3( 1.0 ) + color ) );\n}\nvec3 CineonToneMapping( vec3 color ) {\n	color *= toneMappingExposure;\n	color = max( vec3( 0.0 ), color - 0.004 );\n	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );\n}\nvec3 RRTAndODTFit( vec3 v ) {\n	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;\n	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;\n	return a / b;\n}\nvec3 ACESFilmicToneMapping( vec3 color ) {\n	const mat3 ACESInputMat = mat3(\n		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),\n		vec3( 0.04823, 0.01566, 0.83777 )\n	);\n	const mat3 ACESOutputMat = mat3(\n		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),\n		vec3( -0.07367, -0.00605,  1.07602 )\n	);\n	color *= toneMappingExposure / 0.6;\n	color = ACESInputMat * color;\n	color = RRTAndODTFit( color );\n	color = ACESOutputMat * color;\n	return saturate( color );\n}\nconst mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(\n	vec3( 1.6605, - 0.1246, - 0.0182 ),\n	vec3( - 0.5876, 1.1329, - 0.1006 ),\n	vec3( - 0.0728, - 0.0083, 1.1187 )\n);\nconst mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(\n	vec3( 0.6274, 0.0691, 0.0164 ),\n	vec3( 0.3293, 0.9195, 0.0880 ),\n	vec3( 0.0433, 0.0113, 0.8956 )\n);\nvec3 agxDefaultContrastApprox( vec3 x ) {\n	vec3 x2 = x * x;\n	vec3 x4 = x2 * x2;\n	return + 15.5 * x4 * x2\n		- 40.14 * x4 * x\n		+ 31.96 * x4\n		- 6.868 * x2 * x\n		+ 0.4298 * x2\n		+ 0.1191 * x\n		- 0.00232;\n}\nvec3 AgXToneMapping( vec3 color ) {\n	const mat3 AgXInsetMatrix = mat3(\n		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),\n		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),\n		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )\n	);\n	const mat3 AgXOutsetMatrix = mat3(\n		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),\n		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),\n		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )\n	);\n	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;\n	color *= toneMappingExposure;\n	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;\n	color = AgXInsetMatrix * color;\n	color = max( color, 1e-10 );	color = log2( color );\n	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );\n	color = clamp( color, 0.0, 1.0 );\n	color = agxDefaultContrastApprox( color );\n	color = AgXOutsetMatrix * color;\n	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );\n	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;\n	color = clamp( color, 0.0, 1.0 );\n	return color;\n}\nvec3 NeutralToneMapping( vec3 color ) {\n	const float StartCompression = 0.8 - 0.04;\n	const float Desaturation = 0.15;\n	color *= toneMappingExposure;\n	float x = min( color.r, min( color.g, color.b ) );\n	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;\n	color -= offset;\n	float peak = max( color.r, max( color.g, color.b ) );\n	if ( peak < StartCompression ) return color;\n	float d = 1. - StartCompression;\n	float newPeak = 1. - d * d / ( peak + d - StartCompression );\n	color *= newPeak / peak;\n	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );\n	return mix( color, vec3( newPeak ), g );\n}\nvec3 CustomToneMapping( vec3 color ) { return color; }", transmission_fragment: "#ifdef USE_TRANSMISSION\n	material.transmission = transmission;\n	material.transmissionAlpha = 1.0;\n	material.thickness = thickness;\n	material.attenuationDistance = attenuationDistance;\n	material.attenuationColor = attenuationColor;\n	#ifdef USE_TRANSMISSIONMAP\n		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;\n	#endif\n	#ifdef USE_THICKNESSMAP\n		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;\n	#endif\n	vec3 pos = vWorldPosition;\n	vec3 v = normalize( cameraPosition - pos );\n	vec3 n = inverseTransformDirection( normal, viewMatrix );\n	vec4 transmitted = getIBLVolumeRefraction(\n		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,\n		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,\n		material.attenuationColor, material.attenuationDistance );\n	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );\n	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );\n#endif", transmission_pars_fragment: "#ifdef USE_TRANSMISSION\n	uniform float transmission;\n	uniform float thickness;\n	uniform float attenuationDistance;\n	uniform vec3 attenuationColor;\n	#ifdef USE_TRANSMISSIONMAP\n		uniform sampler2D transmissionMap;\n	#endif\n	#ifdef USE_THICKNESSMAP\n		uniform sampler2D thicknessMap;\n	#endif\n	uniform vec2 transmissionSamplerSize;\n	uniform sampler2D transmissionSamplerMap;\n	uniform mat4 modelMatrix;\n	uniform mat4 projectionMatrix;\n	varying vec3 vWorldPosition;\n	float w0( float a ) {\n		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );\n	}\n	float w1( float a ) {\n		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );\n	}\n	float w2( float a ){\n		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );\n	}\n	float w3( float a ) {\n		return ( 1.0 / 6.0 ) * ( a * a * a );\n	}\n	float g0( float a ) {\n		return w0( a ) + w1( a );\n	}\n	float g1( float a ) {\n		return w2( a ) + w3( a );\n	}\n	float h0( float a ) {\n		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );\n	}\n	float h1( float a ) {\n		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );\n	}\n	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {\n		uv = uv * texelSize.zw + 0.5;\n		vec2 iuv = floor( uv );\n		vec2 fuv = fract( uv );\n		float g0x = g0( fuv.x );\n		float g1x = g1( fuv.x );\n		float h0x = h0( fuv.x );\n		float h1x = h1( fuv.x );\n		float h0y = h0( fuv.y );\n		float h1y = h1( fuv.y );\n		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;\n		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;\n		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;\n		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;\n		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +\n			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );\n	}\n	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {\n		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );\n		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );\n		vec2 fLodSizeInv = 1.0 / fLodSize;\n		vec2 cLodSizeInv = 1.0 / cLodSize;\n		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );\n		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );\n		return mix( fSample, cSample, fract( lod ) );\n	}\n	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {\n		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );\n		vec3 modelScale;\n		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );\n		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );\n		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );\n		return normalize( refractionVector ) * thickness * modelScale;\n	}\n	float applyIorToRoughness( const in float roughness, const in float ior ) {\n		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );\n	}\n	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {\n		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );\n		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );\n	}\n	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {\n		if ( isinf( attenuationDistance ) ) {\n			return vec3( 1.0 );\n		} else {\n			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;\n			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;\n		}\n	}\n	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,\n		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,\n		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,\n		const in vec3 attenuationColor, const in float attenuationDistance ) {\n		vec4 transmittedLight;\n		vec3 transmittance;\n		#ifdef USE_DISPERSION\n			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;\n			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );\n			for ( int i = 0; i < 3; i ++ ) {\n				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );\n				vec3 refractedRayExit = position + transmissionRay;\n				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );\n				vec2 refractionCoords = ndcPos.xy / ndcPos.w;\n				refractionCoords += 1.0;\n				refractionCoords /= 2.0;\n				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );\n				transmittedLight[ i ] = transmissionSample[ i ];\n				transmittedLight.a += transmissionSample.a;\n				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];\n			}\n			transmittedLight.a /= 3.0;\n		#else\n			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );\n			vec3 refractedRayExit = position + transmissionRay;\n			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );\n			vec2 refractionCoords = ndcPos.xy / ndcPos.w;\n			refractionCoords += 1.0;\n			refractionCoords /= 2.0;\n			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );\n			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );\n		#endif\n		vec3 attenuatedColor = transmittance * transmittedLight.rgb;\n		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );\n		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;\n		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );\n	}\n#endif", uv_pars_fragment: "#if defined( USE_UV ) || defined( USE_ANISOTROPY )\n	varying vec2 vUv;\n#endif\n#ifdef USE_MAP\n	varying vec2 vMapUv;\n#endif\n#ifdef USE_ALPHAMAP\n	varying vec2 vAlphaMapUv;\n#endif\n#ifdef USE_LIGHTMAP\n	varying vec2 vLightMapUv;\n#endif\n#ifdef USE_AOMAP\n	varying vec2 vAoMapUv;\n#endif\n#ifdef USE_BUMPMAP\n	varying vec2 vBumpMapUv;\n#endif\n#ifdef USE_NORMALMAP\n	varying vec2 vNormalMapUv;\n#endif\n#ifdef USE_EMISSIVEMAP\n	varying vec2 vEmissiveMapUv;\n#endif\n#ifdef USE_METALNESSMAP\n	varying vec2 vMetalnessMapUv;\n#endif\n#ifdef USE_ROUGHNESSMAP\n	varying vec2 vRoughnessMapUv;\n#endif\n#ifdef USE_ANISOTROPYMAP\n	varying vec2 vAnisotropyMapUv;\n#endif\n#ifdef USE_CLEARCOATMAP\n	varying vec2 vClearcoatMapUv;\n#endif\n#ifdef USE_CLEARCOAT_NORMALMAP\n	varying vec2 vClearcoatNormalMapUv;\n#endif\n#ifdef USE_CLEARCOAT_ROUGHNESSMAP\n	varying vec2 vClearcoatRoughnessMapUv;\n#endif\n#ifdef USE_IRIDESCENCEMAP\n	varying vec2 vIridescenceMapUv;\n#endif\n#ifdef USE_IRIDESCENCE_THICKNESSMAP\n	varying vec2 vIridescenceThicknessMapUv;\n#endif\n#ifdef USE_SHEEN_COLORMAP\n	varying vec2 vSheenColorMapUv;\n#endif\n#ifdef USE_SHEEN_ROUGHNESSMAP\n	varying vec2 vSheenRoughnessMapUv;\n#endif\n#ifdef USE_SPECULARMAP\n	varying vec2 vSpecularMapUv;\n#endif\n#ifdef USE_SPECULAR_COLORMAP\n	varying vec2 vSpecularColorMapUv;\n#endif\n#ifdef USE_SPECULAR_INTENSITYMAP\n	varying vec2 vSpecularIntensityMapUv;\n#endif\n#ifdef USE_TRANSMISSIONMAP\n	uniform mat3 transmissionMapTransform;\n	varying vec2 vTransmissionMapUv;\n#endif\n#ifdef USE_THICKNESSMAP\n	uniform mat3 thicknessMapTransform;\n	varying vec2 vThicknessMapUv;\n#endif", uv_pars_vertex: "#if defined( USE_UV ) || defined( USE_ANISOTROPY )\n	varying vec2 vUv;\n#endif\n#ifdef USE_MAP\n	uniform mat3 mapTransform;\n	varying vec2 vMapUv;\n#endif\n#ifdef USE_ALPHAMAP\n	uniform mat3 alphaMapTransform;\n	varying vec2 vAlphaMapUv;\n#endif\n#ifdef USE_LIGHTMAP\n	uniform mat3 lightMapTransform;\n	varying vec2 vLightMapUv;\n#endif\n#ifdef USE_AOMAP\n	uniform mat3 aoMapTransform;\n	varying vec2 vAoMapUv;\n#endif\n#ifdef USE_BUMPMAP\n	uniform mat3 bumpMapTransform;\n	varying vec2 vBumpMapUv;\n#endif\n#ifdef USE_NORMALMAP\n	uniform mat3 normalMapTransform;\n	varying vec2 vNormalMapUv;\n#endif\n#ifdef USE_DISPLACEMENTMAP\n	uniform mat3 displacementMapTransform;\n	varying vec2 vDisplacementMapUv;\n#endif\n#ifdef USE_EMISSIVEMAP\n	uniform mat3 emissiveMapTransform;\n	varying vec2 vEmissiveMapUv;\n#endif\n#ifdef USE_METALNESSMAP\n	uniform mat3 metalnessMapTransform;\n	varying vec2 vMetalnessMapUv;\n#endif\n#ifdef USE_ROUGHNESSMAP\n	uniform mat3 roughnessMapTransform;\n	varying vec2 vRoughnessMapUv;\n#endif\n#ifdef USE_ANISOTROPYMAP\n	uniform mat3 anisotropyMapTransform;\n	varying vec2 vAnisotropyMapUv;\n#endif\n#ifdef USE_CLEARCOATMAP\n	uniform mat3 clearcoatMapTransform;\n	varying vec2 vClearcoatMapUv;\n#endif\n#ifdef USE_CLEARCOAT_NORMALMAP\n	uniform mat3 clearcoatNormalMapTransform;\n	varying vec2 vClearcoatNormalMapUv;\n#endif\n#ifdef USE_CLEARCOAT_ROUGHNESSMAP\n	uniform mat3 clearcoatRoughnessMapTransform;\n	varying vec2 vClearcoatRoughnessMapUv;\n#endif\n#ifdef USE_SHEEN_COLORMAP\n	uniform mat3 sheenColorMapTransform;\n	varying vec2 vSheenColorMapUv;\n#endif\n#ifdef USE_SHEEN_ROUGHNESSMAP\n	uniform mat3 sheenRoughnessMapTransform;\n	varying vec2 vSheenRoughnessMapUv;\n#endif\n#ifdef USE_IRIDESCENCEMAP\n	uniform mat3 iridescenceMapTransform;\n	varying vec2 vIridescenceMapUv;\n#endif\n#ifdef USE_IRIDESCENCE_THICKNESSMAP\n	uniform mat3 iridescenceThicknessMapTransform;\n	varying vec2 vIridescenceThicknessMapUv;\n#endif\n#ifdef USE_SPECULARMAP\n	uniform mat3 specularMapTransform;\n	varying vec2 vSpecularMapUv;\n#endif\n#ifdef USE_SPECULAR_COLORMAP\n	uniform mat3 specularColorMapTransform;\n	varying vec2 vSpecularColorMapUv;\n#endif\n#ifdef USE_SPECULAR_INTENSITYMAP\n	uniform mat3 specularIntensityMapTransform;\n	varying vec2 vSpecularIntensityMapUv;\n#endif\n#ifdef USE_TRANSMISSIONMAP\n	uniform mat3 transmissionMapTransform;\n	varying vec2 vTransmissionMapUv;\n#endif\n#ifdef USE_THICKNESSMAP\n	uniform mat3 thicknessMapTransform;\n	varying vec2 vThicknessMapUv;\n#endif", uv_vertex: "#if defined( USE_UV ) || defined( USE_ANISOTROPY )\n	vUv = vec3( uv, 1 ).xy;\n#endif\n#ifdef USE_MAP\n	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_ALPHAMAP\n	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_LIGHTMAP\n	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_AOMAP\n	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_BUMPMAP\n	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_NORMALMAP\n	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_DISPLACEMENTMAP\n	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_EMISSIVEMAP\n	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_METALNESSMAP\n	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_ROUGHNESSMAP\n	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_ANISOTROPYMAP\n	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_CLEARCOATMAP\n	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_CLEARCOAT_NORMALMAP\n	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_CLEARCOAT_ROUGHNESSMAP\n	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_IRIDESCENCEMAP\n	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_IRIDESCENCE_THICKNESSMAP\n	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_SHEEN_COLORMAP\n	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_SHEEN_ROUGHNESSMAP\n	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_SPECULARMAP\n	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_SPECULAR_COLORMAP\n	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_SPECULAR_INTENSITYMAP\n	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_TRANSMISSIONMAP\n	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_THICKNESSMAP\n	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;\n#endif", worldpos_vertex: "#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0\n	vec4 worldPosition = vec4( transformed, 1.0 );\n	#ifdef USE_BATCHING\n		worldPosition = batchingMatrix * worldPosition;\n	#endif\n	#ifdef USE_INSTANCING\n		worldPosition = instanceMatrix * worldPosition;\n	#endif\n	worldPosition = modelMatrix * worldPosition;\n#endif", background_vert: "varying vec2 vUv;\nuniform mat3 uvTransform;\nvoid main() {\n	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;\n	gl_Position = vec4( position.xy, 1.0, 1.0 );\n}", background_frag: "uniform sampler2D t2D;\nuniform float backgroundIntensity;\nvarying vec2 vUv;\nvoid main() {\n	vec4 texColor = texture2D( t2D, vUv );\n	#ifdef DECODE_VIDEO_TEXTURE\n		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );\n	#endif\n	texColor.rgb *= backgroundIntensity;\n	gl_FragColor = texColor;\n	#include <tonemapping_fragment>\n	#include <colorspace_fragment>\n}", backgroundCube_vert: "varying vec3 vWorldDirection;\n#include <common>\nvoid main() {\n	vWorldDirection = transformDirection( position, modelMatrix );\n	#include <begin_vertex>\n	#include <project_vertex>\n	gl_Position.z = gl_Position.w;\n}", backgroundCube_frag: "#ifdef ENVMAP_TYPE_CUBE\n	uniform samplerCube envMap;\n#elif defined( ENVMAP_TYPE_CUBE_UV )\n	uniform sampler2D envMap;\n#endif\nuniform float flipEnvMap;\nuniform float backgroundBlurriness;\nuniform float backgroundIntensity;\nuniform mat3 backgroundRotation;\nvarying vec3 vWorldDirection;\n#include <cube_uv_reflection_fragment>\nvoid main() {\n	#ifdef ENVMAP_TYPE_CUBE\n		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );\n	#elif defined( ENVMAP_TYPE_CUBE_UV )\n		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );\n	#else\n		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );\n	#endif\n	texColor.rgb *= backgroundIntensity;\n	gl_FragColor = texColor;\n	#include <tonemapping_fragment>\n	#include <colorspace_fragment>\n}", cube_vert: "varying vec3 vWorldDirection;\n#include <common>\nvoid main() {\n	vWorldDirection = transformDirection( position, modelMatrix );\n	#include <begin_vertex>\n	#include <project_vertex>\n	gl_Position.z = gl_Position.w;\n}", cube_frag: "uniform samplerCube tCube;\nuniform float tFlip;\nuniform float opacity;\nvarying vec3 vWorldDirection;\nvoid main() {\n	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );\n	gl_FragColor = texColor;\n	gl_FragColor.a *= opacity;\n	#include <tonemapping_fragment>\n	#include <colorspace_fragment>\n}", depth_vert: "#include <common>\n#include <batching_pars_vertex>\n#include <uv_pars_vertex>\n#include <displacementmap_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\nvarying vec2 vHighPrecisionZW;\nvoid main() {\n	#include <uv_vertex>\n	#include <batching_vertex>\n	#include <skinbase_vertex>\n	#include <morphinstance_vertex>\n	#ifdef USE_DISPLACEMENTMAP\n		#include <beginnormal_vertex>\n		#include <morphnormal_vertex>\n		#include <skinnormal_vertex>\n	#endif\n	#include <begin_vertex>\n	#include <morphtarget_vertex>\n	#include <skinning_vertex>\n	#include <displacementmap_vertex>\n	#include <project_vertex>\n	#include <logdepthbuf_vertex>\n	#include <clipping_planes_vertex>\n	vHighPrecisionZW = gl_Position.zw;\n}", depth_frag: "#if DEPTH_PACKING == 3200\n	uniform float opacity;\n#endif\n#include <common>\n#include <packing>\n#include <uv_pars_fragment>\n#include <map_pars_fragment>\n#include <alphamap_pars_fragment>\n#include <alphatest_pars_fragment>\n#include <alphahash_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\nvarying vec2 vHighPrecisionZW;\nvoid main() {\n	vec4 diffuseColor = vec4( 1.0 );\n	#include <clipping_planes_fragment>\n	#if DEPTH_PACKING == 3200\n		diffuseColor.a = opacity;\n	#endif\n	#include <map_fragment>\n	#include <alphamap_fragment>\n	#include <alphatest_fragment>\n	#include <alphahash_fragment>\n	#include <logdepthbuf_fragment>\n	#ifdef USE_REVERSEDEPTHBUF\n		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];\n	#else\n		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;\n	#endif\n	#if DEPTH_PACKING == 3200\n		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );\n	#elif DEPTH_PACKING == 3201\n		gl_FragColor = packDepthToRGBA( fragCoordZ );\n	#elif DEPTH_PACKING == 3202\n		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );\n	#elif DEPTH_PACKING == 3203\n		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );\n	#endif\n}", distanceRGBA_vert: "#define DISTANCE\nvarying vec3 vWorldPosition;\n#include <common>\n#include <batching_pars_vertex>\n#include <uv_pars_vertex>\n#include <displacementmap_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\n#include <clipping_planes_pars_vertex>\nvoid main() {\n	#include <uv_vertex>\n	#include <batching_vertex>\n	#include <skinbase_vertex>\n	#include <morphinstance_vertex>\n	#ifdef USE_DISPLACEMENTMAP\n		#include <beginnormal_vertex>\n		#include <morphnormal_vertex>\n		#include <skinnormal_vertex>\n	#endif\n	#include <begin_vertex>\n	#include <morphtarget_vertex>\n	#include <skinning_vertex>\n	#include <displacementmap_vertex>\n	#include <project_vertex>\n	#include <worldpos_vertex>\n	#include <clipping_planes_vertex>\n	vWorldPosition = worldPosition.xyz;\n}", distanceRGBA_frag: "#define DISTANCE\nuniform vec3 referencePosition;\nuniform float nearDistance;\nuniform float farDistance;\nvarying vec3 vWorldPosition;\n#include <common>\n#include <packing>\n#include <uv_pars_fragment>\n#include <map_pars_fragment>\n#include <alphamap_pars_fragment>\n#include <alphatest_pars_fragment>\n#include <alphahash_pars_fragment>\n#include <clipping_planes_pars_fragment>\nvoid main () {\n	vec4 diffuseColor = vec4( 1.0 );\n	#include <clipping_planes_fragment>\n	#include <map_fragment>\n	#include <alphamap_fragment>\n	#include <alphatest_fragment>\n	#include <alphahash_fragment>\n	float dist = length( vWorldPosition - referencePosition );\n	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );\n	dist = saturate( dist );\n	gl_FragColor = packDepthToRGBA( dist );\n}", equirect_vert: "varying vec3 vWorldDirection;\n#include <common>\nvoid main() {\n	vWorldDirection = transformDirection( position, modelMatrix );\n	#include <begin_vertex>\n	#include <project_vertex>\n}", equirect_frag: "uniform sampler2D tEquirect;\nvarying vec3 vWorldDirection;\n#include <common>\nvoid main() {\n	vec3 direction = normalize( vWorldDirection );\n	vec2 sampleUV = equirectUv( direction );\n	gl_FragColor = texture2D( tEquirect, sampleUV );\n	#include <tonemapping_fragment>\n	#include <colorspace_fragment>\n}", linedashed_vert: "uniform float scale;\nattribute float lineDistance;\nvarying float vLineDistance;\n#include <common>\n#include <uv_pars_vertex>\n#include <color_pars_vertex>\n#include <fog_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\nvoid main() {\n	vLineDistance = scale * lineDistance;\n	#include <uv_vertex>\n	#include <color_vertex>\n	#include <morphinstance_vertex>\n	#include <morphcolor_vertex>\n	#include <begin_vertex>\n	#include <morphtarget_vertex>\n	#include <project_vertex>\n	#include <logdepthbuf_vertex>\n	#include <clipping_planes_vertex>\n	#include <fog_vertex>\n}", linedashed_frag: "uniform vec3 diffuse;\nuniform float opacity;\nuniform float dashSize;\nuniform float totalSize;\nvarying float vLineDistance;\n#include <common>\n#include <color_pars_fragment>\n#include <uv_pars_fragment>\n#include <map_pars_fragment>\n#include <fog_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\nvoid main() {\n	vec4 diffuseColor = vec4( diffuse, opacity );\n	#include <clipping_planes_fragment>\n	if ( mod( vLineDistance, totalSize ) > dashSize ) {\n		discard;\n	}\n	vec3 outgoingLight = vec3( 0.0 );\n	#include <logdepthbuf_fragment>\n	#include <map_fragment>\n	#include <color_fragment>\n	outgoingLight = diffuseColor.rgb;\n	#include <opaque_fragment>\n	#include <tonemapping_fragment>\n	#include <colorspace_fragment>\n	#include <fog_fragment>\n	#include <premultiplied_alpha_fragment>\n}", meshbasic_vert: "#include <common>\n#include <batching_pars_vertex>\n#include <uv_pars_vertex>\n#include <envmap_pars_vertex>\n#include <color_pars_vertex>\n#include <fog_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\nvoid main() {\n	#include <uv_vertex>\n	#include <color_vertex>\n	#include <morphinstance_vertex>\n	#include <morphcolor_vertex>\n	#include <batching_vertex>\n	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )\n		#include <beginnormal_vertex>\n		#include <morphnormal_vertex>\n		#include <skinbase_vertex>\n		#include <skinnormal_vertex>\n		#include <defaultnormal_vertex>\n	#endif\n	#include <begin_vertex>\n	#include <morphtarget_vertex>\n	#include <skinning_vertex>\n	#include <project_vertex>\n	#include <logdepthbuf_vertex>\n	#include <clipping_planes_vertex>\n	#include <worldpos_vertex>\n	#include <envmap_vertex>\n	#include <fog_vertex>\n}", meshbasic_frag: "uniform vec3 diffuse;\nuniform float opacity;\n#ifndef FLAT_SHADED\n	varying vec3 vNormal;\n#endif\n#include <common>\n#include <dithering_pars_fragment>\n#include <color_pars_fragment>\n#include <uv_pars_fragment>\n#include <map_pars_fragment>\n#include <alphamap_pars_fragment>\n#include <alphatest_pars_fragment>\n#include <alphahash_pars_fragment>\n#include <aomap_pars_fragment>\n#include <lightmap_pars_fragment>\n#include <envmap_common_pars_fragment>\n#include <envmap_pars_fragment>\n#include <fog_pars_fragment>\n#include <specularmap_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\nvoid main() {\n	vec4 diffuseColor = vec4( diffuse, opacity );\n	#include <clipping_planes_fragment>\n	#include <logdepthbuf_fragment>\n	#include <map_fragment>\n	#include <color_fragment>\n	#include <alphamap_fragment>\n	#include <alphatest_fragment>\n	#include <alphahash_fragment>\n	#include <specularmap_fragment>\n	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );\n	#ifdef USE_LIGHTMAP\n		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );\n		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;\n	#else\n		reflectedLight.indirectDiffuse += vec3( 1.0 );\n	#endif\n	#include <aomap_fragment>\n	reflectedLight.indirectDiffuse *= diffuseColor.rgb;\n	vec3 outgoingLight = reflectedLight.indirectDiffuse;\n	#include <envmap_fragment>\n	#include <opaque_fragment>\n	#include <tonemapping_fragment>\n	#include <colorspace_fragment>\n	#include <fog_fragment>\n	#include <premultiplied_alpha_fragment>\n	#include <dithering_fragment>\n}", meshlambert_vert: "#define LAMBERT\nvarying vec3 vViewPosition;\n#include <common>\n#include <batching_pars_vertex>\n#include <uv_pars_vertex>\n#include <displacementmap_pars_vertex>\n#include <envmap_pars_vertex>\n#include <color_pars_vertex>\n#include <fog_pars_vertex>\n#include <normal_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\n#include <shadowmap_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\nvoid main() {\n	#include <uv_vertex>\n	#include <color_vertex>\n	#include <morphinstance_vertex>\n	#include <morphcolor_vertex>\n	#include <batching_vertex>\n	#include <beginnormal_vertex>\n	#include <morphnormal_vertex>\n	#include <skinbase_vertex>\n	#include <skinnormal_vertex>\n	#include <defaultnormal_vertex>\n	#include <normal_vertex>\n	#include <begin_vertex>\n	#include <morphtarget_vertex>\n	#include <skinning_vertex>\n	#include <displacementmap_vertex>\n	#include <project_vertex>\n	#include <logdepthbuf_vertex>\n	#include <clipping_planes_vertex>\n	vViewPosition = - mvPosition.xyz;\n	#include <worldpos_vertex>\n	#include <envmap_vertex>\n	#include <shadowmap_vertex>\n	#include <fog_vertex>\n}", meshlambert_frag: "#define LAMBERT\nuniform vec3 diffuse;\nuniform vec3 emissive;\nuniform float opacity;\n#include <common>\n#include <packing>\n#include <dithering_pars_fragment>\n#include <color_pars_fragment>\n#include <uv_pars_fragment>\n#include <map_pars_fragment>\n#include <alphamap_pars_fragment>\n#include <alphatest_pars_fragment>\n#include <alphahash_pars_fragment>\n#include <aomap_pars_fragment>\n#include <lightmap_pars_fragment>\n#include <emissivemap_pars_fragment>\n#include <envmap_common_pars_fragment>\n#include <envmap_pars_fragment>\n#include <fog_pars_fragment>\n#include <bsdfs>\n#include <lights_pars_begin>\n#include <normal_pars_fragment>\n#include <lights_lambert_pars_fragment>\n#include <shadowmap_pars_fragment>\n#include <bumpmap_pars_fragment>\n#include <normalmap_pars_fragment>\n#include <specularmap_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\nvoid main() {\n	vec4 diffuseColor = vec4( diffuse, opacity );\n	#include <clipping_planes_fragment>\n	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );\n	vec3 totalEmissiveRadiance = emissive;\n	#include <logdepthbuf_fragment>\n	#include <map_fragment>\n	#include <color_fragment>\n	#include <alphamap_fragment>\n	#include <alphatest_fragment>\n	#include <alphahash_fragment>\n	#include <specularmap_fragment>\n	#include <normal_fragment_begin>\n	#include <normal_fragment_maps>\n	#include <emissivemap_fragment>\n	#include <lights_lambert_fragment>\n	#include <lights_fragment_begin>\n	#include <lights_fragment_maps>\n	#include <lights_fragment_end>\n	#include <aomap_fragment>\n	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;\n	#include <envmap_fragment>\n	#include <opaque_fragment>\n	#include <tonemapping_fragment>\n	#include <colorspace_fragment>\n	#include <fog_fragment>\n	#include <premultiplied_alpha_fragment>\n	#include <dithering_fragment>\n}", meshmatcap_vert: "#define MATCAP\nvarying vec3 vViewPosition;\n#include <common>\n#include <batching_pars_vertex>\n#include <uv_pars_vertex>\n#include <color_pars_vertex>\n#include <displacementmap_pars_vertex>\n#include <fog_pars_vertex>\n#include <normal_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\nvoid main() {\n	#include <uv_vertex>\n	#include <color_vertex>\n	#include <morphinstance_vertex>\n	#include <morphcolor_vertex>\n	#include <batching_vertex>\n	#include <beginnormal_vertex>\n	#include <morphnormal_vertex>\n	#include <skinbase_vertex>\n	#include <skinnormal_vertex>\n	#include <defaultnormal_vertex>\n	#include <normal_vertex>\n	#include <begin_vertex>\n	#include <morphtarget_vertex>\n	#include <skinning_vertex>\n	#include <displacementmap_vertex>\n	#include <project_vertex>\n	#include <logdepthbuf_vertex>\n	#include <clipping_planes_vertex>\n	#include <fog_vertex>\n	vViewPosition = - mvPosition.xyz;\n}", meshmatcap_frag: "#define MATCAP\nuniform vec3 diffuse;\nuniform float opacity;\nuniform sampler2D matcap;\nvarying vec3 vViewPosition;\n#include <common>\n#include <dithering_pars_fragment>\n#include <color_pars_fragment>\n#include <uv_pars_fragment>\n#include <map_pars_fragment>\n#include <alphamap_pars_fragment>\n#include <alphatest_pars_fragment>\n#include <alphahash_pars_fragment>\n#include <fog_pars_fragment>\n#include <normal_pars_fragment>\n#include <bumpmap_pars_fragment>\n#include <normalmap_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\nvoid main() {\n	vec4 diffuseColor = vec4( diffuse, opacity );\n	#include <clipping_planes_fragment>\n	#include <logdepthbuf_fragment>\n	#include <map_fragment>\n	#include <color_fragment>\n	#include <alphamap_fragment>\n	#include <alphatest_fragment>\n	#include <alphahash_fragment>\n	#include <normal_fragment_begin>\n	#include <normal_fragment_maps>\n	vec3 viewDir = normalize( vViewPosition );\n	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );\n	vec3 y = cross( viewDir, x );\n	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;\n	#ifdef USE_MATCAP\n		vec4 matcapColor = texture2D( matcap, uv );\n	#else\n		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );\n	#endif\n	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;\n	#include <opaque_fragment>\n	#include <tonemapping_fragment>\n	#include <colorspace_fragment>\n	#include <fog_fragment>\n	#include <premultiplied_alpha_fragment>\n	#include <dithering_fragment>\n}", meshnormal_vert: "#define NORMAL\n#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )\n	varying vec3 vViewPosition;\n#endif\n#include <common>\n#include <batching_pars_vertex>\n#include <uv_pars_vertex>\n#include <displacementmap_pars_vertex>\n#include <normal_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\nvoid main() {\n	#include <uv_vertex>\n	#include <batching_vertex>\n	#include <beginnormal_vertex>\n	#include <morphinstance_vertex>\n	#include <morphnormal_vertex>\n	#include <skinbase_vertex>\n	#include <skinnormal_vertex>\n	#include <defaultnormal_vertex>\n	#include <normal_vertex>\n	#include <begin_vertex>\n	#include <morphtarget_vertex>\n	#include <skinning_vertex>\n	#include <displacementmap_vertex>\n	#include <project_vertex>\n	#include <logdepthbuf_vertex>\n	#include <clipping_planes_vertex>\n#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )\n	vViewPosition = - mvPosition.xyz;\n#endif\n}", meshnormal_frag: "#define NORMAL\nuniform float opacity;\n#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )\n	varying vec3 vViewPosition;\n#endif\n#include <packing>\n#include <uv_pars_fragment>\n#include <normal_pars_fragment>\n#include <bumpmap_pars_fragment>\n#include <normalmap_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\nvoid main() {\n	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );\n	#include <clipping_planes_fragment>\n	#include <logdepthbuf_fragment>\n	#include <normal_fragment_begin>\n	#include <normal_fragment_maps>\n	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );\n	#ifdef OPAQUE\n		gl_FragColor.a = 1.0;\n	#endif\n}", meshphong_vert: "#define PHONG\nvarying vec3 vViewPosition;\n#include <common>\n#include <batching_pars_vertex>\n#include <uv_pars_vertex>\n#include <displacementmap_pars_vertex>\n#include <envmap_pars_vertex>\n#include <color_pars_vertex>\n#include <fog_pars_vertex>\n#include <normal_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\n#include <shadowmap_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\nvoid main() {\n	#include <uv_vertex>\n	#include <color_vertex>\n	#include <morphcolor_vertex>\n	#include <batching_vertex>\n	#include <beginnormal_vertex>\n	#include <morphinstance_vertex>\n	#include <morphnormal_vertex>\n	#include <skinbase_vertex>\n	#include <skinnormal_vertex>\n	#include <defaultnormal_vertex>\n	#include <normal_vertex>\n	#include <begin_vertex>\n	#include <morphtarget_vertex>\n	#include <skinning_vertex>\n	#include <displacementmap_vertex>\n	#include <project_vertex>\n	#include <logdepthbuf_vertex>\n	#include <clipping_planes_vertex>\n	vViewPosition = - mvPosition.xyz;\n	#include <worldpos_vertex>\n	#include <envmap_vertex>\n	#include <shadowmap_vertex>\n	#include <fog_vertex>\n}", meshphong_frag: "#define PHONG\nuniform vec3 diffuse;\nuniform vec3 emissive;\nuniform vec3 specular;\nuniform float shininess;\nuniform float opacity;\n#include <common>\n#include <packing>\n#include <dithering_pars_fragment>\n#include <color_pars_fragment>\n#include <uv_pars_fragment>\n#include <map_pars_fragment>\n#include <alphamap_pars_fragment>\n#include <alphatest_pars_fragment>\n#include <alphahash_pars_fragment>\n#include <aomap_pars_fragment>\n#include <lightmap_pars_fragment>\n#include <emissivemap_pars_fragment>\n#include <envmap_common_pars_fragment>\n#include <envmap_pars_fragment>\n#include <fog_pars_fragment>\n#include <bsdfs>\n#include <lights_pars_begin>\n#include <normal_pars_fragment>\n#include <lights_phong_pars_fragment>\n#include <shadowmap_pars_fragment>\n#include <bumpmap_pars_fragment>\n#include <normalmap_pars_fragment>\n#include <specularmap_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\nvoid main() {\n	vec4 diffuseColor = vec4( diffuse, opacity );\n	#include <clipping_planes_fragment>\n	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );\n	vec3 totalEmissiveRadiance = emissive;\n	#include <logdepthbuf_fragment>\n	#include <map_fragment>\n	#include <color_fragment>\n	#include <alphamap_fragment>\n	#include <alphatest_fragment>\n	#include <alphahash_fragment>\n	#include <specularmap_fragment>\n	#include <normal_fragment_begin>\n	#include <normal_fragment_maps>\n	#include <emissivemap_fragment>\n	#include <lights_phong_fragment>\n	#include <lights_fragment_begin>\n	#include <lights_fragment_maps>\n	#include <lights_fragment_end>\n	#include <aomap_fragment>\n	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;\n	#include <envmap_fragment>\n	#include <opaque_fragment>\n	#include <tonemapping_fragment>\n	#include <colorspace_fragment>\n	#include <fog_fragment>\n	#include <premultiplied_alpha_fragment>\n	#include <dithering_fragment>\n}", meshphysical_vert: "#define STANDARD\nvarying vec3 vViewPosition;\n#ifdef USE_TRANSMISSION\n	varying vec3 vWorldPosition;\n#endif\n#include <common>\n#include <batching_pars_vertex>\n#include <uv_pars_vertex>\n#include <displacementmap_pars_vertex>\n#include <color_pars_vertex>\n#include <fog_pars_vertex>\n#include <normal_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\n#include <shadowmap_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\nvoid main() {\n	#include <uv_vertex>\n	#include <color_vertex>\n	#include <morphinstance_vertex>\n	#include <morphcolor_vertex>\n	#include <batching_vertex>\n	#include <beginnormal_vertex>\n	#include <morphnormal_vertex>\n	#include <skinbase_vertex>\n	#include <skinnormal_vertex>\n	#include <defaultnormal_vertex>\n	#include <normal_vertex>\n	#include <begin_vertex>\n	#include <morphtarget_vertex>\n	#include <skinning_vertex>\n	#include <displacementmap_vertex>\n	#include <project_vertex>\n	#include <logdepthbuf_vertex>\n	#include <clipping_planes_vertex>\n	vViewPosition = - mvPosition.xyz;\n	#include <worldpos_vertex>\n	#include <shadowmap_vertex>\n	#include <fog_vertex>\n#ifdef USE_TRANSMISSION\n	vWorldPosition = worldPosition.xyz;\n#endif\n}", meshphysical_frag: "#define STANDARD\n#ifdef PHYSICAL\n	#define IOR\n	#define USE_SPECULAR\n#endif\nuniform vec3 diffuse;\nuniform vec3 emissive;\nuniform float roughness;\nuniform float metalness;\nuniform float opacity;\n#ifdef IOR\n	uniform float ior;\n#endif\n#ifdef USE_SPECULAR\n	uniform float specularIntensity;\n	uniform vec3 specularColor;\n	#ifdef USE_SPECULAR_COLORMAP\n		uniform sampler2D specularColorMap;\n	#endif\n	#ifdef USE_SPECULAR_INTENSITYMAP\n		uniform sampler2D specularIntensityMap;\n	#endif\n#endif\n#ifdef USE_CLEARCOAT\n	uniform float clearcoat;\n	uniform float clearcoatRoughness;\n#endif\n#ifdef USE_DISPERSION\n	uniform float dispersion;\n#endif\n#ifdef USE_IRIDESCENCE\n	uniform float iridescence;\n	uniform float iridescenceIOR;\n	uniform float iridescenceThicknessMinimum;\n	uniform float iridescenceThicknessMaximum;\n#endif\n#ifdef USE_SHEEN\n	uniform vec3 sheenColor;\n	uniform float sheenRoughness;\n	#ifdef USE_SHEEN_COLORMAP\n		uniform sampler2D sheenColorMap;\n	#endif\n	#ifdef USE_SHEEN_ROUGHNESSMAP\n		uniform sampler2D sheenRoughnessMap;\n	#endif\n#endif\n#ifdef USE_ANISOTROPY\n	uniform vec2 anisotropyVector;\n	#ifdef USE_ANISOTROPYMAP\n		uniform sampler2D anisotropyMap;\n	#endif\n#endif\nvarying vec3 vViewPosition;\n#include <common>\n#include <packing>\n#include <dithering_pars_fragment>\n#include <color_pars_fragment>\n#include <uv_pars_fragment>\n#include <map_pars_fragment>\n#include <alphamap_pars_fragment>\n#include <alphatest_pars_fragment>\n#include <alphahash_pars_fragment>\n#include <aomap_pars_fragment>\n#include <lightmap_pars_fragment>\n#include <emissivemap_pars_fragment>\n#include <iridescence_fragment>\n#include <cube_uv_reflection_fragment>\n#include <envmap_common_pars_fragment>\n#include <envmap_physical_pars_fragment>\n#include <fog_pars_fragment>\n#include <lights_pars_begin>\n#include <normal_pars_fragment>\n#include <lights_physical_pars_fragment>\n#include <transmission_pars_fragment>\n#include <shadowmap_pars_fragment>\n#include <bumpmap_pars_fragment>\n#include <normalmap_pars_fragment>\n#include <clearcoat_pars_fragment>\n#include <iridescence_pars_fragment>\n#include <roughnessmap_pars_fragment>\n#include <metalnessmap_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\nvoid main() {\n	vec4 diffuseColor = vec4( diffuse, opacity );\n	#include <clipping_planes_fragment>\n	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );\n	vec3 totalEmissiveRadiance = emissive;\n	#include <logdepthbuf_fragment>\n	#include <map_fragment>\n	#include <color_fragment>\n	#include <alphamap_fragment>\n	#include <alphatest_fragment>\n	#include <alphahash_fragment>\n	#include <roughnessmap_fragment>\n	#include <metalnessmap_fragment>\n	#include <normal_fragment_begin>\n	#include <normal_fragment_maps>\n	#include <clearcoat_normal_fragment_begin>\n	#include <clearcoat_normal_fragment_maps>\n	#include <emissivemap_fragment>\n	#include <lights_physical_fragment>\n	#include <lights_fragment_begin>\n	#include <lights_fragment_maps>\n	#include <lights_fragment_end>\n	#include <aomap_fragment>\n	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;\n	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;\n	#include <transmission_fragment>\n	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;\n	#ifdef USE_SHEEN\n		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );\n		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;\n	#endif\n	#ifdef USE_CLEARCOAT\n		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );\n		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );\n		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;\n	#endif\n	#include <opaque_fragment>\n	#include <tonemapping_fragment>\n	#include <colorspace_fragment>\n	#include <fog_fragment>\n	#include <premultiplied_alpha_fragment>\n	#include <dithering_fragment>\n}", meshtoon_vert: "#define TOON\nvarying vec3 vViewPosition;\n#include <common>\n#include <batching_pars_vertex>\n#include <uv_pars_vertex>\n#include <displacementmap_pars_vertex>\n#include <color_pars_vertex>\n#include <fog_pars_vertex>\n#include <normal_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\n#include <shadowmap_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\nvoid main() {\n	#include <uv_vertex>\n	#include <color_vertex>\n	#include <morphinstance_vertex>\n	#include <morphcolor_vertex>\n	#include <batching_vertex>\n	#include <beginnormal_vertex>\n	#include <morphnormal_vertex>\n	#include <skinbase_vertex>\n	#include <skinnormal_vertex>\n	#include <defaultnormal_vertex>\n	#include <normal_vertex>\n	#include <begin_vertex>\n	#include <morphtarget_vertex>\n	#include <skinning_vertex>\n	#include <displacementmap_vertex>\n	#include <project_vertex>\n	#include <logdepthbuf_vertex>\n	#include <clipping_planes_vertex>\n	vViewPosition = - mvPosition.xyz;\n	#include <worldpos_vertex>\n	#include <shadowmap_vertex>\n	#include <fog_vertex>\n}", meshtoon_frag: "#define TOON\nuniform vec3 diffuse;\nuniform vec3 emissive;\nuniform float opacity;\n#include <common>\n#include <packing>\n#include <dithering_pars_fragment>\n#include <color_pars_fragment>\n#include <uv_pars_fragment>\n#include <map_pars_fragment>\n#include <alphamap_pars_fragment>\n#include <alphatest_pars_fragment>\n#include <alphahash_pars_fragment>\n#include <aomap_pars_fragment>\n#include <lightmap_pars_fragment>\n#include <emissivemap_pars_fragment>\n#include <gradientmap_pars_fragment>\n#include <fog_pars_fragment>\n#include <bsdfs>\n#include <lights_pars_begin>\n#include <normal_pars_fragment>\n#include <lights_toon_pars_fragment>\n#include <shadowmap_pars_fragment>\n#include <bumpmap_pars_fragment>\n#include <normalmap_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\nvoid main() {\n	vec4 diffuseColor = vec4( diffuse, opacity );\n	#include <clipping_planes_fragment>\n	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );\n	vec3 totalEmissiveRadiance = emissive;\n	#include <logdepthbuf_fragment>\n	#include <map_fragment>\n	#include <color_fragment>\n	#include <alphamap_fragment>\n	#include <alphatest_fragment>\n	#include <alphahash_fragment>\n	#include <normal_fragment_begin>\n	#include <normal_fragment_maps>\n	#include <emissivemap_fragment>\n	#include <lights_toon_fragment>\n	#include <lights_fragment_begin>\n	#include <lights_fragment_maps>\n	#include <lights_fragment_end>\n	#include <aomap_fragment>\n	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;\n	#include <opaque_fragment>\n	#include <tonemapping_fragment>\n	#include <colorspace_fragment>\n	#include <fog_fragment>\n	#include <premultiplied_alpha_fragment>\n	#include <dithering_fragment>\n}", points_vert: "uniform float size;\nuniform float scale;\n#include <common>\n#include <color_pars_vertex>\n#include <fog_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\n#ifdef USE_POINTS_UV\n	varying vec2 vUv;\n	uniform mat3 uvTransform;\n#endif\nvoid main() {\n	#ifdef USE_POINTS_UV\n		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;\n	#endif\n	#include <color_vertex>\n	#include <morphinstance_vertex>\n	#include <morphcolor_vertex>\n	#include <begin_vertex>\n	#include <morphtarget_vertex>\n	#include <project_vertex>\n	gl_PointSize = size;\n	#ifdef USE_SIZEATTENUATION\n		bool isPerspective = isPerspectiveMatrix( projectionMatrix );\n		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );\n	#endif\n	#include <logdepthbuf_vertex>\n	#include <clipping_planes_vertex>\n	#include <worldpos_vertex>\n	#include <fog_vertex>\n}", points_frag: "uniform vec3 diffuse;\nuniform float opacity;\n#include <common>\n#include <color_pars_fragment>\n#include <map_particle_pars_fragment>\n#include <alphatest_pars_fragment>\n#include <alphahash_pars_fragment>\n#include <fog_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\nvoid main() {\n	vec4 diffuseColor = vec4( diffuse, opacity );\n	#include <clipping_planes_fragment>\n	vec3 outgoingLight = vec3( 0.0 );\n	#include <logdepthbuf_fragment>\n	#include <map_particle_fragment>\n	#include <color_fragment>\n	#include <alphatest_fragment>\n	#include <alphahash_fragment>\n	outgoingLight = diffuseColor.rgb;\n	#include <opaque_fragment>\n	#include <tonemapping_fragment>\n	#include <colorspace_fragment>\n	#include <fog_fragment>\n	#include <premultiplied_alpha_fragment>\n}", shadow_vert: "#include <common>\n#include <batching_pars_vertex>\n#include <fog_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <shadowmap_pars_vertex>\nvoid main() {\n	#include <batching_vertex>\n	#include <beginnormal_vertex>\n	#include <morphinstance_vertex>\n	#include <morphnormal_vertex>\n	#include <skinbase_vertex>\n	#include <skinnormal_vertex>\n	#include <defaultnormal_vertex>\n	#include <begin_vertex>\n	#include <morphtarget_vertex>\n	#include <skinning_vertex>\n	#include <project_vertex>\n	#include <logdepthbuf_vertex>\n	#include <worldpos_vertex>\n	#include <shadowmap_vertex>\n	#include <fog_vertex>\n}", shadow_frag: "uniform vec3 color;\nuniform float opacity;\n#include <common>\n#include <packing>\n#include <fog_pars_fragment>\n#include <bsdfs>\n#include <lights_pars_begin>\n#include <logdepthbuf_pars_fragment>\n#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>\nvoid main() {\n	#include <logdepthbuf_fragment>\n	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );\n	#include <tonemapping_fragment>\n	#include <colorspace_fragment>\n	#include <fog_fragment>\n}", sprite_vert: "uniform float rotation;\nuniform vec2 center;\n#include <common>\n#include <uv_pars_vertex>\n#include <fog_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\nvoid main() {\n	#include <uv_vertex>\n	vec4 mvPosition = modelViewMatrix[ 3 ];\n	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );\n	#ifndef USE_SIZEATTENUATION\n		bool isPerspective = isPerspectiveMatrix( projectionMatrix );\n		if ( isPerspective ) scale *= - mvPosition.z;\n	#endif\n	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;\n	vec2 rotatedPosition;\n	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;\n	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;\n	mvPosition.xy += rotatedPosition;\n	gl_Position = projectionMatrix * mvPosition;\n	#include <logdepthbuf_vertex>\n	#include <clipping_planes_vertex>\n	#include <fog_vertex>\n}", sprite_frag: "uniform vec3 diffuse;\nuniform float opacity;\n#include <common>\n#include <uv_pars_fragment>\n#include <map_pars_fragment>\n#include <alphamap_pars_fragment>\n#include <alphatest_pars_fragment>\n#include <alphahash_pars_fragment>\n#include <fog_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\nvoid main() {\n	vec4 diffuseColor = vec4( diffuse, opacity );\n	#include <clipping_planes_fragment>\n	vec3 outgoingLight = vec3( 0.0 );\n	#include <logdepthbuf_fragment>\n	#include <map_fragment>\n	#include <alphamap_fragment>\n	#include <alphatest_fragment>\n	#include <alphahash_fragment>\n	outgoingLight = diffuseColor.rgb;\n	#include <opaque_fragment>\n	#include <tonemapping_fragment>\n	#include <colorspace_fragment>\n	#include <fog_fragment>\n}" };
  var $a = { common: { diffuse: { value: new or(16777215) }, opacity: { value: 1 }, map: { value: null }, mapTransform: { value: new vi() }, alphaMap: { value: null }, alphaMapTransform: { value: new vi() }, alphaTest: { value: 0 } }, specularmap: { specularMap: { value: null }, specularMapTransform: { value: new vi() } }, envmap: { envMap: { value: null }, envMapRotation: { value: new vi() }, flipEnvMap: { value: -1 }, reflectivity: { value: 1 }, ior: { value: 1.5 }, refractionRatio: { value: 0.98 } }, aomap: { aoMap: { value: null }, aoMapIntensity: { value: 1 }, aoMapTransform: { value: new vi() } }, lightmap: { lightMap: { value: null }, lightMapIntensity: { value: 1 }, lightMapTransform: { value: new vi() } }, bumpmap: { bumpMap: { value: null }, bumpMapTransform: { value: new vi() }, bumpScale: { value: 1 } }, normalmap: { normalMap: { value: null }, normalMapTransform: { value: new vi() }, normalScale: { value: new ui(1, 1) } }, displacementmap: { displacementMap: { value: null }, displacementMapTransform: { value: new vi() }, displacementScale: { value: 1 }, displacementBias: { value: 0 } }, emissivemap: { emissiveMap: { value: null }, emissiveMapTransform: { value: new vi() } }, metalnessmap: { metalnessMap: { value: null }, metalnessMapTransform: { value: new vi() } }, roughnessmap: { roughnessMap: { value: null }, roughnessMapTransform: { value: new vi() } }, gradientmap: { gradientMap: { value: null } }, fog: { fogDensity: { value: 25e-5 }, fogNear: { value: 1 }, fogFar: { value: 2e3 }, fogColor: { value: new or(16777215) } }, lights: { ambientLightColor: { value: [] }, lightProbe: { value: [] }, directionalLights: { value: [], properties: { direction: {}, color: {} } }, directionalLightShadows: { value: [], properties: { shadowIntensity: 1, shadowBias: {}, shadowNormalBias: {}, shadowRadius: {}, shadowMapSize: {} } }, directionalShadowMap: { value: [] }, directionalShadowMatrix: { value: [] }, spotLights: { value: [], properties: { color: {}, position: {}, direction: {}, distance: {}, coneCos: {}, penumbraCos: {}, decay: {} } }, spotLightShadows: { value: [], properties: { shadowIntensity: 1, shadowBias: {}, shadowNormalBias: {}, shadowRadius: {}, shadowMapSize: {} } }, spotLightMap: { value: [] }, spotShadowMap: { value: [] }, spotLightMatrix: { value: [] }, pointLights: { value: [], properties: { color: {}, position: {}, decay: {}, distance: {} } }, pointLightShadows: { value: [], properties: { shadowIntensity: 1, shadowBias: {}, shadowNormalBias: {}, shadowRadius: {}, shadowMapSize: {}, shadowCameraNear: {}, shadowCameraFar: {} } }, pointShadowMap: { value: [] }, pointShadowMatrix: { value: [] }, hemisphereLights: { value: [], properties: { direction: {}, skyColor: {}, groundColor: {} } }, rectAreaLights: { value: [], properties: { color: {}, position: {}, width: {}, height: {} } }, ltc_1: { value: null }, ltc_2: { value: null } }, points: { diffuse: { value: new or(16777215) }, opacity: { value: 1 }, size: { value: 1 }, scale: { value: 1 }, map: { value: null }, alphaMap: { value: null }, alphaMapTransform: { value: new vi() }, alphaTest: { value: 0 }, uvTransform: { value: new vi() } }, sprite: { diffuse: { value: new or(16777215) }, opacity: { value: 1 }, center: { value: new ui(0.5, 0.5) }, rotation: { value: 0 }, map: { value: null }, mapTransform: { value: new vi() }, alphaMap: { value: null }, alphaMapTransform: { value: new vi() }, alphaTest: { value: 0 } } };
  var ts = { basic: { uniforms: Hr([$a.common, $a.specularmap, $a.envmap, $a.aomap, $a.lightmap, $a.fog]), vertexShader: Ja.meshbasic_vert, fragmentShader: Ja.meshbasic_frag }, lambert: { uniforms: Hr([$a.common, $a.specularmap, $a.envmap, $a.aomap, $a.lightmap, $a.emissivemap, $a.bumpmap, $a.normalmap, $a.displacementmap, $a.fog, $a.lights, { emissive: { value: new or(0) } }]), vertexShader: Ja.meshlambert_vert, fragmentShader: Ja.meshlambert_frag }, phong: { uniforms: Hr([$a.common, $a.specularmap, $a.envmap, $a.aomap, $a.lightmap, $a.emissivemap, $a.bumpmap, $a.normalmap, $a.displacementmap, $a.fog, $a.lights, { emissive: { value: new or(0) }, specular: { value: new or(1118481) }, shininess: { value: 30 } }]), vertexShader: Ja.meshphong_vert, fragmentShader: Ja.meshphong_frag }, standard: { uniforms: Hr([$a.common, $a.envmap, $a.aomap, $a.lightmap, $a.emissivemap, $a.bumpmap, $a.normalmap, $a.displacementmap, $a.roughnessmap, $a.metalnessmap, $a.fog, $a.lights, { emissive: { value: new or(0) }, roughness: { value: 1 }, metalness: { value: 0 }, envMapIntensity: { value: 1 } }]), vertexShader: Ja.meshphysical_vert, fragmentShader: Ja.meshphysical_frag }, toon: { uniforms: Hr([$a.common, $a.aomap, $a.lightmap, $a.emissivemap, $a.bumpmap, $a.normalmap, $a.displacementmap, $a.gradientmap, $a.fog, $a.lights, { emissive: { value: new or(0) } }]), vertexShader: Ja.meshtoon_vert, fragmentShader: Ja.meshtoon_frag }, matcap: { uniforms: Hr([$a.common, $a.bumpmap, $a.normalmap, $a.displacementmap, $a.fog, { matcap: { value: null } }]), vertexShader: Ja.meshmatcap_vert, fragmentShader: Ja.meshmatcap_frag }, points: { uniforms: Hr([$a.points, $a.fog]), vertexShader: Ja.points_vert, fragmentShader: Ja.points_frag }, dashed: { uniforms: Hr([$a.common, $a.fog, { scale: { value: 1 }, dashSize: { value: 1 }, totalSize: { value: 2 } }]), vertexShader: Ja.linedashed_vert, fragmentShader: Ja.linedashed_frag }, depth: { uniforms: Hr([$a.common, $a.displacementmap]), vertexShader: Ja.depth_vert, fragmentShader: Ja.depth_frag }, normal: { uniforms: Hr([$a.common, $a.bumpmap, $a.normalmap, $a.displacementmap, { opacity: { value: 1 } }]), vertexShader: Ja.meshnormal_vert, fragmentShader: Ja.meshnormal_frag }, sprite: { uniforms: Hr([$a.sprite, $a.fog]), vertexShader: Ja.sprite_vert, fragmentShader: Ja.sprite_frag }, background: { uniforms: { uvTransform: { value: new vi() }, t2D: { value: null }, backgroundIntensity: { value: 1 } }, vertexShader: Ja.background_vert, fragmentShader: Ja.background_frag }, backgroundCube: { uniforms: { envMap: { value: null }, flipEnvMap: { value: -1 }, backgroundBlurriness: { value: 0 }, backgroundIntensity: { value: 1 }, backgroundRotation: { value: new vi() } }, vertexShader: Ja.backgroundCube_vert, fragmentShader: Ja.backgroundCube_frag }, cube: { uniforms: { tCube: { value: null }, tFlip: { value: -1 }, opacity: { value: 1 } }, vertexShader: Ja.cube_vert, fragmentShader: Ja.cube_frag }, equirect: { uniforms: { tEquirect: { value: null } }, vertexShader: Ja.equirect_vert, fragmentShader: Ja.equirect_frag }, distanceRGBA: { uniforms: Hr([$a.common, $a.displacementmap, { referencePosition: { value: new fi() }, nearDistance: { value: 1 }, farDistance: { value: 1e3 } }]), vertexShader: Ja.distanceRGBA_vert, fragmentShader: Ja.distanceRGBA_frag }, shadow: { uniforms: Hr([$a.lights, $a.fog, { color: { value: new or(0) }, opacity: { value: 1 } }]), vertexShader: Ja.shadow_vert, fragmentShader: Ja.shadow_frag } };
  ts.physical = { uniforms: Hr([ts.standard.uniforms, { clearcoat: { value: 0 }, clearcoatMap: { value: null }, clearcoatMapTransform: { value: new vi() }, clearcoatNormalMap: { value: null }, clearcoatNormalMapTransform: { value: new vi() }, clearcoatNormalScale: { value: new ui(1, 1) }, clearcoatRoughness: { value: 0 }, clearcoatRoughnessMap: { value: null }, clearcoatRoughnessMapTransform: { value: new vi() }, dispersion: { value: 0 }, iridescence: { value: 0 }, iridescenceMap: { value: null }, iridescenceMapTransform: { value: new vi() }, iridescenceIOR: { value: 1.3 }, iridescenceThicknessMinimum: { value: 100 }, iridescenceThicknessMaximum: { value: 400 }, iridescenceThicknessMap: { value: null }, iridescenceThicknessMapTransform: { value: new vi() }, sheen: { value: 0 }, sheenColor: { value: new or(0) }, sheenColorMap: { value: null }, sheenColorMapTransform: { value: new vi() }, sheenRoughness: { value: 1 }, sheenRoughnessMap: { value: null }, sheenRoughnessMapTransform: { value: new vi() }, transmission: { value: 0 }, transmissionMap: { value: null }, transmissionMapTransform: { value: new vi() }, transmissionSamplerSize: { value: new ui() }, transmissionSamplerMap: { value: null }, thickness: { value: 0 }, thicknessMap: { value: null }, thicknessMapTransform: { value: new vi() }, attenuationDistance: { value: 0 }, attenuationColor: { value: new or(0) }, specularColor: { value: new or(1, 1, 1) }, specularColorMap: { value: null }, specularColorMapTransform: { value: new vi() }, specularIntensity: { value: 1 }, specularIntensityMap: { value: null }, specularIntensityMapTransform: { value: new vi() }, anisotropyVector: { value: new ui() }, anisotropyMap: { value: null }, anisotropyMapTransform: { value: new vi() } }]), vertexShader: Ja.meshphysical_vert, fragmentShader: Ja.meshphysical_frag };
  var es = { r: 0, b: 0, g: 0 };
  var is = new wn();
  var ns = new mn();
  function rs(t2, e2, i2, n2, r2, a2, s2) {
    const o2 = new or(0);
    let l2, c2, h2 = true === a2 ? 0 : 1, d2 = null, u2 = 0, p2 = null;
    function f3(t3) {
      let n3 = true === t3.isScene ? t3.background : null;
      return n3 && n3.isTexture && (n3 = (t3.backgroundBlurriness > 0 ? i2 : e2).get(n3)), n3;
    }
    function m2(e3, i3) {
      e3.getRGB(es, Gr(t2)), n2.buffers.color.setClear(es.r, es.g, es.b, i3, s2);
    }
    return { getClearColor: function() {
      return o2;
    }, setClearColor: function(t3, e3 = 1) {
      o2.set(t3), h2 = e3, m2(o2, h2);
    }, getClearAlpha: function() {
      return h2;
    }, setClearAlpha: function(t3) {
      h2 = t3, m2(o2, h2);
    }, render: function(e3) {
      let i3 = false;
      const r3 = f3(e3);
      null === r3 ? m2(o2, h2) : r3 && r3.isColor && (m2(r3, 1), i3 = true);
      const a3 = t2.xr.getEnvironmentBlendMode();
      "additive" === a3 ? n2.buffers.color.setClear(0, 0, 0, 1, s2) : "alpha-blend" === a3 && n2.buffers.color.setClear(0, 0, 0, 0, s2), (t2.autoClear || i3) && (n2.buffers.depth.setTest(true), n2.buffers.depth.setMask(true), n2.buffers.color.setMask(true), t2.clear(t2.autoClearColor, t2.autoClearDepth, t2.autoClearStencil));
    }, addToRenderList: function(e3, i3) {
      const n3 = f3(i3);
      n3 && (n3.isCubeTexture || n3.mapping === Ot) ? (void 0 === c2 && (c2 = new Br(new kr(1, 1, 1), new Xr({ name: "BackgroundCubeMaterial", uniforms: Vr(ts.backgroundCube.uniforms), vertexShader: ts.backgroundCube.vertexShader, fragmentShader: ts.backgroundCube.fragmentShader, side: 1, depthTest: false, depthWrite: false, fog: false, allowOverride: false })), c2.geometry.deleteAttribute("normal"), c2.geometry.deleteAttribute("uv"), c2.onBeforeRender = function(t3, e4, i4) {
        this.matrixWorld.copyPosition(i4.matrixWorld);
      }, Object.defineProperty(c2.material, "envMap", { get: function() {
        return this.uniforms.envMap.value;
      } }), r2.update(c2)), is.copy(i3.backgroundRotation), is.x *= -1, is.y *= -1, is.z *= -1, n3.isCubeTexture && false === n3.isRenderTargetTexture && (is.y *= -1, is.z *= -1), c2.material.uniforms.envMap.value = n3, c2.material.uniforms.flipEnvMap.value = n3.isCubeTexture && false === n3.isRenderTargetTexture ? -1 : 1, c2.material.uniforms.backgroundBlurriness.value = i3.backgroundBlurriness, c2.material.uniforms.backgroundIntensity.value = i3.backgroundIntensity, c2.material.uniforms.backgroundRotation.value.setFromMatrix4(ns.makeRotationFromEuler(is)), c2.material.toneMapped = Ti.getTransfer(n3.colorSpace) !== He, (d2 !== n3 || u2 !== n3.version || p2 !== t2.toneMapping) && (c2.material.needsUpdate = true, d2 = n3, u2 = n3.version, p2 = t2.toneMapping), c2.layers.enableAll(), e3.unshift(c2, c2.geometry, c2.material, 0, 0, null)) : n3 && n3.isTexture && (void 0 === l2 && (l2 = new Br(new Da(2, 2), new Xr({ name: "BackgroundMaterial", uniforms: Vr(ts.background.uniforms), vertexShader: ts.background.vertexShader, fragmentShader: ts.background.fragmentShader, side: 0, depthTest: false, depthWrite: false, fog: false, allowOverride: false })), l2.geometry.deleteAttribute("normal"), Object.defineProperty(l2.material, "map", { get: function() {
        return this.uniforms.t2D.value;
      } }), r2.update(l2)), l2.material.uniforms.t2D.value = n3, l2.material.uniforms.backgroundIntensity.value = i3.backgroundIntensity, l2.material.toneMapped = Ti.getTransfer(n3.colorSpace) !== He, true === n3.matrixAutoUpdate && n3.updateMatrix(), l2.material.uniforms.uvTransform.value.copy(n3.matrix), (d2 !== n3 || u2 !== n3.version || p2 !== t2.toneMapping) && (l2.material.needsUpdate = true, d2 = n3, u2 = n3.version, p2 = t2.toneMapping), l2.layers.enableAll(), e3.unshift(l2, l2.geometry, l2.material, 0, 0, null));
    }, dispose: function() {
      void 0 !== c2 && (c2.geometry.dispose(), c2.material.dispose(), c2 = void 0), void 0 !== l2 && (l2.geometry.dispose(), l2.material.dispose(), l2 = void 0);
    } };
  }
  function as(t2, e2) {
    const i2 = t2.getParameter(t2.MAX_VERTEX_ATTRIBS), n2 = {}, r2 = c2(null);
    let a2 = r2, s2 = false;
    function o2(e3) {
      return t2.bindVertexArray(e3);
    }
    function l2(e3) {
      return t2.deleteVertexArray(e3);
    }
    function c2(t3) {
      const e3 = [], n3 = [], r3 = [];
      for (let a3 = 0; a3 < i2; a3++)
        e3[a3] = 0, n3[a3] = 0, r3[a3] = 0;
      return { geometry: null, program: null, wireframe: false, newAttributes: e3, enabledAttributes: n3, attributeDivisors: r3, object: t3, attributes: {}, index: null };
    }
    function h2() {
      const t3 = a2.newAttributes;
      for (let e3 = 0, i3 = t3.length; e3 < i3; e3++)
        t3[e3] = 0;
    }
    function d2(t3) {
      u2(t3, 0);
    }
    function u2(e3, i3) {
      const n3 = a2.enabledAttributes, r3 = a2.attributeDivisors;
      a2.newAttributes[e3] = 1, 0 === n3[e3] && (t2.enableVertexAttribArray(e3), n3[e3] = 1), r3[e3] !== i3 && (t2.vertexAttribDivisor(e3, i3), r3[e3] = i3);
    }
    function p2() {
      const e3 = a2.newAttributes, i3 = a2.enabledAttributes;
      for (let n3 = 0, r3 = i3.length; n3 < r3; n3++)
        i3[n3] !== e3[n3] && (t2.disableVertexAttribArray(n3), i3[n3] = 0);
    }
    function f3(e3, i3, n3, r3, a3, s3, o3) {
      true === o3 ? t2.vertexAttribIPointer(e3, i3, n3, a3, s3) : t2.vertexAttribPointer(e3, i3, n3, r3, a3, s3);
    }
    function m2() {
      g2(), s2 = true, a2 !== r2 && (a2 = r2, o2(a2.object));
    }
    function g2() {
      r2.geometry = null, r2.program = null, r2.wireframe = false;
    }
    return { setup: function(i3, r3, l3, m3, g3) {
      let v2 = false;
      const x2 = (function(e3, i4, r4) {
        const a3 = true === r4.wireframe;
        let s3 = n2[e3.id];
        void 0 === s3 && (s3 = {}, n2[e3.id] = s3);
        let o3 = s3[i4.id];
        void 0 === o3 && (o3 = {}, s3[i4.id] = o3);
        let l4 = o3[a3];
        return void 0 === l4 && (l4 = c2(t2.createVertexArray()), o3[a3] = l4), l4;
      })(m3, l3, r3);
      a2 !== x2 && (a2 = x2, o2(a2.object)), v2 = (function(t3, e3, i4, n3) {
        const r4 = a2.attributes, s3 = e3.attributes;
        let o3 = 0;
        const l4 = i4.getAttributes();
        for (const a3 in l4)
          if (l4[a3].location >= 0) {
            const e4 = r4[a3];
            let i5 = s3[a3];
            if (void 0 === i5 && ("instanceMatrix" === a3 && t3.instanceMatrix && (i5 = t3.instanceMatrix), "instanceColor" === a3 && t3.instanceColor && (i5 = t3.instanceColor)), void 0 === e4 || e4.attribute !== i5 || i5 && e4.data !== i5.data)
              return true;
            o3++;
          }
        return a2.attributesNum !== o3 || a2.index !== n3;
      })(i3, m3, l3, g3), v2 && (function(t3, e3, i4, n3) {
        const r4 = {}, s3 = e3.attributes;
        let o3 = 0;
        const l4 = i4.getAttributes();
        for (const a3 in l4)
          if (l4[a3].location >= 0) {
            let e4 = s3[a3];
            void 0 === e4 && ("instanceMatrix" === a3 && t3.instanceMatrix && (e4 = t3.instanceMatrix), "instanceColor" === a3 && t3.instanceColor && (e4 = t3.instanceColor));
            const i5 = {};
            i5.attribute = e4, e4 && e4.data && (i5.data = e4.data), r4[a3] = i5, o3++;
          }
        a2.attributes = r4, a2.attributesNum = o3, a2.index = n3;
      })(i3, m3, l3, g3), null !== g3 && e2.update(g3, t2.ELEMENT_ARRAY_BUFFER), (v2 || s2) && (s2 = false, (function(i4, n3, r4, a3) {
        h2();
        const s3 = a3.attributes, o3 = r4.getAttributes(), l4 = n3.defaultAttributeValues;
        for (const c3 in o3) {
          const n4 = o3[c3];
          if (n4.location >= 0) {
            let r5 = s3[c3];
            if (void 0 === r5 && ("instanceMatrix" === c3 && i4.instanceMatrix && (r5 = i4.instanceMatrix), "instanceColor" === c3 && i4.instanceColor && (r5 = i4.instanceColor)), void 0 !== r5) {
              const s4 = r5.normalized, o4 = r5.itemSize, l5 = e2.get(r5);
              if (void 0 === l5)
                continue;
              const c4 = l5.buffer, h3 = l5.type, p3 = l5.bytesPerElement, m4 = h3 === t2.INT || h3 === t2.UNSIGNED_INT || r5.gpuType === qt;
              if (r5.isInterleavedBufferAttribute) {
                const e3 = r5.data, l6 = e3.stride, g4 = r5.offset;
                if (e3.isInstancedInterleavedBuffer) {
                  for (let t3 = 0; t3 < n4.locationSize; t3++)
                    u2(n4.location + t3, e3.meshPerAttribute);
                  true !== i4.isInstancedMesh && void 0 === a3._maxInstanceCount && (a3._maxInstanceCount = e3.meshPerAttribute * e3.count);
                } else
                  for (let t3 = 0; t3 < n4.locationSize; t3++)
                    d2(n4.location + t3);
                t2.bindBuffer(t2.ARRAY_BUFFER, c4);
                for (let t3 = 0; t3 < n4.locationSize; t3++)
                  f3(n4.location + t3, o4 / n4.locationSize, h3, s4, l6 * p3, (g4 + o4 / n4.locationSize * t3) * p3, m4);
              } else {
                if (r5.isInstancedBufferAttribute) {
                  for (let t3 = 0; t3 < n4.locationSize; t3++)
                    u2(n4.location + t3, r5.meshPerAttribute);
                  true !== i4.isInstancedMesh && void 0 === a3._maxInstanceCount && (a3._maxInstanceCount = r5.meshPerAttribute * r5.count);
                } else
                  for (let t3 = 0; t3 < n4.locationSize; t3++)
                    d2(n4.location + t3);
                t2.bindBuffer(t2.ARRAY_BUFFER, c4);
                for (let t3 = 0; t3 < n4.locationSize; t3++)
                  f3(n4.location + t3, o4 / n4.locationSize, h3, s4, o4 * p3, o4 / n4.locationSize * t3 * p3, m4);
              }
            } else if (void 0 !== l4) {
              const e3 = l4[c3];
              if (void 0 !== e3)
                switch (e3.length) {
                  case 2:
                    t2.vertexAttrib2fv(n4.location, e3);
                    break;
                  case 3:
                    t2.vertexAttrib3fv(n4.location, e3);
                    break;
                  case 4:
                    t2.vertexAttrib4fv(n4.location, e3);
                    break;
                  default:
                    t2.vertexAttrib1fv(n4.location, e3);
                }
            }
          }
        }
        p2();
      })(i3, r3, l3, m3), null !== g3 && t2.bindBuffer(t2.ELEMENT_ARRAY_BUFFER, e2.get(g3).buffer));
    }, reset: m2, resetDefaultState: g2, dispose: function() {
      m2();
      for (const t3 in n2) {
        const e3 = n2[t3];
        for (const t4 in e3) {
          const i3 = e3[t4];
          for (const t5 in i3)
            l2(i3[t5].object), delete i3[t5];
          delete e3[t4];
        }
        delete n2[t3];
      }
    }, releaseStatesOfGeometry: function(t3) {
      if (void 0 === n2[t3.id])
        return;
      const e3 = n2[t3.id];
      for (const i3 in e3) {
        const t4 = e3[i3];
        for (const e4 in t4)
          l2(t4[e4].object), delete t4[e4];
        delete e3[i3];
      }
      delete n2[t3.id];
    }, releaseStatesOfProgram: function(t3) {
      for (const e3 in n2) {
        const i3 = n2[e3];
        if (void 0 === i3[t3.id])
          continue;
        const r3 = i3[t3.id];
        for (const t4 in r3)
          l2(r3[t4].object), delete r3[t4];
        delete i3[t3.id];
      }
    }, initAttributes: h2, enableAttribute: d2, disableUnusedAttributes: p2 };
  }
  function ss(t2, e2, i2) {
    let n2;
    function r2(e3, r3, a2) {
      0 !== a2 && (t2.drawArraysInstanced(n2, e3, r3, a2), i2.update(r3, n2, a2));
    }
    this.setMode = function(t3) {
      n2 = t3;
    }, this.render = function(e3, r3) {
      t2.drawArrays(n2, e3, r3), i2.update(r3, n2, 1);
    }, this.renderInstances = r2, this.renderMultiDraw = function(t3, r3, a2) {
      if (0 === a2)
        return;
      e2.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n2, t3, 0, r3, 0, a2);
      let s2 = 0;
      for (let e3 = 0; e3 < a2; e3++)
        s2 += r3[e3];
      i2.update(s2, n2, 1);
    }, this.renderMultiDrawInstances = function(t3, a2, s2, o2) {
      if (0 === s2)
        return;
      const l2 = e2.get("WEBGL_multi_draw");
      if (null === l2)
        for (let e3 = 0; e3 < t3.length; e3++)
          r2(t3[e3], a2[e3], o2[e3]);
      else {
        l2.multiDrawArraysInstancedWEBGL(n2, t3, 0, a2, 0, o2, 0, s2);
        let e3 = 0;
        for (let t4 = 0; t4 < s2; t4++)
          e3 += a2[t4] * o2[t4];
        i2.update(e3, n2, 1);
      }
    };
  }
  function os(t2, e2, i2, n2) {
    let r2;
    function a2(e3) {
      if ("highp" === e3) {
        if (t2.getShaderPrecisionFormat(t2.VERTEX_SHADER, t2.HIGH_FLOAT).precision > 0 && t2.getShaderPrecisionFormat(t2.FRAGMENT_SHADER, t2.HIGH_FLOAT).precision > 0)
          return "highp";
        e3 = "mediump";
      }
      return "mediump" === e3 && t2.getShaderPrecisionFormat(t2.VERTEX_SHADER, t2.MEDIUM_FLOAT).precision > 0 && t2.getShaderPrecisionFormat(t2.FRAGMENT_SHADER, t2.MEDIUM_FLOAT).precision > 0 ? "mediump" : "lowp";
    }
    let s2 = void 0 !== i2.precision ? i2.precision : "highp";
    const o2 = a2(s2);
    o2 !== s2 && (console.warn("THREE.WebGLRenderer:", s2, "not supported, using", o2, "instead."), s2 = o2);
    const l2 = true === i2.logarithmicDepthBuffer, c2 = true === i2.reversedDepthBuffer && e2.has("EXT_clip_control"), h2 = t2.getParameter(t2.MAX_TEXTURE_IMAGE_UNITS), d2 = t2.getParameter(t2.MAX_VERTEX_TEXTURE_IMAGE_UNITS);
    return { isWebGL2: true, getMaxAnisotropy: function() {
      if (void 0 !== r2)
        return r2;
      if (true === e2.has("EXT_texture_filter_anisotropic")) {
        const i3 = e2.get("EXT_texture_filter_anisotropic");
        r2 = t2.getParameter(i3.MAX_TEXTURE_MAX_ANISOTROPY_EXT);
      } else
        r2 = 0;
      return r2;
    }, getMaxPrecision: a2, textureFormatReadable: function(e3) {
      return !(e3 !== ee && n2.convert(e3) !== t2.getParameter(t2.IMPLEMENTATION_COLOR_READ_FORMAT));
    }, textureTypeReadable: function(i3) {
      const r3 = i3 === Qt && (e2.has("EXT_color_buffer_half_float") || e2.has("EXT_color_buffer_float"));
      return !(i3 !== jt && n2.convert(i3) !== t2.getParameter(t2.IMPLEMENTATION_COLOR_READ_TYPE) && i3 !== Zt && !r3);
    }, precision: s2, logarithmicDepthBuffer: l2, reversedDepthBuffer: c2, maxTextures: h2, maxVertexTextures: d2, maxTextureSize: t2.getParameter(t2.MAX_TEXTURE_SIZE), maxCubemapSize: t2.getParameter(t2.MAX_CUBE_MAP_TEXTURE_SIZE), maxAttributes: t2.getParameter(t2.MAX_VERTEX_ATTRIBS), maxVertexUniforms: t2.getParameter(t2.MAX_VERTEX_UNIFORM_VECTORS), maxVaryings: t2.getParameter(t2.MAX_VARYING_VECTORS), maxFragmentUniforms: t2.getParameter(t2.MAX_FRAGMENT_UNIFORM_VECTORS), vertexTextures: d2 > 0, maxSamples: t2.getParameter(t2.MAX_SAMPLES) };
  }
  function ls(t2) {
    const e2 = this;
    let i2 = null, n2 = 0, r2 = false, a2 = false;
    const s2 = new Ra(), o2 = new vi(), l2 = { value: null, needsUpdate: false };
    function c2(t3, i3, n3, r3) {
      const a3 = null !== t3 ? t3.length : 0;
      let c3 = null;
      if (0 !== a3) {
        if (c3 = l2.value, true !== r3 || null === c3) {
          const e3 = n3 + 4 * a3, r4 = i3.matrixWorldInverse;
          o2.getNormalMatrix(r4), (null === c3 || c3.length < e3) && (c3 = new Float32Array(e3));
          for (let i4 = 0, l3 = n3; i4 !== a3; ++i4, l3 += 4)
            s2.copy(t3[i4]).applyMatrix4(r4, o2), s2.normal.toArray(c3, l3), c3[l3 + 3] = s2.constant;
        }
        l2.value = c3, l2.needsUpdate = true;
      }
      return e2.numPlanes = a3, e2.numIntersection = 0, c3;
    }
    this.uniform = l2, this.numPlanes = 0, this.numIntersection = 0, this.init = function(t3, e3) {
      const i3 = 0 !== t3.length || e3 || 0 !== n2 || r2;
      return r2 = e3, n2 = t3.length, i3;
    }, this.beginShadows = function() {
      a2 = true, c2(null);
    }, this.endShadows = function() {
      a2 = false;
    }, this.setGlobalState = function(t3, e3) {
      i2 = c2(t3, e3, 0);
    }, this.setState = function(s3, o3, h2) {
      const d2 = s3.clippingPlanes, u2 = s3.clipIntersection, p2 = s3.clipShadows, f3 = t2.get(s3);
      if (!r2 || null === d2 || 0 === d2.length || a2 && !p2)
        a2 ? c2(null) : (l2.value !== i2 && (l2.value = i2, l2.needsUpdate = n2 > 0), e2.numPlanes = n2, e2.numIntersection = 0);
      else {
        const t3 = a2 ? 0 : n2, e3 = 4 * t3;
        let r3 = f3.clippingState || null;
        l2.value = r3, r3 = c2(d2, o3, e3, h2);
        for (let n3 = 0; n3 !== e3; ++n3)
          r3[n3] = i2[n3];
        f3.clippingState = r3, this.numIntersection = u2 ? this.numPlanes : 0, this.numPlanes += t3;
      }
    };
  }
  function cs(t2) {
    let e2 = /* @__PURE__ */ new WeakMap();
    function i2(t3, e3) {
      return 303 === e3 ? t3.mapping = Dt : 304 === e3 && (t3.mapping = Nt), t3;
    }
    function n2(t3) {
      const i3 = t3.target;
      i3.removeEventListener("dispose", n2);
      const r2 = e2.get(i3);
      void 0 !== r2 && (e2.delete(i3), r2.dispose());
    }
    return { get: function(r2) {
      if (r2 && r2.isTexture) {
        const a2 = r2.mapping;
        if (303 === a2 || 304 === a2) {
          if (e2.has(r2))
            return i2(e2.get(r2).texture, r2.mapping);
          {
            const a3 = r2.image;
            if (a3 && a3.height > 0) {
              const s2 = new ta(a3.height);
              return s2.fromEquirectangularTexture(t2, r2), e2.set(r2, s2), r2.addEventListener("dispose", n2), i2(s2.texture, r2.mapping);
            }
            return null;
          }
        }
      }
      return r2;
    }, dispose: function() {
      e2 = /* @__PURE__ */ new WeakMap();
    } };
  }
  var hs = [0.125, 0.215, 0.35, 0.446, 0.526, 0.582];
  var ds = new Ga();
  var us = new or();
  var ps = null;
  var fs = 0;
  var ms = 0;
  var gs = false;
  var vs = (1 + Math.sqrt(5)) / 2;
  var xs = 1 / vs;
  var ys = [new fi(-vs, xs, 0), new fi(vs, xs, 0), new fi(-xs, 0, vs), new fi(xs, 0, vs), new fi(0, vs, -xs), new fi(0, vs, xs), new fi(-1, 1, -1), new fi(1, 1, -1), new fi(-1, 1, 1), new fi(1, 1, 1)];
  var Ms = new fi();
  var _s = class {
    constructor(t2) {
      this._renderer = t2, this._pingPongRenderTarget = null, this._lodMax = 0, this._cubeSize = 0, this._lodPlanes = [], this._sizeLods = [], this._sigmas = [], this._blurMaterial = null, this._cubemapMaterial = null, this._equirectMaterial = null, this._compileMaterial(this._blurMaterial);
    }
    fromScene(t2, e2 = 0, i2 = 0.1, n2 = 100, r2 = {}) {
      const { size: a2 = 256, position: s2 = Ms } = r2;
      ps = this._renderer.getRenderTarget(), fs = this._renderer.getActiveCubeFace(), ms = this._renderer.getActiveMipmapLevel(), gs = this._renderer.xr.enabled, this._renderer.xr.enabled = false, this._setSize(a2);
      const o2 = this._allocateTargets();
      return o2.depthBuffer = true, this._sceneToCubeUV(t2, i2, n2, o2, s2), e2 > 0 && this._blur(o2, 0, 0, e2), this._applyPMREM(o2), this._cleanup(o2), o2;
    }
    fromEquirectangular(t2, e2 = null) {
      return this._fromTexture(t2, e2);
    }
    fromCubemap(t2, e2 = null) {
      return this._fromTexture(t2, e2);
    }
    compileCubemapShader() {
      null === this._cubemapMaterial && (this._cubemapMaterial = ws(), this._compileMaterial(this._cubemapMaterial));
    }
    compileEquirectangularShader() {
      null === this._equirectMaterial && (this._equirectMaterial = Es(), this._compileMaterial(this._equirectMaterial));
    }
    dispose() {
      this._dispose(), null !== this._cubemapMaterial && this._cubemapMaterial.dispose(), null !== this._equirectMaterial && this._equirectMaterial.dispose();
    }
    _setSize(t2) {
      this._lodMax = Math.floor(Math.log2(t2)), this._cubeSize = Math.pow(2, this._lodMax);
    }
    _dispose() {
      null !== this._blurMaterial && this._blurMaterial.dispose(), null !== this._pingPongRenderTarget && this._pingPongRenderTarget.dispose();
      for (let t2 = 0; t2 < this._lodPlanes.length; t2++)
        this._lodPlanes[t2].dispose();
    }
    _cleanup(t2) {
      this._renderer.setRenderTarget(ps, fs, ms), this._renderer.xr.enabled = gs, t2.scissorTest = false, bs(t2, 0, 0, t2.width, t2.height);
    }
    _fromTexture(t2, e2) {
      this._setSize(t2.mapping === Dt || t2.mapping === Nt ? 0 === t2.image.length ? 16 : t2.image[0].width || t2.image[0].image.width : t2.image.width / 4), ps = this._renderer.getRenderTarget(), fs = this._renderer.getActiveCubeFace(), ms = this._renderer.getActiveMipmapLevel(), gs = this._renderer.xr.enabled, this._renderer.xr.enabled = false;
      const i2 = e2 || this._allocateTargets();
      return this._textureToCubeUV(t2, i2), this._applyPMREM(i2), this._cleanup(i2), i2;
    }
    _allocateTargets() {
      const t2 = 3 * Math.max(this._cubeSize, 112), e2 = 4 * this._cubeSize, i2 = { magFilter: Gt, minFilter: Gt, generateMipmaps: false, type: Qt, format: ee, colorSpace: ke, depthBuffer: false }, n2 = Ss(t2, e2, i2);
      if (null === this._pingPongRenderTarget || this._pingPongRenderTarget.width !== t2 || this._pingPongRenderTarget.height !== e2) {
        null !== this._pingPongRenderTarget && this._dispose(), this._pingPongRenderTarget = Ss(t2, e2, i2);
        const { _lodMax: n3 } = this;
        ({ sizeLods: this._sizeLods, lodPlanes: this._lodPlanes, sigmas: this._sigmas } = (function(t3) {
          const e3 = [], i3 = [], n4 = [];
          let r2 = t3;
          const a2 = t3 - 4 + 1 + hs.length;
          for (let s2 = 0; s2 < a2; s2++) {
            const a3 = Math.pow(2, r2);
            i3.push(a3);
            let o2 = 1 / a3;
            s2 > t3 - 4 ? o2 = hs[s2 - t3 + 4 - 1] : 0 === s2 && (o2 = 0), n4.push(o2);
            const l2 = 1 / (a3 - 2), c2 = -l2, h2 = 1 + l2, d2 = [c2, c2, h2, c2, h2, h2, c2, c2, h2, h2, c2, h2], u2 = 6, p2 = 6, f3 = 3, m2 = 2, g2 = 1, v2 = new Float32Array(f3 * p2 * u2), x2 = new Float32Array(m2 * p2 * u2), y2 = new Float32Array(g2 * p2 * u2);
            for (let t4 = 0; t4 < u2; t4++) {
              const e4 = t4 % 3 * 2 / 3 - 1, i4 = t4 > 2 ? 0 : -1;
              v2.set([e4, i4, 0, e4 + 2 / 3, i4, 0, e4 + 2 / 3, i4 + 1, 0, e4, i4, 0, e4 + 2 / 3, i4 + 1, 0, e4, i4 + 1, 0], f3 * p2 * t4), x2.set(d2, m2 * p2 * t4), y2.set([t4, t4, t4, t4, t4, t4], g2 * p2 * t4);
            }
            const M2 = new Tr();
            M2.setAttribute("position", new mr(v2, f3)), M2.setAttribute("uv", new mr(x2, m2)), M2.setAttribute("faceIndex", new mr(y2, g2)), e3.push(M2), r2 > 4 && r2--;
          }
          return { lodPlanes: e3, sizeLods: i3, sigmas: n4 };
        })(n3)), this._blurMaterial = (function(t3, e3, i3) {
          const n4 = new Float32Array(20), r2 = new fi(0, 1, 0);
          return new Xr({ name: "SphericalGaussianBlur", defines: { n: 20, CUBEUV_TEXEL_WIDTH: 1 / e3, CUBEUV_TEXEL_HEIGHT: 1 / i3, CUBEUV_MAX_MIP: `${t3}.0` }, uniforms: { envMap: { value: null }, samples: { value: 1 }, weights: { value: n4 }, latitudinal: { value: false }, dTheta: { value: 0 }, mipInt: { value: 0 }, poleAxis: { value: r2 } }, vertexShader: "\n\n		precision mediump float;\n		precision mediump int;\n\n		attribute float faceIndex;\n\n		varying vec3 vOutputDirection;\n\n		// RH coordinate system; PMREM face-indexing convention\n		vec3 getDirection( vec2 uv, float face ) {\n\n			uv = 2.0 * uv - 1.0;\n\n			vec3 direction = vec3( uv, 1.0 );\n\n			if ( face == 0.0 ) {\n\n				direction = direction.zyx; // ( 1, v, u ) pos x\n\n			} else if ( face == 1.0 ) {\n\n				direction = direction.xzy;\n				direction.xz *= -1.0; // ( -u, 1, -v ) pos y\n\n			} else if ( face == 2.0 ) {\n\n				direction.x *= -1.0; // ( -u, v, 1 ) pos z\n\n			} else if ( face == 3.0 ) {\n\n				direction = direction.zyx;\n				direction.xz *= -1.0; // ( -1, v, -u ) neg x\n\n			} else if ( face == 4.0 ) {\n\n				direction = direction.xzy;\n				direction.xy *= -1.0; // ( -u, -1, v ) neg y\n\n			} else if ( face == 5.0 ) {\n\n				direction.z *= -1.0; // ( u, v, -1 ) neg z\n\n			}\n\n			return direction;\n\n		}\n\n		void main() {\n\n			vOutputDirection = getDirection( uv, faceIndex );\n			gl_Position = vec4( position, 1.0 );\n\n		}\n	", fragmentShader: "\n\n			precision mediump float;\n			precision mediump int;\n\n			varying vec3 vOutputDirection;\n\n			uniform sampler2D envMap;\n			uniform int samples;\n			uniform float weights[ n ];\n			uniform bool latitudinal;\n			uniform float dTheta;\n			uniform float mipInt;\n			uniform vec3 poleAxis;\n\n			#define ENVMAP_TYPE_CUBE_UV\n			#include <cube_uv_reflection_fragment>\n\n			vec3 getSample( float theta, vec3 axis ) {\n\n				float cosTheta = cos( theta );\n				// Rodrigues' axis-angle rotation\n				vec3 sampleDirection = vOutputDirection * cosTheta\n					+ cross( axis, vOutputDirection ) * sin( theta )\n					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );\n\n				return bilinearCubeUV( envMap, sampleDirection, mipInt );\n\n			}\n\n			void main() {\n\n				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );\n\n				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {\n\n					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );\n\n				}\n\n				axis = normalize( axis );\n\n				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );\n				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );\n\n				for ( int i = 1; i < n; i++ ) {\n\n					if ( i >= samples ) {\n\n						break;\n\n					}\n\n					float theta = dTheta * float( i );\n					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );\n					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );\n\n				}\n\n			}\n		", blending: 0, depthTest: false, depthWrite: false });
        })(n3, t2, e2);
      }
      return n2;
    }
    _compileMaterial(t2) {
      const e2 = new Br(this._lodPlanes[0], t2);
      this._renderer.compile(e2, ds);
    }
    _sceneToCubeUV(t2, e2, i2, n2, r2) {
      const a2 = new Zr(90, 1, e2, i2), s2 = [1, -1, 1, 1, 1, 1], o2 = [1, 1, 1, -1, -1, -1], l2 = this._renderer, c2 = l2.autoClear, h2 = l2.toneMapping;
      l2.getClearColor(us), l2.toneMapping = 0, l2.autoClear = false, l2.state.buffers.depth.getReversed() && (l2.setRenderTarget(n2), l2.clearDepth(), l2.setRenderTarget(null));
      const d2 = new dr({ name: "PMREM.Background", side: 1, depthWrite: false, depthTest: false }), u2 = new Br(new kr(), d2);
      let p2 = false;
      const f3 = t2.background;
      f3 ? f3.isColor && (d2.color.copy(f3), t2.background = null, p2 = true) : (d2.color.copy(us), p2 = true);
      for (let m2 = 0; m2 < 6; m2++) {
        const e3 = m2 % 3;
        0 === e3 ? (a2.up.set(0, s2[m2], 0), a2.position.set(r2.x, r2.y, r2.z), a2.lookAt(r2.x + o2[m2], r2.y, r2.z)) : 1 === e3 ? (a2.up.set(0, 0, s2[m2]), a2.position.set(r2.x, r2.y, r2.z), a2.lookAt(r2.x, r2.y + o2[m2], r2.z)) : (a2.up.set(0, s2[m2], 0), a2.position.set(r2.x, r2.y, r2.z), a2.lookAt(r2.x, r2.y, r2.z + o2[m2]));
        const i3 = this._cubeSize;
        bs(n2, e3 * i3, m2 > 2 ? i3 : 0, i3, i3), l2.setRenderTarget(n2), p2 && l2.render(u2, a2), l2.render(t2, a2);
      }
      u2.geometry.dispose(), u2.material.dispose(), l2.toneMapping = h2, l2.autoClear = c2, t2.background = f3;
    }
    _textureToCubeUV(t2, e2) {
      const i2 = this._renderer, n2 = t2.mapping === Dt || t2.mapping === Nt;
      n2 ? (null === this._cubemapMaterial && (this._cubemapMaterial = ws()), this._cubemapMaterial.uniforms.flipEnvMap.value = false === t2.isRenderTargetTexture ? -1 : 1) : null === this._equirectMaterial && (this._equirectMaterial = Es());
      const r2 = n2 ? this._cubemapMaterial : this._equirectMaterial, a2 = new Br(this._lodPlanes[0], r2);
      r2.uniforms.envMap.value = t2;
      const s2 = this._cubeSize;
      bs(e2, 0, 0, 3 * s2, 2 * s2), i2.setRenderTarget(e2), i2.render(a2, ds);
    }
    _applyPMREM(t2) {
      const e2 = this._renderer, i2 = e2.autoClear;
      e2.autoClear = false;
      const n2 = this._lodPlanes.length;
      for (let r2 = 1; r2 < n2; r2++) {
        const e3 = Math.sqrt(this._sigmas[r2] * this._sigmas[r2] - this._sigmas[r2 - 1] * this._sigmas[r2 - 1]);
        this._blur(t2, r2 - 1, r2, e3, ys[(n2 - r2 - 1) % ys.length]);
      }
      e2.autoClear = i2;
    }
    _blur(t2, e2, i2, n2, r2) {
      const a2 = this._pingPongRenderTarget;
      this._halfBlur(t2, a2, e2, i2, n2, "latitudinal", r2), this._halfBlur(a2, t2, i2, i2, n2, "longitudinal", r2);
    }
    _halfBlur(t2, e2, i2, n2, r2, a2, s2) {
      const o2 = this._renderer, l2 = this._blurMaterial;
      "latitudinal" !== a2 && "longitudinal" !== a2 && console.error("blur direction must be either latitudinal or longitudinal!");
      const c2 = new Br(this._lodPlanes[n2], l2), h2 = l2.uniforms, d2 = this._sizeLods[i2] - 1, u2 = isFinite(r2) ? Math.PI / (2 * d2) : 2 * Math.PI / 39, p2 = r2 / u2, f3 = isFinite(r2) ? 1 + Math.floor(3 * p2) : 20;
      f3 > 20 && console.warn(`sigmaRadians, ${r2}, is too large and will clip, as it requested ${f3} samples when the maximum is set to 20`);
      const m2 = [];
      let g2 = 0;
      for (let y2 = 0; y2 < 20; ++y2) {
        const t3 = y2 / p2, e3 = Math.exp(-t3 * t3 / 2);
        m2.push(e3), 0 === y2 ? g2 += e3 : y2 < f3 && (g2 += 2 * e3);
      }
      for (let y2 = 0; y2 < m2.length; y2++)
        m2[y2] = m2[y2] / g2;
      h2.envMap.value = t2.texture, h2.samples.value = f3, h2.weights.value = m2, h2.latitudinal.value = "latitudinal" === a2, s2 && (h2.poleAxis.value = s2);
      const { _lodMax: v2 } = this;
      h2.dTheta.value = u2, h2.mipInt.value = v2 - i2;
      const x2 = this._sizeLods[n2];
      bs(e2, 3 * x2 * (n2 > v2 - 4 ? n2 - v2 + 4 : 0), 4 * (this._cubeSize - x2), 3 * x2, 2 * x2), o2.setRenderTarget(e2), o2.render(c2, ds);
    }
  };
  function Ss(t2, e2, i2) {
    const n2 = new zi(t2, e2, i2);
    return n2.texture.mapping = Ot, n2.texture.name = "PMREM.cubeUv", n2.scissorTest = true, n2;
  }
  function bs(t2, e2, i2, n2, r2) {
    t2.viewport.set(e2, i2, n2, r2), t2.scissor.set(e2, i2, n2, r2);
  }
  function Es() {
    return new Xr({ name: "EquirectangularToCubeUV", uniforms: { envMap: { value: null } }, vertexShader: "\n\n		precision mediump float;\n		precision mediump int;\n\n		attribute float faceIndex;\n\n		varying vec3 vOutputDirection;\n\n		// RH coordinate system; PMREM face-indexing convention\n		vec3 getDirection( vec2 uv, float face ) {\n\n			uv = 2.0 * uv - 1.0;\n\n			vec3 direction = vec3( uv, 1.0 );\n\n			if ( face == 0.0 ) {\n\n				direction = direction.zyx; // ( 1, v, u ) pos x\n\n			} else if ( face == 1.0 ) {\n\n				direction = direction.xzy;\n				direction.xz *= -1.0; // ( -u, 1, -v ) pos y\n\n			} else if ( face == 2.0 ) {\n\n				direction.x *= -1.0; // ( -u, v, 1 ) pos z\n\n			} else if ( face == 3.0 ) {\n\n				direction = direction.zyx;\n				direction.xz *= -1.0; // ( -1, v, -u ) neg x\n\n			} else if ( face == 4.0 ) {\n\n				direction = direction.xzy;\n				direction.xy *= -1.0; // ( -u, -1, v ) neg y\n\n			} else if ( face == 5.0 ) {\n\n				direction.z *= -1.0; // ( u, v, -1 ) neg z\n\n			}\n\n			return direction;\n\n		}\n\n		void main() {\n\n			vOutputDirection = getDirection( uv, faceIndex );\n			gl_Position = vec4( position, 1.0 );\n\n		}\n	", fragmentShader: "\n\n			precision mediump float;\n			precision mediump int;\n\n			varying vec3 vOutputDirection;\n\n			uniform sampler2D envMap;\n\n			#include <common>\n\n			void main() {\n\n				vec3 outputDirection = normalize( vOutputDirection );\n				vec2 uv = equirectUv( outputDirection );\n\n				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );\n\n			}\n		", blending: 0, depthTest: false, depthWrite: false });
  }
  function ws() {
    return new Xr({ name: "CubemapToCubeUV", uniforms: { envMap: { value: null }, flipEnvMap: { value: -1 } }, vertexShader: "\n\n		precision mediump float;\n		precision mediump int;\n\n		attribute float faceIndex;\n\n		varying vec3 vOutputDirection;\n\n		// RH coordinate system; PMREM face-indexing convention\n		vec3 getDirection( vec2 uv, float face ) {\n\n			uv = 2.0 * uv - 1.0;\n\n			vec3 direction = vec3( uv, 1.0 );\n\n			if ( face == 0.0 ) {\n\n				direction = direction.zyx; // ( 1, v, u ) pos x\n\n			} else if ( face == 1.0 ) {\n\n				direction = direction.xzy;\n				direction.xz *= -1.0; // ( -u, 1, -v ) pos y\n\n			} else if ( face == 2.0 ) {\n\n				direction.x *= -1.0; // ( -u, v, 1 ) pos z\n\n			} else if ( face == 3.0 ) {\n\n				direction = direction.zyx;\n				direction.xz *= -1.0; // ( -1, v, -u ) neg x\n\n			} else if ( face == 4.0 ) {\n\n				direction = direction.xzy;\n				direction.xy *= -1.0; // ( -u, -1, v ) neg y\n\n			} else if ( face == 5.0 ) {\n\n				direction.z *= -1.0; // ( u, v, -1 ) neg z\n\n			}\n\n			return direction;\n\n		}\n\n		void main() {\n\n			vOutputDirection = getDirection( uv, faceIndex );\n			gl_Position = vec4( position, 1.0 );\n\n		}\n	", fragmentShader: "\n\n			precision mediump float;\n			precision mediump int;\n\n			uniform float flipEnvMap;\n\n			varying vec3 vOutputDirection;\n\n			uniform samplerCube envMap;\n\n			void main() {\n\n				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );\n\n			}\n		", blending: 0, depthTest: false, depthWrite: false });
  }
  function Ts(t2) {
    let e2 = /* @__PURE__ */ new WeakMap(), i2 = null;
    function n2(t3) {
      const i3 = t3.target;
      i3.removeEventListener("dispose", n2);
      const r2 = e2.get(i3);
      void 0 !== r2 && (e2.delete(i3), r2.dispose());
    }
    return { get: function(r2) {
      if (r2 && r2.isTexture) {
        const a2 = r2.mapping, s2 = 303 === a2 || 304 === a2, o2 = a2 === Dt || a2 === Nt;
        if (s2 || o2) {
          let a3 = e2.get(r2);
          if (r2.isRenderTargetTexture && r2.pmremVersion !== (void 0 !== a3 ? a3.texture.pmremVersion : 0))
            return null === i2 && (i2 = new _s(t2)), a3 = s2 ? i2.fromEquirectangular(r2, a3) : i2.fromCubemap(r2, a3), a3.texture.pmremVersion = r2.pmremVersion, e2.set(r2, a3), a3.texture;
          if (void 0 !== a3)
            return a3.texture;
          {
            const l2 = r2.image;
            return s2 && l2 && l2.height > 0 || o2 && l2 && (function(t3) {
              let e3 = 0;
              for (let i3 = 0; i3 < 6; i3++)
                void 0 !== t3[i3] && e3++;
              return 6 === e3;
            })(l2) ? (null === i2 && (i2 = new _s(t2)), a3 = s2 ? i2.fromEquirectangular(r2) : i2.fromCubemap(r2), a3.texture.pmremVersion = r2.pmremVersion, e2.set(r2, a3), r2.addEventListener("dispose", n2), a3.texture) : null;
          }
        }
      }
      return r2;
    }, dispose: function() {
      e2 = /* @__PURE__ */ new WeakMap(), null !== i2 && (i2.dispose(), i2 = null);
    } };
  }
  function As(t2) {
    const e2 = {};
    function i2(i3) {
      if (void 0 !== e2[i3])
        return e2[i3];
      let n2;
      switch (i3) {
        case "WEBGL_depth_texture":
          n2 = t2.getExtension("WEBGL_depth_texture") || t2.getExtension("MOZ_WEBGL_depth_texture") || t2.getExtension("WEBKIT_WEBGL_depth_texture");
          break;
        case "EXT_texture_filter_anisotropic":
          n2 = t2.getExtension("EXT_texture_filter_anisotropic") || t2.getExtension("MOZ_EXT_texture_filter_anisotropic") || t2.getExtension("WEBKIT_EXT_texture_filter_anisotropic");
          break;
        case "WEBGL_compressed_texture_s3tc":
          n2 = t2.getExtension("WEBGL_compressed_texture_s3tc") || t2.getExtension("MOZ_WEBGL_compressed_texture_s3tc") || t2.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");
          break;
        case "WEBGL_compressed_texture_pvrtc":
          n2 = t2.getExtension("WEBGL_compressed_texture_pvrtc") || t2.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");
          break;
        default:
          n2 = t2.getExtension(i3);
      }
      return e2[i3] = n2, n2;
    }
    return { has: function(t3) {
      return null !== i2(t3);
    }, init: function() {
      i2("EXT_color_buffer_float"), i2("WEBGL_clip_cull_distance"), i2("OES_texture_float_linear"), i2("EXT_color_buffer_half_float"), i2("WEBGL_multisampled_render_to_texture"), i2("WEBGL_render_shared_exponent");
    }, get: function(t3) {
      const e3 = i2(t3);
      return null === e3 && bi("THREE.WebGLRenderer: " + t3 + " extension not supported."), e3;
    } };
  }
  function Rs(t2, e2, i2, n2) {
    const r2 = {}, a2 = /* @__PURE__ */ new WeakMap();
    function s2(t3) {
      const o3 = t3.target;
      null !== o3.index && e2.remove(o3.index);
      for (const i3 in o3.attributes)
        e2.remove(o3.attributes[i3]);
      o3.removeEventListener("dispose", s2), delete r2[o3.id];
      const l2 = a2.get(o3);
      l2 && (e2.remove(l2), a2.delete(o3)), n2.releaseStatesOfGeometry(o3), true === o3.isInstancedBufferGeometry && delete o3._maxInstanceCount, i2.memory.geometries--;
    }
    function o2(t3) {
      const i3 = [], n3 = t3.index, r3 = t3.attributes.position;
      let s3 = 0;
      if (null !== n3) {
        const t4 = n3.array;
        s3 = n3.version;
        for (let e3 = 0, n4 = t4.length; e3 < n4; e3 += 3) {
          const n5 = t4[e3 + 0], r4 = t4[e3 + 1], a3 = t4[e3 + 2];
          i3.push(n5, r4, r4, a3, a3, n5);
        }
      } else {
        if (void 0 === r3)
          return;
        s3 = r3.version;
        for (let t4 = 0, e3 = r3.array.length / 3 - 1; t4 < e3; t4 += 3) {
          const e4 = t4 + 0, n4 = t4 + 1, r4 = t4 + 2;
          i3.push(e4, n4, n4, r4, r4, e4);
        }
      }
      const o3 = new (yi(i3) ? vr : gr)(i3, 1);
      o3.version = s3;
      const l2 = a2.get(t3);
      l2 && e2.remove(l2), a2.set(t3, o3);
    }
    return { get: function(t3, e3) {
      return true === r2[e3.id] || (e3.addEventListener("dispose", s2), r2[e3.id] = true, i2.memory.geometries++), e3;
    }, update: function(i3) {
      const n3 = i3.attributes;
      for (const r3 in n3)
        e2.update(n3[r3], t2.ARRAY_BUFFER);
    }, getWireframeAttribute: function(t3) {
      const e3 = a2.get(t3);
      if (e3) {
        const i3 = t3.index;
        null !== i3 && e3.version < i3.version && o2(t3);
      } else
        o2(t3);
      return a2.get(t3);
    } };
  }
  function Cs(t2, e2, i2) {
    let n2, r2, a2;
    function s2(e3, s3, o2) {
      0 !== o2 && (t2.drawElementsInstanced(n2, s3, r2, e3 * a2, o2), i2.update(s3, n2, o2));
    }
    this.setMode = function(t3) {
      n2 = t3;
    }, this.setIndex = function(t3) {
      r2 = t3.type, a2 = t3.bytesPerElement;
    }, this.render = function(e3, s3) {
      t2.drawElements(n2, s3, r2, e3 * a2), i2.update(s3, n2, 1);
    }, this.renderInstances = s2, this.renderMultiDraw = function(t3, a3, s3) {
      if (0 === s3)
        return;
      e2.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n2, a3, 0, r2, t3, 0, s3);
      let o2 = 0;
      for (let e3 = 0; e3 < s3; e3++)
        o2 += a3[e3];
      i2.update(o2, n2, 1);
    }, this.renderMultiDrawInstances = function(t3, o2, l2, c2) {
      if (0 === l2)
        return;
      const h2 = e2.get("WEBGL_multi_draw");
      if (null === h2)
        for (let e3 = 0; e3 < t3.length; e3++)
          s2(t3[e3] / a2, o2[e3], c2[e3]);
      else {
        h2.multiDrawElementsInstancedWEBGL(n2, o2, 0, r2, t3, 0, c2, 0, l2);
        let e3 = 0;
        for (let t4 = 0; t4 < l2; t4++)
          e3 += o2[t4] * c2[t4];
        i2.update(e3, n2, 1);
      }
    };
  }
  function Ps(t2) {
    const e2 = { frame: 0, calls: 0, triangles: 0, points: 0, lines: 0 };
    return { memory: { geometries: 0, textures: 0 }, render: e2, programs: null, autoReset: true, reset: function() {
      e2.calls = 0, e2.triangles = 0, e2.points = 0, e2.lines = 0;
    }, update: function(i2, n2, r2) {
      switch (e2.calls++, n2) {
        case t2.TRIANGLES:
          e2.triangles += r2 * (i2 / 3);
          break;
        case t2.LINES:
          e2.lines += r2 * (i2 / 2);
          break;
        case t2.LINE_STRIP:
          e2.lines += r2 * (i2 - 1);
          break;
        case t2.LINE_LOOP:
          e2.lines += r2 * i2;
          break;
        case t2.POINTS:
          e2.points += r2 * i2;
          break;
        default:
          console.error("THREE.WebGLInfo: Unknown draw mode:", n2);
      }
    } };
  }
  function Ls(t2, e2, i2) {
    const n2 = /* @__PURE__ */ new WeakMap(), r2 = new Fi();
    return { update: function(a2, s2, o2) {
      const l2 = a2.morphTargetInfluences, c2 = s2.morphAttributes.position || s2.morphAttributes.normal || s2.morphAttributes.color, h2 = void 0 !== c2 ? c2.length : 0;
      let d2 = n2.get(s2);
      if (void 0 === d2 || d2.count !== h2) {
        let t3 = function() {
          v2.dispose(), n2.delete(s2), s2.removeEventListener("dispose", t3);
        };
        void 0 !== d2 && d2.texture.dispose();
        const i3 = void 0 !== s2.morphAttributes.position, a3 = void 0 !== s2.morphAttributes.normal, o3 = void 0 !== s2.morphAttributes.color, l3 = s2.morphAttributes.position || [], c3 = s2.morphAttributes.normal || [], u2 = s2.morphAttributes.color || [];
        let p2 = 0;
        true === i3 && (p2 = 1), true === a3 && (p2 = 2), true === o3 && (p2 = 3);
        let f3 = s2.attributes.position.count * p2, m2 = 1;
        f3 > e2.maxTextureSize && (m2 = Math.ceil(f3 / e2.maxTextureSize), f3 = e2.maxTextureSize);
        const g2 = new Float32Array(f3 * m2 * 4 * h2), v2 = new ki(g2, f3, m2, h2);
        v2.type = Zt, v2.needsUpdate = true;
        const x2 = 4 * p2;
        for (let e3 = 0; e3 < h2; e3++) {
          const t4 = l3[e3], n3 = c3[e3], s3 = u2[e3], h3 = f3 * m2 * 4 * e3;
          for (let e4 = 0; e4 < t4.count; e4++) {
            const l4 = e4 * x2;
            true === i3 && (r2.fromBufferAttribute(t4, e4), g2[h3 + l4 + 0] = r2.x, g2[h3 + l4 + 1] = r2.y, g2[h3 + l4 + 2] = r2.z, g2[h3 + l4 + 3] = 0), true === a3 && (r2.fromBufferAttribute(n3, e4), g2[h3 + l4 + 4] = r2.x, g2[h3 + l4 + 5] = r2.y, g2[h3 + l4 + 6] = r2.z, g2[h3 + l4 + 7] = 0), true === o3 && (r2.fromBufferAttribute(s3, e4), g2[h3 + l4 + 8] = r2.x, g2[h3 + l4 + 9] = r2.y, g2[h3 + l4 + 10] = r2.z, g2[h3 + l4 + 11] = 4 === s3.itemSize ? r2.w : 1);
          }
        }
        d2 = { count: h2, texture: v2, size: new ui(f3, m2) }, n2.set(s2, d2), s2.addEventListener("dispose", t3);
      }
      if (true === a2.isInstancedMesh && null !== a2.morphTexture)
        o2.getUniforms().setValue(t2, "morphTexture", a2.morphTexture, i2);
      else {
        let e3 = 0;
        for (let t3 = 0; t3 < l2.length; t3++)
          e3 += l2[t3];
        const i3 = s2.morphTargetsRelative ? 1 : 1 - e3;
        o2.getUniforms().setValue(t2, "morphTargetBaseInfluence", i3), o2.getUniforms().setValue(t2, "morphTargetInfluences", l2);
      }
      o2.getUniforms().setValue(t2, "morphTargetsTexture", d2.texture, i2), o2.getUniforms().setValue(t2, "morphTargetsTextureSize", d2.size);
    } };
  }
  function Is(t2, e2, i2, n2) {
    let r2 = /* @__PURE__ */ new WeakMap();
    function a2(t3) {
      const e3 = t3.target;
      e3.removeEventListener("dispose", a2), i2.remove(e3.instanceMatrix), null !== e3.instanceColor && i2.remove(e3.instanceColor);
    }
    return { update: function(s2) {
      const o2 = n2.render.frame, l2 = e2.get(s2, s2.geometry);
      if (r2.get(l2) !== o2 && (e2.update(l2), r2.set(l2, o2)), s2.isInstancedMesh && (false === s2.hasEventListener("dispose", a2) && s2.addEventListener("dispose", a2), r2.get(s2) !== o2 && (i2.update(s2.instanceMatrix, t2.ARRAY_BUFFER), null !== s2.instanceColor && i2.update(s2.instanceColor, t2.ARRAY_BUFFER), r2.set(s2, o2))), s2.isSkinnedMesh) {
        const t3 = s2.skeleton;
        r2.get(t3) !== o2 && (t3.update(), r2.set(t3, o2));
      }
      return l2;
    }, dispose: function() {
      r2 = /* @__PURE__ */ new WeakMap();
    } };
  }
  var Us = new Oi();
  var Ds = new Ua(1, 1);
  var Ns = new ki();
  var Os = new class extends Oi {
    constructor(t2 = null, e2 = 1, i2 = 1, n2 = 1) {
      super(null), this.isData3DTexture = true, this.image = { data: t2, width: e2, height: i2, depth: n2 }, this.magFilter = kt, this.minFilter = kt, this.wrapR = Bt, this.generateMipmaps = false, this.flipY = false, this.unpackAlignment = 1;
    }
  }();
  var Fs = new $r();
  var Bs = [];
  var zs = [];
  var ks = new Float32Array(16);
  var Vs = new Float32Array(9);
  var Hs = new Float32Array(4);
  function Gs(t2, e2, i2) {
    const n2 = t2[0];
    if (n2 <= 0 || n2 > 0)
      return t2;
    const r2 = e2 * i2;
    let a2 = Bs[r2];
    if (void 0 === a2 && (a2 = new Float32Array(r2), Bs[r2] = a2), 0 !== e2) {
      n2.toArray(a2, 0);
      for (let n3 = 1, r3 = 0; n3 !== e2; ++n3)
        r3 += i2, t2[n3].toArray(a2, r3);
    }
    return a2;
  }
  function Ws(t2, e2) {
    if (t2.length !== e2.length)
      return false;
    for (let i2 = 0, n2 = t2.length; i2 < n2; i2++)
      if (t2[i2] !== e2[i2])
        return false;
    return true;
  }
  function Xs(t2, e2) {
    for (let i2 = 0, n2 = e2.length; i2 < n2; i2++)
      t2[i2] = e2[i2];
  }
  function js(t2, e2) {
    let i2 = zs[e2];
    void 0 === i2 && (i2 = new Int32Array(e2), zs[e2] = i2);
    for (let n2 = 0; n2 !== e2; ++n2)
      i2[n2] = t2.allocateTextureUnit();
    return i2;
  }
  function Ys(t2, e2) {
    const i2 = this.cache;
    i2[0] !== e2 && (t2.uniform1f(this.addr, e2), i2[0] = e2);
  }
  function qs(t2, e2) {
    const i2 = this.cache;
    if (void 0 !== e2.x)
      (i2[0] !== e2.x || i2[1] !== e2.y) && (t2.uniform2f(this.addr, e2.x, e2.y), i2[0] = e2.x, i2[1] = e2.y);
    else {
      if (Ws(i2, e2))
        return;
      t2.uniform2fv(this.addr, e2), Xs(i2, e2);
    }
  }
  function Ks(t2, e2) {
    const i2 = this.cache;
    if (void 0 !== e2.x)
      (i2[0] !== e2.x || i2[1] !== e2.y || i2[2] !== e2.z) && (t2.uniform3f(this.addr, e2.x, e2.y, e2.z), i2[0] = e2.x, i2[1] = e2.y, i2[2] = e2.z);
    else if (void 0 !== e2.r)
      (i2[0] !== e2.r || i2[1] !== e2.g || i2[2] !== e2.b) && (t2.uniform3f(this.addr, e2.r, e2.g, e2.b), i2[0] = e2.r, i2[1] = e2.g, i2[2] = e2.b);
    else {
      if (Ws(i2, e2))
        return;
      t2.uniform3fv(this.addr, e2), Xs(i2, e2);
    }
  }
  function Zs(t2, e2) {
    const i2 = this.cache;
    if (void 0 !== e2.x)
      (i2[0] !== e2.x || i2[1] !== e2.y || i2[2] !== e2.z || i2[3] !== e2.w) && (t2.uniform4f(this.addr, e2.x, e2.y, e2.z, e2.w), i2[0] = e2.x, i2[1] = e2.y, i2[2] = e2.z, i2[3] = e2.w);
    else {
      if (Ws(i2, e2))
        return;
      t2.uniform4fv(this.addr, e2), Xs(i2, e2);
    }
  }
  function Qs(t2, e2) {
    const i2 = this.cache, n2 = e2.elements;
    if (void 0 === n2) {
      if (Ws(i2, e2))
        return;
      t2.uniformMatrix2fv(this.addr, false, e2), Xs(i2, e2);
    } else {
      if (Ws(i2, n2))
        return;
      Hs.set(n2), t2.uniformMatrix2fv(this.addr, false, Hs), Xs(i2, n2);
    }
  }
  function Js(t2, e2) {
    const i2 = this.cache, n2 = e2.elements;
    if (void 0 === n2) {
      if (Ws(i2, e2))
        return;
      t2.uniformMatrix3fv(this.addr, false, e2), Xs(i2, e2);
    } else {
      if (Ws(i2, n2))
        return;
      Vs.set(n2), t2.uniformMatrix3fv(this.addr, false, Vs), Xs(i2, n2);
    }
  }
  function $s(t2, e2) {
    const i2 = this.cache, n2 = e2.elements;
    if (void 0 === n2) {
      if (Ws(i2, e2))
        return;
      t2.uniformMatrix4fv(this.addr, false, e2), Xs(i2, e2);
    } else {
      if (Ws(i2, n2))
        return;
      ks.set(n2), t2.uniformMatrix4fv(this.addr, false, ks), Xs(i2, n2);
    }
  }
  function to(t2, e2) {
    const i2 = this.cache;
    i2[0] !== e2 && (t2.uniform1i(this.addr, e2), i2[0] = e2);
  }
  function eo(t2, e2) {
    const i2 = this.cache;
    if (void 0 !== e2.x)
      (i2[0] !== e2.x || i2[1] !== e2.y) && (t2.uniform2i(this.addr, e2.x, e2.y), i2[0] = e2.x, i2[1] = e2.y);
    else {
      if (Ws(i2, e2))
        return;
      t2.uniform2iv(this.addr, e2), Xs(i2, e2);
    }
  }
  function io(t2, e2) {
    const i2 = this.cache;
    if (void 0 !== e2.x)
      (i2[0] !== e2.x || i2[1] !== e2.y || i2[2] !== e2.z) && (t2.uniform3i(this.addr, e2.x, e2.y, e2.z), i2[0] = e2.x, i2[1] = e2.y, i2[2] = e2.z);
    else {
      if (Ws(i2, e2))
        return;
      t2.uniform3iv(this.addr, e2), Xs(i2, e2);
    }
  }
  function no(t2, e2) {
    const i2 = this.cache;
    if (void 0 !== e2.x)
      (i2[0] !== e2.x || i2[1] !== e2.y || i2[2] !== e2.z || i2[3] !== e2.w) && (t2.uniform4i(this.addr, e2.x, e2.y, e2.z, e2.w), i2[0] = e2.x, i2[1] = e2.y, i2[2] = e2.z, i2[3] = e2.w);
    else {
      if (Ws(i2, e2))
        return;
      t2.uniform4iv(this.addr, e2), Xs(i2, e2);
    }
  }
  function ro(t2, e2) {
    const i2 = this.cache;
    i2[0] !== e2 && (t2.uniform1ui(this.addr, e2), i2[0] = e2);
  }
  function ao(t2, e2) {
    const i2 = this.cache;
    if (void 0 !== e2.x)
      (i2[0] !== e2.x || i2[1] !== e2.y) && (t2.uniform2ui(this.addr, e2.x, e2.y), i2[0] = e2.x, i2[1] = e2.y);
    else {
      if (Ws(i2, e2))
        return;
      t2.uniform2uiv(this.addr, e2), Xs(i2, e2);
    }
  }
  function so(t2, e2) {
    const i2 = this.cache;
    if (void 0 !== e2.x)
      (i2[0] !== e2.x || i2[1] !== e2.y || i2[2] !== e2.z) && (t2.uniform3ui(this.addr, e2.x, e2.y, e2.z), i2[0] = e2.x, i2[1] = e2.y, i2[2] = e2.z);
    else {
      if (Ws(i2, e2))
        return;
      t2.uniform3uiv(this.addr, e2), Xs(i2, e2);
    }
  }
  function oo(t2, e2) {
    const i2 = this.cache;
    if (void 0 !== e2.x)
      (i2[0] !== e2.x || i2[1] !== e2.y || i2[2] !== e2.z || i2[3] !== e2.w) && (t2.uniform4ui(this.addr, e2.x, e2.y, e2.z, e2.w), i2[0] = e2.x, i2[1] = e2.y, i2[2] = e2.z, i2[3] = e2.w);
    else {
      if (Ws(i2, e2))
        return;
      t2.uniform4uiv(this.addr, e2), Xs(i2, e2);
    }
  }
  function lo(t2, e2, i2) {
    const n2 = this.cache, r2 = i2.allocateTextureUnit();
    let a2;
    n2[0] !== r2 && (t2.uniform1i(this.addr, r2), n2[0] = r2), this.type === t2.SAMPLER_2D_SHADOW ? (Ds.compareFunction = 515, a2 = Ds) : a2 = Us, i2.setTexture2D(e2 || a2, r2);
  }
  function co(t2, e2, i2) {
    const n2 = this.cache, r2 = i2.allocateTextureUnit();
    n2[0] !== r2 && (t2.uniform1i(this.addr, r2), n2[0] = r2), i2.setTexture3D(e2 || Os, r2);
  }
  function ho(t2, e2, i2) {
    const n2 = this.cache, r2 = i2.allocateTextureUnit();
    n2[0] !== r2 && (t2.uniform1i(this.addr, r2), n2[0] = r2), i2.setTextureCube(e2 || Fs, r2);
  }
  function uo(t2, e2, i2) {
    const n2 = this.cache, r2 = i2.allocateTextureUnit();
    n2[0] !== r2 && (t2.uniform1i(this.addr, r2), n2[0] = r2), i2.setTexture2DArray(e2 || Ns, r2);
  }
  function po(t2, e2) {
    t2.uniform1fv(this.addr, e2);
  }
  function fo(t2, e2) {
    const i2 = Gs(e2, this.size, 2);
    t2.uniform2fv(this.addr, i2);
  }
  function mo(t2, e2) {
    const i2 = Gs(e2, this.size, 3);
    t2.uniform3fv(this.addr, i2);
  }
  function go(t2, e2) {
    const i2 = Gs(e2, this.size, 4);
    t2.uniform4fv(this.addr, i2);
  }
  function vo(t2, e2) {
    const i2 = Gs(e2, this.size, 4);
    t2.uniformMatrix2fv(this.addr, false, i2);
  }
  function xo(t2, e2) {
    const i2 = Gs(e2, this.size, 9);
    t2.uniformMatrix3fv(this.addr, false, i2);
  }
  function yo(t2, e2) {
    const i2 = Gs(e2, this.size, 16);
    t2.uniformMatrix4fv(this.addr, false, i2);
  }
  function Mo(t2, e2) {
    t2.uniform1iv(this.addr, e2);
  }
  function _o(t2, e2) {
    t2.uniform2iv(this.addr, e2);
  }
  function So(t2, e2) {
    t2.uniform3iv(this.addr, e2);
  }
  function bo(t2, e2) {
    t2.uniform4iv(this.addr, e2);
  }
  function Eo(t2, e2) {
    t2.uniform1uiv(this.addr, e2);
  }
  function wo(t2, e2) {
    t2.uniform2uiv(this.addr, e2);
  }
  function To(t2, e2) {
    t2.uniform3uiv(this.addr, e2);
  }
  function Ao(t2, e2) {
    t2.uniform4uiv(this.addr, e2);
  }
  function Ro(t2, e2, i2) {
    const n2 = this.cache, r2 = e2.length, a2 = js(i2, r2);
    Ws(n2, a2) || (t2.uniform1iv(this.addr, a2), Xs(n2, a2));
    for (let s2 = 0; s2 !== r2; ++s2)
      i2.setTexture2D(e2[s2] || Us, a2[s2]);
  }
  function Co(t2, e2, i2) {
    const n2 = this.cache, r2 = e2.length, a2 = js(i2, r2);
    Ws(n2, a2) || (t2.uniform1iv(this.addr, a2), Xs(n2, a2));
    for (let s2 = 0; s2 !== r2; ++s2)
      i2.setTexture3D(e2[s2] || Os, a2[s2]);
  }
  function Po(t2, e2, i2) {
    const n2 = this.cache, r2 = e2.length, a2 = js(i2, r2);
    Ws(n2, a2) || (t2.uniform1iv(this.addr, a2), Xs(n2, a2));
    for (let s2 = 0; s2 !== r2; ++s2)
      i2.setTextureCube(e2[s2] || Fs, a2[s2]);
  }
  function Lo(t2, e2, i2) {
    const n2 = this.cache, r2 = e2.length, a2 = js(i2, r2);
    Ws(n2, a2) || (t2.uniform1iv(this.addr, a2), Xs(n2, a2));
    for (let s2 = 0; s2 !== r2; ++s2)
      i2.setTexture2DArray(e2[s2] || Ns, a2[s2]);
  }
  var Io = class {
    constructor(t2, e2, i2) {
      this.id = t2, this.addr = i2, this.cache = [], this.type = e2.type, this.setValue = (function(t3) {
        switch (t3) {
          case 5126:
            return Ys;
          case 35664:
            return qs;
          case 35665:
            return Ks;
          case 35666:
            return Zs;
          case 35674:
            return Qs;
          case 35675:
            return Js;
          case 35676:
            return $s;
          case 5124:
          case 35670:
            return to;
          case 35667:
          case 35671:
            return eo;
          case 35668:
          case 35672:
            return io;
          case 35669:
          case 35673:
            return no;
          case 5125:
            return ro;
          case 36294:
            return ao;
          case 36295:
            return so;
          case 36296:
            return oo;
          case 35678:
          case 36198:
          case 36298:
          case 36306:
          case 35682:
            return lo;
          case 35679:
          case 36299:
          case 36307:
            return co;
          case 35680:
          case 36300:
          case 36308:
          case 36293:
            return ho;
          case 36289:
          case 36303:
          case 36311:
          case 36292:
            return uo;
        }
      })(e2.type);
    }
  };
  var Uo = class {
    constructor(t2, e2, i2) {
      this.id = t2, this.addr = i2, this.cache = [], this.type = e2.type, this.size = e2.size, this.setValue = (function(t3) {
        switch (t3) {
          case 5126:
            return po;
          case 35664:
            return fo;
          case 35665:
            return mo;
          case 35666:
            return go;
          case 35674:
            return vo;
          case 35675:
            return xo;
          case 35676:
            return yo;
          case 5124:
          case 35670:
            return Mo;
          case 35667:
          case 35671:
            return _o;
          case 35668:
          case 35672:
            return So;
          case 35669:
          case 35673:
            return bo;
          case 5125:
            return Eo;
          case 36294:
            return wo;
          case 36295:
            return To;
          case 36296:
            return Ao;
          case 35678:
          case 36198:
          case 36298:
          case 36306:
          case 35682:
            return Ro;
          case 35679:
          case 36299:
          case 36307:
            return Co;
          case 35680:
          case 36300:
          case 36308:
          case 36293:
            return Po;
          case 36289:
          case 36303:
          case 36311:
          case 36292:
            return Lo;
        }
      })(e2.type);
    }
  };
  var Do = class {
    constructor(t2) {
      this.id = t2, this.seq = [], this.map = {};
    }
    setValue(t2, e2, i2) {
      const n2 = this.seq;
      for (let r2 = 0, a2 = n2.length; r2 !== a2; ++r2) {
        const a3 = n2[r2];
        a3.setValue(t2, e2[a3.id], i2);
      }
    }
  };
  var No = /(\w+)(\])?(\[|\.)?/g;
  function Oo(t2, e2) {
    t2.seq.push(e2), t2.map[e2.id] = e2;
  }
  function Fo(t2, e2, i2) {
    const n2 = t2.name, r2 = n2.length;
    for (No.lastIndex = 0; ; ) {
      const a2 = No.exec(n2);
      let s2 = a2[1];
      const o2 = a2[3];
      if ("]" === a2[2] && (s2 |= 0), void 0 === o2 || "[" === o2 && No.lastIndex + 2 === r2) {
        Oo(i2, void 0 === o2 ? new Io(s2, t2, e2) : new Uo(s2, t2, e2));
        break;
      }
      {
        let t3 = i2.map[s2];
        void 0 === t3 && (t3 = new Do(s2), Oo(i2, t3)), i2 = t3;
      }
    }
  }
  var Bo = class {
    constructor(t2, e2) {
      this.seq = [], this.map = {};
      const i2 = t2.getProgramParameter(e2, t2.ACTIVE_UNIFORMS);
      for (let n2 = 0; n2 < i2; ++n2) {
        const i3 = t2.getActiveUniform(e2, n2);
        Fo(i3, t2.getUniformLocation(e2, i3.name), this);
      }
    }
    setValue(t2, e2, i2, n2) {
      const r2 = this.map[e2];
      void 0 !== r2 && r2.setValue(t2, i2, n2);
    }
    setOptional(t2, e2, i2) {
      const n2 = e2[i2];
      void 0 !== n2 && this.setValue(t2, i2, n2);
    }
    static upload(t2, e2, i2, n2) {
      for (let r2 = 0, a2 = e2.length; r2 !== a2; ++r2) {
        const a3 = e2[r2], s2 = i2[a3.id];
        false !== s2.needsUpdate && a3.setValue(t2, s2.value, n2);
      }
    }
    static seqWithValue(t2, e2) {
      const i2 = [];
      for (let n2 = 0, r2 = t2.length; n2 !== r2; ++n2) {
        const r3 = t2[n2];
        r3.id in e2 && i2.push(r3);
      }
      return i2;
    }
  };
  function zo(t2, e2, i2) {
    const n2 = t2.createShader(e2);
    return t2.shaderSource(n2, i2), t2.compileShader(n2), n2;
  }
  var ko = 0;
  var Vo = new vi();
  function Ho(t2, e2, i2) {
    const n2 = t2.getShaderParameter(e2, t2.COMPILE_STATUS), r2 = (t2.getShaderInfoLog(e2) || "").trim();
    if (n2 && "" === r2)
      return "";
    const a2 = /ERROR: 0:(\d+)/.exec(r2);
    if (a2) {
      const n3 = parseInt(a2[1]);
      return i2.toUpperCase() + "\n\n" + r2 + "\n\n" + (function(t3, e3) {
        const i3 = t3.split("\n"), n4 = [], r3 = Math.max(e3 - 6, 0), a3 = Math.min(e3 + 6, i3.length);
        for (let s2 = r3; s2 < a3; s2++) {
          const t4 = s2 + 1;
          n4.push(`${t4 === e3 ? ">" : " "} ${t4}: ${i3[s2]}`);
        }
        return n4.join("\n");
      })(t2.getShaderSource(e2), n3);
    }
    return r2;
  }
  function Go(t2, e2) {
    const i2 = (function(t3) {
      Ti._getMatrix(Vo, Ti.workingColorSpace, t3);
      const e3 = `mat3( ${Vo.elements.map((t4) => t4.toFixed(4))} )`;
      switch (Ti.getTransfer(t3)) {
        case Ve:
          return [e3, "LinearTransferOETF"];
        case He:
          return [e3, "sRGBTransferOETF"];
        default:
          return console.warn("THREE.WebGLProgram: Unsupported color space: ", t3), [e3, "LinearTransferOETF"];
      }
    })(e2);
    return [`vec4 ${t2}( vec4 value ) {`, `	return ${i2[1]}( vec4( value.rgb * ${i2[0]}, value.a ) );`, "}"].join("\n");
  }
  function Wo(t2, e2) {
    let i2;
    switch (e2) {
      case 1:
        i2 = "Linear";
        break;
      case 2:
        i2 = "Reinhard";
        break;
      case 3:
        i2 = "Cineon";
        break;
      case 4:
        i2 = "ACESFilmic";
        break;
      case 6:
        i2 = "AgX";
        break;
      case 7:
        i2 = "Neutral";
        break;
      case 5:
        i2 = "Custom";
        break;
      default:
        console.warn("THREE.WebGLProgram: Unsupported toneMapping:", e2), i2 = "Linear";
    }
    return "vec3 " + t2 + "( vec3 color ) { return " + i2 + "ToneMapping( color ); }";
  }
  var Xo = new fi();
  function jo(t2) {
    return "" !== t2;
  }
  function Yo(t2, e2) {
    const i2 = e2.numSpotLightShadows + e2.numSpotLightMaps - e2.numSpotLightShadowsWithMaps;
    return t2.replace(/NUM_DIR_LIGHTS/g, e2.numDirLights).replace(/NUM_SPOT_LIGHTS/g, e2.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g, e2.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g, i2).replace(/NUM_RECT_AREA_LIGHTS/g, e2.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g, e2.numPointLights).replace(/NUM_HEMI_LIGHTS/g, e2.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g, e2.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g, e2.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g, e2.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g, e2.numPointLightShadows);
  }
  function qo(t2, e2) {
    return t2.replace(/NUM_CLIPPING_PLANES/g, e2.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g, e2.numClippingPlanes - e2.numClipIntersection);
  }
  var Ko = /^[ \t]*#include +<([\w\d./]+)>/gm;
  function Zo(t2) {
    return t2.replace(Ko, Jo);
  }
  var Qo = /* @__PURE__ */ new Map();
  function Jo(t2, e2) {
    let i2 = Ja[e2];
    if (void 0 === i2) {
      const t3 = Qo.get(e2);
      if (void 0 === t3)
        throw new Error("Can not resolve #include <" + e2 + ">");
      i2 = Ja[t3], console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.', e2, t3);
    }
    return Zo(i2);
  }
  var $o = /#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;
  function tl(t2) {
    return t2.replace($o, el);
  }
  function el(t2, e2, i2, n2) {
    let r2 = "";
    for (let a2 = parseInt(e2); a2 < parseInt(i2); a2++)
      r2 += n2.replace(/\[\s*i\s*\]/g, "[ " + a2 + " ]").replace(/UNROLLED_LOOP_INDEX/g, a2);
    return r2;
  }
  function il(t2) {
    let e2 = `precision ${t2.precision} float;
	precision ${t2.precision} int;
	precision ${t2.precision} sampler2D;
	precision ${t2.precision} samplerCube;
	precision ${t2.precision} sampler3D;
	precision ${t2.precision} sampler2DArray;
	precision ${t2.precision} sampler2DShadow;
	precision ${t2.precision} samplerCubeShadow;
	precision ${t2.precision} sampler2DArrayShadow;
	precision ${t2.precision} isampler2D;
	precision ${t2.precision} isampler3D;
	precision ${t2.precision} isamplerCube;
	precision ${t2.precision} isampler2DArray;
	precision ${t2.precision} usampler2D;
	precision ${t2.precision} usampler3D;
	precision ${t2.precision} usamplerCube;
	precision ${t2.precision} usampler2DArray;
	`;
    return "highp" === t2.precision ? e2 += "\n#define HIGH_PRECISION" : "mediump" === t2.precision ? e2 += "\n#define MEDIUM_PRECISION" : "lowp" === t2.precision && (e2 += "\n#define LOW_PRECISION"), e2;
  }
  function nl(t2, e2, i2, n2) {
    const r2 = t2.getContext(), a2 = i2.defines;
    let s2 = i2.vertexShader, o2 = i2.fragmentShader;
    const l2 = (function(t3) {
      let e3 = "SHADOWMAP_TYPE_BASIC";
      return 1 === t3.shadowMapType ? e3 = "SHADOWMAP_TYPE_PCF" : 2 === t3.shadowMapType ? e3 = "SHADOWMAP_TYPE_PCF_SOFT" : 3 === t3.shadowMapType && (e3 = "SHADOWMAP_TYPE_VSM"), e3;
    })(i2), c2 = (function(t3) {
      let e3 = "ENVMAP_TYPE_CUBE";
      if (t3.envMap)
        switch (t3.envMapMode) {
          case Dt:
          case Nt:
            e3 = "ENVMAP_TYPE_CUBE";
            break;
          case Ot:
            e3 = "ENVMAP_TYPE_CUBE_UV";
        }
      return e3;
    })(i2), h2 = (function(t3) {
      let e3 = "ENVMAP_MODE_REFLECTION";
      return t3.envMap && t3.envMapMode === Nt && (e3 = "ENVMAP_MODE_REFRACTION"), e3;
    })(i2), d2 = (function(t3) {
      let e3 = "ENVMAP_BLENDING_NONE";
      if (t3.envMap)
        switch (t3.combine) {
          case 0:
            e3 = "ENVMAP_BLENDING_MULTIPLY";
            break;
          case 1:
            e3 = "ENVMAP_BLENDING_MIX";
            break;
          case 2:
            e3 = "ENVMAP_BLENDING_ADD";
        }
      return e3;
    })(i2), u2 = (function(t3) {
      const e3 = t3.envMapCubeUVHeight;
      if (null === e3)
        return null;
      const i3 = Math.log2(e3) - 2, n3 = 1 / e3;
      return { texelWidth: 1 / (3 * Math.max(Math.pow(2, i3), 112)), texelHeight: n3, maxMip: i3 };
    })(i2), p2 = (function(t3) {
      return [t3.extensionClipCullDistance ? "#extension GL_ANGLE_clip_cull_distance : require" : "", t3.extensionMultiDraw ? "#extension GL_ANGLE_multi_draw : require" : ""].filter(jo).join("\n");
    })(i2), f3 = (function(t3) {
      const e3 = [];
      for (const i3 in t3) {
        const n3 = t3[i3];
        false !== n3 && e3.push("#define " + i3 + " " + n3);
      }
      return e3.join("\n");
    })(a2), m2 = r2.createProgram();
    let g2, v2, x2 = i2.glslVersion ? "#version " + i2.glslVersion + "\n" : "";
    i2.isRawShaderMaterial ? (g2 = ["#define SHADER_TYPE " + i2.shaderType, "#define SHADER_NAME " + i2.shaderName, f3].filter(jo).join("\n"), g2.length > 0 && (g2 += "\n"), v2 = ["#define SHADER_TYPE " + i2.shaderType, "#define SHADER_NAME " + i2.shaderName, f3].filter(jo).join("\n"), v2.length > 0 && (v2 += "\n")) : (g2 = [il(i2), "#define SHADER_TYPE " + i2.shaderType, "#define SHADER_NAME " + i2.shaderName, f3, i2.extensionClipCullDistance ? "#define USE_CLIP_DISTANCE" : "", i2.batching ? "#define USE_BATCHING" : "", i2.batchingColor ? "#define USE_BATCHING_COLOR" : "", i2.instancing ? "#define USE_INSTANCING" : "", i2.instancingColor ? "#define USE_INSTANCING_COLOR" : "", i2.instancingMorph ? "#define USE_INSTANCING_MORPH" : "", i2.useFog && i2.fog ? "#define USE_FOG" : "", i2.useFog && i2.fogExp2 ? "#define FOG_EXP2" : "", i2.map ? "#define USE_MAP" : "", i2.envMap ? "#define USE_ENVMAP" : "", i2.envMap ? "#define " + h2 : "", i2.lightMap ? "#define USE_LIGHTMAP" : "", i2.aoMap ? "#define USE_AOMAP" : "", i2.bumpMap ? "#define USE_BUMPMAP" : "", i2.normalMap ? "#define USE_NORMALMAP" : "", i2.normalMapObjectSpace ? "#define USE_NORMALMAP_OBJECTSPACE" : "", i2.normalMapTangentSpace ? "#define USE_NORMALMAP_TANGENTSPACE" : "", i2.displacementMap ? "#define USE_DISPLACEMENTMAP" : "", i2.emissiveMap ? "#define USE_EMISSIVEMAP" : "", i2.anisotropy ? "#define USE_ANISOTROPY" : "", i2.anisotropyMap ? "#define USE_ANISOTROPYMAP" : "", i2.clearcoatMap ? "#define USE_CLEARCOATMAP" : "", i2.clearcoatRoughnessMap ? "#define USE_CLEARCOAT_ROUGHNESSMAP" : "", i2.clearcoatNormalMap ? "#define USE_CLEARCOAT_NORMALMAP" : "", i2.iridescenceMap ? "#define USE_IRIDESCENCEMAP" : "", i2.iridescenceThicknessMap ? "#define USE_IRIDESCENCE_THICKNESSMAP" : "", i2.specularMap ? "#define USE_SPECULARMAP" : "", i2.specularColorMap ? "#define USE_SPECULAR_COLORMAP" : "", i2.specularIntensityMap ? "#define USE_SPECULAR_INTENSITYMAP" : "", i2.roughnessMap ? "#define USE_ROUGHNESSMAP" : "", i2.metalnessMap ? "#define USE_METALNESSMAP" : "", i2.alphaMap ? "#define USE_ALPHAMAP" : "", i2.alphaHash ? "#define USE_ALPHAHASH" : "", i2.transmission ? "#define USE_TRANSMISSION" : "", i2.transmissionMap ? "#define USE_TRANSMISSIONMAP" : "", i2.thicknessMap ? "#define USE_THICKNESSMAP" : "", i2.sheenColorMap ? "#define USE_SHEEN_COLORMAP" : "", i2.sheenRoughnessMap ? "#define USE_SHEEN_ROUGHNESSMAP" : "", i2.mapUv ? "#define MAP_UV " + i2.mapUv : "", i2.alphaMapUv ? "#define ALPHAMAP_UV " + i2.alphaMapUv : "", i2.lightMapUv ? "#define LIGHTMAP_UV " + i2.lightMapUv : "", i2.aoMapUv ? "#define AOMAP_UV " + i2.aoMapUv : "", i2.emissiveMapUv ? "#define EMISSIVEMAP_UV " + i2.emissiveMapUv : "", i2.bumpMapUv ? "#define BUMPMAP_UV " + i2.bumpMapUv : "", i2.normalMapUv ? "#define NORMALMAP_UV " + i2.normalMapUv : "", i2.displacementMapUv ? "#define DISPLACEMENTMAP_UV " + i2.displacementMapUv : "", i2.metalnessMapUv ? "#define METALNESSMAP_UV " + i2.metalnessMapUv : "", i2.roughnessMapUv ? "#define ROUGHNESSMAP_UV " + i2.roughnessMapUv : "", i2.anisotropyMapUv ? "#define ANISOTROPYMAP_UV " + i2.anisotropyMapUv : "", i2.clearcoatMapUv ? "#define CLEARCOATMAP_UV " + i2.clearcoatMapUv : "", i2.clearcoatNormalMapUv ? "#define CLEARCOAT_NORMALMAP_UV " + i2.clearcoatNormalMapUv : "", i2.clearcoatRoughnessMapUv ? "#define CLEARCOAT_ROUGHNESSMAP_UV " + i2.clearcoatRoughnessMapUv : "", i2.iridescenceMapUv ? "#define IRIDESCENCEMAP_UV " + i2.iridescenceMapUv : "", i2.iridescenceThicknessMapUv ? "#define IRIDESCENCE_THICKNESSMAP_UV " + i2.iridescenceThicknessMapUv : "", i2.sheenColorMapUv ? "#define SHEEN_COLORMAP_UV " + i2.sheenColorMapUv : "", i2.sheenRoughnessMapUv ? "#define SHEEN_ROUGHNESSMAP_UV " + i2.sheenRoughnessMapUv : "", i2.specularMapUv ? "#define SPECULARMAP_UV " + i2.specularMapUv : "", i2.specularColorMapUv ? "#define SPECULAR_COLORMAP_UV " + i2.specularColorMapUv : "", i2.specularIntensityMapUv ? "#define SPECULAR_INTENSITYMAP_UV " + i2.specularIntensityMapUv : "", i2.transmissionMapUv ? "#define TRANSMISSIONMAP_UV " + i2.transmissionMapUv : "", i2.thicknessMapUv ? "#define THICKNESSMAP_UV " + i2.thicknessMapUv : "", i2.vertexTangents && false === i2.flatShading ? "#define USE_TANGENT" : "", i2.vertexColors ? "#define USE_COLOR" : "", i2.vertexAlphas ? "#define USE_COLOR_ALPHA" : "", i2.vertexUv1s ? "#define USE_UV1" : "", i2.vertexUv2s ? "#define USE_UV2" : "", i2.vertexUv3s ? "#define USE_UV3" : "", i2.pointsUvs ? "#define USE_POINTS_UV" : "", i2.flatShading ? "#define FLAT_SHADED" : "", i2.skinning ? "#define USE_SKINNING" : "", i2.morphTargets ? "#define USE_MORPHTARGETS" : "", i2.morphNormals && false === i2.flatShading ? "#define USE_MORPHNORMALS" : "", i2.morphColors ? "#define USE_MORPHCOLORS" : "", i2.morphTargetsCount > 0 ? "#define MORPHTARGETS_TEXTURE_STRIDE " + i2.morphTextureStride : "", i2.morphTargetsCount > 0 ? "#define MORPHTARGETS_COUNT " + i2.morphTargetsCount : "", i2.doubleSided ? "#define DOUBLE_SIDED" : "", i2.flipSided ? "#define FLIP_SIDED" : "", i2.shadowMapEnabled ? "#define USE_SHADOWMAP" : "", i2.shadowMapEnabled ? "#define " + l2 : "", i2.sizeAttenuation ? "#define USE_SIZEATTENUATION" : "", i2.numLightProbes > 0 ? "#define USE_LIGHT_PROBES" : "", i2.logarithmicDepthBuffer ? "#define USE_LOGDEPTHBUF" : "", i2.reversedDepthBuffer ? "#define USE_REVERSEDEPTHBUF" : "", "uniform mat4 modelMatrix;", "uniform mat4 modelViewMatrix;", "uniform mat4 projectionMatrix;", "uniform mat4 viewMatrix;", "uniform mat3 normalMatrix;", "uniform vec3 cameraPosition;", "uniform bool isOrthographic;", "#ifdef USE_INSTANCING", "	attribute mat4 instanceMatrix;", "#endif", "#ifdef USE_INSTANCING_COLOR", "	attribute vec3 instanceColor;", "#endif", "#ifdef USE_INSTANCING_MORPH", "	uniform sampler2D morphTexture;", "#endif", "attribute vec3 position;", "attribute vec3 normal;", "attribute vec2 uv;", "#ifdef USE_UV1", "	attribute vec2 uv1;", "#endif", "#ifdef USE_UV2", "	attribute vec2 uv2;", "#endif", "#ifdef USE_UV3", "	attribute vec2 uv3;", "#endif", "#ifdef USE_TANGENT", "	attribute vec4 tangent;", "#endif", "#if defined( USE_COLOR_ALPHA )", "	attribute vec4 color;", "#elif defined( USE_COLOR )", "	attribute vec3 color;", "#endif", "#ifdef USE_SKINNING", "	attribute vec4 skinIndex;", "	attribute vec4 skinWeight;", "#endif", "\n"].filter(jo).join("\n"), v2 = [il(i2), "#define SHADER_TYPE " + i2.shaderType, "#define SHADER_NAME " + i2.shaderName, f3, i2.useFog && i2.fog ? "#define USE_FOG" : "", i2.useFog && i2.fogExp2 ? "#define FOG_EXP2" : "", i2.alphaToCoverage ? "#define ALPHA_TO_COVERAGE" : "", i2.map ? "#define USE_MAP" : "", i2.matcap ? "#define USE_MATCAP" : "", i2.envMap ? "#define USE_ENVMAP" : "", i2.envMap ? "#define " + c2 : "", i2.envMap ? "#define " + h2 : "", i2.envMap ? "#define " + d2 : "", u2 ? "#define CUBEUV_TEXEL_WIDTH " + u2.texelWidth : "", u2 ? "#define CUBEUV_TEXEL_HEIGHT " + u2.texelHeight : "", u2 ? "#define CUBEUV_MAX_MIP " + u2.maxMip + ".0" : "", i2.lightMap ? "#define USE_LIGHTMAP" : "", i2.aoMap ? "#define USE_AOMAP" : "", i2.bumpMap ? "#define USE_BUMPMAP" : "", i2.normalMap ? "#define USE_NORMALMAP" : "", i2.normalMapObjectSpace ? "#define USE_NORMALMAP_OBJECTSPACE" : "", i2.normalMapTangentSpace ? "#define USE_NORMALMAP_TANGENTSPACE" : "", i2.emissiveMap ? "#define USE_EMISSIVEMAP" : "", i2.anisotropy ? "#define USE_ANISOTROPY" : "", i2.anisotropyMap ? "#define USE_ANISOTROPYMAP" : "", i2.clearcoat ? "#define USE_CLEARCOAT" : "", i2.clearcoatMap ? "#define USE_CLEARCOATMAP" : "", i2.clearcoatRoughnessMap ? "#define USE_CLEARCOAT_ROUGHNESSMAP" : "", i2.clearcoatNormalMap ? "#define USE_CLEARCOAT_NORMALMAP" : "", i2.dispersion ? "#define USE_DISPERSION" : "", i2.iridescence ? "#define USE_IRIDESCENCE" : "", i2.iridescenceMap ? "#define USE_IRIDESCENCEMAP" : "", i2.iridescenceThicknessMap ? "#define USE_IRIDESCENCE_THICKNESSMAP" : "", i2.specularMap ? "#define USE_SPECULARMAP" : "", i2.specularColorMap ? "#define USE_SPECULAR_COLORMAP" : "", i2.specularIntensityMap ? "#define USE_SPECULAR_INTENSITYMAP" : "", i2.roughnessMap ? "#define USE_ROUGHNESSMAP" : "", i2.metalnessMap ? "#define USE_METALNESSMAP" : "", i2.alphaMap ? "#define USE_ALPHAMAP" : "", i2.alphaTest ? "#define USE_ALPHATEST" : "", i2.alphaHash ? "#define USE_ALPHAHASH" : "", i2.sheen ? "#define USE_SHEEN" : "", i2.sheenColorMap ? "#define USE_SHEEN_COLORMAP" : "", i2.sheenRoughnessMap ? "#define USE_SHEEN_ROUGHNESSMAP" : "", i2.transmission ? "#define USE_TRANSMISSION" : "", i2.transmissionMap ? "#define USE_TRANSMISSIONMAP" : "", i2.thicknessMap ? "#define USE_THICKNESSMAP" : "", i2.vertexTangents && false === i2.flatShading ? "#define USE_TANGENT" : "", i2.vertexColors || i2.instancingColor || i2.batchingColor ? "#define USE_COLOR" : "", i2.vertexAlphas ? "#define USE_COLOR_ALPHA" : "", i2.vertexUv1s ? "#define USE_UV1" : "", i2.vertexUv2s ? "#define USE_UV2" : "", i2.vertexUv3s ? "#define USE_UV3" : "", i2.pointsUvs ? "#define USE_POINTS_UV" : "", i2.gradientMap ? "#define USE_GRADIENTMAP" : "", i2.flatShading ? "#define FLAT_SHADED" : "", i2.doubleSided ? "#define DOUBLE_SIDED" : "", i2.flipSided ? "#define FLIP_SIDED" : "", i2.shadowMapEnabled ? "#define USE_SHADOWMAP" : "", i2.shadowMapEnabled ? "#define " + l2 : "", i2.premultipliedAlpha ? "#define PREMULTIPLIED_ALPHA" : "", i2.numLightProbes > 0 ? "#define USE_LIGHT_PROBES" : "", i2.decodeVideoTexture ? "#define DECODE_VIDEO_TEXTURE" : "", i2.decodeVideoTextureEmissive ? "#define DECODE_VIDEO_TEXTURE_EMISSIVE" : "", i2.logarithmicDepthBuffer ? "#define USE_LOGDEPTHBUF" : "", i2.reversedDepthBuffer ? "#define USE_REVERSEDEPTHBUF" : "", "uniform mat4 viewMatrix;", "uniform vec3 cameraPosition;", "uniform bool isOrthographic;", 0 !== i2.toneMapping ? "#define TONE_MAPPING" : "", 0 !== i2.toneMapping ? Ja.tonemapping_pars_fragment : "", 0 !== i2.toneMapping ? Wo("toneMapping", i2.toneMapping) : "", i2.dithering ? "#define DITHERING" : "", i2.opaque ? "#define OPAQUE" : "", Ja.colorspace_pars_fragment, Go("linearToOutputTexel", i2.outputColorSpace), (Ti.getLuminanceCoefficients(Xo), ["float luminance( const in vec3 rgb ) {", `	const vec3 weights = vec3( ${Xo.x.toFixed(4)}, ${Xo.y.toFixed(4)}, ${Xo.z.toFixed(4)} );`, "	return dot( weights, rgb );", "}"].join("\n")), i2.useDepthPacking ? "#define DEPTH_PACKING " + i2.depthPacking : "", "\n"].filter(jo).join("\n")), s2 = Zo(s2), s2 = Yo(s2, i2), s2 = qo(s2, i2), o2 = Zo(o2), o2 = Yo(o2, i2), o2 = qo(o2, i2), s2 = tl(s2), o2 = tl(o2), true !== i2.isRawShaderMaterial && (x2 = "#version 300 es\n", g2 = [p2, "#define attribute in", "#define varying out", "#define texture2D texture"].join("\n") + "\n" + g2, v2 = ["#define varying in", i2.glslVersion === ti ? "" : "layout(location = 0) out highp vec4 pc_fragColor;", i2.glslVersion === ti ? "" : "#define gl_FragColor pc_fragColor", "#define gl_FragDepthEXT gl_FragDepth", "#define texture2D texture", "#define textureCube texture", "#define texture2DProj textureProj", "#define texture2DLodEXT textureLod", "#define texture2DProjLodEXT textureProjLod", "#define textureCubeLodEXT textureLod", "#define texture2DGradEXT textureGrad", "#define texture2DProjGradEXT textureProjGrad", "#define textureCubeGradEXT textureGrad"].join("\n") + "\n" + v2);
    const y2 = x2 + v2 + o2, M2 = zo(r2, r2.VERTEX_SHADER, x2 + g2 + s2), _2 = zo(r2, r2.FRAGMENT_SHADER, y2);
    function S2(e3) {
      if (t2.debug.checkShaderErrors) {
        const i3 = r2.getProgramInfoLog(m2) || "", n3 = r2.getShaderInfoLog(M2) || "", a3 = r2.getShaderInfoLog(_2) || "", s3 = i3.trim(), o3 = n3.trim(), l3 = a3.trim();
        let c3 = true, h3 = true;
        if (false === r2.getProgramParameter(m2, r2.LINK_STATUS))
          if (c3 = false, "function" == typeof t2.debug.onShaderError)
            t2.debug.onShaderError(r2, m2, M2, _2);
          else {
            const t3 = Ho(r2, M2, "vertex"), i4 = Ho(r2, _2, "fragment");
            console.error("THREE.WebGLProgram: Shader Error " + r2.getError() + " - VALIDATE_STATUS " + r2.getProgramParameter(m2, r2.VALIDATE_STATUS) + "\n\nMaterial Name: " + e3.name + "\nMaterial Type: " + e3.type + "\n\nProgram Info Log: " + s3 + "\n" + t3 + "\n" + i4);
          }
        else
          "" !== s3 ? console.warn("THREE.WebGLProgram: Program Info Log:", s3) : ("" === o3 || "" === l3) && (h3 = false);
        h3 && (e3.diagnostics = { runnable: c3, programLog: s3, vertexShader: { log: o3, prefix: g2 }, fragmentShader: { log: l3, prefix: v2 } });
      }
      r2.deleteShader(M2), r2.deleteShader(_2), b2 = new Bo(r2, m2), E2 = (function(t3, e4) {
        const i3 = {}, n3 = t3.getProgramParameter(e4, t3.ACTIVE_ATTRIBUTES);
        for (let r3 = 0; r3 < n3; r3++) {
          const n4 = t3.getActiveAttrib(e4, r3), a3 = n4.name;
          let s3 = 1;
          n4.type === t3.FLOAT_MAT2 && (s3 = 2), n4.type === t3.FLOAT_MAT3 && (s3 = 3), n4.type === t3.FLOAT_MAT4 && (s3 = 4), i3[a3] = { type: n4.type, location: t3.getAttribLocation(e4, a3), locationSize: s3 };
        }
        return i3;
      })(r2, m2);
    }
    let b2, E2;
    r2.attachShader(m2, M2), r2.attachShader(m2, _2), void 0 !== i2.index0AttributeName ? r2.bindAttribLocation(m2, 0, i2.index0AttributeName) : true === i2.morphTargets && r2.bindAttribLocation(m2, 0, "position"), r2.linkProgram(m2), this.getUniforms = function() {
      return void 0 === b2 && S2(this), b2;
    }, this.getAttributes = function() {
      return void 0 === E2 && S2(this), E2;
    };
    let w2 = false === i2.rendererExtensionParallelShaderCompile;
    return this.isReady = function() {
      return false === w2 && (w2 = r2.getProgramParameter(m2, 37297)), w2;
    }, this.destroy = function() {
      n2.releaseStatesOfProgram(this), r2.deleteProgram(m2), this.program = void 0;
    }, this.type = i2.shaderType, this.name = i2.shaderName, this.id = ko++, this.cacheKey = e2, this.usedTimes = 1, this.program = m2, this.vertexShader = M2, this.fragmentShader = _2, this;
  }
  var rl = 0;
  var al = class {
    constructor() {
      this.shaderCache = /* @__PURE__ */ new Map(), this.materialCache = /* @__PURE__ */ new Map();
    }
    update(t2) {
      const e2 = t2.fragmentShader, i2 = this._getShaderStage(t2.vertexShader), n2 = this._getShaderStage(e2), r2 = this._getShaderCacheForMaterial(t2);
      return false === r2.has(i2) && (r2.add(i2), i2.usedTimes++), false === r2.has(n2) && (r2.add(n2), n2.usedTimes++), this;
    }
    remove(t2) {
      const e2 = this.materialCache.get(t2);
      for (const i2 of e2)
        i2.usedTimes--, 0 === i2.usedTimes && this.shaderCache.delete(i2.code);
      return this.materialCache.delete(t2), this;
    }
    getVertexShaderID(t2) {
      return this._getShaderStage(t2.vertexShader).id;
    }
    getFragmentShaderID(t2) {
      return this._getShaderStage(t2.fragmentShader).id;
    }
    dispose() {
      this.shaderCache.clear(), this.materialCache.clear();
    }
    _getShaderCacheForMaterial(t2) {
      const e2 = this.materialCache;
      let i2 = e2.get(t2);
      return void 0 === i2 && (i2 = /* @__PURE__ */ new Set(), e2.set(t2, i2)), i2;
    }
    _getShaderStage(t2) {
      const e2 = this.shaderCache;
      let i2 = e2.get(t2);
      return void 0 === i2 && (i2 = new sl(t2), e2.set(t2, i2)), i2;
    }
  };
  var sl = class {
    constructor(t2) {
      this.id = rl++, this.code = t2, this.usedTimes = 0;
    }
  };
  function ol(t2, e2, i2, n2, r2, a2, s2) {
    const o2 = new Tn(), l2 = new al(), c2 = /* @__PURE__ */ new Set(), h2 = [], d2 = r2.logarithmicDepthBuffer, u2 = r2.vertexTextures;
    let p2 = r2.precision;
    const f3 = { MeshDepthMaterial: "depth", MeshDistanceMaterial: "distanceRGBA", MeshNormalMaterial: "normal", MeshBasicMaterial: "basic", MeshLambertMaterial: "lambert", MeshPhongMaterial: "phong", MeshToonMaterial: "toon", MeshStandardMaterial: "physical", MeshPhysicalMaterial: "physical", MeshMatcapMaterial: "matcap", LineBasicMaterial: "basic", LineDashedMaterial: "dashed", PointsMaterial: "points", ShadowMaterial: "shadow", SpriteMaterial: "sprite" };
    function m2(t3) {
      return c2.add(t3), 0 === t3 ? "uv" : `uv${t3}`;
    }
    return { getParameters: function(a3, o3, h3, g2, v2) {
      const x2 = g2.fog, y2 = v2.geometry, M2 = (a3.isMeshStandardMaterial ? i2 : e2).get(a3.envMap || (a3.isMeshStandardMaterial ? g2.environment : null)), _2 = M2 && M2.mapping === Ot ? M2.image.height : null, S2 = f3[a3.type];
      null !== a3.precision && (p2 = r2.getMaxPrecision(a3.precision), p2 !== a3.precision && console.warn("THREE.WebGLProgram.getParameters:", a3.precision, "not supported, using", p2, "instead."));
      const b2 = y2.morphAttributes.position || y2.morphAttributes.normal || y2.morphAttributes.color, E2 = void 0 !== b2 ? b2.length : 0;
      let w2, T2, A2, R2, C2 = 0;
      if (void 0 !== y2.morphAttributes.position && (C2 = 1), void 0 !== y2.morphAttributes.normal && (C2 = 2), void 0 !== y2.morphAttributes.color && (C2 = 3), S2) {
        const t3 = ts[S2];
        w2 = t3.vertexShader, T2 = t3.fragmentShader;
      } else
        w2 = a3.vertexShader, T2 = a3.fragmentShader, l2.update(a3), A2 = l2.getVertexShaderID(a3), R2 = l2.getFragmentShaderID(a3);
      const P2 = t2.getRenderTarget(), L2 = t2.state.buffers.depth.getReversed(), I2 = true === v2.isInstancedMesh, U = true === v2.isBatchedMesh, D = !!a3.map, N = !!M2, O2 = !!a3.aoMap, F = !!a3.lightMap, B = !!a3.bumpMap, z2 = !!a3.normalMap, k2 = !!a3.displacementMap, V = !!a3.emissiveMap, H = !!a3.metalnessMap, G = !!a3.roughnessMap, W = a3.anisotropy > 0, X = a3.clearcoat > 0, j = a3.iridescence > 0, Y = a3.sheen > 0, q = a3.transmission > 0, K = W && !!a3.anisotropyMap, Z2 = X && !!a3.clearcoatMap, Q = X && !!a3.clearcoatNormalMap, J = X && !!a3.clearcoatRoughnessMap, $ = j && !!a3.iridescenceMap, tt = j && !!a3.iridescenceThicknessMap, et = Y && !!a3.sheenColorMap, it = Y && !!a3.sheenRoughnessMap, nt = !!a3.specularMap, rt3 = !!a3.specularColorMap, at3 = !!a3.specularIntensityMap, st3 = q && !!a3.transmissionMap, ot3 = q && !!a3.thicknessMap, lt3 = !!a3.alphaMap, ct3 = !!a3.extensions;
      let ht3 = 0;
      a3.toneMapped && (null === P2 || true === P2.isXRRenderTarget) && (ht3 = t2.toneMapping);
      const dt3 = { shaderID: S2, shaderType: a3.type, shaderName: a3.name, vertexShader: w2, fragmentShader: T2, defines: a3.defines, customVertexShaderID: A2, customFragmentShaderID: R2, isRawShaderMaterial: true === a3.isRawShaderMaterial, glslVersion: a3.glslVersion, precision: p2, batching: U, batchingColor: U && null !== v2._colorsTexture, instancing: I2, instancingColor: I2 && null !== v2.instanceColor, instancingMorph: I2 && null !== v2.morphTexture, supportsVertexTextures: u2, outputColorSpace: null === P2 ? t2.outputColorSpace : true === P2.isXRRenderTarget ? P2.texture.colorSpace : ke, alphaToCoverage: !!a3.alphaToCoverage, map: D, matcap: !!a3.matcap, envMap: N, envMapMode: N && M2.mapping, envMapCubeUVHeight: _2, aoMap: O2, lightMap: F, bumpMap: B, normalMap: z2, displacementMap: u2 && k2, emissiveMap: V, normalMapObjectSpace: z2 && 1 === a3.normalMapType, normalMapTangentSpace: z2 && 0 === a3.normalMapType, metalnessMap: H, roughnessMap: G, anisotropy: W, anisotropyMap: K, clearcoat: X, clearcoatMap: Z2, clearcoatNormalMap: Q, clearcoatRoughnessMap: J, dispersion: a3.dispersion > 0, iridescence: j, iridescenceMap: $, iridescenceThicknessMap: tt, sheen: Y, sheenColorMap: et, sheenRoughnessMap: it, specularMap: nt, specularColorMap: rt3, specularIntensityMap: at3, transmission: q, transmissionMap: st3, thicknessMap: ot3, gradientMap: !!a3.gradientMap, opaque: false === a3.transparent && 1 === a3.blending && false === a3.alphaToCoverage, alphaMap: lt3, alphaTest: a3.alphaTest > 0, alphaHash: !!a3.alphaHash, combine: a3.combine, mapUv: D && m2(a3.map.channel), aoMapUv: O2 && m2(a3.aoMap.channel), lightMapUv: F && m2(a3.lightMap.channel), bumpMapUv: B && m2(a3.bumpMap.channel), normalMapUv: z2 && m2(a3.normalMap.channel), displacementMapUv: k2 && m2(a3.displacementMap.channel), emissiveMapUv: V && m2(a3.emissiveMap.channel), metalnessMapUv: H && m2(a3.metalnessMap.channel), roughnessMapUv: G && m2(a3.roughnessMap.channel), anisotropyMapUv: K && m2(a3.anisotropyMap.channel), clearcoatMapUv: Z2 && m2(a3.clearcoatMap.channel), clearcoatNormalMapUv: Q && m2(a3.clearcoatNormalMap.channel), clearcoatRoughnessMapUv: J && m2(a3.clearcoatRoughnessMap.channel), iridescenceMapUv: $ && m2(a3.iridescenceMap.channel), iridescenceThicknessMapUv: tt && m2(a3.iridescenceThicknessMap.channel), sheenColorMapUv: et && m2(a3.sheenColorMap.channel), sheenRoughnessMapUv: it && m2(a3.sheenRoughnessMap.channel), specularMapUv: nt && m2(a3.specularMap.channel), specularColorMapUv: rt3 && m2(a3.specularColorMap.channel), specularIntensityMapUv: at3 && m2(a3.specularIntensityMap.channel), transmissionMapUv: st3 && m2(a3.transmissionMap.channel), thicknessMapUv: ot3 && m2(a3.thicknessMap.channel), alphaMapUv: lt3 && m2(a3.alphaMap.channel), vertexTangents: !!y2.attributes.tangent && (z2 || W), vertexColors: a3.vertexColors, vertexAlphas: true === a3.vertexColors && !!y2.attributes.color && 4 === y2.attributes.color.itemSize, pointsUvs: true === v2.isPoints && !!y2.attributes.uv && (D || lt3), fog: !!x2, useFog: true === a3.fog, fogExp2: !!x2 && x2.isFogExp2, flatShading: true === a3.flatShading && false === a3.wireframe, sizeAttenuation: true === a3.sizeAttenuation, logarithmicDepthBuffer: d2, reversedDepthBuffer: L2, skinning: true === v2.isSkinnedMesh, morphTargets: void 0 !== y2.morphAttributes.position, morphNormals: void 0 !== y2.morphAttributes.normal, morphColors: void 0 !== y2.morphAttributes.color, morphTargetsCount: E2, morphTextureStride: C2, numDirLights: o3.directional.length, numPointLights: o3.point.length, numSpotLights: o3.spot.length, numSpotLightMaps: o3.spotLightMap.length, numRectAreaLights: o3.rectArea.length, numHemiLights: o3.hemi.length, numDirLightShadows: o3.directionalShadowMap.length, numPointLightShadows: o3.pointShadowMap.length, numSpotLightShadows: o3.spotShadowMap.length, numSpotLightShadowsWithMaps: o3.numSpotLightShadowsWithMaps, numLightProbes: o3.numLightProbes, numClippingPlanes: s2.numPlanes, numClipIntersection: s2.numIntersection, dithering: a3.dithering, shadowMapEnabled: t2.shadowMap.enabled && h3.length > 0, shadowMapType: t2.shadowMap.type, toneMapping: ht3, decodeVideoTexture: D && true === a3.map.isVideoTexture && Ti.getTransfer(a3.map.colorSpace) === He, decodeVideoTextureEmissive: V && true === a3.emissiveMap.isVideoTexture && Ti.getTransfer(a3.emissiveMap.colorSpace) === He, premultipliedAlpha: a3.premultipliedAlpha, doubleSided: 2 === a3.side, flipSided: 1 === a3.side, useDepthPacking: a3.depthPacking >= 0, depthPacking: a3.depthPacking || 0, index0AttributeName: a3.index0AttributeName, extensionClipCullDistance: ct3 && true === a3.extensions.clipCullDistance && n2.has("WEBGL_clip_cull_distance"), extensionMultiDraw: (ct3 && true === a3.extensions.multiDraw || U) && n2.has("WEBGL_multi_draw"), rendererExtensionParallelShaderCompile: n2.has("KHR_parallel_shader_compile"), customProgramCacheKey: a3.customProgramCacheKey() };
      return dt3.vertexUv1s = c2.has(1), dt3.vertexUv2s = c2.has(2), dt3.vertexUv3s = c2.has(3), c2.clear(), dt3;
    }, getProgramCacheKey: function(e3) {
      const i3 = [];
      if (e3.shaderID ? i3.push(e3.shaderID) : (i3.push(e3.customVertexShaderID), i3.push(e3.customFragmentShaderID)), void 0 !== e3.defines)
        for (const t3 in e3.defines)
          i3.push(t3), i3.push(e3.defines[t3]);
      return false === e3.isRawShaderMaterial && ((function(t3, e4) {
        t3.push(e4.precision), t3.push(e4.outputColorSpace), t3.push(e4.envMapMode), t3.push(e4.envMapCubeUVHeight), t3.push(e4.mapUv), t3.push(e4.alphaMapUv), t3.push(e4.lightMapUv), t3.push(e4.aoMapUv), t3.push(e4.bumpMapUv), t3.push(e4.normalMapUv), t3.push(e4.displacementMapUv), t3.push(e4.emissiveMapUv), t3.push(e4.metalnessMapUv), t3.push(e4.roughnessMapUv), t3.push(e4.anisotropyMapUv), t3.push(e4.clearcoatMapUv), t3.push(e4.clearcoatNormalMapUv), t3.push(e4.clearcoatRoughnessMapUv), t3.push(e4.iridescenceMapUv), t3.push(e4.iridescenceThicknessMapUv), t3.push(e4.sheenColorMapUv), t3.push(e4.sheenRoughnessMapUv), t3.push(e4.specularMapUv), t3.push(e4.specularColorMapUv), t3.push(e4.specularIntensityMapUv), t3.push(e4.transmissionMapUv), t3.push(e4.thicknessMapUv), t3.push(e4.combine), t3.push(e4.fogExp2), t3.push(e4.sizeAttenuation), t3.push(e4.morphTargetsCount), t3.push(e4.morphAttributeCount), t3.push(e4.numDirLights), t3.push(e4.numPointLights), t3.push(e4.numSpotLights), t3.push(e4.numSpotLightMaps), t3.push(e4.numHemiLights), t3.push(e4.numRectAreaLights), t3.push(e4.numDirLightShadows), t3.push(e4.numPointLightShadows), t3.push(e4.numSpotLightShadows), t3.push(e4.numSpotLightShadowsWithMaps), t3.push(e4.numLightProbes), t3.push(e4.shadowMapType), t3.push(e4.toneMapping), t3.push(e4.numClippingPlanes), t3.push(e4.numClipIntersection), t3.push(e4.depthPacking);
      })(i3, e3), (function(t3, e4) {
        o2.disableAll(), e4.supportsVertexTextures && o2.enable(0), e4.instancing && o2.enable(1), e4.instancingColor && o2.enable(2), e4.instancingMorph && o2.enable(3), e4.matcap && o2.enable(4), e4.envMap && o2.enable(5), e4.normalMapObjectSpace && o2.enable(6), e4.normalMapTangentSpace && o2.enable(7), e4.clearcoat && o2.enable(8), e4.iridescence && o2.enable(9), e4.alphaTest && o2.enable(10), e4.vertexColors && o2.enable(11), e4.vertexAlphas && o2.enable(12), e4.vertexUv1s && o2.enable(13), e4.vertexUv2s && o2.enable(14), e4.vertexUv3s && o2.enable(15), e4.vertexTangents && o2.enable(16), e4.anisotropy && o2.enable(17), e4.alphaHash && o2.enable(18), e4.batching && o2.enable(19), e4.dispersion && o2.enable(20), e4.batchingColor && o2.enable(21), e4.gradientMap && o2.enable(22), t3.push(o2.mask), o2.disableAll(), e4.fog && o2.enable(0), e4.useFog && o2.enable(1), e4.flatShading && o2.enable(2), e4.logarithmicDepthBuffer && o2.enable(3), e4.reversedDepthBuffer && o2.enable(4), e4.skinning && o2.enable(5), e4.morphTargets && o2.enable(6), e4.morphNormals && o2.enable(7), e4.morphColors && o2.enable(8), e4.premultipliedAlpha && o2.enable(9), e4.shadowMapEnabled && o2.enable(10), e4.doubleSided && o2.enable(11), e4.flipSided && o2.enable(12), e4.useDepthPacking && o2.enable(13), e4.dithering && o2.enable(14), e4.transmission && o2.enable(15), e4.sheen && o2.enable(16), e4.opaque && o2.enable(17), e4.pointsUvs && o2.enable(18), e4.decodeVideoTexture && o2.enable(19), e4.decodeVideoTextureEmissive && o2.enable(20), e4.alphaToCoverage && o2.enable(21), t3.push(o2.mask);
      })(i3, e3), i3.push(t2.outputColorSpace)), i3.push(e3.customProgramCacheKey), i3.join();
    }, getUniforms: function(t3) {
      const e3 = f3[t3.type];
      let i3;
      return i3 = e3 ? Wr.clone(ts[e3].uniforms) : t3.uniforms, i3;
    }, acquireProgram: function(e3, i3) {
      let n3;
      for (let t3 = 0, r3 = h2.length; t3 < r3; t3++) {
        const e4 = h2[t3];
        if (e4.cacheKey === i3) {
          n3 = e4, ++n3.usedTimes;
          break;
        }
      }
      return void 0 === n3 && (n3 = new nl(t2, i3, e3, a2), h2.push(n3)), n3;
    }, releaseProgram: function(t3) {
      if (0 === --t3.usedTimes) {
        const e3 = h2.indexOf(t3);
        h2[e3] = h2[h2.length - 1], h2.pop(), t3.destroy();
      }
    }, releaseShaderCache: function(t3) {
      l2.remove(t3);
    }, programs: h2, dispose: function() {
      l2.dispose();
    } };
  }
  function ll() {
    let t2 = /* @__PURE__ */ new WeakMap();
    return { has: function(e2) {
      return t2.has(e2);
    }, get: function(e2) {
      let i2 = t2.get(e2);
      return void 0 === i2 && (i2 = {}, t2.set(e2, i2)), i2;
    }, remove: function(e2) {
      t2.delete(e2);
    }, update: function(e2, i2, n2) {
      t2.get(e2)[i2] = n2;
    }, dispose: function() {
      t2 = /* @__PURE__ */ new WeakMap();
    } };
  }
  function cl(t2, e2) {
    return t2.groupOrder !== e2.groupOrder ? t2.groupOrder - e2.groupOrder : t2.renderOrder !== e2.renderOrder ? t2.renderOrder - e2.renderOrder : t2.material.id !== e2.material.id ? t2.material.id - e2.material.id : t2.z !== e2.z ? t2.z - e2.z : t2.id - e2.id;
  }
  function hl(t2, e2) {
    return t2.groupOrder !== e2.groupOrder ? t2.groupOrder - e2.groupOrder : t2.renderOrder !== e2.renderOrder ? t2.renderOrder - e2.renderOrder : t2.z !== e2.z ? e2.z - t2.z : t2.id - e2.id;
  }
  function dl() {
    const t2 = [];
    let e2 = 0;
    const i2 = [], n2 = [], r2 = [];
    function a2(i3, n3, r3, a3, s2, o2) {
      let l2 = t2[e2];
      return void 0 === l2 ? (l2 = { id: i3.id, object: i3, geometry: n3, material: r3, groupOrder: a3, renderOrder: i3.renderOrder, z: s2, group: o2 }, t2[e2] = l2) : (l2.id = i3.id, l2.object = i3, l2.geometry = n3, l2.material = r3, l2.groupOrder = a3, l2.renderOrder = i3.renderOrder, l2.z = s2, l2.group = o2), e2++, l2;
    }
    return { opaque: i2, transmissive: n2, transparent: r2, init: function() {
      e2 = 0, i2.length = 0, n2.length = 0, r2.length = 0;
    }, push: function(t3, e3, s2, o2, l2, c2) {
      const h2 = a2(t3, e3, s2, o2, l2, c2);
      s2.transmission > 0 ? n2.push(h2) : true === s2.transparent ? r2.push(h2) : i2.push(h2);
    }, unshift: function(t3, e3, s2, o2, l2, c2) {
      const h2 = a2(t3, e3, s2, o2, l2, c2);
      s2.transmission > 0 ? n2.unshift(h2) : true === s2.transparent ? r2.unshift(h2) : i2.unshift(h2);
    }, finish: function() {
      for (let i3 = e2, n3 = t2.length; i3 < n3; i3++) {
        const e3 = t2[i3];
        if (null === e3.id)
          break;
        e3.id = null, e3.object = null, e3.geometry = null, e3.material = null, e3.group = null;
      }
    }, sort: function(t3, e3) {
      i2.length > 1 && i2.sort(t3 || cl), n2.length > 1 && n2.sort(e3 || hl), r2.length > 1 && r2.sort(e3 || hl);
    } };
  }
  function ul() {
    let t2 = /* @__PURE__ */ new WeakMap();
    return { get: function(e2, i2) {
      const n2 = t2.get(e2);
      let r2;
      return void 0 === n2 ? (r2 = new dl(), t2.set(e2, [r2])) : i2 >= n2.length ? (r2 = new dl(), n2.push(r2)) : r2 = n2[i2], r2;
    }, dispose: function() {
      t2 = /* @__PURE__ */ new WeakMap();
    } };
  }
  function pl() {
    const t2 = {};
    return { get: function(e2) {
      if (void 0 !== t2[e2.id])
        return t2[e2.id];
      let i2;
      switch (e2.type) {
        case "DirectionalLight":
          i2 = { direction: new fi(), color: new or() };
          break;
        case "SpotLight":
          i2 = { position: new fi(), direction: new fi(), color: new or(), distance: 0, coneCos: 0, penumbraCos: 0, decay: 0 };
          break;
        case "PointLight":
          i2 = { position: new fi(), color: new or(), distance: 0, decay: 0 };
          break;
        case "HemisphereLight":
          i2 = { direction: new fi(), skyColor: new or(), groundColor: new or() };
          break;
        case "RectAreaLight":
          i2 = { color: new or(), position: new fi(), halfWidth: new fi(), halfHeight: new fi() };
      }
      return t2[e2.id] = i2, i2;
    } };
  }
  var fl = 0;
  function ml(t2, e2) {
    return (e2.castShadow ? 2 : 0) - (t2.castShadow ? 2 : 0) + (e2.map ? 1 : 0) - (t2.map ? 1 : 0);
  }
  function gl(t2) {
    const e2 = new pl(), i2 = /* @__PURE__ */ (function() {
      const t3 = {};
      return { get: function(e3) {
        if (void 0 !== t3[e3.id])
          return t3[e3.id];
        let i3;
        switch (e3.type) {
          case "DirectionalLight":
          case "SpotLight":
            i3 = { shadowIntensity: 1, shadowBias: 0, shadowNormalBias: 0, shadowRadius: 1, shadowMapSize: new ui() };
            break;
          case "PointLight":
            i3 = { shadowIntensity: 1, shadowBias: 0, shadowNormalBias: 0, shadowRadius: 1, shadowMapSize: new ui(), shadowCameraNear: 1, shadowCameraFar: 1e3 };
        }
        return t3[e3.id] = i3, i3;
      } };
    })(), n2 = { version: 0, hash: { directionalLength: -1, pointLength: -1, spotLength: -1, rectAreaLength: -1, hemiLength: -1, numDirectionalShadows: -1, numPointShadows: -1, numSpotShadows: -1, numSpotMaps: -1, numLightProbes: -1 }, ambient: [0, 0, 0], probe: [], directional: [], directionalShadow: [], directionalShadowMap: [], directionalShadowMatrix: [], spot: [], spotLightMap: [], spotShadow: [], spotShadowMap: [], spotLightMatrix: [], rectArea: [], rectAreaLTC1: null, rectAreaLTC2: null, point: [], pointShadow: [], pointShadowMap: [], pointShadowMatrix: [], hemi: [], numSpotLightShadowsWithMaps: 0, numLightProbes: 0 };
    for (let o2 = 0; o2 < 9; o2++)
      n2.probe.push(new fi());
    const r2 = new fi(), a2 = new mn(), s2 = new mn();
    return { setup: function(r3) {
      let a3 = 0, s3 = 0, o2 = 0;
      for (let t3 = 0; t3 < 9; t3++)
        n2.probe[t3].set(0, 0, 0);
      let l2 = 0, c2 = 0, h2 = 0, d2 = 0, u2 = 0, p2 = 0, f3 = 0, m2 = 0, g2 = 0, v2 = 0, x2 = 0;
      r3.sort(ml);
      for (let t3 = 0, M2 = r3.length; t3 < M2; t3++) {
        const y3 = r3[t3], M3 = y3.color, _2 = y3.intensity, S2 = y3.distance, b2 = y3.shadow && y3.shadow.map ? y3.shadow.map.texture : null;
        if (y3.isAmbientLight)
          a3 += M3.r * _2, s3 += M3.g * _2, o2 += M3.b * _2;
        else if (y3.isLightProbe) {
          for (let t4 = 0; t4 < 9; t4++)
            n2.probe[t4].addScaledVector(y3.sh.coefficients[t4], _2);
          x2++;
        } else if (y3.isDirectionalLight) {
          const t4 = e2.get(y3);
          if (t4.color.copy(y3.color).multiplyScalar(y3.intensity), y3.castShadow) {
            const t5 = y3.shadow, e3 = i2.get(y3);
            e3.shadowIntensity = t5.intensity, e3.shadowBias = t5.bias, e3.shadowNormalBias = t5.normalBias, e3.shadowRadius = t5.radius, e3.shadowMapSize = t5.mapSize, n2.directionalShadow[l2] = e3, n2.directionalShadowMap[l2] = b2, n2.directionalShadowMatrix[l2] = y3.shadow.matrix, p2++;
          }
          n2.directional[l2] = t4, l2++;
        } else if (y3.isSpotLight) {
          const t4 = e2.get(y3);
          t4.position.setFromMatrixPosition(y3.matrixWorld), t4.color.copy(M3).multiplyScalar(_2), t4.distance = S2, t4.coneCos = Math.cos(y3.angle), t4.penumbraCos = Math.cos(y3.angle * (1 - y3.penumbra)), t4.decay = y3.decay, n2.spot[h2] = t4;
          const r4 = y3.shadow;
          if (y3.map && (n2.spotLightMap[g2] = y3.map, g2++, r4.updateMatrices(y3), y3.castShadow && v2++), n2.spotLightMatrix[h2] = r4.matrix, y3.castShadow) {
            const t5 = i2.get(y3);
            t5.shadowIntensity = r4.intensity, t5.shadowBias = r4.bias, t5.shadowNormalBias = r4.normalBias, t5.shadowRadius = r4.radius, t5.shadowMapSize = r4.mapSize, n2.spotShadow[h2] = t5, n2.spotShadowMap[h2] = b2, m2++;
          }
          h2++;
        } else if (y3.isRectAreaLight) {
          const t4 = e2.get(y3);
          t4.color.copy(M3).multiplyScalar(_2), t4.halfWidth.set(0.5 * y3.width, 0, 0), t4.halfHeight.set(0, 0.5 * y3.height, 0), n2.rectArea[d2] = t4, d2++;
        } else if (y3.isPointLight) {
          const t4 = e2.get(y3);
          if (t4.color.copy(y3.color).multiplyScalar(y3.intensity), t4.distance = y3.distance, t4.decay = y3.decay, y3.castShadow) {
            const t5 = y3.shadow, e3 = i2.get(y3);
            e3.shadowIntensity = t5.intensity, e3.shadowBias = t5.bias, e3.shadowNormalBias = t5.normalBias, e3.shadowRadius = t5.radius, e3.shadowMapSize = t5.mapSize, e3.shadowCameraNear = t5.camera.near, e3.shadowCameraFar = t5.camera.far, n2.pointShadow[c2] = e3, n2.pointShadowMap[c2] = b2, n2.pointShadowMatrix[c2] = y3.shadow.matrix, f3++;
          }
          n2.point[c2] = t4, c2++;
        } else if (y3.isHemisphereLight) {
          const t4 = e2.get(y3);
          t4.skyColor.copy(y3.color).multiplyScalar(_2), t4.groundColor.copy(y3.groundColor).multiplyScalar(_2), n2.hemi[u2] = t4, u2++;
        }
      }
      d2 > 0 && (true === t2.has("OES_texture_float_linear") ? (n2.rectAreaLTC1 = $a.LTC_FLOAT_1, n2.rectAreaLTC2 = $a.LTC_FLOAT_2) : (n2.rectAreaLTC1 = $a.LTC_HALF_1, n2.rectAreaLTC2 = $a.LTC_HALF_2)), n2.ambient[0] = a3, n2.ambient[1] = s3, n2.ambient[2] = o2;
      const y2 = n2.hash;
      (y2.directionalLength !== l2 || y2.pointLength !== c2 || y2.spotLength !== h2 || y2.rectAreaLength !== d2 || y2.hemiLength !== u2 || y2.numDirectionalShadows !== p2 || y2.numPointShadows !== f3 || y2.numSpotShadows !== m2 || y2.numSpotMaps !== g2 || y2.numLightProbes !== x2) && (n2.directional.length = l2, n2.spot.length = h2, n2.rectArea.length = d2, n2.point.length = c2, n2.hemi.length = u2, n2.directionalShadow.length = p2, n2.directionalShadowMap.length = p2, n2.pointShadow.length = f3, n2.pointShadowMap.length = f3, n2.spotShadow.length = m2, n2.spotShadowMap.length = m2, n2.directionalShadowMatrix.length = p2, n2.pointShadowMatrix.length = f3, n2.spotLightMatrix.length = m2 + g2 - v2, n2.spotLightMap.length = g2, n2.numSpotLightShadowsWithMaps = v2, n2.numLightProbes = x2, y2.directionalLength = l2, y2.pointLength = c2, y2.spotLength = h2, y2.rectAreaLength = d2, y2.hemiLength = u2, y2.numDirectionalShadows = p2, y2.numPointShadows = f3, y2.numSpotShadows = m2, y2.numSpotMaps = g2, y2.numLightProbes = x2, n2.version = fl++);
    }, setupView: function(t3, e3) {
      let i3 = 0, o2 = 0, l2 = 0, c2 = 0, h2 = 0;
      const d2 = e3.matrixWorldInverse;
      for (let u2 = 0, p2 = t3.length; u2 < p2; u2++) {
        const e4 = t3[u2];
        if (e4.isDirectionalLight) {
          const t4 = n2.directional[i3];
          t4.direction.setFromMatrixPosition(e4.matrixWorld), r2.setFromMatrixPosition(e4.target.matrixWorld), t4.direction.sub(r2), t4.direction.transformDirection(d2), i3++;
        } else if (e4.isSpotLight) {
          const t4 = n2.spot[l2];
          t4.position.setFromMatrixPosition(e4.matrixWorld), t4.position.applyMatrix4(d2), t4.direction.setFromMatrixPosition(e4.matrixWorld), r2.setFromMatrixPosition(e4.target.matrixWorld), t4.direction.sub(r2), t4.direction.transformDirection(d2), l2++;
        } else if (e4.isRectAreaLight) {
          const t4 = n2.rectArea[c2];
          t4.position.setFromMatrixPosition(e4.matrixWorld), t4.position.applyMatrix4(d2), s2.identity(), a2.copy(e4.matrixWorld), a2.premultiply(d2), s2.extractRotation(a2), t4.halfWidth.set(0.5 * e4.width, 0, 0), t4.halfHeight.set(0, 0.5 * e4.height, 0), t4.halfWidth.applyMatrix4(s2), t4.halfHeight.applyMatrix4(s2), c2++;
        } else if (e4.isPointLight) {
          const t4 = n2.point[o2];
          t4.position.setFromMatrixPosition(e4.matrixWorld), t4.position.applyMatrix4(d2), o2++;
        } else if (e4.isHemisphereLight) {
          const t4 = n2.hemi[h2];
          t4.direction.setFromMatrixPosition(e4.matrixWorld), t4.direction.transformDirection(d2), h2++;
        }
      }
    }, state: n2 };
  }
  function vl(t2) {
    const e2 = new gl(t2), i2 = [], n2 = [], r2 = { lightsArray: i2, shadowsArray: n2, camera: null, lights: e2, transmissionRenderTarget: {} };
    return { init: function(t3) {
      r2.camera = t3, i2.length = 0, n2.length = 0;
    }, state: r2, setupLights: function() {
      e2.setup(i2);
    }, setupLightsView: function(t3) {
      e2.setupView(i2, t3);
    }, pushLight: function(t3) {
      i2.push(t3);
    }, pushShadow: function(t3) {
      n2.push(t3);
    } };
  }
  function xl(t2) {
    let e2 = /* @__PURE__ */ new WeakMap();
    return { get: function(i2, n2 = 0) {
      const r2 = e2.get(i2);
      let a2;
      return void 0 === r2 ? (a2 = new vl(t2), e2.set(i2, [a2])) : n2 >= r2.length ? (a2 = new vl(t2), r2.push(a2)) : a2 = r2[n2], a2;
    }, dispose: function() {
      e2 = /* @__PURE__ */ new WeakMap();
    } };
  }
  function yl(t2, e2, i2) {
    let n2 = new Ia();
    const r2 = new ui(), a2 = new ui(), s2 = new Fi(), o2 = new Na({ depthPacking: 3201 }), l2 = new Oa(), c2 = {}, h2 = i2.maxTextureSize, d2 = { [at]: 1, [st]: 0, [ot]: 2 }, u2 = new Xr({ defines: { VSM_SAMPLES: 8 }, uniforms: { shadow_pass: { value: null }, resolution: { value: new ui() }, radius: { value: 4 } }, vertexShader: "void main() {\n	gl_Position = vec4( position, 1.0 );\n}", fragmentShader: "uniform sampler2D shadow_pass;\nuniform vec2 resolution;\nuniform float radius;\n#include <packing>\nvoid main() {\n	const float samples = float( VSM_SAMPLES );\n	float mean = 0.0;\n	float squared_mean = 0.0;\n	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );\n	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;\n	for ( float i = 0.0; i < samples; i ++ ) {\n		float uvOffset = uvStart + i * uvStride;\n		#ifdef HORIZONTAL_PASS\n			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );\n			mean += distribution.x;\n			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;\n		#else\n			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );\n			mean += depth;\n			squared_mean += depth * depth;\n		#endif\n	}\n	mean = mean / samples;\n	squared_mean = squared_mean / samples;\n	float std_dev = sqrt( squared_mean - mean * mean );\n	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );\n}" }), p2 = u2.clone();
    p2.defines.HORIZONTAL_PASS = 1;
    const f3 = new Tr();
    f3.setAttribute("position", new mr(new Float32Array([-1, -1, 0.5, 3, -1, 0.5, -1, 3, 0.5]), 3));
    const m2 = new Br(f3, u2), g2 = this;
    this.enabled = false, this.autoUpdate = true, this.needsUpdate = false, this.type = 1;
    let v2 = this.type;
    function x2(i3, n3) {
      const a3 = e2.update(m2);
      u2.defines.VSM_SAMPLES !== i3.blurSamples && (u2.defines.VSM_SAMPLES = i3.blurSamples, p2.defines.VSM_SAMPLES = i3.blurSamples, u2.needsUpdate = true, p2.needsUpdate = true), null === i3.mapPass && (i3.mapPass = new zi(r2.x, r2.y)), u2.uniforms.shadow_pass.value = i3.map.texture, u2.uniforms.resolution.value = i3.mapSize, u2.uniforms.radius.value = i3.radius, t2.setRenderTarget(i3.mapPass), t2.clear(), t2.renderBufferDirect(n3, null, a3, u2, m2, null), p2.uniforms.shadow_pass.value = i3.mapPass.texture, p2.uniforms.resolution.value = i3.mapSize, p2.uniforms.radius.value = i3.radius, t2.setRenderTarget(i3.map), t2.clear(), t2.renderBufferDirect(n3, null, a3, p2, m2, null);
    }
    function y2(e3, i3, n3, r3) {
      let a3 = null;
      const s3 = true === n3.isPointLight ? e3.customDistanceMaterial : e3.customDepthMaterial;
      if (void 0 !== s3)
        a3 = s3;
      else if (a3 = true === n3.isPointLight ? l2 : o2, t2.localClippingEnabled && true === i3.clipShadows && Array.isArray(i3.clippingPlanes) && 0 !== i3.clippingPlanes.length || i3.displacementMap && 0 !== i3.displacementScale || i3.alphaMap && i3.alphaTest > 0 || i3.map && i3.alphaTest > 0 || true === i3.alphaToCoverage) {
        const t3 = a3.uuid, e4 = i3.uuid;
        let n4 = c2[t3];
        void 0 === n4 && (n4 = {}, c2[t3] = n4);
        let r4 = n4[e4];
        void 0 === r4 && (r4 = a3.clone(), n4[e4] = r4, i3.addEventListener("dispose", _2)), a3 = r4;
      }
      return a3.visible = i3.visible, a3.wireframe = i3.wireframe, a3.side = 3 === r3 ? null !== i3.shadowSide ? i3.shadowSide : i3.side : null !== i3.shadowSide ? i3.shadowSide : d2[i3.side], a3.alphaMap = i3.alphaMap, a3.alphaTest = true === i3.alphaToCoverage ? 0.5 : i3.alphaTest, a3.map = i3.map, a3.clipShadows = i3.clipShadows, a3.clippingPlanes = i3.clippingPlanes, a3.clipIntersection = i3.clipIntersection, a3.displacementMap = i3.displacementMap, a3.displacementScale = i3.displacementScale, a3.displacementBias = i3.displacementBias, a3.wireframeLinewidth = i3.wireframeLinewidth, a3.linewidth = i3.linewidth, true === n3.isPointLight && true === a3.isMeshDistanceMaterial && (t2.properties.get(a3).light = n3), a3;
    }
    function M2(i3, r3, a3, s3, o3) {
      if (false === i3.visible)
        return;
      if (i3.layers.test(r3.layers) && (i3.isMesh || i3.isLine || i3.isPoints) && (i3.castShadow || i3.receiveShadow && 3 === o3) && (!i3.frustumCulled || n2.intersectsObject(i3))) {
        i3.modelViewMatrix.multiplyMatrices(a3.matrixWorldInverse, i3.matrixWorld);
        const n3 = e2.update(i3), l4 = i3.material;
        if (Array.isArray(l4)) {
          const e3 = n3.groups;
          for (let c3 = 0, h3 = e3.length; c3 < h3; c3++) {
            const h4 = e3[c3], d3 = l4[h4.materialIndex];
            if (d3 && d3.visible) {
              const e4 = y2(i3, d3, s3, o3);
              i3.onBeforeShadow(t2, i3, r3, a3, n3, e4, h4), t2.renderBufferDirect(a3, null, n3, e4, i3, h4), i3.onAfterShadow(t2, i3, r3, a3, n3, e4, h4);
            }
          }
        } else if (l4.visible) {
          const e3 = y2(i3, l4, s3, o3);
          i3.onBeforeShadow(t2, i3, r3, a3, n3, e3, null), t2.renderBufferDirect(a3, null, n3, e3, i3, null), i3.onAfterShadow(t2, i3, r3, a3, n3, e3, null);
        }
      }
      const l3 = i3.children;
      for (let t3 = 0, e3 = l3.length; t3 < e3; t3++)
        M2(l3[t3], r3, a3, s3, o3);
    }
    function _2(t3) {
      t3.target.removeEventListener("dispose", _2);
      for (const e3 in c2) {
        const i3 = c2[e3], n3 = t3.target.uuid;
        n3 in i3 && (i3[n3].dispose(), delete i3[n3]);
      }
    }
    this.render = function(e3, i3, o3) {
      if (false === g2.enabled || false === g2.autoUpdate && false === g2.needsUpdate || 0 === e3.length)
        return;
      const l3 = t2.getRenderTarget(), c3 = t2.getActiveCubeFace(), d3 = t2.getActiveMipmapLevel(), u3 = t2.state;
      u3.setBlending(0), u3.buffers.depth.getReversed() ? u3.buffers.color.setClear(0, 0, 0, 0) : u3.buffers.color.setClear(1, 1, 1, 1), u3.buffers.depth.setTest(true), u3.setScissorTest(false);
      const p3 = 3 !== v2 && 3 === this.type, f4 = 3 === v2 && 3 !== this.type;
      for (let m3 = 0, g3 = e3.length; m3 < g3; m3++) {
        const l4 = e3[m3], c4 = l4.shadow;
        if (void 0 === c4) {
          console.warn("THREE.WebGLShadowMap:", l4, "has no shadow.");
          continue;
        }
        if (false === c4.autoUpdate && false === c4.needsUpdate)
          continue;
        r2.copy(c4.mapSize);
        const d4 = c4.getFrameExtents();
        if (r2.multiply(d4), a2.copy(c4.mapSize), (r2.x > h2 || r2.y > h2) && (r2.x > h2 && (a2.x = Math.floor(h2 / d4.x), r2.x = a2.x * d4.x, c4.mapSize.x = a2.x), r2.y > h2 && (a2.y = Math.floor(h2 / d4.y), r2.y = a2.y * d4.y, c4.mapSize.y = a2.y)), null === c4.map || true === p3 || true === f4) {
          const t3 = 3 !== this.type ? { minFilter: kt, magFilter: kt } : {};
          null !== c4.map && c4.map.dispose(), c4.map = new zi(r2.x, r2.y, t3), c4.map.texture.name = l4.name + ".shadowMap", c4.camera.updateProjectionMatrix();
        }
        t2.setRenderTarget(c4.map), t2.clear();
        const g4 = c4.getViewportCount();
        for (let t3 = 0; t3 < g4; t3++) {
          const e4 = c4.getViewport(t3);
          s2.set(a2.x * e4.x, a2.y * e4.y, a2.x * e4.z, a2.y * e4.w), u3.viewport(s2), c4.updateMatrices(l4, t3), n2 = c4.getFrustum(), M2(i3, o3, c4.camera, l4, this.type);
        }
        true !== c4.isPointLightShadow && 3 === this.type && x2(c4, o3), c4.needsUpdate = false;
      }
      v2 = this.type, g2.needsUpdate = false, t2.setRenderTarget(l3, c3, d3);
    };
  }
  var Ml = { [Tt]: 1, [Rt]: 6, [Pt]: 7, [Ct]: 5, [At]: 0, [It]: 2, [Ut]: 4, [Lt]: 3 };
  function _l(t2, e2) {
    const i2 = new function() {
      let e3 = false;
      const i3 = new Fi();
      let n3 = null;
      const r3 = new Fi(0, 0, 0, 0);
      return { setMask: function(i4) {
        n3 !== i4 && !e3 && (t2.colorMask(i4, i4, i4, i4), n3 = i4);
      }, setLocked: function(t3) {
        e3 = t3;
      }, setClear: function(e4, n4, a3, s3, o3) {
        true === o3 && (e4 *= s3, n4 *= s3, a3 *= s3), i3.set(e4, n4, a3, s3), false === r3.equals(i3) && (t2.clearColor(e4, n4, a3, s3), r3.copy(i3));
      }, reset: function() {
        e3 = false, n3 = null, r3.set(-1, 0, 0, 0);
      } };
    }(), n2 = new function() {
      let i3 = false, n3 = false, r3 = null, a3 = null, s3 = null;
      return { setReversed: function(t3) {
        if (n3 !== t3) {
          const i4 = e2.get("EXT_clip_control");
          i4.clipControlEXT(i4.LOWER_LEFT_EXT, t3 ? i4.ZERO_TO_ONE_EXT : i4.NEGATIVE_ONE_TO_ONE_EXT), n3 = t3;
          const r4 = s3;
          s3 = null, this.setClear(r4);
        }
      }, getReversed: function() {
        return n3;
      }, setTest: function(e3) {
        e3 ? k2(t2.DEPTH_TEST) : V(t2.DEPTH_TEST);
      }, setMask: function(e3) {
        r3 !== e3 && !i3 && (t2.depthMask(e3), r3 = e3);
      }, setFunc: function(e3) {
        if (n3 && (e3 = Ml[e3]), a3 !== e3) {
          switch (e3) {
            case 0:
              t2.depthFunc(t2.NEVER);
              break;
            case 1:
              t2.depthFunc(t2.ALWAYS);
              break;
            case 2:
              t2.depthFunc(t2.LESS);
              break;
            case 3:
            default:
              t2.depthFunc(t2.LEQUAL);
              break;
            case 4:
              t2.depthFunc(t2.EQUAL);
              break;
            case 5:
              t2.depthFunc(t2.GEQUAL);
              break;
            case 6:
              t2.depthFunc(t2.GREATER);
              break;
            case 7:
              t2.depthFunc(t2.NOTEQUAL);
          }
          a3 = e3;
        }
      }, setLocked: function(t3) {
        i3 = t3;
      }, setClear: function(e3) {
        s3 !== e3 && (n3 && (e3 = 1 - e3), t2.clearDepth(e3), s3 = e3);
      }, reset: function() {
        i3 = false, r3 = null, a3 = null, s3 = null, n3 = false;
      } };
    }(), r2 = new function() {
      let e3 = false, i3 = null, n3 = null, r3 = null, a3 = null, s3 = null, o3 = null, l3 = null, c3 = null;
      return { setTest: function(i4) {
        e3 || (i4 ? k2(t2.STENCIL_TEST) : V(t2.STENCIL_TEST));
      }, setMask: function(n4) {
        i3 !== n4 && !e3 && (t2.stencilMask(n4), i3 = n4);
      }, setFunc: function(e4, i4, s4) {
        (n3 !== e4 || r3 !== i4 || a3 !== s4) && (t2.stencilFunc(e4, i4, s4), n3 = e4, r3 = i4, a3 = s4);
      }, setOp: function(e4, i4, n4) {
        (s3 !== e4 || o3 !== i4 || l3 !== n4) && (t2.stencilOp(e4, i4, n4), s3 = e4, o3 = i4, l3 = n4);
      }, setLocked: function(t3) {
        e3 = t3;
      }, setClear: function(e4) {
        c3 !== e4 && (t2.clearStencil(e4), c3 = e4);
      }, reset: function() {
        e3 = false, i3 = null, n3 = null, r3 = null, a3 = null, s3 = null, o3 = null, l3 = null, c3 = null;
      } };
    }(), a2 = /* @__PURE__ */ new WeakMap(), s2 = /* @__PURE__ */ new WeakMap();
    let o2 = {}, l2 = {}, c2 = /* @__PURE__ */ new WeakMap(), h2 = [], d2 = null, u2 = false, p2 = null, f3 = null, m2 = null, g2 = null, v2 = null, x2 = null, y2 = null, M2 = new or(0, 0, 0), _2 = 0, S2 = false, b2 = null, E2 = null, w2 = null, T2 = null, A2 = null;
    const R2 = t2.getParameter(t2.MAX_COMBINED_TEXTURE_IMAGE_UNITS);
    let C2 = false, P2 = 0;
    const L2 = t2.getParameter(t2.VERSION);
    -1 !== L2.indexOf("WebGL") ? (P2 = parseFloat(/^WebGL (\d)/.exec(L2)[1]), C2 = P2 >= 1) : -1 !== L2.indexOf("OpenGL ES") && (P2 = parseFloat(/^OpenGL ES (\d)/.exec(L2)[1]), C2 = P2 >= 2);
    let I2 = null, U = {};
    const D = t2.getParameter(t2.SCISSOR_BOX), N = t2.getParameter(t2.VIEWPORT), O2 = new Fi().fromArray(D), F = new Fi().fromArray(N);
    function B(e3, i3, n3, r3) {
      const a3 = new Uint8Array(4), s3 = t2.createTexture();
      t2.bindTexture(e3, s3), t2.texParameteri(e3, t2.TEXTURE_MIN_FILTER, t2.NEAREST), t2.texParameteri(e3, t2.TEXTURE_MAG_FILTER, t2.NEAREST);
      for (let o3 = 0; o3 < n3; o3++)
        e3 === t2.TEXTURE_3D || e3 === t2.TEXTURE_2D_ARRAY ? t2.texImage3D(i3, 0, t2.RGBA, 1, 1, r3, 0, t2.RGBA, t2.UNSIGNED_BYTE, a3) : t2.texImage2D(i3 + o3, 0, t2.RGBA, 1, 1, 0, t2.RGBA, t2.UNSIGNED_BYTE, a3);
      return s3;
    }
    const z2 = {};
    function k2(e3) {
      true !== o2[e3] && (t2.enable(e3), o2[e3] = true);
    }
    function V(e3) {
      false !== o2[e3] && (t2.disable(e3), o2[e3] = false);
    }
    z2[t2.TEXTURE_2D] = B(t2.TEXTURE_2D, t2.TEXTURE_2D, 1), z2[t2.TEXTURE_CUBE_MAP] = B(t2.TEXTURE_CUBE_MAP, t2.TEXTURE_CUBE_MAP_POSITIVE_X, 6), z2[t2.TEXTURE_2D_ARRAY] = B(t2.TEXTURE_2D_ARRAY, t2.TEXTURE_2D_ARRAY, 1, 1), z2[t2.TEXTURE_3D] = B(t2.TEXTURE_3D, t2.TEXTURE_3D, 1, 1), i2.setClear(0, 0, 0, 1), n2.setClear(1), r2.setClear(0), k2(t2.DEPTH_TEST), n2.setFunc(3), X(false), j(1), k2(t2.CULL_FACE), W(0);
    const H = { [lt]: t2.FUNC_ADD, [ct]: t2.FUNC_SUBTRACT, [ht]: t2.FUNC_REVERSE_SUBTRACT };
    H[103] = t2.MIN, H[104] = t2.MAX;
    const G = { [dt]: t2.ZERO, [ut]: t2.ONE, [pt]: t2.SRC_COLOR, [mt]: t2.SRC_ALPHA, [_t]: t2.SRC_ALPHA_SATURATE, [yt]: t2.DST_COLOR, [vt]: t2.DST_ALPHA, [ft]: t2.ONE_MINUS_SRC_COLOR, [gt]: t2.ONE_MINUS_SRC_ALPHA, [Mt]: t2.ONE_MINUS_DST_COLOR, [xt]: t2.ONE_MINUS_DST_ALPHA, [St]: t2.CONSTANT_COLOR, [bt]: t2.ONE_MINUS_CONSTANT_COLOR, [Et]: t2.CONSTANT_ALPHA, [wt]: t2.ONE_MINUS_CONSTANT_ALPHA };
    function W(e3, i3, n3, r3, a3, s3, o3, l3, c3, h3) {
      if (0 !== e3) {
        if (false === u2 && (k2(t2.BLEND), u2 = true), 5 === e3)
          a3 = a3 || i3, s3 = s3 || n3, o3 = o3 || r3, (i3 !== f3 || a3 !== v2) && (t2.blendEquationSeparate(H[i3], H[a3]), f3 = i3, v2 = a3), (n3 !== m2 || r3 !== g2 || s3 !== x2 || o3 !== y2) && (t2.blendFuncSeparate(G[n3], G[r3], G[s3], G[o3]), m2 = n3, g2 = r3, x2 = s3, y2 = o3), (false === l3.equals(M2) || c3 !== _2) && (t2.blendColor(l3.r, l3.g, l3.b, c3), M2.copy(l3), _2 = c3), p2 = e3, S2 = false;
        else if (e3 !== p2 || h3 !== S2) {
          if ((f3 !== lt || v2 !== lt) && (t2.blendEquation(t2.FUNC_ADD), f3 = lt, v2 = lt), h3)
            switch (e3) {
              case 1:
                t2.blendFuncSeparate(t2.ONE, t2.ONE_MINUS_SRC_ALPHA, t2.ONE, t2.ONE_MINUS_SRC_ALPHA);
                break;
              case 2:
                t2.blendFunc(t2.ONE, t2.ONE);
                break;
              case 3:
                t2.blendFuncSeparate(t2.ZERO, t2.ONE_MINUS_SRC_COLOR, t2.ZERO, t2.ONE);
                break;
              case 4:
                t2.blendFuncSeparate(t2.DST_COLOR, t2.ONE_MINUS_SRC_ALPHA, t2.ZERO, t2.ONE);
                break;
              default:
                console.error("THREE.WebGLState: Invalid blending: ", e3);
            }
          else
            switch (e3) {
              case 1:
                t2.blendFuncSeparate(t2.SRC_ALPHA, t2.ONE_MINUS_SRC_ALPHA, t2.ONE, t2.ONE_MINUS_SRC_ALPHA);
                break;
              case 2:
                t2.blendFuncSeparate(t2.SRC_ALPHA, t2.ONE, t2.ONE, t2.ONE);
                break;
              case 3:
                console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");
                break;
              case 4:
                console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");
                break;
              default:
                console.error("THREE.WebGLState: Invalid blending: ", e3);
            }
          m2 = null, g2 = null, x2 = null, y2 = null, M2.set(0, 0, 0), _2 = 0, p2 = e3, S2 = h3;
        }
      } else
        true === u2 && (V(t2.BLEND), u2 = false);
    }
    function X(e3) {
      b2 !== e3 && (t2.frontFace(e3 ? t2.CW : t2.CCW), b2 = e3);
    }
    function j(e3) {
      0 !== e3 ? (k2(t2.CULL_FACE), e3 !== E2 && t2.cullFace(1 === e3 ? t2.BACK : 2 === e3 ? t2.FRONT : t2.FRONT_AND_BACK)) : V(t2.CULL_FACE), E2 = e3;
    }
    function Y(e3, i3, n3) {
      e3 ? (k2(t2.POLYGON_OFFSET_FILL), (T2 !== i3 || A2 !== n3) && (t2.polygonOffset(i3, n3), T2 = i3, A2 = n3)) : V(t2.POLYGON_OFFSET_FILL);
    }
    return { buffers: { color: i2, depth: n2, stencil: r2 }, enable: k2, disable: V, bindFramebuffer: function(e3, i3) {
      return l2[e3] !== i3 && (t2.bindFramebuffer(e3, i3), l2[e3] = i3, e3 === t2.DRAW_FRAMEBUFFER && (l2[t2.FRAMEBUFFER] = i3), e3 === t2.FRAMEBUFFER && (l2[t2.DRAW_FRAMEBUFFER] = i3), true);
    }, drawBuffers: function(e3, i3) {
      let n3 = h2, r3 = false;
      if (e3) {
        n3 = c2.get(i3), void 0 === n3 && (n3 = [], c2.set(i3, n3));
        const a3 = e3.textures;
        if (n3.length !== a3.length || n3[0] !== t2.COLOR_ATTACHMENT0) {
          for (let e4 = 0, i4 = a3.length; e4 < i4; e4++)
            n3[e4] = t2.COLOR_ATTACHMENT0 + e4;
          n3.length = a3.length, r3 = true;
        }
      } else
        n3[0] !== t2.BACK && (n3[0] = t2.BACK, r3 = true);
      r3 && t2.drawBuffers(n3);
    }, useProgram: function(e3) {
      return d2 !== e3 && (t2.useProgram(e3), d2 = e3, true);
    }, setBlending: W, setMaterial: function(e3, a3) {
      2 === e3.side ? V(t2.CULL_FACE) : k2(t2.CULL_FACE);
      let s3 = 1 === e3.side;
      a3 && (s3 = !s3), X(s3), 1 === e3.blending && false === e3.transparent ? W(0) : W(e3.blending, e3.blendEquation, e3.blendSrc, e3.blendDst, e3.blendEquationAlpha, e3.blendSrcAlpha, e3.blendDstAlpha, e3.blendColor, e3.blendAlpha, e3.premultipliedAlpha), n2.setFunc(e3.depthFunc), n2.setTest(e3.depthTest), n2.setMask(e3.depthWrite), i2.setMask(e3.colorWrite);
      const o3 = e3.stencilWrite;
      r2.setTest(o3), o3 && (r2.setMask(e3.stencilWriteMask), r2.setFunc(e3.stencilFunc, e3.stencilRef, e3.stencilFuncMask), r2.setOp(e3.stencilFail, e3.stencilZFail, e3.stencilZPass)), Y(e3.polygonOffset, e3.polygonOffsetFactor, e3.polygonOffsetUnits), true === e3.alphaToCoverage ? k2(t2.SAMPLE_ALPHA_TO_COVERAGE) : V(t2.SAMPLE_ALPHA_TO_COVERAGE);
    }, setFlipSided: X, setCullFace: j, setLineWidth: function(e3) {
      e3 !== w2 && (C2 && t2.lineWidth(e3), w2 = e3);
    }, setPolygonOffset: Y, setScissorTest: function(e3) {
      e3 ? k2(t2.SCISSOR_TEST) : V(t2.SCISSOR_TEST);
    }, activeTexture: function(e3) {
      void 0 === e3 && (e3 = t2.TEXTURE0 + R2 - 1), I2 !== e3 && (t2.activeTexture(e3), I2 = e3);
    }, bindTexture: function(e3, i3, n3) {
      void 0 === n3 && (n3 = null === I2 ? t2.TEXTURE0 + R2 - 1 : I2);
      let r3 = U[n3];
      void 0 === r3 && (r3 = { type: void 0, texture: void 0 }, U[n3] = r3), (r3.type !== e3 || r3.texture !== i3) && (I2 !== n3 && (t2.activeTexture(n3), I2 = n3), t2.bindTexture(e3, i3 || z2[e3]), r3.type = e3, r3.texture = i3);
    }, unbindTexture: function() {
      const e3 = U[I2];
      void 0 !== e3 && void 0 !== e3.type && (t2.bindTexture(e3.type, null), e3.type = void 0, e3.texture = void 0);
    }, compressedTexImage2D: function() {
      try {
        t2.compressedTexImage2D(...arguments);
      } catch (e3) {
        console.error("THREE.WebGLState:", e3);
      }
    }, compressedTexImage3D: function() {
      try {
        t2.compressedTexImage3D(...arguments);
      } catch (e3) {
        console.error("THREE.WebGLState:", e3);
      }
    }, texImage2D: function() {
      try {
        t2.texImage2D(...arguments);
      } catch (e3) {
        console.error("THREE.WebGLState:", e3);
      }
    }, texImage3D: function() {
      try {
        t2.texImage3D(...arguments);
      } catch (e3) {
        console.error("THREE.WebGLState:", e3);
      }
    }, updateUBOMapping: function(e3, i3) {
      let n3 = s2.get(i3);
      void 0 === n3 && (n3 = /* @__PURE__ */ new WeakMap(), s2.set(i3, n3));
      let r3 = n3.get(e3);
      void 0 === r3 && (r3 = t2.getUniformBlockIndex(i3, e3.name), n3.set(e3, r3));
    }, uniformBlockBinding: function(e3, i3) {
      const n3 = s2.get(i3).get(e3);
      a2.get(i3) !== n3 && (t2.uniformBlockBinding(i3, n3, e3.__bindingPointIndex), a2.set(i3, n3));
    }, texStorage2D: function() {
      try {
        t2.texStorage2D(...arguments);
      } catch (e3) {
        console.error("THREE.WebGLState:", e3);
      }
    }, texStorage3D: function() {
      try {
        t2.texStorage3D(...arguments);
      } catch (e3) {
        console.error("THREE.WebGLState:", e3);
      }
    }, texSubImage2D: function() {
      try {
        t2.texSubImage2D(...arguments);
      } catch (e3) {
        console.error("THREE.WebGLState:", e3);
      }
    }, texSubImage3D: function() {
      try {
        t2.texSubImage3D(...arguments);
      } catch (e3) {
        console.error("THREE.WebGLState:", e3);
      }
    }, compressedTexSubImage2D: function() {
      try {
        t2.compressedTexSubImage2D(...arguments);
      } catch (e3) {
        console.error("THREE.WebGLState:", e3);
      }
    }, compressedTexSubImage3D: function() {
      try {
        t2.compressedTexSubImage3D(...arguments);
      } catch (e3) {
        console.error("THREE.WebGLState:", e3);
      }
    }, scissor: function(e3) {
      false === O2.equals(e3) && (t2.scissor(e3.x, e3.y, e3.z, e3.w), O2.copy(e3));
    }, viewport: function(e3) {
      false === F.equals(e3) && (t2.viewport(e3.x, e3.y, e3.z, e3.w), F.copy(e3));
    }, reset: function() {
      t2.disable(t2.BLEND), t2.disable(t2.CULL_FACE), t2.disable(t2.DEPTH_TEST), t2.disable(t2.POLYGON_OFFSET_FILL), t2.disable(t2.SCISSOR_TEST), t2.disable(t2.STENCIL_TEST), t2.disable(t2.SAMPLE_ALPHA_TO_COVERAGE), t2.blendEquation(t2.FUNC_ADD), t2.blendFunc(t2.ONE, t2.ZERO), t2.blendFuncSeparate(t2.ONE, t2.ZERO, t2.ONE, t2.ZERO), t2.blendColor(0, 0, 0, 0), t2.colorMask(true, true, true, true), t2.clearColor(0, 0, 0, 0), t2.depthMask(true), t2.depthFunc(t2.LESS), n2.setReversed(false), t2.clearDepth(1), t2.stencilMask(4294967295), t2.stencilFunc(t2.ALWAYS, 0, 4294967295), t2.stencilOp(t2.KEEP, t2.KEEP, t2.KEEP), t2.clearStencil(0), t2.cullFace(t2.BACK), t2.frontFace(t2.CCW), t2.polygonOffset(0, 0), t2.activeTexture(t2.TEXTURE0), t2.bindFramebuffer(t2.FRAMEBUFFER, null), t2.bindFramebuffer(t2.DRAW_FRAMEBUFFER, null), t2.bindFramebuffer(t2.READ_FRAMEBUFFER, null), t2.useProgram(null), t2.lineWidth(1), t2.scissor(0, 0, t2.canvas.width, t2.canvas.height), t2.viewport(0, 0, t2.canvas.width, t2.canvas.height), o2 = {}, I2 = null, U = {}, l2 = {}, c2 = /* @__PURE__ */ new WeakMap(), h2 = [], d2 = null, u2 = false, p2 = null, f3 = null, m2 = null, g2 = null, v2 = null, x2 = null, y2 = null, M2 = new or(0, 0, 0), _2 = 0, S2 = false, b2 = null, E2 = null, w2 = null, T2 = null, A2 = null, O2.set(0, 0, t2.canvas.width, t2.canvas.height), F.set(0, 0, t2.canvas.width, t2.canvas.height), i2.reset(), n2.reset(), r2.reset();
    } };
  }
  function Sl(t2, e2, i2, n2, r2, a2, s2) {
    const o2 = e2.has("WEBGL_multisampled_render_to_texture") ? e2.get("WEBGL_multisampled_render_to_texture") : null, l2 = !(typeof navigator > "u") && /OculusBrowser/g.test(navigator.userAgent), c2 = new ui(), h2 = /* @__PURE__ */ new WeakMap();
    let d2;
    const u2 = /* @__PURE__ */ new WeakMap();
    let p2 = false;
    try {
      p2 = typeof OffscreenCanvas < "u" && null !== new OffscreenCanvas(1, 1).getContext("2d");
    } catch {
    }
    function f3(t3, e3) {
      return p2 ? new OffscreenCanvas(t3, e3) : Mi("canvas");
    }
    function m2(t3, e3, i3) {
      let n3 = 1;
      const r3 = H(t3);
      if ((r3.width > i3 || r3.height > i3) && (n3 = i3 / Math.max(r3.width, r3.height)), n3 < 1) {
        if (typeof HTMLImageElement < "u" && t3 instanceof HTMLImageElement || typeof HTMLCanvasElement < "u" && t3 instanceof HTMLCanvasElement || typeof ImageBitmap < "u" && t3 instanceof ImageBitmap || typeof VideoFrame < "u" && t3 instanceof VideoFrame) {
          const i4 = Math.floor(n3 * r3.width), a3 = Math.floor(n3 * r3.height);
          void 0 === d2 && (d2 = f3(i4, a3));
          const s3 = e3 ? f3(i4, a3) : d2;
          return s3.width = i4, s3.height = a3, s3.getContext("2d").drawImage(t3, 0, 0, i4, a3), console.warn("THREE.WebGLRenderer: Texture has been resized from (" + r3.width + "x" + r3.height + ") to (" + i4 + "x" + a3 + ")."), s3;
        }
        return "data" in t3 && console.warn("THREE.WebGLRenderer: Image in DataTexture is too big (" + r3.width + "x" + r3.height + ")."), t3;
      }
      return t3;
    }
    function g2(t3) {
      return t3.generateMipmaps;
    }
    function v2(e3) {
      t2.generateMipmap(e3);
    }
    function x2(e3) {
      return e3.isWebGLCubeRenderTarget ? t2.TEXTURE_CUBE_MAP : e3.isWebGL3DRenderTarget ? t2.TEXTURE_3D : e3.isWebGLArrayRenderTarget || e3.isCompressedArrayTexture ? t2.TEXTURE_2D_ARRAY : t2.TEXTURE_2D;
    }
    function y2(i3, n3, r3, a3, s3 = false) {
      if (null !== i3) {
        if (void 0 !== t2[i3])
          return t2[i3];
        console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '" + i3 + "'");
      }
      let o3 = n3;
      if (n3 === t2.RED && (r3 === t2.FLOAT && (o3 = t2.R32F), r3 === t2.HALF_FLOAT && (o3 = t2.R16F), r3 === t2.UNSIGNED_BYTE && (o3 = t2.R8)), n3 === t2.RED_INTEGER && (r3 === t2.UNSIGNED_BYTE && (o3 = t2.R8UI), r3 === t2.UNSIGNED_SHORT && (o3 = t2.R16UI), r3 === t2.UNSIGNED_INT && (o3 = t2.R32UI), r3 === t2.BYTE && (o3 = t2.R8I), r3 === t2.SHORT && (o3 = t2.R16I), r3 === t2.INT && (o3 = t2.R32I)), n3 === t2.RG && (r3 === t2.FLOAT && (o3 = t2.RG32F), r3 === t2.HALF_FLOAT && (o3 = t2.RG16F), r3 === t2.UNSIGNED_BYTE && (o3 = t2.RG8)), n3 === t2.RG_INTEGER && (r3 === t2.UNSIGNED_BYTE && (o3 = t2.RG8UI), r3 === t2.UNSIGNED_SHORT && (o3 = t2.RG16UI), r3 === t2.UNSIGNED_INT && (o3 = t2.RG32UI), r3 === t2.BYTE && (o3 = t2.RG8I), r3 === t2.SHORT && (o3 = t2.RG16I), r3 === t2.INT && (o3 = t2.RG32I)), n3 === t2.RGB_INTEGER && (r3 === t2.UNSIGNED_BYTE && (o3 = t2.RGB8UI), r3 === t2.UNSIGNED_SHORT && (o3 = t2.RGB16UI), r3 === t2.UNSIGNED_INT && (o3 = t2.RGB32UI), r3 === t2.BYTE && (o3 = t2.RGB8I), r3 === t2.SHORT && (o3 = t2.RGB16I), r3 === t2.INT && (o3 = t2.RGB32I)), n3 === t2.RGBA_INTEGER && (r3 === t2.UNSIGNED_BYTE && (o3 = t2.RGBA8UI), r3 === t2.UNSIGNED_SHORT && (o3 = t2.RGBA16UI), r3 === t2.UNSIGNED_INT && (o3 = t2.RGBA32UI), r3 === t2.BYTE && (o3 = t2.RGBA8I), r3 === t2.SHORT && (o3 = t2.RGBA16I), r3 === t2.INT && (o3 = t2.RGBA32I)), n3 === t2.RGB && r3 === t2.UNSIGNED_INT_5_9_9_9_REV && (o3 = t2.RGB9_E5), n3 === t2.RGBA) {
        const e3 = s3 ? Ve : Ti.getTransfer(a3);
        r3 === t2.FLOAT && (o3 = t2.RGBA32F), r3 === t2.HALF_FLOAT && (o3 = t2.RGBA16F), r3 === t2.UNSIGNED_BYTE && (o3 = e3 === He ? t2.SRGB8_ALPHA8 : t2.RGBA8), r3 === t2.UNSIGNED_SHORT_4_4_4_4 && (o3 = t2.RGBA4), r3 === t2.UNSIGNED_SHORT_5_5_5_1 && (o3 = t2.RGB5_A1);
      }
      return (o3 === t2.R16F || o3 === t2.R32F || o3 === t2.RG16F || o3 === t2.RG32F || o3 === t2.RGBA16F || o3 === t2.RGBA32F) && e2.get("EXT_color_buffer_float"), o3;
    }
    function M2(e3, i3) {
      let n3;
      return e3 ? null === i3 || i3 === Kt || i3 === te ? n3 = t2.DEPTH24_STENCIL8 : i3 === Zt ? n3 = t2.DEPTH32F_STENCIL8 : i3 === Yt && (n3 = t2.DEPTH24_STENCIL8, console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")) : null === i3 || i3 === Kt || i3 === te ? n3 = t2.DEPTH_COMPONENT24 : i3 === Zt ? n3 = t2.DEPTH_COMPONENT32F : i3 === Yt && (n3 = t2.DEPTH_COMPONENT16), n3;
    }
    function _2(t3, e3) {
      return true === g2(t3) || t3.isFramebufferTexture && t3.minFilter !== kt && t3.minFilter !== Gt ? Math.log2(Math.max(e3.width, e3.height)) + 1 : void 0 !== t3.mipmaps && t3.mipmaps.length > 0 ? t3.mipmaps.length : t3.isCompressedTexture && Array.isArray(t3.image) ? e3.mipmaps.length : 1;
    }
    function S2(t3) {
      const e3 = t3.target;
      e3.removeEventListener("dispose", S2), (function(t4) {
        const e4 = n2.get(t4);
        if (void 0 === e4.__webglInit)
          return;
        const i3 = t4.source, r3 = u2.get(i3);
        if (r3) {
          const n3 = r3[e4.__cacheKey];
          n3.usedTimes--, 0 === n3.usedTimes && E2(t4), 0 === Object.keys(r3).length && u2.delete(i3);
        }
        n2.remove(t4);
      })(e3), e3.isVideoTexture && h2.delete(e3);
    }
    function b2(e3) {
      const i3 = e3.target;
      i3.removeEventListener("dispose", b2), (function(e4) {
        const i4 = n2.get(e4);
        if (e4.depthTexture && (e4.depthTexture.dispose(), n2.remove(e4.depthTexture)), e4.isWebGLCubeRenderTarget)
          for (let n3 = 0; n3 < 6; n3++) {
            if (Array.isArray(i4.__webglFramebuffer[n3]))
              for (let e5 = 0; e5 < i4.__webglFramebuffer[n3].length; e5++)
                t2.deleteFramebuffer(i4.__webglFramebuffer[n3][e5]);
            else
              t2.deleteFramebuffer(i4.__webglFramebuffer[n3]);
            i4.__webglDepthbuffer && t2.deleteRenderbuffer(i4.__webglDepthbuffer[n3]);
          }
        else {
          if (Array.isArray(i4.__webglFramebuffer))
            for (let e5 = 0; e5 < i4.__webglFramebuffer.length; e5++)
              t2.deleteFramebuffer(i4.__webglFramebuffer[e5]);
          else
            t2.deleteFramebuffer(i4.__webglFramebuffer);
          if (i4.__webglDepthbuffer && t2.deleteRenderbuffer(i4.__webglDepthbuffer), i4.__webglMultisampledFramebuffer && t2.deleteFramebuffer(i4.__webglMultisampledFramebuffer), i4.__webglColorRenderbuffer)
            for (let e5 = 0; e5 < i4.__webglColorRenderbuffer.length; e5++)
              i4.__webglColorRenderbuffer[e5] && t2.deleteRenderbuffer(i4.__webglColorRenderbuffer[e5]);
          i4.__webglDepthRenderbuffer && t2.deleteRenderbuffer(i4.__webglDepthRenderbuffer);
        }
        const r3 = e4.textures;
        for (let a3 = 0, o3 = r3.length; a3 < o3; a3++) {
          const e5 = n2.get(r3[a3]);
          e5.__webglTexture && (t2.deleteTexture(e5.__webglTexture), s2.memory.textures--), n2.remove(r3[a3]);
        }
        n2.remove(e4);
      })(i3);
    }
    function E2(e3) {
      const i3 = n2.get(e3);
      t2.deleteTexture(i3.__webglTexture), delete u2.get(e3.source)[i3.__cacheKey], s2.memory.textures--;
    }
    let w2 = 0;
    function T2(e3, r3) {
      const a3 = n2.get(e3);
      if (e3.isVideoTexture && (function(t3) {
        const e4 = s2.render.frame;
        h2.get(t3) !== e4 && (h2.set(t3, e4), t3.update());
      })(e3), false === e3.isRenderTargetTexture && true !== e3.isExternalTexture && e3.version > 0 && a3.__version !== e3.version) {
        const t3 = e3.image;
        if (null === t3)
          console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");
        else {
          if (false !== t3.complete)
            return void U(a3, e3, r3);
          console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");
        }
      } else
        e3.isExternalTexture && (a3.__webglTexture = e3.sourceTexture ? e3.sourceTexture : null);
      i2.bindTexture(t2.TEXTURE_2D, a3.__webglTexture, t2.TEXTURE0 + r3);
    }
    const A2 = { [Ft]: t2.REPEAT, [Bt]: t2.CLAMP_TO_EDGE, [zt]: t2.MIRRORED_REPEAT }, R2 = { [kt]: t2.NEAREST, [Vt]: t2.NEAREST_MIPMAP_NEAREST, [Ht]: t2.NEAREST_MIPMAP_LINEAR, [Gt]: t2.LINEAR, [Wt]: t2.LINEAR_MIPMAP_NEAREST, [Xt]: t2.LINEAR_MIPMAP_LINEAR }, C2 = { [We]: t2.NEVER, [Qe]: t2.ALWAYS, [Xe]: t2.LESS, [Ye]: t2.LEQUAL, [je]: t2.EQUAL, [Ze]: t2.GEQUAL, [qe]: t2.GREATER, [Ke]: t2.NOTEQUAL };
    function P2(i3, a3) {
      if (a3.type === Zt && false === e2.has("OES_texture_float_linear") && (a3.magFilter === Gt || a3.magFilter === Wt || a3.magFilter === Ht || a3.magFilter === Xt || a3.minFilter === Gt || a3.minFilter === Wt || a3.minFilter === Ht || a3.minFilter === Xt) && console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."), t2.texParameteri(i3, t2.TEXTURE_WRAP_S, A2[a3.wrapS]), t2.texParameteri(i3, t2.TEXTURE_WRAP_T, A2[a3.wrapT]), (i3 === t2.TEXTURE_3D || i3 === t2.TEXTURE_2D_ARRAY) && t2.texParameteri(i3, t2.TEXTURE_WRAP_R, A2[a3.wrapR]), t2.texParameteri(i3, t2.TEXTURE_MAG_FILTER, R2[a3.magFilter]), t2.texParameteri(i3, t2.TEXTURE_MIN_FILTER, R2[a3.minFilter]), a3.compareFunction && (t2.texParameteri(i3, t2.TEXTURE_COMPARE_MODE, t2.COMPARE_REF_TO_TEXTURE), t2.texParameteri(i3, t2.TEXTURE_COMPARE_FUNC, C2[a3.compareFunction])), true === e2.has("EXT_texture_filter_anisotropic")) {
        if (a3.magFilter === kt || a3.minFilter !== Ht && a3.minFilter !== Xt || a3.type === Zt && false === e2.has("OES_texture_float_linear"))
          return;
        if (a3.anisotropy > 1 || n2.get(a3).__currentAnisotropy) {
          const s3 = e2.get("EXT_texture_filter_anisotropic");
          t2.texParameterf(i3, s3.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(a3.anisotropy, r2.getMaxAnisotropy())), n2.get(a3).__currentAnisotropy = a3.anisotropy;
        }
      }
    }
    function L2(e3, i3) {
      let n3 = false;
      void 0 === e3.__webglInit && (e3.__webglInit = true, i3.addEventListener("dispose", S2));
      const r3 = i3.source;
      let a3 = u2.get(r3);
      void 0 === a3 && (a3 = {}, u2.set(r3, a3));
      const o3 = (function(t3) {
        const e4 = [];
        return e4.push(t3.wrapS), e4.push(t3.wrapT), e4.push(t3.wrapR || 0), e4.push(t3.magFilter), e4.push(t3.minFilter), e4.push(t3.anisotropy), e4.push(t3.internalFormat), e4.push(t3.format), e4.push(t3.type), e4.push(t3.generateMipmaps), e4.push(t3.premultiplyAlpha), e4.push(t3.flipY), e4.push(t3.unpackAlignment), e4.push(t3.colorSpace), e4.join();
      })(i3);
      if (o3 !== e3.__cacheKey) {
        void 0 === a3[o3] && (a3[o3] = { texture: t2.createTexture(), usedTimes: 0 }, s2.memory.textures++, n3 = true), a3[o3].usedTimes++;
        const r4 = a3[e3.__cacheKey];
        void 0 !== r4 && (a3[e3.__cacheKey].usedTimes--, 0 === r4.usedTimes && E2(i3)), e3.__cacheKey = o3, e3.__webglTexture = a3[o3].texture;
      }
      return n3;
    }
    function I2(t3, e3, i3) {
      return Math.floor(Math.floor(t3 / i3) / e3);
    }
    function U(e3, s3, o3) {
      let l3 = t2.TEXTURE_2D;
      (s3.isDataArrayTexture || s3.isCompressedArrayTexture) && (l3 = t2.TEXTURE_2D_ARRAY), s3.isData3DTexture && (l3 = t2.TEXTURE_3D);
      const c3 = L2(e3, s3), h3 = s3.source;
      i2.bindTexture(l3, e3.__webglTexture, t2.TEXTURE0 + o3);
      const d3 = n2.get(h3);
      if (h3.version !== d3.__version || true === c3) {
        i2.activeTexture(t2.TEXTURE0 + o3);
        const e4 = Ti.getPrimaries(Ti.workingColorSpace), n3 = s3.colorSpace === Be ? null : Ti.getPrimaries(s3.colorSpace), u3 = s3.colorSpace === Be || e4 === n3 ? t2.NONE : t2.BROWSER_DEFAULT_WEBGL;
        t2.pixelStorei(t2.UNPACK_FLIP_Y_WEBGL, s3.flipY), t2.pixelStorei(t2.UNPACK_PREMULTIPLY_ALPHA_WEBGL, s3.premultiplyAlpha), t2.pixelStorei(t2.UNPACK_ALIGNMENT, s3.unpackAlignment), t2.pixelStorei(t2.UNPACK_COLORSPACE_CONVERSION_WEBGL, u3);
        let p3 = m2(s3.image, false, r2.maxTextureSize);
        p3 = V(s3, p3);
        const f4 = a2.convert(s3.format, s3.colorSpace), x3 = a2.convert(s3.type);
        let S3, b3 = y2(s3.internalFormat, f4, x3, s3.colorSpace, s3.isVideoTexture);
        P2(l3, s3);
        const E3 = s3.mipmaps, w3 = true !== s3.isVideoTexture, T3 = void 0 === d3.__version || true === c3, A3 = h3.dataReady, R3 = _2(s3, p3);
        if (s3.isDepthTexture)
          b3 = M2(s3.format === ne, s3.type), T3 && (w3 ? i2.texStorage2D(t2.TEXTURE_2D, 1, b3, p3.width, p3.height) : i2.texImage2D(t2.TEXTURE_2D, 0, b3, p3.width, p3.height, 0, f4, x3, null));
        else if (s3.isDataTexture)
          if (E3.length > 0) {
            w3 && T3 && i2.texStorage2D(t2.TEXTURE_2D, R3, b3, E3[0].width, E3[0].height);
            for (let e5 = 0, n4 = E3.length; e5 < n4; e5++)
              S3 = E3[e5], w3 ? A3 && i2.texSubImage2D(t2.TEXTURE_2D, e5, 0, 0, S3.width, S3.height, f4, x3, S3.data) : i2.texImage2D(t2.TEXTURE_2D, e5, b3, S3.width, S3.height, 0, f4, x3, S3.data);
            s3.generateMipmaps = false;
          } else
            w3 ? (T3 && i2.texStorage2D(t2.TEXTURE_2D, R3, b3, p3.width, p3.height), A3 && (function(e5, n4, r3, a3) {
              const s4 = e5.updateRanges;
              if (0 === s4.length)
                i2.texSubImage2D(t2.TEXTURE_2D, 0, 0, 0, n4.width, n4.height, r3, a3, n4.data);
              else {
                s4.sort((t3, e6) => t3.start - e6.start);
                let o4 = 0;
                for (let t3 = 1; t3 < s4.length; t3++) {
                  const e6 = s4[o4], i3 = s4[t3], r4 = e6.start + e6.count, a4 = I2(i3.start, n4.width, 4), l5 = I2(e6.start, n4.width, 4);
                  i3.start <= r4 + 1 && a4 === l5 && I2(i3.start + i3.count - 1, n4.width, 4) === a4 ? e6.count = Math.max(e6.count, i3.start + i3.count - e6.start) : (++o4, s4[o4] = i3);
                }
                s4.length = o4 + 1;
                const l4 = t2.getParameter(t2.UNPACK_ROW_LENGTH), c4 = t2.getParameter(t2.UNPACK_SKIP_PIXELS), h4 = t2.getParameter(t2.UNPACK_SKIP_ROWS);
                t2.pixelStorei(t2.UNPACK_ROW_LENGTH, n4.width);
                for (let e6 = 0, d4 = s4.length; e6 < d4; e6++) {
                  const o5 = s4[e6], l5 = Math.floor(o5.start / 4), c5 = Math.ceil(o5.count / 4), h5 = l5 % n4.width, d5 = Math.floor(l5 / n4.width), u4 = c5, p4 = 1;
                  t2.pixelStorei(t2.UNPACK_SKIP_PIXELS, h5), t2.pixelStorei(t2.UNPACK_SKIP_ROWS, d5), i2.texSubImage2D(t2.TEXTURE_2D, 0, h5, d5, u4, p4, r3, a3, n4.data);
                }
                e5.clearUpdateRanges(), t2.pixelStorei(t2.UNPACK_ROW_LENGTH, l4), t2.pixelStorei(t2.UNPACK_SKIP_PIXELS, c4), t2.pixelStorei(t2.UNPACK_SKIP_ROWS, h4);
              }
            })(s3, p3, f4, x3)) : i2.texImage2D(t2.TEXTURE_2D, 0, b3, p3.width, p3.height, 0, f4, x3, p3.data);
        else if (s3.isCompressedTexture)
          if (s3.isCompressedArrayTexture) {
            w3 && T3 && i2.texStorage3D(t2.TEXTURE_2D_ARRAY, R3, b3, E3[0].width, E3[0].height, p3.depth);
            for (let e5 = 0, n4 = E3.length; e5 < n4; e5++)
              if (S3 = E3[e5], s3.format !== ee)
                if (null !== f4)
                  if (w3) {
                    if (A3)
                      if (s3.layerUpdates.size > 0) {
                        const n5 = Ka(S3.width, S3.height, s3.format, s3.type);
                        for (const r3 of s3.layerUpdates) {
                          const a3 = S3.data.subarray(r3 * n5 / S3.data.BYTES_PER_ELEMENT, (r3 + 1) * n5 / S3.data.BYTES_PER_ELEMENT);
                          i2.compressedTexSubImage3D(t2.TEXTURE_2D_ARRAY, e5, 0, 0, r3, S3.width, S3.height, 1, f4, a3);
                        }
                        s3.clearLayerUpdates();
                      } else
                        i2.compressedTexSubImage3D(t2.TEXTURE_2D_ARRAY, e5, 0, 0, 0, S3.width, S3.height, p3.depth, f4, S3.data);
                  } else
                    i2.compressedTexImage3D(t2.TEXTURE_2D_ARRAY, e5, b3, S3.width, S3.height, p3.depth, 0, S3.data, 0, 0);
                else
                  console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");
              else
                w3 ? A3 && i2.texSubImage3D(t2.TEXTURE_2D_ARRAY, e5, 0, 0, 0, S3.width, S3.height, p3.depth, f4, x3, S3.data) : i2.texImage3D(t2.TEXTURE_2D_ARRAY, e5, b3, S3.width, S3.height, p3.depth, 0, f4, x3, S3.data);
          } else {
            w3 && T3 && i2.texStorage2D(t2.TEXTURE_2D, R3, b3, E3[0].width, E3[0].height);
            for (let e5 = 0, n4 = E3.length; e5 < n4; e5++)
              S3 = E3[e5], s3.format !== ee ? null !== f4 ? w3 ? A3 && i2.compressedTexSubImage2D(t2.TEXTURE_2D, e5, 0, 0, S3.width, S3.height, f4, S3.data) : i2.compressedTexImage2D(t2.TEXTURE_2D, e5, b3, S3.width, S3.height, 0, S3.data) : console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()") : w3 ? A3 && i2.texSubImage2D(t2.TEXTURE_2D, e5, 0, 0, S3.width, S3.height, f4, x3, S3.data) : i2.texImage2D(t2.TEXTURE_2D, e5, b3, S3.width, S3.height, 0, f4, x3, S3.data);
          }
        else if (s3.isDataArrayTexture)
          if (w3) {
            if (T3 && i2.texStorage3D(t2.TEXTURE_2D_ARRAY, R3, b3, p3.width, p3.height, p3.depth), A3)
              if (s3.layerUpdates.size > 0) {
                const e5 = Ka(p3.width, p3.height, s3.format, s3.type);
                for (const n4 of s3.layerUpdates) {
                  const r3 = p3.data.subarray(n4 * e5 / p3.data.BYTES_PER_ELEMENT, (n4 + 1) * e5 / p3.data.BYTES_PER_ELEMENT);
                  i2.texSubImage3D(t2.TEXTURE_2D_ARRAY, 0, 0, 0, n4, p3.width, p3.height, 1, f4, x3, r3);
                }
                s3.clearLayerUpdates();
              } else
                i2.texSubImage3D(t2.TEXTURE_2D_ARRAY, 0, 0, 0, 0, p3.width, p3.height, p3.depth, f4, x3, p3.data);
          } else
            i2.texImage3D(t2.TEXTURE_2D_ARRAY, 0, b3, p3.width, p3.height, p3.depth, 0, f4, x3, p3.data);
        else if (s3.isData3DTexture)
          w3 ? (T3 && i2.texStorage3D(t2.TEXTURE_3D, R3, b3, p3.width, p3.height, p3.depth), A3 && i2.texSubImage3D(t2.TEXTURE_3D, 0, 0, 0, 0, p3.width, p3.height, p3.depth, f4, x3, p3.data)) : i2.texImage3D(t2.TEXTURE_3D, 0, b3, p3.width, p3.height, p3.depth, 0, f4, x3, p3.data);
        else if (s3.isFramebufferTexture) {
          if (T3)
            if (w3)
              i2.texStorage2D(t2.TEXTURE_2D, R3, b3, p3.width, p3.height);
            else {
              let e5 = p3.width, n4 = p3.height;
              for (let r3 = 0; r3 < R3; r3++)
                i2.texImage2D(t2.TEXTURE_2D, r3, b3, e5, n4, 0, f4, x3, null), e5 >>= 1, n4 >>= 1;
            }
        } else if (E3.length > 0) {
          if (w3 && T3) {
            const e5 = H(E3[0]);
            i2.texStorage2D(t2.TEXTURE_2D, R3, b3, e5.width, e5.height);
          }
          for (let e5 = 0, n4 = E3.length; e5 < n4; e5++)
            S3 = E3[e5], w3 ? A3 && i2.texSubImage2D(t2.TEXTURE_2D, e5, 0, 0, f4, x3, S3) : i2.texImage2D(t2.TEXTURE_2D, e5, b3, f4, x3, S3);
          s3.generateMipmaps = false;
        } else if (w3) {
          if (T3) {
            const e5 = H(p3);
            i2.texStorage2D(t2.TEXTURE_2D, R3, b3, e5.width, e5.height);
          }
          A3 && i2.texSubImage2D(t2.TEXTURE_2D, 0, 0, 0, f4, x3, p3);
        } else
          i2.texImage2D(t2.TEXTURE_2D, 0, b3, f4, x3, p3);
        g2(s3) && v2(l3), d3.__version = h3.version, s3.onUpdate && s3.onUpdate(s3);
      }
      e3.__version = s3.version;
    }
    function D(e3, r3, s3, l3, c3, h3) {
      const d3 = a2.convert(s3.format, s3.colorSpace), u3 = a2.convert(s3.type), p3 = y2(s3.internalFormat, d3, u3, s3.colorSpace), f4 = n2.get(r3), m3 = n2.get(s3);
      if (m3.__renderTarget = r3, !f4.__hasExternalTextures) {
        const e4 = Math.max(1, r3.width >> h3), n3 = Math.max(1, r3.height >> h3);
        c3 === t2.TEXTURE_3D || c3 === t2.TEXTURE_2D_ARRAY ? i2.texImage3D(c3, h3, p3, e4, n3, r3.depth, 0, d3, u3, null) : i2.texImage2D(c3, h3, p3, e4, n3, 0, d3, u3, null);
      }
      i2.bindFramebuffer(t2.FRAMEBUFFER, e3), k2(r3) ? o2.framebufferTexture2DMultisampleEXT(t2.FRAMEBUFFER, l3, c3, m3.__webglTexture, 0, z2(r3)) : (c3 === t2.TEXTURE_2D || c3 >= t2.TEXTURE_CUBE_MAP_POSITIVE_X && c3 <= t2.TEXTURE_CUBE_MAP_NEGATIVE_Z) && t2.framebufferTexture2D(t2.FRAMEBUFFER, l3, c3, m3.__webglTexture, h3), i2.bindFramebuffer(t2.FRAMEBUFFER, null);
    }
    function N(e3, i3, n3) {
      if (t2.bindRenderbuffer(t2.RENDERBUFFER, e3), i3.depthBuffer) {
        const r3 = i3.depthTexture, a3 = M2(i3.stencilBuffer, r3 && r3.isDepthTexture ? r3.type : null), s3 = i3.stencilBuffer ? t2.DEPTH_STENCIL_ATTACHMENT : t2.DEPTH_ATTACHMENT, l3 = z2(i3);
        k2(i3) ? o2.renderbufferStorageMultisampleEXT(t2.RENDERBUFFER, l3, a3, i3.width, i3.height) : n3 ? t2.renderbufferStorageMultisample(t2.RENDERBUFFER, l3, a3, i3.width, i3.height) : t2.renderbufferStorage(t2.RENDERBUFFER, a3, i3.width, i3.height), t2.framebufferRenderbuffer(t2.FRAMEBUFFER, s3, t2.RENDERBUFFER, e3);
      } else {
        const e4 = i3.textures;
        for (let r3 = 0; r3 < e4.length; r3++) {
          const s3 = e4[r3], l3 = a2.convert(s3.format, s3.colorSpace), c3 = a2.convert(s3.type), h3 = y2(s3.internalFormat, l3, c3, s3.colorSpace), d3 = z2(i3);
          n3 && false === k2(i3) ? t2.renderbufferStorageMultisample(t2.RENDERBUFFER, d3, h3, i3.width, i3.height) : k2(i3) ? o2.renderbufferStorageMultisampleEXT(t2.RENDERBUFFER, d3, h3, i3.width, i3.height) : t2.renderbufferStorage(t2.RENDERBUFFER, h3, i3.width, i3.height);
        }
      }
      t2.bindRenderbuffer(t2.RENDERBUFFER, null);
    }
    function O2(e3) {
      const r3 = n2.get(e3), a3 = true === e3.isWebGLCubeRenderTarget;
      if (r3.__boundDepthTexture !== e3.depthTexture) {
        const t3 = e3.depthTexture;
        if (r3.__depthDisposeCallback && r3.__depthDisposeCallback(), t3) {
          const e4 = () => {
            delete r3.__boundDepthTexture, delete r3.__depthDisposeCallback, t3.removeEventListener("dispose", e4);
          };
          t3.addEventListener("dispose", e4), r3.__depthDisposeCallback = e4;
        }
        r3.__boundDepthTexture = t3;
      }
      if (e3.depthTexture && !r3.__autoAllocateDepthBuffer) {
        if (a3)
          throw new Error("target.depthTexture not supported in Cube render targets");
        const s3 = e3.texture.mipmaps;
        !(function(e4, r4) {
          if (r4 && r4.isWebGLCubeRenderTarget)
            throw new Error("Depth Texture with cube render targets is not supported");
          if (i2.bindFramebuffer(t2.FRAMEBUFFER, e4), !r4.depthTexture || !r4.depthTexture.isDepthTexture)
            throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");
          const a4 = n2.get(r4.depthTexture);
          a4.__renderTarget = r4, (!a4.__webglTexture || r4.depthTexture.image.width !== r4.width || r4.depthTexture.image.height !== r4.height) && (r4.depthTexture.image.width = r4.width, r4.depthTexture.image.height = r4.height, r4.depthTexture.needsUpdate = true), T2(r4.depthTexture, 0);
          const s4 = a4.__webglTexture, l3 = z2(r4);
          if (r4.depthTexture.format === ie)
            k2(r4) ? o2.framebufferTexture2DMultisampleEXT(t2.FRAMEBUFFER, t2.DEPTH_ATTACHMENT, t2.TEXTURE_2D, s4, 0, l3) : t2.framebufferTexture2D(t2.FRAMEBUFFER, t2.DEPTH_ATTACHMENT, t2.TEXTURE_2D, s4, 0);
          else {
            if (r4.depthTexture.format !== ne)
              throw new Error("Unknown depthTexture format");
            k2(r4) ? o2.framebufferTexture2DMultisampleEXT(t2.FRAMEBUFFER, t2.DEPTH_STENCIL_ATTACHMENT, t2.TEXTURE_2D, s4, 0, l3) : t2.framebufferTexture2D(t2.FRAMEBUFFER, t2.DEPTH_STENCIL_ATTACHMENT, t2.TEXTURE_2D, s4, 0);
          }
        })(s3 && s3.length > 0 ? r3.__webglFramebuffer[0] : r3.__webglFramebuffer, e3);
      } else if (a3) {
        r3.__webglDepthbuffer = [];
        for (let n3 = 0; n3 < 6; n3++)
          if (i2.bindFramebuffer(t2.FRAMEBUFFER, r3.__webglFramebuffer[n3]), void 0 === r3.__webglDepthbuffer[n3])
            r3.__webglDepthbuffer[n3] = t2.createRenderbuffer(), N(r3.__webglDepthbuffer[n3], e3, false);
          else {
            const i3 = e3.stencilBuffer ? t2.DEPTH_STENCIL_ATTACHMENT : t2.DEPTH_ATTACHMENT, a4 = r3.__webglDepthbuffer[n3];
            t2.bindRenderbuffer(t2.RENDERBUFFER, a4), t2.framebufferRenderbuffer(t2.FRAMEBUFFER, i3, t2.RENDERBUFFER, a4);
          }
      } else {
        const n3 = e3.texture.mipmaps;
        if (i2.bindFramebuffer(t2.FRAMEBUFFER, n3 && n3.length > 0 ? r3.__webglFramebuffer[0] : r3.__webglFramebuffer), void 0 === r3.__webglDepthbuffer)
          r3.__webglDepthbuffer = t2.createRenderbuffer(), N(r3.__webglDepthbuffer, e3, false);
        else {
          const i3 = e3.stencilBuffer ? t2.DEPTH_STENCIL_ATTACHMENT : t2.DEPTH_ATTACHMENT, n4 = r3.__webglDepthbuffer;
          t2.bindRenderbuffer(t2.RENDERBUFFER, n4), t2.framebufferRenderbuffer(t2.FRAMEBUFFER, i3, t2.RENDERBUFFER, n4);
        }
      }
      i2.bindFramebuffer(t2.FRAMEBUFFER, null);
    }
    const F = [], B = [];
    function z2(t3) {
      return Math.min(r2.maxSamples, t3.samples);
    }
    function k2(t3) {
      const i3 = n2.get(t3);
      return t3.samples > 0 && true === e2.has("WEBGL_multisampled_render_to_texture") && false !== i3.__useRenderToTexture;
    }
    function V(t3, e3) {
      const i3 = t3.colorSpace, n3 = t3.format, r3 = t3.type;
      return true === t3.isCompressedTexture || true === t3.isVideoTexture || i3 !== ke && i3 !== Be && (Ti.getTransfer(i3) === He ? (n3 !== ee || r3 !== jt) && console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.") : console.error("THREE.WebGLTextures: Unsupported texture color space:", i3)), e3;
    }
    function H(t3) {
      return typeof HTMLImageElement < "u" && t3 instanceof HTMLImageElement ? (c2.width = t3.naturalWidth || t3.width, c2.height = t3.naturalHeight || t3.height) : typeof VideoFrame < "u" && t3 instanceof VideoFrame ? (c2.width = t3.displayWidth, c2.height = t3.displayHeight) : (c2.width = t3.width, c2.height = t3.height), c2;
    }
    this.allocateTextureUnit = function() {
      const t3 = w2;
      return t3 >= r2.maxTextures && console.warn("THREE.WebGLTextures: Trying to use " + t3 + " texture units while this GPU supports only " + r2.maxTextures), w2 += 1, t3;
    }, this.resetTextureUnits = function() {
      w2 = 0;
    }, this.setTexture2D = T2, this.setTexture2DArray = function(e3, r3) {
      const a3 = n2.get(e3);
      false === e3.isRenderTargetTexture && e3.version > 0 && a3.__version !== e3.version ? U(a3, e3, r3) : i2.bindTexture(t2.TEXTURE_2D_ARRAY, a3.__webglTexture, t2.TEXTURE0 + r3);
    }, this.setTexture3D = function(e3, r3) {
      const a3 = n2.get(e3);
      false === e3.isRenderTargetTexture && e3.version > 0 && a3.__version !== e3.version ? U(a3, e3, r3) : i2.bindTexture(t2.TEXTURE_3D, a3.__webglTexture, t2.TEXTURE0 + r3);
    }, this.setTextureCube = function(e3, s3) {
      const o3 = n2.get(e3);
      e3.version > 0 && o3.__version !== e3.version ? (function(e4, s4, o4) {
        if (6 !== s4.image.length)
          return;
        const l3 = L2(e4, s4), c3 = s4.source;
        i2.bindTexture(t2.TEXTURE_CUBE_MAP, e4.__webglTexture, t2.TEXTURE0 + o4);
        const h3 = n2.get(c3);
        if (c3.version !== h3.__version || true === l3) {
          i2.activeTexture(t2.TEXTURE0 + o4);
          const e5 = Ti.getPrimaries(Ti.workingColorSpace), n3 = s4.colorSpace === Be ? null : Ti.getPrimaries(s4.colorSpace), d3 = s4.colorSpace === Be || e5 === n3 ? t2.NONE : t2.BROWSER_DEFAULT_WEBGL;
          t2.pixelStorei(t2.UNPACK_FLIP_Y_WEBGL, s4.flipY), t2.pixelStorei(t2.UNPACK_PREMULTIPLY_ALPHA_WEBGL, s4.premultiplyAlpha), t2.pixelStorei(t2.UNPACK_ALIGNMENT, s4.unpackAlignment), t2.pixelStorei(t2.UNPACK_COLORSPACE_CONVERSION_WEBGL, d3);
          const u3 = s4.isCompressedTexture || s4.image[0].isCompressedTexture, p3 = s4.image[0] && s4.image[0].isDataTexture, f4 = [];
          for (let t3 = 0; t3 < 6; t3++)
            f4[t3] = u3 || p3 ? p3 ? s4.image[t3].image : s4.image[t3] : m2(s4.image[t3], true, r2.maxCubemapSize), f4[t3] = V(s4, f4[t3]);
          const x3 = f4[0], M3 = a2.convert(s4.format, s4.colorSpace), S3 = a2.convert(s4.type), b3 = y2(s4.internalFormat, M3, S3, s4.colorSpace), E3 = true !== s4.isVideoTexture, w3 = void 0 === h3.__version || true === l3, T3 = c3.dataReady;
          let A3, R3 = _2(s4, x3);
          if (P2(t2.TEXTURE_CUBE_MAP, s4), u3) {
            E3 && w3 && i2.texStorage2D(t2.TEXTURE_CUBE_MAP, R3, b3, x3.width, x3.height);
            for (let e6 = 0; e6 < 6; e6++) {
              A3 = f4[e6].mipmaps;
              for (let n4 = 0; n4 < A3.length; n4++) {
                const r3 = A3[n4];
                s4.format !== ee ? null !== M3 ? E3 ? T3 && i2.compressedTexSubImage2D(t2.TEXTURE_CUBE_MAP_POSITIVE_X + e6, n4, 0, 0, r3.width, r3.height, M3, r3.data) : i2.compressedTexImage2D(t2.TEXTURE_CUBE_MAP_POSITIVE_X + e6, n4, b3, r3.width, r3.height, 0, r3.data) : console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()") : E3 ? T3 && i2.texSubImage2D(t2.TEXTURE_CUBE_MAP_POSITIVE_X + e6, n4, 0, 0, r3.width, r3.height, M3, S3, r3.data) : i2.texImage2D(t2.TEXTURE_CUBE_MAP_POSITIVE_X + e6, n4, b3, r3.width, r3.height, 0, M3, S3, r3.data);
              }
            }
          } else {
            if (A3 = s4.mipmaps, E3 && w3) {
              A3.length > 0 && R3++;
              const e6 = H(f4[0]);
              i2.texStorage2D(t2.TEXTURE_CUBE_MAP, R3, b3, e6.width, e6.height);
            }
            for (let e6 = 0; e6 < 6; e6++)
              if (p3) {
                E3 ? T3 && i2.texSubImage2D(t2.TEXTURE_CUBE_MAP_POSITIVE_X + e6, 0, 0, 0, f4[e6].width, f4[e6].height, M3, S3, f4[e6].data) : i2.texImage2D(t2.TEXTURE_CUBE_MAP_POSITIVE_X + e6, 0, b3, f4[e6].width, f4[e6].height, 0, M3, S3, f4[e6].data);
                for (let n4 = 0; n4 < A3.length; n4++) {
                  const r3 = A3[n4].image[e6].image;
                  E3 ? T3 && i2.texSubImage2D(t2.TEXTURE_CUBE_MAP_POSITIVE_X + e6, n4 + 1, 0, 0, r3.width, r3.height, M3, S3, r3.data) : i2.texImage2D(t2.TEXTURE_CUBE_MAP_POSITIVE_X + e6, n4 + 1, b3, r3.width, r3.height, 0, M3, S3, r3.data);
                }
              } else {
                E3 ? T3 && i2.texSubImage2D(t2.TEXTURE_CUBE_MAP_POSITIVE_X + e6, 0, 0, 0, M3, S3, f4[e6]) : i2.texImage2D(t2.TEXTURE_CUBE_MAP_POSITIVE_X + e6, 0, b3, M3, S3, f4[e6]);
                for (let n4 = 0; n4 < A3.length; n4++) {
                  const r3 = A3[n4];
                  E3 ? T3 && i2.texSubImage2D(t2.TEXTURE_CUBE_MAP_POSITIVE_X + e6, n4 + 1, 0, 0, M3, S3, r3.image[e6]) : i2.texImage2D(t2.TEXTURE_CUBE_MAP_POSITIVE_X + e6, n4 + 1, b3, M3, S3, r3.image[e6]);
                }
              }
          }
          g2(s4) && v2(t2.TEXTURE_CUBE_MAP), h3.__version = c3.version, s4.onUpdate && s4.onUpdate(s4);
        }
        e4.__version = s4.version;
      })(o3, e3, s3) : i2.bindTexture(t2.TEXTURE_CUBE_MAP, o3.__webglTexture, t2.TEXTURE0 + s3);
    }, this.rebindTextures = function(e3, i3, r3) {
      const a3 = n2.get(e3);
      void 0 !== i3 && D(a3.__webglFramebuffer, e3, e3.texture, t2.COLOR_ATTACHMENT0, t2.TEXTURE_2D, 0), void 0 !== r3 && O2(e3);
    }, this.setupRenderTarget = function(e3) {
      const r3 = e3.texture, o3 = n2.get(e3), l3 = n2.get(r3);
      e3.addEventListener("dispose", b2);
      const c3 = e3.textures, h3 = true === e3.isWebGLCubeRenderTarget, d3 = c3.length > 1;
      if (d3 || (void 0 === l3.__webglTexture && (l3.__webglTexture = t2.createTexture()), l3.__version = r3.version, s2.memory.textures++), h3) {
        o3.__webglFramebuffer = [];
        for (let e4 = 0; e4 < 6; e4++)
          if (r3.mipmaps && r3.mipmaps.length > 0) {
            o3.__webglFramebuffer[e4] = [];
            for (let i3 = 0; i3 < r3.mipmaps.length; i3++)
              o3.__webglFramebuffer[e4][i3] = t2.createFramebuffer();
          } else
            o3.__webglFramebuffer[e4] = t2.createFramebuffer();
      } else {
        if (r3.mipmaps && r3.mipmaps.length > 0) {
          o3.__webglFramebuffer = [];
          for (let e4 = 0; e4 < r3.mipmaps.length; e4++)
            o3.__webglFramebuffer[e4] = t2.createFramebuffer();
        } else
          o3.__webglFramebuffer = t2.createFramebuffer();
        if (d3)
          for (let e4 = 0, i3 = c3.length; e4 < i3; e4++) {
            const i4 = n2.get(c3[e4]);
            void 0 === i4.__webglTexture && (i4.__webglTexture = t2.createTexture(), s2.memory.textures++);
          }
        if (e3.samples > 0 && false === k2(e3)) {
          o3.__webglMultisampledFramebuffer = t2.createFramebuffer(), o3.__webglColorRenderbuffer = [], i2.bindFramebuffer(t2.FRAMEBUFFER, o3.__webglMultisampledFramebuffer);
          for (let i3 = 0; i3 < c3.length; i3++) {
            const n3 = c3[i3];
            o3.__webglColorRenderbuffer[i3] = t2.createRenderbuffer(), t2.bindRenderbuffer(t2.RENDERBUFFER, o3.__webglColorRenderbuffer[i3]);
            const r4 = a2.convert(n3.format, n3.colorSpace), s3 = a2.convert(n3.type), l4 = y2(n3.internalFormat, r4, s3, n3.colorSpace, true === e3.isXRRenderTarget), h4 = z2(e3);
            t2.renderbufferStorageMultisample(t2.RENDERBUFFER, h4, l4, e3.width, e3.height), t2.framebufferRenderbuffer(t2.FRAMEBUFFER, t2.COLOR_ATTACHMENT0 + i3, t2.RENDERBUFFER, o3.__webglColorRenderbuffer[i3]);
          }
          t2.bindRenderbuffer(t2.RENDERBUFFER, null), e3.depthBuffer && (o3.__webglDepthRenderbuffer = t2.createRenderbuffer(), N(o3.__webglDepthRenderbuffer, e3, true)), i2.bindFramebuffer(t2.FRAMEBUFFER, null);
        }
      }
      if (h3) {
        i2.bindTexture(t2.TEXTURE_CUBE_MAP, l3.__webglTexture), P2(t2.TEXTURE_CUBE_MAP, r3);
        for (let i3 = 0; i3 < 6; i3++)
          if (r3.mipmaps && r3.mipmaps.length > 0)
            for (let n3 = 0; n3 < r3.mipmaps.length; n3++)
              D(o3.__webglFramebuffer[i3][n3], e3, r3, t2.COLOR_ATTACHMENT0, t2.TEXTURE_CUBE_MAP_POSITIVE_X + i3, n3);
          else
            D(o3.__webglFramebuffer[i3], e3, r3, t2.COLOR_ATTACHMENT0, t2.TEXTURE_CUBE_MAP_POSITIVE_X + i3, 0);
        g2(r3) && v2(t2.TEXTURE_CUBE_MAP), i2.unbindTexture();
      } else if (d3) {
        for (let r4 = 0, a3 = c3.length; r4 < a3; r4++) {
          const a4 = c3[r4], s3 = n2.get(a4);
          let l4 = t2.TEXTURE_2D;
          (e3.isWebGL3DRenderTarget || e3.isWebGLArrayRenderTarget) && (l4 = e3.isWebGL3DRenderTarget ? t2.TEXTURE_3D : t2.TEXTURE_2D_ARRAY), i2.bindTexture(l4, s3.__webglTexture), P2(l4, a4), D(o3.__webglFramebuffer, e3, a4, t2.COLOR_ATTACHMENT0 + r4, l4, 0), g2(a4) && v2(l4);
        }
        i2.unbindTexture();
      } else {
        let n3 = t2.TEXTURE_2D;
        if ((e3.isWebGL3DRenderTarget || e3.isWebGLArrayRenderTarget) && (n3 = e3.isWebGL3DRenderTarget ? t2.TEXTURE_3D : t2.TEXTURE_2D_ARRAY), i2.bindTexture(n3, l3.__webglTexture), P2(n3, r3), r3.mipmaps && r3.mipmaps.length > 0)
          for (let i3 = 0; i3 < r3.mipmaps.length; i3++)
            D(o3.__webglFramebuffer[i3], e3, r3, t2.COLOR_ATTACHMENT0, n3, i3);
        else
          D(o3.__webglFramebuffer, e3, r3, t2.COLOR_ATTACHMENT0, n3, 0);
        g2(r3) && v2(n3), i2.unbindTexture();
      }
      e3.depthBuffer && O2(e3);
    }, this.updateRenderTargetMipmap = function(t3) {
      const e3 = t3.textures;
      for (let r3 = 0, a3 = e3.length; r3 < a3; r3++) {
        const a4 = e3[r3];
        if (g2(a4)) {
          const e4 = x2(t3), r4 = n2.get(a4).__webglTexture;
          i2.bindTexture(e4, r4), v2(e4), i2.unbindTexture();
        }
      }
    }, this.updateMultisampleRenderTarget = function(e3) {
      if (e3.samples > 0)
        if (false === k2(e3)) {
          const r3 = e3.textures, a3 = e3.width, s3 = e3.height;
          let o3 = t2.COLOR_BUFFER_BIT;
          const c3 = e3.stencilBuffer ? t2.DEPTH_STENCIL_ATTACHMENT : t2.DEPTH_ATTACHMENT, h3 = n2.get(e3), d3 = r3.length > 1;
          if (d3)
            for (let e4 = 0; e4 < r3.length; e4++)
              i2.bindFramebuffer(t2.FRAMEBUFFER, h3.__webglMultisampledFramebuffer), t2.framebufferRenderbuffer(t2.FRAMEBUFFER, t2.COLOR_ATTACHMENT0 + e4, t2.RENDERBUFFER, null), i2.bindFramebuffer(t2.FRAMEBUFFER, h3.__webglFramebuffer), t2.framebufferTexture2D(t2.DRAW_FRAMEBUFFER, t2.COLOR_ATTACHMENT0 + e4, t2.TEXTURE_2D, null, 0);
          i2.bindFramebuffer(t2.READ_FRAMEBUFFER, h3.__webglMultisampledFramebuffer);
          const u3 = e3.texture.mipmaps;
          i2.bindFramebuffer(t2.DRAW_FRAMEBUFFER, u3 && u3.length > 0 ? h3.__webglFramebuffer[0] : h3.__webglFramebuffer);
          for (let i3 = 0; i3 < r3.length; i3++) {
            if (e3.resolveDepthBuffer && (e3.depthBuffer && (o3 |= t2.DEPTH_BUFFER_BIT), e3.stencilBuffer && e3.resolveStencilBuffer && (o3 |= t2.STENCIL_BUFFER_BIT)), d3) {
              t2.framebufferRenderbuffer(t2.READ_FRAMEBUFFER, t2.COLOR_ATTACHMENT0, t2.RENDERBUFFER, h3.__webglColorRenderbuffer[i3]);
              const e4 = n2.get(r3[i3]).__webglTexture;
              t2.framebufferTexture2D(t2.DRAW_FRAMEBUFFER, t2.COLOR_ATTACHMENT0, t2.TEXTURE_2D, e4, 0);
            }
            t2.blitFramebuffer(0, 0, a3, s3, 0, 0, a3, s3, o3, t2.NEAREST), true === l2 && (F.length = 0, B.length = 0, F.push(t2.COLOR_ATTACHMENT0 + i3), e3.depthBuffer && false === e3.resolveDepthBuffer && (F.push(c3), B.push(c3), t2.invalidateFramebuffer(t2.DRAW_FRAMEBUFFER, B)), t2.invalidateFramebuffer(t2.READ_FRAMEBUFFER, F));
          }
          if (i2.bindFramebuffer(t2.READ_FRAMEBUFFER, null), i2.bindFramebuffer(t2.DRAW_FRAMEBUFFER, null), d3)
            for (let e4 = 0; e4 < r3.length; e4++) {
              i2.bindFramebuffer(t2.FRAMEBUFFER, h3.__webglMultisampledFramebuffer), t2.framebufferRenderbuffer(t2.FRAMEBUFFER, t2.COLOR_ATTACHMENT0 + e4, t2.RENDERBUFFER, h3.__webglColorRenderbuffer[e4]);
              const a4 = n2.get(r3[e4]).__webglTexture;
              i2.bindFramebuffer(t2.FRAMEBUFFER, h3.__webglFramebuffer), t2.framebufferTexture2D(t2.DRAW_FRAMEBUFFER, t2.COLOR_ATTACHMENT0 + e4, t2.TEXTURE_2D, a4, 0);
            }
          i2.bindFramebuffer(t2.DRAW_FRAMEBUFFER, h3.__webglMultisampledFramebuffer);
        } else
          e3.depthBuffer && false === e3.resolveDepthBuffer && l2 && t2.invalidateFramebuffer(t2.DRAW_FRAMEBUFFER, [e3.stencilBuffer ? t2.DEPTH_STENCIL_ATTACHMENT : t2.DEPTH_ATTACHMENT]);
    }, this.setupDepthRenderbuffer = O2, this.setupFrameBufferTexture = D, this.useMultisampledRTT = k2;
  }
  function bl(t2, e2) {
    return { convert: function(i2, n2 = "") {
      let r2;
      const a2 = Ti.getTransfer(n2);
      if (i2 === jt)
        return t2.UNSIGNED_BYTE;
      if (i2 === Jt)
        return t2.UNSIGNED_SHORT_4_4_4_4;
      if (i2 === $t)
        return t2.UNSIGNED_SHORT_5_5_5_1;
      if (35902 === i2)
        return t2.UNSIGNED_INT_5_9_9_9_REV;
      if (1010 === i2)
        return t2.BYTE;
      if (1011 === i2)
        return t2.SHORT;
      if (i2 === Yt)
        return t2.UNSIGNED_SHORT;
      if (i2 === qt)
        return t2.INT;
      if (i2 === Kt)
        return t2.UNSIGNED_INT;
      if (i2 === Zt)
        return t2.FLOAT;
      if (i2 === Qt)
        return t2.HALF_FLOAT;
      if (1021 === i2)
        return t2.ALPHA;
      if (1022 === i2)
        return t2.RGB;
      if (i2 === ee)
        return t2.RGBA;
      if (i2 === ie)
        return t2.DEPTH_COMPONENT;
      if (i2 === ne)
        return t2.DEPTH_STENCIL;
      if (1028 === i2)
        return t2.RED;
      if (i2 === re)
        return t2.RED_INTEGER;
      if (1030 === i2)
        return t2.RG;
      if (i2 === ae)
        return t2.RG_INTEGER;
      if (i2 === se)
        return t2.RGBA_INTEGER;
      if (i2 === oe || i2 === le || i2 === ce || i2 === he)
        if (a2 === He) {
          if (r2 = e2.get("WEBGL_compressed_texture_s3tc_srgb"), null === r2)
            return null;
          if (i2 === oe)
            return r2.COMPRESSED_SRGB_S3TC_DXT1_EXT;
          if (i2 === le)
            return r2.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;
          if (i2 === ce)
            return r2.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;
          if (i2 === he)
            return r2.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT;
        } else {
          if (r2 = e2.get("WEBGL_compressed_texture_s3tc"), null === r2)
            return null;
          if (i2 === oe)
            return r2.COMPRESSED_RGB_S3TC_DXT1_EXT;
          if (i2 === le)
            return r2.COMPRESSED_RGBA_S3TC_DXT1_EXT;
          if (i2 === ce)
            return r2.COMPRESSED_RGBA_S3TC_DXT3_EXT;
          if (i2 === he)
            return r2.COMPRESSED_RGBA_S3TC_DXT5_EXT;
        }
      if (i2 === de || i2 === ue || i2 === pe || i2 === fe) {
        if (r2 = e2.get("WEBGL_compressed_texture_pvrtc"), null === r2)
          return null;
        if (i2 === de)
          return r2.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;
        if (i2 === ue)
          return r2.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;
        if (i2 === pe)
          return r2.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;
        if (i2 === fe)
          return r2.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG;
      }
      if (i2 === me || i2 === ge || i2 === ve) {
        if (r2 = e2.get("WEBGL_compressed_texture_etc"), null === r2)
          return null;
        if (i2 === me || i2 === ge)
          return a2 === He ? r2.COMPRESSED_SRGB8_ETC2 : r2.COMPRESSED_RGB8_ETC2;
        if (i2 === ve)
          return a2 === He ? r2.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC : r2.COMPRESSED_RGBA8_ETC2_EAC;
      }
      if (i2 === xe || i2 === ye || i2 === Me || i2 === _e || i2 === Se || i2 === be || i2 === Ee || i2 === we || i2 === Te || i2 === Ae || i2 === Re || i2 === Ce || i2 === Pe || i2 === Le) {
        if (r2 = e2.get("WEBGL_compressed_texture_astc"), null === r2)
          return null;
        if (i2 === xe)
          return a2 === He ? r2.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR : r2.COMPRESSED_RGBA_ASTC_4x4_KHR;
        if (i2 === ye)
          return a2 === He ? r2.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR : r2.COMPRESSED_RGBA_ASTC_5x4_KHR;
        if (i2 === Me)
          return a2 === He ? r2.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR : r2.COMPRESSED_RGBA_ASTC_5x5_KHR;
        if (i2 === _e)
          return a2 === He ? r2.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR : r2.COMPRESSED_RGBA_ASTC_6x5_KHR;
        if (i2 === Se)
          return a2 === He ? r2.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR : r2.COMPRESSED_RGBA_ASTC_6x6_KHR;
        if (i2 === be)
          return a2 === He ? r2.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR : r2.COMPRESSED_RGBA_ASTC_8x5_KHR;
        if (i2 === Ee)
          return a2 === He ? r2.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR : r2.COMPRESSED_RGBA_ASTC_8x6_KHR;
        if (i2 === we)
          return a2 === He ? r2.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR : r2.COMPRESSED_RGBA_ASTC_8x8_KHR;
        if (i2 === Te)
          return a2 === He ? r2.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR : r2.COMPRESSED_RGBA_ASTC_10x5_KHR;
        if (i2 === Ae)
          return a2 === He ? r2.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR : r2.COMPRESSED_RGBA_ASTC_10x6_KHR;
        if (i2 === Re)
          return a2 === He ? r2.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR : r2.COMPRESSED_RGBA_ASTC_10x8_KHR;
        if (i2 === Ce)
          return a2 === He ? r2.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR : r2.COMPRESSED_RGBA_ASTC_10x10_KHR;
        if (i2 === Pe)
          return a2 === He ? r2.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR : r2.COMPRESSED_RGBA_ASTC_12x10_KHR;
        if (i2 === Le)
          return a2 === He ? r2.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR : r2.COMPRESSED_RGBA_ASTC_12x12_KHR;
      }
      if (i2 === Ie || i2 === Ue || i2 === De) {
        if (r2 = e2.get("EXT_texture_compression_bptc"), null === r2)
          return null;
        if (i2 === Ie)
          return a2 === He ? r2.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT : r2.COMPRESSED_RGBA_BPTC_UNORM_EXT;
        if (i2 === Ue)
          return r2.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;
        if (i2 === De)
          return r2.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT;
      }
      if (36283 === i2 || i2 === Ne || i2 === Oe || i2 === Fe) {
        if (r2 = e2.get("EXT_texture_compression_rgtc"), null === r2)
          return null;
        if (i2 === Ie)
          return r2.COMPRESSED_RED_RGTC1_EXT;
        if (i2 === Ne)
          return r2.COMPRESSED_SIGNED_RED_RGTC1_EXT;
        if (i2 === Oe)
          return r2.COMPRESSED_RED_GREEN_RGTC2_EXT;
        if (i2 === Fe)
          return r2.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT;
      }
      return i2 === te ? t2.UNSIGNED_INT_24_8 : void 0 !== t2[i2] ? t2[i2] : null;
    } };
  }
  var El = class extends Oi {
    constructor(t2 = null) {
      super(), this.sourceTexture = t2, this.isExternalTexture = true;
    }
  };
  var wl = class {
    constructor() {
      this.texture = null, this.mesh = null, this.depthNear = 0, this.depthFar = 0;
    }
    init(t2, e2) {
      if (null === this.texture) {
        const i2 = new El(t2.texture);
        (t2.depthNear !== e2.depthNear || t2.depthFar !== e2.depthFar) && (this.depthNear = t2.depthNear, this.depthFar = t2.depthFar), this.texture = i2;
      }
    }
    getMesh(t2) {
      if (null !== this.texture && null === this.mesh) {
        const e2 = t2.cameras[0].viewport, i2 = new Xr({ vertexShader: "\nvoid main() {\n\n	gl_Position = vec4( position, 1.0 );\n\n}", fragmentShader: "\nuniform sampler2DArray depthColor;\nuniform float depthWidth;\nuniform float depthHeight;\n\nvoid main() {\n\n	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );\n\n	if ( coord.x >= 1.0 ) {\n\n		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;\n\n	} else {\n\n		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;\n\n	}\n\n}", uniforms: { depthColor: { value: this.texture }, depthWidth: { value: e2.z }, depthHeight: { value: e2.w } } });
        this.mesh = new Br(new Da(20, 20), i2);
      }
      return this.mesh;
    }
    reset() {
      this.texture = null, this.mesh = null;
    }
    getDepthTexture() {
      return this.texture;
    }
  };
  var Tl = class extends ni {
    constructor(t2, e2) {
      super();
      const i2 = this;
      let n2 = null, r2 = 1, a2 = null, s2 = "local-floor", o2 = 1, l2 = null, c2 = null, h2 = null, d2 = null, u2 = null, p2 = null;
      const f3 = new wl(), m2 = {}, g2 = e2.getContextAttributes();
      let v2 = null, x2 = null;
      const y2 = [], M2 = [], _2 = new ui();
      let S2 = null;
      const b2 = new Zr();
      b2.viewport = new Fi();
      const E2 = new Zr();
      E2.viewport = new Fi();
      const w2 = [b2, E2], T2 = new Wa();
      let A2 = null, R2 = null;
      function C2(t3) {
        const e3 = M2.indexOf(t3.inputSource);
        if (-1 === e3)
          return;
        const i3 = y2[e3];
        void 0 !== i3 && (i3.update(t3.inputSource, t3.frame, l2 || a2), i3.dispatchEvent({ type: t3.type, data: t3.inputSource }));
      }
      function P2() {
        n2.removeEventListener("select", C2), n2.removeEventListener("selectstart", C2), n2.removeEventListener("selectend", C2), n2.removeEventListener("squeeze", C2), n2.removeEventListener("squeezestart", C2), n2.removeEventListener("squeezeend", C2), n2.removeEventListener("end", P2), n2.removeEventListener("inputsourceschange", L2);
        for (let t3 = 0; t3 < y2.length; t3++) {
          const e3 = M2[t3];
          null !== e3 && (M2[t3] = null, y2[t3].disconnect(e3));
        }
        A2 = null, R2 = null, f3.reset();
        for (const t3 in m2)
          delete m2[t3];
        t2.setRenderTarget(v2), u2 = null, d2 = null, h2 = null, n2 = null, x2 = null, O2.stop(), i2.isPresenting = false, t2.setPixelRatio(S2), t2.setSize(_2.width, _2.height, false), i2.dispatchEvent({ type: "sessionend" });
      }
      function L2(t3) {
        for (let e3 = 0; e3 < t3.removed.length; e3++) {
          const i3 = t3.removed[e3], n3 = M2.indexOf(i3);
          n3 >= 0 && (M2[n3] = null, y2[n3].disconnect(i3));
        }
        for (let e3 = 0; e3 < t3.added.length; e3++) {
          const i3 = t3.added[e3];
          let n3 = M2.indexOf(i3);
          if (-1 === n3) {
            for (let t4 = 0; t4 < y2.length; t4++) {
              if (t4 >= M2.length) {
                M2.push(i3), n3 = t4;
                break;
              }
              if (null === M2[t4]) {
                M2[t4] = i3, n3 = t4;
                break;
              }
            }
            if (-1 === n3)
              break;
          }
          const r3 = y2[n3];
          r3 && r3.connect(i3);
        }
      }
      this.cameraAutoUpdate = true, this.enabled = false, this.isPresenting = false, this.getController = function(t3) {
        let e3 = y2[t3];
        return void 0 === e3 && (e3 = new na(), y2[t3] = e3), e3.getTargetRaySpace();
      }, this.getControllerGrip = function(t3) {
        let e3 = y2[t3];
        return void 0 === e3 && (e3 = new na(), y2[t3] = e3), e3.getGripSpace();
      }, this.getHand = function(t3) {
        let e3 = y2[t3];
        return void 0 === e3 && (e3 = new na(), y2[t3] = e3), e3.getHandSpace();
      }, this.setFramebufferScaleFactor = function(t3) {
        r2 = t3, true === i2.isPresenting && console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.");
      }, this.setReferenceSpaceType = function(t3) {
        s2 = t3, true === i2.isPresenting && console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.");
      }, this.getReferenceSpace = function() {
        return l2 || a2;
      }, this.setReferenceSpace = function(t3) {
        l2 = t3;
      }, this.getBaseLayer = function() {
        return null !== d2 ? d2 : u2;
      }, this.getBinding = function() {
        return h2;
      }, this.getFrame = function() {
        return p2;
      }, this.getSession = function() {
        return n2;
      }, this.setSession = async function(c3) {
        if (n2 = c3, null !== n2) {
          if (v2 = t2.getRenderTarget(), n2.addEventListener("select", C2), n2.addEventListener("selectstart", C2), n2.addEventListener("selectend", C2), n2.addEventListener("squeeze", C2), n2.addEventListener("squeezestart", C2), n2.addEventListener("squeezeend", C2), n2.addEventListener("end", P2), n2.addEventListener("inputsourceschange", L2), true !== g2.xrCompatible && await e2.makeXRCompatible(), S2 = t2.getPixelRatio(), t2.getSize(_2), typeof XRWebGLBinding < "u" && (h2 = new XRWebGLBinding(n2, e2)), null !== h2 && "createProjectionLayer" in XRWebGLBinding.prototype) {
            let i3 = null, a3 = null, s3 = null;
            g2.depth && (s3 = g2.stencil ? e2.DEPTH24_STENCIL8 : e2.DEPTH_COMPONENT24, i3 = g2.stencil ? ne : ie, a3 = g2.stencil ? te : Kt), d2 = h2.createProjectionLayer({ colorFormat: e2.RGBA8, depthFormat: s3, scaleFactor: r2 }), n2.updateRenderState({ layers: [d2] }), t2.setPixelRatio(1), t2.setSize(d2.textureWidth, d2.textureHeight, false), x2 = new zi(d2.textureWidth, d2.textureHeight, { format: ee, type: jt, depthTexture: new Ua(d2.textureWidth, d2.textureHeight, a3, void 0, void 0, void 0, void 0, void 0, void 0, i3), stencilBuffer: g2.stencil, colorSpace: t2.outputColorSpace, samples: g2.antialias ? 4 : 0, resolveDepthBuffer: false === d2.ignoreDepthValues, resolveStencilBuffer: false === d2.ignoreDepthValues });
          } else
            u2 = new XRWebGLLayer(n2, e2, { antialias: g2.antialias, alpha: true, depth: g2.depth, stencil: g2.stencil, framebufferScaleFactor: r2 }), n2.updateRenderState({ baseLayer: u2 }), t2.setPixelRatio(1), t2.setSize(u2.framebufferWidth, u2.framebufferHeight, false), x2 = new zi(u2.framebufferWidth, u2.framebufferHeight, { format: ee, type: jt, colorSpace: t2.outputColorSpace, stencilBuffer: g2.stencil, resolveDepthBuffer: false === u2.ignoreDepthValues, resolveStencilBuffer: false === u2.ignoreDepthValues });
          x2.isXRRenderTarget = true, this.setFoveation(o2), l2 = null, a2 = await n2.requestReferenceSpace(s2), O2.setContext(n2), O2.start(), i2.isPresenting = true, i2.dispatchEvent({ type: "sessionstart" });
        }
      }, this.getEnvironmentBlendMode = function() {
        if (null !== n2)
          return n2.environmentBlendMode;
      }, this.getDepthTexture = function() {
        return f3.getDepthTexture();
      };
      const I2 = new fi(), U = new fi();
      function D(t3, e3) {
        null === e3 ? t3.matrixWorld.copy(t3.matrix) : t3.matrixWorld.multiplyMatrices(e3.matrixWorld, t3.matrix), t3.matrixWorldInverse.copy(t3.matrixWorld).invert();
      }
      this.updateCamera = function(t3) {
        if (null === n2)
          return;
        let e3 = t3.near, i3 = t3.far;
        null !== f3.texture && (f3.depthNear > 0 && (e3 = f3.depthNear), f3.depthFar > 0 && (i3 = f3.depthFar)), T2.near = E2.near = b2.near = e3, T2.far = E2.far = b2.far = i3, (A2 !== T2.near || R2 !== T2.far) && (n2.updateRenderState({ depthNear: T2.near, depthFar: T2.far }), A2 = T2.near, R2 = T2.far), T2.layers.mask = 6 | t3.layers.mask, b2.layers.mask = 3 & T2.layers.mask, E2.layers.mask = 5 & T2.layers.mask;
        const r3 = t3.parent, a3 = T2.cameras;
        D(T2, r3);
        for (let n3 = 0; n3 < a3.length; n3++)
          D(a3[n3], r3);
        2 === a3.length ? (function(t4, e4, i4) {
          I2.setFromMatrixPosition(e4.matrixWorld), U.setFromMatrixPosition(i4.matrixWorld);
          const n3 = I2.distanceTo(U), r4 = e4.projectionMatrix.elements, a4 = i4.projectionMatrix.elements, s3 = r4[14] / (r4[10] - 1), o3 = r4[14] / (r4[10] + 1), l3 = (r4[9] + 1) / r4[5], c3 = (r4[9] - 1) / r4[5], h3 = (r4[8] - 1) / r4[0], d3 = (a4[8] + 1) / a4[0], u3 = s3 * h3, p3 = s3 * d3, f4 = n3 / (-h3 + d3), m3 = f4 * -h3;
          if (e4.matrixWorld.decompose(t4.position, t4.quaternion, t4.scale), t4.translateX(m3), t4.translateZ(f4), t4.matrixWorld.compose(t4.position, t4.quaternion, t4.scale), t4.matrixWorldInverse.copy(t4.matrixWorld).invert(), -1 === r4[10])
            t4.projectionMatrix.copy(e4.projectionMatrix), t4.projectionMatrixInverse.copy(e4.projectionMatrixInverse);
          else {
            const e5 = s3 + f4, i5 = o3 + f4;
            t4.projectionMatrix.makePerspective(u3 - m3, p3 + (n3 - m3), l3 * o3 / i5 * e5, c3 * o3 / i5 * e5, e5, i5), t4.projectionMatrixInverse.copy(t4.projectionMatrix).invert();
          }
        })(T2, b2, E2) : T2.projectionMatrix.copy(b2.projectionMatrix), (function(t4, e4, i4) {
          null === i4 ? t4.matrix.copy(e4.matrixWorld) : (t4.matrix.copy(i4.matrixWorld), t4.matrix.invert(), t4.matrix.multiply(e4.matrixWorld)), t4.matrix.decompose(t4.position, t4.quaternion, t4.scale), t4.updateMatrixWorld(true), t4.projectionMatrix.copy(e4.projectionMatrix), t4.projectionMatrixInverse.copy(e4.projectionMatrixInverse), t4.isPerspectiveCamera && (t4.fov = 2 * si * Math.atan(1 / t4.projectionMatrix.elements[5]), t4.zoom = 1);
        })(t3, T2, r3);
      }, this.getCamera = function() {
        return T2;
      }, this.getFoveation = function() {
        if (null !== d2 || null !== u2)
          return o2;
      }, this.setFoveation = function(t3) {
        o2 = t3, null !== d2 && (d2.fixedFoveation = t3), null !== u2 && void 0 !== u2.fixedFoveation && (u2.fixedFoveation = t3);
      }, this.hasDepthSensing = function() {
        return null !== f3.texture;
      }, this.getDepthSensingMesh = function() {
        return f3.getMesh(T2);
      }, this.getCameraTexture = function(t3) {
        return m2[t3];
      };
      let N = null;
      const O2 = new Za();
      O2.setAnimationLoop(function(e3, r3) {
        if (c2 = r3.getViewerPose(l2 || a2), p2 = r3, null !== c2) {
          const e4 = c2.views;
          null !== u2 && (t2.setRenderTargetFramebuffer(x2, u2.framebuffer), t2.setRenderTarget(x2));
          let i3 = false;
          e4.length !== T2.cameras.length && (T2.cameras.length = 0, i3 = true);
          for (let n3 = 0; n3 < e4.length; n3++) {
            const r5 = e4[n3];
            let a3 = null;
            if (null !== u2)
              a3 = u2.getViewport(r5);
            else {
              const e5 = h2.getViewSubImage(d2, r5);
              a3 = e5.viewport, 0 === n3 && (t2.setRenderTargetTextures(x2, e5.colorTexture, e5.depthStencilTexture), t2.setRenderTarget(x2));
            }
            let s3 = w2[n3];
            void 0 === s3 && (s3 = new Zr(), s3.layers.enable(n3), s3.viewport = new Fi(), w2[n3] = s3), s3.matrix.fromArray(r5.transform.matrix), s3.matrix.decompose(s3.position, s3.quaternion, s3.scale), s3.projectionMatrix.fromArray(r5.projectionMatrix), s3.projectionMatrixInverse.copy(s3.projectionMatrix).invert(), s3.viewport.set(a3.x, a3.y, a3.width, a3.height), 0 === n3 && (T2.matrix.copy(s3.matrix), T2.matrix.decompose(T2.position, T2.quaternion, T2.scale)), true === i3 && T2.cameras.push(s3);
          }
          const r4 = n2.enabledFeatures;
          if (r4 && r4.includes("depth-sensing") && "gpu-optimized" == n2.depthUsage && h2) {
            const t3 = h2.getDepthInformation(e4[0]);
            t3 && t3.isValid && t3.texture && f3.init(t3, n2.renderState);
          }
          if (r4 && r4.includes("camera-access") && (t2.state.unbindTexture(), h2))
            for (let t3 = 0; t3 < e4.length; t3++) {
              const i4 = e4[t3].camera;
              if (i4) {
                let t4 = m2[i4];
                t4 || (t4 = new El(), m2[i4] = t4);
                const e5 = h2.getCameraImage(i4);
                t4.sourceTexture = e5;
              }
            }
        }
        for (let t3 = 0; t3 < y2.length; t3++) {
          const e4 = M2[t3], i3 = y2[t3];
          null !== e4 && void 0 !== i3 && i3.update(e4, r3, l2 || a2);
        }
        N && N(e3, r3), r3.detectedPlanes && i2.dispatchEvent({ type: "planesdetected", data: r3 }), p2 = null;
      }), this.setAnimationLoop = function(t3) {
        N = t3;
      }, this.dispose = function() {
      };
    }
  };
  var Al = new wn();
  var Rl = new mn();
  function Cl(t2, e2) {
    function i2(t3, e3) {
      true === t3.matrixAutoUpdate && t3.updateMatrix(), e3.value.copy(t3.matrix);
    }
    function n2(t3, n3) {
      t3.opacity.value = n3.opacity, n3.color && t3.diffuse.value.copy(n3.color), n3.emissive && t3.emissive.value.copy(n3.emissive).multiplyScalar(n3.emissiveIntensity), n3.map && (t3.map.value = n3.map, i2(n3.map, t3.mapTransform)), n3.alphaMap && (t3.alphaMap.value = n3.alphaMap, i2(n3.alphaMap, t3.alphaMapTransform)), n3.bumpMap && (t3.bumpMap.value = n3.bumpMap, i2(n3.bumpMap, t3.bumpMapTransform), t3.bumpScale.value = n3.bumpScale, 1 === n3.side && (t3.bumpScale.value *= -1)), n3.normalMap && (t3.normalMap.value = n3.normalMap, i2(n3.normalMap, t3.normalMapTransform), t3.normalScale.value.copy(n3.normalScale), 1 === n3.side && t3.normalScale.value.negate()), n3.displacementMap && (t3.displacementMap.value = n3.displacementMap, i2(n3.displacementMap, t3.displacementMapTransform), t3.displacementScale.value = n3.displacementScale, t3.displacementBias.value = n3.displacementBias), n3.emissiveMap && (t3.emissiveMap.value = n3.emissiveMap, i2(n3.emissiveMap, t3.emissiveMapTransform)), n3.specularMap && (t3.specularMap.value = n3.specularMap, i2(n3.specularMap, t3.specularMapTransform)), n3.alphaTest > 0 && (t3.alphaTest.value = n3.alphaTest);
      const r2 = e2.get(n3), a2 = r2.envMap, s2 = r2.envMapRotation;
      a2 && (t3.envMap.value = a2, Al.copy(s2), Al.x *= -1, Al.y *= -1, Al.z *= -1, a2.isCubeTexture && false === a2.isRenderTargetTexture && (Al.y *= -1, Al.z *= -1), t3.envMapRotation.value.setFromMatrix4(Rl.makeRotationFromEuler(Al)), t3.flipEnvMap.value = a2.isCubeTexture && false === a2.isRenderTargetTexture ? -1 : 1, t3.reflectivity.value = n3.reflectivity, t3.ior.value = n3.ior, t3.refractionRatio.value = n3.refractionRatio), n3.lightMap && (t3.lightMap.value = n3.lightMap, t3.lightMapIntensity.value = n3.lightMapIntensity, i2(n3.lightMap, t3.lightMapTransform)), n3.aoMap && (t3.aoMap.value = n3.aoMap, t3.aoMapIntensity.value = n3.aoMapIntensity, i2(n3.aoMap, t3.aoMapTransform));
    }
    return { refreshFogUniforms: function(e3, i3) {
      i3.color.getRGB(e3.fogColor.value, Gr(t2)), i3.isFog ? (e3.fogNear.value = i3.near, e3.fogFar.value = i3.far) : i3.isFogExp2 && (e3.fogDensity.value = i3.density);
    }, refreshMaterialUniforms: function(t3, r2, a2, s2, o2) {
      r2.isMeshBasicMaterial || r2.isMeshLambertMaterial ? n2(t3, r2) : r2.isMeshToonMaterial ? (n2(t3, r2), (function(t4, e3) {
        e3.gradientMap && (t4.gradientMap.value = e3.gradientMap);
      })(t3, r2)) : r2.isMeshPhongMaterial ? (n2(t3, r2), (function(t4, e3) {
        t4.specular.value.copy(e3.specular), t4.shininess.value = Math.max(e3.shininess, 1e-4);
      })(t3, r2)) : r2.isMeshStandardMaterial ? (n2(t3, r2), (function(t4, e3) {
        t4.metalness.value = e3.metalness, e3.metalnessMap && (t4.metalnessMap.value = e3.metalnessMap, i2(e3.metalnessMap, t4.metalnessMapTransform)), t4.roughness.value = e3.roughness, e3.roughnessMap && (t4.roughnessMap.value = e3.roughnessMap, i2(e3.roughnessMap, t4.roughnessMapTransform)), e3.envMap && (t4.envMapIntensity.value = e3.envMapIntensity);
      })(t3, r2), r2.isMeshPhysicalMaterial && (function(t4, e3, n3) {
        t4.ior.value = e3.ior, e3.sheen > 0 && (t4.sheenColor.value.copy(e3.sheenColor).multiplyScalar(e3.sheen), t4.sheenRoughness.value = e3.sheenRoughness, e3.sheenColorMap && (t4.sheenColorMap.value = e3.sheenColorMap, i2(e3.sheenColorMap, t4.sheenColorMapTransform)), e3.sheenRoughnessMap && (t4.sheenRoughnessMap.value = e3.sheenRoughnessMap, i2(e3.sheenRoughnessMap, t4.sheenRoughnessMapTransform))), e3.clearcoat > 0 && (t4.clearcoat.value = e3.clearcoat, t4.clearcoatRoughness.value = e3.clearcoatRoughness, e3.clearcoatMap && (t4.clearcoatMap.value = e3.clearcoatMap, i2(e3.clearcoatMap, t4.clearcoatMapTransform)), e3.clearcoatRoughnessMap && (t4.clearcoatRoughnessMap.value = e3.clearcoatRoughnessMap, i2(e3.clearcoatRoughnessMap, t4.clearcoatRoughnessMapTransform)), e3.clearcoatNormalMap && (t4.clearcoatNormalMap.value = e3.clearcoatNormalMap, i2(e3.clearcoatNormalMap, t4.clearcoatNormalMapTransform), t4.clearcoatNormalScale.value.copy(e3.clearcoatNormalScale), 1 === e3.side && t4.clearcoatNormalScale.value.negate())), e3.dispersion > 0 && (t4.dispersion.value = e3.dispersion), e3.iridescence > 0 && (t4.iridescence.value = e3.iridescence, t4.iridescenceIOR.value = e3.iridescenceIOR, t4.iridescenceThicknessMinimum.value = e3.iridescenceThicknessRange[0], t4.iridescenceThicknessMaximum.value = e3.iridescenceThicknessRange[1], e3.iridescenceMap && (t4.iridescenceMap.value = e3.iridescenceMap, i2(e3.iridescenceMap, t4.iridescenceMapTransform)), e3.iridescenceThicknessMap && (t4.iridescenceThicknessMap.value = e3.iridescenceThicknessMap, i2(e3.iridescenceThicknessMap, t4.iridescenceThicknessMapTransform))), e3.transmission > 0 && (t4.transmission.value = e3.transmission, t4.transmissionSamplerMap.value = n3.texture, t4.transmissionSamplerSize.value.set(n3.width, n3.height), e3.transmissionMap && (t4.transmissionMap.value = e3.transmissionMap, i2(e3.transmissionMap, t4.transmissionMapTransform)), t4.thickness.value = e3.thickness, e3.thicknessMap && (t4.thicknessMap.value = e3.thicknessMap, i2(e3.thicknessMap, t4.thicknessMapTransform)), t4.attenuationDistance.value = e3.attenuationDistance, t4.attenuationColor.value.copy(e3.attenuationColor)), e3.anisotropy > 0 && (t4.anisotropyVector.value.set(e3.anisotropy * Math.cos(e3.anisotropyRotation), e3.anisotropy * Math.sin(e3.anisotropyRotation)), e3.anisotropyMap && (t4.anisotropyMap.value = e3.anisotropyMap, i2(e3.anisotropyMap, t4.anisotropyMapTransform))), t4.specularIntensity.value = e3.specularIntensity, t4.specularColor.value.copy(e3.specularColor), e3.specularColorMap && (t4.specularColorMap.value = e3.specularColorMap, i2(e3.specularColorMap, t4.specularColorMapTransform)), e3.specularIntensityMap && (t4.specularIntensityMap.value = e3.specularIntensityMap, i2(e3.specularIntensityMap, t4.specularIntensityMapTransform));
      })(t3, r2, o2)) : r2.isMeshMatcapMaterial ? (n2(t3, r2), (function(t4, e3) {
        e3.matcap && (t4.matcap.value = e3.matcap);
      })(t3, r2)) : r2.isMeshDepthMaterial ? n2(t3, r2) : r2.isMeshDistanceMaterial ? (n2(t3, r2), (function(t4, i3) {
        const n3 = e2.get(i3).light;
        t4.referencePosition.value.setFromMatrixPosition(n3.matrixWorld), t4.nearDistance.value = n3.shadow.camera.near, t4.farDistance.value = n3.shadow.camera.far;
      })(t3, r2)) : r2.isMeshNormalMaterial ? n2(t3, r2) : r2.isLineBasicMaterial ? ((function(t4, e3) {
        t4.diffuse.value.copy(e3.color), t4.opacity.value = e3.opacity, e3.map && (t4.map.value = e3.map, i2(e3.map, t4.mapTransform));
      })(t3, r2), r2.isLineDashedMaterial && (function(t4, e3) {
        t4.dashSize.value = e3.dashSize, t4.totalSize.value = e3.dashSize + e3.gapSize, t4.scale.value = e3.scale;
      })(t3, r2)) : r2.isPointsMaterial ? (function(t4, e3, n3, r3) {
        t4.diffuse.value.copy(e3.color), t4.opacity.value = e3.opacity, t4.size.value = e3.size * n3, t4.scale.value = 0.5 * r3, e3.map && (t4.map.value = e3.map, i2(e3.map, t4.uvTransform)), e3.alphaMap && (t4.alphaMap.value = e3.alphaMap, i2(e3.alphaMap, t4.alphaMapTransform)), e3.alphaTest > 0 && (t4.alphaTest.value = e3.alphaTest);
      })(t3, r2, a2, s2) : r2.isSpriteMaterial ? (function(t4, e3) {
        t4.diffuse.value.copy(e3.color), t4.opacity.value = e3.opacity, t4.rotation.value = e3.rotation, e3.map && (t4.map.value = e3.map, i2(e3.map, t4.mapTransform)), e3.alphaMap && (t4.alphaMap.value = e3.alphaMap, i2(e3.alphaMap, t4.alphaMapTransform)), e3.alphaTest > 0 && (t4.alphaTest.value = e3.alphaTest);
      })(t3, r2) : r2.isShadowMaterial ? (t3.color.value.copy(r2.color), t3.opacity.value = r2.opacity) : r2.isShaderMaterial && (r2.uniformsNeedUpdate = false);
    } };
  }
  function Pl(t2, e2, i2, n2) {
    let r2 = {}, a2 = {}, s2 = [];
    const o2 = t2.getParameter(t2.MAX_UNIFORM_BUFFER_BINDINGS);
    function l2(t3, e3, i3, n3) {
      const r3 = t3.value, a3 = e3 + "_" + i3;
      if (void 0 === n3[a3])
        return n3[a3] = "number" == typeof r3 || "boolean" == typeof r3 ? r3 : r3.clone(), true;
      {
        const t4 = n3[a3];
        if ("number" == typeof r3 || "boolean" == typeof r3) {
          if (t4 !== r3)
            return n3[a3] = r3, true;
        } else if (false === t4.equals(r3))
          return t4.copy(r3), true;
      }
      return false;
    }
    function c2(t3) {
      const e3 = { boundary: 0, storage: 0 };
      return "number" == typeof t3 || "boolean" == typeof t3 ? (e3.boundary = 4, e3.storage = 4) : t3.isVector2 ? (e3.boundary = 8, e3.storage = 8) : t3.isVector3 || t3.isColor ? (e3.boundary = 16, e3.storage = 12) : t3.isVector4 ? (e3.boundary = 16, e3.storage = 16) : t3.isMatrix3 ? (e3.boundary = 48, e3.storage = 48) : t3.isMatrix4 ? (e3.boundary = 64, e3.storage = 64) : t3.isTexture ? console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group.") : console.warn("THREE.WebGLRenderer: Unsupported uniform value type.", t3), e3;
    }
    function h2(e3) {
      const i3 = e3.target;
      i3.removeEventListener("dispose", h2);
      const n3 = s2.indexOf(i3.__bindingPointIndex);
      s2.splice(n3, 1), t2.deleteBuffer(r2[i3.id]), delete r2[i3.id], delete a2[i3.id];
    }
    return { bind: function(t3, e3) {
      n2.uniformBlockBinding(t3, e3.program);
    }, update: function(i3, d2) {
      let u2 = r2[i3.id];
      void 0 === u2 && ((function(t3) {
        const e3 = t3.uniforms;
        let i4 = 0;
        for (let r3 = 0, a3 = e3.length; r3 < a3; r3++) {
          const t4 = Array.isArray(e3[r3]) ? e3[r3] : [e3[r3]];
          for (let e4 = 0, n4 = t4.length; e4 < n4; e4++) {
            const n5 = t4[e4], r4 = Array.isArray(n5.value) ? n5.value : [n5.value];
            for (let t5 = 0, e5 = r4.length; t5 < e5; t5++) {
              const e6 = c2(r4[t5]), a4 = i4 % 16, s3 = a4 % e6.boundary, o3 = a4 + s3;
              i4 += s3, 0 !== o3 && 16 - o3 < e6.storage && (i4 += 16 - o3), n5.__data = new Float32Array(e6.storage / Float32Array.BYTES_PER_ELEMENT), n5.__offset = i4, i4 += e6.storage;
            }
          }
        }
        const n3 = i4 % 16;
        n3 > 0 && (i4 += 16 - n3), t3.__size = i4, t3.__cache = {};
      })(i3), u2 = (function(e3) {
        const i4 = (function() {
          for (let t3 = 0; t3 < o2; t3++)
            if (-1 === s2.indexOf(t3))
              return s2.push(t3), t3;
          return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."), 0;
        })();
        e3.__bindingPointIndex = i4;
        const n3 = t2.createBuffer(), r3 = e3.__size, a3 = e3.usage;
        return t2.bindBuffer(t2.UNIFORM_BUFFER, n3), t2.bufferData(t2.UNIFORM_BUFFER, r3, a3), t2.bindBuffer(t2.UNIFORM_BUFFER, null), t2.bindBufferBase(t2.UNIFORM_BUFFER, i4, n3), n3;
      })(i3), r2[i3.id] = u2, i3.addEventListener("dispose", h2)), n2.updateUBOMapping(i3, d2.program);
      const p2 = e2.render.frame;
      a2[i3.id] !== p2 && ((function(e3) {
        const i4 = e3.uniforms, n3 = e3.__cache;
        t2.bindBuffer(t2.UNIFORM_BUFFER, r2[e3.id]);
        for (let r3 = 0, a3 = i4.length; r3 < a3; r3++) {
          const e4 = Array.isArray(i4[r3]) ? i4[r3] : [i4[r3]];
          for (let i5 = 0, a4 = e4.length; i5 < a4; i5++) {
            const a5 = e4[i5];
            if (true === l2(a5, r3, i5, n3)) {
              const e5 = a5.__offset, i6 = Array.isArray(a5.value) ? a5.value : [a5.value];
              let n4 = 0;
              for (let r4 = 0; r4 < i6.length; r4++) {
                const s3 = i6[r4], o3 = c2(s3);
                "number" == typeof s3 || "boolean" == typeof s3 ? (a5.__data[0] = s3, t2.bufferSubData(t2.UNIFORM_BUFFER, e5 + n4, a5.__data)) : s3.isMatrix3 ? (a5.__data[0] = s3.elements[0], a5.__data[1] = s3.elements[1], a5.__data[2] = s3.elements[2], a5.__data[3] = 0, a5.__data[4] = s3.elements[3], a5.__data[5] = s3.elements[4], a5.__data[6] = s3.elements[5], a5.__data[7] = 0, a5.__data[8] = s3.elements[6], a5.__data[9] = s3.elements[7], a5.__data[10] = s3.elements[8], a5.__data[11] = 0) : (s3.toArray(a5.__data, n4), n4 += o3.storage / Float32Array.BYTES_PER_ELEMENT);
              }
              t2.bufferSubData(t2.UNIFORM_BUFFER, e5, a5.__data);
            }
          }
        }
        t2.bindBuffer(t2.UNIFORM_BUFFER, null);
      })(i3), a2[i3.id] = p2);
    }, dispose: function() {
      for (const e3 in r2)
        t2.deleteBuffer(r2[e3]);
      s2 = [], r2 = {}, a2 = {};
    } };
  }
  var Ll = class {
    constructor(t2 = {}) {
      const { canvas: e2 = _i(), context: i2 = null, depth: n2 = true, stencil: r2 = false, alpha: a2 = false, antialias: s2 = false, premultipliedAlpha: o2 = true, preserveDrawingBuffer: l2 = false, powerPreference: c2 = "default", failIfMajorPerformanceCaveat: h2 = false, reversedDepthBuffer: d2 = false } = t2;
      let u2;
      if (this.isWebGLRenderer = true, null !== i2) {
        if (typeof WebGLRenderingContext < "u" && i2 instanceof WebGLRenderingContext)
          throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");
        u2 = i2.getContextAttributes().alpha;
      } else
        u2 = a2;
      const p2 = new Uint32Array(4), f3 = new Int32Array(4);
      let m2 = null, g2 = null;
      const v2 = [], x2 = [];
      this.domElement = e2, this.debug = { checkShaderErrors: true, onShaderError: null }, this.autoClear = true, this.autoClearColor = true, this.autoClearDepth = true, this.autoClearStencil = true, this.sortObjects = true, this.clippingPlanes = [], this.localClippingEnabled = false, this.toneMapping = 0, this.toneMappingExposure = 1, this.transmissionResolutionScale = 1;
      const y2 = this;
      let M2 = false;
      this._outputColorSpace = ze;
      let _2 = 0, S2 = 0, b2 = null, E2 = -1, w2 = null;
      const T2 = new Fi(), A2 = new Fi();
      let R2 = null;
      const C2 = new or(0);
      let P2 = 0, L2 = e2.width, I2 = e2.height, U = 1, D = null, N = null;
      const O2 = new Fi(0, 0, L2, I2), F = new Fi(0, 0, L2, I2);
      let B = false;
      const z2 = new Ia();
      let k2 = false, V = false;
      const H = new mn(), G = new fi(), W = new Fi(), X = { background: null, fog: null, environment: null, overrideMaterial: null, isScene: true };
      let j = false;
      function Y() {
        return null === b2 ? U : 1;
      }
      let q, K, Z2, Q, J, $, tt, et, it, nt, at3, st3, ot3, lt3, ct3, ht3, dt3, ut3, pt3, ft3, mt3, gt3, vt3, xt3, yt3 = i2;
      function Mt3(t3, i3) {
        return e2.getContext(t3, i3);
      }
      try {
        const t3 = { alpha: true, depth: n2, stencil: r2, antialias: s2, premultipliedAlpha: o2, preserveDrawingBuffer: l2, powerPreference: c2, failIfMajorPerformanceCaveat: h2 };
        if ("setAttribute" in e2 && e2.setAttribute("data-engine", `three.js r${rt}`), e2.addEventListener("webglcontextlost", bt3, false), e2.addEventListener("webglcontextrestored", Et3, false), e2.addEventListener("webglcontextcreationerror", wt3, false), null === yt3) {
          const e3 = "webgl2";
          if (yt3 = Mt3(e3, t3), null === yt3)
            throw Mt3(e3) ? new Error("Error creating WebGL context with your selected attributes.") : new Error("Error creating WebGL context.");
        }
      } catch (Gt2) {
        throw console.error("THREE.WebGLRenderer: " + Gt2.message), Gt2;
      }
      function _t3() {
        q = new As(yt3), q.init(), gt3 = new bl(yt3, q), K = new os(yt3, q, t2, gt3), Z2 = new _l(yt3, q), K.reversedDepthBuffer && d2 && Z2.buffers.depth.setReversed(true), Q = new Ps(yt3), J = new ll(), $ = new Sl(yt3, q, Z2, J, K, gt3, Q), tt = new cs(y2), et = new Ts(y2), it = new Qa(yt3), vt3 = new as(yt3, it), nt = new Rs(yt3, it, Q, vt3), at3 = new Is(yt3, nt, it, Q), pt3 = new Ls(yt3, K, $), ht3 = new ls(J), st3 = new ol(y2, tt, et, q, K, vt3, ht3), ot3 = new Cl(y2, J), lt3 = new ul(), ct3 = new xl(q), ut3 = new rs(y2, tt, et, Z2, at3, u2, o2), dt3 = new yl(y2, at3, K), xt3 = new Pl(yt3, Q, K, Z2), ft3 = new ss(yt3, q, Q), mt3 = new Cs(yt3, q, Q), Q.programs = st3.programs, y2.capabilities = K, y2.extensions = q, y2.properties = J, y2.renderLists = lt3, y2.shadowMap = dt3, y2.state = Z2, y2.info = Q;
      }
      _t3();
      const St3 = new Tl(y2, yt3);
      function bt3(t3) {
        t3.preventDefault(), console.log("THREE.WebGLRenderer: Context Lost."), M2 = true;
      }
      function Et3() {
        console.log("THREE.WebGLRenderer: Context Restored."), M2 = false;
        const t3 = Q.autoReset, e3 = dt3.enabled, i3 = dt3.autoUpdate, n3 = dt3.needsUpdate, r3 = dt3.type;
        _t3(), Q.autoReset = t3, dt3.enabled = e3, dt3.autoUpdate = i3, dt3.needsUpdate = n3, dt3.type = r3;
      }
      function wt3(t3) {
        console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ", t3.statusMessage);
      }
      function Tt3(t3) {
        const e3 = t3.target;
        e3.removeEventListener("dispose", Tt3), (function(t4) {
          (function(t5) {
            const e4 = J.get(t5).programs;
            void 0 !== e4 && (e4.forEach(function(t6) {
              st3.releaseProgram(t6);
            }), t5.isShaderMaterial && st3.releaseShaderCache(t5));
          })(t4), J.remove(t4);
        })(e3);
      }
      function At3(t3, e3, i3) {
        true === t3.transparent && 2 === t3.side && false === t3.forceSinglePass ? (t3.side = 1, t3.needsUpdate = true, Ft3(t3, e3, i3), t3.side = 0, t3.needsUpdate = true, Ft3(t3, e3, i3), t3.side = 2) : Ft3(t3, e3, i3);
      }
      this.xr = St3, this.getContext = function() {
        return yt3;
      }, this.getContextAttributes = function() {
        return yt3.getContextAttributes();
      }, this.forceContextLoss = function() {
        const t3 = q.get("WEBGL_lose_context");
        t3 && t3.loseContext();
      }, this.forceContextRestore = function() {
        const t3 = q.get("WEBGL_lose_context");
        t3 && t3.restoreContext();
      }, this.getPixelRatio = function() {
        return U;
      }, this.setPixelRatio = function(t3) {
        void 0 !== t3 && (U = t3, this.setSize(L2, I2, false));
      }, this.getSize = function(t3) {
        return t3.set(L2, I2);
      }, this.setSize = function(t3, i3, n3 = true) {
        St3.isPresenting ? console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.") : (L2 = t3, I2 = i3, e2.width = Math.floor(t3 * U), e2.height = Math.floor(i3 * U), true === n3 && (e2.style.width = t3 + "px", e2.style.height = i3 + "px"), this.setViewport(0, 0, t3, i3));
      }, this.getDrawingBufferSize = function(t3) {
        return t3.set(L2 * U, I2 * U).floor();
      }, this.setDrawingBufferSize = function(t3, i3, n3) {
        L2 = t3, I2 = i3, U = n3, e2.width = Math.floor(t3 * n3), e2.height = Math.floor(i3 * n3), this.setViewport(0, 0, t3, i3);
      }, this.getCurrentViewport = function(t3) {
        return t3.copy(T2);
      }, this.getViewport = function(t3) {
        return t3.copy(O2);
      }, this.setViewport = function(t3, e3, i3, n3) {
        t3.isVector4 ? O2.set(t3.x, t3.y, t3.z, t3.w) : O2.set(t3, e3, i3, n3), Z2.viewport(T2.copy(O2).multiplyScalar(U).round());
      }, this.getScissor = function(t3) {
        return t3.copy(F);
      }, this.setScissor = function(t3, e3, i3, n3) {
        t3.isVector4 ? F.set(t3.x, t3.y, t3.z, t3.w) : F.set(t3, e3, i3, n3), Z2.scissor(A2.copy(F).multiplyScalar(U).round());
      }, this.getScissorTest = function() {
        return B;
      }, this.setScissorTest = function(t3) {
        Z2.setScissorTest(B = t3);
      }, this.setOpaqueSort = function(t3) {
        D = t3;
      }, this.setTransparentSort = function(t3) {
        N = t3;
      }, this.getClearColor = function(t3) {
        return t3.copy(ut3.getClearColor());
      }, this.setClearColor = function() {
        ut3.setClearColor(...arguments);
      }, this.getClearAlpha = function() {
        return ut3.getClearAlpha();
      }, this.setClearAlpha = function() {
        ut3.setClearAlpha(...arguments);
      }, this.clear = function(t3 = true, e3 = true, i3 = true) {
        let n3 = 0;
        if (t3) {
          let t4 = false;
          if (null !== b2) {
            const e4 = b2.texture.format;
            t4 = e4 === se || e4 === ae || e4 === re;
          }
          if (t4) {
            const t5 = b2.texture.type, e4 = t5 === jt || t5 === Kt || t5 === Yt || t5 === te || t5 === Jt || t5 === $t, i4 = ut3.getClearColor(), n4 = ut3.getClearAlpha(), r3 = i4.r, a3 = i4.g, s3 = i4.b;
            e4 ? (p2[0] = r3, p2[1] = a3, p2[2] = s3, p2[3] = n4, yt3.clearBufferuiv(yt3.COLOR, 0, p2)) : (f3[0] = r3, f3[1] = a3, f3[2] = s3, f3[3] = n4, yt3.clearBufferiv(yt3.COLOR, 0, f3));
          } else
            n3 |= yt3.COLOR_BUFFER_BIT;
        }
        e3 && (n3 |= yt3.DEPTH_BUFFER_BIT), i3 && (n3 |= yt3.STENCIL_BUFFER_BIT, this.state.buffers.stencil.setMask(4294967295)), yt3.clear(n3);
      }, this.clearColor = function() {
        this.clear(true, false, false);
      }, this.clearDepth = function() {
        this.clear(false, true, false);
      }, this.clearStencil = function() {
        this.clear(false, false, true);
      }, this.dispose = function() {
        e2.removeEventListener("webglcontextlost", bt3, false), e2.removeEventListener("webglcontextrestored", Et3, false), e2.removeEventListener("webglcontextcreationerror", wt3, false), ut3.dispose(), lt3.dispose(), ct3.dispose(), J.dispose(), tt.dispose(), et.dispose(), at3.dispose(), vt3.dispose(), xt3.dispose(), st3.dispose(), St3.dispose(), St3.removeEventListener("sessionstart", Ct3), St3.removeEventListener("sessionend", Pt3), Lt3.stop();
      }, this.renderBufferDirect = function(t3, e3, i3, n3, r3, a3) {
        null === e3 && (e3 = X);
        const s3 = r3.isMesh && r3.matrixWorld.determinant() < 0, o3 = (function(t4, e4, i4, n4, r4) {
          true !== e4.isScene && (e4 = X), $.resetTextureUnits();
          const a4 = e4.fog, s4 = null === b2 ? y2.outputColorSpace : true === b2.isXRRenderTarget ? b2.texture.colorSpace : ke, o4 = (n4.isMeshStandardMaterial ? et : tt).get(n4.envMap || (n4.isMeshStandardMaterial ? e4.environment : null)), l4 = true === n4.vertexColors && !!i4.attributes.color && 4 === i4.attributes.color.itemSize, c4 = !!i4.attributes.tangent && (!!n4.normalMap || n4.anisotropy > 0), h4 = !!i4.morphAttributes.position, d4 = !!i4.morphAttributes.normal, u4 = !!i4.morphAttributes.color;
          let p4 = 0;
          n4.toneMapped && (null === b2 || true === b2.isXRRenderTarget) && (p4 = y2.toneMapping);
          const f5 = i4.morphAttributes.position || i4.morphAttributes.normal || i4.morphAttributes.color, m4 = void 0 !== f5 ? f5.length : 0, v4 = J.get(n4), x3 = g2.state.lights;
          true !== k2 || true !== V && t4 === w2 || ht3.setState(n4, t4, t4 === w2 && n4.id === E2);
          let M3 = false;
          n4.version === v4.__version ? (v4.needsLights && v4.lightsStateVersion !== x3.state.version || v4.outputColorSpace !== s4 || r4.isBatchedMesh && false === v4.batching || !r4.isBatchedMesh && true === v4.batching || r4.isBatchedMesh && true === v4.batchingColor && null === r4.colorTexture || r4.isBatchedMesh && false === v4.batchingColor && null !== r4.colorTexture || r4.isInstancedMesh && false === v4.instancing || !r4.isInstancedMesh && true === v4.instancing || r4.isSkinnedMesh && false === v4.skinning || !r4.isSkinnedMesh && true === v4.skinning || r4.isInstancedMesh && true === v4.instancingColor && null === r4.instanceColor || r4.isInstancedMesh && false === v4.instancingColor && null !== r4.instanceColor || r4.isInstancedMesh && true === v4.instancingMorph && null === r4.morphTexture || r4.isInstancedMesh && false === v4.instancingMorph && null !== r4.morphTexture || v4.envMap !== o4 || true === n4.fog && v4.fog !== a4 || void 0 !== v4.numClippingPlanes && (v4.numClippingPlanes !== ht3.numPlanes || v4.numIntersection !== ht3.numIntersection) || v4.vertexAlphas !== l4 || v4.vertexTangents !== c4 || v4.morphTargets !== h4 || v4.morphNormals !== d4 || v4.morphColors !== u4 || v4.toneMapping !== p4 || v4.morphTargetsCount !== m4) && (M3 = true) : (M3 = true, v4.__version = n4.version);
          let _3 = v4.currentProgram;
          true === M3 && (_3 = Ft3(n4, e4, r4));
          let S3 = false, T3 = false, A3 = false;
          const R3 = _3.getUniforms(), C3 = v4.uniforms;
          if (Z2.useProgram(_3.program) && (S3 = true, T3 = true, A3 = true), n4.id !== E2 && (E2 = n4.id, T3 = true), S3 || w2 !== t4) {
            Z2.buffers.depth.getReversed() && true !== t4.reversedDepth && (t4._reversedDepth = true, t4.updateProjectionMatrix()), R3.setValue(yt3, "projectionMatrix", t4.projectionMatrix), R3.setValue(yt3, "viewMatrix", t4.matrixWorldInverse);
            const e5 = R3.map.cameraPosition;
            void 0 !== e5 && e5.setValue(yt3, G.setFromMatrixPosition(t4.matrixWorld)), K.logarithmicDepthBuffer && R3.setValue(yt3, "logDepthBufFC", 2 / (Math.log(t4.far + 1) / Math.LN2)), (n4.isMeshPhongMaterial || n4.isMeshToonMaterial || n4.isMeshLambertMaterial || n4.isMeshBasicMaterial || n4.isMeshStandardMaterial || n4.isShaderMaterial) && R3.setValue(yt3, "isOrthographic", true === t4.isOrthographicCamera), w2 !== t4 && (w2 = t4, T3 = true, A3 = true);
          }
          if (r4.isSkinnedMesh) {
            R3.setOptional(yt3, r4, "bindMatrix"), R3.setOptional(yt3, r4, "bindMatrixInverse");
            const t5 = r4.skeleton;
            t5 && (null === t5.boneTexture && t5.computeBoneTexture(), R3.setValue(yt3, "boneTexture", t5.boneTexture, $));
          }
          r4.isBatchedMesh && (R3.setOptional(yt3, r4, "batchingTexture"), R3.setValue(yt3, "batchingTexture", r4._matricesTexture, $), R3.setOptional(yt3, r4, "batchingIdTexture"), R3.setValue(yt3, "batchingIdTexture", r4._indirectTexture, $), R3.setOptional(yt3, r4, "batchingColorTexture"), null !== r4._colorsTexture && R3.setValue(yt3, "batchingColorTexture", r4._colorsTexture, $));
          const P3 = i4.morphAttributes;
          if ((void 0 !== P3.position || void 0 !== P3.normal || void 0 !== P3.color) && pt3.update(r4, i4, _3), (T3 || v4.receiveShadow !== r4.receiveShadow) && (v4.receiveShadow = r4.receiveShadow, R3.setValue(yt3, "receiveShadow", r4.receiveShadow)), n4.isMeshGouraudMaterial && null !== n4.envMap && (C3.envMap.value = o4, C3.flipEnvMap.value = o4.isCubeTexture && false === o4.isRenderTargetTexture ? -1 : 1), n4.isMeshStandardMaterial && null === n4.envMap && null !== e4.environment && (C3.envMapIntensity.value = e4.environmentIntensity), T3 && (R3.setValue(yt3, "toneMappingExposure", y2.toneMappingExposure), v4.needsLights && (function(t5, e5) {
            t5.ambientLightColor.needsUpdate = e5, t5.lightProbe.needsUpdate = e5, t5.directionalLights.needsUpdate = e5, t5.directionalLightShadows.needsUpdate = e5, t5.pointLights.needsUpdate = e5, t5.pointLightShadows.needsUpdate = e5, t5.spotLights.needsUpdate = e5, t5.spotLightShadows.needsUpdate = e5, t5.rectAreaLights.needsUpdate = e5, t5.hemisphereLights.needsUpdate = e5;
          })(C3, A3), a4 && true === n4.fog && ot3.refreshFogUniforms(C3, a4), ot3.refreshMaterialUniforms(C3, n4, U, I2, g2.state.transmissionRenderTarget[t4.id]), Bo.upload(yt3, Bt3(v4), C3, $)), n4.isShaderMaterial && true === n4.uniformsNeedUpdate && (Bo.upload(yt3, Bt3(v4), C3, $), n4.uniformsNeedUpdate = false), n4.isSpriteMaterial && R3.setValue(yt3, "center", r4.center), R3.setValue(yt3, "modelViewMatrix", r4.modelViewMatrix), R3.setValue(yt3, "normalMatrix", r4.normalMatrix), R3.setValue(yt3, "modelMatrix", r4.matrixWorld), n4.isShaderMaterial || n4.isRawShaderMaterial) {
            const t5 = n4.uniformsGroups;
            for (let e5 = 0, i5 = t5.length; e5 < i5; e5++) {
              const i6 = t5[e5];
              xt3.update(i6, _3), xt3.bind(i6, _3);
            }
          }
          return _3;
        })(t3, e3, i3, n3, r3);
        Z2.setMaterial(n3, s3);
        let l3 = i3.index, c3 = 1;
        if (true === n3.wireframe) {
          if (l3 = nt.getWireframeAttribute(i3), void 0 === l3)
            return;
          c3 = 2;
        }
        const h3 = i3.drawRange, d3 = i3.attributes.position;
        let u3 = h3.start * c3, p3 = (h3.start + h3.count) * c3;
        null !== a3 && (u3 = Math.max(u3, a3.start * c3), p3 = Math.min(p3, (a3.start + a3.count) * c3)), null !== l3 ? (u3 = Math.max(u3, 0), p3 = Math.min(p3, l3.count)) : null != d3 && (u3 = Math.max(u3, 0), p3 = Math.min(p3, d3.count));
        const f4 = p3 - u3;
        if (f4 < 0 || f4 === 1 / 0)
          return;
        vt3.setup(r3, n3, o3, i3, l3);
        let m3, v3 = ft3;
        if (null !== l3 && (m3 = it.get(l3), v3 = mt3, v3.setIndex(m3)), r3.isMesh)
          true === n3.wireframe ? (Z2.setLineWidth(n3.wireframeLinewidth * Y()), v3.setMode(yt3.LINES)) : v3.setMode(yt3.TRIANGLES);
        else if (r3.isLine) {
          let t4 = n3.linewidth;
          void 0 === t4 && (t4 = 1), Z2.setLineWidth(t4 * Y()), v3.setMode(r3.isLineSegments ? yt3.LINES : r3.isLineLoop ? yt3.LINE_LOOP : yt3.LINE_STRIP);
        } else
          r3.isPoints ? v3.setMode(yt3.POINTS) : r3.isSprite && v3.setMode(yt3.TRIANGLES);
        if (r3.isBatchedMesh)
          if (null !== r3._multiDrawInstances)
            bi("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."), v3.renderMultiDrawInstances(r3._multiDrawStarts, r3._multiDrawCounts, r3._multiDrawCount, r3._multiDrawInstances);
          else if (q.get("WEBGL_multi_draw"))
            v3.renderMultiDraw(r3._multiDrawStarts, r3._multiDrawCounts, r3._multiDrawCount);
          else {
            const t4 = r3._multiDrawStarts, e4 = r3._multiDrawCounts, i4 = r3._multiDrawCount, a4 = l3 ? it.get(l3).bytesPerElement : 1, s4 = J.get(n3).currentProgram.getUniforms();
            for (let n4 = 0; n4 < i4; n4++)
              s4.setValue(yt3, "_gl_DrawID", n4), v3.render(t4[n4] / a4, e4[n4]);
          }
        else if (r3.isInstancedMesh)
          v3.renderInstances(u3, f4, r3.count);
        else if (i3.isInstancedBufferGeometry) {
          const t4 = Math.min(i3.instanceCount, void 0 !== i3._maxInstanceCount ? i3._maxInstanceCount : 1 / 0);
          v3.renderInstances(u3, f4, t4);
        } else
          v3.render(u3, f4);
      }, this.compile = function(t3, e3, i3 = null) {
        null === i3 && (i3 = t3), g2 = ct3.get(i3), g2.init(e3), x2.push(g2), i3.traverseVisible(function(t4) {
          t4.isLight && t4.layers.test(e3.layers) && (g2.pushLight(t4), t4.castShadow && g2.pushShadow(t4));
        }), t3 !== i3 && t3.traverseVisible(function(t4) {
          t4.isLight && t4.layers.test(e3.layers) && (g2.pushLight(t4), t4.castShadow && g2.pushShadow(t4));
        }), g2.setupLights();
        const n3 = /* @__PURE__ */ new Set();
        return t3.traverse(function(t4) {
          if (!(t4.isMesh || t4.isPoints || t4.isLine || t4.isSprite))
            return;
          const e4 = t4.material;
          if (e4)
            if (Array.isArray(e4))
              for (let r3 = 0; r3 < e4.length; r3++) {
                const a3 = e4[r3];
                At3(a3, i3, t4), n3.add(a3);
              }
            else
              At3(e4, i3, t4), n3.add(e4);
        }), g2 = x2.pop(), n3;
      }, this.compileAsync = function(t3, e3, i3 = null) {
        const n3 = this.compile(t3, e3, i3);
        return new Promise((e4) => {
          function i4() {
            n3.forEach(function(t4) {
              J.get(t4).currentProgram.isReady() && n3.delete(t4);
            }), 0 !== n3.size ? setTimeout(i4, 10) : e4(t3);
          }
          null !== q.get("KHR_parallel_shader_compile") ? i4() : setTimeout(i4, 10);
        });
      };
      let Rt3 = null;
      function Ct3() {
        Lt3.stop();
      }
      function Pt3() {
        Lt3.start();
      }
      const Lt3 = new Za();
      function It3(t3, e3, i3, n3) {
        if (false === t3.visible)
          return;
        if (t3.layers.test(e3.layers)) {
          if (t3.isGroup)
            i3 = t3.renderOrder;
          else if (t3.isLOD)
            true === t3.autoUpdate && t3.update(e3);
          else if (t3.isLight)
            g2.pushLight(t3), t3.castShadow && g2.pushShadow(t3);
          else if (t3.isSprite) {
            if (!t3.frustumCulled || z2.intersectsSprite(t3)) {
              n3 && W.setFromMatrixPosition(t3.matrixWorld).applyMatrix4(H);
              const e4 = at3.update(t3), r4 = t3.material;
              r4.visible && m2.push(t3, e4, r4, i3, W.z, null);
            }
          } else if ((t3.isMesh || t3.isLine || t3.isPoints) && (!t3.frustumCulled || z2.intersectsObject(t3))) {
            const e4 = at3.update(t3), r4 = t3.material;
            if (n3 && (void 0 !== t3.boundingSphere ? (null === t3.boundingSphere && t3.computeBoundingSphere(), W.copy(t3.boundingSphere.center)) : (null === e4.boundingSphere && e4.computeBoundingSphere(), W.copy(e4.boundingSphere.center)), W.applyMatrix4(t3.matrixWorld).applyMatrix4(H)), Array.isArray(r4)) {
              const n4 = e4.groups;
              for (let a3 = 0, s3 = n4.length; a3 < s3; a3++) {
                const s4 = n4[a3], o3 = r4[s4.materialIndex];
                o3 && o3.visible && m2.push(t3, e4, o3, i3, W.z, s4);
              }
            } else
              r4.visible && m2.push(t3, e4, r4, i3, W.z, null);
          }
        }
        const r3 = t3.children;
        for (let a3 = 0, s3 = r3.length; a3 < s3; a3++)
          It3(r3[a3], e3, i3, n3);
      }
      function Ut3(t3, e3, i3, n3) {
        const r3 = t3.opaque, a3 = t3.transmissive, s3 = t3.transparent;
        g2.setupLightsView(i3), true === k2 && ht3.setGlobalState(y2.clippingPlanes, i3), n3 && Z2.viewport(T2.copy(n3)), r3.length > 0 && Nt3(r3, e3, i3), a3.length > 0 && Nt3(a3, e3, i3), s3.length > 0 && Nt3(s3, e3, i3), Z2.buffers.depth.setTest(true), Z2.buffers.depth.setMask(true), Z2.buffers.color.setMask(true), Z2.setPolygonOffset(false);
      }
      function Dt3(t3, e3, i3, n3) {
        if (null !== (true === i3.isScene ? i3.overrideMaterial : null))
          return;
        void 0 === g2.state.transmissionRenderTarget[n3.id] && (g2.state.transmissionRenderTarget[n3.id] = new zi(1, 1, { generateMipmaps: true, type: q.has("EXT_color_buffer_half_float") || q.has("EXT_color_buffer_float") ? Qt : jt, minFilter: Xt, samples: 4, stencilBuffer: r2, resolveDepthBuffer: false, resolveStencilBuffer: false, colorSpace: Ti.workingColorSpace }));
        const a3 = g2.state.transmissionRenderTarget[n3.id], s3 = n3.viewport || T2;
        a3.setSize(s3.z * y2.transmissionResolutionScale, s3.w * y2.transmissionResolutionScale);
        const o3 = y2.getRenderTarget(), l3 = y2.getActiveCubeFace(), c3 = y2.getActiveMipmapLevel();
        y2.setRenderTarget(a3), y2.getClearColor(C2), P2 = y2.getClearAlpha(), P2 < 1 && y2.setClearColor(16777215, 0.5), y2.clear(), j && ut3.render(i3);
        const h3 = y2.toneMapping;
        y2.toneMapping = 0;
        const d3 = n3.viewport;
        if (void 0 !== n3.viewport && (n3.viewport = void 0), g2.setupLightsView(n3), true === k2 && ht3.setGlobalState(y2.clippingPlanes, n3), Nt3(t3, i3, n3), $.updateMultisampleRenderTarget(a3), $.updateRenderTargetMipmap(a3), false === q.has("WEBGL_multisampled_render_to_texture")) {
          let t4 = false;
          for (let r3 = 0, a4 = e3.length; r3 < a4; r3++) {
            const a5 = e3[r3], s4 = a5.object, o4 = a5.geometry, l4 = a5.material, c4 = a5.group;
            if (2 === l4.side && s4.layers.test(n3.layers)) {
              const e4 = l4.side;
              l4.side = 1, l4.needsUpdate = true, Ot3(s4, i3, n3, o4, l4, c4), l4.side = e4, l4.needsUpdate = true, t4 = true;
            }
          }
          true === t4 && ($.updateMultisampleRenderTarget(a3), $.updateRenderTargetMipmap(a3));
        }
        y2.setRenderTarget(o3, l3, c3), y2.setClearColor(C2, P2), void 0 !== d3 && (n3.viewport = d3), y2.toneMapping = h3;
      }
      function Nt3(t3, e3, i3) {
        const n3 = true === e3.isScene ? e3.overrideMaterial : null;
        for (let r3 = 0, a3 = t3.length; r3 < a3; r3++) {
          const a4 = t3[r3], s3 = a4.object, o3 = a4.geometry, l3 = a4.group;
          let c3 = a4.material;
          true === c3.allowOverride && null !== n3 && (c3 = n3), s3.layers.test(i3.layers) && Ot3(s3, e3, i3, o3, c3, l3);
        }
      }
      function Ot3(t3, e3, i3, n3, r3, a3) {
        t3.onBeforeRender(y2, e3, i3, n3, r3, a3), t3.modelViewMatrix.multiplyMatrices(i3.matrixWorldInverse, t3.matrixWorld), t3.normalMatrix.getNormalMatrix(t3.modelViewMatrix), r3.onBeforeRender(y2, e3, i3, n3, t3, a3), true === r3.transparent && 2 === r3.side && false === r3.forceSinglePass ? (r3.side = 1, r3.needsUpdate = true, y2.renderBufferDirect(i3, e3, n3, r3, t3, a3), r3.side = 0, r3.needsUpdate = true, y2.renderBufferDirect(i3, e3, n3, r3, t3, a3), r3.side = 2) : y2.renderBufferDirect(i3, e3, n3, r3, t3, a3), t3.onAfterRender(y2, e3, i3, n3, r3, a3);
      }
      function Ft3(t3, e3, i3) {
        true !== e3.isScene && (e3 = X);
        const n3 = J.get(t3), r3 = g2.state.lights, a3 = r3.state.version, s3 = st3.getParameters(t3, r3.state, g2.state.shadowsArray, e3, i3), o3 = st3.getProgramCacheKey(s3);
        let l3 = n3.programs;
        n3.environment = t3.isMeshStandardMaterial ? e3.environment : null, n3.fog = e3.fog, n3.envMap = (t3.isMeshStandardMaterial ? et : tt).get(t3.envMap || n3.environment), n3.envMapRotation = null !== n3.environment && null === t3.envMap ? e3.environmentRotation : t3.envMapRotation, void 0 === l3 && (t3.addEventListener("dispose", Tt3), l3 = /* @__PURE__ */ new Map(), n3.programs = l3);
        let c3 = l3.get(o3);
        if (void 0 !== c3) {
          if (n3.currentProgram === c3 && n3.lightsStateVersion === a3)
            return zt3(t3, s3), c3;
        } else
          s3.uniforms = st3.getUniforms(t3), t3.onBeforeCompile(s3, y2), c3 = st3.acquireProgram(s3, o3), l3.set(o3, c3), n3.uniforms = s3.uniforms;
        const h3 = n3.uniforms;
        return (!t3.isShaderMaterial && !t3.isRawShaderMaterial || true === t3.clipping) && (h3.clippingPlanes = ht3.uniform), zt3(t3, s3), n3.needsLights = (function(t4) {
          return t4.isMeshLambertMaterial || t4.isMeshToonMaterial || t4.isMeshPhongMaterial || t4.isMeshStandardMaterial || t4.isShadowMaterial || t4.isShaderMaterial && true === t4.lights;
        })(t3), n3.lightsStateVersion = a3, n3.needsLights && (h3.ambientLightColor.value = r3.state.ambient, h3.lightProbe.value = r3.state.probe, h3.directionalLights.value = r3.state.directional, h3.directionalLightShadows.value = r3.state.directionalShadow, h3.spotLights.value = r3.state.spot, h3.spotLightShadows.value = r3.state.spotShadow, h3.rectAreaLights.value = r3.state.rectArea, h3.ltc_1.value = r3.state.rectAreaLTC1, h3.ltc_2.value = r3.state.rectAreaLTC2, h3.pointLights.value = r3.state.point, h3.pointLightShadows.value = r3.state.pointShadow, h3.hemisphereLights.value = r3.state.hemi, h3.directionalShadowMap.value = r3.state.directionalShadowMap, h3.directionalShadowMatrix.value = r3.state.directionalShadowMatrix, h3.spotShadowMap.value = r3.state.spotShadowMap, h3.spotLightMatrix.value = r3.state.spotLightMatrix, h3.spotLightMap.value = r3.state.spotLightMap, h3.pointShadowMap.value = r3.state.pointShadowMap, h3.pointShadowMatrix.value = r3.state.pointShadowMatrix), n3.currentProgram = c3, n3.uniformsList = null, c3;
      }
      function Bt3(t3) {
        if (null === t3.uniformsList) {
          const e3 = t3.currentProgram.getUniforms();
          t3.uniformsList = Bo.seqWithValue(e3.seq, t3.uniforms);
        }
        return t3.uniformsList;
      }
      function zt3(t3, e3) {
        const i3 = J.get(t3);
        i3.outputColorSpace = e3.outputColorSpace, i3.batching = e3.batching, i3.batchingColor = e3.batchingColor, i3.instancing = e3.instancing, i3.instancingColor = e3.instancingColor, i3.instancingMorph = e3.instancingMorph, i3.skinning = e3.skinning, i3.morphTargets = e3.morphTargets, i3.morphNormals = e3.morphNormals, i3.morphColors = e3.morphColors, i3.morphTargetsCount = e3.morphTargetsCount, i3.numClippingPlanes = e3.numClippingPlanes, i3.numIntersection = e3.numClipIntersection, i3.vertexAlphas = e3.vertexAlphas, i3.vertexTangents = e3.vertexTangents, i3.toneMapping = e3.toneMapping;
      }
      Lt3.setAnimationLoop(function(t3) {
        Rt3 && Rt3(t3);
      }), typeof self < "u" && Lt3.setContext(self), this.setAnimationLoop = function(t3) {
        Rt3 = t3, St3.setAnimationLoop(t3), null === t3 ? Lt3.stop() : Lt3.start();
      }, St3.addEventListener("sessionstart", Ct3), St3.addEventListener("sessionend", Pt3), this.render = function(t3, e3) {
        if (void 0 !== e3 && true !== e3.isCamera)
          return void console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");
        if (true === M2)
          return;
        if (true === t3.matrixWorldAutoUpdate && t3.updateMatrixWorld(), null === e3.parent && true === e3.matrixWorldAutoUpdate && e3.updateMatrixWorld(), true === St3.enabled && true === St3.isPresenting && (true === St3.cameraAutoUpdate && St3.updateCamera(e3), e3 = St3.getCamera()), true === t3.isScene && t3.onBeforeRender(y2, t3, e3, b2), g2 = ct3.get(t3, x2.length), g2.init(e3), x2.push(g2), H.multiplyMatrices(e3.projectionMatrix, e3.matrixWorldInverse), z2.setFromProjectionMatrix(H, ei, e3.reversedDepth), V = this.localClippingEnabled, k2 = ht3.init(this.clippingPlanes, V), m2 = lt3.get(t3, v2.length), m2.init(), v2.push(m2), true === St3.enabled && true === St3.isPresenting) {
          const t4 = y2.xr.getDepthSensingMesh();
          null !== t4 && It3(t4, e3, -1 / 0, y2.sortObjects);
        }
        It3(t3, e3, 0, y2.sortObjects), m2.finish(), true === y2.sortObjects && m2.sort(D, N), j = false === St3.enabled || false === St3.isPresenting || false === St3.hasDepthSensing(), j && ut3.addToRenderList(m2, t3), this.info.render.frame++, true === k2 && ht3.beginShadows(), dt3.render(g2.state.shadowsArray, t3, e3), true === k2 && ht3.endShadows(), true === this.info.autoReset && this.info.reset();
        const i3 = m2.opaque, n3 = m2.transmissive;
        if (g2.setupLights(), e3.isArrayCamera) {
          const r3 = e3.cameras;
          if (n3.length > 0)
            for (let e4 = 0, a3 = r3.length; e4 < a3; e4++)
              Dt3(i3, n3, t3, r3[e4]);
          j && ut3.render(t3);
          for (let e4 = 0, i4 = r3.length; e4 < i4; e4++) {
            const i5 = r3[e4];
            Ut3(m2, t3, i5, i5.viewport);
          }
        } else
          n3.length > 0 && Dt3(i3, n3, t3, e3), j && ut3.render(t3), Ut3(m2, t3, e3);
        null !== b2 && 0 === S2 && ($.updateMultisampleRenderTarget(b2), $.updateRenderTargetMipmap(b2)), true === t3.isScene && t3.onAfterRender(y2, t3, e3), vt3.resetDefaultState(), E2 = -1, w2 = null, x2.pop(), x2.length > 0 ? (g2 = x2[x2.length - 1], true === k2 && ht3.setGlobalState(y2.clippingPlanes, g2.state.camera)) : g2 = null, v2.pop(), m2 = v2.length > 0 ? v2[v2.length - 1] : null;
      }, this.getActiveCubeFace = function() {
        return _2;
      }, this.getActiveMipmapLevel = function() {
        return S2;
      }, this.getRenderTarget = function() {
        return b2;
      }, this.setRenderTargetTextures = function(t3, e3, i3) {
        const n3 = J.get(t3);
        n3.__autoAllocateDepthBuffer = false === t3.resolveDepthBuffer, false === n3.__autoAllocateDepthBuffer && (n3.__useRenderToTexture = false), J.get(t3.texture).__webglTexture = e3, J.get(t3.depthTexture).__webglTexture = n3.__autoAllocateDepthBuffer ? void 0 : i3, n3.__hasExternalTextures = true;
      }, this.setRenderTargetFramebuffer = function(t3, e3) {
        const i3 = J.get(t3);
        i3.__webglFramebuffer = e3, i3.__useDefaultFramebuffer = void 0 === e3;
      };
      const kt2 = yt3.createFramebuffer();
      this.setRenderTarget = function(t3, e3 = 0, i3 = 0) {
        b2 = t3, _2 = e3, S2 = i3;
        let n3 = true, r3 = null, a3 = false, s3 = false;
        if (t3) {
          const o3 = J.get(t3);
          if (void 0 !== o3.__useDefaultFramebuffer)
            Z2.bindFramebuffer(yt3.FRAMEBUFFER, null), n3 = false;
          else if (void 0 === o3.__webglFramebuffer)
            $.setupRenderTarget(t3);
          else if (o3.__hasExternalTextures)
            $.rebindTextures(t3, J.get(t3.texture).__webglTexture, J.get(t3.depthTexture).__webglTexture);
          else if (t3.depthBuffer) {
            const e4 = t3.depthTexture;
            if (o3.__boundDepthTexture !== e4) {
              if (null !== e4 && J.has(e4) && (t3.width !== e4.image.width || t3.height !== e4.image.height))
                throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");
              $.setupDepthRenderbuffer(t3);
            }
          }
          const l3 = t3.texture;
          (l3.isData3DTexture || l3.isDataArrayTexture || l3.isCompressedArrayTexture) && (s3 = true);
          const c3 = J.get(t3).__webglFramebuffer;
          t3.isWebGLCubeRenderTarget ? (r3 = Array.isArray(c3[e3]) ? c3[e3][i3] : c3[e3], a3 = true) : r3 = t3.samples > 0 && false === $.useMultisampledRTT(t3) ? J.get(t3).__webglMultisampledFramebuffer : Array.isArray(c3) ? c3[i3] : c3, T2.copy(t3.viewport), A2.copy(t3.scissor), R2 = t3.scissorTest;
        } else
          T2.copy(O2).multiplyScalar(U).floor(), A2.copy(F).multiplyScalar(U).floor(), R2 = B;
        if (0 !== i3 && (r3 = kt2), Z2.bindFramebuffer(yt3.FRAMEBUFFER, r3) && n3 && Z2.drawBuffers(t3, r3), Z2.viewport(T2), Z2.scissor(A2), Z2.setScissorTest(R2), a3) {
          const n4 = J.get(t3.texture);
          yt3.framebufferTexture2D(yt3.FRAMEBUFFER, yt3.COLOR_ATTACHMENT0, yt3.TEXTURE_CUBE_MAP_POSITIVE_X + e3, n4.__webglTexture, i3);
        } else if (s3) {
          const n4 = e3;
          for (let e4 = 0; e4 < t3.textures.length; e4++) {
            const r4 = J.get(t3.textures[e4]);
            yt3.framebufferTextureLayer(yt3.FRAMEBUFFER, yt3.COLOR_ATTACHMENT0 + e4, r4.__webglTexture, i3, n4);
          }
        } else if (null !== t3 && 0 !== i3) {
          const e4 = J.get(t3.texture);
          yt3.framebufferTexture2D(yt3.FRAMEBUFFER, yt3.COLOR_ATTACHMENT0, yt3.TEXTURE_2D, e4.__webglTexture, i3);
        }
        E2 = -1;
      }, this.readRenderTargetPixels = function(t3, e3, i3, n3, r3, a3, s3, o3 = 0) {
        if (!t3 || !t3.isWebGLRenderTarget)
          return void console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");
        let l3 = J.get(t3).__webglFramebuffer;
        if (t3.isWebGLCubeRenderTarget && void 0 !== s3 && (l3 = l3[s3]), l3) {
          Z2.bindFramebuffer(yt3.FRAMEBUFFER, l3);
          try {
            const s4 = t3.textures[o3], l4 = s4.format, c3 = s4.type;
            if (!K.textureFormatReadable(l4))
              return void console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");
            if (!K.textureTypeReadable(c3))
              return void console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");
            e3 >= 0 && e3 <= t3.width - n3 && i3 >= 0 && i3 <= t3.height - r3 && (t3.textures.length > 1 && yt3.readBuffer(yt3.COLOR_ATTACHMENT0 + o3), yt3.readPixels(e3, i3, n3, r3, gt3.convert(l4), gt3.convert(c3), a3));
          } finally {
            const t4 = null !== b2 ? J.get(b2).__webglFramebuffer : null;
            Z2.bindFramebuffer(yt3.FRAMEBUFFER, t4);
          }
        }
      }, this.readRenderTargetPixelsAsync = async function(t3, e3, i3, n3, r3, a3, s3, o3 = 0) {
        if (!t3 || !t3.isWebGLRenderTarget)
          throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");
        let l3 = J.get(t3).__webglFramebuffer;
        if (t3.isWebGLCubeRenderTarget && void 0 !== s3 && (l3 = l3[s3]), l3) {
          if (e3 >= 0 && e3 <= t3.width - n3 && i3 >= 0 && i3 <= t3.height - r3) {
            Z2.bindFramebuffer(yt3.FRAMEBUFFER, l3);
            const s4 = t3.textures[o3], c3 = s4.format, h3 = s4.type;
            if (!K.textureFormatReadable(c3))
              throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");
            if (!K.textureTypeReadable(h3))
              throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");
            const d3 = yt3.createBuffer();
            yt3.bindBuffer(yt3.PIXEL_PACK_BUFFER, d3), yt3.bufferData(yt3.PIXEL_PACK_BUFFER, a3.byteLength, yt3.STREAM_READ), t3.textures.length > 1 && yt3.readBuffer(yt3.COLOR_ATTACHMENT0 + o3), yt3.readPixels(e3, i3, n3, r3, gt3.convert(c3), gt3.convert(h3), 0);
            const u3 = null !== b2 ? J.get(b2).__webglFramebuffer : null;
            Z2.bindFramebuffer(yt3.FRAMEBUFFER, u3);
            const p3 = yt3.fenceSync(yt3.SYNC_GPU_COMMANDS_COMPLETE, 0);
            return yt3.flush(), await (function(t4, e4) {
              return new Promise(function(i4, n4) {
                setTimeout(function r4() {
                  switch (t4.clientWaitSync(e4, t4.SYNC_FLUSH_COMMANDS_BIT, 0)) {
                    case t4.WAIT_FAILED:
                      n4();
                      break;
                    case t4.TIMEOUT_EXPIRED:
                      setTimeout(r4, 4);
                      break;
                    default:
                      i4();
                  }
                }, 4);
              });
            })(yt3, p3), yt3.bindBuffer(yt3.PIXEL_PACK_BUFFER, d3), yt3.getBufferSubData(yt3.PIXEL_PACK_BUFFER, 0, a3), yt3.deleteBuffer(d3), yt3.deleteSync(p3), a3;
          }
          throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.");
        }
      }, this.copyFramebufferToTexture = function(t3, e3 = null, i3 = 0) {
        const n3 = Math.pow(2, -i3), r3 = Math.floor(t3.image.width * n3), a3 = Math.floor(t3.image.height * n3), s3 = null !== e3 ? e3.x : 0, o3 = null !== e3 ? e3.y : 0;
        $.setTexture2D(t3, 0), yt3.copyTexSubImage2D(yt3.TEXTURE_2D, i3, 0, 0, s3, o3, r3, a3), Z2.unbindTexture();
      };
      const Vt3 = yt3.createFramebuffer(), Ht3 = yt3.createFramebuffer();
      this.copyTextureToTexture = function(t3, e3, i3 = null, n3 = null, r3 = 0, a3 = null) {
        let s3, o3, l3, c3, h3, d3, u3, p3, f4;
        null === a3 && (0 !== r3 ? (bi("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."), a3 = r3, r3 = 0) : a3 = 0);
        const m3 = t3.isCompressedTexture ? t3.mipmaps[a3] : t3.image;
        if (null !== i3)
          s3 = i3.max.x - i3.min.x, o3 = i3.max.y - i3.min.y, l3 = i3.isBox3 ? i3.max.z - i3.min.z : 1, c3 = i3.min.x, h3 = i3.min.y, d3 = i3.isBox3 ? i3.min.z : 0;
        else {
          const e4 = Math.pow(2, -r3);
          s3 = Math.floor(m3.width * e4), o3 = Math.floor(m3.height * e4), l3 = t3.isDataArrayTexture ? m3.depth : t3.isData3DTexture ? Math.floor(m3.depth * e4) : 1, c3 = 0, h3 = 0, d3 = 0;
        }
        null !== n3 ? (u3 = n3.x, p3 = n3.y, f4 = n3.z) : (u3 = 0, p3 = 0, f4 = 0);
        const g3 = gt3.convert(e3.format), v3 = gt3.convert(e3.type);
        let x3;
        e3.isData3DTexture ? ($.setTexture3D(e3, 0), x3 = yt3.TEXTURE_3D) : e3.isDataArrayTexture || e3.isCompressedArrayTexture ? ($.setTexture2DArray(e3, 0), x3 = yt3.TEXTURE_2D_ARRAY) : ($.setTexture2D(e3, 0), x3 = yt3.TEXTURE_2D), yt3.pixelStorei(yt3.UNPACK_FLIP_Y_WEBGL, e3.flipY), yt3.pixelStorei(yt3.UNPACK_PREMULTIPLY_ALPHA_WEBGL, e3.premultiplyAlpha), yt3.pixelStorei(yt3.UNPACK_ALIGNMENT, e3.unpackAlignment);
        const y3 = yt3.getParameter(yt3.UNPACK_ROW_LENGTH), M3 = yt3.getParameter(yt3.UNPACK_IMAGE_HEIGHT), _3 = yt3.getParameter(yt3.UNPACK_SKIP_PIXELS), S3 = yt3.getParameter(yt3.UNPACK_SKIP_ROWS), b3 = yt3.getParameter(yt3.UNPACK_SKIP_IMAGES);
        yt3.pixelStorei(yt3.UNPACK_ROW_LENGTH, m3.width), yt3.pixelStorei(yt3.UNPACK_IMAGE_HEIGHT, m3.height), yt3.pixelStorei(yt3.UNPACK_SKIP_PIXELS, c3), yt3.pixelStorei(yt3.UNPACK_SKIP_ROWS, h3), yt3.pixelStorei(yt3.UNPACK_SKIP_IMAGES, d3);
        const E3 = t3.isDataArrayTexture || t3.isData3DTexture, w3 = e3.isDataArrayTexture || e3.isData3DTexture;
        if (t3.isDepthTexture) {
          const i4 = J.get(t3), n4 = J.get(e3), m4 = J.get(i4.__renderTarget), g4 = J.get(n4.__renderTarget);
          Z2.bindFramebuffer(yt3.READ_FRAMEBUFFER, m4.__webglFramebuffer), Z2.bindFramebuffer(yt3.DRAW_FRAMEBUFFER, g4.__webglFramebuffer);
          for (let v4 = 0; v4 < l3; v4++)
            E3 && (yt3.framebufferTextureLayer(yt3.READ_FRAMEBUFFER, yt3.COLOR_ATTACHMENT0, J.get(t3).__webglTexture, r3, d3 + v4), yt3.framebufferTextureLayer(yt3.DRAW_FRAMEBUFFER, yt3.COLOR_ATTACHMENT0, J.get(e3).__webglTexture, a3, f4 + v4)), yt3.blitFramebuffer(c3, h3, s3, o3, u3, p3, s3, o3, yt3.DEPTH_BUFFER_BIT, yt3.NEAREST);
          Z2.bindFramebuffer(yt3.READ_FRAMEBUFFER, null), Z2.bindFramebuffer(yt3.DRAW_FRAMEBUFFER, null);
        } else if (0 !== r3 || t3.isRenderTargetTexture || J.has(t3)) {
          const i4 = J.get(t3), n4 = J.get(e3);
          Z2.bindFramebuffer(yt3.READ_FRAMEBUFFER, Vt3), Z2.bindFramebuffer(yt3.DRAW_FRAMEBUFFER, Ht3);
          for (let t4 = 0; t4 < l3; t4++)
            E3 ? yt3.framebufferTextureLayer(yt3.READ_FRAMEBUFFER, yt3.COLOR_ATTACHMENT0, i4.__webglTexture, r3, d3 + t4) : yt3.framebufferTexture2D(yt3.READ_FRAMEBUFFER, yt3.COLOR_ATTACHMENT0, yt3.TEXTURE_2D, i4.__webglTexture, r3), w3 ? yt3.framebufferTextureLayer(yt3.DRAW_FRAMEBUFFER, yt3.COLOR_ATTACHMENT0, n4.__webglTexture, a3, f4 + t4) : yt3.framebufferTexture2D(yt3.DRAW_FRAMEBUFFER, yt3.COLOR_ATTACHMENT0, yt3.TEXTURE_2D, n4.__webglTexture, a3), 0 !== r3 ? yt3.blitFramebuffer(c3, h3, s3, o3, u3, p3, s3, o3, yt3.COLOR_BUFFER_BIT, yt3.NEAREST) : w3 ? yt3.copyTexSubImage3D(x3, a3, u3, p3, f4 + t4, c3, h3, s3, o3) : yt3.copyTexSubImage2D(x3, a3, u3, p3, c3, h3, s3, o3);
          Z2.bindFramebuffer(yt3.READ_FRAMEBUFFER, null), Z2.bindFramebuffer(yt3.DRAW_FRAMEBUFFER, null);
        } else
          w3 ? t3.isDataTexture || t3.isData3DTexture ? yt3.texSubImage3D(x3, a3, u3, p3, f4, s3, o3, l3, g3, v3, m3.data) : e3.isCompressedArrayTexture ? yt3.compressedTexSubImage3D(x3, a3, u3, p3, f4, s3, o3, l3, g3, m3.data) : yt3.texSubImage3D(x3, a3, u3, p3, f4, s3, o3, l3, g3, v3, m3) : t3.isDataTexture ? yt3.texSubImage2D(yt3.TEXTURE_2D, a3, u3, p3, s3, o3, g3, v3, m3.data) : t3.isCompressedTexture ? yt3.compressedTexSubImage2D(yt3.TEXTURE_2D, a3, u3, p3, m3.width, m3.height, g3, m3.data) : yt3.texSubImage2D(yt3.TEXTURE_2D, a3, u3, p3, s3, o3, g3, v3, m3);
        yt3.pixelStorei(yt3.UNPACK_ROW_LENGTH, y3), yt3.pixelStorei(yt3.UNPACK_IMAGE_HEIGHT, M3), yt3.pixelStorei(yt3.UNPACK_SKIP_PIXELS, _3), yt3.pixelStorei(yt3.UNPACK_SKIP_ROWS, S3), yt3.pixelStorei(yt3.UNPACK_SKIP_IMAGES, b3), 0 === a3 && e3.generateMipmaps && yt3.generateMipmap(x3), Z2.unbindTexture();
      }, this.copyTextureToTexture3D = function(t3, e3, i3 = null, n3 = null, r3 = 0) {
        return bi('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'), this.copyTextureToTexture(t3, e3, i3, n3, r3);
      }, this.initRenderTarget = function(t3) {
        void 0 === J.get(t3).__webglFramebuffer && $.setupRenderTarget(t3);
      }, this.initTexture = function(t3) {
        t3.isCubeTexture ? $.setTextureCube(t3, 0) : t3.isData3DTexture ? $.setTexture3D(t3, 0) : t3.isDataArrayTexture || t3.isCompressedArrayTexture ? $.setTexture2DArray(t3, 0) : $.setTexture2D(t3, 0), Z2.unbindTexture();
      }, this.resetState = function() {
        _2 = 0, S2 = 0, b2 = null, Z2.reset(), vt3.reset();
      }, typeof __THREE_DEVTOOLS__ < "u" && __THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe", { detail: this }));
    }
    get coordinateSystem() {
      return ei;
    }
    get outputColorSpace() {
      return this._outputColorSpace;
    }
    set outputColorSpace(t2) {
      this._outputColorSpace = t2;
      const e2 = this.getContext();
      e2.drawingBufferColorSpace = Ti._getDrawingBufferColorSpace(t2), e2.unpackColorSpace = Ti._getUnpackColorSpace();
    }
  };

  // projects/sandy-bus/src/gameplay.ts
  !(function() {
    const t2 = document.createElement("link").relList;
    if (!(t2 && t2.supports && t2.supports("modulepreload"))) {
      for (const t3 of document.querySelectorAll('link[rel="modulepreload"]'))
        e2(t3);
      new MutationObserver((t3) => {
        for (const i2 of t3)
          if ("childList" === i2.type)
            for (const t4 of i2.addedNodes)
              "LINK" === t4.tagName && "modulepreload" === t4.rel && e2(t4);
      }).observe(document, { childList: true, subtree: true });
    }
    function e2(t3) {
      if (t3.ep)
        return;
      t3.ep = true;
      const e3 = (function(t4) {
        const e4 = {};
        return t4.integrity && (e4.integrity = t4.integrity), t4.referrerPolicy && (e4.referrerPolicy = t4.referrerPolicy), e4.credentials = "use-credentials" === t4.crossOrigin ? "include" : "anonymous" === t4.crossOrigin ? "omit" : "same-origin", e4;
      })(t3);
      fetch(t3.href, e3);
    }
  })();
  var t = Uint8Array;
  var e = Uint16Array;
  var i = Int32Array;
  var n = new t([0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0, 0, 0, 0]);
  var r = new t([0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13, 0, 0]);
  var a = new t([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]);
  var s = function(t2, n2) {
    for (var r2 = new e(31), a2 = 0; a2 < 31; ++a2)
      r2[a2] = n2 += 1 << t2[a2 - 1];
    var s2 = new i(r2[30]);
    for (a2 = 1; a2 < 30; ++a2)
      for (var o2 = r2[a2]; o2 < r2[a2 + 1]; ++o2)
        s2[o2] = o2 - r2[a2] << 5 | a2;
    return { b: r2, r: s2 };
  };
  var o = s(n, 2);
  var l = o.b;
  var c = o.r;
  l[28] = 258, c[258] = 28;
  for (h = s(r, 0).b, d = new e(32768), u = 0; u < 32768; ++u) {
    p = (43690 & u) >> 1 | (21845 & u) << 1;
    d[u] = ((65280 & (p = (61680 & (p = (52428 & p) >> 2 | (13107 & p) << 2)) >> 4 | (3855 & p) << 4)) >> 8 | (255 & p) << 8) >> 1;
  }
  var p;
  var h;
  var d;
  var u;
  var f2 = function(t2, i2, n2) {
    for (var r2 = t2.length, a2 = 0, s2 = new e(i2); a2 < r2; ++a2)
      t2[a2] && ++s2[t2[a2] - 1];
    var o2, l2 = new e(i2);
    for (a2 = 1; a2 < i2; ++a2)
      l2[a2] = l2[a2 - 1] + s2[a2 - 1] << 1;
    if (n2) {
      o2 = new e(1 << i2);
      var c2 = 15 - i2;
      for (a2 = 0; a2 < r2; ++a2)
        if (t2[a2])
          for (var h2 = a2 << 4 | t2[a2], u2 = i2 - t2[a2], p2 = l2[t2[a2] - 1]++ << u2, f3 = p2 | (1 << u2) - 1; p2 <= f3; ++p2)
            o2[d[p2] >> c2] = h2;
    } else
      for (o2 = new e(r2), a2 = 0; a2 < r2; ++a2)
        t2[a2] && (o2[a2] = d[l2[t2[a2] - 1]++] >> 15 - t2[a2]);
    return o2;
  };
  var m = new t(288);
  for (u = 0; u < 144; ++u)
    m[u] = 8;
  for (u = 144; u < 256; ++u)
    m[u] = 9;
  for (u = 256; u < 280; ++u)
    m[u] = 7;
  for (u = 280; u < 288; ++u)
    m[u] = 8;
  var g = new t(32);
  for (u = 0; u < 32; ++u)
    g[u] = 5;
  var v = f2(m, 9, 1);
  var x = f2(g, 5, 1);
  var y = function(t2) {
    for (var e2 = t2[0], i2 = 1; i2 < t2.length; ++i2)
      t2[i2] > e2 && (e2 = t2[i2]);
    return e2;
  };
  var M = function(t2, e2, i2) {
    var n2 = e2 / 8 | 0;
    return (t2[n2] | t2[n2 + 1] << 8) >> (7 & e2) & i2;
  };
  var _ = function(t2, e2) {
    var i2 = e2 / 8 | 0;
    return (t2[i2] | t2[i2 + 1] << 8 | t2[i2 + 2] << 16) >> (7 & e2);
  };
  var S = function(t2) {
    return (t2 + 7) / 8 | 0;
  };
  var b = function(e2, i2, n2) {
    return (null == i2 || i2 < 0) && (i2 = 0), (null == n2 || n2 > e2.length) && (n2 = e2.length), new t(e2.subarray(i2, n2));
  };
  var E = ["unexpected EOF", "invalid block type", "invalid length/literal", "invalid distance", "stream finished", "no stream handler", , "no callback", "invalid UTF-8 data", "extra field too long", "date not in range 1980-2099", "filename too long", "stream finishing", "invalid zip data"];
  var w = function(t2, e2, i2) {
    var n2 = new Error(e2 || E[t2]);
    if (n2.code = t2, Error.captureStackTrace && Error.captureStackTrace(n2, w), !i2)
      throw n2;
    return n2;
  };
  var T = new t(0);
  function A(e2, i2) {
    var s2 = (function(t2) {
      (31 != t2[0] || 139 != t2[1] || 8 != t2[2]) && w(6, "invalid gzip data");
      var e3 = t2[3], i3 = 10;
      4 & e3 && (i3 += 2 + (t2[10] | t2[11] << 8));
      for (var n2 = (e3 >> 3 & 1) + (e3 >> 4 & 1); n2 > 0; n2 -= !t2[i3++])
        ;
      return i3 + (2 & e3);
    })(e2);
    return s2 + 8 > e2.length && w(6, "invalid gzip data"), (function(e3, i3, s3, o2) {
      var c2 = e3.length;
      if (!c2 || i3.f && !i3.l)
        return s3 || new t(0);
      var d2 = !s3, u2 = d2 || 2 != i3.i, p2 = i3.i;
      d2 && (s3 = new t(3 * c2));
      var m2 = function(e4) {
        var i4 = s3.length;
        if (e4 > i4) {
          var n2 = new t(Math.max(2 * i4, e4));
          n2.set(s3);
          s3 = n2;
        }
      }, g2 = i3.f || 0, E2 = i3.p || 0, T2 = i3.b || 0, A2 = i3.l, R2 = i3.d, C2 = i3.m, P2 = i3.n, L2 = 8 * c2;
      do {
        if (!A2) {
          g2 = M(e3, E2, 1);
          var I2 = M(e3, E2 + 1, 3);
          if (E2 += 3, !I2) {
            var U = e3[(W = S(E2) + 4) - 4] | e3[W - 3] << 8, D = W + U;
            if (D > c2) {
              p2 && w(0);
              break;
            }
            u2 && m2(T2 + U);
            s3.set(e3.subarray(W, D), T2);
            i3.b = T2 += U;
            i3.p = E2 = 8 * D;
            i3.f = g2;
            continue;
          }
          if (1 == I2)
            A2 = v, R2 = x, C2 = 9, P2 = 5;
          else if (2 == I2) {
            var N = M(e3, E2, 31) + 257, O2 = M(e3, E2 + 10, 15) + 4, F = N + M(e3, E2 + 5, 31) + 1;
            E2 += 14;
            for (var B = new t(F), z2 = new t(19), k2 = 0; k2 < O2; ++k2)
              z2[a[k2]] = M(e3, E2 + 3 * k2, 7);
            E2 += 3 * O2;
            var V = y(z2), H = (1 << V) - 1, G = f2(z2, V, 1);
            for (k2 = 0; k2 < F; ) {
              var W, X = G[M(e3, E2, H)];
              if (E2 += 15 & X, (W = X >> 4) < 16)
                B[k2++] = W;
              else {
                var j = 0, Y = 0;
                for (16 == W ? (Y = 3 + M(e3, E2, 3), E2 += 2, j = B[k2 - 1]) : 17 == W ? (Y = 3 + M(e3, E2, 7), E2 += 3) : 18 == W && (Y = 11 + M(e3, E2, 127), E2 += 7); Y--; )
                  B[k2++] = j;
              }
            }
            var q = B.subarray(0, N), K = B.subarray(N);
            C2 = y(q);
            P2 = y(K);
            A2 = f2(q, C2, 1);
            R2 = f2(K, P2, 1);
          } else
            w(1);
          if (E2 > L2) {
            p2 && w(0);
            break;
          }
        }
        u2 && m2(T2 + 131072);
        for (var Z2 = (1 << C2) - 1, Q = (1 << P2) - 1, J = E2; ; J = E2) {
          var $ = (j = A2[_(e3, E2) & Z2]) >> 4;
          if ((E2 += 15 & j) > L2) {
            p2 && w(0);
            break;
          }
          if (j || w(2), $ < 256)
            s3[T2++] = $;
          else {
            if (256 == $) {
              J = E2;
              A2 = null;
              break;
            }
            var tt = $ - 254;
            $ > 264 && (tt = M(e3, E2, (1 << (nt = n[k2 = $ - 257])) - 1) + l[k2], E2 += nt);
            var et = R2[_(e3, E2) & Q], it = et >> 4;
            if (et || w(3), E2 += 15 & et, K = h[it], it > 3) {
              var nt = r[it];
              K += _(e3, E2) & (1 << nt) - 1;
              E2 += nt;
            }
            if (E2 > L2) {
              p2 && w(0);
              break;
            }
            u2 && m2(T2 + 131072);
            var rt3 = T2 + tt;
            if (T2 < K) {
              var at3 = 0 - K, st3 = Math.min(K, rt3);
              for (at3 + T2 < 0 && w(3); T2 < st3; ++T2)
                s3[T2] = o2[at3 + T2];
            }
            for (; T2 < rt3; ++T2)
              s3[T2] = s3[T2 - K];
          }
        }
        i3.l = A2;
        i3.p = J;
        i3.b = T2;
        i3.f = g2;
        A2 && (g2 = 1, i3.m = C2, i3.d = R2, i3.n = P2);
      } while (!g2);
      return T2 != s3.length && d2 ? b(s3, 0, T2) : s3.subarray(0, T2);
    })(e2.subarray(s2, -8), { i: 2 }, new t((function(t2) {
      var e3 = t2.length;
      return (t2[e3 - 4] | t2[e3 - 3] << 8 | t2[e3 - 2] << 16 | t2[e3 - 1] << 24) >>> 0;
    })(e2)), i2);
  }
  var R = typeof TextDecoder < "u" && new TextDecoder();
  try {
    R.decode(T, { stream: true });
  } catch {
  }
  function C(t2, e2) {
    if (R)
      return R.decode(t2);
    var i2 = (function(t3) {
      for (var e3 = "", i3 = 0; ; ) {
        var n3 = t3[i3++], r2 = (n3 > 127) + (n3 > 223) + (n3 > 239);
        if (i3 + r2 > t3.length)
          return { s: e3, r: b(t3, i3 - 1) };
        r2 ? 3 == r2 ? (n3 = ((15 & n3) << 18 | (63 & t3[i3++]) << 12 | (63 & t3[i3++]) << 6 | 63 & t3[i3++]) - 65536, e3 += String.fromCharCode(55296 | n3 >> 10, 56320 | 1023 & n3)) : e3 += String.fromCharCode(1 & r2 ? (31 & n3) << 6 | 63 & t3[i3++] : (15 & n3) << 12 | (63 & t3[i3++]) << 6 | 63 & t3[i3++]) : e3 += String.fromCharCode(n3);
      }
    })(t2), n2 = i2.s;
    return i2.r.length && w(8), n2;
  }
  var P = Object.freeze({ trackSpeedMultiplier: 1, collectDepthRows: 10, maxCollectPerTick: 100 });
  var L = clayBackground;
  function I(t2) {
    if (void 0 !== t2.is3D && "boolean" != typeof t2.is3D)
      throw Error("\u6C99\u753B is3D \u6807\u5FD7\u5FC5\u987B\u4E3A\u5E03\u5C14\u503C\u3002");
    if (true !== t2.is3D) {
      if (void 0 !== t2.displayPalette || void 0 !== t2.displayIndices)
        throw Error("\u663E\u793A\u8272\u6570\u636E\u5FC5\u987B\u5E26 3D \u6C99\u753B\u6807\u5FD7\u3002");
      return;
    }
    if ("buspixel-sand-painting-3d" !== t2.schema || 1 !== t2.schemaVersion)
      throw Error("3D \u6C99\u753B\u914D\u7F6E\u7248\u672C\u4E0D\u517C\u5BB9\u3002");
    const e2 = t2.width * t2.height, i2 = t2.displayPalette, n2 = t2.displayIndices;
    if (!Number.isInteger(t2.width) || !Number.isInteger(t2.height) || t2.width <= 0 || t2.height <= 0 || t2.data?.length !== e2)
      throw Error("3D \u6C99\u753B\u50CF\u7D20\u6570\u636E\u4E0D\u5B8C\u6574\u3002");
    if (!Array.isArray(i2) || !i2.length || i2.some((t3) => "string" != typeof t3 || !/^#[0-9a-f]{6}$/i.test(t3)))
      throw Error("3D \u6C99\u753B\u663E\u793A\u8272\u677F\u5FC5\u987B\u4E3A RGB24 \u8272\u503C\u3002");
    if (!n2 || n2.length !== e2)
      throw Error("3D \u6C99\u753B\u663E\u793A\u8272\u7D22\u5F15\u5FC5\u987B\u4E0E\u73A9\u6CD5\u6C99\u7C92\u9010\u7C92\u5BF9\u5E94\u3002");
    for (let r2 = 0; r2 < e2; r2++)
      if (!Number.isInteger(n2[r2]) || n2[r2] < 0 || n2[r2] >= i2.length)
        throw Error("3D \u6C99\u753B\u663E\u793A\u8272\u7D22\u5F15\u8D8A\u754C\u3002");
  }
  var O = Math.fround;
  var z = 1 / 60;
  var k = Object.freeze({ MinX: -135, MaxX: 1215, MatchMinX: 0, MatchMaxX: 1080, TrackY: 1184, Speed: 200, SandLeft: 28, SandBottom: 1292, CellSize: 4, InitialCapacity: 6, CollectionInterval: O(0.02), CollectionLimit: 40, CollectionDepth: 6, CollectionParts: 48, FailDelay: O(0.5) });
  var Z = [[3.353581, 10.552476, 0.059079543, 0], [9.49, 10.552476, 0, 744.73535], [9.5, 18, 744.73535, 0], [21.996567, 18, 0, 699.984], [22.006567, 25, 699.984, 0], [32.118782, 25, 0, 0]].map(([t2, e2, i2, n2]) => ({ time: t2, value: e2, inSlope: i2, outSlope: n2 }));
  var Vl = Math.fround;
  var Hl = [[0, 0], [20.21978, 0.124953687], [30.32967, 0.190742314], [37.28938, 0.265569091], [42.9304, 0.349811852], [52.08791, 0.492279768], [100, 0.991341986]].map((t2) => t2.map(Vl));
  var Gl = [[0, 0], [29.45055, 30], [63.07692, 37], [100, 41]].map((t2) => t2.map(Vl));
  var Wl = [[0, 64], [30.1381, 32], [37.0696, 24], [50.99263, 18], [100, 8]].map((t2) => t2.map(Vl));
  function Xl(t2, e2) {
    e2 = Vl(e2);
    for (let i2 = 1; i2 < t2.length; i2++)
      if (e2 <= t2[i2][0]) {
        const [n2, r2] = t2[i2 - 1], [a2, s2] = t2[i2], o2 = Math.max(0, Math.min(1, Vl(Vl(e2 - n2) / Vl(a2 - n2))));
        return Vl(r2 + Vl(Vl(s2 - r2) * o2));
      }
    return t2[t2.length - 1][1];
  }
  function jl(t2) {
    const e2 = Math.min(100, 1 + Math.floor(t2 / 4));
    return { flow: e2, volume: Xl(Hl, e2), pitch: Vl(Math.pow(2, Vl(Vl(e2 * Vl(0.72)) / 1200))), low: Xl(Gl, e2), high: Xl(Wl, e2) };
  }
  function Yl(t2, e2) {
    return t2 = Vl(t2), Vl(Math.min(t2 < 30 ? 7e3 + 13e3 / 30 * (30 - t2) : 16.797443 * Math.pow(1.09, 100 - t2), 0.45 * e2));
  }
  function ql(t2, e2, i2) {
    const n2 = Math.tan(Math.PI * t2 / e2), r2 = n2 * n2, a2 = 1 / (1 + Math.SQRT2 * n2 + r2), s2 = (i2 ? 1 : r2) * a2;
    return [s2, (i2 ? -2 : 2) * s2, s2, 2 * (r2 - 1) * a2, (1 - Math.SQRT2 * n2 + r2) * a2];
  }
  function Kl(t2, e2, i2) {
    const n2 = e2[0] * t2 + e2[1] * i2[0] + e2[2] * i2[1] - e2[3] * i2[2] - e2[4] * i2[3];
    return i2[1] = i2[0], i2[0] = t2, i2[3] = i2[2], i2[2] = n2, n2;
  }
  function Zl(t2, e2, i2) {
    t2.volume = Vl(e2.volume * i2);
    (t2.low !== e2.low || t2.high !== e2.high || t2.pitch !== e2.pitch) && (t2.startLow = t2.currentLow, t2.startHigh = t2.currentHigh, t2.low = e2.low, t2.high = e2.high, t2.pitch = e2.pitch, t2.segment = 0, t2.remaining = 0);
  }
  function Ql(t2, e2, i2) {
    if (!(t2.remaining > 0)) {
      if (t2.segment < 8) {
        const n2 = ++t2.segment / 8;
        t2.currentLow = Vl(t2.startLow + Vl(Vl(t2.low - t2.startLow) * n2));
        t2.currentHigh = Vl(t2.startHigh + Vl(Vl(t2.high - t2.startHigh) * n2));
        t2.lc = ql(Math.min(Vl(Yl(t2.currentLow, i2) / t2.pitch), 0.45 * e2), e2, false);
        t2.hc = ql(Math.min(Vl(Yl(Vl(100 - t2.currentHigh), i2) / t2.pitch), 0.45 * e2), e2, true);
      }
      t2.remaining = Math.max(1, (function(t3) {
        const e3 = Math.floor(t3);
        return t3 - e3 === 0.5 ? e3 + e3 % 2 : Math.round(t3);
      })(128 * e2 / i2 * t2.pitch));
    }
  }
  function Jl(t2, e2, i2, n2) {
    const r2 = Kl(e2, t2.lc, t2.lm[i2]), a2 = Kl(r2, t2.hc, t2.hm[i2]);
    return Vl(n2 ? (function(t3) {
      t3 *= Math.pow(10, 0.55);
      const e3 = Math.abs(t3) - 0.8;
      return e3 > 0 ? Math.sign(t3) * (0.8 + 0.18 * e3 / (0.18 + e3)) : t3;
    })(a2) : a2);
  }
  function $l(t2, e2, i2, n2, r2, a2, s2) {
    const o2 = i2 / n2 * t2.pitch, l2 = e2[0].length;
    for (let c2 = 0; c2 < r2[0].length; c2++) {
      for (; t2.fraction >= 1; ) {
        Ql(t2, i2, n2);
        for (let i3 = 0; i3 < 2; i3++)
          t2.previous[i3] = t2.next[i3], t2.next[i3] = Jl(t2, e2[Math.min(i3, e2.length - 1)][t2.position], i3, a2);
        t2.position = (t2.position + 1) % l2;
        t2.remaining--;
        t2.fraction--;
      }
      for (let e3 = 0; e3 < r2.length; e3++)
        r2[e3][c2] += (t2.previous[e3] + (t2.next[e3] - t2.previous[e3]) * t2.fraction) * t2.volume * s2;
      t2.fraction += o2;
    }
  }
  var SandAudio = class {
    context = null;
    buffers = /* @__PURE__ */ new Map();
    loading = /* @__PURE__ */ new Map();
    destroyed = false;
    muted = false;
    active = true;
    requested = false;
    bgm = null;
    bgmGain = null;
    bgmStarted = 0;
    bgmOffset = 0;
    bgmRamp = { from: 0.2, to: 0.5, start: 0, duration: 6 };
    current = null;
    tails = [];
    stopElapsed = -1;
    params = jl(0);
    processor = null;
    oneShots = /* @__PURE__ */ new Set();
    data;
    android = /Android/i.test(navigator.userAgent);
    ios = /iPad|iPhone|iPod/i.test(navigator.userAgent) || /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1;
    constructor(t2) {
      this.data = t2;
      this.bgmRamp = { from: this.profile("Sound_StageBackgroundSoundFadeInStartVolume", 0.2), to: this.stageVolume(), start: 0, duration: this.profile("Sound_StageBackgroundSoundFadeInDuration", 6) };
    }
    profile(t2, e2) {
      return Number(this.data.assets.sand?.vfxProfile?.[t2] ?? e2);
    }
    stageVolume() {
      return this.profile("Sound_StageBackgroundSoundVolume", 0.5);
    }
    androidGain() {
      return this.profile("Sound_AndroidVolumeFactor", 1.2);
    }
    bgmTrack() {
      return this.data.rules.bgmTrack ?? "bgm";
    }
    setData(t2) {
      const e2 = this.bgmTrack();
      this.stopSand();
      this.stopEffects();
      this.data = t2;
      e2 !== this.bgmTrack() && (this.pauseBgm(), this.bgmOffset = 0, this.bgmRamp = { from: this.profile("Sound_StageBackgroundSoundFadeInStartVolume", 0.2), to: this.stageVolume(), start: 0, duration: this.profile("Sound_StageBackgroundSoundFadeInDuration", 6) }, this.context && !this.destroyed && this.load().then(() => this.syncBgm()).catch((t3) => console.error("Sand audio:", t3)));
      this.bgmRamp.to !== this.stageVolume() && (this.bgmRamp = { from: this.bgmLevel(), to: this.stageVolume(), start: this.bgmTime(), duration: this.profile("Sound_StageBackgroundSoundFadeInDuration", 6) });
      this.applyBgmGain();
    }
    async unlock() {
      this.destroyed || (this.context || (this.context = new AudioContext(), this.processor = this.context.createScriptProcessor(2048, 0, 2), this.processor.onaudioprocess = (t2) => {
        const e2 = [t2.outputBuffer.getChannelData(0), t2.outputBuffer.getChannelData(1)];
        e2.forEach((t3) => t3.fill(0));
        const i2 = this.buffers.get("sand");
        if (!i2 || !this.active || this.muted)
          return;
        const n2 = Array.from({ length: i2.numberOfChannels }, (t3, e3) => i2.getChannelData(e3)), r2 = (this.android ? this.androidGain() : Math.pow(10, (this.ios ? 11 : 8) / 20)) * this.sfxScale();
        for (const a2 of [...this.tails, ...this.current ? [this.current] : []])
          $l(a2, n2, i2.sampleRate, t2.outputBuffer.sampleRate, e2, this.android, r2);
      }, this.processor.connect(this.context.destination)), await this.context.resume(), await this.load(), this.syncBgm());
    }
    async load() {
      const t2 = this.context;
      if (!t2 || this.destroyed)
        return;
      let e2;
      do {
        e2 = this.bgmTrack();
        const n2 = this.data.assets.sandAudio ?? {};
        if (!n2[e2])
          throw Error("\u7F3A\u5C11\u80CC\u666F\u97F3\u4E50: " + e2);
        try {
          await Promise.all(Object.entries(n2).filter(([t3]) => !["bgm", "bgm_2"].includes(t3) || t3 === e2).map(([e3, i2]) => {
            if (this.buffers.has(e3))
              return;
            let n3 = this.loading.get(e3);
            return n3 || (n3 = (async () => {
              const n4 = await fetch(i2.dataUrl || i2.publicPath).then((t3) => {
                if (!t3.ok)
                  throw Error("\u97F3\u9891\u52A0\u8F7D\u5931\u8D25: " + e3);
                return t3.arrayBuffer();
              });
              if (this.destroyed)
                return;
              const r2 = await t2.decodeAudioData(n4);
              this.destroyed || this.buffers.set(e3, r2);
            })().finally(() => this.loading.delete(e3)), this.loading.set(e3, n3)), n3;
          }));
        } catch (i2) {
          if (!this.destroyed && e2 === this.bgmTrack())
            throw i2;
        }
      } while (!this.destroyed && e2 !== this.bgmTrack());
    }
    sfxScale() {
      return this.data.rules.audioVolume ?? 1;
    }
    requestBgmStart() {
      this.requested = true;
      this.syncBgm();
    }
    stopBgm() {
      this.requested = false;
      this.pauseBgm();
    }
    syncBgm() {
      const t2 = this.context, e2 = this.buffers.get(this.bgmTrack());
      if (this.destroyed || !t2 || "running" !== t2.state || !e2 || !this.active || this.muted || !this.requested || this.bgm)
        return;
      const i2 = t2.createBufferSource(), n2 = t2.createGain();
      i2.buffer = e2;
      i2.loop = true;
      i2.connect(n2);
      n2.connect(t2.destination);
      i2.start(0, this.bgmOffset % e2.duration);
      this.bgm = i2;
      this.bgmGain = n2;
      this.bgmStarted = t2.currentTime;
      this.applyBgmGain();
    }
    bgmTime() {
      return this.bgmOffset + (this.bgm && this.context ? this.context.currentTime - this.bgmStarted : 0);
    }
    bgmLevel() {
      const t2 = this.bgmRamp, e2 = Math.min(1, Math.max(0, (this.bgmTime() - t2.start) / t2.duration));
      return t2.from + (t2.to - t2.from) * e2;
    }
    applyBgmGain() {
      if (!this.context || !this.bgmGain)
        return;
      const t2 = this.context.currentTime, e2 = this.bgmGain.gain, i2 = (this.android ? this.androidGain() : 1) * (this.data.rules.bgmVolume ?? 1);
      e2.cancelScheduledValues(t2);
      e2.setValueAtTime(this.bgmLevel() * i2, t2);
      const n2 = this.bgmRamp.duration - (this.bgmTime() - this.bgmRamp.start);
      n2 > 0 && e2.linearRampToValueAtTime(this.bgmRamp.to * i2, t2 + n2);
    }
    pauseBgm() {
      this.bgm && this.context && (this.bgmOffset += this.context.currentTime - this.bgmStarted, this.bgm.stop(), this.bgm.disconnect(), this.bgmGain?.disconnect(), this.bgm = null, this.bgmGain = null);
    }
    setPlaybackActive(t2) {
      this.active !== t2 && (this.active = t2, t2 ? this.syncBgm() : (this.pauseBgm(), this.stopSand(), this.stopEffects()));
    }
    setMuted(t2) {
      this.muted = t2;
      t2 ? (this.pauseBgm(), this.stopSand(), this.stopEffects()) : this.syncBgm();
    }
    update(t2, e2) {
      if (this.active && !this.muted && "running" === this.context?.state && this.buffers.has("sand")) {
        e2 = Math.max(0, e2);
        t2 > 0 && (this.params = jl(t2));
        for (const t3 of this.tails)
          t3.elapsed += e2, Zl(t3, this.params, 1 - Math.sin(Math.min(0.5, t3.elapsed) * Math.PI));
        if (this.tails = this.tails.filter((t3) => t3.elapsed < 0.5), t2 <= 0) {
          if (!this.current)
            return;
          return this.stopElapsed = this.stopElapsed < 0 ? 0 : this.stopElapsed + e2, void (this.stopElapsed >= 0.5 ? (this.current = null, this.stopElapsed = -1) : this.current.volume = this.params.volume * (1 - Math.sin(this.stopElapsed * Math.PI)));
        }
        if (this.stopElapsed >= 0 && this.current && (this.current.elapsed = this.stopElapsed + e2, this.tails.push(this.current), this.current = null, this.stopElapsed = -1), !this.current) {
          for (; this.tails.length >= 10; )
            this.tails.shift();
          this.current = { position: 0, pitch: (i2 = this.params).pitch, volume: i2.volume, low: i2.low, high: i2.high, startLow: i2.low, startHigh: i2.high, currentLow: i2.low, currentHigh: i2.high, segment: 0, remaining: 0, lc: [], hc: [], lm: Array.from({ length: 8 }, () => [0, 0, 0, 0]), hm: Array.from({ length: 8 }, () => [0, 0, 0, 0]), previous: [0, 0], next: [0, 0], fraction: 1, elapsed: 0 };
        }
        Zl(this.current, this.params, 1);
      }
      var i2;
    }
    play(t2) {
      const e2 = this.context, i2 = this.buffers.get(t2);
      if (!e2 || "running" !== e2.state || !i2 || !this.active || this.muted)
        return;
      const n2 = e2.createBufferSource(), r2 = e2.createGain();
      n2.buffer = i2;
      r2.gain.value = this.sfxScale() * (this.android ? "dispatch" === t2 ? this.profile("Sound_AndroidParkAwayVolume", 1) : this.androidGain() : 1);
      n2.connect(r2);
      r2.connect(e2.destination);
      n2.start();
      this.oneShots.add(n2);
      n2.onended = () => {
        this.oneShots.delete(n2);
        n2.disconnect();
        r2.disconnect();
      };
      "failed" === t2 && (this.bgmRamp = { from: this.bgmLevel(), to: 0.8 * this.stageVolume(), start: this.bgmTime(), duration: 0.8 }, this.applyBgmGain());
    }
    stopSand() {
      this.current = null;
      this.tails = [];
      this.stopElapsed = -1;
    }
    stopEffects() {
      for (const t2 of this.oneShots)
        t2.stop(), t2.disconnect();
      this.oneShots.clear();
    }
    stopAll() {
      this.setPlaybackActive(false);
      this.pauseBgm();
      this.stopSand();
      this.stopEffects();
    }
    getDebugSnapshot() {
      return { unlocked: "running" === this.context?.state, voices: this.tails.length + (this.current ? 1 : 0), flow: this.params.flow, bgmTrack: this.bgmTrack(), bgmPlaying: !!this.bgm, bgmOffset: this.bgmOffset + (this.bgm && this.context ? this.context.currentTime - this.bgmStarted : 0) };
    }
    destroy() {
      this.destroyed = true;
      this.stopAll();
      this.processor?.disconnect();
      this.processor && (this.processor.onaudioprocess = null);
      this.context?.close();
      this.buffers.clear();
    }
  };
  function ec(t2) {
    return t2.dataUrl ?? (t2.base64 ? `data:application/octet-stream;base64,${t2.base64}` : t2.publicPath);
  }
  function ic(t2) {
    return t2.sha256 || t2.source || t2.publicPath || t2.dataUrl || t2.base64;
  }
  var AssetLoader = class {
    textures = /* @__PURE__ */ new Map();
    models = /* @__PURE__ */ new Map();
    texture(t2, e2 = true) {
      const i2 = ic(t2) + String(e2);
      return this.textures.has(i2) || this.textures.set(i2, new Ha().loadAsync(ec(t2)).then((t3) => (t3.colorSpace = e2 ? ze : Be, t3.minFilter = Gt, t3.magFilter = Gt, t3.generateMipmaps = false, t3))), this.textures.get(i2);
    }
    model(t2) {
      const e2 = ic(t2);
      return this.models.has(e2) || this.models.set(e2, (async () => {
        let e3;
        e3 = t2.base64 ? Uint8Array.from(atob(t2.base64), (t3) => t3.charCodeAt(0)) : new Uint8Array(await (await fetch(ec(t2))).arrayBuffer());
        const i2 = (function(t3) {
          const e4 = 31 === t3[0] && 139 === t3[1] ? A(t3) : t3;
          if ("SNDMESH1" !== C(e4.subarray(0, 8)))
            return JSON.parse(C(e4));
          const i3 = new DataView(e4.buffer, e4.byteOffset, e4.byteLength), n2 = 12 + i3.getUint32(8, true), r2 = JSON.parse(C(e4.subarray(12, n2)));
          for (const a2 of r2.meshes)
            for (const t4 of Object.values(a2.attributes)) {
              const e5 = new Float32Array(t4.length);
              for (let r3 = 0; r3 < e5.length; r3++)
                e5[r3] = i3.getFloat32(n2 + t4.offset + 4 * r3, true);
              t4.array = e5;
            }
          return r2;
        })(e3);
        return i2.meshes.map((t3) => {
          const e4 = new Tr();
          for (const [i3, n2] of Object.entries(t3.attributes))
            e4.setAttribute(i3, new xr(n2.array, n2.itemSize));
          return t3.index && e4.setIndex(t3.index), e4.applyMatrix4(new mn().fromArray(t3.matrix)), e4.scale(i2.unitScale, i2.unitScale, i2.unitScale), e4.attributes.color || e4.setAttribute("color", new xr(new Float32Array(4 * e4.attributes.position.count).fill(1), 4)), e4.computeBoundingBox(), e4.computeBoundingSphere(), e4;
        });
      })()), this.models.get(e2);
    }
    destroy() {
      for (const t2 of this.textures.values())
        t2.then((t3) => t3.dispose());
      for (const t2 of this.models.values())
        t2.then((t3) => t3.forEach((t4) => t4.dispose()));
    }
  };
  function rc(t2, e2, i2) {
    const n2 = t2?.m_Curve ?? [];
    if (!n2.length)
      return 0;
    const r2 = (t3, e3) => i2 ? t3[e3]?.[i2] ?? 0 : t3[e3] ?? 0;
    if (e2 <= n2[0].time)
      return r2(n2[0], "value");
    if (e2 >= n2.at(-1).time)
      return r2(n2.at(-1), "value");
    let a2 = 1;
    for (; n2[a2].time < e2; )
      a2++;
    const s2 = n2[a2 - 1], o2 = n2[a2], l2 = o2.time - s2.time;
    let c2 = (e2 - s2.time) / l2;
    const h2 = r2(s2, "value"), d2 = r2(o2, "value"), u2 = r2(s2, "outSlope"), p2 = r2(o2, "inSlope");
    if (!Number.isFinite(u2))
      return h2;
    if (2 & s2.weightedMode || 1 & o2.weightedMode) {
      const t3 = 2 & s2.weightedMode ? r2(s2, "outWeight") : 0.3333333333333333, i3 = 1 & o2.weightedMode ? r2(o2, "inWeight") : 1 / 3, n3 = (t4, e3, i4, n4, r3) => (1 - r3) ** 3 * t4 + 3 * (1 - r3) ** 2 * r3 * e3 + 3 * (1 - r3) * r3 * r3 * i4 + r3 ** 3 * n4;
      let a3 = 0, f3 = 1;
      for (let r3 = 0; r3 < 20; r3++)
        c2 = (a3 + f3) / 2, n3(0, t3, 1 - i3, 1, c2) < (e2 - s2.time) / l2 ? a3 = c2 : f3 = c2;
      return n3(h2, h2 + u2 * l2 * t3, d2 - p2 * l2 * i3, d2, (a3 + f3) / 2);
    }
    return (2 * c2 ** 3 - 3 * c2 * c2 + 1) * h2 + (c2 ** 3 - 2 * c2 * c2 + c2) * l2 * u2 + (-2 * c2 ** 3 + 3 * c2 * c2) * d2 + (c2 ** 3 - c2 * c2) * l2 * p2;
  }
  function ac(t2, e2, i2) {
    for (const [n2, r2, a2] of [["m_PositionCurves", t2.position, false], ["m_ScaleCurves", t2.scale, false], ["m_EulerCurves", t2.rotation, true]]) {
      const t3 = e2?.[n2]?.find((t4) => !t4.path)?.curve;
      if (t3)
        for (const e3 of ["x", "y", "z"])
          r2[e3] = rc(t3, i2, e3) * (a2 ? Math.PI / 180 : 1);
    }
  }
  function sc(t2, e2, i2 = 0.5) {
    if (!t2)
      return 0;
    const n2 = t2.minMaxState;
    if (0 === n2)
      return t2.scalar;
    if (3 === n2)
      return t2.minScalar + (t2.scalar - t2.minScalar) * i2;
    const r2 = rc(t2.maxCurve, e2) * t2.scalar;
    return 2 === n2 ? rc(t2.minCurve, e2) * t2.minScalar * (1 - i2) + r2 * i2 : r2;
  }
  function oc(t2, e2, i2 = false) {
    const n2 = t2?.[i2 ? "m_NumAlphaKeys" : "m_NumColorKeys"] ?? 0;
    if (!n2)
      return i2 ? 1 : { r: 1, g: 1, b: 1 };
    const r2 = i2 ? "atime" : "ctime";
    let a2 = 0;
    for (; a2 < n2 - 1 && t2[r2 + (a2 + 1)] / 65535 < e2; )
      a2++;
    const s2 = Math.min(n2 - 1, a2 + 1), o2 = t2["key" + a2], l2 = t2["key" + s2], c2 = t2[r2 + a2] / 65535, h2 = t2[r2 + s2] / 65535, d2 = h2 > c2 ? Math.max(0, Math.min(1, (e2 - c2) / (h2 - c2))) : 0;
    return i2 ? o2.a + (l2.a - o2.a) * d2 : { r: o2.r + (l2.r - o2.r) * d2, g: o2.g + (l2.g - o2.g) * d2, b: o2.b + (l2.b - o2.b) * d2 };
  }
  var CameraLayout = class {
    constructor(t2, e2, i2) {
      this.data = t2;
      this.resize(e2, i2);
    }
    camera = new Ga();
    widthScale = 1;
    backdropScale = 1;
    backdropHeight = 1;
    topV = 1;
    parkingScale = 1;
    parkingOffset = new fi();
    aspect = 0.5;
    halfWidth = 4.25;
    ray = new ja();
    ground = new Ra(new fi(0, 1, 0), 0);
    resize(t2, e2) {
      this.aspect = t2 / e2;
      const i2 = this.data.camera, n2 = e2 / t2, r2 = (Number(this.data.sand?.rawStage?.CameraOrthographicSize) || i2?.baseOrthographicSize || 8.5) * Math.max(1, n2 / (i2?.deviceResolutionThreshold || 2.17));
      this.halfWidth = r2 * this.aspect;
      this.camera.left = -this.halfWidth;
      this.camera.right = this.halfWidth;
      this.camera.top = r2;
      this.camera.bottom = -r2;
      this.camera.near = 0.01;
      this.camera.far = 100;
      const a2 = i2?.position ?? { x: 0, y: 15, z: -9.4 };
      this.camera.position.set(a2.x, a2.y, -a2.z);
      const s2 = (i2?.rotationEuler?.x || 55) * Math.PI / 180;
      this.camera.lookAt(a2.x, a2.y - Math.sin(s2), -a2.z - Math.cos(s2));
      this.camera.updateProjectionMatrix();
      this.camera.updateMatrixWorld(true);
      this.widthScale = Math.min(1, 0.5 / this.aspect);
      this.backdropScale = this.widthScale * Math.min(1.05, Math.max(1, 0.375 / (this.aspect * this.widthScale * 1063 / 1421)));
      this.backdropHeight = this.aspect * this.backdropScale * 1107 / 1421;
      this.topV = Math.max(1, 0.375 / this.backdropHeight);
      let o2 = 1 / 0, l2 = -1 / 0, c2 = 1 / 0, h2 = -1 / 0;
      for (const p2 of this.data.vehicles) {
        const t3 = p2.rotationY * Math.PI / 180, e3 = Math.cos(t3), i3 = Math.sin(t3), n3 = "car" === p2.loadType ? 1 : "minibus" === p2.loadType ? 1.2 : 1.6;
        for (const r3 of [-0.25, 0.25])
          for (const t4 of [-n3 / 2, n3 / 2]) {
            const n4 = p2.position.x + e3 * r3 + i3 * t4, a3 = p2.position.z - i3 * r3 + e3 * t4;
            o2 = Math.min(o2, n4);
            l2 = Math.max(l2, n4);
            c2 = Math.min(c2, a3);
            h2 = Math.max(h2, a3);
          }
      }
      Number.isFinite(o2) || (o2 = l2 = c2 = h2 = 0);
      const d2 = this.data.sand, u2 = d2?.layout ?? {};
      this.parkingScale = (d2?.parkingScale ?? 1) * (u2.parkingScale ?? 1);
      this.parkingOffset.set(a2.x - (o2 + l2) / 2 * this.parkingScale + (u2.parkingOffsetX ?? 0), 0, (this.viewportToGround(0.5, 0.51).z + this.viewportToGround(0.5, 0.16).z) / 2 - (c2 + h2) / 2 * this.parkingScale + (Number(d2?.rawStage?.DepotZoneZ) || 0) + (u2.parkingOffsetZ ?? 0));
    }
    viewportToGround(t2, e2) {
      this.ray.setFromCamera(new ui(2 * t2 - 1, 2 * e2 - 1), this.camera);
      const i2 = this.ray.ray.intersectPlane(this.ground, new fi());
      return i2.z *= -1, i2;
    }
    backdropPoint(t2, e2) {
      const i2 = this.data.sand?.layout ?? {}, n2 = i2.paintingScale ?? 1, r2 = this.viewportToGround(0.5 + (t2 - 0.5) * this.backdropScale * n2, 0.625 + e2 * this.backdropHeight * n2);
      return r2.x += i2.paintingOffsetX ?? 0, r2.z += (i2.paintingOffsetY ?? 0) / Math.sin(55 * Math.PI / 180), r2;
    }
    paintingPoint(t2, e2) {
      return this.backdropPoint((125 + 1177 * t2) / 1421, (70 + 826.5 * e2) / 1107);
    }
    roadPoint(t2, e2) {
      return this.viewportToGround(0.5 + 1.15 * (t2 - 0.5) * this.widthScale, 0.625 - 176 * (1 - e2) * 1.15 * this.aspect * this.widthScale / 1086).add(new fi(0, 0.04, 0));
    }
    trackPoint = (t2) => this.viewportToGround(t2, 0.625 - 56 * this.aspect * this.widthScale / 1086);
    get runtimeLayout() {
      const t2 = this.trackPoint(0).x, e2 = this.trackPoint(1).x - t2;
      return { parkingScale: this.parkingScale, parkingOffset: this.parkingOffset, trackPoint: this.trackPoint, collectionLeft: (this.paintingPoint(0, 0).x - t2) / e2 * 1080, collectionRight: (this.paintingPoint(1, 0).x - t2) / e2 * 1080, cameraLeft: this.camera.position.x - this.halfWidth, cameraRight: this.camera.position.x + this.halfWidth, bottomBoundaryZ: this.viewportToGround(0.5, 0.16).z, groundY: 0 };
    }
  };
  function cc(t2) {
    const e2 = Math.max(t2.r, t2.g, t2.b), i2 = e2 - Math.min(t2.r, t2.g, t2.b);
    return { h: 0 === i2 ? 0 : (e2 === t2.r ? (t2.g - t2.b) / i2 + (t2.g < t2.b ? 6 : 0) : e2 === t2.g ? (t2.b - t2.r) / i2 + 2 : (t2.r - t2.g) / i2 + 4) / 6, s: 0 === e2 ? 0 : i2 / e2, v: e2 };
  }
  var hc = 64;
  var dc = 128;
  var uc = 8385;
  var pc = 0.974;
  var fc = 64;
  var mc = /* @__PURE__ */ new Map();
  var PileProfile = class {
    constructor(t2) {
      this.size = t2;
      this.radius = Math.min(t2.x, t2.z) / 2;
      this.transition = 0.06 * Math.min(t2.x, t2.z);
      for (let n2 = 0; n2 <= dc; n2++)
        for (let e3 = 0; e3 <= hc; e3++) {
          const i3 = 65 * n2 + e3, r2 = (e3 / hc - 0.5) * t2.x, a2 = (n2 / dc - 0.5) * t2.z;
          this.positions[3 * i3] = r2 / t2.x;
          this.positions[3 * i3 + 2] = a2 / t2.x;
          const s2 = 2 * r2 / t2.x, o2 = 2 * a2 / t2.z, l2 = (Math.abs(s2) ** 7 + Math.abs(o2) ** 7) ** (1 / 7), c2 = l2 < 1 ? t2.y * (1 - l2 ** 3) : 0;
          if (this.full[i3] = c2, l2 > 0 && l2 <= 1) {
            const e4 = 3 * -t2.y * l2 ** 2;
            this.gx[i3] = 2 * e4 / t2.x * Math.sign(s2) * (Math.abs(s2) / l2) ** 6;
            this.gz[i3] = 2 * e4 / t2.z * Math.sign(o2) * (Math.abs(o2) / l2) ** 6;
          }
          const h2 = Math.sqrt(r2 * r2 + a2 * a2 + this.radius ** 2);
          this.delays[i3] = pc * (h2 - this.radius);
          this.dx[i3] = pc * r2 / h2;
          this.dz[i3] = pc * a2 / h2;
          c2 > 0 && (this.maxLevel = Math.max(this.maxLevel, c2 + this.delays[i3] + this.transition));
        }
      let e2 = 0;
      const i2 = t2.x / hc * t2.z / dc / 6;
      for (let n2 = 0; n2 < dc; n2++)
        for (let t3 = 0; t3 < hc; t3++) {
          const r2 = 65 * n2 + t3, a2 = r2 + 1, s2 = r2 + hc + 1, o2 = s2 + 1;
          for (const t4 of [r2, s2, a2, a2, s2, o2])
            this.triangles[e2++] = t4, this.weights[t4] += i2;
        }
      for (let n2 = 0; n2 < uc; n2++)
        this.fullVolume += this.weights[n2] * this.full[n2];
      for (let n2 = 1; n2 < fc; n2++)
        this.volumes[n2] = this.evaluate(this.maxLevel * n2 / fc)[0];
      this.volumes[fc] = this.fullVolume;
    }
    positions = new Float32Array(3 * uc);
    full = new Float64Array(uc);
    gx = new Float64Array(uc);
    gz = new Float64Array(uc);
    delays = new Float64Array(uc);
    dx = new Float64Array(uc);
    dz = new Float64Array(uc);
    weights = new Float64Array(uc);
    triangles = new Uint16Array(49152);
    volumes = new Float64Array(65);
    radius;
    transition;
    maxLevel = 0;
    fullVolume = 0;
    positive(t2) {
      if (t2 <= 0)
        return 0;
      if (t2 >= this.transition)
        return t2 - 0.5 * this.transition;
      const e2 = t2 / this.transition;
      return this.transition * e2 ** 3 * (1 - 0.5 * e2);
    }
    derivative(t2) {
      const e2 = Math.max(0, Math.min(1, t2 / this.transition));
      return e2 * e2 * (3 - 2 * e2);
    }
    height(t2, e2) {
      const i2 = this.full[t2], n2 = e2 - this.delays[t2];
      return i2 <= 0 || n2 <= 0 ? 0 : n2 >= i2 + this.transition ? i2 : Math.min(i2, Math.max(0, this.positive(n2) - this.positive(n2 - i2)));
    }
    evaluate(t2) {
      let e2 = 0, i2 = 0;
      for (let n2 = 0; n2 < uc; n2++) {
        const r2 = this.full[n2], a2 = t2 - this.delays[n2];
        r2 <= 0 || a2 <= 0 || (a2 >= r2 + this.transition && a2 - r2 >= this.transition ? e2 += this.weights[n2] * r2 : (e2 += this.weights[n2] * this.height(n2, t2), i2 += this.weights[n2] * (this.derivative(a2) - this.derivative(a2 - r2))));
      }
      return [e2, i2];
    }
    level(t2) {
      const e2 = this.fullVolume * t2;
      let i2 = 0, n2 = fc;
      for (; n2 - i2 > 1; ) {
        const t3 = i2 + n2 >> 1;
        this.volumes[t3] < e2 ? i2 = t3 : n2 = t3;
      }
      let r2 = this.maxLevel * i2 / fc, a2 = this.maxLevel * n2 / fc, s2 = r2 + (a2 - r2) * (e2 - this.volumes[i2]) / (this.volumes[n2] - this.volumes[i2]);
      for (let o2 = 0; o2 < 24; o2++) {
        const [t3, i3] = this.evaluate(s2), n3 = t3 - e2;
        if (Math.abs(n3) <= 1e-9 * this.fullVolume && i3 > 0 && Math.abs(n3 / i3) < 1e-7)
          return s2;
        if (n3 > 0 ? a2 = s2 : r2 = s2, a2 - r2 < 1e-7)
          return (r2 + a2) / 2;
        const o3 = i3 > 0 ? s2 - n3 / i3 : NaN;
        s2 = o3 > r2 && o3 < a2 ? o3 : (r2 + a2) / 2;
      }
      return (r2 + a2) / 2;
    }
  };
  var VoxelPile = class {
    constructor(t2) {
      this.size = t2;
      const e2 = [t2.x, t2.y, t2.z].join(",");
      mc.has(e2) || mc.set(e2, new PileProfile(t2));
      this.field = mc.get(e2);
      this.positions = this.field.positions.slice();
      this.geometry.setAttribute("position", new mr(this.positions, 3).setUsage($e));
      this.geometry.setAttribute("normal", new mr(this.normals, 3).setUsage($e));
      this.geometry.setIndex(new mr(this.indices, 1).setUsage($e));
      this.geometry.setDrawRange(0, 0);
      this.update(0);
    }
    geometry = new Tr();
    field;
    positions;
    normals = new Float32Array(3 * uc);
    indices = new Uint16Array(49152);
    ratio = -1;
    level = 0;
    footprintRadius = 0;
    volumeRatio = 0;
    peakHeight = 0;
    update(t2) {
      if ((t2 = Math.max(0, Math.min(1, t2))) === this.ratio)
        return false;
      this.ratio = t2;
      const e2 = this.field;
      this.level = t2 <= 0 ? 0 : t2 >= 1 ? e2.maxLevel : e2.level(t2);
      this.footprintRadius = Math.min(0.5 * Math.min(this.size.x, this.size.z), Math.sqrt(Math.max(0, (e2.radius + this.level / pc) ** 2 - e2.radius ** 2)));
      let i2 = 0;
      this.peakHeight = 0;
      for (let r2 = 0; r2 < uc; r2++) {
        const n3 = e2.full[r2], a2 = t2 <= 0 ? 0 : t2 >= 1 ? n3 : e2.height(r2, this.level);
        this.positions[3 * r2 + 1] = a2 / this.size.x;
        i2 += e2.weights[r2] * a2;
        this.peakHeight = Math.max(this.peakHeight, a2);
        let s2 = 0, o2 = 0;
        if (t2 >= 1)
          s2 = e2.gx[r2], o2 = e2.gz[r2];
        else if (t2 > 0) {
          const t3 = this.level - e2.delays[r2], i3 = e2.derivative(t3), a3 = e2.derivative(t3 - n3);
          s2 = a3 * e2.gx[r2] - (i3 - a3) * e2.dx[r2];
          o2 = a3 * e2.gz[r2] - (i3 - a3) * e2.dz[r2];
        }
        const l2 = Math.hypot(s2, 1, o2);
        this.normals.set([-s2 / l2, 1 / l2, -o2 / l2], 3 * r2);
      }
      this.volumeRatio = i2 / e2.fullVolume;
      let n2 = 0;
      for (let r2 = 0; r2 < e2.triangles.length; r2 += 3) {
        const t3 = e2.triangles[r2], i3 = e2.triangles[r2 + 1], a2 = e2.triangles[r2 + 2];
        this.positions[3 * t3 + 1] <= 0 && this.positions[3 * i3 + 1] <= 0 && this.positions[3 * a2 + 1] <= 0 || (this.indices[n2++] = t3, this.indices[n2++] = i3, this.indices[n2++] = a2);
      }
      return this.geometry.attributes.position.needsUpdate = this.geometry.attributes.normal.needsUpdate = true, this.geometry.index.needsUpdate = true, this.geometry.setDrawRange(0, n2), this.geometry.computeBoundingSphere(), true;
    }
    surfaceHeight(t2, e2) {
      const i2 = (t2 / this.size.x + 0.5) * hc, n2 = (e2 / this.size.z + 0.5) * dc;
      if (i2 < 0 || i2 > hc || n2 < 0 || n2 > dc)
        return 0;
      const r2 = Math.min(63, Math.floor(i2)), a2 = Math.min(127, Math.floor(n2)), s2 = i2 - r2, o2 = n2 - a2, l2 = 65 * a2 + r2, c2 = l2 + 1, h2 = l2 + hc + 1, d2 = h2 + 1, u2 = (t3) => this.positions[3 * t3 + 1] * this.size.x;
      return s2 + o2 <= 1 ? u2(l2) + (u2(c2) - u2(l2)) * s2 + (u2(h2) - u2(l2)) * o2 : u2(d2) + (u2(h2) - u2(d2)) * (1 - s2) + (u2(c2) - u2(d2)) * (1 - o2);
    }
  };
  var xc = { r: 1, g: 1, b: 1, a: 1 };
  var yc = (t2, e2 = 0) => new fi(t2?.x ?? e2, t2?.y ?? e2, t2?.z ?? e2);
  function Mc(t2, e2) {
    return { ...oc(t2, e2), a: oc(t2, e2, true) };
  }
  function _c(t2, e2, i2) {
    return { r: t2.r + (e2.r - t2.r) * i2, g: t2.g + (e2.g - t2.g) * i2, b: t2.b + (e2.b - t2.b) * i2, a: t2.a + (e2.a - t2.a) * i2 };
  }
  function Sc(t2, e2, i2, n2) {
    if (!e2?.enabled)
      return;
    const r2 = sc(e2.magnitude, i2, n2), a2 = t2.length();
    a2 > r2 && a2 > 0 && t2.multiplyScalar((a2 + (r2 - a2) * e2.dampen) / a2);
  }
  function bc(t2, e2, i2) {
    if (!t2)
      return xc;
    switch (t2.minMaxState) {
      case 1:
        return Mc(t2.maxGradient, e2);
      case 2:
        return _c(t2.minColor ?? xc, t2.maxColor ?? xc, i2);
      case 3:
        return _c(Mc(t2.minGradient, e2), Mc(t2.maxGradient, e2), i2);
      case 4:
        return Mc(t2.maxGradient, i2);
      default:
        return t2.maxColor ?? xc;
    }
  }
  var SceneEffects = class {
    constructor(t2, e2, i2) {
      this.root = t2;
      this.sources = e2;
      this.loader = i2;
    }
    textures = /* @__PURE__ */ new Map();
    masks = /* @__PURE__ */ new Map();
    particles = [];
    emitters = [];
    seed = 723;
    accumulator = 0;
    async load() {
      for (const t2 of Object.values(this.sources ?? {}).flat()) {
        const e2 = t2.material.textures._MainTex ?? t2.material.textures._BaseMap;
        e2 && this.textures.set(t2, await this.loader.texture(e2));
        t2.material.properties._Mask_ON && t2.material.textures._MaskTex && this.masks.set(t2, await this.loader.texture(t2.material.textures._MaskTex, false));
      }
    }
    random() {
      return this.seed = Math.imul(this.seed, 1664525) + 1013904223 >>> 0, this.seed / 4294967296;
    }
    play(t2, e2, i2, n2, r2 = 1) {
      this.emitters.push({ kind: t2, id: i2, position: e2.clone(), previous: e2.clone(), rotation: n2, scale: r2, age: 0, active: true, stopped: 0, carry: [], bursts: /* @__PURE__ */ new Set(), delays: (this.sources[t2] ?? []).map((t3) => sc(t3.system.startDelay, 0, this.random())) });
    }
    moveEmitter(t2, e2, i2, n2, r2 = 1, a2 = "dispatch") {
      for (const s2 of this.emitters)
        s2.id === t2 && s2.kind === a2 && (s2.position.copy(e2), s2.rotation = i2, s2.active = n2, s2.scale = r2);
    }
    transform(t2, e2, i2 = false) {
      const n2 = new mn().compose(e2.position, new pi().setFromAxisAngle(new fi(0, 1, 0), e2.rotation * Math.PI / 180), new fi(e2.scale, e2.scale, e2.scale));
      for (const a2 of t2.transforms ?? [t2])
        n2.multiply(new mn().compose(yc(a2.position), new pi(a2.rotation.x, a2.rotation.y, a2.rotation.z, a2.rotation.w), yc(a2.scale, 1)));
      const r2 = t2.system.scalingMode;
      if (1 === r2 || 2 === r2 && !i2) {
        const e3 = new fi(), i3 = new pi(), a2 = new fi();
        n2.decompose(e3, i3, a2);
        n2.compose(e3, i3, 1 === r2 ? yc(t2.scale, 1) : new fi(1, 1, 1));
      }
      return n2;
    }
    material(t2, e2, i2, n2) {
      const r2 = t2.material.properties, a2 = this.masks.get(t2), s2 = new la({ map: e2.clone(), color: i2, opacity: n2, transparent: true, depthWrite: !!r2._ZWrite, depthTest: 8 !== r2._ZTest, toneMapped: false, blending: 1 === r2._BlendModeDst ? 2 : 1 }), o2 = (t3) => new Fi(t3?.x ?? 1, t3?.y ?? 1, t3?.z ?? 0, t3?.w ?? 0);
      return s2.onBeforeCompile = (t3) => {
        Object.assign(t3.uniforms, { fxMainAlpha: { value: r2._MainTexAlpha ?? 0 }, fxMainST: { value: o2(r2._MainTex_ST) }, fxMask: { value: a2 ?? null }, fxMaskAlpha: { value: r2._MaskTexAlpha ?? 0 }, fxMaskST: { value: o2(r2._MaskTex_ST) } });
        t3.fragmentShader = "uniform float fxMainAlpha; uniform vec4 fxMainST; uniform sampler2D fxMask; uniform float fxMaskAlpha; uniform vec4 fxMaskST;\n" + t3.fragmentShader;
        t3.fragmentShader = t3.fragmentShader.replace("#include <map_fragment>", `vec4 fxMain=texture2D(map,vMapUv*fxMainST.xy+fxMainST.zw);
        fxMain.a=mix(fxMain.a,fxMain.r,fxMainAlpha);
        ${a2 ? "vec4 fxMaskColor=texture2D(fxMask,vMapUv*fxMaskST.xy+fxMaskST.zw); fxMain.a*=mix(fxMaskColor.a,fxMaskColor.r,fxMaskAlpha);" : ""}
        diffuseColor*=fxMain;`);
      }, s2.customProgramCacheKey = () => `sand-particle-mask-${!!a2}`, s2;
    }
    shape(t2) {
      let e2 = new fi(), i2 = new fi(0, 0, 1);
      if (!t2?.enabled)
        return { position: e2, direction: i2 };
      const n2 = t2.radius?.value ?? 0, r2 = this.random() * (t2.arc?.value ?? 360) * Math.PI / 180, a2 = t2.radiusThickness ?? 1;
      if (0 === t2.type) {
        const t3 = 2 * this.random() - 1, s3 = Math.sqrt(Math.max(0, 1 - t3 * t3));
        i2.set(s3 * Math.cos(r2), s3 * Math.sin(r2), t3);
        const o3 = n2 * (1 - a2), l2 = Math.cbrt(o3 ** 3 + this.random() * (n2 ** 3 - o3 ** 3));
        e2.copy(i2).multiplyScalar(l2);
      } else {
        if (8 !== t2.type && 4 !== t2.type && 2 !== t2.type)
          throw Error("\u5F53\u524D\u6C99\u753B\u7C92\u5B50\u51FA\u73B0\u672A\u652F\u6301\u7684 ShapeModule: " + t2.type);
        {
          const s3 = Math.tan((t2.angle ?? 25) * Math.PI / 180), o3 = 8 === t2.type ? t2.length ?? 0 : 0, l2 = n2 + s3 * o3, c2 = o3 > 0 ? Math.abs(s3) > 1e-8 ? (Math.cbrt(n2 ** 3 + this.random() * (l2 ** 3 - n2 ** 3)) - n2) / s3 : this.random() * o3 : 0, h2 = n2 + s3 * c2, d2 = h2 * (1 - a2), u2 = Math.sqrt(d2 * d2 + this.random() * (h2 * h2 - d2 * d2));
          e2.set(Math.cos(r2) * u2, Math.sin(r2) * u2, c2);
          i2.set(Math.cos(r2) * s3 * u2 / Math.max(h2, 1e-8), Math.sin(r2) * s3 * u2 / Math.max(h2, 1e-8), 1).normalize();
        }
      }
      const s2 = yc(t2.m_Rotation).multiplyScalar(Math.PI / 180), o2 = new pi().setFromEuler(new wn(s2.x, s2.y, s2.z, "YXZ"));
      return e2.multiply(yc(t2.m_Scale, 1)).applyQuaternion(o2).add(yc(t2.m_Position)), i2.applyQuaternion(o2), { position: e2, direction: i2 };
    }
    spawn(t2, e2, i2, n2) {
      const r2 = this.textures.get(t2);
      if (!r2)
        return;
      const a2 = t2.system, s2 = a2.InitialModule, o2 = this.random(), l2 = sc(s2.startLifetime, i2, this.random());
      if (l2 <= 0)
        return;
      const c2 = this.transform(t2, e2), h2 = new pi().setFromRotationMatrix(new mn().extractRotation(c2)), d2 = new fi().setFromMatrixScale(c2).x, u2 = 0 === a2.moveWithTransform, { position: p2, direction: f3 } = this.shape(a2.ShapeModule), m2 = f3.multiplyScalar(sc(s2.startSpeed, i2, this.random()));
      2 === a2.scalingMode && p2.applyMatrix4(this.transform(t2, e2, true)).applyMatrix4(c2.clone().invert());
      u2 || (p2.applyMatrix4(c2), m2.applyQuaternion(h2).multiplyScalar(d2));
      const g2 = bc(s2.startColor, i2, this.random()), v2 = t2.material.properties._MainColor ?? t2.material.properties._BaseColor ?? t2.material.properties._Color ?? xc, x2 = new or(g2.r, g2.g, g2.b), y2 = new or(v2.r, v2.g, v2.b).convertSRGBToLinear(), M2 = (g2.a ?? 1) * (v2.a ?? 1), _2 = this.material(t2, r2, x2, M2), S2 = a2.UVModule, b2 = S2?.enabled ? S2.tilesX ?? 1 : 1, E2 = S2?.enabled ? S2.tilesY ?? 1 : 1;
      _2.map.repeat.set(1 / b2, 1 / E2);
      const w2 = new Sa(_2);
      w2.renderOrder = 30;
      this.root.add(w2);
      const T2 = { sprite: w2, position: p2, velocity: m2, life: l2, age: 0, size: sc(s2.startSize, i2, this.random()) * d2, rotation: sc(s2.startRotation, i2, this.random()), random: o2, source: t2, color: x2, tint: y2, alpha: M2, gravity: -9.81 * sc(s2.gravityModifier, i2, this.random()), tilesX: b2, tilesY: E2, startFrame: sc(S2?.startFrame, 0, this.random()), uvRandom: this.random(), emitter: e2, local: u2, basis: h2, scale: d2, row: 1 === S2?.rowMode ? Math.floor(this.random() * E2) : S2?.rowIndex ?? 0, firstStep: n2 };
      this.particles.push(T2);
      this.present(T2, 0);
    }
    present(t2, e2, i2) {
      const n2 = t2.source.system;
      t2.local ? t2.sprite.position.copy(t2.position).applyMatrix4(this.transform(t2.source, t2.emitter)) : t2.sprite.position.copy(t2.position);
      const r2 = t2.size * (n2.SizeModule?.enabled ? sc(n2.SizeModule.curve ?? n2.SizeModule.x, e2, t2.random) : 1);
      if (t2.sprite.scale.set(r2, r2, 1), t2.sprite.material.rotation = t2.rotation, 1 === t2.source.renderMode && i2) {
        const e3 = t2.velocity.clone();
        t2.local && e3.applyQuaternion(t2.basis).multiplyScalar(t2.scale);
        e3.z *= -1;
        const n3 = e3.applyQuaternion(i2.getWorldQuaternion(new pi()).invert());
        t2.sprite.scale.y = r2 * (t2.source.lengthScale ?? 1) + t2.velocity.length() * (t2.source.velocityScale ?? 0);
        t2.sprite.material.rotation = Math.atan2(n3.y, n3.x) - Math.PI / 2;
      }
      const a2 = n2.ColorModule?.enabled ? bc(n2.ColorModule.gradient, e2, t2.random) : xc, s2 = t2.sprite.material.color.copy(t2.color).multiply(new or(a2.r, a2.g, a2.b));
      if (false !== t2.source.applyActiveColorSpace && 0 !== t2.source.applyActiveColorSpace && s2.convertSRGBToLinear(), s2.multiply(t2.tint), t2.sprite.material.opacity = t2.alpha * a2.a, n2.UVModule?.enabled) {
        const i3 = n2.UVModule, r3 = i3.cycles ?? 1, a3 = 2 === i3.timeMode ? t2.age * (i3.fps ?? 30) / (t2.tilesX * t2.tilesY) : sc(i3.frameOverTime, e2, t2.uvRandom) * r3, s3 = 1 === i3.animationType ? t2.tilesX : t2.tilesX * t2.tilesY;
        let o2 = (Math.floor((t2.startFrame + a3) * s3) % s3 + s3) % s3;
        1 === i3.animationType && (o2 += t2.row * t2.tilesX);
        t2.sprite.material.map.offset.set(o2 % t2.tilesX / t2.tilesX, 1 - (Math.floor(o2 / t2.tilesX) + 1) / t2.tilesY);
      }
    }
    update(t2, e2) {
      if (t2 <= 0)
        return void (this.accumulator = 0);
      const i2 = 1 / 60, n2 = this.accumulator + t2, r2 = Math.floor((n2 + 1e-10) / i2);
      this.accumulator = Math.max(0, n2 - r2 * i2);
      const a2 = this.emitters.map((t3) => ({ e: t3, start: t3.previous.clone(), target: t3.position.clone() }));
      for (let s2 = 0; s2 < r2; s2++) {
        for (const { e: t3, start: e3, target: r3 } of a2)
          t3.position.lerpVectors(e3, r3, Math.min(1, (s2 + 1) * i2 / n2));
        this.step(i2, e2);
      }
      for (const { e: s2, target: o2 } of a2)
        s2.position.copy(o2);
    }
    step(t2, e2) {
      for (const i2 of this.emitters) {
        const e3 = i2.age;
        i2.age += t2;
        i2.active || (i2.stopped += t2);
        const n2 = i2.position.distanceTo(i2.previous), r2 = i2.position.clone();
        for (const [t3, a2] of (this.sources[i2.kind] ?? []).entries()) {
          const s2 = a2.system, o2 = s2.EmissionModule;
          if (!o2?.enabled)
            continue;
          const l2 = s2.simulationSpeed ?? 1, c2 = e3 * l2 - i2.delays[t3], h2 = i2.age * l2 - i2.delays[t3];
          if (h2 < -1e-10)
            continue;
          const d2 = Math.max(0, h2), u2 = s2.lengthInSec, p2 = s2.looping ? Math.floor(d2 / u2) : 0, f3 = Math.min(1, (s2.looping ? d2 % u2 : d2) / u2);
          for (const [e4, n3] of (o2.m_Bursts ?? []).entries())
            for (let r3 = 0; r3 < (n3.cycleCount ?? 1); r3++) {
              const s3 = p2 * u2 + n3.time + r3 * (n3.repeatInterval ?? 0), o3 = `${t3}:${e4}:${p2}:${r3}`;
              if (!i2.bursts.has(o3) && s3 <= d2 && s3 >= Math.max(0, c2) && this.random() <= (n3.probability ?? 1)) {
                i2.bursts.add(o3);
                for (let t4 = 0, e5 = Math.round(sc(n3.countCurve, f3, this.random())); t4 < e5; t4++)
                  this.spawn(a2, i2, f3, d2 - s3);
              }
            }
          if (!s2.looping && d2 >= u2)
            continue;
          const m2 = Math.max(0, d2 - Math.max(0, c2)), g2 = i2.carry[t3] ?? 0, v2 = sc(o2.rateOverTime, f3) * m2 + (i2.active ? sc(o2.rateOverDistance, f3) * n2 : 0);
          i2.carry[t3] = g2 + v2;
          for (let e4 = 0; i2.carry[t3] >= 1; e4++) {
            i2.carry[t3]--;
            const n3 = (1 - g2 + e4) / v2;
            i2.position.lerpVectors(i2.previous, r2, n3);
            this.spawn(a2, i2, f3, (1 - n3) * m2);
          }
          i2.position.copy(r2);
        }
        i2.previous.copy(r2);
      }
      this.emitters = this.emitters.filter((t3) => "dispatch" === t3.kind ? t3.active || t3.stopped < 0.5 : t3.age < 1);
      for (let i2 = this.particles.length - 1; i2 >= 0; i2--) {
        const n2 = this.particles[i2], r2 = n2.source.system, a2 = n2.firstStep ?? t2 * (r2.simulationSpeed ?? 1);
        if (n2.firstStep = null, n2.age += a2, n2.age >= n2.life) {
          this.root.remove(n2.sprite);
          n2.sprite.material.map?.dispose();
          n2.sprite.material.dispose();
          this.particles.splice(i2, 1);
          continue;
        }
        const s2 = n2.age / n2.life, o2 = new fi(0, n2.gravity, 0);
        if (n2.local && o2.applyQuaternion(n2.basis.clone().invert()), r2.ForceModule?.enabled) {
          const t3 = r2.ForceModule, e3 = t3.randomizePerFrame ? this.random() : n2.random, i3 = new fi(sc(t3.x, s2, e3), sc(t3.y, s2, e3), sc(t3.z, s2, e3));
          n2.local && t3.inWorldSpace ? i3.applyQuaternion(n2.basis.clone().invert()) : !n2.local && !t3.inWorldSpace && i3.applyQuaternion(n2.basis);
          o2.add(i3);
        }
        if (n2.velocity.addScaledVector(o2, a2), a2 > 0 && Sc(n2.velocity, r2.ClampVelocityModule, s2, n2.random), n2.position.addScaledVector(n2.velocity, a2), r2.VelocityModule?.enabled) {
          const t3 = r2.VelocityModule, e3 = new fi(sc(t3.x, s2, n2.random), sc(t3.y, s2, n2.random), sc(t3.z, s2, n2.random));
          n2.local && t3.inWorldSpace ? e3.applyQuaternion(n2.basis.clone().invert()) : !n2.local && !t3.inWorldSpace && e3.applyQuaternion(n2.basis);
          n2.position.addScaledVector(e3, a2);
        }
        r2.RotationModule?.enabled && (n2.rotation += sc(r2.RotationModule.curve ?? r2.RotationModule.z, s2, n2.random) * a2);
        this.present(n2, s2, e2);
      }
    }
    getDebugSnapshot() {
      return { emitters: this.emitters.length, particles: this.particles.map((t2) => ({ kind: t2.emitter.kind, age: t2.age, life: t2.life, position: t2.sprite.position.toArray(), velocity: t2.velocity.toArray(), color: t2.sprite.material.color.toArray(), alpha: t2.sprite.material.opacity, scale: t2.sprite.scale.toArray(), uv: t2.sprite.material.map.offset.toArray() })) };
    }
    destroy() {
      for (const t2 of this.particles)
        this.root.remove(t2.sprite), t2.sprite.material.map?.dispose(), t2.sprite.material.dispose();
      this.particles = [];
      this.emitters = [];
      this.accumulator = 0;
    }
  };
  var wc = [[125, 255.75, 995.25], [126, 245.75, 1003.25], [128, 239.75, 1009.25], [131, 232.75, 1015.25], [136, 224.75, 1022.25], [143, 217.75, 1029.25], [152, 212.75, 1034.25], [164, 210.5, 1037], [1253, 210.5, 1037], [1265, 210.75, 1036.25], [1276, 213.75, 1032.25], [1287, 221.75, 1025.25], [1294, 229.75, 1017.25], [1298, 237.75, 1009.25], [1300, 242.75, 1003.25], [1302, 248.75, 998.25]];
  var Tc = new fi();
  function Ac(t2, e2) {
    return Math.round(Math.fround(255 * Math.fround(Math.floor(Math.fround(31 * Math.fround(t2 * e2))) / 31)));
  }
  function Rc(t2, e2) {
    for (let i2 = 3; i2 < t2.length; i2 += 4)
      t2[i2] = t2[i2] / 255 < e2 ? 0 : 255;
  }
  function Cc(t2, e2, i2, n2) {
    const r2 = new Tr();
    return r2.setAttribute("position", new xr(t2.flatMap((t3) => t3.toArray()), 3)), r2.setAttribute("uv", new xr(e2, 2)), r2.setAttribute("aAlpha", new xr(n2 ?? t2.map(() => 1), 1)), r2.setIndex(i2), r2;
  }
  function Pc(t2, e2 = true) {
    t2.traverse((t3) => {
      if (t3 instanceof Br) {
        e2 && t3.geometry.dispose();
        for (const e3 of Array.isArray(t3.material) ? t3.material : [t3.material])
          e3.dispose();
      }
    });
    t2.clear();
  }
  var SandBusScene = class {
    constructor(t2, e2, i2 = {}) {
      this.data = e2;
      this.options = i2;
      this.layoutMode = i2.layoutMode ?? "responsive";
      this.root.className = "scene-shell sand-scene-shell";
      this.stageHost.className = "scene-stage sand-scene-stage";
      this.canvasHost.className = "scene-canvas";
      this.handleLabelLayer.className = "handle-label-layer";
      this.labels.className = "sand-load-labels";
      this.counterLabel.className = "sand-capacity";
      this.counterLabel.setAttribute("aria-label", "\u5DF2\u7528\u8F66\u4F4D");
      this.logo.className = "scene-gameplay-logo";
      this.logo.alt = "";
      this.logo.draggable = false;
      this.fullTip.className = "sand-full-tip";
      this.fullTip.hidden = true;
      this.fullTipText.dir = "auto";
      this.fullTip.append(this.fullTipText);
      this.intro.className = "pixel-showtime pixel-showtime-level-intro";
      this.intro.hidden = true;
      this.intro.setAttribute("aria-hidden", "true");
      const n2 = document.createElement("img");
      n2.className = "pixel-showtime-stripe";
      n2.src = "./assets/images/image-021.webp";
      n2.alt = "";
      n2.draggable = false;
      const r2 = document.createElement("div");
      r2.className = "pixel-showtime-message";
      r2.setAttribute("aria-hidden", "true");
      Array.from("Keep Going").forEach((t3, e3) => {
        const i3 = document.createElement("span");
        i3.className = "pixel-showtime-message-letter";
        i3.textContent = " " === t3 ? "\xA0" : t3;
        i3.style.setProperty("--pixel-showtime-letter-delay", `${(0.033 * e3).toFixed(3)}s`);
        r2.append(i3);
      });
      r2.addEventListener("animationend", (t3) => {
        "pixel-showtime-message-letter" === t3.animationName && t3.target === r2.lastElementChild && (this.intro.hidden = true, this.intro.classList.remove("pixel-showtime-active"), this.introElapsed = -1);
      });
      this.intro.append(n2, r2);
      this.stageHost.append(this.canvasHost, this.labels, this.counterLabel, this.logo, this.fullTip, this.handleLabelLayer, this.intro);
      this.root.append(this.stageHost);
      t2.append(this.root);
      this.installStyle();
      this.renderer = new Ll({ antialias: true, alpha: false, powerPreference: "high-performance" });
      this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
      this.renderer.outputColorSpace = ze;
      this.renderer.toneMapping = 0;
      this.canvasHost.append(this.renderer.domElement);
      this.scene.background = new or(L);
      this.unity.scale.z = -1;
      this.scene.add(this.unity);
      this.unity.add(this.staticRoot, this.vehicleRoot);
      this.flightMesh = new Br(this.flightGeometry, new dr({ vertexColors: true, side: 2, transparent: true, depthWrite: false }));
      this.flightMesh.frustumCulled = false;
      this.flightMesh.renderOrder = 20;
      this.unity.add(this.flightMesh);
      this.audio = new SandAudio(e2);
      this.layout = new CameraLayout(e2, Math.max(1, t2.clientWidth), Math.max(1, t2.clientHeight));
      this.resize();
      this.setData(e2);
      this.dimCamera.position.z = 1;
      this.dimScene.add(new Br(new Da(2, 2), new dr({ color: 0, transparent: true, opacity: 0.9, depthWrite: false, depthTest: false, toneMapped: false })));
    }
    root = document.createElement("div");
    stageHost = document.createElement("div");
    canvasHost = document.createElement("div");
    handleLabelLayer = document.createElement("div");
    counterLabel = document.createElement("div");
    labels = document.createElement("div");
    intro = document.createElement("div");
    renderer;
    scene = new ra();
    unity = new ea();
    logo = document.createElement("img");
    fullTip = document.createElement("div");
    fullTipText = document.createElement("span");
    tipMeasure = document.createElement("canvas").getContext("2d");
    tipState = null;
    staticRoot = new ea();
    vehicleRoot = new ea();
    loader = new AssetLoader();
    audio;
    layout;
    assets;
    cars = /* @__PURE__ */ new Map();
    materialCache = /* @__PURE__ */ new Map();
    fontsLoaded = /* @__PURE__ */ new Map();
    fieldTexture = null;
    fieldPixels = new Uint8Array();
    fieldRevision = -1;
    fieldMaterial = null;
    tickPixels = null;
    flightGeometry = new Tr();
    flightMesh;
    flightCapacity = 0;
    colors = /* @__PURE__ */ new Map();
    textures = /* @__PURE__ */ new Map();
    displayPalette = null;
    particles = null;
    runtime = null;
    configuredRuntime = null;
    ray = new ja();
    dimScene = new ra();
    dimCamera = new Ga(-1, 1, 1, -1, 0.1, 10);
    ready = false;
    loadingError = null;
    generation = 0;
    width = 1;
    height = 1;
    elapsed = 0;
    introPending = false;
    introElapsed = -1;
    layoutMode;
    spotlightId = null;
    lastPlayback = true;
    installStyle() {
      if (document.getElementById("sand-scene-style"))
        return;
      const t2 = document.createElement("style");
      t2.id = "sand-scene-style";
      t2.textContent = '\n    .sand-scene-shell{width:100%;height:100%;overflow:hidden;background:transparent;position:relative;display:flex;align-items:center;justify-content:center}.sand-scene-stage{position:relative;overflow:hidden;flex:none}.sand-scene-stage .scene-canvas{position:absolute;inset:0}.sand-scene-stage canvas{width:100%;height:100%;display:block}\n    .sand-load-labels,.sand-scene-stage .handle-label-layer{position:absolute;inset:0;pointer-events:none}.sand-capacity{position:absolute;pointer-events:none;transform:translate(-50%,-50%);color:#4e5144;font-family:SandBungee,Arial,sans-serif;line-height:1;white-space:nowrap;text-align:center;z-index:3}.sand-load-label{position:absolute;transform:translate(-50%,-50%);pointer-events:none;display:flex;align-items:center;justify-content:center;color:#4e5144;font-family:SandBungee,Arial,sans-serif;line-height:1}.sand-full-tip{position:absolute;pointer-events:none;box-sizing:border-box;display:flex;align-items:center;justify-content:center;color:#fff0d8;font-family:SandTip,Arial,sans-serif;font-weight:normal;line-height:1.2;white-space:nowrap;z-index:4}.sand-full-tip::before{content:"";position:absolute;inset:0;box-sizing:border-box;border-style:solid;border-color:transparent;border-width:0 calc(29px * var(--sand-tip-scale)) 0 calc(26px * var(--sand-tip-scale));border-image-source:var(--sand-tip-image);border-image-slice:0 29 0 26 fill;border-image-repeat:stretch}.sand-full-tip>span{position:relative;max-width:100%;white-space:nowrap}.sand-full-tip[hidden]{display:none}.scene-guide-spotlight-active .sand-capacity,.scene-guide-spotlight-active .sand-load-labels,.scene-guide-spotlight-active .scene-gameplay-logo{filter:brightness(.2)}';
      document.head.append(t2);
    }
    setData(t2, e2 = {}) {
      this.data = t2;
      this.audio.setData(t2);
      this.ready = false;
      this.loadingError = null;
      this.configuredRuntime = null;
      this.runtime = null;
      this.elapsed = 0;
      this.fieldRevision = -1;
      this.introElapsed = -1;
      this.introPending = false;
      this.intro.hidden = true;
      this.intro.classList.remove("pixel-showtime-active");
      const i2 = ++this.generation;
      if (this.assets = t2.assets.sand, this.assets?.vehicles) {
        this.layout = new CameraLayout(t2, this.width, this.height);
        this.displayPalette = (function(t3) {
          if (I(t3), !t3.is3D)
            return null;
          const e3 = new Uint8Array(3 * t3.displayPalette.length), i3 = new Float32Array(e3.length);
          for (let n2 = 0; n2 < t3.displayPalette.length; n2++) {
            const r2 = parseInt(clayColor(t3.displayPalette[n2]).slice(1), 16), a2 = 3 * n2;
            e3[a2] = r2 >> 16;
            e3[a2 + 1] = r2 >> 8;
            e3[a2 + 2] = r2;
            new or(e3[a2] / 255, e3[a2 + 1] / 255, e3[a2 + 2] / 255).convertSRGBToLinear().toArray(i3, a2);
          }
          return { rgb: e3, linear: i3 };
        })(t2.sand.sand);
        this.colors.clear();
        for (const [e3, i3] of Object.entries(t2.sand.sand.colors)) {
          const t3 = parseInt(clayColor(i3).replace("#", ""), 16);
          this.colors.set(Number(e3), new or(Math.fround((t3 >> 16 & 255) / 255), Math.fround((t3 >> 8 & 255) / 255), Math.fround((255 & t3) / 255)));
        }
        this.particles?.destroy();
        this.particles = null;
        Pc(this.staticRoot);
        for (const t3 of this.cars.values())
          t3.pile.geometry.dispose();
        Pc(this.vehicleRoot, false);
        this.cars.clear();
        this.labels.replaceChildren();
        this.materialCache.clear();
        this.fieldTexture?.dispose();
        this.fieldTexture = null;
        this.tipState = null;
        this.fullTip.hidden = true;
        this.load(i2).catch((t3) => {
          i2 === this.generation && (this.loadingError = String(t3), console.error("Sand scene assets:", t3), this.options.onInvalidate?.());
        });
      } else
        this.loadingError = "\u7F3A\u5C11\u5F53\u524D Unity \u6C99\u753B\u8D44\u6E90\u6E05\u5355";
    }
    async load(t2) {
      const e2 = this.assets, i2 = await Promise.all(Object.entries(e2.textures).map(async ([t3, e3]) => [t3, await this.loader.texture(e3)]));
      if (t2 !== this.generation)
        return;
      this.textures = new Map(i2);
      const n2 = this.textures.get("fullCheck").image, r2 = document.createElement("canvas");
      r2.width = n2.width;
      r2.height = n2.height;
      const a2 = r2.getContext("2d");
      a2.drawImage(n2, 0, 0);
      this.tickPixels = a2.getImageData(0, 0, r2.width, r2.height);
      typeof FontFace < "u" && await Promise.all([["SandBungee", e2.font], ["SandTip", e2.tipFont]].map(([t3, e3]) => {
        const i3 = e3, n3 = t3 + String(i3.sha256 ?? i3.publicPath);
        return this.fontsLoaded.has(n3) || this.fontsLoaded.set(n3, (async () => {
          const e4 = new FontFace(t3, `url("${ec(i3)}")`);
          await e4.load();
          document.fonts.add(e4);
        })()), this.fontsLoaded.get(n3);
      }));
      t2 === this.generation && (this.rebuildStatic(), await Promise.all(this.data.vehicles.map((e3) => this.createCar(e3.id, e3.loadType, e3.color ?? 1, t2))), t2 === this.generation && (this.particles = new SceneEffects(this.unity, e2.particles, this.loader), await this.particles.load(), t2 === this.generation && (this.ready = true, this.options.onInvalidate?.())));
    }
    rebuildStatic() {
      if (!this.textures.size)
        return;
      Pc(this.staticRoot);
      const t2 = this.layout, e2 = (t3, e3, i3, n3, r3 = false) => {
        const a3 = (function(t4, e4 = false) {
          return new Xr({ transparent: true, depthWrite: false, side: 2, uniforms: { map: { value: t4 }, opening: { value: 1 }, fieldSize: { value: { x: 256, y: 180 } } }, vertexShader: "attribute float aAlpha;varying float vAlpha;varying vec2 vUv; void main(){vUv=uv;vAlpha=aAlpha;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: `uniform sampler2D map;uniform float opening;uniform vec2 fieldSize;varying vec2 vUv;varying float vAlpha;
    void main(){vec2 uv=vUv;${e4 ? "\n      float column=floor(uv.x*fieldSize.x),random=fract(sin(column*127.1+19.19)*43758.5453);\n      float edge=abs((column+.5)/fieldSize.x*2.-1.),delay=random*.04+edge*edge*.20;\n      float p=clamp((opening-delay)/(1.-delay),0.,1.),surface=mix(-.38,1.05,p*(.8+.2*p));\n      if(uv.y>surface){float spacing=mix(4.,1.,smoothstep(.55,.96,p));float sy=surface+(uv.y-surface)/spacing;if(sy<0.)discard;\n      float grain=(floor(sy*fieldSize.y)+.5)/fieldSize.y,falling=grain+max(0.,grain-surface)*(spacing-1.);\n      if(abs(uv.y-falling)>1./fieldSize.y*.65)discard;uv.y=grain;}" : ""}
      gl_FragColor=texture2D(map,uv);gl_FragColor.a*=vAlpha;if(gl_FragColor.a<=.001)discard;
      #include <colorspace_fragment>
    }` });
        })(i3, r3), s3 = new Br(e3, a3);
        return s3.name = t3, s3.renderOrder = n3, s3.frustumCulled = false, this.staticRoot.add(s3), a3;
      }, i2 = [0, 1, 2, 0, 2, 3], n2 = 1 - this.projectWorld(t2.roadPoint(0.5, 1)).y / this.height, r2 = new Br(Cc([t2.viewportToGround(0, 0), t2.viewportToGround(1, 0), t2.viewportToGround(1, n2), t2.viewportToGround(0, n2)], [0, 0, 1, 0, 1, 1, 0, 1], i2), new dr({ color: this.data.sand.layout?.parkingGroundColor ?? L, side: 2, depthWrite: false, toneMapped: false }));
      if (r2.name = "ParkingGround", r2.renderOrder = -110, r2.frustumCulled = false, this.staticRoot.add(r2), t2.widthScale < 1) {
        const i3 = (1 / t2.widthScale - 1) / 2, n3 = 64 / 1421, r3 = [-i3, n3, 1 - n3, 1 + i3];
        let a3 = [], s3 = [], o3 = [];
        for (const e3 of r3)
          for (const i4 of [0, t2.topV])
            a3.push(t2.backdropPoint(e3, i4)), s3.push((592 + 944 * e3) / 2134, (9 + 727 * i4) / 737);
        for (const t3 of [0, 4])
          o3.push(t3, t3 + 2, t3 + 3, t3, t3 + 3, t3 + 1);
        e2("BackdropWide", Cc(a3, s3, o3), this.textures.get("backdropWide"), -102);
        a3 = [];
        s3 = [];
        o3 = [];
        const l3 = [];
        for (const [e3, c3] of [0, n3, 1 - n3, 1].entries())
          for (const i4 of [0, t2.topV])
            a3.push(t2.backdropPoint(c3, i4)), s3.push(c3, i4), l3.push(0 === e3 || 3 === e3 ? 0 : 1);
        for (let t3 = 0; t3 < 6; t3 += 2)
          o3.push(t3, t3 + 2, t3 + 3, t3, t3 + 3, t3 + 1);
        e2("Backdrop", Cc(a3, s3, o3, l3), this.textures.get("backdrop"), -101);
      } else
        e2("Backdrop", Cc([t2.backdropPoint(0, 0), t2.backdropPoint(1, 0), t2.backdropPoint(1, t2.topV), t2.backdropPoint(0, t2.topV)], [0, 0, 1, 0, 1, t2.topV, 0, t2.topV], i2), this.textures.get("backdrop"), -101);
      const a2 = (1 / t2.widthScale - 1) / 2;
      e2("Road", Cc([t2.roadPoint(-a2, 0), t2.roadPoint(1 + a2, 0), t2.roadPoint(1 + a2, 1), t2.roadPoint(-a2, 1)], [-a2, 0, 1 + a2, 0, 1 + a2, 1, -a2, 1], i2), this.textures.get("road"), -90);
      const s2 = this.data.sand.sand;
      this.fieldTexture || (this.fieldPixels = new Uint8Array(s2.width * s2.height * 4), this.fieldTexture = new Ea(this.fieldPixels, s2.width, s2.height, ee), this.fieldTexture.colorSpace = ze, this.fieldTexture.magFilter = kt, this.fieldTexture.minFilter = kt, this.fieldTexture.generateMipmaps = false);
      const o2 = [], l2 = [], c2 = [];
      for (const [h2, d2] of wc.entries()) {
        const e3 = (d2[0] - 125) / 1177;
        for (const i3 of [2, 1]) {
          const n3 = (1037 - d2[i3]) / 826.5;
          o2.push(t2.paintingPoint(e3, n3));
          l2.push(e3, n3);
        }
        if (h2) {
          const t3 = 2 * (h2 - 1);
          c2.push(t3, t3 + 2, t3 + 3, t3, t3 + 3, t3 + 1);
        }
      }
      this.fieldMaterial = e2("SandPainting", Cc(o2, l2, c2), this.fieldTexture, -80, true);
      this.fieldMaterial.uniforms.fieldSize.value = { x: s2.width, y: s2.height };
    }
    async prefab(t2, e2, i2) {
      const n2 = new ea(), r2 = /* @__PURE__ */ new Map();
      for (const a2 of t2) {
        const t3 = new ea();
        t3.name = a2.name;
        t3.position.copy(a2.position);
        t3.quaternion.set(a2.rotation.x, a2.rotation.y, a2.rotation.z, a2.rotation.w);
        t3.scale.copy(a2.scale);
        r2.set(a2.id, t3);
      }
      return await Promise.all(t2.map(async (t3) => {
        const a2 = r2.get(t3.id);
        if ((r2.get(t3.parent) ?? n2).add(a2), !t3.material || !t3.model && !t3.primitive)
          return;
        const s2 = t3.material.name + e2;
        this.materialCache.has(s2) || this.materialCache.set(s2, (async function(t4, e3, i3, n3) {
          if (t4.name.includes("Shadow") || t4.name.includes("Arrow")) {
            const e4 = await n3.texture(t4.textures._MainTex ?? t4.textures._BaseMap);
            return new dr({ map: e4, transparent: true, opacity: t4.name.includes("Shadow") ? t4.properties._Color?.a ?? 0.45 : 1, depthWrite: false, side: 2, polygonOffset: true, polygonOffsetFactor: -1 });
          }
          const r3 = (function(t5, e4) {
            const i4 = parseInt(e4.replace("#", ""), 16), n4 = cc({ r: (i4 >> 16 & 255) / 255, g: (i4 >> 8 & 255) / 255, b: (255 & i4) / 255 });
            let r4 = t5[0], a4 = 1 / 0;
            for (const s4 of t5) {
              const t6 = cc(s4.properties._MainColor), e5 = 2 * Math.min(Math.abs(n4.h - t6.h), 1 - Math.abs(n4.h - t6.h)), i5 = 16 * n4.s * t6.s * e5 * e5 + (n4.s - t6.s) ** 2 + 0.75 * (n4.v - t6.v) ** 2;
              i5 < a4 && (a4 = i5, r4 = s4);
            }
            return r4;
          })(i3.materials.carPalette, e3), a3 = r3.properties, [s3, o3] = await Promise.all([n3.texture(t4.textures._MainTex), n3.texture(t4.textures._Tex_SAMG, false)]), l3 = i3.lighting, c2 = l3.main.rotation, h2 = new fi(0, 0, -1).applyQuaternion(new pi(c2.x, c2.y, c2.z, c2.w));
          h2.z *= -1;
          const d2 = Array.from({ length: 9 }, (t5, e4) => new fi(l3.ambientProbe[e4], l3.ambientProbe[9 + e4], l3.ambientProbe[18 + e4])), u2 = (t5, e4) => {
            const i4 = a3[t5];
            return i4 ? new or(i4.r, i4.g, i4.b).convertSRGBToLinear() : new or(e4);
          };
          return new Xr({ side: 2, uniforms: { map: { value: s3 }, mask: { value: o3 }, paint: { value: new or(e3) }, lightDirection: { value: h2.normalize() }, lightColor: { value: new or(l3.main.color.r, l3.main.color.g, l3.main.color.b).convertSRGBToLinear().multiplyScalar(l3.main.intensity) }, lightIntensity: { value: l3.main.intensity }, ambientSH: { value: d2 }, specularMain: { value: u2("_SpecularColorMain", "#ffffff") }, specularOther: { value: u2("_SpecularColorOther", "#eeeeee") }, shadowColor: { value: u2("_ShadowColor", "#444444") }, whiteTint: { value: a3._WihteTint ?? 0.5 }, ao: { value: a3._AoValue ?? 0.6 }, shininessMain: { value: a3._Shininess_Main ?? 0.3 }, shininessOther: { value: a3._Shininess_Other ?? 0.33 }, bottom: { value: a3._BottomColorValue ?? 0.424 }, bottomSide: { value: a3._BottomSideColorValue ?? 0.193 }, emission: { value: a3._EmissiveValue ?? 0.58 }, glassTint: { value: a3._GlassTint ?? 0.3 }, glassValue: { value: a3._GlassTintValue ?? 2 } }, vertexShader: "attribute vec4 color;varying vec2 vUv;varying vec4 vColor;varying vec3 vNormal;varying vec3 vWorld;\n      void main(){vUv=uv;vColor=color;vec4 world=modelMatrix*vec4(position,1.);vWorld=world.xyz;vNormal=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*world;}", fragmentShader: "varying vec2 vUv;varying vec4 vColor;varying vec3 vNormal;varying vec3 vWorld;\n      uniform sampler2D map,mask;uniform vec3 paint,lightDirection,lightColor,ambientSH[9],specularMain,specularOther,shadowColor;\n      uniform float lightIntensity,whiteTint,ao,shininessMain,shininessOther,bottom,bottomSide,emission,glassTint,glassValue;\n      vec3 indirect(vec3 n){n.z=-n.z;return max(vec3(0.),ambientSH[0]*.2820947918+ambientSH[1]*(.4886025119*n.y)+ambientSH[2]*(.4886025119*n.z)+ambientSH[3]*(.4886025119*n.x)+ambientSH[4]*(1.0925484306*n.x*n.y)+ambientSH[5]*(1.0925484306*n.y*n.z)+ambientSH[6]*(.3153915653*(3.*n.z*n.z-1.))+ambientSH[7]*(1.0925484306*n.x*n.z)+ambientSH[8]*(.5462742153*(n.x*n.x-n.y*n.y)));}\n      void main(){vec4 m=texture2D(mask,vUv),base=texture2D(map,vUv);vec3 n=normalize(vNormal),viewDir=normalize(cameraPosition-vWorld),halfDir=normalize(viewDir+lightDirection);\n      float whiten=step(.51,m.b)*step(m.b,.64)*whiteTint,pm=clamp(whiten+step(.89,m.b),0.,1.),ndh=dot(halfDir,n),h=max(ndh,0.),ndl=max(dot(n,lightDirection),0.);\n      vec3 rgb=clamp(base.rgb+whiten,0.,1.);float occ=mix(1.,m.g,ao),other=pow(h,shininessOther*128.)*m.a*m.r;\n      vec3 bakedGI=indirect(n),diffuse=mix(base.rgb,rgb*paint,pm);vec3 lit=(mix(specularOther,specularMain,pm)*mix(other,pow(h,shininessMain*128.),m.b)*lightColor+(lightColor*ndl+bakedGI/3.)*diffuse)*occ;\n      lit=mix(shadowColor*rgb,lit,clamp(lightColor.r*ndl+(1.-pm),0.,1.));\n      float ambient=max(bakedGI.r,max(bakedGI.g,bakedGI.b))/3.;float level=clamp((lightIntensity*ndl+ambient)/max(lightIntensity+ambient,.001),0.,1.),shade=mix(.28,.90,level),highlight=.35*clamp(pow(h,shininessMain*128.),0.,1.);\n      lit=mix(lit,paint*rgb*mix(shade,1.,highlight)*occ,pm);\n      vec3 emissive=base.rgb*emission;lit=mix(lit,vec3(dot(emissive,vec3(.2126729,.7151522,.072175))),base.a);\n      vec3 tinted=paint*rgb;float glass=1.-m.a;lit=mix(lit,mix(vec3(dot(tinted,vec3(.2126729,.7151522,.072175))),tinted,glassTint)*glassValue*glass*glass,glass);\n      vec3 inner=mix(paint*bottom,mix(paint*ndh,paint,bottomSide),vColor.r);\n      gl_FragColor=vec4(mix(inner,lit,vColor.a),1.);\n      #include <colorspace_fragment>\n    }" });
        })(t3.material, e2, this.assets, this.loader));
        const [o2, l2] = await Promise.all([t3.model ? this.loader.model(t3.model) : Promise.resolve([new Da(1, 1)]), this.materialCache.get(s2)]);
        for (const e3 of o2) {
          const n3 = new Br(e3, l2);
          n3.userData.vehicleId = i2;
          n3.name = t3.name;
          n3.renderOrder = t3.material.name.includes("Shadow") ? 1 : 2;
          a2.add(n3);
        }
      })), n2;
    }
    async createCar(t2, e2, i2, n2) {
      const r2 = this.data.sand.allocation, a2 = "fixed-colors" === r2?.mode ? r2.palette : void 0, s2 = this.assets.vehicles[e2], o2 = 0 === i2 && "fixed-colors" === r2?.mode ? "#9b9b9b" : a2?.[i2] ?? this.data.sand.sand.colors[i2] ?? "#ffffff", [l2, c2, h2] = await Promise.all([this.prefab(s2.closed, clayColor(o2), t2), this.prefab(s2.open, clayColor(o2), t2), this.prefab(s2.arrow, clayColor(o2), t2)]);
      if (n2 !== this.generation)
        return Pc(l2, false), Pc(c2, false), void Pc(h2, false);
      const d2 = s2.arrowTransform, u2 = h2.children[0];
      u2.position.fromArray(d2.position);
      u2.scale.fromArray(d2.scale);
      u2.rotation.set(...d2.euler.map((t3) => t3 * Math.PI / 180));
      const p2 = new ea(), f3 = new ea();
      p2.userData.vehicleId = t2;
      p2.add(f3);
      f3.add(l2, c2, h2);
      c2.visible = false;
      const m2 = new VoxelPile(s2.fill.size), g2 = new Br(m2.geometry, new Xr({ side: 2, uniforms: { paint: { value: new or(clayColor(o2)) } }, vertexShader: "varying vec3 vLocal;varying vec3 vNormal;void main(){vLocal=position;vNormal=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "uniform vec3 paint;varying vec3 vLocal;varying vec3 vNormal;void main(){vec3 grid=vLocal*48.;float noise=fract(sin(dot(floor(grid),vec3(127.1,311.7,74.7)))*43758.5453);\n    vec3 fw=fwidth(grid);float detail=clamp(2.-max(fw.x,max(fw.y,fw.z)),0.,1.);float grain=mix(.89,mix(.78,1.,noise),detail);\n    float light=.3+.7*max(dot(normalize(vNormal),normalize(vec3(-.6,1.,.45))),0.);gl_FragColor=vec4(paint*.96*light*grain,1.);\n    #include <colorspace_fragment>\n    }" }));
      g2.scale.setScalar(s2.fill.size.x);
      g2.position.copy(s2.fill.position);
      g2.position.y -= s2.fill.size.y / 2;
      g2.renderOrder = 3;
      c2.add(g2);
      const v2 = document.createElement("div");
      v2.className = "sand-load-label";
      const x2 = document.createElement("span"), y2 = document.createElement("canvas");
      y2.width = y2.height = 1;
      y2.setAttribute("aria-label", "\u6EE1\u8F7D");
      y2.style.cssText = "position:absolute;width:44.528%;height:56.508%;";
      y2.hidden = true;
      v2.append(x2, y2);
      v2.hidden = true;
      this.labels.append(v2);
      this.vehicleRoot.add(p2);
      this.cars.set(t2, { root: p2, animated: f3, closed: l2, open: c2, arrow: h2, pile: m2, pileMesh: g2, source: s2, label: v2, percent: x2, check: y2, checkCutoff: -1, state: "parked", fullAt: -1, appearanceDelay: (Math.imul(t2 + 1, 1103515245) >>> 0) % 1e3 / 1e3 * 0.2 });
    }
    render(t2, e2 = {}) {
      this.runtime = t2;
      const i2 = e2.deltaSeconds ?? 0;
      this.lastPlayback = false !== e2.playbackEnabled;
      this.audio.setPlaybackActive(this.lastPlayback);
      this.configuredRuntime !== t2 && (t2.setLayout(this.layout.runtimeLayout), this.configuredRuntime = t2, this.fieldRevision = -1);
      this.lastPlayback && (this.elapsed += i2);
      const n2 = "editor" !== this.options.mode || this.lastPlayback ? t2.openingProgress : 1;
      this.fieldMaterial && (this.fieldMaterial.uniforms.opening.value = n2);
      const r2 = t2.openingElapsed, a2 = "failed" === t2.status ? 0 : n2 < 1 ? r2 < 1.15 ? Math.round((s2 = Math.min(1, r2 / 0.5)) * s2 * (3 - 2 * s2) * 396) : 0 : t2.engine.particles.length;
      var s2;
      this.audio.update(a2, i2);
      for (const h2 of t2.drainEvents())
        this.lastPlayback && this.event(h2);
      this.ready && (this.updateField(t2), this.updateCars(t2, n2), this.updateFlights(t2), this.particles?.update(this.lastPlayback ? i2 : 0, this.layout.camera));
      const o2 = this.projectWorld(this.layout.roadPoint(0.5, 1 - 131 / 176));
      this.counterLabel.style.left = `${o2.x}px`;
      this.counterLabel.style.top = `${o2.y}px`;
      const l2 = 1404 / 1086 * this.getUiScale(), c2 = 1.6 * l2;
      this.counterLabel.style.fontSize = 33 * l2 + "px";
      this.counterLabel.style.textShadow = "none";
      this.counterLabel.textContent = `${t2.engine.occupied}/${t2.slotCapacity}`;
      this.updateLogo();
      this.updateTip(this.lastPlayback ? i2 : 0);
      this.introPending && n2 >= 1 && (this.introPending = false, this.introElapsed = 0, this.intro.hidden = false, this.intro.classList.remove("pixel-showtime-active"), this.intro.classList.add("pixel-showtime-active"));
      this.renderer.render(this.scene, this.layout.camera);
      this.renderSpotlight();
    }
    updateField(t2) {
      const e2 = t2.engine.field;
      if (e2.revision !== this.fieldRevision && this.fieldTexture) {
        this.fieldRevision = e2.revision;
        for (let t3 = 0; t3 < e2.height; t3++)
          for (let i2 = 0; i2 < e2.width; i2++) {
            const n2 = t3 * e2.width + i2, r2 = 4 * ((e2.height - 1 - t3) * e2.width + i2), a2 = this.colors.get(e2.rawCells[n2]);
            if (1 === e2.states[n2] && a2) {
              if (this.displayPalette) {
                const t4 = 3 * e2.display[n2];
                this.fieldPixels[r2] = this.displayPalette.rgb[t4];
                this.fieldPixels[r2 + 1] = this.displayPalette.rgb[t4 + 1];
                this.fieldPixels[r2 + 2] = this.displayPalette.rgb[t4 + 2];
              } else {
                const t4 = e2.brightness[n2];
                this.fieldPixels[r2] = Ac(a2.r, t4);
                this.fieldPixels[r2 + 1] = Ac(a2.g, t4);
                this.fieldPixels[r2 + 2] = Ac(a2.b, t4);
              }
              this.fieldPixels[r2 + 3] = 255;
            } else
              this.fieldPixels[r2 + 3] = 0;
          }
        this.fieldTexture.needsUpdate = true;
      }
    }
    updateCars(t2, e2) {
      for (const i2 of t2.vehicles) {
        const n2 = this.cars.get(i2.data.id), r2 = t2.engine.carMap.get(i2.data.id);
        if (!n2 || !r2)
          continue;
        const a2 = "parked" !== r2.state && "entering" !== r2.state;
        if (n2.state = r2.state, n2.closed.visible = !a2, n2.open.visible = a2, n2.arrow.visible = !a2, n2.root.visible = "portal" !== r2.state && "done" !== r2.state, n2.root.position.copy(i2.position), n2.root.rotation.y = i2.rotationY * Math.PI / 180, n2.root.scale.setScalar(a2 ? 1 : this.layout.parkingScale), n2.animated.position.set(0, 0, 0), n2.animated.rotation.set(0, 0, 0), n2.animated.scale.setScalar(1), e2 < 1 && !a2) {
          const e3 = t2.openingElapsed - n2.appearanceDelay;
          n2.animated.visible = e3 >= 0;
          ac(n2.animated, this.assets.animations.appear, Math.max(0, e3));
        } else
          n2.animated.visible = true;
        if (n2.hit) {
          const t3 = this.assets.animations[n2.hit.clip], e3 = this.elapsed - n2.hit.startedAt;
          ac(n2.animated, t3, e3);
          e3 >= t3.m_AnimationClipSettings.m_StopTime && (n2.hit = void 0);
        }
        const s2 = r2.filled + r2.inFlight, o2 = r2.capacity > 0 ? s2 / r2.capacity : 0;
        if (n2.pile.update(o2), n2.pileMesh.visible = r2.capacity > 0 && s2 > 0, n2.root.updateMatrixWorld(true), n2.label.hidden = !a2 || !n2.root.visible, !n2.label.hidden) {
          const t3 = "car" === i2.data.loadType ? 0.4 : "minibus" === i2.data.loadType ? 0.5 : 0.55, e3 = new fi(0, Math.cos(55 * Math.PI / 180), Math.sin(55 * Math.PI / 180)), a3 = Math.abs(e3.y) * t3 / 2 + 0.25 * Math.abs(e3.z), s3 = new fi(i2.position.x, i2.position.y + t3 / 2, i2.position.z).addScaledVector(e3, -(a3 - 0.06)), l3 = this.projectWorld(s3), c3 = this.height / (this.layout.camera.top - this.layout.camera.bottom) * 17 / 2160;
          n2.label.style.left = `${l3.x}px`;
          n2.label.style.top = `${l3.y + 3.5 * Nl(this.width, this.height)}px`;
          n2.label.style.width = 82 * c3 + "px";
          n2.label.style.height = 44 * c3 + "px";
          n2.percent.style.fontSize = 27.2 * c3 + "px";
          n2.percent.style.textShadow = "none";
          const h2 = r2.capacity > 0 && r2.filled === r2.capacity;
          if (n2.percent.hidden = h2, n2.check.hidden = !h2, n2.percent.textContent = r2.capacity > 0 ? `${Math.floor(100 * o2)}%` : "\u2014", h2 && this.tickPixels) {
            const t4 = 1 - 0.7 * (1 - (1 - Math.min(1, Math.max(0, (this.elapsed - n2.fullAt) / (this.assets.vfxProfile.Car_MoveAwayBoardingAreaCheckTime ?? 0.2)))) ** 2);
            if (t4 !== n2.checkCutoff) {
              n2.checkCutoff = t4;
              const e4 = new ImageData(new Uint8ClampedArray(this.tickPixels.data), this.tickPixels.width, this.tickPixels.height);
              Rc(e4.data, t4);
              n2.check.width = e4.width;
              n2.check.height = e4.height;
              n2.check.getContext("2d").putImageData(e4, 0, 0);
            }
          }
        }
        const l2 = this.effectAnchor(n2, "dispatch");
        this.particles?.moveEmitter(i2.data.id, l2.position, i2.rotationY, "entering" === r2.state, l2.scale);
        const c2 = this.effectAnchor(n2, "full");
        this.particles?.moveEmitter(i2.data.id, c2.position, i2.rotationY, n2.root.visible, c2.scale, "full");
      }
    }
    updateFlights(t2) {
      const e2 = t2.engine.particles, i2 = e2.filter((t3) => t3.delay <= 0).length;
      if (i2 > this.flightCapacity && (this.flightCapacity = Math.max(i2, Math.ceil(1.5 * this.flightCapacity), 256), this.flightGeometry.dispose(), this.flightGeometry = new Tr(), this.flightGeometry.setAttribute("position", new xr(new Float32Array(18 * this.flightCapacity), 3).setUsage($e)), this.flightGeometry.setAttribute("color", new xr(new Float32Array(18 * this.flightCapacity), 3).setUsage($e)), this.flightMesh.geometry = this.flightGeometry), this.flightGeometry.setDrawRange(0, 6 * i2), !i2)
        return;
      const n2 = this.flightGeometry.attributes.position.array, r2 = this.flightGeometry.attributes.color.array, a2 = t2.engine.field, s2 = this.layout.paintingPoint(1, 0).distanceTo(this.layout.paintingPoint(0, 0)) / a2.width * 0.65, o2 = new fi(s2, 0, 0), l2 = new fi(0, Math.cos(55 * Math.PI / 180) * s2, Math.sin(55 * Math.PI / 180) * s2);
      let c2 = 0;
      for (const h2 of e2) {
        if (h2.delay > 0)
          continue;
        const e3 = this.cars.get(h2.carId);
        if (!e3)
          continue;
        const i3 = t2.engine.settings, s3 = this.layout.paintingPoint((h2.x - i3.SandLeft) / (i3.CellSize * a2.width), (h2.y - i3.SandBottom) / (i3.CellSize * a2.height)), d2 = e3.source.fill;
        let u2 = h2.jitterY / 27.5 * d2.size.x * 0.15, p2 = h2.jitterX / 27.5 * d2.size.z * 0.15;
        const f3 = Math.hypot(u2, p2), m2 = 0.65 * e3.pile.footprintRadius;
        f3 > m2 && (u2 *= m2 / f3, p2 *= m2 / f3);
        const g2 = new fi(u2, e3.pile.surfaceHeight(u2, p2), p2).add(new fi(d2.position.x, d2.position.y - d2.size.y / 2, d2.position.z));
        e3.root.localToWorld(g2);
        g2.z *= -1;
        s3.lerp(g2, Math.min(1, h2.elapsed / h2.duration));
        const v2 = this.colors.get(h2.color) ?? new or(1, 1, 1), x2 = this.displayPalette ? new or().fromArray(this.displayPalette.linear, 3 * h2.display) : new or(Ac(v2.r, h2.brightness) / 255, Ac(v2.g, h2.brightness) / 255, Ac(v2.b, h2.brightness) / 255).convertSRGBToLinear();
        for (const [t3, a3] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]])
          Tc.copy(s3).addScaledVector(o2, t3).addScaledVector(l2, a3), n2.set(Tc.toArray(), c2), r2.set(x2.toArray(), c2), c2 += 3;
      }
      this.flightGeometry.attributes.position.needsUpdate = true;
      this.flightGeometry.attributes.color.needsUpdate = true;
    }
    event(t2) {
      ["click", "dispatch", "collision", "full", "won", "failed"].includes(t2.type) && this.audio.play(t2.type);
      const e2 = void 0 === t2.vehicleId ? void 0 : this.cars.get(t2.vehicleId);
      if ("click" === t2.type && e2 && "noSlot" !== e2.hit?.clip && (e2.hit = void 0), "collision" === t2.type) {
        const e3 = this.cars.get(t2.blockerVehicleId ?? -1), i2 = this.runtime?.getVehicleById(t2.blockerVehicleId ?? -1);
        if (!t2.collisionEffect || "parked" !== i2?.status)
          return;
        e3 && t2.hitClip && !i2.motion && (e3.hit = { clip: t2.hitClip, startedAt: this.elapsed - (t2.animationElapsed ?? 0) });
      }
      if ("full" === t2.type && e2 && (e2.fullAt = this.elapsed), e2 && ["dispatch", "collision", "full"].includes(t2.type)) {
        const i2 = this.effectAnchor(e2, t2.type), n2 = "collision" === t2.type && t2.position ? new fi(t2.position.x, 0.5, t2.position.z) : i2.position;
        this.particles?.play(t2.type, n2, t2.vehicleId, "collision" === t2.type ? 0 : t2.rotationY ?? 180 * e2.root.rotation.y / Math.PI, "collision" === t2.type ? 1 : i2.scale);
      }
    }
    effectAnchor(t2, e2) {
      const i2 = t2.source.effectAnchors?.[e2], n2 = t2.root.scale.x * (i2?.scale.x ?? 1);
      return { position: new fi(i2?.position.x ?? 0, i2?.position.y ?? 0, i2?.position.z ?? 0).multiply(t2.root.scale).applyQuaternion(t2.root.quaternion).add(t2.root.position), scale: n2 };
    }
    resize() {
      const t2 = Math.max(1, this.root.clientWidth || window.innerWidth), e2 = Math.max(1, this.root.clientHeight || window.innerHeight);
      this.width = "fixed-portrait" === this.layoutMode ? Math.min(t2, 0.5625 * e2) : t2;
      this.height = e2;
      this.stageHost.style.width = `${this.width}px`;
      this.stageHost.style.height = `${this.height}px`;
      const i2 = Math.max(1e-3, Math.min(this.width / 1080, this.height / 2160));
      this.intro.style.setProperty("--pixel-ui-scale", String(i2));
      this.intro.style.width = this.width / i2 + "px";
      this.intro.style.height = this.height / i2 + "px";
      this.renderer.setSize(this.width, this.height, false);
      this.layout.resize(this.width, this.height);
      this.rebuildStatic();
      this.runtime && this.runtime.setLayout(this.layout.runtimeLayout);
      this.options.onInvalidate?.();
    }
    setLayoutMode(t2) {
      this.layoutMode = t2;
      this.resize();
    }
    getViewportRect(t2 = void 0) {
      const e2 = this.renderer.domElement.getBoundingClientRect(), i2 = t2?.getBoundingClientRect();
      return { left: e2.left - (i2?.left ?? 0), top: e2.top - (i2?.top ?? 0), width: e2.width, height: e2.height };
    }
    getViewportSize() {
      return { width: this.width, height: this.height };
    }
    getUiScale() {
      return Math.min(this.width / 1080, this.height / 2160);
    }
    projectWorld(t2) {
      const e2 = new fi(t2.x, t2.y, -t2.z).project(this.layout.camera);
      return { x: (e2.x + 1) / 2 * this.width, y: (1 - e2.y) / 2 * this.height };
    }
    groundPointFromClient(t2, e2) {
      const i2 = this.getViewportRect();
      return this.layout.viewportToGround((t2 - i2.left) / i2.width, 1 - (e2 - i2.top) / i2.height);
    }
    getVehicleScreenPoint(t2) {
      const e2 = this.cars.get(t2);
      if (!e2 || !e2.root.visible)
        return null;
      const i2 = this.projectWorld(e2.root.position), n2 = this.getViewportRect();
      return { x: i2.x + n2.left, y: i2.y + n2.top };
    }
    pickVehicleId(t2, e2) {
      const i2 = this.getViewportRect();
      this.ray.setFromCamera(new ui((t2 - i2.left) / i2.width * 2 - 1, 1 - (e2 - i2.top) / i2.height * 2), this.layout.camera);
      let n2 = 1 / 0, r2 = null;
      for (const a2 of this.runtime?.vehicles ?? []) {
        const t3 = this.cars.get(a2.data.id);
        if (!t3?.root.visible || !t3.animated.visible)
          continue;
        const e3 = "car" === a2.data.loadType ? 1 : "minibus" === a2.data.loadType ? 1.2 : 1.6, i3 = "car" === a2.data.loadType ? 0.4 : "minibus" === a2.data.loadType ? 0.5 : 0.55;
        t3.root.updateMatrixWorld(true);
        const s2 = this.ray.ray.clone().applyMatrix4(new mn().copy(t3.root.matrixWorld).invert()).intersectBox(new Vi(new fi(-0.25, 0, -e3 / 2), new fi(0.25, i3, e3 / 2)), new fi());
        if (!s2)
          continue;
        const o2 = s2.applyMatrix4(t3.root.matrixWorld).distanceTo(this.ray.ray.origin);
        o2 < n2 && (n2 = o2, r2 = "parked" === t3.state ? a2.data.id : null);
      }
      return r2;
    }
    hasLoadedCoreAssets() {
      return this.ready;
    }
    handleVehicleTapResult(t2, e2) {
      const i2 = this.cars.get(t2);
      i2 && "invalid" !== e2.reason && (i2.hit = void 0);
      "no_slot" === e2.reason && (i2 && (i2.hit = { clip: "noSlot", startedAt: this.elapsed }), this.tipState = { id: t2, elapsed: 0 });
    }
    updateLogo() {
      this.logo.hidden = true;
      this.logo.removeAttribute("src");
    }
    updateTip(t2) {
      const e2 = this.tipState, i2 = e2 ? this.runtime?.getVehicleById(e2.id) : null;
      if (!e2 || !i2)
        return void (this.fullTip.hidden = true);
      e2.elapsed += t2;
      const n2 = this.assets.animations.slotsFullTip;
      if (e2.elapsed >= n2.m_AnimationClipSettings.m_StopTime)
        return this.tipState = null, void (this.fullTip.hidden = true);
      const r2 = "car" === i2.data.loadType ? 1 : "minibus" === i2.data.loadType ? 1.2 : 1.6, a2 = i2.rotationY * Math.PI / 180, s2 = (Math.abs(Math.cos(a2)) * r2 + 0.5 * Math.abs(Math.sin(a2))) / 2 * this.layout.parkingScale, o2 = this.projectWorld({ x: i2.position.x, y: i2.position.y + ("car" === i2.data.loadType ? 0.2 : "minibus" === i2.data.loadType ? 0.25 : 0.275) * this.layout.parkingScale, z: i2.position.z + s2 + 0.46 }), l2 = 8.5 * this.getUiScale() / this.layout.camera.top, c2 = rc(n2.m_ScaleCurves[0].curve, e2.elapsed, "x"), h2 = n2.m_FloatCurves, d2 = rc(h2.find((t3) => "m_AnchoredPosition.y" === t3.attribute).curve, e2.elapsed), u2 = rc(h2.find((t3) => "m_Alpha" === t3.attribute).curve, e2.elapsed), p2 = "Slots Full";
      this.fullTipText.textContent = p2;
      this.tipMeasure.font = 30 * l2 + "px SandTip,Arial,sans-serif";
      const f3 = this.tipMeasure.measureText(p2), m2 = Math.max(f3.width, (f3.actualBoundingBoxLeft ?? 0) + (f3.actualBoundingBoxRight ?? 0)), g2 = (f3.actualBoundingBoxAscent ?? 0) + (f3.actualBoundingBoxDescent ?? 0), v2 = 30 * l2 * Math.min(1, 158 * l2 / Math.max(m2, 1), 38 * l2 / Math.max(g2, 1));
      this.fullTip.hidden = false;
      this.fullTip.style.setProperty("--sand-tip-image", `url("${ec(this.assets.textures.slotsFullBackground)}")`);
      this.fullTip.style.setProperty("--sand-tip-scale", String(l2));
      this.fullTip.style.padding = `0 ${15 * l2}px`;
      this.fullTip.style.left = `${o2.x}px`;
      this.fullTip.style.top = o2.y - d2 * l2 + "px";
      this.fullTip.style.width = 190 * l2 + "px";
      this.fullTip.style.height = 50 * l2 + "px";
      this.fullTip.style.fontSize = `${v2}px`;
      this.fullTip.style.transform = `translate(-50%,-50%) scale(${c2})`;
      this.fullTip.style.opacity = String(u2);
      this.fullTipText.style.opacity = String(rc(h2.find((t3) => "m_Color.a" === t3.attribute).curve, e2.elapsed));
    }
    setGuideSpotlightTargets(t2, e2 = []) {
      this.spotlightId = t2;
      this.stageHost.classList.toggle("scene-guide-spotlight-active", null !== t2);
    }
    renderSpotlight() {
      const t2 = null === this.spotlightId ? null : this.cars.get(this.spotlightId)?.root;
      if (!t2?.visible)
        return;
      const e2 = /* @__PURE__ */ new Map();
      t2.traverse((t3) => {
        e2.set(t3, t3.layers.mask);
        t3.layers.set(1);
      });
      const i2 = this.layout.camera.layers.mask, n2 = this.scene.background;
      this.renderer.autoClear = false;
      this.renderer.render(this.dimScene, this.dimCamera);
      this.layout.camera.layers.set(1);
      this.scene.background = null;
      this.renderer.render(this.scene, this.layout.camera);
      this.scene.background = n2;
      this.layout.camera.layers.mask = i2;
      this.renderer.autoClear = true;
      for (const [r2, a2] of e2)
        r2.layers.mask = a2;
    }
    playPixelLevelIntro() {
      this.introPending = true;
    }
    playClearedSound() {
    }
    playFailDialogSound() {
    }
    unlockAudio() {
      return this.audio.unlock();
    }
    requestBgmStart() {
      this.audio.requestBgmStart();
    }
    stopBgm() {
      this.audio.stopBgm();
    }
    setAudioMuted(t2) {
      this.audio.setMuted(t2);
    }
    stopAllAudio() {
      this.audio.stopAll();
    }
    getDebugSnapshot() {
      return { mode: "sand", ready: this.ready, error: this.loadingError, unityHead: this.assets?.source.unityHead, viewport: this.getViewportSize(), vehicleCount: this.cars.size, fieldRevision: this.fieldRevision, opening: this.runtime?.openingProgress, spotlightVehicleId: this.spotlightId, audio: this.audio.getDebugSnapshot(), renderer: this.renderer.info.render };
    }
    getVehicleRenderDebug(t2) {
      const e2 = this.cars.get(t2);
      return e2 ? { state: e2.state, visible: e2.root.visible, position: e2.root.position.toArray(), rotationY: 180 * e2.root.rotation.y / Math.PI, scale: e2.root.scale.toArray(), open: e2.open.visible, pileRatio: e2.pile.ratio, pileVolumeRatio: e2.pile.volumeRatio, pilePeakHeight: e2.pile.peakHeight } : null;
    }
    destroy() {
      this.generation++;
      this.audio.destroy();
      this.particles?.destroy();
      Pc(this.staticRoot);
      for (const t2 of this.cars.values())
        t2.pile.geometry.dispose();
      Pc(this.vehicleRoot, false);
      Pc(this.dimScene);
      this.loader.destroy();
      this.fieldTexture?.dispose();
      this.flightGeometry.dispose();
      this.flightMesh.material.dispose();
      this.renderer.dispose();
      this.root.remove();
    }
  };
  function Nl(width, height) {
    return Math.max(1e-4, Math.min(Math.max(1, width) / 390, Math.max(1, height) / 844));
  }

  // projects/sandy-bus/src/model/VehiclePaths.ts
  var clamp = (value) => Math.max(0, Math.min(1, value));
  var copy = (v2) => ({ ...v2 });
  var distance = (a2, b2) => Math.hypot(a2.x - b2.x, a2.y - b2.y, a2.z - b2.z);
  var mix = (a2, b2, t2) => ({ x: a2.x + (b2.x - a2.x) * t2, y: a2.y + (b2.y - a2.y) * t2, z: a2.z + (b2.z - a2.z) * t2 });
  var direction = (degrees) => ({ x: Math.sin(degrees * Math.PI / 180), z: Math.cos(degrees * Math.PI / 180) });
  var bodyLength = (weight) => weight === 4 ? 1 : weight === 6 ? 1.2 : 1.6;
  var DEFAULT_SPEED = [[3.353581, 10.552476, 0.059079543, 0], [9.49, 10.552476, 0, 744.73535], [9.5, 18, 744.73535, 0], [21.996567, 18, 0, 699.984], [22.006567, 25, 699.984, 0], [32.118782, 25, 0, 0]].map(([time, value, inSlope, outSlope]) => ({ time, value, inSlope, outSlope }));
  var DEFAULT_EASING = [{ time: 0, value: 0, inSlope: 0.076569915, outSlope: 0.076569915 }, { time: 0.41392598, value: 0.50033474, inSlope: 1.3968678, outSlope: 1.3968678, weightedMode: 3, inWeight: 0.36288247, outWeight: 0.347144 }, { time: 1, value: 1, inSlope: 0.5312228, outSlope: 0.2499523, weightedMode: 3, inWeight: 0.3667438, outWeight: 0 }];
  function sampleCurve(time, keys) {
    if (time <= keys[0].time)
      return keys[0].value;
    if (time >= keys.at(-1).time)
      return keys.at(-1).value;
    const right = keys.findIndex((key) => key.time >= time), a2 = keys[right - 1], b2 = keys[right], span = b2.time - a2.time;
    const out = (a2.weightedMode ?? 0) & 2 ? a2.outWeight ?? 1 / 3 : 1 / 3, into = (b2.weightedMode ?? 0) & 1 ? b2.inWeight ?? 1 / 3 : 1 / 3;
    const cubic = (p2, q, r2, s2, t2) => (1 - t2) ** 3 * p2 + 3 * (1 - t2) ** 2 * t2 * q + 3 * (1 - t2) * t2 * t2 * r2 + t2 ** 3 * s2;
    let low = 0, high = 1;
    for (let i2 = 0; i2 < 22; i2++) {
      const mid = (low + high) / 2;
      if (cubic(a2.time, a2.time + span * out, b2.time - span * into, b2.time, mid) < time)
        low = mid;
      else
        high = mid;
    }
    return cubic(a2.value, a2.value + a2.outSlope * span * out, b2.value - b2.inSlope * span * into, b2.value, (low + high) / 2);
  }
  function motion(points, kind, duration) {
    const lengths = [0];
    for (let i2 = 1; i2 < points.length; i2++)
      lengths.push(lengths[i2 - 1] + distance(points[i2 - 1], points[i2]));
    const length = lengths.at(-1);
    return { kind, points, lengths, length, elapsed: 0, duration: duration ?? length / Math.max(0.01, sampleCurve(length, DEFAULT_SPEED)) };
  }
  function pathPoint(path, progress) {
    const target = clamp(progress) * path.length;
    for (let i2 = 1; i2 < path.points.length; i2++)
      if (target <= path.lengths[i2]) {
        const span = path.lengths[i2] - path.lengths[i2 - 1];
        return mix(path.points[i2 - 1], path.points[i2], span > 0 ? (target - path.lengths[i2 - 1]) / span : 1);
      }
    return copy(path.points.at(-1));
  }
  function routeToTrack(car, parking, entry, bounds) {
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity, longest = 0;
    for (const body of parking) {
      const f3 = direction(body.heading), length = bodyLength(body.weight);
      longest = Math.max(longest, length);
      const x2 = (0.5 * Math.abs(f3.z) + Math.abs(f3.x) * length) * bounds.scale / 2, z2 = (0.5 * Math.abs(f3.x) + Math.abs(f3.z) * length) * bounds.scale / 2;
      minX = Math.min(minX, body.position.x - x2);
      maxX = Math.max(maxX, body.position.x + x2);
      minZ = Math.min(minZ, body.position.z - z2);
      maxZ = Math.max(maxZ, body.position.z + z2);
    }
    const clearance = 0.5 * Math.hypot(longest, 0.5) * bounds.scale + 0.05, left = Math.min(bounds.cameraLeft + 0.3, minX - clearance, entry.x - clearance), right = Math.max(bounds.cameraRight - 0.3, maxX + clearance), near = maxZ + 0.25 * bounds.scale + 0.05, far = maxZ + clearance, bottom = Math.min(minZ - clearance, bounds.bottomBoundaryZ);
    const forward = direction(car.heading), side = Math.abs(forward.x) >= 1e-5 ? forward.x > 0 ? right : left : car.position.x > (left + right) / 2 ? right : left;
    const ray = (edge, origin, speed) => {
      const t2 = (edge - origin) / speed;
      return Math.abs(speed) > 1e-8 && t2 > 0 ? t2 : Infinity;
    };
    const tx = ray(side, car.position.x, forward.x), tz = ray(forward.z >= 0 ? far : bottom, car.position.z, forward.z), point = (x2, z2) => ({ x: x2, y: bounds.groundY, z: z2 });
    let points = [];
    if (tx < tz || forward.z < 0 && tx === tz) {
      if (Number.isFinite(tx))
        points = [point(side, car.position.z + forward.z * tx), point(side, near)];
    } else if (Number.isFinite(tz)) {
      const exit = point(car.position.x + forward.x * tz, forward.z >= 0 ? far : bottom);
      points.push(exit);
      if (forward.z < 0)
        points.push(point(side, exit.z), point(side, near));
      else {
        const height = exit.z - near, radius2 = 1.5 * clearance * Math.sqrt(height / 0.05), end = Math.max(left, exit.x - radius2);
        if (exit.x - end >= 1e-3)
          for (let i2 = 1; i2 <= 8; i2++) {
            const x2 = exit.x + (end - exit.x) * i2 / 8, t2 = clamp((exit.x - x2) / radius2);
            points.push(point(x2, near + height * (1 - t2) ** 2));
          }
      }
    }
    const last = points.length - 1;
    if (last > 0 && Math.abs(points[last].x - left) < 1e-3 && Math.abs(points[last - 1].x - left) < 1e-3)
      points.pop();
    const firstRounded = Math.max(1, points.length - 1);
    if (!points.length || Math.abs(points.at(-1).x - left) >= 1e-3)
      points.push(point(left, near));
    const turn = point(left, entry.z);
    if (distance(points.at(-1), turn) > 1e-3)
      points.push(turn);
    points.push(entry);
    const rounded = [], radius = Math.min(0.6, clearance);
    for (let i2 = 0; i2 < points.length; i2++) {
      const vertex = points[i2];
      if (i2 < firstRounded || i2 === points.length - 1) {
        rounded.push(vertex);
        continue;
      }
      const before = points[i2 - 1], after = points[i2 + 1], a2 = distance(before, vertex), b2 = distance(vertex, after), cut = Math.min(radius, 0.45 * a2, 0.45 * b2);
      if (cut < 1e-3 || Math.abs(((vertex.x - before.x) * (after.x - vertex.x) + (vertex.z - before.z) * (after.z - vertex.z)) / (a2 * b2)) > 0.999) {
        rounded.push(vertex);
        continue;
      }
      const start2 = mix(vertex, before, cut / a2), end = mix(vertex, after, cut / b2);
      rounded.push(start2);
      for (let j = 1; j <= 8; j++) {
        const t2 = j / 8;
        rounded.push(mix(mix(start2, vertex, t2), mix(vertex, end, t2), t2));
      }
    }
    return rounded;
  }
  function firstContact(car, others, scale) {
    const forward = direction(car.heading), side = { x: forward.z, z: -forward.x }, half = bodyLength(car.weight) * scale / 2, width = 0.25 * scale, dot = (a2, b2) => a2.x * b2.x + a2.z * b2.z;
    let best = null;
    for (const other of others) {
      const head = direction(other.heading), cross = { x: head.z, z: -head.x }, otherHalf = bodyLength(other.weight) * scale / 2, offset = { x: other.position.x - car.position.x, z: other.position.z - car.position.z };
      let enter = 0, leave = 50, normal = forward;
      for (const axis of [forward, side, head, cross]) {
        const extent = Math.abs(dot(forward, axis)) * half + Math.abs(dot(side, axis)) * width + Math.abs(dot(head, axis)) * otherHalf + Math.abs(dot(cross, axis)) * width, delta = dot(offset, axis), speed = dot(forward, axis);
        if (Math.abs(speed) < 1e-8) {
          if (Math.abs(delta) > extent) {
            enter = Infinity;
            break;
          }
        } else {
          const a3 = (delta - extent) / speed, b3 = (delta + extent) / speed, near = Math.min(a3, b3);
          if (near > enter) {
            enter = near;
            const sign = Math.sign(delta - speed * near);
            normal = { x: axis.x * sign, z: axis.z * sign };
          }
          leave = Math.min(leave, Math.max(a3, b3));
        }
      }
      if (enter > leave || best && enter + half >= best.distance)
        continue;
      const tangent = { x: -normal.z, z: normal.x };
      const face = (center, axes, extents, sign) => {
        let x2 = center.x, z2 = center.z, loose = 0;
        for (let i2 = 0; i2 < axes.length; i2++) {
          const projection = dot(axes[i2], normal);
          if (Math.abs(projection) < 1e-8)
            loose += extents[i2];
          else {
            x2 += axes[i2].x * extents[i2] * Math.sign(projection) * sign;
            z2 += axes[i2].z * extents[i2] * Math.sign(projection) * sign;
          }
        }
        const edge = x2 * tangent.x + z2 * tangent.z;
        return { plane: x2 * normal.x + z2 * normal.z, min: edge - loose, max: edge + loose };
      };
      const a2 = face({ x: car.position.x + forward.x * enter, y: car.position.y, z: car.position.z + forward.z * enter }, [forward, side], [half, width], 1), b2 = face(other.position, [head, cross], [otherHalf, width], -1), along = (Math.max(a2.min, b2.min) + Math.min(a2.max, b2.max)) / 2, plane = (a2.plane + b2.plane) / 2, point = { x: normal.x * plane + tangent.x * along, y: 0.5, z: normal.z * plane + tangent.z * along };
      best = { id: other.id, distance: dot({ x: point.x - car.position.x, z: point.z - car.position.z }, forward), point };
    }
    return best;
  }
  function hitClip(body, contact, incoming, scale) {
    const f3 = Math.fround, r2 = f3(body.heading) * Math.PI / 180, s2 = f3(Math.sin(r2)), c2 = f3(Math.cos(r2)), dx = f3(f3(contact.x) - f3(body.position.x)), dz = f3(f3(contact.z) - f3(body.position.z)), localX = f3(f3(f3(dx * c2) - f3(dz * s2)) / f3(scale)), localZ = f3(f3(f3(dx * s2) + f3(dz * c2)) / f3(scale));
    const angle = (x2, z2, u2, v2) => {
      const length = f3(Math.sqrt(f3(f3(f3(x2 * x2) + f3(z2 * z2)) * f3(f3(u2 * u2) + f3(v2 * v2)))));
      return length < 1e-15 ? 0 : f3(f3(Math.acos(Math.max(-1, Math.min(1, f3(f3(f3(x2 * u2) + f3(z2 * v2)) / length))))) * f3(57.29578));
    };
    const half = f3(f3(bodyLength(body.weight)) / 2);
    if (f3(180 - angle(0, 1, localX, localZ)) < angle(0, half, 0.25, half))
      return "hitTail";
    const a2 = f3(incoming) * Math.PI / 180;
    return f3(f3(f3(Math.cos(a2)) * s2) - f3(f3(Math.sin(a2)) * c2)) <= 0 ? "hitLeft" : "hitRight";
  }

  // projects/sandy-bus/src/model/VehicleRuntime.ts
  var VehicleRuntime = class {
    data;
    engine;
    editorDraft;
    vehicles = [];
    status = "running";
    endReason = null;
    failureReason = "";
    openingDuration = 1.65;
    openingElapsed = 0;
    accumulator = 0;
    layout = null;
    listeners = /* @__PURE__ */ new Set();
    events = [];
    constructor(data, options = {}) {
      this.data = data;
      this.engine = new SandSimulation(data.sand, options);
      this.editorDraft = this.engine.editorDraft;
      this.makeVehicles();
      if (this.editorDraft)
        this.skipOpening();
    }
    get vfxProfile() {
      return this.data.assets.sand?.vfxProfile;
    }
    makeVehicles() {
      this.vehicles = this.data.vehicles.map((data) => ({ data, state: "parking", status: "parked", position: copy(data.position), rotationY: data.rotationY, motion: null, blockerIds: [...this.engine.carMap.get(data.id)?.blockers ?? []], slotIndex: null, reservedCount: 0, boardedCount: 0, hiddenPhase: "revealed", hiddenRevealElapsed: 0, stateTimer: 0 }));
    }
    skipOpening() {
      this.openingElapsed = this.openingDuration;
    }
    get logicCleared() {
      return this.engine.status === "won";
    }
    get presentationDone() {
      return this.logicCleared && !this.engine.particles.length && this.engine.cars.every((car) => car.state === "done");
    }
    get openingProgress() {
      return clamp(this.openingElapsed / this.openingDuration);
    }
    get boardedWorkerCount() {
      return this.engine.cars.reduce((sum, car) => sum + car.filled, 0);
    }
    get slotCapacity() {
      return this.engine.slotCapacity;
    }
    get occupiedSlots() {
      return this.engine.occupied;
    }
    setViewport(_width, _height) {
    }
    setLayout(layout) {
      this.layout = layout;
      if (layout.collectionLeft !== void 0 && layout.collectionRight !== void 0)
        this.engine.setCollectionRange(layout.collectionLeft, layout.collectionRight);
      for (const vehicle of this.vehicles)
        if (vehicle.status === "parked" && !vehicle.motion)
          vehicle.position = this.parkedPosition(vehicle);
      this.syncVehicles();
    }
    parkedPosition(vehicle) {
      const layout = this.layout, p2 = vehicle.data.position;
      return layout ? { x: p2.x * layout.parkingScale + layout.parkingOffset.x, y: p2.y * layout.parkingScale + layout.parkingOffset.y, z: p2.z * layout.parkingScale + layout.parkingOffset.z } : copy(p2);
    }
    trackPoint(x2) {
      const settings = this.engine.settings, t2 = (x2 - settings.MatchMinX) / (settings.MatchMaxX - settings.MatchMinX);
      return this.layout?.trackPoint(t2) ?? { x: 10.8 * t2 - 5.4, y: 0, z: 5 };
    }
    onEvent(listener) {
      this.listeners.add(listener);
      return () => {
        this.listeners.delete(listener);
      };
    }
    drainEvents() {
      return this.events.splice(0);
    }
    emit(event) {
      const payload = { ...event, frame: this.engine.frame, time: this.engine.time };
      this.events.push(payload);
      for (const listener of this.listeners)
        listener(payload);
    }
    drainCoreEvents() {
      for (const event of this.engine.drainEvents())
        this.emit({ type: event.type, ...event.id === null ? {} : { vehicleId: event.id }, ...event.count === void 0 ? {} : { count: event.count } });
    }
    reset() {
      this.engine = new SandSimulation(this.data.sand, { editorDraft: this.editorDraft });
      this.status = "running";
      this.endReason = null;
      this.failureReason = "";
      this.openingElapsed = this.editorDraft ? this.openingDuration : 0;
      this.accumulator = 0;
      this.events = [];
      this.makeVehicles();
      if (this.layout)
        this.setLayout(this.layout);
      this.emit({ type: "reset" });
    }
    update(delta) {
      if (this.editorDraft || !Number.isFinite(delta) || delta <= 0)
        return;
      let remaining = Math.min(0.25, delta);
      if (this.openingElapsed < this.openingDuration) {
        const elapsed = Math.min(remaining, this.openingDuration - this.openingElapsed);
        this.openingElapsed += elapsed;
        remaining -= elapsed;
        if (this.openingElapsed >= this.openingDuration)
          this.emit({ type: "ready" });
      }
      if (!remaining || this.status === "failed")
        return;
      this.accumulator += remaining;
      while (this.accumulator + 1e-10 >= 1 / 60) {
        this.accumulator -= 1 / 60;
        this.updateMotions(1 / 60);
        this.engine.step(1 / 60);
        this.drainCoreEvents();
        this.syncVehicles();
        if (this.engine.status === "failed") {
          this.status = "failed";
          this.endReason = "failure";
          this.failureReason = "Slots full with no reachable matching sand";
          break;
        }
        if (this.presentationDone) {
          this.status = "cleared";
          this.endReason = "cleared";
        }
      }
    }
    syncVehicles() {
      const settings = this.engine.settings;
      for (const vehicle of this.vehicles) {
        const car = this.engine.carMap.get(vehicle.data.id);
        vehicle.status = car.state;
        vehicle.boardedCount = car.filled;
        vehicle.reservedCount = car.inFlight;
        vehicle.blockerIds = this.engine.blockers(car.id);
        vehicle.state = car.state === "parked" ? "parking" : car.state === "entering" ? "movingToPickup" : car.state === "done" ? "drivenAway" : car.state === "exiting" ? "movingAway" : "pickup";
        if (car.state !== "parked" && car.state !== "entering") {
          vehicle.position = this.trackPoint(car.trackX);
          const ahead = this.trackPoint(car.trackX + 1e-3 * (settings.MatchMaxX - settings.MatchMinX));
          vehicle.rotationY = Math.atan2(ahead.x - vehicle.position.x, ahead.z - vehicle.position.z) * 180 / Math.PI;
        }
      }
    }
    completeEntry(id) {
      const vehicle = this.getVehicleById(id);
      if (vehicle)
        vehicle.motion = null;
      this.engine.completeEntry(id);
      this.drainCoreEvents();
      this.syncVehicles();
    }
    cancelEntry(id) {
      if (!this.engine.cancelEntry(id))
        return false;
      const vehicle = this.getVehicleById(id);
      if (vehicle) {
        vehicle.motion = null;
        vehicle.position = this.parkedPosition(vehicle);
        vehicle.rotationY = vehicle.data.rotationY;
      }
      this.drainCoreEvents();
      this.syncVehicles();
      return true;
    }
    body(vehicle, parked = false) {
      return { id: vehicle.data.id, position: parked ? this.parkedPosition(vehicle) : vehicle.position, heading: vehicle.rotationY, weight: this.engine.carMap.get(vehicle.data.id).weight };
    }
    updateMotions(delta) {
      for (const vehicle of this.vehicles) {
        const path = vehicle.motion;
        if (!path)
          continue;
        path.elapsed += delta;
        if (path.kind === "entry") {
          const t3 = sampleCurve(clamp(path.duration > 0 ? path.elapsed / path.duration : 1), this.vfxProfile?.Car_MoveToBoardingAreaStallSpeedCurve?.m_Curve ?? DEFAULT_EASING);
          vehicle.position = pathPoint(path, t3);
          const ahead = pathPoint(path, Math.min(1, t3 + (this.vfxProfile?.Car_MoveToBoardingAreaStallSmoothness ?? 0.05)));
          if (distance(ahead, vehicle.position) > 1e-4)
            vehicle.rotationY = Math.atan2(ahead.x - vehicle.position.x, ahead.z - vehicle.position.z) * 180 / Math.PI;
          if (path.elapsed >= path.duration)
            this.completeEntry(vehicle.data.id);
          continue;
        }
        const returning = path.returnDuration ?? path.duration, t2 = path.elapsed <= path.duration ? clamp(path.duration > 0 ? path.elapsed / path.duration : 1) : 1 - clamp(returning > 0 ? (path.elapsed - path.duration) / returning : 1);
        vehicle.position = mix(path.points[0], path.points[1], t2);
        if (path.elapsed >= path.duration && !path.collisionSent) {
          path.collisionSent = true;
          const blocker = this.getVehicleById(path.blockerVehicleId), active = this.engine.carMap.get(vehicle.data.id)?.state === "parked" && this.engine.carMap.get(path.blockerVehicleId)?.state === "parked";
          const clip = active && blocker && blocker.motion?.kind !== "collision" ? hitClip(this.body(blocker), path.contact, vehicle.rotationY, this.layout?.parkingScale ?? 1) : void 0;
          this.emit({ type: "collision", vehicleId: vehicle.data.id, blockerVehicleId: path.blockerVehicleId, rotationY: vehicle.rotationY, position: path.contact, collisionEffect: active, hitClip: clip, animationElapsed: Math.max(0, path.elapsed - path.duration) });
        }
        if (path.elapsed >= path.duration + returning) {
          vehicle.motion = null;
          vehicle.position = copy(path.points[0]);
        }
      }
    }
    tapVehicle(id) {
      return this.tapVehicleDetailed(id).started;
    }
    tapVehicleDetailed(id) {
      const vehicle = this.getVehicleById(id), car = this.engine.carMap.get(id);
      if (!vehicle || !car || this.isPlayerInputLocked() || car.state !== "parked" || vehicle.motion)
        return { started: false, reason: "invalid" };
      this.emit({ type: "click", vehicleId: id });
      const blockers = this.engine.blockers(id);
      if (blockers.length) {
        const blocker = this.firstBlocker(vehicle, blockers);
        if (!blocker)
          return { started: false, reason: "blocked", blockerVehicleId: blockers[0], blockerDistance: 0 };
        const scale = this.layout?.parkingScale ?? 1, f3 = direction(vehicle.rotationY), travel = Math.max(0, blocker.distance - bodyLength(car.weight) * scale / 2), target = { x: vehicle.position.x + f3.x * travel, y: vehicle.position.y, z: vehicle.position.z + f3.z * travel };
        const path2 = motion([copy(vehicle.position), target], "collision", Math.max(0, blocker.distance) / (this.vfxProfile?.Car_KnockForwardSpeed ?? 18));
        path2.returnDuration = Math.max(0, blocker.distance) / (this.vfxProfile?.Car_KnockBackSpeed ?? 18);
        path2.blockerVehicleId = blocker.id;
        path2.contact = blocker.point;
        vehicle.motion = path2;
        return { started: false, reason: "blocked", blockerVehicleId: blocker.id, blockerDistance: travel };
      }
      if (this.engine.occupied >= this.engine.slotCapacity)
        return { started: false, reason: "no_slot" };
      if (!this.engine.launch(id))
        return { started: false, reason: "invalid" };
      const path = motion([copy(vehicle.position), ...this.getCarTravelPath(vehicle)], "entry");
      path.duration = path.length / Math.max(0.01, sampleCurve(path.length, this.vfxProfile?.Car_MoveToBoardingAreaStallSpeedByDistance?.m_Curve ?? DEFAULT_SPEED));
      vehicle.motion = path;
      this.drainCoreEvents();
      this.syncVehicles();
      return { started: true, reason: "started" };
    }
    firstBlocker(vehicle, ids) {
      const other = ids.map((id) => this.getVehicleById(id)).filter((v2) => !!v2), scale = this.layout?.parkingScale ?? 1, result = firstContact(this.body(vehicle), other.map((v2) => this.body(v2, v2.motion?.kind === "collision")), scale);
      if (!result)
        return null;
      const blocker = this.getVehicleById(result.id);
      if (blocker.motion?.kind === "collision") {
        const parked = this.parkedPosition(blocker), forward = direction(vehicle.rotationY), heading = direction(blocker.rotationY);
        result.distance = (parked.x - vehicle.position.x) * forward.x + (parked.z - vehicle.position.z) * forward.z;
        if (Math.acos(Math.max(-1, Math.min(1, forward.x * heading.x + forward.z * heading.z))) < 5 * Math.PI / 180)
          result.distance -= bodyLength(this.engine.carMap.get(blocker.data.id).weight) * scale / 2;
        result.point = { x: vehicle.position.x + forward.x * result.distance, y: 0.5, z: vehicle.position.z + forward.z * result.distance };
      }
      return result;
    }
    getCarTravelPath(vehicle) {
      const settings = this.engine.settings;
      return routeToTrack(this.body(vehicle), this.vehicles.map((v2) => ({ ...this.body(v2, true), heading: v2.data.rotationY })), this.trackPoint(settings.MinX), { scale: this.layout?.parkingScale ?? 1, cameraLeft: this.layout?.cameraLeft ?? this.trackPoint(settings.MatchMinX).x, cameraRight: this.layout?.cameraRight ?? this.trackPoint(settings.MatchMaxX).x, bottomBoundaryZ: this.layout?.bottomBoundaryZ ?? Infinity, groundY: this.layout?.groundY ?? 0 });
    }
    isVehicleClickable(vehicle) {
      const id = typeof vehicle === "number" ? vehicle : vehicle.data.id, v2 = this.getVehicleById(id);
      return !this.isPlayerInputLocked() && !!v2 && !v2.motion && this.engine.canLaunch(id);
    }
    getVehicleById(id) {
      return this.vehicles.find((vehicle) => vehicle.data.id === id);
    }
    getClickableVehicleIds() {
      return this.vehicles.filter((vehicle) => this.isVehicleClickable(vehicle)).map((vehicle) => vehicle.data.id);
    }
    isPlayerInputLocked() {
      return this.editorDraft || this.status !== "running" || this.engine.status !== "playing" || this.openingElapsed < this.openingDuration;
    }
    hasAnyMotion() {
      return this.openingElapsed < this.openingDuration || this.vehicles.some((v2) => !!v2.motion) || !!this.engine.particles.length || this.engine.cars.some((car) => car.state !== "parked" && car.state !== "done");
    }
    getRemainingWorkerCount() {
      return this.engine.field.count + this.engine.particles.length;
    }
    getDebugSnapshot() {
      return { status: this.status, endReason: this.endReason, editorDraft: this.editorDraft, remaining: this.engine.field.count, inFlight: this.engine.particles.length, boardedWorkerCount: this.boardedWorkerCount, slotCapacity: this.slotCapacity, occupiedSlots: this.occupiedSlots, clickableVehicleIds: this.getClickableVehicleIds(), frame: this.engine.frame, cars: this.engine.cars.map((car) => ({ id: car.id, state: car.state, filled: car.filled, inFlight: car.inFlight, remaining: car.remaining, trackX: car.trackX })) };
    }
  };

  // projects/sandy-bus/src/ui/LocalFlow.ts
  var assetUrl = (asset) => asset?.dataUrl ?? asset?.publicPath ?? "";
  var LocalFlow = class {
    layer = document.createElement("div");
    guideHand = new Image();
    overlay = document.createElement("div");
    flash = new Image();
    heading = document.createElement("h2");
    style = document.createElement("style");
    scene;
    data;
    active;
    previewOnly;
    guideIndex = 0;
    muted = false;
    failureDelay = 0;
    pausedAt = null;
    userPaused = false;
    terminalReason = null;
    constructor(ports) {
      this.scene = ports.sceneView;
      this.data = ports.data;
      this.active = ports.active ?? true;
      this.previewOnly = ports.previewOnly ?? false;
      this.style.textContent = `.sandy-local-ui{position:absolute;inset:0;pointer-events:none;z-index:6}.sandy-local-ui button{pointer-events:auto;border:0;background:transparent;padding:0;position:relative;cursor:pointer}.sandy-local-ui button img{display:block;width:100%;height:100%;object-fit:contain}.sandy-tools button[aria-pressed=true]{opacity:.5}.sandy-tools{position:absolute;left:6px;right:6px;top:6px;display:flex;justify-content:space-between;pointer-events:none}.sandy-tools button{width:46px;height:46px}.sandy-guide{position:absolute;width:60px;height:60px;object-fit:contain;pointer-events:none;transform:translate(-15%,-10%)}.sandy-local-result{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:14px;isolation:isolate;pointer-events:auto}.sandy-local-result[hidden]{display:none}.sandy-result-scenery{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-1}.sandy-local-result h2{font:700 clamp(20px,5vmin,32px)/1.3 system-ui;color:#4e5144;margin:0;text-align:center}.sandy-local-result button{width:100px;height:100px}.sandy-failure-art{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(72%,300px);height:auto;object-fit:contain;pointer-events:none}.sandy-local-ui[hidden],.sandy-guide[hidden],.sandy-failure-art[hidden]{display:none}`;
      document.head.append(this.style);
      this.layer.className = "sandy-local-ui";
      const tools = document.createElement("div");
      tools.className = "sandy-tools";
      tools.append(this.button("Restart game", clayAssets.replay, () => this.retry()), this.button("Pause game", clayAssets.pause, (button) => {
        this.userPaused = !this.userPaused;
        button.setAttribute("aria-label", this.userPaused ? "Resume game" : "Pause game");
        button.setAttribute("aria-pressed", String(this.userPaused));
        if (this.userPaused)
          this.scene.stopAllAudio();
      }), this.button("Mute sound", clayAssets.sound, (button) => {
        this.muted = !this.muted;
        this.scene.setAudioMuted(this.muted);
        button.setAttribute("aria-label", this.muted ? "Enable sound" : "Mute sound");
        button.setAttribute("aria-pressed", String(this.muted));
      }));
      this.guideHand.className = "sandy-guide";
      this.guideHand.alt = "";
      this.guideHand.hidden = true;
      this.flash.className = "sandy-failure-art";
      this.flash.alt = "Slots full";
      this.flash.hidden = true;
      this.overlay.className = "sandy-local-result";
      this.overlay.hidden = true;
      const scenery = new Image();
      scenery.className = "sandy-result-scenery";
      scenery.src = "./assets/images/theme/result-paper.png";
      scenery.alt = "";
      this.overlay.append(scenery, this.heading, this.button("Play again", clayAssets.replay, () => this.retry()));
      this.layer.append(tools, this.guideHand, this.flash, this.overlay);
      this.scene.stageHost.append(this.layer);
      this.layer.addEventListener("pointerdown", (event) => {
        if (event.target instanceof Element && event.target.closest("button,.sandy-local-result"))
          event.stopPropagation();
      });
      this.layer.addEventListener("pointerup", (event) => event.stopPropagation());
      this.setData(ports.data);
    }
    button(label, src, action) {
      const button = document.createElement("button");
      button.type = "button";
      button.ariaLabel = label;
      const image = new Image();
      image.src = src;
      image.alt = "";
      button.append(image);
      button.addEventListener("click", (event) => {
        event.stopPropagation();
        action(button);
      });
      return button;
    }
    retry() {
      this.userPaused = false;
      window.dispatchEvent(new Event("sandy:retry"));
    }
    setData(data) {
      this.data = data;
      this.guideHand.src = assetUrl(data.assets.playableUi?.guideHand);
      this.flash.src = assetUrl(data.assets.playableUi?.failBadge);
    }
    setActive(active) {
      this.active = active;
      this.layer.hidden = !active;
      if (!active)
        this.hideGuide();
    }
    setPreviewOnly(preview) {
      this.previewOnly = preview;
      if (preview)
        this.hideGuide();
    }
    setPaused(paused) {
      this.userPaused = paused;
      const button = this.layer.querySelector(".sandy-tools button:nth-child(2)");
      if (button) {
        button.ariaLabel = paused ? "Resume game" : "Pause game";
        button.setAttribute("aria-pressed", String(paused));
      }
    }
    resetSession() {
      this.terminalReason = null;
      this.failureDelay = 0;
      this.guideIndex = 0;
      this.setPaused(false);
      this.pausedAt = null;
      this.overlay.hidden = true;
      this.flash.hidden = true;
      this.hideGuide();
    }
    advanceToLevel(data) {
      this.resetSession();
      this.setData(data);
      this.scene.requestBgmStart();
    }
    setPlaybackActive(active) {
      if (!active) {
        this.pausedAt ??= performance.now();
        return;
      }
      if (this.pausedAt !== null) {
        if (this.failureDelay)
          this.failureDelay += performance.now() - this.pausedAt;
        this.pausedAt = null;
      }
    }
    consumeFullscreenFirstTap() {
      return false;
    }
    getInteractionProgress() {
      return null;
    }
    getRedirectMode() {
      return "none";
    }
    isBlockingGameplay() {
      return !this.active || this.userPaused || this.terminalReason !== null;
    }
    registerSceneInteraction(started, id = null) {
      if (this.isBlockingGameplay() || this.previewOnly)
        return false;
      this.scene.requestBgmStart();
      const expected = this.data.rules.guideVehicleIds?.[this.guideIndex];
      if (started && (expected === void 0 || expected === id))
        this.guideIndex++;
      this.hideGuide();
      return false;
    }
    handleRuntimeFailure() {
      if (this.terminalReason)
        return;
      this.terminalReason = "failure";
      this.failureDelay = performance.now() + 1e3;
      this.flash.hidden = false;
      this.scene.playFailDialogSound();
      this.hideGuide();
    }
    showTerminalOverlay(reason) {
      this.terminalReason = reason;
      this.flash.hidden = true;
      this.overlay.hidden = false;
      this.heading.textContent = reason === "cleared" ? "All colors collected" : "No collection slots available";
      this.hideGuide();
    }
    update(runtime) {
      if (!this.active || this.previewOnly)
        return;
      if (runtime.status === "failed" && !this.terminalReason)
        this.handleRuntimeFailure();
      if (runtime.endReason === "cleared" && !this.terminalReason)
        this.showTerminalOverlay("cleared");
      if (this.failureDelay && performance.now() >= this.failureDelay) {
        this.failureDelay = 0;
        this.showTerminalOverlay("failure");
      }
      if (this.isBlockingGameplay() || runtime.isPlayerInputLocked()) {
        this.hideGuide();
        return;
      }
      const maximum = this.data.rules.guideSteps ?? 1;
      if (this.guideIndex >= maximum) {
        this.hideGuide();
        return;
      }
      const ids = this.data.rules.guideVehicleIds ?? [], id = ids[this.guideIndex] ?? runtime.getClickableVehicleIds()[0];
      if (id === void 0) {
        this.hideGuide();
        return;
      }
      const vehicle = runtime.getVehicleById(id);
      if (!vehicle || vehicle.state !== "parking") {
        this.guideIndex++;
        this.hideGuide();
        return;
      }
      const point = this.scene.getVehicleScreenPoint(id);
      if (!point) {
        this.hideGuide();
        return;
      }
      const rect = this.scene.getViewportRect();
      this.guideHand.hidden = false;
      this.guideHand.style.left = point.x - rect.left + "px";
      this.guideHand.style.top = point.y - rect.top + "px";
      if (this.data.rules.guideOverlayVisible)
        this.scene.setGuideSpotlightTargets(id, []);
    }
    hideGuide() {
      this.guideHand.hidden = true;
      this.scene.setGuideSpotlightTargets(null, []);
    }
    destroy() {
      this.hideGuide();
      this.scene.stopBgm();
      this.layer.remove();
      this.style.remove();
    }
  };

  // projects/sandy-bus/src/persistence/LocalProgress.ts
  var LocalProgress = class {
    runtime;
    timer;
    abort = new AbortController();
    savedFrame = -1;
    constructor(runtime) {
      this.runtime = runtime;
      this.timer = window.setInterval(() => this.save(), 2e3);
      window.addEventListener("pagehide", () => this.save(), { signal: this.abort.signal });
      document.addEventListener("visibilitychange", () => {
        if (document.hidden)
          this.save();
      }, { signal: this.abort.signal });
      window.addEventListener("sandy:retry", () => this.clear(), { signal: this.abort.signal });
    }
    key() {
      return "new01.sandy.progress.v1:" + contentSignature(this.runtime().engine.level);
    }
    restore() {
      try {
        const text = localStorage.getItem(this.key());
        if (!text)
          return false;
        const runtime = this.runtime();
        runtime.engine.restore(JSON.parse(text));
        runtime.openingElapsed = runtime.openingDuration;
        runtime.status = runtime.engine.status === "failed" ? "failed" : "running";
        runtime.endReason = runtime.engine.status === "failed" ? "failure" : null;
        runtime.syncVehicles();
        this.savedFrame = runtime.engine.frame;
        return true;
      } catch (error) {
        console.warn("Sandy progress: ignored incompatible checkpoint", error instanceof Error ? error.message : String(error));
        return false;
      }
    }
    save() {
      const runtime = this.runtime();
      if (runtime.engine.editorDraft || runtime.openingElapsed < runtime.openingDuration || runtime.vehicles.some((v2) => v2.motion) || runtime.engine.cars.some((car) => car.state === "entering") || runtime.engine.frame === this.savedFrame)
        return false;
      try {
        localStorage.setItem(this.key(), JSON.stringify(runtime.engine.snapshot()));
        this.savedFrame = runtime.engine.frame;
        return true;
      } catch {
        return false;
      }
    }
    clear() {
      try {
        localStorage.removeItem(this.key());
      } catch {
      }
      this.savedFrame = -1;
    }
    dispose() {
      this.save();
      window.clearInterval(this.timer);
      this.abort.abort();
    }
  };

  // projects/sandy-bus/src/content/SandyDesign.ts
  function allocateDesign(level) {
    const counts = {}, carsByColor = /* @__PURE__ */ new Map();
    for (const color of level.sand.sand.data)
      if (color > 0)
        counts[color] = (counts[color] ?? 0) + 1;
    for (const car of level.sand.cars) {
      const list = carsByColor.get(car.color) ?? [];
      list.push(car);
      carsByColor.set(car.color, list);
    }
    for (const [color, count] of Object.entries(counts)) {
      const cars = carsByColor.get(+color);
      if (!cars?.length || count < cars.length)
        throw Error("Every sand color needs matching vehicles and at least one grain per vehicle");
    }
    for (const [color, cars] of carsByColor) {
      const count = counts[color] ?? 0;
      if (count < cars.length)
        throw Error("A vehicle color has no sand");
      cars.forEach((car, index) => car.capacity = Math.floor(count / cars.length) + (index < count % cars.length ? 1 : 0));
    }
  }
  function makeDesign(template, options) {
    if (!Number.isInteger(options.vehicles) || options.vehicles < 1 || options.vehicles > 12 || !Number.isInteger(options.slots) || options.slots < 1 || options.slots > 6 || !Number.isInteger(options.colors) || options.colors < 1 || options.colors > Math.min(4, options.vehicles) || !Number.isFinite(options.speed) || options.speed < 1 || options.speed > 3)
      throw Error("Choose 1\u201312 vehicles, 1\u20136 slots, up to four colors and speed 1\u20133");
    const level = structuredClone(template), colors = Object.keys(template.sand.sand.colors).map(Number).slice(0, options.colors);
    const selected = level.vehicles.slice(0, options.vehicles), ids = new Set(selected.map((v2) => v2.id));
    selected.forEach((car, index) => car.color = colors[index % colors.length]);
    level.vehicles = selected;
    level.sand.cars = selected.map((vehicle) => {
      const car = structuredClone(template.sand.cars.find((car2) => car2.id === vehicle.id));
      car.color = vehicle.color;
      car.blockers = (car.blockers ?? []).filter((id) => ids.has(id));
      return car;
    });
    level.sand.sand = { width: 24, height: 18, colors: Object.fromEntries(colors.map((id) => [id, template.sand.sand.colors[id]])), data: Array.from({ length: 24 * 18 }, (_2, i2) => colors[Math.floor(i2 % 24 * colors.length / 24)]) };
    level.sand.slotCapacity = options.slots;
    level.sand.seed = 1;
    level.sand.tuning = { trackSpeedMultiplier: options.speed, collectDepthRows: 10, maxCollectPerTick: 100 };
    level.sand.allocation = { mode: "fixed-colors", status: "allocated", palette: { ...level.sand.sand.colors } };
    allocateDesign(level);
    const simulation = new SandSimulation(level.sand), guide = simulation.cars.find((car) => simulation.canLaunch(car.id));
    level.rules.guideSteps = guide ? 1 : 0;
    level.rules.guideVehicleIds = guide ? [guide.id] : [];
    level.meta = { levelId: 0, scene: "Sand" };
    return parseClientLevel(level);
  }
  function moveDesignVehicle(level, id, x2, z2, angle) {
    if (![x2, z2, angle].every(Number.isFinite) || Math.abs(x2) > 8 || Math.abs(z2) > 8 || ![0, 90, 180, 270].includes(angle))
      throw Error("Keep vehicles within -8..8 and use a cardinal heading");
    const vehicle = level.vehicles.find((v2) => v2.id === id);
    if (!vehicle)
      throw Error("Unknown draft vehicle");
    vehicle.position = { ...vehicle.position, x: x2, z: z2 };
    vehicle.rotationY = angle;
    const length = (weight) => weight === 4 ? 1 : weight === 6 ? 1.2 : 1.6;
    for (const car of level.sand.cars) {
      const source = level.vehicles.find((v2) => v2.id === car.id), r2 = source.rotationY * Math.PI / 180, forward = { x: Math.sin(r2), z: Math.cos(r2) }, side = { x: forward.z, z: -forward.x };
      car.blockers = [];
      for (const other of level.vehicles) {
        if (other.id === car.id)
          continue;
        const a2 = other.rotationY * Math.PI / 180, head = { x: Math.sin(a2), z: Math.cos(a2) }, cross = { x: head.z, z: -head.x }, dx = other.position.x - source.position.x, dz = other.position.z - source.position.z;
        let enter = 0, leave = 50;
        for (const axis of [forward, side, head, cross]) {
          const dot = (p2) => p2.x * axis.x + p2.z * axis.z;
          const extent = Math.abs(dot(forward)) * length(car.weight) / 2 + Math.abs(dot(side)) * 0.25 + Math.abs(dot(head)) * length(other.weight) / 2 + Math.abs(dot(cross)) * 0.25, separation = dx * axis.x + dz * axis.z, velocity = dot(forward);
          if (Math.abs(velocity) < 1e-8) {
            if (Math.abs(separation) > extent) {
              enter = Infinity;
              break;
            }
          } else {
            const first = (separation - extent) / velocity, last = (separation + extent) / velocity;
            enter = Math.max(enter, Math.min(first, last));
            leave = Math.min(leave, Math.max(first, last));
          }
        }
        if (enter <= leave && leave > 0)
          car.blockers.push(other.id);
      }
    }
  }

  // projects/sandy-bus/src/editor/SandyCreator.ts
  var SandyCreator = class {
    ports;
    dialog = document.createElement("dialog");
    trigger = document.createElement("button");
    style = document.createElement("style");
    content = document.createElement("div");
    status = document.createElement("p");
    canvas = document.createElement("canvas");
    vehicle = document.createElement("select");
    saved = document.createElement("select");
    paint = document.createElement("select");
    fields = /* @__PURE__ */ new Map();
    template = null;
    draft = null;
    priorPaused = false;
    dirty = false;
    selectedId = null;
    lifecycle = new AbortController();
    constructor(ports) {
      this.ports = ports;
      this.style.textContent = `.sandy-creator{position:fixed;inset:0;width:100%;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:transparent;color:#4e5144;overflow:auto;font:15px/1.4 system-ui}.sandy-creator::backdrop{background:transparent}.sandy-editor-paper{position:fixed;inset:0;width:100%;height:100%;object-fit:cover;z-index:-1;pointer-events:none}.sandy-editor-content{position:relative;max-width:660px;margin:0 auto;padding:22px 18px 90px;text-align:center}.sandy-editor-grid{display:flex;flex-wrap:wrap;justify-content:center;gap:14px}.sandy-editor-field{display:flex;flex-direction:column;align-items:center;gap:2px;position:relative;isolation:isolate;font-size:14px;width:160px;height:70px;justify-content:center}.sandy-editor-field>img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;z-index:-1}.sandy-editor-field input{width:74px;text-align:center;color:inherit;font:inherit;border:0;background:transparent}.sandy-editor-content select{max-width:100%;font:inherit;margin:10px auto;display:block}.sandy-editor-content canvas{width:min(100%,384px);height:auto;image-rendering:pixelated;touch-action:none;display:block;margin:12px auto}.sandy-editor-content button{position:relative;width:160px;height:70px;padding:12px 18px;border:0;background:transparent;color:inherit;cursor:pointer;isolation:isolate;font:700 14px/1.2 system-ui}.sandy-editor-content button>img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;z-index:-1}.sandy-editor-trigger{position:absolute;left:6px;bottom:6px;width:46px;height:46px;border:0;padding:0;background:transparent;z-index:8;cursor:pointer}.sandy-editor-trigger img{width:100%;height:100%;object-fit:contain}`;
      document.head.append(this.style);
      this.dialog.className = "sandy-creator";
      this.dialog.ariaLabel = "Parking puzzle creator";
      const paper = new Image();
      paper.className = "sandy-editor-paper";
      paper.src = "./assets/images/theme/result-paper.png";
      paper.alt = "";
      this.content.className = "sandy-editor-content";
      const heading = document.createElement("h1");
      heading.textContent = "Create a parking puzzle";
      const explanation = document.createElement("p");
      explanation.textContent = "Keep the complete 3D vehicles. Change the sand, slots and rules, then save and play locally.";
      const setup = document.createElement("div");
      setup.className = "sandy-editor-grid";
      for (const [key, label, value, min, max] of [["vehicles", "Vehicles", 6, 1, 12], ["slots", "Collection slots", 6, 1, 6], ["colors", "Sand colors", 3, 1, 4], ["speed", "Track speed", 1, 1, 3]]) {
        setup.append(this.field(key, label, value, min, max));
        this.fields.get(key).addEventListener("input", () => this.dirty = true);
      }
      this.status.setAttribute("role", "status");
      this.saved.ariaLabel = "Saved puzzles";
      this.vehicle.ariaLabel = "Draft vehicle";
      this.paint.ariaLabel = "Sand paint color";
      this.canvas.ariaLabel = "Paint the sand board";
      this.canvas.addEventListener("pointerdown", (event) => this.paintAt(event));
      this.canvas.addEventListener("pointermove", (event) => {
        if (event.buttons)
          this.paintAt(event);
      });
      const position = document.createElement("div");
      position.className = "sandy-editor-grid";
      for (const [key, label, value, min, max] of [["x", "Vehicle X", 0, -8, 8], ["z", "Vehicle Z", 0, -8, 8], ["angle", "Vehicle heading", 0, 0, 270]]) {
        position.append(this.field(key, label, value, min, max));
        this.fields.get(key).step = key === "angle" ? "90" : ".1";
        this.fields.get(key).addEventListener("change", () => {
          try {
            if (this.draft)
              moveDesignVehicle(this.draft, Number(this.vehicle.value), this.number("x"), this.number("z"), this.number("angle"));
          } catch (error) {
            this.notice(error);
          }
        });
      }
      this.vehicle.addEventListener("change", () => this.showVehicle());
      const actions = document.createElement("div");
      actions.className = "sandy-editor-grid";
      actions.append(this.button("Save & play", () => this.save()), this.button("Open saved", () => this.openSaved()), this.button("Delete saved", () => this.deleteSaved()), this.button("Original puzzle", () => this.original()), this.button("Back", () => this.close()));
      this.content.append(heading, explanation, setup, this.button("Build draft", () => this.build()), this.paint, this.canvas, this.vehicle, position, this.status, this.saved, actions);
      this.dialog.append(paper, this.content);
      document.body.append(this.dialog);
      this.trigger.type = "button";
      this.trigger.ariaLabel = "Create a puzzle";
      this.trigger.className = "sandy-editor-trigger";
      const icon = new Image();
      icon.src = clayAssets.creator;
      icon.alt = "";
      this.trigger.append(icon);
      ports.host.append(this.trigger);
      this.trigger.addEventListener("click", () => void this.open());
      this.dialog.addEventListener("cancel", (event) => {
        event.preventDefault();
        this.close();
      });
      document.addEventListener("keydown", (event) => {
        if (event.code === "KeyE" && !/INPUT|SELECT|TEXTAREA/.test(event.target?.tagName ?? "")) {
          event.preventDefault();
          if (this.dialog.open)
            this.close();
          else
            void this.open();
        }
      }, { signal: this.lifecycle.signal });
    }
    button(label, action) {
      const button = document.createElement("button");
      button.type = "button";
      button.ariaLabel = label;
      const image = new Image();
      image.src = clayAssets.counter;
      image.alt = "";
      button.append(image, document.createTextNode(label));
      button.addEventListener("click", () => {
        try {
          action();
        } catch (error) {
          this.notice(error);
        }
      });
      return button;
    }
    field(key, label, value, min, max) {
      const wrapper = document.createElement("label");
      wrapper.className = "sandy-editor-field";
      const image = new Image();
      image.src = clayAssets.counter;
      image.alt = "";
      const text = document.createElement("span");
      text.textContent = label;
      const input = document.createElement("input");
      input.type = "number";
      input.ariaLabel = label;
      input.value = String(value);
      input.min = String(min);
      input.max = String(max);
      this.fields.set(key, input);
      wrapper.append(image, text, input);
      return wrapper;
    }
    number(key) {
      return Number(this.fields.get(key).value);
    }
    notice(error) {
      this.status.textContent = error instanceof Error ? error.message : String(error);
    }
    async open() {
      if (this.dialog.open)
        return;
      this.priorPaused = this.ports.paused();
      this.ports.pause(true);
      this.dialog.showModal();
      this.refreshLibrary();
      try {
        if (!this.template) {
          const response = await fetch("./content/client-level.json");
          if (!response.ok)
            throw Error("Missing source puzzle");
          this.template = parseClientLevel(await response.json());
        }
        if (!this.draft)
          this.build();
      } catch (error) {
        this.notice(error);
      }
    }
    close() {
      this.dialog.close();
      this.ports.pause(this.priorPaused);
    }
    build() {
      if (!this.template)
        throw Error("Source puzzle is loading");
      this.draft = makeDesign(this.template, { vehicles: this.number("vehicles"), slots: this.number("slots"), colors: this.number("colors"), speed: this.number("speed") });
      this.dirty = false;
      this.selectedId = null;
      this.refreshDraft();
      this.status.textContent = "Draft built. Paint the board or move whole vehicles, then Save & play.";
    }
    refreshDraft() {
      if (!this.draft)
        return;
      this.vehicle.replaceChildren(...this.draft.vehicles.map((v2) => new Option("Vehicle " + v2.id + " \xB7 " + v2.loadType, String(v2.id))));
      this.paint.replaceChildren(...Object.entries(this.draft.sand.sand.colors).map(([id]) => new Option("Color " + id, id)));
      this.paintBoard();
      this.showVehicle();
    }
    showVehicle() {
      const vehicle = this.draft?.vehicles.find((v2) => v2.id === Number(this.vehicle.value));
      if (!vehicle)
        return;
      this.fields.get("x").value = String(vehicle.position.x);
      this.fields.get("z").value = String(vehicle.position.z);
      this.fields.get("angle").value = String(vehicle.rotationY);
    }
    paintBoard() {
      if (!this.draft)
        return;
      const field = this.draft.sand.sand;
      this.canvas.width = field.width;
      this.canvas.height = field.height;
      const context = this.canvas.getContext("2d");
      for (let i2 = 0; i2 < field.data.length; i2++) {
        context.fillStyle = clayColor(field.colors[field.data[i2]] ?? "#FFF2D2");
        context.fillRect(i2 % field.width, Math.floor(i2 / field.width), 1, 1);
      }
    }
    paintAt(event) {
      if (!this.draft)
        return;
      const rect = this.canvas.getBoundingClientRect(), field = this.draft.sand.sand, x2 = Math.floor((event.clientX - rect.left) / rect.width * field.width), y2 = Math.floor((event.clientY - rect.top) / rect.height * field.height);
      if (x2 < 0 || y2 < 0 || x2 >= field.width || y2 >= field.height)
        return;
      field.data[y2 * field.width + x2] = Number(this.paint.value);
      this.paintBoard();
    }
    refreshLibrary() {
      const library = loadLibrary();
      this.saved.replaceChildren(new Option("Choose saved puzzle", ""), ...library.rooms.map((room) => new Option(room.name, room.id)));
    }
    save() {
      if (!this.draft || this.dirty)
        throw Error("Build draft after changing the setup");
      allocateDesign(this.draft);
      const level = parseClientLevel(this.draft), library = loadLibrary(), id = this.selectedId ?? "custom-sandy-" + Date.now().toString(36);
      const room = { id, name: "Custom parking " + (library.rooms.findIndex((r2) => r2.id === id) + 1 || library.rooms.length + 1), level };
      const index = library.rooms.findIndex((r2) => r2.id === id);
      if (index < 0) {
        if (library.rooms.length >= 20)
          throw Error("Keep at most 20 saved puzzles");
        library.rooms.push(room);
      } else
        library.rooms[index] = room;
      library.selected = id;
      localStorage.setItem(DESIGNS_KEY, JSON.stringify(library));
      location.reload();
    }
    openSaved() {
      const room = loadLibrary().rooms.find((room2) => room2.id === this.saved.value);
      if (!room)
        throw Error("Choose a saved puzzle");
      this.draft = structuredClone(room.level);
      this.selectedId = room.id;
      this.dirty = false;
      this.refreshDraft();
      this.status.textContent = "Saved puzzle opened for editing.";
    }
    deleteSaved() {
      const library = loadLibrary(), id = this.saved.value;
      library.rooms = library.rooms.filter((room) => room.id !== id);
      if (library.selected === id)
        library.selected = null;
      localStorage.setItem(DESIGNS_KEY, JSON.stringify(library));
      this.refreshLibrary();
      this.status.textContent = "Saved puzzle deleted.";
    }
    original() {
      const library = loadLibrary();
      library.selected = null;
      localStorage.setItem(DESIGNS_KEY, JSON.stringify(library));
      location.reload();
    }
    dispose() {
      if (this.dialog.open)
        this.close();
      this.lifecycle.abort();
      this.dialog.remove();
      this.trigger.remove();
      this.style.remove();
    }
  };

  // projects/sandy-bus/src/platform/BrowserGame.ts
  async function start() {
    const app = document.getElementById("app");
    if (!app)
      throw Error("Missing game host");
    document.title = "Game";
    app.className = "playable-root";
    const layout = document.createElement("div");
    layout.className = "playable-layout";
    const host = document.createElement("div");
    host.id = "scene-wrap";
    host.className = "scene-wrap";
    layout.append(host);
    const surroundings = new Image();
    surroundings.src = "./assets/images/theme/result-paper.png";
    surroundings.alt = "";
    surroundings.style.cssText = "position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none";
    layout.style.position = "relative";
    app.replaceChildren(surroundings, layout);
    const [level] = await loadSandyLevels();
    let runtime = new VehicleRuntime(level), scene, mounted = false;
    try {
      scene = new SandBusScene(host, level, { mode: "playable", layoutMode: "fixed-portrait", audioBackend: "webaudio", googleBrandingEnabled: false, onInvalidate: () => {
        if (mounted)
          render(0);
      } });
    } catch (error) {
      const message = document.createElement("p");
      message.textContent = "This browser needs WebGL to show the complete 3D scene. Enable hardware acceleration and reload.";
      app.replaceChildren(message);
      throw error;
    }
    const progress = new LocalProgress(() => runtime);
    progress.restore();
    const flow = new LocalFlow({ host, sceneView: scene, data: level, active: true });
    const creator = new SandyCreator({ host: scene.stageHost, paused: () => flow.userPaused, pause: (paused) => {
      flow.setPaused(paused);
      if (paused)
        scene.stopAllAudio();
    } });
    const abort = new AbortController(), options = { signal: abort.signal };
    function reset() {
      progress.clear();
      runtime = new VehicleRuntime(level);
      scene.setData(level, { resetPlayback: true });
      flow.resetSession();
      render(0);
    }
    function render(delta) {
      const active = !document.hidden && !flow.userPaused;
      flow.setPlaybackActive(active);
      if (active && scene.hasLoadedCoreAssets())
        runtime.update(delta);
      if (active)
        flow.update(runtime);
      scene.render(runtime, { deltaSeconds: active ? delta : 0, playbackEnabled: active });
    }
    let previous = performance.now();
    function frame(now) {
      const delta = Math.max(0, Math.min(0.05, (now - previous) / 1e3));
      previous = now;
      render(delta);
      requestAnimationFrame(frame);
    }
    window.addEventListener("sandy:retry", reset, options);
    window.addEventListener("resize", () => {
      scene.resize();
      render(0);
    }, options);
    window.visualViewport?.addEventListener("resize", () => {
      scene.resize();
      render(0);
    }, options);
    document.addEventListener("visibilitychange", () => {
      previous = performance.now();
      if (document.hidden)
        scene.stopAllAudio();
    }, options);
    window.addEventListener("pagehide", () => {
      progress.save();
      scene.stopAllAudio();
    }, options);
    scene.root.addEventListener("pointerdown", () => {
      void scene.unlockAudio().catch(() => {
      });
    }, options);
    scene.root.addEventListener("pointerup", (event) => {
      if (flow.isBlockingGameplay() || runtime.status !== "running" || runtime.isPlayerInputLocked())
        return;
      const id = scene.pickVehicleId(event.clientX, event.clientY);
      if (id === null)
        return;
      const result = runtime.tapVehicleDetailed(id);
      scene.handleVehicleTapResult(id, result);
      flow.registerSceneInteraction(result.started, id);
      render(0);
    }, options);
    window.__busjamDebug = {
      getRuntimeSnapshot: () => runtime.getDebugSnapshot(),
      getSceneSnapshot: () => scene.getDebugSnapshot(),
      getVehicleScreenPoint: (id) => scene.getVehicleScreenPoint(id),
      getVehicleRenderDebug: (id) => scene.getVehicleRenderDebug(id)
    };
    void creator;
    mounted = true;
    render(0);
    requestAnimationFrame(frame);
  }
  void start().catch((error) => {
    console.error(error);
  });
})();
