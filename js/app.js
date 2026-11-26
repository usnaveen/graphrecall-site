(function () {
  "use strict";

  const video = document.getElementById("launch-video");
  const overlay = document.getElementById("video-play-overlay");
  if (video && overlay) {
    overlay.addEventListener("click", () => {
      overlay.classList.add("is-hidden");
      const p = video.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    });
    video.addEventListener("play", () => overlay.classList.add("is-hidden"));
    video.addEventListener("ended", () => overlay.classList.remove("is-hidden"));
  }

  document.querySelectorAll("[data-swap-target]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-swap-target");
      const src = btn.getAttribute("data-swap-src");
      const alt = btn.getAttribute("data-swap-alt");
      const img = targetId ? document.getElementById(targetId) : null;
      if (!img || !src) return;
      img.setAttribute("src", src);
      if (alt) img.setAttribute("alt", alt);
      document
        .querySelectorAll(`[data-swap-target="${targetId}"]`)
        .forEach((b) => b.classList.toggle("is-active", b === btn));
    });
  });
})();
