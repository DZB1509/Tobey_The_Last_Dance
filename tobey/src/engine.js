/* ==========================================================================
   TOBEY: THE LAST DANCE — Main Game Engine & Cinematic Choreographer
   Supports:
   1. Cinematic Director Mode (Upgraded Video 1 + Video 2 live physics sandbox)
   2. Fast-Paced Action Play Mode (Interactive Slingshot, Bullet-Time Aim,
      Web Fire & Magnetic Tug-of-War QTE)
   ========================================================================== */

window.TobeyGame = window.TobeyGame || {};

(function (ns) {
  const W = 1280;
  const H = 720;

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  }

  function easeInOutQuad(t) {
    const x = clamp(t, 0, 1);
    return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
  }

  class TobeyEngine {
    constructor() {
      this.canvas = document.getElementById("game-canvas");
      this.ctx = this.canvas.getContext("2d");

      // Core subsystems
      this.audio = new ns.CinematicAudio();
      this.vfx = new ns.VFXSystem(W, H);
      this.web = new ns.OrganicWebRope(24);

      // User-configurable parameters (default = Canon Doomsday scene!)
      this.mode = "cinematic"; // "cinematic" | "play"
      this.unmasked = true; // True to Video 2! Toggleable to Raimi Masked
      this.aimAngle = 34; // degrees (10..62)
      this.magneticPull = 72; // percent (0..100)
      this.userSpeed = 1.0; // multiplier (0.35..1.75)
      this.paused = false;

      // Key world positions (calibrated so 34° aims dead-center at bombBase before Magneto's yank!)
      this.spideyStart = { x: 350, y: 632 };
      this.spideyApex = { x: 348, y: 498 };
      this.magnetoPos = { x: 1048, y: 185 };
      this.bombBase = { x: 743, y: 218 };
      this.bombYankMax = { x: 888, y: 96 };
      this.bombRadius = 31;
      this.bombHitRadius = 33;
      this.baseWebMaxReach = 502;
      this._endTryMode = "play";

      // Dynamic simulation state
      this.time = 0;
      this.phase = "RISE"; // RISE | SLINGSHOT | AIM | WEB_SHOT | TUG_OF_WAR | MISS_FALL | EXPLOSION | SAVED
      this.phaseTime = 0;
      this.timeScale = 1.0;
      this.targetTimeScale = 1.0;
      this.hitStop = 0;

      // Entities
      this.spidey = { x: 350, y: 632, vx: 0, vy: 0, pose: "rise", lHand: { x: 350, y: 610 }, rHand: { x: 370, y: 610 } };
      this.magneto = { state: "pulling", palm: { x: 984, y: 152 }, effectivePull: 0.72, surging: false };
      this.bomb = {
        x: 738,
        y: 213,
        vx: 0,
        vy: 0,
        armed: false,
        armAnim: 0,
        disarmedSuccess: false,
        throwing: false,
        blasted: false,
      };

      // Shot & outcome telemetry
      this.slingshotAlpha = 0;
      this.aimOverlayAlpha = 0;
      this.adrenalineBonusReach = 0;
      this.shotFiredAngle = 34;
      this.closestMissPx = 0;
      this.callout = { active: false, x: 0, y: 0, text: "", sub: "", tone: "danger", alpha: 0 };
      this.blastTime = 0;
      this.blastCenter = { x: 760, y: 646 };
      this.outcomeShown = false;

      // Tug-of-war state
      this.tugProgress = 0.45; // 0 = Magneto snaps web, 1 = Tobey yanks & disarms!
      this.tugDuration = 2.7;

      // Camera rig
      this.cam = { x: W * 0.5, y: H * 0.5, zoom: 1.0, targetX: W * 0.5, targetY: H * 0.5, targetZoom: 1.0, trauma: 0 };
      this.bulletTimeFX = 0;
      this.letterboxFX = 0.35;
      this.dangerFlash = 0;
      this.armedBeepPlayed = false;
      this.throwLaunched = false;
      this.implosionSfxPlayed = false;
      this.savedProgress = 0;
      this.savedCelebrateBeat = 0;
      this.magnetoRetreat = 0;

      // DOM References
      this._cacheDOM();
      this._bindUI();
      if (window.DoomsdayI18n) {
        window.DoomsdayI18n.mountSelector(".top-actions");
        window.DoomsdayI18n.onChange(() => this._refreshLanguage());
      }
      this._resizeCanvas();
      window.addEventListener("resize", () => this._resizeCanvas());

      this.restart();
      this._lastFrame = performance.now();
      requestAnimationFrame((now) => this._loop(now));
    }

    _cacheDOM() {
      this.dom = {
        phasePill: document.getElementById("phase-pill"),
        phaseText: document.getElementById("phase-text"),
        hudAngle: document.getElementById("hud-angle"),
        hudDist: document.getElementById("hud-dist"),
        hudTimeScale: document.getElementById("hud-timescale"),
        magMeter: document.getElementById("magnetic-meter"),
        hudMagVal: document.getElementById("hud-mag-val"),
        hudMagFill: document.getElementById("hud-mag-fill"),
        hudMagTesla: document.getElementById("hud-mag-tesla"),
        hudMagStatus: document.getElementById("hud-mag-status"),

        actionBanner: document.getElementById("action-banner"),
        actionKey: document.getElementById("action-key"),
        actionHint: document.getElementById("action-hint"),
        actionTimerFill: document.getElementById("action-timer-fill"),

        subtitleOverlay: document.getElementById("subtitle-overlay"),
        subtitleSpeaker: document.getElementById("subtitle-speaker"),
        subtitleText: document.getElementById("subtitle-text"),

        outcomeCard: document.getElementById("outcome-card"),
        outcomeTag: document.getElementById("outcome-tag"),
        outcomeTitle: document.getElementById("outcome-title"),
        outcomeDesc: document.getElementById("outcome-desc"),
        endAngle: document.getElementById("end-angle"),
        endMag: document.getElementById("end-mag"),
        endMiss: document.getElementById("end-miss"),

        sliderAngle: document.getElementById("slider-angle"),
        valAngle: document.getElementById("val-angle"),
        sliderMagnetic: document.getElementById("slider-magnetic"),
        valMagnetic: document.getElementById("val-magnetic"),
        sliderSpeed: document.getElementById("slider-speed"),
        valSpeed: document.getElementById("val-speed"),

        btnModeCinematic: document.getElementById("btn-mode-cinematic"),
        btnModePlay: document.getElementById("btn-mode-play"),
        btnSuit: document.getElementById("btn-suit"),
        suitLabel: document.getElementById("suit-label"),
        btnAudio: document.getElementById("btn-audio"),
        btnUnlockAudio: document.getElementById("btn-unlock-audio"),
        iconSoundOn: document.getElementById("icon-sound-on"),
        iconSoundOff: document.getElementById("icon-sound-off"),
        btnPlayPause: document.getElementById("btn-play-pause"),
        iconPause: document.getElementById("icon-pause"),
        iconPlay: document.getElementById("icon-play"),

        btnReplay: document.getElementById("btn-replay"),
        btnEndReplay: document.getElementById("btn-end-replay"),
        btnEndTryPlay: document.getElementById("btn-end-try-play"),
        btnPresetCanon: document.getElementById("btn-preset-canon"),
        btnPresetWhatIf: document.getElementById("btn-preset-whatif"),
        btnPresetOverload: document.getElementById("btn-preset-overload"),
      };
    }

    _tr(key, fallback) {
      return window.DoomsdayI18n ? window.DoomsdayI18n.t(key, fallback) : fallback;
    }

    _refreshLanguage() {
      this.dom.suitLabel.textContent = this._tr(
        this.unmasked ? "tobey.suit.unmasked" : "tobey.suit.masked",
        this.unmasked ? "Unmasked (Phim gốc)" : "Mặt nạ Raimi"
      );
      if (this.phase === "RISE") {
        this._setPhaseUI(this._tr("tobey.phase.rise", "Đứng dậy khỏi đống đổ nát"), "amber");
        this._showSubtitle("COMMS • WOLVERINE / ALLY", this._tr("tobey.quote.rise", "“Spidey, đứng dậy đi, cả thế giới đang trông cậy vào cậu”"), true);
      } else if (this.phase === "SAVED") {
        this._setPhaseUI(this._tr("tobey.phase.saved", "Chiến thắng • Tobey ăn mừng!"), "success");
        this._showSubtitle("TOBEY MAGUIRE • SPIDER-MAN", this._tr("tobey.quote.saved", "“WOOHOO!”"), true);
      }
      if (this.outcomeShown) this._showOutcomeCard(this.phase === "SAVED");
    }

    _syncAudioPrompt() {
      if (!this.dom.btnUnlockAudio) return;
      const blocked = !this.audio.muted && !this.audio.isRunning();
      this.dom.btnUnlockAudio.classList.toggle("hidden", !blocked);
    }

    _bindUI() {
      const unlockAudio = (e) => {
        if (e && e.target && e.target.closest && e.target.closest("#btn-audio")) return;
        Promise.resolve(this.audio.init()).then((ok) => {
          this._syncAudioPrompt();
          if (ok) {
            window.removeEventListener("pointerdown", unlockAudio, true);
            window.removeEventListener("click", unlockAudio, true);
            window.removeEventListener("touchstart", unlockAudio, true);
            window.removeEventListener("keydown", unlockAudio, true);
          }
        });
      };

      // Immediately try unlocking audio on page load (works automatically after same-origin hub navigation!)
      unlockAudio();
      setTimeout(() => this._syncAudioPrompt(), 120);
      window.addEventListener("pointerdown", unlockAudio, true);
      window.addEventListener("click", unlockAudio, true);
      window.addEventListener("touchstart", unlockAudio, true);
      window.addEventListener("keydown", unlockAudio, true);
      if (this.dom.btnUnlockAudio) {
        this.dom.btnUnlockAudio.addEventListener("click", (e) => {
          e.stopPropagation();
          unlockAudio();
        });
      }

      // Sliders
      this.dom.sliderAngle.addEventListener("input", (e) => {
        this.aimAngle = Number(e.target.value);
        this._syncSliderReadouts();
        this._clearPresetActive();
      });

      this.dom.sliderMagnetic.addEventListener("input", (e) => {
        this.magneticPull = Number(e.target.value);
        this._syncSliderReadouts();
        this._clearPresetActive();
      });

      this.dom.sliderSpeed.addEventListener("input", (e) => {
        this.userSpeed = Number(e.target.value);
        this._syncSliderReadouts();
      });

      // Mode switchers
      this.dom.btnModeCinematic.addEventListener("click", () => {
        this.audio.init();
        this.setMode("cinematic");
      });
      this.dom.btnModePlay.addEventListener("click", () => {
        this.audio.init();
        this.setMode("play");
      });

      // Suit toggle (Unmasked Tobey vs Raimi Masked)
      this.dom.btnSuit.addEventListener("click", () => {
        this.audio.init();
        this.unmasked = !this.unmasked;
        this.dom.suitLabel.textContent = this._tr(
          this.unmasked ? "tobey.suit.unmasked" : "tobey.suit.masked",
          this.unmasked ? "Unmasked (Phim gốc)" : "Mặt nạ Raimi"
        );
      });

      // Audio mute toggle (smartly unlocks instead of muting if autoplay was suspended!)
      this.dom.btnAudio.addEventListener("click", () => {
        const muted = this.audio.toggleMute();
        this.dom.btnAudio.classList.toggle("muted", muted);
        this.dom.iconSoundOn.classList.toggle("hidden", muted);
        this.dom.iconSoundOff.classList.toggle("hidden", !muted);
        Promise.resolve(this.audio.init()).then(() => this._syncAudioPrompt());
      });

      // Pause / Play
      this.dom.btnPlayPause.addEventListener("click", () => {
        this.audio.init();
        this.togglePause();
      });

      // Replay buttons
      this.dom.btnReplay.addEventListener("click", () => {
        this.audio.init();
        this.restart();
      });
      this.dom.btnEndReplay.addEventListener("click", () => {
        this.audio.init();
        this.restart();
      });
      this.dom.btnEndTryPlay.addEventListener("click", () => {
        this.audio.init();
        if (this._endTryMode === "canon-play") {
          this.magneticPull = 72;
          this.aimAngle = 34;
          this._syncSliderReadouts();
          this._clearPresetActive();
          this.dom.btnPresetCanon.classList.add("active");
          this.setMode("play");
        } else if (this._endTryMode === "whatif") {
          this._applyPreset(36, 52, 1.0, this.dom.btnPresetWhatIf);
        } else {
          this.setMode("play");
        }
      });

      // Quick Presets
      this.dom.btnPresetCanon.addEventListener("click", () => {
        this.audio.init();
        this._applyPreset(34, 72, 1.0, this.dom.btnPresetCanon);
      });
      this.dom.btnPresetWhatIf.addEventListener("click", () => {
        this.audio.init();
        this._applyPreset(36, 52, 1.0, this.dom.btnPresetWhatIf);
      });
      this.dom.btnPresetOverload.addEventListener("click", () => {
        this.audio.init();
        this._applyPreset(36, 96, 1.0, this.dom.btnPresetOverload);
      });

      // Canvas Interactive Controls (Exact inverse cover-fit + camera transform for pixel-accurate aiming!)
      const updateAimFromPointer = (clientX, clientY) => {
        if (this.mode !== "play" || this.phase !== "AIM") return;
        const rect = this.canvas.getBoundingClientRect();
        const cw = this.canvas.width;
        const ch = this.canvas.height;
        const px = ((clientX - rect.left) / Math.max(1, rect.width)) * cw;
        const py = ((clientY - rect.top) / Math.max(1, rect.height)) * ch;
        const scale = Math.max(cw / W, ch / H);
        const ox = (cw - W * scale) * 0.5;
        const oy = (ch - H * scale) * 0.5;
        const sx = (px - ox) / scale;
        const sy = (py - oy) / scale;
        const wx = (sx - W * 0.5) / this.cam.zoom + this.cam.x;
        const wy = (sy - H * 0.5) / this.cam.zoom + this.cam.y;

        const dx = Math.max(20, wx - this.spidey.rHand.x);
        const dy = this.spidey.rHand.y - wy;
        const deg = clamp((Math.atan2(dy, dx) * 180) / Math.PI, 10, 62);
        this.aimAngle = Math.round(deg);
        this._syncSliderReadouts();
      };

      this.canvas.addEventListener("pointermove", (e) => {
        updateAimFromPointer(e.clientX, e.clientY);
      });

      this.canvas.addEventListener("pointerdown", (e) => {
        this.audio.init();
        updateAimFromPointer(e.clientX, e.clientY);
        this.handleActionInput();
      });

      // Keyboard shortcuts
      window.addEventListener("keydown", (e) => {
        if (e.target && e.target.tagName === "INPUT") return;
        if (e.code === "Space") {
          e.preventDefault();
          this.audio.init();
          this.handleActionInput();
        } else if (e.key === "r" || e.key === "R") {
          this.audio.init();
          this.restart();
        } else if (e.key === "p" || e.key === "P") {
          this.togglePause();
        } else if (this.mode === "play" && this.phase === "AIM") {
          if (e.code === "ArrowUp" || e.key === "w" || e.key === "W") {
            e.preventDefault();
            this.aimAngle = clamp(this.aimAngle + 2, 10, 62);
            this._syncSliderReadouts();
          } else if (e.code === "ArrowDown" || e.key === "s" || e.key === "S") {
            e.preventDefault();
            this.aimAngle = clamp(this.aimAngle - 2, 10, 62);
            this._syncSliderReadouts();
          }
        }
      });
    }

    _clearPresetActive() {
      [this.dom.btnPresetCanon, this.dom.btnPresetWhatIf, this.dom.btnPresetOverload].forEach((b) =>
        b.classList.remove("active")
      );
    }

    _applyPreset(angle, mag, speed, btnEl) {
      this.aimAngle = angle;
      this.magneticPull = mag;
      this.userSpeed = speed;
      this._syncSliderReadouts();
      this._clearPresetActive();
      if (btnEl) btnEl.classList.add("active");
      this.restart();
    }

    _syncSliderReadouts() {
      this.dom.sliderAngle.value = this.aimAngle;
      this.dom.valAngle.textContent = `${Math.round(this.aimAngle)}°`;
      this.dom.hudAngle.textContent = `${Math.round(this.aimAngle)}°`;

      this.dom.sliderMagnetic.value = this.magneticPull;
      this.dom.valMagnetic.textContent = `${Math.round(this.magneticPull)}%`;

      this.dom.sliderSpeed.value = this.userSpeed;
      this.dom.valSpeed.textContent = `${this.userSpeed.toFixed(2)}×`;
    }

    setMode(newMode) {
      this.mode = newMode;
      const isPlay = newMode === "play";
      this.dom.btnModeCinematic.classList.toggle("active", !isPlay);
      this.dom.btnModePlay.classList.toggle("active", isPlay);
      this.dom.btnModeCinematic.setAttribute("aria-selected", String(!isPlay));
      this.dom.btnModePlay.setAttribute("aria-selected", String(isPlay));
      this.restart();
    }

    togglePause() {
      this.paused = !this.paused;
      this.dom.iconPause.classList.toggle("hidden", this.paused);
      this.dom.iconPlay.classList.toggle("hidden", !this.paused);
    }

    _resizeCanvas() {
      const rect = this.canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      this.canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    }

    // =========================================================================
    // RESTART FULL CHOREOGRAPHED SEQUENCE
    // =========================================================================
    restart() {
      this.paused = false;
      this.dom.iconPause.classList.remove("hidden");
      this.dom.iconPlay.classList.add("hidden");

      this.vfx.resetDynamic();
      this.web.reset();

      this.phase = "RISE";
      this.phaseTime = 0;
      this.timeScale = 1.0;
      this.targetTimeScale = 1.0;
      this.hitStop = 0;

      this.spidey = {
        x: this.spideyStart.x,
        y: this.spideyStart.y,
        vx: 0,
        vy: 0,
        pose: "rise",
        lHand: { x: 332, y: 616 },
        rHand: { x: 372, y: 616 },
      };

      this.magneto = {
        state: "pulling",
        palm: { x: 984, y: 152 },
        effectivePull: this.magneticPull / 100,
        surging: false,
      };

      this.bomb = {
        x: this.bombBase.x,
        y: this.bombBase.y,
        vx: 0,
        vy: 0,
        armed: false,
        armAnim: 0,
        disarmedSuccess: false,
        throwing: false,
        blasted: false,
      };

      this.slingshotAlpha = 0;
      this.aimOverlayAlpha = 0;
      this.adrenalineBonusReach = 0;
      this.closestMissPx = 999;
      this.callout = { active: false, x: 0, y: 0, text: "", sub: "", tone: "danger", alpha: 0 };
      this.blastTime = 0;
      this.outcomeShown = false;
      this.tugProgress = 0.48;
      this.armedBeepPlayed = false;
      this.throwLaunched = false;
      this.implosionSfxPlayed = false;
      this.savedProgress = 0;
      this.savedCelebrateBeat = 0;
      this.magnetoRetreat = 0;

      this.cam = { x: W * 0.5, y: H * 0.5, zoom: 1.0, targetX: W * 0.5, targetY: H * 0.5, targetZoom: 1.0, trauma: 0 };
      this.bulletTimeFX = 0;
      this.letterboxFX = 0.45;
      this.dangerFlash = 0;

      this.dom.outcomeCard.classList.add("hidden");
      this.dom.outcomeCard.classList.remove("saved");
      this._setActionBanner(false);
      this._syncSliderReadouts();

      // Open with the iconic emotional plea!
      this.dom.suitLabel.textContent = this._tr(
        this.unmasked ? "tobey.suit.unmasked" : "tobey.suit.masked",
        this.unmasked ? "Unmasked (Phim gốc)" : "Mặt nạ Raimi"
      );
      this._setPhaseUI(this._tr("tobey.phase.rise", "Đứng dậy khỏi đống đổ nát"), "amber");
      this._showSubtitle(
        "COMMS • WOLVERINE / ALLY",
        this._tr("tobey.quote.rise", "“Spidey, đứng dậy đi, cả thế giới đang trông cậy vào cậu”"),
        true
      );
    }

    // =========================================================================
    // INTERACTIVE ACTION INPUT (Play Mode + Skip/Boost)
    // =========================================================================
    handleActionInput() {
      if (this.paused) {
        this.togglePause();
        return;
      }
      if (this.phase === "EXPLOSION" || this.phase === "SAVED") {
        if (this.outcomeShown) this.restart();
        return;
      }

      if (this.mode === "play") {
        if (this.phase === "RISE") {
          this.adrenalineBonusReach = 34; // Reward manual launch in Action Mode!
          this._enterSlingshot();
        } else if (this.phase === "AIM") {
          this._fireOrganicWeb();
        } else if (this.phase === "TUG_OF_WAR") {
          // Rapid mash pulls the bomb back toward Tobey!
          this.tugProgress = clamp(this.tugProgress + 0.115, 0, 1);
          this.cam.trauma = Math.min(0.45, this.cam.trauma + 0.14);
          this.vfx.spawnSparks(this.bomb.x, this.bomb.y, 8, "#fde047", 90, 260, 0.4);
          this.audio.playWebThwip(1.35);
        }
      }
    }

    // =========================================================================
    // PHASE TRANSITIONS
    // =========================================================================
    _enterSlingshot() {
      this.phase = "SLINGSHOT";
      this.phaseTime = 0;
      this.spidey.pose = "slingshot";
      this.targetTimeScale = 1.0;
      this.letterboxFX = 0.28;
      this._setPhaseUI(this._tr("tobey.phase.slingshot", "Bắn tơ đôi đu lên!"), "cyan");
      this._setActionBanner(false);

      this.audio.playWebThwip(0.95);
      setTimeout(() => this.audio.playWebThwip(1.08), 85);
      this.audio.playSlingshotLaunch();
      this.vfx.spawnWebDroplets(this.vfx.anchorLamp.x, this.vfx.anchorLamp.y, 0.2, 0.8, 8);
      this.vfx.spawnWebDroplets(this.vfx.anchorCar.x, this.vfx.anchorCar.y, -0.2, 0.8, 8);
    }

    _enterAim() {
      this.phase = "AIM";
      this.phaseTime = 0;
      this.spidey.pose = "aim";
      this.targetTimeScale = this.mode === "play" ? 0.28 : 0.48;
      this.letterboxFX = 0.5;
      this._setPhaseUI(
        this.mode === "play"
          ? this._tr("tobey.phase.aim_play", "Spider-Sense • Căn góc ngắm!")
          : this._tr("tobey.phase.aim", "Căn góc ngắm mục tiêu"),
        "cyan"
      );
      this.audio.playBulletTimeEnter();

      if (this.mode === "play") {
        this._setActionBanner(
          true,
          "CLICK / SPACE",
          "Di chuột hoặc ↑↓ chỉnh góc ngắm — Bấm để BẮN TƠ!",
          false
        );
      }
    }

    _fireOrganicWeb() {
      this.phase = "WEB_SHOT";
      this.phaseTime = 0;
      this.spidey.pose = "shot";
      this.shotFiredAngle = this.aimAngle;
      this.closestMissPx = 999;

      // Keep crisp cinematic slow-mo right as the organic web rockets toward the warhead!
      this.targetTimeScale = 0.56;
      this._setPhaseUI(this._tr("tobey.phase.shot", "Bắn tơ hữu cơ!"), "violet");
      this._setActionBanner(false);
      this._showSubtitle("", "", false);

      // Compute exact right wrist world coordinates
      const rad = (-this.shotFiredAngle * Math.PI) / 180;
      const maxReach = this.baseWebMaxReach + this.adrenalineBonusReach;
      this.web.fire(this.spidey.rHand.x, this.spidey.rHand.y, rad, maxReach);

      // Magneto IMMEDIATELY surges his ferrokinetic pull!
      this.magneto.surging = this.magneticPull > 12;
      this.audio.playWebThwip(1.0);
      if (this.magneticPull > 15) {
        this.audio.playMagneticYank();
      }
      this.vfx.spawnWebDroplets(this.spidey.rHand.x, this.spidey.rHand.y, Math.cos(rad), Math.sin(rad), 14);
      this.cam.trauma = Math.min(1, this.cam.trauma + 0.18);
    }

    _enterTugOfWar() {
      this.phase = "TUG_OF_WAR";
      this.phaseTime = 0;
      this.spidey.pose = "tug";
      this.web.mode = "latched";
      this.hitStop = 0.05;
      this.targetTimeScale = 0.85;
      this.magneto.surging = true;
      this.tugProgress = 0.46;

      this.cam.trauma = Math.min(1, this.cam.trauma + 0.36);
      this.vfx.spawnSparks(this.bomb.x, this.bomb.y, 26, "#fde047", 110, 380, 0.7);
      this.vfx.spawnShockwave(this.bomb.x, this.bomb.y, 130, "rgba(255,255,255,0.85)", 4, 0.35);
      this.audio.playHeroicCatch(false);

      this._setPhaseUI(this._tr("tobey.phase.tug", "Kéo co với từ trường Magneto!"), "amber");
      this.callout = {
        active: true,
        x: this.bomb.x,
        y: this.bomb.y - 12,
        text: "TƠ ĐÃ BÁM CHẶT!",
        sub: "GIẰNG CO LỰC TỪ TÍNH",
        tone: "amber",
        alpha: 1,
      };

      if (this.mode === "play") {
        this._setActionBanner(
          true,
          "NHẤP LIÊN TỤC SPACE / CLICK",
          "Kéo quả bom khỏi từ trường Magneto trước khi đứt tơ!",
          true
        );
      }
    }

    _enterMissFall(snappedFromTug = false) {
      this.phase = "MISS_FALL";
      this.phaseTime = 0;
      this.hitStop = 0.045; // Heart-stopping micro freeze on the near-miss!
      this.spidey.pose = "fall";
      this.spidey.vx = -22;
      this.spidey.vy = 18;
      this.targetTimeScale = 0.44;
      this.letterboxFX = 0.88;
      this.magneto.surging = false;
      this.cam.targetZoom = 1.13;
      this._setActionBanner(false);

      // Convert web to realistic curling Verlet physics strand!
      this.web.mode = snappedFromTug ? "snapped" : "missed";
      this.web.convertToVerlet(
        this.spidey.rHand.x,
        this.spidey.rHand.y,
        this.web.tipX,
        this.web.tipY,
        snappedFromTug ? 22 : 11
      );
      this.vfx.spawnWebDroplets(this.web.tipX, this.web.tipY, -0.4, -0.5, 16);

      const missMeters = Math.max(0.08, this.closestMissPx * 0.015).toFixed(2);
      this.callout = {
        active: true,
        x: clamp(this.web.tipX, 180, W - 180),
        y: clamp(this.web.tipY, 100, H - 140),
        text: snappedFromTug ? "TƠ BỊ XÉ ĐỨT!" : "QUÁ NGẮN • TRƯỢT MỤC TIÊU!",
        sub: snappedFromTug ? "TỪ TRƯỜNG QUÁ TẢI" : `Thiếu ${missMeters} m trong gang tấc`,
        tone: "danger",
        alpha: 1,
      };

      this._setPhaseUI(
        snappedFromTug
          ? this._tr("tobey.end.snap_title", "Từ trường xé đứt tơ!")
          : this._tr("tobey.phase.miss", "Trượt mục tiêu • Rơi tự do"),
        "danger"
      );
      this._showSubtitle(
        "EARTH-96283 • INCURSION",
        snappedFromTug
          ? this._tr("tobey.quote.snapped", "Từ trường của Magneto quá mạnh — sợi tơ hữu cơ đứt lìa giữa không trung...")
          : this._tr("tobey.quote.miss", "Chỉ thiếu vài centimet... Người Nhện bất lực nhìn quả bom trượt khỏi tầm với."),
        true
      );
      this.audio.playTragicMissChord();
    }

    _enterExplosion() {
      this.phase = "EXPLOSION";
      this.phaseTime = 0;
      this.blastTime = 0;
      this.bomb.blasted = true;
      this.bomb.throwing = false;
      this.hitStop = 0.07; // 70ms visceral impact freeze-frame!
      this.targetTimeScale = 1.0;
      this.timeScale = 1.0;
      this.letterboxFX = 0.72;
      this.callout.active = false;
      this.blastCenter = { x: this.bomb.x, y: Math.min(H - 55, this.bomb.y) };

      this.cam.trauma = 1.0;
      this.vfx.triggerBlastImpulse(this.blastCenter.x, this.blastCenter.y);
      this.audio.playCataclysmicExplosion();

      this._setPhaseUI(this._tr("tobey.phase.blast", "VỤ NỔ TẬN THẾ • INCURSION!"), "danger");
      this._showSubtitle("", "", false);
    }

    _enterSaved() {
      this.phase = "SAVED";
      this.phaseTime = 0;
      this.savedProgress = 0;
      this.savedCelebrateBeat = 0;
      this.magnetoRetreat = 0;
      this.bomb.disarmedSuccess = true;
      this.bomb.armed = false;
      this.magneto.surging = false;
      this.magneto.state = "solemn";
      this.spidey.pose = "celebrate_jump";
      this.web.reset();
      this.targetTimeScale = 1.0;
      this.timeScale = 1.0;
      this.letterboxFX = 0.32;
      this._setActionBanner(false);

      this.vfx.spawnShockwave(this.bomb.x, this.bomb.y, 290, "rgba(52, 211, 153, 0.88)", 6, 0.65);
      this.vfx.spawnShockwave(this.spidey.x, this.spidey.y, 240, "rgba(251, 191, 36, 0.72)", 5, 0.75);
      this.vfx.spawnSparks(this.bomb.x, this.bomb.y, 38, "#34d399", 90, 320, 0.95);
      this.vfx.spawnSparks(this.spidey.x, this.spidey.y, 26, "#fde047", 80, 260, 0.85);
      this.audio.playHeroicCatch(true);
      setTimeout(() => this.audio.playVictoryCelebration(), 260);

      this.callout = {
        active: true,
        x: 415,
        y: 432,
        text: "WOOHOO!! ĐÃ CỨU THẾ GIỚI!",
        sub: "EARTH-96283 • ĐÃ VÔ HIỆU HÓA BOM",
        tone: "success",
        alpha: 1,
      };
      this._setPhaseUI(this._tr("tobey.phase.saved", "Chiến thắng • Tobey ăn mừng!"), "success");
      this._showSubtitle(
        "TOBEY MAGUIRE • SPIDER-MAN",
        this._tr("tobey.quote.saved", "“WOOHOO! Vẫn còn phong độ chán — Sức mạnh càng lớn, trách nhiệm càng cao!”"),
        true
      );
    }

    // =========================================================================
    // MAIN SIMULATION UPDATE LOOP
    // =========================================================================
    _loop(now) {
      const rawDt = Math.min((now - this._lastFrame) / 1000, 0.05);
      this._lastFrame = now;

      if (!this.paused) {
        if (this.hitStop > 0) {
          this.hitStop -= rawDt;
        } else {
          this._update(rawDt);
        }
      }
      this._render();
      requestAnimationFrame((t) => this._loop(t));
    }

    _update(rawDt) {
      // Smooth bullet-time dilation
      this.timeScale = lerp(this.timeScale, this.targetTimeScale, Math.min(1, rawDt * 7.5));
      const effectiveSpeed = this.timeScale * this.userSpeed;
      const dt = rawDt * effectiveSpeed;
      this.time += dt;
      this.phaseTime += dt;

      // Bullet-time visual glow intensity
      const wantBT = this.phase === "AIM" || this.phase === "WEB_SHOT" || this.phase === "MISS_FALL" ? 1 : 0;
      this.bulletTimeFX = lerp(this.bulletTimeFX, wantBT, rawDt * 4.5);

      // Update magnetic ambient audio hum
      const magActive = this.phase !== "EXPLOSION" && this.phase !== "SAVED";
      const magAudioLevel = (this.magneticPull / 100) * (this.magneto.surging ? 1.0 : 0.45);
      this.audio.updateMagneticHum(magAudioLevel, magActive);

      // Predict bomb's full magnetic yank target based on slider %
      const pullFrac = this.magneticPull / 100;
      const yankTargetX = lerp(this.bombBase.x, this.bombYankMax.x, pullFrac);
      const yankTargetY = lerp(this.bombBase.y, this.bombYankMax.y, pullFrac);

      // --- PHASE LOGIC ---
      if (this.phase === "RISE") {
        const riseDur = this.mode === "play" ? 2.4 : 1.75;
        const p = clamp(this.phaseTime / riseDur, 0, 1);
        this.spidey.x = lerp(this.spideyStart.x, this.spideyStart.x + 12, easeOutCubic(p));
        this.spidey.y = lerp(this.spideyStart.y, this.spideyStart.y - 24, easeOutCubic(p));
        this.bomb.x = this.bombBase.x + Math.sin(this.time * 2.2) * 3;
        this.bomb.y = this.bombBase.y + Math.cos(this.time * 2.6) * 4;

        this.cam.targetX = W * 0.48;
        this.cam.targetY = H * 0.53;
        this.cam.targetZoom = 1.03;

        if (this.mode === "play") {
          this._setActionBanner(true, "SPACE / CLICK", "Đứng dậy và bắn tơ đôi đu lên (+Tầm tơ!)", false);
          this.dom.actionTimerFill.style.width = `${(1 - p) * 100}%`;
        }

        if (this.phaseTime >= riseDur) {
          this._enterSlingshot();
        }
      } else if (this.phase === "SLINGSHOT") {
        const dur = 0.92;
        const p = clamp(this.phaseTime / dur, 0, 1);
        const e = easeInOutQuad(p);

        this.spidey.x = lerp(this.spideyStart.x + 12, this.spideyApex.x, e);
        this.spidey.y = lerp(this.spideyStart.y - 24, this.spideyApex.y, easeOutCubic(p));
        this.slingshotAlpha = p < 0.78 ? 1 : 1 - (p - 0.78) / 0.22;

        // Subtle upward hover on bomb
        this.bomb.x = this.bombBase.x + Math.sin(this.time * 2.5) * 3;
        this.bomb.y = this.bombBase.y + Math.cos(this.time * 2.8) * 4;

        this.cam.targetX = W * 0.5;
        this.cam.targetY = H * 0.48;
        this.cam.targetZoom = 1.04;

        if (p >= 1) {
          this.slingshotAlpha = 0;
          this._enterAim();
        }
      } else if (this.phase === "AIM") {
        // Note: use rawDt for the interactive player decision window so slow-mo feels responsive!
        const aimLimit = this.mode === "play" ? 2.9 : 0.72;
        if (!this._aimRealElapsed) this._aimRealElapsed = 0;
        this._aimRealElapsed += rawDt * this.userSpeed;

        // Gentle apex zero-G float
        this.spidey.x = this.spideyApex.x + Math.sin(this.time * 2.5) * 3;
        this.spidey.y = this.spideyApex.y + Math.cos(this.time * 3.0) * 4;
        this.aimOverlayAlpha = clamp(this.aimOverlayAlpha + rawDt * 4.5, 0, 1);

        // Bomb begins twitching subtly in Magneto's tightening grip
        const twitch = (this.magneticPull / 100) * 6;
        this.bomb.x = this.bombBase.x + Math.sin(this.time * 14) * twitch * 0.4;
        this.bomb.y = this.bombBase.y + Math.cos(this.time * 16) * twitch * 0.4;

        // Subtle zoom in framing Spidey + Bomb + Magneto triangle
        this.cam.targetX = W * 0.53;
        this.cam.targetY = H * 0.44;
        this.cam.targetZoom = 1.07;

        if (this.mode === "play") {
          const rem = clamp(1 - this._aimRealElapsed / aimLimit, 0, 1);
          this.dom.actionTimerFill.style.width = `${rem * 100}%`;
        }

        if (this._aimRealElapsed >= aimLimit) {
          this._aimRealElapsed = 0;
          this._fireOrganicWeb();
        }
      } else if (this.phase === "WEB_SHOT") {
        this._aimRealElapsed = 0;
        this.aimOverlayAlpha = Math.max(0, this.aimOverlayAlpha - rawDt * 3.5);

        // Anchor web origin continuously to Tobey's right wrist
        this.web.originX = this.spidey.rHand.x;
        this.web.originY = this.spidey.rHand.y;

        // Substepped web flight & simultaneous Magneto ferrokinetic yank!
        const webSpeed = 1480;
        const substeps = 4;
        const subDt = dt / substeps;
        let hit = false;

        for (let s = 0; s < substeps; s++) {
          this.web.length = Math.min(this.web.targetLength, this.web.length + webSpeed * subDt);
          this.web.tipX = this.web.originX + this.web.dirX * this.web.length;
          this.web.tipY = this.web.originY + this.web.dirY * this.web.length;

          // Magneto yanks the bomb smoothly toward yankTarget as the web rockets across the sky!
          const flightFrac = clamp(this.web.length / this.web.targetLength, 0, 1);
          const yankEase = easeOutCubic(flightFrac);
          this.bomb.x = lerp(this.bombBase.x, yankTargetX, yankEase);
          this.bomb.y = lerp(this.bombBase.y, yankTargetY, yankEase);

          const distToBomb = Math.hypot(this.web.tipX - this.bomb.x, this.web.tipY - this.bomb.y);
          if (distToBomb - this.bombHitRadius < this.closestMissPx) {
            this.closestMissPx = Math.max(0, distToBomb - this.bombHitRadius);
          }

          if (distToBomb <= this.bombHitRadius) {
            hit = true;
            this.web.tipX = this.bomb.x;
            this.web.tipY = this.bomb.y;
            break;
          }
        }

        // Camera glides smoothly toward the razor-thin near-miss point!
        this.cam.targetX = lerp(W * 0.53, W * 0.57, clamp(this.web.length / this.web.targetLength, 0, 1));
        this.cam.targetY = H * 0.41;
        this.cam.targetZoom = 1.1;

        if (hit) {
          this._enterTugOfWar();
        } else if (this.web.length >= this.web.targetLength) {
          this._enterMissFall(false);
        }
      } else if (this.phase === "TUG_OF_WAR") {
        // Real tug-of-war battle between Tobey's Raimi strength and Magneto's electromagnetism!
        const p = clamp(this.phaseTime / this.tugDuration, 0, 1);
        const magForce = this.magneticPull / 100;

        if (this.mode === "play") {
          // Magneto relentlessly pulls meter down proportional to magneticPull!
          const pullDrain = (0.18 + magForce * 0.42) * rawDt;
          this.tugProgress = clamp(this.tugProgress - pullDrain, 0, 1);
          this.dom.actionTimerFill.style.width = `${this.tugProgress * 100}%`;
        } else {
          // Director mode deterministic physics resolution
          const netRate = magForce <= 0.64 ? 0.28 : -0.34;
          this.tugProgress = clamp(this.tugProgress + netRate * dt, 0, 1);
        }

        // Bomb & Tobey vibrate violently under strain
        const shake = Math.sin(this.time * 55) * 4;
        this.bomb.x = lerp(yankTargetX + 26, this.spideyApex.x + 170, this.tugProgress) + shake;
        this.bomb.y = lerp(yankTargetY - 12, this.spideyApex.y - 95, this.tugProgress) - shake * 0.6;
        this.spidey.x = this.spideyApex.x + (0.5 - this.tugProgress) * 18;
        this.spidey.y = this.spideyApex.y + Math.sin(this.time * 36) * 2.5;

        this.web.originX = this.spidey.rHand.x;
        this.web.originY = this.spidey.rHand.y;
        this.web.tipX = this.bomb.x;
        this.web.tipY = this.bomb.y;

        this.callout.x = this.bomb.x;
        this.callout.y = this.bomb.y - 16;

        if (Math.random() < 0.35) {
          this.vfx.spawnSparks(this.bomb.x, this.bomb.y, 2, "#f472b6", 60, 190, 0.35);
        }

        if (this.tugProgress >= 0.99) {
          this._enterSaved();
        } else if (this.tugProgress <= 0.02 || (p >= 1 && this.tugProgress < 0.5)) {
          this._enterMissFall(true);
        } else if (p >= 1 && this.tugProgress >= 0.5) {
          this._enterSaved();
        }
      } else if (this.phase === "MISS_FALL") {
        // Heartbreaking slow-motion fall (Video 2 00:08 -> 00:21!)
        this.spidey.vy += 175 * dt;
        this.spidey.x += this.spidey.vx * dt;
        this.spidey.y = Math.min(H + 30, this.spidey.y + this.spidey.vy * dt);

        // Update curling slack organic web attached to Tobey's outstretched hand!
        this.web.updateVerlet(dt, this.spidey.rHand.x, this.spidey.rHand.y, 290, -28);

        // Stage 1 (0.45s): Holographic LCD flips DISARMED -> > ARMED < (ĐÃ BẬT)!
        if (this.phaseTime >= 0.32) {
          this.bomb.armAnim = clamp((this.phaseTime - 0.32) / 0.25, 0, 1);
        }
        if (this.phaseTime >= 0.68 && !this.armedBeepPlayed) {
          this.armedBeepPlayed = true;
          this.bomb.armed = true;
          this.dangerFlash = 0.85;
          this.cam.trauma = Math.min(1, this.cam.trauma + 0.22);
          this.audio.playBombArmed();
          this._setPhaseUI(this._tr("tobey.phase.armed", "> ARMED < • ĐÃ BẬT! Magneto ném bom!"), "danger");
        }

        // Stage 2 (1.28s): Magneto hurls the armed warhead into the ruined city!
        if (this.phaseTime >= 1.25 && !this.throwLaunched) {
          this.throwLaunched = true;
          this.bomb.throwing = true;
          this.magneto.state = "throw";
          this.targetTimeScale = 1.05; // Snap back to terrifying real-time velocity!
          this.callout.active = false;

          // Aim bomb plunge straight into the dark shattered street!
          const dx = this.blastCenter.x - this.bomb.x;
          const dy = this.blastCenter.y - this.bomb.y;
          const d = Math.hypot(dx, dy) || 1;
          this.bomb.vx = (dx / d) * 860;
          this.bomb.vy = (dy / d) * 860;
          this.vfx.spawnShockwave(this.bomb.x, this.bomb.y, 145, "rgba(239, 68, 68, 0.85)", 5, 0.38);
          this.audio.playMagneticYank();
        }

        if (this.bomb.throwing) {
          this.bomb.vy += 1180 * dt;
          this.bomb.x += this.bomb.vx * dt;
          this.bomb.y += this.bomb.vy * dt;
          this.vfx.pushBombTrail(this.bomb.x, this.bomb.y, true);
          this.vfx.spawnSparks(this.bomb.x, this.bomb.y, 2, "#fb923c", 40, 140, 0.28);

          // Camera tracks the screaming armed bomb plunging toward Manhattan!
          this.cam.targetX = lerp(W * 0.54, W * 0.52, 0.5);
          this.cam.targetY = lerp(H * 0.44, H * 0.54, clamp((this.bomb.y - 140) / 480, 0, 1));
          this.cam.targetZoom = 1.03;

          if (this.bomb.y >= this.blastCenter.y) {
            this.bomb.y = this.blastCenter.y;
            this._enterExplosion();
          }
        } else {
          // Hover bomb menacingly while arming
          this.bomb.x = yankTargetX + Math.sin(this.time * 10) * 2;
          this.bomb.y = yankTargetY + Math.cos(this.time * 11) * 2;
          this.magneto.state = "solemn";
        }
      } else if (this.phase === "EXPLOSION") {
        this.blastTime += rawDt * this.userSpeed;
        this.cam.targetX = W * 0.5;
        this.cam.targetY = H * 0.5;
        this.cam.targetZoom = 1.0;

        // Trigger gravitational planet-implosion vacuum sound right as the orbital shatter begins collapsing!
        if (this.blastTime >= 2.05 && !this.implosionSfxPlayed) {
          this.implosionSfxPlayed = true;
          this.audio.playPlanetImplosion();
          this._setPhaseUI(this._tr("tobey.phase.implode", "Trái Đất vỡ tan & bị hút vào điểm kỳ dị..."), "danger");
        }
        if (this.blastTime >= 4.85) {
          this._setPhaseUI(this._tr("tobey.phase.void", "Earth-96283 đã biến mất vào hư không"), "danger");
        }

        // Wait until the full shatter -> singularity collapse -> empty cosmic void completes!
        if (this.blastTime >= 5.65 && !this.outcomeShown) {
          this._showOutcomeCard(false);
        }
      } else if (this.phase === "SAVED") {
        // Golden-Hour Raimi Victory Celebration Sequence!
        this.savedProgress = clamp(this.phaseTime / 1.4, 0, 1);
        this.magnetoRetreat = clamp(this.phaseTime / 2.2, 0, 1);

        // Beat 1 (0.0s -> 1.45s): Arc heroically onto rooftop spire ledge & "WOOHOO!" fist pump!
        // Beat 2 (1.45s+): Iconic Tobey Maguire Double Finger-Guns & Swagger Strut!
        const perchX = 415;
        const perchY = 496;
        if (this.phaseTime < 1.45) {
          const lp = easeOutCubic(clamp(this.phaseTime / 0.72, 0, 1));
          const jumpArc = Math.sin(lp * Math.PI) * 58;
          this.spidey.pose = "celebrate_jump";
          this.spidey.x = lerp(this.spideyApex.x, perchX, lp);
          this.spidey.y = lerp(this.spideyApex.y, perchY, lp) - jumpArc;
        } else {
          if (this.savedCelebrateBeat === 0) {
            this.savedCelebrateBeat = 1;
            this.vfx.spawnSparks(perchX, perchY - 22, 28, "#fde047", 80, 260, 0.95);
            this.vfx.spawnShockwave(perchX, perchY - 12, 180, "rgba(254, 240, 138, 0.75)", 4, 0.55);
            this.callout = {
              active: true,
              x: perchX,
              y: perchY - 82,
              text: "STILL GOT THE MOVES!",
              sub: "TOBEY MAGUIRE • DOUBLE FINGER-GUNS",
              tone: "amber",
              alpha: 1,
            };
          }
          this.spidey.pose = "celebrate_dance";
          this.spidey.x = perchX + Math.sin(this.time * 3.4) * 14;
          this.spidey.y = perchY;
          if (Math.random() < 0.16) {
            this.vfx.spawnSparks(this.spidey.rHand.x, this.spidey.rHand.y, 2, "#fde047", 40, 130, 0.4);
          }
        }

        // Disarmed bomb gently rests web-wrapped on the right side of the rooftop perch!
        this.bomb.x = lerp(this.bomb.x, perchX + 148, dt * 3.2);
        this.bomb.y = lerp(this.bomb.y, perchY + 26 + Math.sin(this.time * 2.5) * 4, dt * 3.2);

        // Heroic camera framing centering on Tobey's rooftop golden-hour celebration!
        this.cam.targetX = W * 0.44;
        this.cam.targetY = H * 0.54;
        this.cam.targetZoom = 1.12;

        if (this.phaseTime >= 4.45 && !this.outcomeShown) {
          this._showOutcomeCard(true);
        }
      }

      // Decay trauma & danger flash
      this.cam.trauma = Math.max(0, this.cam.trauma - rawDt * 0.68);
      this.dangerFlash = Math.max(0, this.dangerFlash - rawDt * 1.15);

      // Smooth camera rig follow
      this.cam.x = lerp(this.cam.x, this.cam.targetX, Math.min(1, rawDt * 4.2));
      this.cam.y = lerp(this.cam.y, this.cam.targetY, Math.min(1, rawDt * 4.2));
      this.cam.zoom = lerp(this.cam.zoom, this.cam.targetZoom, Math.min(1, rawDt * 4.0));

      // Update VFX particles, debris, shockwaves, streetlamp, car
      this.vfx.update(dt, this.time, this.bomb.blasted);

      // Live HUD Telemetry Update
      this._updateLiveHUD(effectiveSpeed);
    }

    _updateLiveHUD(effectiveSpeed) {
      const distPx = Math.hypot(this.bomb.x - this.spidey.rHand.x, this.bomb.y - this.spidey.rHand.y);
      const distMeters = (distPx * 0.018).toFixed(1);
      this.dom.hudDist.textContent = this.bomb.blasted ? "0.0 m" : `${distMeters} m`;
      this.dom.hudTimeScale.textContent = `${effectiveSpeed.toFixed(2)}×`;

      // Dynamic Magnetic Pull Meter (spikes slightly during surge!)
      const surgeBoost = this.magneto.surging ? 6 + Math.sin(this.time * 24) * 4 : 0;
      const shownMag = clamp(Math.round(this.magneticPull + surgeBoost), 0, 100);
      const tesla = (shownMag * 0.12).toFixed(1);

      this.dom.hudMagVal.textContent = `${shownMag}%`;
      this.dom.hudMagFill.style.width = `${shownMag}%`;
      this.dom.hudMagTesla.textContent = `${tesla} kT • FERROKINESIS`;
      this.dom.magMeter.classList.toggle("surging", this.magneto.surging);

      if (this.bomb.disarmedSuccess) {
        this.dom.hudMagStatus.textContent = "ĐÃ PHÁ VỠ";
      } else if (this.magneto.surging) {
        this.dom.hudMagStatus.textContent = shownMag >= 85 ? "QUÁ TẢI!" : "ĐANG KÉO!";
      } else if (this.magneticPull === 0) {
        this.dom.hudMagStatus.textContent = "TẮT";
      } else {
        this.dom.hudMagStatus.textContent = "KÍCH HOẠT";
      }
    }

    // =========================================================================
    // MASTER 2D CINEMATIC RENDER PIPELINE
    // =========================================================================
    _render() {
      const ctx = this.ctx;
      const cw = this.canvas.width;
      const ch = this.canvas.height;

      ctx.save();
      ctx.clearRect(0, 0, cw, ch);

      // Fit virtual 1280x720 stage cleanly into canvas (cover-fit centered, zero distortion!)
      const scale = Math.max(cw / W, ch / H);
      const ox = (cw - W * scale) * 0.5;
      const oy = (ch - H * scale) * 0.5;
      ctx.translate(ox, oy);
      ctx.scale(scale, scale);

      // Apply Cinematic Camera Rig + Trauma² Shake
      const shakeMag = this.cam.trauma * this.cam.trauma;
      const shakeX = (Math.random() * 2 - 1) * 26 * shakeMag;
      const shakeY = (Math.random() * 2 - 1) * 20 * shakeMag;
      const shakeRot = (Math.random() * 2 - 1) * 0.018 * shakeMag;

      ctx.save();
      ctx.translate(W * 0.5 + shakeX, H * 0.5 + shakeY);
      ctx.rotate(shakeRot);
      ctx.scale(this.cam.zoom, this.cam.zoom);
      ctx.translate(-this.cam.x, -this.cam.y);

      const expHeat = this.phase === "EXPLOSION" ? clamp(1 - this.blastTime / 1.4, 0, 1) : 0;

      // 1. Incursion Sky, Curved Blue Earth Rim & 3-Layer Ruined Metropolis
      this.vfx.drawBackdrop(ctx, this.time, expHeat);

      // 1b. Sam Raimi Golden-Hour Sunset & Rooftop Victory Perch (What If Saved!)
      if (this.phase === "SAVED") {
        this.vfx.drawVictoryAtmosphere(ctx, this.savedProgress, this.time);
      }

      // 2. Zero-G Floating Debris, Bent Streetlamp & Battered NYC Cab Anchors
      this.vfx.drawFloatingEnvironment(ctx, this.time);

      // 3. Magneto Electromagnetic Flux Rings, Lorentz Arcs & Orbiting Scrap
      if (!this.bomb.blasted && !this.bomb.disarmedSuccess && !this.bomb.throwing) {
        this.vfx.drawElectromagneticField(
          ctx,
          this.magneto.palm.x,
          this.magneto.palm.y,
          this.bomb.x,
          this.bomb.y,
          this.magneticPull / 100,
          this.magneto.surging,
          this.time
        );
      }

      // 4. Dual Slingshot Webs (connecting Tobey's wrists to Streetlamp & NYC Car)
      if (this.slingshotAlpha > 0.01) {
        ns.drawDualSlingshotWebs(
          ctx,
          this.spidey.lHand,
          this.spidey.rHand,
          { x: this.vfx.anchorLamp.x + 12, y: this.vfx.anchorLamp.y - 36 },
          { x: this.vfx.anchorCar.x - 10, y: this.vfx.anchorCar.y + 8 },
          this.slingshotAlpha
        );
      }

      // 5. Dynamic Tactical Aim Angle Overlay (during Aim phase)
      if (this.aimOverlayAlpha > 0.01) {
        const pullFrac = this.magneticPull / 100;
        const predX = lerp(this.bombBase.x, this.bombYankMax.x, pullFrac);
        const predY = lerp(this.bombBase.y, this.bombYankMax.y, pullFrac);
        this.vfx.drawAimOverlay(
          ctx,
          this.spidey.rHand.x,
          this.spidey.rHand.y,
          this.aimAngle,
          this.baseWebMaxReach + this.adrenalineBonusReach,
          this.bomb.x,
          this.bomb.y,
          predX,
          predY,
          pullFrac,
          this.aimOverlayAlpha,
          this.mode === "play",
          this.time
        );
      }

      // 6. Bomb Plunge Plasma Trail
      this.vfx.drawBombDiveTrail(ctx);

      // 7. Ian McKellen Magneto (slowly retreats solemnly in What If Saved ending!)
      const magDrawX = this.magnetoPos.x + this.magnetoRetreat * 190;
      const magDrawY = this.magnetoPos.y - this.magnetoRetreat * 120;
      if (this.magnetoRetreat < 0.98) {
        ctx.save();
        ctx.globalAlpha = 1 - this.magnetoRetreat;
        this.magneto.palm = ns.drawMagneto(
          ctx,
          magDrawX,
          magDrawY,
          this.time,
          this.magneto.state,
          this.phase === "SAVED" ? 0 : this.magneticPull / 100
        );
        ctx.restore();
      }

      // 8. Tobey Maguire Spider-Man (renders + returns exact world hand coords!)
      const riseProgress = this.phase === "RISE" ? clamp(this.phaseTime / 1.5, 0, 1) : 1;
      const fallProgress = this.phase === "MISS_FALL" ? clamp(this.phaseTime / 1.4, 0, 1) : 0;
      const hands = ns.drawTobeySpiderMan(
        ctx,
        this.spidey.x,
        this.spidey.y,
        this.spidey.pose,
        this.aimAngle,
        this.unmasked,
        this.time,
        { progress: riseProgress, fallProgress }
      );
      this.spidey.lHand = hands.lHand;
      this.spidey.rHand = hands.rHand;

      // 9. Primary Organic Web Shot / Verlet Curling Strand (or Web Hammock holding Disarmed Bomb!)
      if (this.phase === "SAVED") {
        ctx.save();
        ctx.strokeStyle = "rgba(248, 250, 252, 0.85)";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(this.bomb.x - 24, this.bomb.y - 18);
        ctx.lineTo(this.bomb.x + 24, this.bomb.y + 18);
        ctx.moveTo(this.bomb.x + 24, this.bomb.y - 18);
        ctx.lineTo(this.bomb.x - 24, this.bomb.y + 18);
        ctx.moveTo(this.bomb.x, this.bomb.y + 28);
        ctx.lineTo(415 + 110, 560);
        ctx.stroke();
        ctx.restore();
      } else {
        const webTension = this.phase === "TUG_OF_WAR" ? 0.85 : 0;
        this.web.draw(ctx, this.time, webTension);
      }

      // 10. Incursion Doomsday Bomb (with DISARMED -> > ARMED < / ĐÃ BẬT Hologram!)
      if (!this.bomb.blasted) {
        ns.drawIncursionBomb(
          ctx,
          this.bomb.x,
          this.bomb.y,
          this.bombRadius,
          this.time,
          this.bomb.armed,
          this.bomb.armAnim,
          this.bomb.disarmedSuccess
        );
      }

      // 11. Embers, Ash, Sparks, Web Droplets & Shockwave Rings
      this.vfx.drawParticlesAndEmbers(ctx);

      // 11b. In-World Tug-of-War Clash Meter during Web Lock struggle
      if (this.phase === "TUG_OF_WAR") {
        this.vfx.drawTugClashBar(ctx, this.bomb.x, this.bomb.y, this.tugProgress, this.time);
      }

      // 12. Diegetic World-Space Tactical Callout ("QUÁ NGẮN!", "TƠ ĐÃ BÁM CHẶT!")
      if (this.callout.active) {
        ns.drawTacticalCallout(
          ctx,
          this.callout.x,
          this.callout.y,
          this.callout.text,
          this.callout.sub,
          this.callout.tone,
          this.callout.alpha
        );
      }

      // 13. 4-Phase Cataclysmic Explosion & Orbital Incursion Aftermath!
      if (this.phase === "EXPLOSION") {
        this.vfx.drawCataclysmicExplosion(
          ctx,
          this.blastCenter.x,
          this.blastCenter.y,
          this.blastTime,
          this.time
        );
      }

      ctx.restore(); // end camera transform

      // 14. Screen-space Cinema Post-Process (Vignette, Bullet-Time Focus, Danger Flash, Letterbox)
      this.vfx.drawPostProcess(ctx, this.bulletTimeFX, this.letterboxFX, this.dangerFlash);

      ctx.restore();
    }

    // =========================================================================
    // UI HELPER METHODS
    // =========================================================================
    _setPhaseUI(label, tone = "amber") {
      this.dom.phaseText.textContent = label;
      this.dom.phasePill.setAttribute("data-tone", tone);
    }

    _showSubtitle(speaker, text, visible) {
      if (visible) {
        this.dom.subtitleSpeaker.textContent = speaker;
        this.dom.subtitleText.textContent = text;
        this.dom.subtitleOverlay.classList.add("visible");
      } else {
        this.dom.subtitleOverlay.classList.remove("visible");
      }
    }

    _setActionBanner(visible, keyText = "", hintText = "", urgent = false) {
      this.dom.actionBanner.classList.toggle("hidden", !visible);
      this.dom.actionBanner.classList.toggle("urgent", urgent);
      if (visible) {
        this.dom.actionKey.textContent = keyText;
        this.dom.actionHint.textContent = hintText;
      }
    }

    _showOutcomeCard(saved) {
      this.outcomeShown = true;
      this.dom.outcomeCard.classList.remove("hidden");
      this.dom.outcomeCard.classList.toggle("saved", saved);

      this.dom.endAngle.textContent = `${Math.round(this.shotFiredAngle)}°`;
      this.dom.endMag.textContent = `${Math.round(this.magneticPull)}%`;

      if (saved) {
        this.dom.outcomeTag.textContent = "WHAT IF • EARTH-96283";
        this.dom.outcomeTitle.textContent = this._tr("tobey.end.saved_title", "EARTH-96283 ĐÃ ĐƯỢC CỨU!");
        this.dom.outcomeDesc.textContent = this._tr("tobey.quote.saved", "Tobey Maguire đã đón đầu quỹ đạo từ trường của Magneto và vô hiệu hóa quả bom kịp thời.");
        this.dom.endMiss.textContent = "LOCKED";
        this.dom.btnEndReplay.textContent = this._tr("btn.replay_r", "Bắn lại cảnh này (R)");
        this.dom.btnEndTryPlay.textContent = this._tr("mode.play", "Chơi nhanh (Action)");
        this._endTryMode = "canon-play";
      } else {
        const missM = Math.max(0.08, this.closestMissPx * 0.015).toFixed(2);
        const snapped = this.web.mode === "snapped";
        this.dom.outcomeTag.textContent = "CANON • INCURSION POINT";
        this.dom.outcomeTitle.textContent = snapped
          ? this._tr("tobey.end.snap_title", "TỪ TRƯỜNG XÉ ĐỨT SỢI TƠ")
          : this._tr("tobey.end.miss_title", "CÚ BẮN TRƯỢT TRONG GANG TẤC");
        this.dom.outcomeDesc.textContent = snapped
          ? this._tr("tobey.quote.snapped", "Từ trường quá tải của Magneto đã xé đứt sợi tơ.")
          : this._tr("tobey.quote.miss", "Chỉ thiếu vài centimet...");
        this.dom.endMiss.textContent = snapped ? "SNAP" : `${missM} m`;
        this.dom.btnEndReplay.textContent = this._tr("btn.replay_r", "Bắn lại cảnh này (R)");
        this.dom.btnEndTryPlay.textContent =
          this.mode === "play" ? this._tr("tobey.preset.whatif", "What If") : this._tr("mode.play", "Chơi nhanh (Action)");
        this._endTryMode = this.mode === "play" ? "whatif" : "play";
      }
    }
  }

  window.addEventListener("DOMContentLoaded", () => {
    window._tobeyEngine = new TobeyEngine();
  });
})(window.TobeyGame);
