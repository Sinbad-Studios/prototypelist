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

  // projects/sandy-bus/src/platform/SandyBrowserHost.ts
  enforceNoDownloads();
  document.addEventListener("keydown", (event) => {
    if (event.code === "KeyR" && !event.ctrlKey && !event.metaKey && !/INPUT|SELECT|TEXTAREA/.test(event.target?.tagName ?? ""))
      window.dispatchEvent(new Event("sandy:retry"));
  });
})();
