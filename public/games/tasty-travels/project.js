"use strict";
(() => {
  // projects/tasty-travels/src/content/DrinkLevels.ts
  var object = (value) => {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw Error("Drink content requires objects.");
    return value;
  };
  function numeric(value, name, min, max) {
    if (typeof value !== "number" || !Number.isFinite(value) || value < min || value > max) throw Error("Invalid drink setting: " + name);
    return value;
  }
  function parseDrinkDocument(value) {
    const data = object(value);
    if (data.version !== 1 || typeof data.selected !== "string" || !Array.isArray(data.levels) || !data.levels.length) throw Error("Invalid drink level document.");
    const ids = /* @__PURE__ */ new Set(), levels = data.levels.map((value2) => {
      const level = object(value2), drop = object(level.drop);
      if (typeof level.id !== "string" || !/^[a-z0-9][a-z0-9-]{0,63}$/.test(level.id) || ids.has(level.id)) throw Error("Invalid/duplicate drink level id.");
      ids.add(level.id);
      if (!Array.isArray(level.spawnSequence) || !level.spawnSequence.length || level.spawnSequence.length > 2e3 || level.spawnSequence.some((tier) => typeof tier !== "number" || !Number.isInteger(tier) || tier < 0 || tier > 8)) throw Error("Drink spawn sequence requires tiers 0..8.");
      if (level.name !== void 0 && (typeof level.name !== "string" || !level.name.trim() || level.name.length > 64)) throw Error("Drink board name requires 1..64 characters.");
      return { id: level.id, ...typeof level.name === "string" ? { name: level.name.trim() } : {}, spawnSequence: [...level.spawnSequence], drop: { halfWidth: numeric(drop.halfWidth, "halfWidth", 1, 1e4), impulse: numeric(drop.impulse, "impulse", 1, 1e4), horizontalRatio: numeric(drop.horizontalRatio, "horizontalRatio", 0, 10), verticalRatio: numeric(drop.verticalRatio, "verticalRatio", 0.01, 10) } };
    });
    if (!ids.has(data.selected)) throw Error("Selected drink level does not exist.");
    return { version: 1, selected: data.selected, levels };
  }
  function selectedDrinkLevel(document2) {
    const level = document2.levels.find((level2) => level2.id === document2.selected);
    if (!level) throw Error("Selected drink level is missing.");
    return structuredClone(level);
  }

  // projects/tasty-travels/src/rendering/DrinkSkin.ts
  var files = ["cozy-beach-portrait-v1.png", "cozy-beach-landscape-v1.png", "cozy-drinks-ui-atlas-v1.png", "cozy-blank-panels-v1.png"];
  async function loadDrinkSkin() {
    const images = await Promise.all(files.map(async (file) => {
      const image = new Image();
      image.src = "./assets/images/skin/" + file;
      await image.decode();
      return image;
    }));
    window.drinkSkinImages = images;
  }

  // projects/tasty-travels/src/content/DrinkRepository.ts
  var drinkDesignKey = "new01.tasty.designs.v1";
  var DrinkRepository = class {
    storage;
    base;
    designs = { version: 1, selected: null, levels: [] };
    unreadable = false;
    notice = null;
    constructor(storage, base) {
      this.storage = storage;
      this.base = structuredClone(base);
      try {
        const raw = storage.getItem(drinkDesignKey);
        if (raw !== null) {
          const value = JSON.parse(raw);
          if (!value || value.version !== 1 || !Array.isArray(value.levels) || value.selected !== null && typeof value.selected !== "string") throw Error("Invalid saved board record.");
          const next = { version: 1, selected: value.selected, levels: value.levels };
          this.validate(next);
          this.designs = structuredClone(next);
        }
      } catch {
        this.unreadable = true;
        this.notice = "Saved boards could not load. Original boards remain playable; saved data has been retained.";
      }
    }
    validate(value) {
      return parseDrinkDocument({ version: 1, selected: value.selected ?? this.base.selected, levels: [...this.base.levels, ...value.levels] });
    }
    commit(next) {
      if (this.unreadable) throw Error("Saved board data needs repair before it can be replaced.");
      this.validate(next);
      this.storage.setItem(drinkDesignKey, JSON.stringify(next));
      this.designs = structuredClone(next);
      this.notice = null;
    }
    document() {
      return this.validate(this.designs);
    }
    all() {
      return this.document().levels;
    }
    selected() {
      return selectedDrinkLevel(this.document());
    }
    isCustom(id) {
      return this.designs.levels.some((level) => level.id === id);
    }
    save(draft) {
      let id = draft.id;
      if (!this.isCustom(id)) {
        let suffix = 0;
        const prefix = "custom-" + Date.now().toString(36);
        id = prefix;
        while (this.all().some((level2) => level2.id === id)) id = prefix + "-" + ++suffix;
      }
      const level = parseDrinkDocument({ version: 1, selected: id, levels: [{ ...draft, id }] }).levels[0], levels = this.designs.levels.filter((item) => item.id !== id);
      levels.push(level);
      this.commit({ version: 1, selected: id, levels });
      return structuredClone(level);
    }
    select(id) {
      this.commit({ ...this.designs, selected: id });
    }
    remove(id) {
      if (!this.isCustom(id)) throw Error("Original source boards cannot be deleted.");
      this.commit({ version: 1, selected: this.designs.selected === id ? this.base.selected : this.designs.selected, levels: this.designs.levels.filter((level) => level.id !== id) });
    }
  };

  // projects/tasty-travels/src/editor/CreatorArtwork.ts
  var creatorPanel = "./assets/images/editor/creator-panel-v1.png";
  var creatorAtlas = "./assets/images/editor/creator-atlas-v1.png";
  async function loadCreatorArtwork() {
    await Promise.all([creatorPanel, creatorAtlas].map(async (source) => {
      const image = new Image();
      image.src = source;
      await image.decode();
      if (!image.naturalWidth || !image.naturalHeight) throw Error("Creator artwork unavailable.");
    }));
  }
  var windows = [
    [18, 45, 301, 304],
    [327, 45, 300, 304],
    [632, 45, 299, 304],
    [939, 45, 302, 304],
    [18, 348, 302, 307],
    [327, 348, 300, 307],
    [632, 348, 299, 307],
    [939, 348, 302, 307],
    [10, 675, 312, 240],
    [325, 675, 303, 240],
    [632, 675, 299, 240],
    [937, 654, 307, 268],
    [10, 929, 312, 297],
    [323, 929, 307, 297],
    [630, 929, 307, 297],
    [937, 929, 307, 297]
  ];
  var clipSerial = 0;
  function creatorGraphic(index) {
    const rect = windows[index];
    if (!rect) throw Error("Unknown creator graphic.");
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"), image = document.createElementNS(svg.namespaceURI, "image"), defs = document.createElementNS(svg.namespaceURI, "defs"), clip = document.createElementNS(svg.namespaceURI, "clipPath"), clipRect = document.createElementNS(svg.namespaceURI, "rect"), id = "drink-sprite-" + ++clipSerial;
    svg.setAttribute("viewBox", rect.join(" "));
    svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
    svg.setAttribute("aria-hidden", "true");
    clip.setAttribute("id", id);
    for (const [key, value] of Object.entries({ x: rect[0], y: rect[1], width: rect[2], height: rect[3] })) clipRect.setAttribute(key, String(value));
    clip.append(clipRect);
    defs.append(clip);
    image.setAttribute("clip-path", "url(#" + id + ")");
    image.setAttribute("href", creatorAtlas);
    image.setAttribute("width", "1254");
    image.setAttribute("height", "1254");
    svg.append(defs, image);
    return svg;
  }
  function creatorStyle() {
    const style = document.createElement("style");
    style.textContent = `
    .drink-creator-open{position:fixed;left:50%;top:8px;transform:translateX(-50%);width:40px;height:40px;z-index:10002}
    @media(orientation:landscape){.drink-creator-open{left:auto;right:8px;top:auto;bottom:8px;transform:none}}
    .drink-creator-open,.drink-creator-paper button{padding:0;border:0;background:none;box-shadow:none;cursor:pointer}
    .drink-creator-open svg,.drink-creator-paper button svg{display:block;width:100%;height:100%}
    .drink-creator-backdrop{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;z-index:10010}
    .drink-creator-backdrop[hidden]{display:none}
    .drink-creator-paper{position:relative;flex:none;width:360px;height:450px;transform:scale(var(--creator-scale,1));transform-origin:center}
    .drink-creator-paper>img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;pointer-events:none}
    .drink-creator-form{position:absolute;left:30px;top:44px;width:300px;display:grid;grid-template-rows:40px 64px 64px 76px 90px 28px;gap:4px;text-align:left}
    .drink-creator-actions{display:flex;align-items:center;justify-content:space-between}
    .drink-creator-actions button{width:40px;height:40px}
    .drink-creator-row{display:flex;align-items:center;gap:8px;min-width:0}
    .drink-creator-label{width:84px;height:64px;flex:none}
    .drink-creator-row input,.drink-creator-row select,.drink-creator-row textarea{box-sizing:border-box;width:196px;min-width:0;padding:4px;border:0;background:none;box-shadow:none;font:16px/1.3 sans-serif;color:#254d47;user-select:text}
    .drink-creator-row textarea{height:80px;resize:none}
    .drink-creator-palette{display:grid;grid-template-columns:repeat(5,34px);gap:3px}
    .drink-creator-palette button{position:relative;width:34px;height:34px}
    .drink-creator-palette span{position:absolute;inset:0;display:grid;place-items:center;font:bold 17px sans-serif;color:#254d47;pointer-events:none}
    .drink-creator-status{margin:0;align-self:center;text-align:center;font:13px/1.2 sans-serif;color:#254d47}
    .drink-creator-paper button:disabled{opacity:.35;cursor:default}
    .drink-creator-paper button:focus-visible svg,.drink-creator-open:focus-visible svg{opacity:.65}
    `;
    return style;
  }

  // projects/tasty-travels/src/editor/DrinkCreator.ts
  var displayName = (level) => level.name ?? (level.id === "seaside-original" ? "Original drinks" : level.id === "two-order-practice" ? "Two-order practice" : level.id);
  var DrinkCreator = class {
    trigger = document.createElement("button");
    modal = document.createElement("div");
    paper = document.createElement("div");
    name = document.createElement("input");
    sequence = document.createElement("textarea");
    select = document.createElement("select");
    status = document.createElement("p");
    style = creatorStyle();
    ports;
    draft;
    restore;
    disposed = false;
    removeButton;
    resize = () => this.paper.style.setProperty("--creator-scale", String(Math.min(1.35, (innerWidth - 16) / 360, (innerHeight - 16) / 450)));
    keys = (event) => {
      if (event.key === "Escape" && !this.modal.hidden) {
        event.preventDefault();
        event.stopImmediatePropagation();
        this.close();
      } else if (event.code === "KeyE" && !event.ctrlKey && !event.metaKey && !event.altKey && !event.repeat && !(event.target instanceof HTMLElement && event.target.closest("input,textarea,select"))) {
        event.preventDefault();
        event.stopImmediatePropagation();
        this.modal.hidden ? this.open() : this.close();
      }
    };
    constructor(ports) {
      this.ports = ports;
      this.draft = ports.repository.selected();
      this.style.dataset.drinkCreator = "";
      document.head.append(this.style);
      this.trigger.type = "button";
      this.trigger.className = "drink-creator-open";
      this.trigger.dataset.drinkUi = "";
      this.trigger.setAttribute("aria-label", "Create a board");
      this.trigger.setAttribute("aria-expanded", "false");
      this.trigger.append(creatorGraphic(0));
      this.trigger.onclick = () => this.open();
      this.modal.className = "drink-creator-backdrop";
      this.modal.dataset.drinkUi = "";
      this.modal.hidden = true;
      this.modal.setAttribute("role", "dialog");
      this.modal.setAttribute("aria-label", "Create a board");
      this.modal.setAttribute("aria-modal", "true");
      this.paper.className = "drink-creator-paper";
      const image = document.createElement("img");
      image.src = creatorPanel;
      image.alt = "";
      this.paper.append(image);
      const form = document.createElement("div");
      form.className = "drink-creator-form";
      this.paper.append(form);
      this.modal.append(this.paper);
      const actions = document.createElement("div");
      actions.className = "drink-creator-actions";
      form.append(actions);
      actions.append(this.button("New board", 1, () => this.newBoard()), this.button("Save board", 2, () => this.save(false)), this.button("Play board", 3, () => this.save(true)));
      this.removeButton = this.button("Delete board", 5, () => this.remove());
      actions.append(this.removeButton, this.button("Undo last drink", 6, () => {
        const sequence = this.sequence.value.trim().split(/[,\s]+/).filter(Boolean);
        sequence.pop();
        this.sequence.value = sequence.join(", ");
      }), this.button("Close creator", 4, () => this.close()));
      this.select.setAttribute("aria-label", "Saved boards");
      this.select.onchange = () => {
        const level = this.ports.repository.all().find((level2) => level2.id === this.select.value);
        if (level) {
          this.draft = level;
          this.fill();
        }
      };
      this.row(form, 11, this.select);
      this.name.maxLength = 64;
      this.name.setAttribute("aria-label", "Board name");
      this.row(form, 12, this.name);
      const palette = document.createElement("div");
      palette.className = "drink-creator-palette";
      for (let tier = 0; tier < 9; tier++) {
        const button = this.button("Add drink tier " + tier, 9, () => {
          const current = this.sequence.value.trim();
          this.sequence.value = current ? current + ", " + tier : String(tier);
        });
        const text = document.createElement("span");
        text.textContent = String(tier);
        button.append(text);
        palette.append(button);
      }
      this.row(form, 13, palette);
      this.sequence.setAttribute("aria-label", "Drink sequence");
      this.sequence.spellcheck = false;
      this.row(form, 14, this.sequence);
      this.status.className = "drink-creator-status";
      this.status.setAttribute("role", "status");
      form.append(this.status);
      this.refreshOptions();
      this.fill();
      this.resize();
      document.body.append(this.trigger, this.modal);
      document.addEventListener("keydown", this.keys, true);
      window.addEventListener("resize", this.resize);
    }
    button(label, graphic, action) {
      const button = document.createElement("button");
      button.type = "button";
      button.setAttribute("aria-label", label);
      button.title = label;
      button.append(creatorGraphic(graphic));
      button.onclick = () => {
        if (!this.disposed) action();
      };
      return button;
    }
    row(parent, label, control) {
      const row = document.createElement("div");
      row.className = "drink-creator-row";
      const image = creatorGraphic(label);
      image.classList.add("drink-creator-label");
      row.append(image, control);
      parent.append(row);
    }
    refreshOptions() {
      this.select.replaceChildren();
      for (const level of this.ports.repository.all()) {
        const option = document.createElement("option");
        option.value = level.id;
        option.textContent = displayName(level);
        this.select.append(option);
      }
      this.select.value = this.draft.id;
    }
    fill() {
      this.name.value = displayName(this.draft);
      this.sequence.value = this.draft.spawnSequence.join(", ");
      this.select.value = this.draft.id;
      this.removeButton.disabled = !this.ports.repository.isCustom(this.draft.id);
      this.status.textContent = this.ports.repository.notice ?? "";
    }
    newBoard() {
      this.draft = { ...this.ports.repository.selected(), id: "new-board", name: "My drinks", spawnSequence: [6, 6, 8, 8] };
      this.fill();
    }
    read() {
      const tokens = this.sequence.value.trim().split(/[,\s]+/).filter(Boolean);
      if (tokens.some((token) => !/^[0-8]$/.test(token))) throw Error("Use drink tiers 0 to 8, separated by commas.");
      return parseDrinkDocument({ version: 1, selected: this.draft.id, levels: [{ ...this.draft, name: this.name.value, spawnSequence: tokens.map(Number) }] }).levels[0];
    }
    save(play) {
      try {
        const value = this.read(), describe = (level) => ({ name: displayName(level), spawnSequence: level.spawnSequence, drop: level.drop }), unchanged = JSON.stringify(describe(value)) === JSON.stringify(describe(this.draft));
        if (play && unchanged && this.ports.repository.all().some((level) => level.id === value.id)) this.ports.repository.select(value.id);
        else this.draft = this.ports.repository.save(value);
        this.refreshOptions();
        this.fill();
        this.status.textContent = "Saved locally.";
        if (play) this.ports.reload();
      } catch (error) {
        this.status.textContent = error instanceof Error ? error.message : String(error);
      }
    }
    remove() {
      try {
        this.ports.repository.remove(this.draft.id);
        this.draft = this.ports.repository.selected();
        this.refreshOptions();
        this.fill();
        this.status.textContent = "Board deleted.";
      } catch (error) {
        this.status.textContent = error instanceof Error ? error.message : String(error);
      }
    }
    open() {
      if (this.disposed || !this.modal.hidden) return;
      this.restore = this.ports.pause();
      this.modal.hidden = false;
      this.trigger.setAttribute("aria-expanded", "true");
      this.resize();
      this.name.focus();
    }
    close() {
      if (this.modal.hidden) return;
      this.modal.hidden = true;
      this.trigger.setAttribute("aria-expanded", "false");
      this.restore?.();
      this.restore = void 0;
      this.trigger.focus();
    }
    dispose() {
      if (this.disposed) return;
      this.disposed = true;
      this.close();
      document.removeEventListener("keydown", this.keys, true);
      window.removeEventListener("resize", this.resize);
      this.trigger.remove();
      this.modal.remove();
      this.style.remove();
    }
  };

  // projects/tasty-travels/src/editor/StartDrinkCreator.ts
  function startDrinkCreator(repository) {
    let stopped = false, artReady = false, frame = null, creator;
    const globals = window;
    const tick = () => {
      if (stopped) return;
      const engine = globals.cc, game = engine?.director.getScene()?.getChildByName("Canvas")?.getComponent("GameScript");
      if (artReady && engine && game && game.toolNum > 0) {
        frame = null;
        creator = new DrinkCreator({ repository, reload: () => location.reload(), pause: () => {
          const input = game.getDrinkInput(), wasPaused = engine.director.isPaused();
          input.pause();
          engine.director.pause();
          return () => {
            input.resume();
            if (!wasPaused) engine.director.resume();
          };
        } });
        globals.drinkCreator = creator;
      } else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    const stop = () => {
      if (stopped) return;
      stopped = true;
      if (frame !== null) cancelAnimationFrame(frame);
      creator?.dispose();
      if (globals.drinkCreator === creator) delete globals.drinkCreator;
      window.removeEventListener("pagehide", leave);
    };
    const leave = (event) => {
      if (!event.persisted) stop();
    };
    window.addEventListener("pagehide", leave);
    void loadCreatorArtwork().then(() => {
      artReady = true;
    }).catch(() => {
      if (stopped) return;
      stop();
      const message = document.createElement("p");
      message.setAttribute("role", "alert");
      message.textContent = "Creator artwork could not load. Press R to retry.";
      message.style.cssText = "position:fixed;top:8px;left:8px;right:8px;z-index:10020;color:#254d47;font:16px sans-serif";
      document.body.append(message);
    });
    return stop;
  }

  // projects/tasty-travels/src/platform/DrinkProject.ts
  var project = window;
  var uiInput = (event) => {
    project.drinkUiInput = event.target instanceof Element && !!event.target.closest("[data-drink-ui]");
  };
  var inputEvents = ["pointerdown", "pointermove", "pointerup", "pointercancel", "mousedown", "mousemove", "mouseup", "touchstart", "touchmove", "touchend", "touchcancel"];
  for (const type of inputEvents) window.addEventListener(type, uiInput, { capture: true, passive: true });
  var restart = (event) => {
    const target = event.target;
    if (event.code !== "KeyR" || event.ctrlKey || event.metaKey || event.altKey || event.repeat || target instanceof HTMLElement && (target.isContentEditable || !!target.closest("input,textarea,select"))) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (window.dispatchEvent(new Event("new01:restart", { cancelable: true }))) location.reload();
  };
  document.addEventListener("keydown", restart, true);
  window.addEventListener("pagehide", (event) => {
    if (!event.persisted) {
      document.removeEventListener("keydown", restart, true);
      for (const type of inputEvents) window.removeEventListener(type, uiInput, true);
    }
  });
  project.drinkProjectReady = (async () => {
    try {
      await loadDrinkSkin();
      const response = await fetch("./content/levels.json");
      if (!response.ok) throw Error("Drink board file unavailable.");
      const document2 = parseDrinkDocument(await response.json()), repository = new DrinkRepository(localStorage, document2);
      project.drinkRepository = repository;
      project.drinkLevel = repository.selected();
      startDrinkCreator(repository);
    } catch (error) {
      const label = document.createElement("p");
      label.setAttribute("role", "alert");
      label.textContent = "This board could not load. Check its local content and artwork, then press R to retry.";
      label.style.cssText = "position:fixed;top:16px;left:16px;right:16px;z-index:10000;color:#352440;font:18px sans-serif";
      document.body.append(label);
      throw error;
    }
  })();
  void project.drinkProjectReady.catch(() => {
  });
})();
