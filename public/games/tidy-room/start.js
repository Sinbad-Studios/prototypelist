"use strict";
(() => {
  // projects/tidy-room/src/platform/RoomStartupError.ts
  function showRoomStartupError(error, doc = document, retry = () => location.reload()) {
    const root = doc.getElementById("preloader"), inner = doc.getElementById("preloader-inner");
    if (!root || !inner)
      return;
    root.classList.remove("fade-out");
    root.classList.add("ready");
    root.style.display = "flex";
    root.style.opacity = "1";
    root.style.pointerEvents = "auto";
    root.setAttribute("role", "alert");
    inner.style.opacity = "1";
    inner.style.transform = "none";
    const group = doc.createElement("div");
    group.className = "room-startup-error";
    group.style.cssText = "display:flex;flex-direction:column;align-items:center;gap:16px;width:100%;box-sizing:border-box;padding:24px;text-align:center;color:#473c36;font:600 18px/1.4 system-ui";
    const message = doc.createElement("p");
    message.style.cssText = "margin:0;max-width:480px;overflow-wrap:anywhere";
    message.textContent = "Unable to open this room: " + (error instanceof Error ? error.message : String(error));
    const button = doc.createElement("button");
    button.type = "button";
    button.setAttribute("aria-label", "Reload room");
    button.style.cssText = "position:relative;isolation:isolate;width:112px;height:112px;flex:none;padding:14px;border:0;background:transparent;box-shadow:none;color:inherit;font:700 16px/1.2 system-ui;cursor:pointer";
    const art = doc.createElement("img");
    art.src = "./assets/images/editor/action-tile.png";
    art.alt = "";
    art.style.cssText = "position:absolute;inset:0;width:100%;height:100%;object-fit:contain;z-index:-1";
    button.append(art, doc.createTextNode("Try again"));
    button.addEventListener("click", retry);
    group.append(message, button);
    inner.replaceChildren(group);
    button.focus({ preventScroll: true });
  }

  // projects/tidy-room/src/platform/StartRoom.ts
  var api = window.TidySource;
  void api.bootRoomProject().catch((error) => {
    showRoomStartupError(error);
    console.error(error);
  });
})();
