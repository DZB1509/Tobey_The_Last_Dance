/* ==========================================================================
   AVENGERS: DOOMSDAY — Shared Fullscreen Toggle (PC + Mobile + Hotkey F)
   & Interactive Animated Mode Description Popups (PC Hover + Mobile Touch)
   Auto-mounts cleanly onto every chapter page with #stage-frame / .mode-switcher.
   ========================================================================== */

(function (global) {
  const EXPAND_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<polyline points="15 3 21 3 21 9"></polyline>' +
    '<polyline points="9 21 3 21 3 15"></polyline>' +
    '<line x1="21" y1="3" x2="14" y2="10"></line>' +
    '<line x1="3" y1="21" x2="10" y2="14"></line>' +
    "</svg>";

  const COMPRESS_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<polyline points="4 14 10 14 10 20"></polyline>' +
    '<polyline points="20 10 14 10 14 4"></polyline>' +
    '<line x1="14" y1="10" x2="21" y2="3"></line>' +
    '<line x1="3" y1="21" x2="10" y2="14"></line>' +
    "</svg>";

  function tr(key, fallback) {
    return global.DoomsdayI18n ? global.DoomsdayI18n.t(key, fallback) : fallback;
  }

  function triggerResize() {
    try {
      global.dispatchEvent(new Event("resize"));
      setTimeout(() => global.dispatchEvent(new Event("resize")), 90);
      setTimeout(() => global.dispatchEvent(new Event("resize")), 260);
    } catch (e) {}
  }

  function initFullscreen() {
    const stage = document.getElementById("stage-frame") || document.querySelector(".stage-frame");
    if (!stage || document.getElementById("btn-fullscreen")) return null;

    const btn = document.createElement("button");
    btn.id = "btn-fullscreen";
    btn.type = "button";
    btn.className = "stage-fs-btn";

    const iconWrap = document.createElement("span");
    iconWrap.className = "fs-icon-wrap";
    iconWrap.innerHTML = EXPAND_SVG;

    const tip = document.createElement("span");
    tip.className = "fs-label-tip";

    btn.appendChild(iconWrap);
    btn.appendChild(tip);
    stage.appendChild(btn);

    let pseudoActive = false;

    function getNativeFsEl() {
      return (
        document.fullscreenElement ||
        document.webkitFullscreenElement ||
        document.msFullscreenElement ||
        null
      );
    }

    function isFullscreen() {
      return Boolean(getNativeFsEl() || pseudoActive);
    }

    function syncVisual() {
      const active = isFullscreen();
      const label = active
        ? tr("fs.exit", "Thoát toàn màn hình (F)")
        : tr("fs.enter", "Toàn màn hình (F)");
      iconWrap.innerHTML = active ? COMPRESS_SVG : EXPAND_SVG;
      tip.textContent = label;
      btn.setAttribute("aria-label", label);
      btn.setAttribute("title", label);
      btn.setAttribute("aria-pressed", String(active));
      stage.classList.toggle("is-pseudo-fullscreen", pseudoActive);
      if (document.body) {
        document.body.classList.toggle("stage-pseudo-fs-lock", pseudoActive);
      }
    }

    function enterPseudo() {
      pseudoActive = true;
      syncVisual();
      triggerResize();
    }

    function exitPseudo() {
      pseudoActive = false;
      syncVisual();
      triggerResize();
    }

    function toggleFullscreen() {
      if (getNativeFsEl()) {
        const exitFn =
          document.exitFullscreen ||
          document.webkitExitFullscreen ||
          document.msExitFullscreen;
        if (exitFn) {
          Promise.resolve(exitFn.call(document))
            .catch(() => {})
            .finally(() => {
              pseudoActive = false;
              syncVisual();
              triggerResize();
            });
        } else {
          exitPseudo();
        }
        return;
      }

      if (pseudoActive) {
        exitPseudo();
        return;
      }

      const reqFn =
        stage.requestFullscreen ||
        stage.webkitRequestFullscreen ||
        stage.msRequestFullscreen;

      if (reqFn) {
        try {
          const maybePromise = reqFn.call(stage);
          if (maybePromise && typeof maybePromise.then === "function") {
            maybePromise
              .then(() => {
                // On mobile phones, gently suggest landscape when entering fullscreen
                if (
                  global.screen &&
                  global.screen.orientation &&
                  typeof global.screen.orientation.lock === "function" &&
                  global.innerWidth <= 920
                ) {
                  global.screen.orientation.lock("landscape").catch(() => {});
                }
                syncVisual();
                triggerResize();
              })
              .catch(() => {
                // iOS Safari or blocked native fullscreen -> seamless CSS fullscreen fallback!
                enterPseudo();
              });
          } else {
            syncVisual();
            triggerResize();
          }
        } catch (err) {
          enterPseudo();
        }
      } else {
        // iOS Safari / browsers without Element.requestFullscreen -> CSS fullscreen fallback!
        enterPseudo();
      }
    }

    btn.addEventListener("pointerdown", (e) => {
      // Prevent game canvas pointerdown action when tapping the fullscreen button
      e.stopPropagation();
    });
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleFullscreen();
    });

    const onFsChange = () => {
      if (!getNativeFsEl() && pseudoActive) {
        // Keep pseudo state untouched if not using native FS
      }
      syncVisual();
      triggerResize();
    };
    document.addEventListener("fullscreenchange", onFsChange);
    document.addEventListener("webkitfullscreenchange", onFsChange);
    document.addEventListener("msfullscreenchange", onFsChange);

    // Hotkey "F" for PC / Laptop Fullscreen + "Escape" to exit Pseudo-Fullscreen
    global.addEventListener("keydown", (e) => {
      if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "SELECT" || e.target.tagName === "TEXTAREA")) {
        return;
      }
      if ((e.key === "f" || e.key === "F") && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        toggleFullscreen();
      } else if (e.key === "Escape" && pseudoActive) {
        exitPseudo();
      }
    });

    syncVisual();
    return { toggleFullscreen, isFullscreen, syncVisual };
  }

  function initModePopups() {
    const switcher = document.querySelector(".mode-switcher");
    const btnCin = document.getElementById("btn-mode-cinematic");
    const btnPlay = document.getElementById("btn-mode-play");
    if (!switcher || !btnCin || !btnPlay) return null;

    const pop = document.createElement("div");
    pop.id = "mode-tooltip-pop";
    pop.className = "mode-tooltip-pop";
    pop.setAttribute("role", "tooltip");
    pop.innerHTML =
      '<div class="mode-tooltip-arrow"></div>' +
      '<div class="mode-tooltip-title"></div>' +
      '<div class="mode-tooltip-desc"></div>';
    document.body.appendChild(pop);

    const arrowEl = pop.querySelector(".mode-tooltip-arrow");
    const titleEl = pop.querySelector(".mode-tooltip-title");
    const descEl = pop.querySelector(".mode-tooltip-desc");

    let activeBtn = null;
    let activeMode = null;
    let hideTimer = null;

    function updateCopy(mode) {
      if (mode === "play") {
        titleEl.textContent = tr("mode.play.tip_title", "🎮 Chế độ Chơi nhanh (Action)");
        descEl.textContent = tr(
          "mode.play.tip_desc",
          "Trực tiếp điều khiển nhân vật: căn góc, phản xạ nhanh & vượt QTE kịch tính để tự tay quyết định kết cục!"
        );
      } else {
        titleEl.textContent = tr("mode.cinematic.tip_title", "🎬 Chế độ Điện ảnh / Đạo diễn");
        descEl.textContent = tr(
          "mode.cinematic.tip_desc",
          "Xem trọn hoạt cảnh chuẩn phim & What If, tự do tua dòng thời gian, đổi phân cảnh và chỉnh tốc độ khung hình."
        );
      }
      pop.setAttribute("data-mode", mode);
    }

    function positionUnder(btn) {
      if (!btn || !btn.getBoundingClientRect) return;
      const r = btn.getBoundingClientRect();
      const popW = Math.min(296, (global.innerWidth || 1280) - 24);
      const centerX = r.left + r.width * 0.5;
      const clampedLeft = Math.max(12, Math.min((global.innerWidth || 1280) - popW - 12, centerX - popW * 0.5));
      const top = Math.max(8, r.bottom + 10);

      pop.style.left = `${Math.round(clampedLeft)}px`;
      pop.style.top = `${Math.round(top)}px`;

      const arrowOffset = Math.max(20, Math.min(popW - 20, centerX - clampedLeft));
      if (arrowEl) arrowEl.style.left = `${Math.round(arrowOffset)}px`;
    }

    function showFor(btn, mode, autoHideMs = 0) {
      clearTimeout(hideTimer);
      activeBtn = btn;
      activeMode = mode;
      updateCopy(mode);
      positionUnder(btn);
      pop.classList.add("visible");
      if (autoHideMs > 0) {
        hideTimer = setTimeout(() => hideNow(), autoHideMs);
      }
    }

    function scheduleHide(delayMs = 150) {
      clearTimeout(hideTimer);
      hideTimer = setTimeout(() => hideNow(), delayMs);
    }

    function hideNow() {
      clearTimeout(hideTimer);
      pop.classList.remove("visible");
      activeBtn = null;
      activeMode = null;
    }

    function bindButton(btn, mode) {
      // Desktop hover & keyboard focus
      btn.addEventListener("pointerenter", (e) => {
        if (e.pointerType === "touch") return;
        showFor(btn, mode, 0);
      });
      btn.addEventListener("pointerleave", (e) => {
        if (e.pointerType === "touch") return;
        scheduleHide(140);
      });
      btn.addEventListener("focus", () => showFor(btn, mode, 0));
      btn.addEventListener("blur", () => scheduleHide(100));

      // Mobile touch tap -> immediately display animated popup briefly confirming mode!
      btn.addEventListener("touchstart", () => {
        showFor(btn, mode, 2800);
      }, { passive: true });
    }

    bindButton(btnCin, "cinematic");
    bindButton(btnPlay, "play");

    // Mobile finger slide / drag across the two mode buttons switches popup smoothly!
    switcher.addEventListener("touchmove", (e) => {
      if (!e.touches || !e.touches.length) return;
      const touch = e.touches[0];
      const hit = document.elementFromPoint && document.elementFromPoint(touch.clientX, touch.clientY);
      if (!hit) return;
      const targetBtn = hit.closest ? hit.closest(".mode-btn") : null;
      if (targetBtn === btnCin) showFor(btnCin, "cinematic", 2800);
      else if (targetBtn === btnPlay) showFor(btnPlay, "play", 2800);
    }, { passive: true });

    // Dismiss popup when tapping outside switcher on mobile
    document.addEventListener("touchstart", (e) => {
      if (e.target && e.target.closest && e.target.closest(".mode-switcher")) return;
      if (activeBtn) hideNow();
    }, { passive: true });

    global.addEventListener("scroll", () => {
      if (activeBtn) positionUnder(activeBtn);
    }, { passive: true });
    global.addEventListener("resize", () => {
      if (activeBtn) positionUnder(activeBtn);
    });

    return {
      showFor,
      hideNow,
      syncLang: () => {
        if (activeMode) updateCopy(activeMode);
      },
    };
  }

  function init() {
    const fsApi = initFullscreen();
    const popApi = initModePopups();
    if (global.DoomsdayI18n && typeof global.DoomsdayI18n.onChange === "function") {
      global.DoomsdayI18n.onChange(() => {
        if (fsApi) fsApi.syncVisual();
        if (popApi) popApi.syncLang();
      });
    }
    global.DoomsdayStageUI = { fs: fsApi, modePopups: popApi };
  }

  if (global.document) {
    global.document.addEventListener("DOMContentLoaded", init);
  }
})(window);
