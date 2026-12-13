"use strict";
(() => {
  // tools/new01/shared/download-policy.ts
  function enforceNoDownloads() {
    const blocked = (anchor) => {
      if (anchor.hasAttribute("download")) return true;
      try {
        const url = new URL(anchor.href, location.href);
        return url.origin !== location.origin || !/^https?:$/.test(url.protocol) || !url.pathname.startsWith("/dist/") || !/\/$|\/index\.html$/.test(url.pathname);
      } catch {
        return true;
      }
    };
    const nativeClick = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function() {
      if (!blocked(this)) nativeClick.call(this);
    };
    document.addEventListener("click", (event) => {
      const anchor = event.composedPath().find((node) => node instanceof HTMLAnchorElement);
      if (anchor && blocked(anchor)) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    }, true);
    document.addEventListener("submit", (event) => {
      event.preventDefault();
      event.stopImmediatePropagation();
    }, true);
    Object.defineProperty(window, "open", { value: () => null, writable: false, configurable: false });
    if ("showSaveFilePicker" in window) Object.defineProperty(window, "showSaveFilePicker", { value: () => Promise.reject(new DOMException("File downloads are disabled.", "NotAllowedError")), configurable: false, writable: false });
  }

  // projects/sand-blocks/src/platform/DashboardConfiguration.ts
  var record = (value) => value !== null && typeof value === "object" && !Array.isArray(value) ? value : null;
  var source = (value) => {
    const item = record(value);
    return item && typeof item.src === "string" && item.src ? item.src : null;
  };
  function translate(data, path, value) {
    const parts = path.split(".");
    let current = data;
    for (let index = 0; index < parts.length; index++) {
      const key = parts[index];
      if (key === "__proto__" || key === "prototype" || key === "constructor" || !current || typeof current !== "object" || !Object.hasOwn(current, key)) return;
      const target = current;
      if (index === parts.length - 1) target[key] = value;
      else current = target[key];
    }
  }
  function normalizeDashboard(data, language = "en") {
    const store = record(data.__store__);
    if (store) {
      const visited = /* @__PURE__ */ new WeakSet();
      const walk = (value) => {
        if (!value || typeof value !== "object" || visited.has(value)) return;
        visited.add(value);
        for (const [key, item] of Object.entries(value)) {
          if (key === "__store__") continue;
          if (item && typeof item === "object") walk(item);
          else if (typeof item === "string" && item.startsWith("__stored__:")) {
            const name = item.slice("__stored__:".length);
            if (Object.hasOwn(store, name)) value[key] = store[name];
          }
        }
      };
      walk(data);
    }
    const localization = record(data.__localization__), translations = record(localization?.translations);
    if (translations) {
      const fallback = typeof localization?.defaultLanguage === "string" ? localization.defaultLanguage : "en";
      const entries = record(translations[language.split("-")[0]]) ?? record(translations[fallback]);
      if (entries) for (const [path, value] of Object.entries(entries)) translate(data, path, value);
    }
    const music = record(data.musicSrc);
    if (music && record(music.custom)) {
      const custom = record(music.custom), song = record(music.song), sound = record(music.sound);
      let selected = custom?.enable ? source(custom) : null;
      if (song?.enable && source(song)) selected = source(song);
      else if (sound?.enable && source(sound)) selected = source(sound);
      data.musicSrc = selected;
    }
    for (const [key, value] of Object.entries(data)) {
      const item = record(value), sfx = record(item?.sfx);
      if (!item || !sfx) continue;
      const custom = record(item.custom);
      data[key] = custom?.enable && source(custom) ? source(custom) : source(sfx);
    }
  }

  // projects/sand-blocks/src/render/theme.ts
  var sandArtwork = {
    scenery: "./assets/images/skin/sand-art-studio-v1.png",
    action: "./assets/images/skin/mint-action-tile-v1.png",
    creator: "./assets/images/skin/sand-creator-icon-v1.png",
    hand: "./assets/images/skin/mint-tutorial-hand-v1.png"
  };
  var craftSceneryAsset = sandArtwork.scenery;
  function applySandCraftTheme(data) {
    Object.assign(data, { wallColor: "#7caba2", sandWallColor: "#b4d2bc", sandFloorColor: "#e7d6b4", floorColorA: "#f4e4cd", floorColorB: "#e5d7bc", floorBg: "#f8ecdb", sandWallRoughness: 0.88, sandWallMetalness: 0, wallRoughness: 0.94, wallMetalness: 0, handSrc: sandArtwork.hand });
    for (let index = 0; index < 24; index++) {
      data["boxRoughness" + index] = 0.84;
      data["boxMetalness" + index] = 0;
      data["boxFloorRoughness" + index] = 0.9;
      data["boxFloorMetalness" + index] = 0;
    }
    data.tutorialText = { text: "Drag a box to the sand", color: "#334c48", stroke: { color: "#fff6e5", thickness: 2 }, shadow: { enabled: false, color: "#000000", alpha: 0, angle: 0, distance: 0, blur: 0 }, multiline: { enabled: false } };
  }

  // projects/sand-blocks/src/platform/MobileViewport.ts
  function observeMobileViewport() {
    const root = document.documentElement, style = document.createElement("style");
    style.textContent = "html,body{margin:0;padding:0;width:100%!important;height:100%!important;overflow:hidden;overscroll-behavior:none}body>canvas{touch-action:none}";
    document.head.append(style);
    const keys = ["--sand-visible-height", "--sand-visible-top", "--sand-creator-top"];
    const previous = keys.map((key) => root.style.getPropertyValue(key));
    const update = () => {
      const view = window.visualViewport, height = view?.height ?? innerHeight;
      root.style.setProperty(keys[0], height + "px");
      root.style.setProperty(keys[1], (view?.offsetTop ?? 0) + "px");
      root.style.setProperty(keys[2], Math.min(120, Math.max(24, height * 0.14)) + "px");
    };
    update();
    window.addEventListener("resize", update);
    window.visualViewport?.addEventListener("resize", update);
    window.visualViewport?.addEventListener("scroll", update);
    return () => {
      window.removeEventListener("resize", update);
      window.visualViewport?.removeEventListener("resize", update);
      window.visualViewport?.removeEventListener("scroll", update);
      style.remove();
      keys.forEach((key, index) => {
        if (previous[index]) root.style.setProperty(key, previous[index]);
        else root.style.removeProperty(key);
      });
    };
  }

  // projects/sand-blocks/src/platform/SandBrowserHost.ts
  var SandBrowserHost = class {
    stopViewport = observeMobileViewport();
    disposed = false;
    restart = (event) => {
      const target = event.target;
      if (this.disposed || event.code !== "KeyR" || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
      if (target instanceof HTMLElement && (target.isContentEditable || !!target.closest("input,textarea,select"))) return;
      event.preventDefault();
      window.dispatchEvent(new Event("new01:restart", { cancelable: true }));
    };
    constructor() {
      document.addEventListener("keydown", this.restart);
    }
    dispose() {
      if (!this.disposed) {
        this.disposed = true;
        document.removeEventListener("keydown", this.restart);
        this.stopViewport();
      }
    }
  };
  var globals = window;
  globals.sandBrowserHost?.dispose();
  globals.sandBrowserHost = new SandBrowserHost();
  globals.normalizeSandConfiguration = (data, language) => {
    normalizeDashboard(data, language);
    applySandCraftTheme(data);
  };
  if (!globals.sandDownloadPolicyInstalled) {
    enforceNoDownloads();
    globals.sandDownloadPolicyInstalled = true;
  }
})();
