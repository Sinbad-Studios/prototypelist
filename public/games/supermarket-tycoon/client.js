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

  // projects/supermarket-tycoon/src/toyshop/Concept.ts
  var concept = {
    name: "Toy Tide Workshop",
    bindings: {
      floatingFish: "Floating wooden toy kits",
      cutter: "Kit-opening press",
      slices: "Collectible toy bricks",
      shopCounter: "Gift packing counter",
      cash: "Workshop tokens",
      workers: "Workshop helpers",
      truck: "Gift delivery truck"
    },
    palette: {
      lawn: 11062706,
      water: 10409936,
      deckSide: 14268562,
      machine: 7581593,
      trim: 15707022,
      cream: 16772555
    }
  };

  // projects/supermarket-tycoon/src/toyshop/TokenModel.ts
  var tokenModel = { radius: 0.19, height: 0.095, segments: 24 };
  function tokenCap(image) {
    const canvas = document.createElement("canvas");
    const size = Math.max(image.naturalWidth, image.naturalHeight);
    canvas.width = canvas.height = size;
    canvas.getContext("2d").drawImage(image, (size - image.naturalWidth) / 2, (size - image.naturalHeight) / 2, image.naturalWidth, image.naturalHeight);
    return canvas;
  }

  // projects/supermarket-tycoon/src/toyshop/WorkshopSkin.ts
  function contain(context, image, x, y, w, h) {
    if (!image?.naturalWidth)
      return;
    const ratio = Math.min(w / image.naturalWidth, h / image.naturalHeight), width = image.naturalWidth * ratio, height = image.naturalHeight * ratio;
    context.drawImage(image, x + (w - width) / 2, y + (h - height) / 2, width, height);
  }
  function drawWorkshopPad(canvas, images, icon, remaining, _progress, _pulse) {
    const context = canvas.getContext("2d");
    if (!context)
      return;
    const size = canvas.width, unit = size / 256;
    context.clearRect(0, 0, size, size);
    contain(context, images.workshopPanel, 0, 0, size, size);
    const key = icon === "worker" || icon === "clerk" || icon === "clerkUp" ? "workshopHelper" : icon === "up" || icon === "conveyor" ? "workshopPress" : icon === "register" ? "workshopBag" : "workshopBlocks";
    contain(context, images[key], 60 * unit, 25 * unit, 136 * unit, 128 * unit);
    contain(context, images.workshopToken, 28 * unit, 171 * unit, 44 * unit, 44 * unit);
    context.font = `900 ${Math.max(30, 44 - String(Math.ceil(remaining)).length * 2) * unit}px Arial`;
    context.fillStyle = "#354f46";
    context.textBaseline = "middle";
    context.textAlign = "center";
    context.fillText(String(Math.max(0, Math.ceil(remaining))), 155 * unit, 195 * unit, 144 * unit);
  }
  function installWorkshopSkin(native) {
    const host2 = window, { game, scene } = native;
    scene.background = scene.background.setHex(concept.palette.lawn);
    const palette = /* @__PURE__ */ new Map([
      [6473274, concept.palette.lawn],
      [8377930, 9550245],
      [14918266, concept.palette.deckSide],
      [14193770, concept.palette.trim],
      [5001047, 13161915],
      [3890912, concept.palette.machine],
      [3817290, concept.palette.machine],
      [15331061, concept.palette.cream],
      [16777215, 16777215],
      [14692400, concept.palette.trim],
      [9115164, concept.palette.machine],
      [16769984, concept.palette.cream]
    ]);
    const seen = /* @__PURE__ */ new Set();
    scene.traverse((node) => {
      const mesh = node;
      if (!mesh.isMesh)
        return;
      for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
        if (!material || seen.has(material))
          continue;
        seen.add(material);
        const value = material;
        if (value.color) {
          const replacement = palette.get(value.color.getHex());
          if (replacement !== void 0)
            value.color.setHex(replacement);
        }
      }
    });
    game.mgRoot.traverse((node) => {
      const mesh = node;
      if (!mesh.isMesh)
        return;
      for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
        material.onBeforeCompile = (shader) => {
          shader.fragmentShader = shader.fragmentShader.replace("#include <map_fragment>", `#include <map_fragment>
        #ifdef USE_MAP
        if(vMapUv.x > 0.414 && vMapUv.x < 0.480 && vMapUv.y < 0.105) diffuseColor.rgb = vec3(0.34,0.65,0.48);
        #endif`);
        };
        material.customProgramCacheKey = () => "workshop-fabric-v1";
        material.needsUpdate = true;
      }
    });
    game.piecePool.mesh.name = "WorkshopToyBricks";
    const setMap = (material, image) => {
      const texture = new host2.__toyshopEngine.Texture();
      texture.image = image;
      texture.colorSpace = "srgb";
      texture.needsUpdate = true;
      material.map = texture;
      if (material.emissiveMap)
        material.emissiveMap = texture;
      material.color?.setHex(16777215);
      material.needsUpdate = true;
    };
    const cashMaterial = game.cashPool.mesh.material;
    if (game.imgEls.workshopToken) {
      cashMaterial.vertexColors = false;
      cashMaterial.metalness = 0;
      cashMaterial.roughness = 0.8;
      setMap(cashMaterial, tokenCap(game.imgEls.workshopToken));
      cashMaterial.transparent = true;
      cashMaterial.alphaTest = 0.08;
      const side = cashMaterial.clone();
      side.map = null;
      side.emissiveMap = null;
      side.color?.setHex(15184736);
      side.transparent = false;
      side.alphaTest = 0;
      game.cashPool.mesh.geometry = new host2.__toyshopEngine.CylinderGeometry(tokenModel.radius, tokenModel.radius, tokenModel.height, tokenModel.segments);
      game.cashPool.mesh.material = [side, cashMaterial, cashMaterial];
      game.cashPool.mesh.name = "WorkshopTokens";
    }
    const surface = new Image();
    surface.onload = () => {
      for (const counter of Object.values(game.counters))
        counter.group.traverse((mesh) => {
          if (!mesh.isMesh)
            return;
          for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material])
            setMap(material, surface);
        });
    };
    surface.src = "./assets/toyshop/images/star-wood-surface-v1.png";
    game.guide.arrowHolder.traverse((mesh) => {
      if (!mesh.isMesh)
        return;
      for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
        const mapped = material;
        mapped.map = null;
        mapped.color?.setHex(concept.palette.trim);
        mapped.needsUpdate = true;
      }
    });
    const root = native.ui.root;
    root.querySelector("#mg-seven-hud")?.remove();
    root.querySelector("#end")?.remove();
    const money = root.querySelector("#money");
    if (money) {
      const panel = document.createElement("img");
      panel.src = game.imgEls.workshopPill?.src ?? "";
      panel.className = "token-panel";
      panel.alt = "";
      money.prepend(panel);
      money.before(panel);
    }
    root.querySelectorAll(".stick img,.tut img,.snd").forEach((image) => image.style.objectFit = "contain");
    const sound = root.querySelector(".snd");
    if (sound) {
      sound.setAttribute("role", "button");
      sound.tabIndex = 0;
      sound.alt = "Toggle sound";
      sound.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          sound.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
          event.preventDefault();
        }
      });
    }
    host2.__toyshopSkin = { name: concept.name, ready: true, resource: "wooden-toy-brick" };
  }

  // projects/supermarket-tycoon/src/toyshop/SpriteAtlas.ts
  async function loadWorkshopSprites() {
    const base = "./assets/toyshop/", sheet = await fetch(base + "ui-frames.json").then((response) => response.json());
    const atlas = new Image();
    atlas.src = base + sheet.atlas;
    await atlas.decode();
    if (atlas.naturalWidth !== sheet.size[0] || atlas.naturalHeight !== sheet.size[1])
      throw Error("Atlas dimensions changed; review the frame manifest.");
    const sprites = {};
    for (const [name, [x, y, width, height]] of Object.entries(sheet.frames)) {
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext("2d");
      if (!context)
        throw Error("Canvas unavailable");
      context.drawImage(atlas, x, y, width, height, 0, 0, width, height);
      sprites[name] = canvas.toDataURL("image/png");
    }
    return sprites;
  }

  // projects/supermarket-tycoon/src/toyshop/BrowserHost.ts
  var host = window;
  enforceNoDownloads();
  Object.assign(window, { drawWorkshopPad, installToyShop: (native) => {
    installWorkshopSkin(native);
    installPresentation();
  } });
  var style = document.createElement("style");
  style.textContent = "html,body{margin:0;width:100%;height:100%;overflow:hidden;overscroll-behavior:none}#mg-seven-hud,#ec,#dl{display:none!important}";
  document.head.append(style);
  host.MGAd = { played: () => {
  }, cta: () => {
  }, complete: () => window.dispatchEvent(new Event("toyshop:complete")), t: (key) => key === "drag" ? "Drag to move" : key, fit: () => {
  }, dragKey: "dragToMove" };
  host.MGIntro = { ready: () => {
    host.__ready = true;
  }, fail: () => {
    throw Error("Game scene failed to load");
  } };
  var readySprites = {};
  async function start() {
    const [assets, sprites] = await Promise.all([fetch("./assets.json").then((response) => response.json()), loadWorkshopSprites()]);
    readySprites = sprites;
    for (const [key, value] of Object.entries(assets.img))
      if (value.startsWith("workshop-sprite:"))
        assets.img[key] = sprites[value.slice("workshop-sprite:".length)];
    assets.img.dragToMove = sprites.pill;
    host.__ASSETS = assets;
    Object.assign(window, { __toyshopSprites: sprites });
    await new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "./engine.js";
      script.onload = () => resolve();
      script.onerror = () => reject(Error("Engine unavailable"));
      document.body.append(script);
    });
    host.superApp?.init();
  }
  void start().catch((error) => {
    const message = document.createElement("p");
    message.setAttribute("role", "alert");
    message.textContent = String(error);
    document.body.append(message);
  });
  function installPresentation() {
    const tutorial = document.querySelector("#ui .tut .txt");
    if (tutorial) {
      const text = document.createElement("div");
      text.className = "txt txtd";
      text.textContent = "Drag to move";
      tutorial.replaceWith(text);
    }
    const reset = document.createElement("style");
    reset.textContent = `
    #mg-seven-hud,#end{display:none!important}
    #money{top:max(26px,env(safe-area-inset-top));right:max(30px,env(safe-area-inset-right));height:32px;min-width:60px;padding:0;background:none;border:0;border-radius:0;box-shadow:none;line-height:32px;color:#354f46;text-align:center}
    #money:before{left:-38px;top:0;width:34px;height:34px}
    .token-panel{position:fixed;right:8px;top:0;width:154px;height:auto;pointer-events:none;object-fit:contain}
    #ui .tut .txtd{font:700 20px/1.2 Arial;color:#304e43;-webkit-text-stroke:0;text-shadow:none}
    #ui .tut img.track{top:0;height:auto;object-fit:contain}
    #ui .tut img.hand{top:15px;height:auto;object-fit:contain}
    .workshop-result{position:fixed;inset:0;z-index:30;display:flex;align-items:center;justify-content:center;pointer-events:auto}
    .workshop-result section{position:relative;width:min(86vw,400px);aspect-ratio:303/290;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:24px;color:#354f46;font:700 clamp(18px,5vw,24px) Arial}
    .workshop-result .frame{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;z-index:-1}
    .workshop-result button{padding:0;border:0;background:none;width:70px;height:70px;cursor:pointer}
    .workshop-result button img{width:100%;height:100%;object-fit:contain}
    @media(max-width:480px){#ui .tut{bottom:15%}#ui .snd{bottom:max(20px,env(safe-area-inset-bottom))}}
  `;
    document.head.append(reset);
    window.addEventListener("toyshop:complete", () => {
      if (document.querySelector(".workshop-result"))
        return;
      const sprites = readySprites;
      const overlay = document.createElement("div");
      overlay.className = "workshop-result";
      overlay.innerHTML = `<section aria-label="Workshop complete"><img class="frame" src="${sprites.panel}" alt=""><span>Workshop complete</span><button type="button" aria-label="Play again"><img src="${sprites.replay}" alt=""></button></section>`;
      overlay.querySelector("button")?.addEventListener("click", () => location.reload());
      document.body.append(overlay);
    });
  }
})();
