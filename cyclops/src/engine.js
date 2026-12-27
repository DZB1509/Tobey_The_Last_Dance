/* ==========================================================================
   CYCLOPS: THE LAST COMMAND — Master Dual-Mode Game Engine
   1. Cinematic Director Mode:
      - Exact 5-Act Choreographed Sequence matching Avengers: Doomsday &
        Prototype Controls (Evacuation -> Visor Blast -> Ambush -> Unleashed ->
        Final Rest) with live interactive Timeline scrubbing (0-100%) & Speed!
   2. Fast-Paced Action Play Mode:
      - Direct mouse/keyboard Ruby-Quartz Visor aiming, firing at Doomsday
        Sentinels, intercepting Sentinel Palm Repulsor bolts, unlocking
        UNLEASHED visor-off optic cone, with BOTH Canon Sacrifice & What-If
        X-Jet Rescue endings!
   ========================================================================== */

window.CyclopsGame = window.CyclopsGame || {};

(function (ns) {
  const W = 1280;
  const H = 720;
  const TOTAL_CINEMATIC_SEC = 24.0;

  const SCENE_STARTS = {
    evacuation: 0,
    visor: 22.5,
    ambush: 42.5,
    unleashed: 56.5,
    final_rest: 78.5,
  };

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);

  class CyclopsEngine {
    constructor() {
      this.canvas = document.getElementById("game-canvas");
      this.ctx = this.canvas.getContext("2d");

      this.audio = new ns.CyclopsAudio();
      this.vfx = new ns.CyclopsVFX(W, H);

      this.mode = "cinematic"; // "cinematic" | "play"
      this.paused = false;
      this.userSpeed = 1.0;

      // Master Cinematic Timeline (0..100%)
      this.timeline = 0;
      this.scrubbing = false;
      this.time = 0;
      this.hitStop = 0;

      // Visual state
      this.cam = { x: W * 0.5, y: H * 0.5, zoom: 1.0, targetX: W * 0.5, targetY: H * 0.5, targetZoom: 1.0, trauma: 0 };
      this.cyclops = { x: 278, y: 536, pose: "command", aimRad: -0.14, eyeX: 294, eyeY: 495 };
      this.visorDropped = { visible: false, x: 315, y: 598, rot: 0.32 };
      this.xjet = { x: 185, y: 455, rot: -0.22, scale: 1.05, thrusters: 0.7, visible: true };
      this.doom = { x: 1085, y: 215, alpha: 1 };
      this.sentinels = [];
      this.bolts = [];

      // Beam & cinematic overlays
      this.visorBeam = { active: false, tx: 760, ty: 400, intensity: 0 };
      this.unleashedPower = 0;
      this.crimsonWash = 0;
      this.whiteFlash = 0;
      this.letterbox = 0.35;
      this.finalRestAlpha = 0;
      this.finalRestClose = 0;
      this.planetFinaleP = 0;
      this.callout = { active: false, x: 280, y: 460, text: "", sub: "", tone: "crimson", alpha: 0 };

      // Audio one-shot guards for timeline beats
      this.firedAudioFlags = {};
      this.outcomeShown = false;

      // Action Play Mode state
      this.playState = {
        stage: "defend", // defend | unleash_prompt | unleashing | rescue | final_rest
        stageTime: 0,
        evac: 0,
        visorHp: 100,
        firing: false,
        pointerX: 820,
        pointerY: 380,
        kills: 0,
        unleashHold: 0,
        boltTimer: 1.4,
      };

      this._cacheDOM();
      this._bindUI();
      if (window.DoomsdayI18n) {
        window.DoomsdayI18n.mountSelector(".top-actions");
        window.DoomsdayI18n.onChange(() => {
          if (this.mode === "cinematic") this._evaluateCinematicTimeline(0.016, true);
          if (this.outcomeShown) this._showOutcomeCard(this.playState.stage === "rescue", 100, 6);
        });
      }
      this._resizeCanvas();
      window.addEventListener("resize", () => this._resizeCanvas());

      this.restart();
      this._lastFrame = performance.now();
      requestAnimationFrame((now) => this._loop(now));
    }

    _cacheDOM() {
      const g = (id) => document.getElementById(id);
      this.dom = {
        phasePill: g("phase-pill"),
        phaseText: g("phase-text"),
        hudEvac: g("hud-evac"),
        hudSentinels: g("hud-sentinels"),
        hudVisor: g("hud-visor"),
        opticMeter: g("optic-meter"),
        hudOpticVal: g("hud-optic-val"),
        hudOpticFill: g("hud-optic-fill"),
        hudOpticMode: g("hud-optic-mode"),
        hudOpticStatus: g("hud-optic-status"),

        actionBanner: g("action-banner"),
        actionKey: g("action-key"),
        actionHint: g("action-hint"),
        actionTimerFill: g("action-timer-fill"),

        subtitleOverlay: g("subtitle-overlay"),
        subtitleSpeaker: g("subtitle-speaker"),
        subtitleText: g("subtitle-text"),

        outcomeCard: g("outcome-card"),
        outcomeTag: g("outcome-tag"),
        outcomeTitle: g("outcome-title"),
        outcomeDesc: g("outcome-desc"),
        endEvac: g("end-evac"),
        endKills: g("end-kills"),
        endPower: g("end-power"),

        selectScene: g("select-scene"),
        actPills: Array.from(document.querySelectorAll(".act-pill")),
        sliderTimeline: g("slider-timeline"),
        valTimeline: g("val-timeline"),
        sliderSpeed: g("slider-speed"),
        valSpeed: g("val-speed"),

        btnModeCinematic: g("btn-mode-cinematic"),
        btnModePlay: g("btn-mode-play"),
        btnAudio: g("btn-audio"),
        btnUnlockAudio: g("btn-unlock-audio"),
        iconSoundOn: g("icon-sound-on"),
        iconSoundOff: g("icon-sound-off"),
        btnPlayPause: g("btn-play-pause"),
        iconPause: g("icon-pause"),
        iconPlay: g("icon-play"),
        btnReplay: g("btn-replay"),
        btnEndReplay: g("btn-end-replay"),
        btnEndTryPlay: g("btn-end-try-play"),
      };
    }

    _tr(key, fallback) {
      return window.DoomsdayI18n ? window.DoomsdayI18n.t(key, fallback) : fallback;
    }

    _syncAudioPrompt() {
      if (!this.dom.btnUnlockAudio) return;
      const blocked = !this.audio.muted && !this.audio.isRunning();
      this.dom.btnUnlockAudio.classList.toggle("hidden", !blocked);
    }

    _bindUI() {
      const unlock = (e) => {
        if (e && e.target && e.target.closest && e.target.closest("#btn-audio")) return;
        Promise.resolve(this.audio.init()).then((ok) => {
          this._syncAudioPrompt();
          if (ok) {
            window.removeEventListener("pointerdown", unlock, true);
            window.removeEventListener("click", unlock, true);
            window.removeEventListener("touchstart", unlock, true);
            window.removeEventListener("keydown", unlock, true);
          }
        });
      };

      // Immediately attempt audio unlock on load (works seamlessly after Hub click!)
      unlock();
      setTimeout(() => this._syncAudioPrompt(), 120);
      window.addEventListener("pointerdown", unlock, true);
      window.addEventListener("click", unlock, true);
      window.addEventListener("touchstart", unlock, true);
      window.addEventListener("keydown", unlock, true);
      if (this.dom.btnUnlockAudio) {
        this.dom.btnUnlockAudio.addEventListener("click", (e) => {
          e.stopPropagation();
          unlock();
        });
      }

      this.dom.btnModeCinematic.addEventListener("click", () => { unlock(); this.setMode("cinematic"); });
      this.dom.btnModePlay.addEventListener("click", () => { unlock(); this.setMode("play"); });

      this.dom.btnAudio.addEventListener("click", () => {
        const m = this.audio.toggleMute();
        this.dom.btnAudio.classList.toggle("muted", m);
        this.dom.iconSoundOn.classList.toggle("hidden", m);
        this.dom.iconSoundOff.classList.toggle("hidden", !m);
        Promise.resolve(this.audio.init()).then(() => this._syncAudioPrompt());
      });

      this.dom.btnPlayPause.addEventListener("click", () => { unlock(); this.togglePause(); });
      this.dom.btnReplay.addEventListener("click", () => { unlock(); this.restart(); });
      this.dom.btnEndReplay.addEventListener("click", () => { unlock(); this.restart(); });
      this.dom.btnEndTryPlay.addEventListener("click", () => {
        unlock();
        this.setMode(this.mode === "play" ? "cinematic" : "play");
      });

      // Scene dropdown & quick Act pills (from Video 1!)
      this.dom.selectScene.addEventListener("change", (e) => {
        unlock();
        this.jumpToScene(e.target.value);
      });
      this.dom.actPills.forEach((btn) => {
        btn.addEventListener("click", () => {
          unlock();
          this.jumpToScene(btn.dataset.scene);
        });
      });

      // Interactive Timeline scrubber!
      this.dom.sliderTimeline.addEventListener("pointerdown", () => { this.scrubbing = true; });
      window.addEventListener("pointerup", () => {
        this.scrubbing = false;
        this.playState.firing = false;
      });
      this.dom.sliderTimeline.addEventListener("input", (e) => {
        unlock();
        if (this.mode !== "cinematic") this.setMode("cinematic");
        this.timeline = Number(e.target.value);
        this.outcomeShown = false;
        this.dom.outcomeCard.classList.add("hidden");
        this._resetAudioFlagsAfter(this.timeline);
        this._evaluateCinematicTimeline(0.016, true);
      });

      this.dom.sliderSpeed.addEventListener("input", (e) => {
        this.userSpeed = Number(e.target.value);
        this.dom.valSpeed.textContent = `${this.userSpeed.toFixed(2)}×`;
      });

      // Canvas Pointer Controls for Fast-Paced Action Mode
      const mapPointerToWorld = (cx, cy) => {
        const rect = this.canvas.getBoundingClientRect();
        const cw = this.canvas.width, ch = this.canvas.height;
        const px = ((cx - rect.left) / Math.max(1, rect.width)) * cw;
        const py = ((cy - rect.top) / Math.max(1, rect.height)) * ch;
        const sc = Math.max(cw / W, ch / H);
        const ox = (cw - W * sc) * 0.5, oy = (ch - H * sc) * 0.5;
        const sx = (px - ox) / sc, sy = (py - oy) / sc;
        this.playState.pointerX = (sx - W * 0.5) / this.cam.zoom + this.cam.x;
        this.playState.pointerY = (sy - H * 0.5) / this.cam.zoom + this.cam.y;
      };

      this.canvas.addEventListener("pointermove", (e) => {
        if (this.mode === "play") mapPointerToWorld(e.clientX, e.clientY);
      });
      this.canvas.addEventListener("pointerdown", (e) => {
        unlock();
        if (this.mode === "play") {
          mapPointerToWorld(e.clientX, e.clientY);
          this.playState.firing = true;
        }
      });

      // Keyboard shortcuts
      window.addEventListener("keydown", (e) => {
        if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "SELECT")) return;
        if (e.code === "Space") {
          e.preventDefault();
          unlock();
          if (this.mode === "play") this.playState.firing = true;
          else if (this.outcomeShown) this.restart();
          else this.togglePause();
        } else if (e.key === "r" || e.key === "R") {
          unlock();
          this.restart();
        } else if (e.key === "p" || e.key === "P") {
          this.togglePause();
        }
      });
      window.addEventListener("keyup", (e) => {
        if (e.code === "Space") this.playState.firing = false;
      });
    }

    _resizeCanvas() {
      const rect = this.canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      this.canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    }

    _makeSentinels() {
      // 6 Colossal Doomsday Sentinels arranged in dramatic 2.5D depth formation!
      return [
        // Back row (looming in emerald mist)
        { id: 0, baseX: 1120, y: 585, scale: 0.86, row: 0, strideOffset: 0.4, maxHp: 100, hp: 100, melt: 0, armRaise: 0, palmCharge: 0, hitFlash: 0, depthAlpha: 0.84, meltOrder: 0.46 },
        { id: 1, baseX: 965, y: 582, scale: 0.90, row: 0, strideOffset: 2.1, maxHp: 100, hp: 100, melt: 0, armRaise: 0, palmCharge: 0, hitFlash: 0, depthAlpha: 0.88, meltOrder: 0.34 },
        { id: 2, baseX: 830, y: 580, scale: 0.92, row: 0, strideOffset: 4.0, maxHp: 100, hp: 100, melt: 0, armRaise: 0, palmCharge: 0, hitFlash: 0, depthAlpha: 0.92, meltOrder: 0.22 },
        // Front assault row (towering giants advancing straight at Cyclops!)
        { id: 3, baseX: 1055, y: 618, scale: 1.05, row: 1, strideOffset: 1.2, maxHp: 120, hp: 120, melt: 0, armRaise: 0, palmCharge: 0, hitFlash: 0, depthAlpha: 1.0, meltOrder: 0.38 },
        { id: 4, baseX: 885, y: 622, scale: 1.12, row: 1, strideOffset: 3.0, maxHp: 120, hp: 120, melt: 0, armRaise: 0, palmCharge: 0, hitFlash: 0, depthAlpha: 1.0, meltOrder: 0.16 },
        { id: 5, baseX: 735, y: 628, scale: 1.18, row: 1, strideOffset: 4.8, maxHp: 120, hp: 120, melt: 0, armRaise: 0, palmCharge: 0, hitFlash: 0, depthAlpha: 1.0, meltOrder: 0.0 },
      ].map((s) => ({ ...s, x: s.baseX, stridePhase: s.strideOffset, palmX: s.baseX - 50, palmY: s.y - 160, showHpBar: false }));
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
      if (this.paused) this.audio.updateOpticBeam(0, false);
    }

    jumpToScene(sceneKey) {
      if (this.mode !== "cinematic") this.setMode("cinematic");
      const target = SCENE_STARTS[sceneKey] !== undefined ? SCENE_STARTS[sceneKey] : 0;
      this.timeline = target;
      this.paused = false;
      this.dom.iconPause.classList.remove("hidden");
      this.dom.iconPlay.classList.add("hidden");
      this.outcomeShown = false;
      this.dom.outcomeCard.classList.add("hidden");
      this.bolts = [];
      this._resetAudioFlagsAfter(target - 0.1);
      this._evaluateCinematicTimeline(0.016, false);
    }

    _resetAudioFlagsAfter(pct) {
      const thresholds = { jet: 3, ambushCharge: 43, ambushBoom: 46.5, unleashed: 56.5, elegy: 79, planetBoom: 91.5 };
      for (const [k, v] of Object.entries(thresholds)) {
        this.firedAudioFlags[k] = pct > v;
      }
    }

    restart() {
      this.paused = false;
      this.dom.iconPause.classList.remove("hidden");
      this.dom.iconPlay.classList.add("hidden");
      this.vfx.resetDynamic();

      this.timeline = 0;
      this.hitStop = 0;
      this.sentinels = this._makeSentinels();
      this.bolts = [];
      this.firedAudioFlags = {};
      this.outcomeShown = false;

      this.cam = { x: W * 0.5, y: H * 0.5, zoom: 1.0, targetX: W * 0.5, targetY: H * 0.5, targetZoom: 1.0, trauma: 0 };
      this.cyclops = { x: 278, y: 536, pose: "command", aimRad: -0.14, eyeX: 294, eyeY: 495 };
      this.visorDropped = { visible: false, x: 315, y: 598, rot: 0.32 };
      this.xjet = { x: 185, y: 455, rot: -0.22, scale: 1.05, thrusters: 0.7, visible: true };
      this.doom = { x: 1085, y: 215, alpha: 1 };

      this.visorBeam = { active: false, tx: 760, ty: 400, intensity: 0 };
      this.unleashedPower = 0;
      this.crimsonWash = 0;
      this.whiteFlash = 0;
      this.letterbox = 0.35;
      this.finalRestAlpha = 0;
      this.finalRestClose = 0;
      this.planetFinaleP = 0;
      this.callout = { active: false, x: 280, y: 460, text: "", sub: "", tone: "crimson", alpha: 0 };

      this.playState = {
        stage: "defend",
        stageTime: 0,
        evac: 0,
        visorHp: 100,
        firing: false,
        pointerX: 780,
        pointerY: 410,
        kills: 0,
        unleashHold: 0,
        boltTimer: 1.35,
      };

      this.dom.outcomeCard.classList.add("hidden");
      this.dom.outcomeCard.classList.remove("survived");
      this.dom.actionBanner.classList.add("hidden");
      this.audio.updateOpticBeam(0, false);

      if (this.mode === "play") {
        this.sentinels.forEach((s) => { s.showHpBar = true; s.x = s.baseX + 80; });
        this._setPhaseUI("Chơi nhanh • Bảo vệ X-Jet sơ tán!", "crimson");
        this._showSubtitle("CYCLOPS • SCOTT SUMMERS", "“Đưa họ đi khỏi đây! Tôi sẽ cầm chân đội quân Sentinel của Doom!”", true);
        this._setActionBanner(true, "GIỮ CLICK / SPACE", "Di chuột quét tia Quang học chặn Sentinel & phá đạn pháo năng lượng!", false);
      } else {
        this._evaluateCinematicTimeline(0.016, false);
      }
    }

    // =========================================================================
    // MAIN LOOP
    // =========================================================================
    _loop(now) {
      const rawDt = Math.min((now - this._lastFrame) / 1000, 0.05);
      this._lastFrame = now;

      if (!this.paused) {
        if (this.hitStop > 0) {
          this.hitStop -= rawDt;
        } else {
          const dt = rawDt * this.userSpeed;
          this.time += dt;
          if (this.mode === "cinematic") {
            if (!this.scrubbing && this.timeline < 100) {
              // Dramatic slow-down slightly during Ambush -> Unleashed climax & Final Rest
              const pacing = this.timeline >= 78 ? 0.72 : this.timeline >= 54 && this.timeline <= 75 ? 0.88 : 1.0;
              this.timeline = clamp(this.timeline + (dt / TOTAL_CINEMATIC_SEC) * 100 * pacing, 0, 100);
            }
            this._evaluateCinematicTimeline(dt, this.scrubbing);
          } else {
            this._updatePlayMode(dt);
          }

          this.cam.trauma = Math.max(0, this.cam.trauma - rawDt * 0.78);
          this.cam.x = lerp(this.cam.x, this.cam.targetX, Math.min(1, rawDt * 4.5));
          this.cam.y = lerp(this.cam.y, this.cam.targetY, Math.min(1, rawDt * 4.5));
          this.cam.zoom = lerp(this.cam.zoom, this.cam.targetZoom, Math.min(1, rawDt * 4.2));
          this.vfx.update(dt, this.time, this.unleashedPower);
        }
      }

      this._render();
      requestAnimationFrame((t) => this._loop(t));
    }

    // =========================================================================
    // MODE 1: CHOREOGRAPHED 5-ACT CINEMATIC TIMELINE (0% -> 100%)
    // =========================================================================
    _evaluateCinematicTimeline(dt, isScrub) {
      const t = this.timeline;
      this.dom.sliderTimeline.value = t.toFixed(1);
      this.dom.valTimeline.textContent = `${Math.round(t)}%`;

      // Reset per-frame overlays
      this.visorBeam.active = false;
      this.unleashedPower = 0;
      this.crimsonWash = 0;
      this.whiteFlash = 0;
      this.finalRestAlpha = 0;
      this.finalRestClose = 0;
      this.planetFinaleP = 0;
      this.callout.active = false;
      this.visorDropped.visible = false;
      this.bolts = [];

      // Determine active scene key
      let sceneKey = "evacuation";
      if (t >= 78) sceneKey = "final_rest";
      else if (t >= 56) sceneKey = "unleashed";
      else if (t >= 42) sceneKey = "ambush";
      else if (t >= 22) sceneKey = "visor";

      this._syncSceneControls(sceneKey);

      // Sentinel march progression (0% -> 56% marching steadily forward!)
      const marchP = clamp(t / 56, 0, 1);
      for (const s of this.sentinels) {
        s.x = s.baseX - marchP * (s.row === 1 ? 155 : 125);
        s.stridePhase = s.strideOffset + marchP * 14;
        s.armRaise = 0;
        s.palmCharge = 0;
        s.hitFlash = 0;
        s.melt = 0;
      }

      // Dr. Doom ominously hovers above the advancing Sentinel legion
      this.doom.x = lerp(1110, 995, marchP);
      this.doom.y = 205 + Math.sin(this.time * 1.6) * 8;
      this.doom.alpha = t < 62 ? 1 : clamp(1 - (t - 62) / 10, 0, 1);

      // X-Jet evacuation flight trajectory (0% -> 78%)
      const evacPct = clamp(Math.round((t / 75) * 100), 0, 100);
      if (t < 24) {
        // Liftoff from behind Cyclops!
        const p = clamp(t / 24, 0, 1);
        this.xjet.visible = true;
        this.xjet.x = lerp(165, 85, p);
        this.xjet.y = lerp(475, 290, easeOutCubic(p));
        this.xjet.rot = lerp(-0.18, -0.58, p);
        this.xjet.scale = lerp(1.02, 0.72, p);
        this.xjet.thrusters = 0.65 + p * 0.45;
        if (!isScrub && Math.random() < 0.45) this.vfx.pushJetTrail(this.xjet.x - 40, this.xjet.y + 18);
      } else if (t >= 64 && t <= 79) {
        // Movie 00:34-00:37: X-Jet surges clear across the high crimson storm clouds!
        const p = clamp((t - 64) / 15, 0, 1);
        this.xjet.visible = true;
        this.xjet.x = lerp(120, 1180, p);
        this.xjet.y = lerp(185, 88, p);
        this.xjet.rot = -0.11;
        this.xjet.scale = lerp(0.54, 0.34, p);
        this.xjet.thrusters = 1.0;
        if (!isScrub) this.vfx.pushJetTrail(this.xjet.x - 24, this.xjet.y + 3);
      } else {
        this.xjet.visible = false;
      }

      // ---- ACT 1: EVACUATION (0% -> 22%) ----
      if (sceneKey === "evacuation") {
        this.cyclops.x = 278;
        this.cyclops.y = 538;
        this.cyclops.pose = "command";
        this.cyclops.aimRad = -0.14;
        this.letterbox = 0.38;
        this.cam.targetX = W * 0.5;
        this.cam.targetY = H * 0.5;
        this.cam.targetZoom = 1.0;

        this._setPhaseUI("1. Sơ tán X-Jet — “Đó là lệnh!”", "amber");
        this.audio.updateOpticBeam(0, false);

        if (!isScrub && t >= 3 && !this.firedAudioFlags.jet) {
          this.firedAudioFlags.jet = true;
          this.audio.playXJetTakeoff();
        }

        if (t < 8) {
          this._showSubtitle("GAMBIT • X-JET", this._tr("cyc.q.gambit", "“Chúng tôi sẽ vòng lại đón anh, Scott.”"), true);
        } else if (t < 15.5) {
          this._showSubtitle("CYCLOPS • SCOTT SUMMERS", this._tr("cyc.q.no", "“Không! Không! Đưa họ đi khỏi đây!”"), true);
          this.callout = { active: true, x: 278, y: 468, text: "GO!", sub: "X-JET EVAC", tone: "gold", alpha: 1 };
        } else {
          this._showSubtitle("GAMBIT & CYCLOPS", this._tr("cyc.q.order", "“—Bạn tôi.”   |   “—Đó là lệnh!”"), true);
          this.callout = { active: true, x: 278, y: 468, text: this._tr("cyc.act1", "ĐÓ LÀ LỆNH!"), sub: "CAPTAIN CYCLOPS", tone: "crimson", alpha: 1 };
        }
        this._updateHUD(evacPct, 6, "ĐANG ĐEO", 22, "VISOR LIMITER • RUBY QUARTZ", "SẴN SÀNG", false);
      }

      // ---- ACT 2: VISOR BLAST (22% -> 42%) ----
      else if (sceneKey === "visor") {
        const p = clamp((t - 22) / 20, 0, 1);
        this.cyclops.x = 272;
        this.cyclops.y = 540;
        this.cyclops.pose = "visor_blast";
        this.letterbox = 0.34;
        this.cam.targetX = W * 0.52;
        this.cam.targetY = H * 0.50;
        this.cam.targetZoom = 1.04;

        // Sweep precision ruby optic blast across the two frontline Sentinels!
        const targetIdx = p < 0.52 ? 5 : 4;
        const target = this.sentinels[targetIdx];
        const aimY = target.y - 208 * target.scale + Math.sin(this.time * 9) * 18;
        this.cyclops.aimRad = Math.atan2(aimY - this.cyclops.eyeY, target.x - this.cyclops.eyeX);

        this.visorBeam = { active: true, tx: target.x - 16, ty: aimY, intensity: 1.0 };
        target.hitFlash = 0.7 + 0.3 * Math.sin(this.time * 32);
        this.cam.trauma = Math.max(this.cam.trauma, 0.14);

        if (!isScrub && Math.random() < 0.55) {
          this.vfx.spawnSparks(this.visorBeam.tx, this.visorBeam.ty, 3, "#fde047", 110, 360, 0.45);
          this.vfx.spawnSparks(this.visorBeam.tx, this.visorBeam.ty, 2, "#f87171", 90, 290, 0.38);
        }

        this.audio.updateOpticBeam(isScrub ? 0 : 0.46, !isScrub);
        this._setPhaseUI(this._tr("cyc.act2", "2. Visor Blast"), "crimson");
        this._showSubtitle("CYCLOPS • SCOTT SUMMERS", this._tr("cyc.q.visor", "Tia quang học qua kính Ruby-Quartz liên tục càn quét tuyến đầu Sentinel..."), true);
        this._updateHUD(evacPct, 6, "ĐANG ĐEO", 62, "VISOR FOCUS • RUBY QUARTZ", "BẮN TIA", false);
      }

      // ---- ACT 3: SENTINEL AMBUSH & VISOR REMOVAL (42% -> 56%) ----
      else if (sceneKey === "ambush") {
        const p = clamp((t - 42) / 14, 0, 1);
        this.letterbox = 0.56;
        this.audio.updateOpticBeam(0, false);

        // Frontline Sentinels raise massive hands & charge white-gold/emerald Palm Repulsors (Movie 00:18!)
        for (const idx of [5, 4, 2]) {
          this.sentinels[idx].armRaise = clamp(p * 3.0, 0, 1);
          this.sentinels[idx].palmCharge = p < 0.34 ? clamp(p / 0.3, 0, 1) : p > 0.65 ? clamp((p - 0.65) / 0.35, 0, 1) : 0.25;
        }

        if (!isScrub && t >= 43 && !this.firedAudioFlags.ambushCharge) {
          this.firedAudioFlags.ambushCharge = true;
          this.audio.playSentinelRepulsorCharge();
        }

        if (p < 0.34) {
          // Sentinel plasma bolt rockets straight toward Cyclops!
          const bp = clamp((p - 0.12) / 0.22, 0, 1);
          this.cyclops.x = 272;
          this.cyclops.y = 540;
          this.cyclops.pose = "visor_blast";
          if (bp > 0) {
            const lead = this.sentinels[5];
            const bx = lerp(lead.palmX, 290, bp);
            const by = lerp(lead.palmY, 560, bp);
            this.bolts.push({ x: bx, y: by, vx: -900, vy: 280, r: 16 });
          }
          this._setPhaseUI(this._tr("cyc.act3", "3. Phục kích"), "emerald");
          this._showSubtitle("DOOMSDAY SENTINELS", this._tr("cyc.q.ambush", "Các cỗ máy Sentinel kích hoạt pháo năng lượng từ lòng bàn tay dưới lệnh Dr. Doom!"), true);
        } else if (p < 0.68) {
          // Impact knocks Cyclops back onto one knee, cracking his Ruby Visor!
          if (!isScrub && !this.firedAudioFlags.ambushBoom) {
            this.firedAudioFlags.ambushBoom = true;
            this.hitStop = 0.055;
            this.cam.trauma = 0.78;
            this.vfx.spawnShockwave(288, 565, 220, "rgba(74, 222, 128, 0.9)", 8, 0.45);
            this.vfx.spawnSparks(288, 565, 34, "#fde047", 120, 440, 0.65);
            this.audio.playAmbushImpact();
          }
          const kp = clamp((p - 0.34) / 0.2, 0, 1);
          this.cyclops.x = lerp(272, 232, easeOutCubic(kp));
          this.cyclops.y = 548;
          this.cyclops.pose = "ambushed";
          this.cam.targetX = W * 0.44;
          this.cam.targetY = H * 0.54;
          this.cam.targetZoom = 1.09;
          this._setPhaseUI("3. Kính Ruby-Quartz rạn vỡ!", "crimson");
          this._showSubtitle("CYCLOPS • SCOTT SUMMERS", "Scott bị hất văng xuống đất — đội quân Sentinel áp sát, khóa mục tiêu tiêu diệt...", true);
        } else {
          // Movie 00:19-00:20: Kneeling in ashes, Scott grips & RIPS OFF HIS VISOR!
          const rp = clamp((p - 0.68) / 0.32, 0, 1);
          this.cyclops.x = 232;
          this.cyclops.y = 548;
          this.cyclops.pose = "removing_visor";
          this.cam.targetX = W * 0.36;
          this.cam.targetY = H * 0.56;
          this.cam.targetZoom = 1.18;
          if (rp > 0.68) {
            this.visorDropped = { visible: true, x: lerp(255, 304, (rp - 0.68) / 0.32), y: lerp(518, 602, (rp - 0.68) / 0.32), rot: 0.42 };
          }
          this._setPhaseUI(this._tr("cyc.act3", "3. Phục kích"), "crimson");
          this._showSubtitle("CYCLOPS • SCOTT SUMMERS", this._tr("cyc.q.remove", "“Nếu chỉ còn một cơ hội cuối cùng... Cất cánh đi!”"), true);
        }
        this._updateHUD(evacPct, 6, p > 0.88 ? "ĐÃ THÁO" : "RẠN NỨT", p > 0.7 ? 88 : 15, "LIMITER FAILING", p > 0.7 ? "SẮP BÙNG NỔ" : "BỊ ÁP ĐẢO", p > 0.78);
      }

      // ---- ACT 4: UNLEASHED — FULL UNSHIELDED OPTIC CONE (56% -> 78%) ----
      else if (sceneKey === "unleashed") {
        const p = clamp((t - 56) / 22, 0, 1);
        this.cyclops.x = 232;
        this.cyclops.y = 548;
        this.cyclops.pose = "unleashed";
        this.cyclops.aimRad = lerp(-0.18, -0.32, p);
        this.visorDropped = { visible: true, x: 304, y: 602, rot: 0.42 };
        this.letterbox = 0.72;

        if (!isScrub && !this.firedAudioFlags.unleashed) {
          this.firedAudioFlags.unleashed = true;
          this.hitStop = 0.065;
          this.cam.trauma = 0.95;
          this.vfx.spawnShockwave(250, 500, 480, "rgba(255, 228, 230, 0.92)", 12, 0.65);
          this.audio.playUnleashedBurst();
        }

        // Massive cone ramps to 100%, holds sky-splitting fury, then eases right before Final Rest
        const rampUp = clamp(p / 0.12, 0, 1);
        const rampDown = p > 0.86 ? 1 - (p - 0.86) / 0.14 : 1;
        this.unleashedPower = rampUp * rampDown;
        this.crimsonWash = this.unleashedPower * 0.92;
        this.whiteFlash = p < 0.08 ? (1 - p / 0.08) * 0.72 : 0;

        this.cam.targetX = W * 0.53;
        this.cam.targetY = H * 0.48;
        this.cam.targetZoom = 1.03;
        this.cam.trauma = Math.max(this.cam.trauma, 0.44 * this.unleashedPower);

        // VAPORIZE ALL 6 DOOMSDAY SENTINELS FROM THE WAIST UP (Movie 00:24 - 00:25!)
        let aliveCount = 0;
        for (const s of this.sentinels) {
          const m = clamp((p - s.meltOrder * 0.72) / 0.38, 0, 1);
          s.melt = m;
          s.hitFlash = m > 0.05 && m < 0.85 ? 0.9 : 0;
          if (m < 0.88) aliveCount++;
          if (!isScrub && m > 0.08 && m < 0.85 && Math.random() < 0.45) {
            this.vfx.spawnVaporizeAsh(s.x, s.y - 165 * s.scale, 3);
          }
        }

        this.audio.updateOpticBeam(isScrub ? 0 : this.unleashedPower, !isScrub);
        this._setPhaseUI(this._tr("cyc.act4", "4. Unleashed"), "crimson");
        this._showSubtitle(
          p > 0.55 ? "X-JET • EVACUATION" : "CYCLOPS • UNLEASHED",
          p > 0.55
            ? this._tr("cyc.q.xjet_safe", "X-Jet bứt tốc qua bầu trời đỏ rực — toàn bộ đồng đội đã thoát nạn nhờ Scott!")
            : this._tr("cyc.q.unleash", "Tia quang học không kính chắn xé toạc bầu trời, làm tan chảy cả đội quân Sentinel!"),
          true
        );
        this._updateHUD(evacPct, aliveCount, "ĐÃ THÁO", Math.round(this.unleashedPower * 100), "UNSHIELDED OPTIC CONE", "UNLEASHED!", true);
      }

      // ---- ACT 5: FINAL REST & PLANET-CRACKING SUPERNOVA (78% -> 100%) ----
      else {
        const p = clamp((t - 78) / 22, 0, 1);
        this.cyclops.x = 232;
        this.cyclops.y = 548;
        this.cyclops.pose = "final_rest";
        this.visorDropped = { visible: true, x: 304, y: 602, rot: 0.42 };
        this.letterbox = 0.86;
        this.audio.updateOpticBeam(0, false);

        for (const s of this.sentinels) s.melt = 1.0;

        if (!isScrub && !this.firedAudioFlags.elegy) {
          this.firedAudioFlags.elegy = true;
          this.audio.playFinalRestElegy();
        }

        if (p < 0.30) {
          // Exhausted kneeling silhouette in silent crimson ashes
          this.cam.targetX = W * 0.34;
          this.cam.targetY = H * 0.56;
          this.cam.targetZoom = 1.15;
          this._setPhaseUI("5. Final Rest — Sứ mệnh hoàn thành", "amber");
          this._showSubtitle("CYCLOPS • SCOTT SUMMERS", "Kiệt sức giữa tro tàn, Đội trưởng X-Men mỉm cười khi thấy X-Jet đã an toàn...", true);
        } else if (p < 0.60) {
          // Movie 00:41: Close-up of Scott peacefully closing his glowing crimson eyes!
          const cp = clamp((p - 0.30) / 0.30, 0, 1);
          this.finalRestAlpha = cp < 0.8 ? clamp(cp / 0.2, 0, 1) : 1 - (cp - 0.8) / 0.2;
          this.finalRestClose = clamp(cp * 1.15, 0, 1);
          this._setPhaseUI(this._tr("cyc.act5", "5. Final Rest"), "crimson");
          this._showSubtitle("SCOTT SUMMERS • CAPTAIN CYCLOPS", this._tr("cyc.q.rest", "“Anh làm được rồi... Cả đội an toàn rồi.”"), true);
        } else {
          // Movie 00:42 - 00:45: Orbital Earth pierced by the crimson lance -> Tectonic Supernova!
          const fp = clamp((p - 0.60) / 0.40, 0, 1);
          this.planetFinaleP = fp;
          this.whiteFlash = fp < 0.14 ? (1 - fp / 0.14) * 0.85 : 0;
          this._showSubtitle("", "", false);
          this._setPhaseUI("5. Hủy diệt hành tinh — Di sản bất tử", "crimson");

          if (!isScrub && !this.firedAudioFlags.planetBoom) {
            this.firedAudioFlags.planetBoom = true;
            this.cam.trauma = 0.85;
            this.audio.playPlanetFractureBoom();
          }
        }

        this._updateHUD(100, 0, "ĐÃ THÁO", 0, "CORE DEPLETED", "AN NGHỈ", false);

        if (!isScrub && t >= 99.6 && !this.outcomeShown) {
          this._showOutcomeCard(false, 100, 6);
        }
      }
    }

    // =========================================================================
    // MODE 2: FAST-PACED INTERACTIVE ACTION PLAY MODE
    // =========================================================================
    _updatePlayMode(dt) {
      const ps = this.playState;
      ps.stageTime += dt;

      this.visorBeam.active = false;
      this.unleashedPower = 0;
      this.crimsonWash = 0;
      this.whiteFlash = Math.max(0, this.whiteFlash - dt * 1.8);
      this.finalRestAlpha = 0;
      this.planetFinaleP = 0;
      this.callout.active = false;

      // Aim Cyclops toward live mouse pointer!
      this.cyclops.aimRad = clamp(
        Math.atan2(ps.pointerY - this.cyclops.eyeY, Math.max(40, ps.pointerX - this.cyclops.eyeX)),
        -0.68,
        0.35
      );

      if (ps.stage === "defend") {
        this.cyclops.x = 268;
        this.cyclops.y = 540;
        this.cyclops.pose = ps.firing ? "visor_blast" : "command";
        this.letterbox = 0.2;
        this.cam.targetX = W * 0.52;
        this.cam.targetY = H * 0.5;
        this.cam.targetZoom = 1.02;

        // X-Jet steadily climbs away as Cyclops buys time!
        ps.evac = clamp(ps.evac + dt * 7.8, 0, 100);
        const ep = ps.evac / 100;
        this.xjet.visible = ep < 0.96;
        this.xjet.x = lerp(170, 960, ep);
        this.xjet.y = lerp(455, 86, easeOutCubic(ep));
        this.xjet.rot = -0.32;
        this.xjet.scale = lerp(0.95, 0.36, ep);
        this.xjet.thrusters = 0.95;
        if (Math.random() < 0.4) this.vfx.pushJetTrail(this.xjet.x - 28, this.xjet.y + 8);

        // Sentinels advance relentlessly & charge Palm Repulsor bolts
        const alive = this.sentinels.filter((s) => s.hp > 0);
        for (const s of this.sentinels) {
          s.hitFlash = Math.max(0, s.hitFlash - dt * 4);
          if (s.hp <= 0) {
            s.melt = clamp(s.melt + dt * 1.4, 0, 1);
            continue;
          }
          s.x = Math.max(430 + s.id * 22, s.x - (16 + s.row * 6) * dt);
          s.stridePhase += dt * 3.1;
          s.armRaise = lerp(s.armRaise, 0.72, dt * 1.5);
          s.palmCharge = 0.35 + 0.35 * Math.sin(this.time * 6 + s.id);
        }

        // Spawn Sentinel palm repulsor energy bolts!
        ps.boltTimer -= dt;
        if (ps.boltTimer <= 0 && alive.length > 0) {
          ps.boltTimer = 1.55;
          const shooter = alive[Math.floor(Math.random() * alive.length)];
          const dx = this.cyclops.x - shooter.palmX;
          const dy = this.cyclops.y - 25 - shooter.palmY;
          const d = Math.hypot(dx, dy) || 1;
          this.bolts.push({ x: shooter.palmX, y: shooter.palmY, vx: (dx / d) * 430, vy: (dy / d) * 430, r: 15 });
          this.audio.playSentinelRepulsorCharge();
        }

        // Update incoming Sentinel plasma bolts
        for (let i = this.bolts.length - 1; i >= 0; i--) {
          const b = this.bolts[i];
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          if (Math.hypot(b.x - this.cyclops.x, b.y - (this.cyclops.y - 20)) < 46) {
            this.bolts.splice(i, 1);
            ps.visorHp = Math.max(0, ps.visorHp - 36);
            this.cam.trauma = 0.75;
            this.vfx.spawnShockwave(this.cyclops.x + 12, this.cyclops.y - 10, 180, "rgba(74, 222, 128, 0.9)", 7, 0.4);
            this.vfx.spawnSparks(this.cyclops.x + 12, this.cyclops.y - 10, 22, "#fde047", 100, 350, 0.55);
            this.audio.playAmbushImpact();
            if (ps.visorHp <= 0) {
              this._enterPlayUnleashPrompt(true);
              return;
            }
          } else if (b.x < -50 || b.y > H + 50) {
            this.bolts.splice(i, 1);
          }
        }

        // Player firing Ruby-Quartz Visor Beam!
        if (ps.firing) {
          const cos = Math.cos(this.cyclops.aimRad), sin = Math.sin(this.cyclops.aimRad);
          let bestDist = 1150;
          let hitSentinel = null;
          let hitBoltIdx = -1;

          // Check ray vs incoming Sentinel repulsor bolts (Player can shoot bolts down!)
          for (let i = 0; i < this.bolts.length; i++) {
            const b = this.bolts[i];
            const rx = b.x - this.cyclops.eyeX, ry = b.y - this.cyclops.eyeY;
            const proj = rx * cos + ry * sin;
            if (proj > 20 && proj < bestDist) {
              const perp = Math.abs(rx * sin - ry * cos);
              if (perp < 30) {
                bestDist = proj;
                hitBoltIdx = i;
              }
            }
          }

          // Check ray vs living Sentinels
          if (hitBoltIdx === -1) {
            for (const s of alive) {
              const sx = s.x, sy = s.y - 190 * s.scale;
              const rx = sx - this.cyclops.eyeX, ry = sy - this.cyclops.eyeY;
              const proj = rx * cos + ry * sin;
              if (proj > 40 && proj < bestDist) {
                const perp = Math.abs(rx * sin - ry * cos);
                if (perp < 72 * s.scale) {
                  bestDist = proj;
                  hitSentinel = s;
                }
              }
            }
          }

          const tx = this.cyclops.eyeX + cos * bestDist;
          const ty = this.cyclops.eyeY + sin * bestDist;
          this.visorBeam = { active: true, tx, ty, intensity: 1.0 };
          this.cam.trauma = Math.max(this.cam.trauma, 0.12);
          this.audio.updateOpticBeam(0.5, true);

          if (hitBoltIdx !== -1) {
            const b = this.bolts[hitBoltIdx];
            this.bolts.splice(hitBoltIdx, 1);
            ps.evac = clamp(ps.evac + 6, 0, 100);
            this.vfx.spawnSparks(b.x, b.y, 18, "#4ade80", 90, 320, 0.45);
            this.vfx.spawnShockwave(b.x, b.y, 90, "rgba(254, 240, 138, 0.9)", 4, 0.3);
          } else if (hitSentinel) {
            hitSentinel.hp -= 86 * dt;
            hitSentinel.hitFlash = 0.85;
            if (Math.random() < 0.55) this.vfx.spawnSparks(tx, ty, 3, "#fde047", 100, 340, 0.4);
            if (hitSentinel.hp <= 0) {
              ps.kills++;
              ps.evac = clamp(ps.evac + 11, 0, 100);
              this.vfx.spawnVaporizeAsh(hitSentinel.x, hitSentinel.y - 170 * hitSentinel.scale, 22);
              this.vfx.spawnShockwave(hitSentinel.x, hitSentinel.y - 170 * hitSentinel.scale, 160, "rgba(239, 68, 68, 0.85)", 6, 0.45);
            }
          }
        } else {
          this.audio.updateOpticBeam(0, false);
        }

        this.dom.actionTimerFill.style.width = `${ps.evac}%`;
        this._updateHUD(Math.round(ps.evac), alive.length, ps.visorHp > 40 ? `BỀN ${Math.round(ps.visorHp)}%` : "RẠN NỨT!", ps.firing ? 68 : 24, "PLAY MODE • RUBY VISOR", ps.firing ? "BẮN TIA" : "SẴN SÀNG", false);

        if (ps.evac >= 100 || alive.length === 0) {
          this._enterPlayUnleashPrompt(false);
        }
      } else if (ps.stage === "unleash_prompt") {
        this.cyclops.pose = "removing_visor";
        this.audio.updateOpticBeam(0, false);
        this.bolts = [];
        this.cam.targetX = W * 0.4;
        this.cam.targetY = H * 0.54;
        this.cam.targetZoom = 1.14;

        if (ps.firing) {
          ps.unleashHold = clamp(ps.unleashHold + dt * 1.4, 0, 1);
        }
        this.dom.actionTimerFill.style.width = `${ps.unleashHold * 100}%`;
        this._updateHUD(Math.round(ps.evac), this.sentinels.filter((s) => s.melt < 0.9).length, "THÁO KÍNH...", Math.round(50 + ps.unleashHold * 50), "REMOVE VISOR", "SẴN SÀNG", true);

        if (ps.unleashHold >= 1 || ps.stageTime >= 2.6) {
          ps.stage = "unleashing";
          ps.stageTime = 0;
          this.visorDropped = { visible: true, x: 304, y: 602, rot: 0.42 };
          this.hitStop = 0.065;
          this.cam.trauma = 0.95;
          this.whiteFlash = 0.72;
          this.audio.playUnleashedBurst();
          this._setActionBanner(false);
          this._setPhaseUI("UNLEASHED — Hủy diệt toàn bộ Sentinel!", "crimson");
          this._showSubtitle("CYCLOPS • TOÀN LỰC!", "Kính Ruby-Quartz rời xuống — tia quang học toàn lực thiêu rụi đội quân của Dr. Doom!", true);
        }
      } else if (ps.stage === "unleashing") {
        const p = clamp(ps.stageTime / 3.2, 0, 1);
        this.cyclops.pose = "unleashed";
        this.visorDropped = { visible: true, x: 304, y: 602, rot: 0.42 };
        this.unleashedPower = p < 0.85 ? 1.0 : 1 - (p - 0.85) / 0.15;
        this.crimsonWash = this.unleashedPower * 0.88;
        this.cam.targetX = W * 0.52;
        this.cam.targetY = H * 0.48;
        this.cam.targetZoom = 1.03;
        this.cam.trauma = Math.max(this.cam.trauma, 0.42 * this.unleashedPower);
        this.doom.alpha = clamp(1 - p * 1.4, 0, 1);
        this.audio.updateOpticBeam(this.unleashedPower, true);

        for (const s of this.sentinels) {
          s.melt = clamp(s.melt + dt * (0.55 + (1 - s.meltOrder) * 0.35), 0, 1);
          if (s.melt > 0.08 && s.melt < 0.85 && Math.random() < 0.35) {
            this.vfx.spawnVaporizeAsh(s.x, s.y - 165 * s.scale, 2);
          }
        }
        ps.kills = 6;
        ps.evac = 100;
        this._updateHUD(100, this.sentinels.filter((s) => s.melt < 0.88).length, "ĐÃ THÁO", 100, "UNSHIELDED OPTIC CONE", "UNLEASHED!", true);

        if (p >= 1) {
          this.audio.updateOpticBeam(0, false);
          if (ps.visorHp > 0) {
            // WHAT IF SURVIVAL: Visor held intact -> Gambit swoops the X-Jet back to rescue Scott!
            ps.stage = "rescue";
            ps.stageTime = 0;
            this.audio.playHeroicRescue();
            this._setPhaseUI("WHAT IF • X-Jet vòng lại đón Scott!", "cyan");
            this._showSubtitle("GAMBIT • X-JET", this._tr("cyc.q.rescue", "“Đã bảo là sẽ vòng lại đón anh mà, Scott! Lên tàu thôi Đội trưởng!”"), true);
          } else {
            // CANON SACRIFICE: Visor shattered during ambush -> Final Rest & Planetary Finale!
            ps.stage = "final_rest";
            ps.stageTime = 0;
            this.audio.playFinalRestElegy();
            this._setPhaseUI("Final Rest — Sự hy sinh bất tử", "crimson");
            this._showSubtitle("CYCLOPS • SCOTT SUMMERS", "“Anh làm được rồi... Cả đội an toàn rồi.”", true);
          }
        }
      } else if (ps.stage === "rescue") {
        // What If Survival Rescue Scene: X-Jet swoops down over Scott!
        const p = clamp(ps.stageTime / 2.8, 0, 1);
        this.cyclops.pose = "rescued";
        this.xjet.visible = true;
        this.xjet.x = lerp(1120, 390, easeOutCubic(p));
        this.xjet.y = lerp(110, 365, easeOutCubic(p));
        this.xjet.rot = lerp(0.24, 0.02, p);
        this.xjet.scale = lerp(0.45, 1.05, p);
        this.xjet.thrusters = 0.85;
        this.vfx.pushJetTrail(this.xjet.x + 42, this.xjet.y - 6);
        this.callout = { active: true, x: this.cyclops.x, y: 458, text: "X-MEN KHÔNG BỎ AI LẠI!", sub: "WHAT IF • GIẢI CỨU THÀNH CÔNG", tone: "cyan", alpha: 1 };
        this._updateHUD(100, 0, "AN TOÀN", 0, "X-JET EXTRACTION", "ĐÃ GIẢI CỨU", false);

        if (p >= 1 && !this.outcomeShown) {
          this._showOutcomeCard(true, 100, 6);
        }
      } else if (ps.stage === "final_rest") {
        const p = clamp(ps.stageTime / 4.2, 0, 1);
        this.cyclops.pose = "final_rest";
        if (p < 0.45) {
          this.finalRestAlpha = clamp(p / 0.15, 0, 1);
          this.finalRestClose = clamp(p / 0.4, 0, 1);
        } else {
          if (!this.firedAudioFlags.planetBoom) {
            this.firedAudioFlags.planetBoom = true;
            this.audio.playPlanetFractureBoom();
          }
          this.planetFinaleP = clamp((p - 0.45) / 0.55, 0, 1);
          this._showSubtitle("", "", false);
        }
        if (p >= 1 && !this.outcomeShown) {
          this._showOutcomeCard(false, 100, 6);
        }
      }
    }

    _enterPlayUnleashPrompt(shattered) {
      this.playState.stage = "unleash_prompt";
      this.playState.stageTime = 0;
      this.playState.unleashHold = 0;
      this.playState.firing = false;
      this._setPhaseUI(shattered ? "Kính vỡ! Tháo kính giải phóng UNLEASHED!" : "X-Jet an toàn! Giải phóng UNLEASHED!", "crimson");
      this._setActionBanner(true, "GIỮ SPACE / CLICK", "THÁO KÍNH RUBY-QUARTZ — GIẢI PHÓNG TOÀN LỰC QUANG HỌC!", true);
    }

    // =========================================================================
    // MASTER RENDER PIPELINE
    // =========================================================================
    _render() {
      const ctx = this.ctx;
      const cw = this.canvas.width, ch = this.canvas.height;

      ctx.save();
      ctx.clearRect(0, 0, cw, ch);

      const scale = Math.max(cw / W, ch / H);
      ctx.translate((cw - W * scale) * 0.5, (ch - H * scale) * 0.5);
      ctx.scale(scale, scale);

      const sm = this.cam.trauma * this.cam.trauma;
      ctx.save();
      ctx.translate(W * 0.5 + (Math.random() * 2 - 1) * 24 * sm, H * 0.5 + (Math.random() * 2 - 1) * 18 * sm);
      ctx.rotate((Math.random() * 2 - 1) * 0.015 * sm);
      ctx.scale(this.cam.zoom, this.cam.zoom);
      ctx.translate(-this.cam.x, -this.cam.y);

      if (this.planetFinaleP > 0.01) {
        // Orbital Planet-Cracking Supernova (Movie 00:42 - 00:45!)
        this.vfx.drawPlanetFractureFinale(ctx, this.planetFinaleP, this.time);
      } else {
        // 1. Apocalyptic Cracked-Sky Battlefield + Doom Emerald Mist
        this.vfx.drawBackdrop(ctx, this.time, this.unleashedPower, this.doom.alpha);

        // 2. X-Jet / Blackbird Evacuation Craft
        if (this.xjet.visible) {
          this.vfx.drawXJet(ctx, this.xjet.x, this.xjet.y, this.xjet.rot, this.xjet.scale, this.xjet.thrusters, this.time);
        }

        // 3. Doctor Doom hovering menacingly above the Sentinel army (with emerald control tendrils!)
        const activeSentTargets = this.sentinels
          .filter((s) => s.melt < 0.35)
          .slice(0, 3)
          .map((s) => ({ x: s.x, y: s.y - 265 * s.scale }));
        ns.drawDoctorDoom(ctx, this.doom.x, this.doom.y, this.time, this.doom.alpha, activeSentTargets);

        // 4. Back Row Doomsday Sentinels
        for (const s of this.sentinels) {
          if (s.row === 0) {
            const p = ns.drawDoomsdaySentinel(ctx, s, this.time);
            s.palmX = p.palmX;
            s.palmY = p.palmY;
          }
        }

        // 5. Front Assault Row Doomsday Sentinels (Hot Toys accurate purple armor & emerald eyes!)
        for (const s of this.sentinels) {
          if (s.row === 1) {
            const p = ns.drawDoomsdaySentinel(ctx, s, this.time);
            s.palmX = p.palmX;
            s.palmY = p.palmY;
          }
        }

        // 6. Discarded Cracked Ruby-Quartz Visor on Scorched Ground
        if (this.visorDropped.visible) {
          ns.drawDiscardedVisor(ctx, this.visorDropped.x, this.visorDropped.y, this.visorDropped.rot, this.time);
        }

        // 7. Captain Cyclops (James Marsden 90s Jim Lee Blue & Yellow Suit!)
        const eye = ns.drawCyclops(ctx, this.cyclops.x, this.cyclops.y, this.cyclops.pose, this.cyclops.aimRad, this.time, 1.18);
        this.cyclops.eyeX = eye.eyeX;
        this.cyclops.eyeY = eye.eyeY;

        // 8. Sentinel Palm Repulsor Energy Bolts
        for (const b of this.bolts) {
          this.vfx.drawRepulsorBolt(ctx, b.x, b.y, b.vx, b.vy, b.r);
        }

        // 9. Precision Ruby-Quartz Visor Blast OR Sky-Splitting UNLEASHED Optic Cone!
        if (this.visorBeam.active) {
          this.vfx.drawVisorBlast(ctx, this.cyclops.eyeX, this.cyclops.eyeY, this.visorBeam.tx, this.visorBeam.ty, this.time, this.visorBeam.intensity);
        }
        if (this.unleashedPower > 0.02) {
          this.vfx.drawUnleashedCone(ctx, this.cyclops.eyeX, this.cyclops.eyeY, this.unleashedPower, this.cyclops.aimRad, this.time);
        }

        // 10. Action Play Mode Tactical Ruby Aim Reticle
        if (this.mode === "play" && this.playState.stage === "defend") {
          this._drawPlayReticle(ctx, this.playState.pointerX, this.playState.pointerY);
        }

        // 11. Embers, Ash, Sparks, Vaporized Sentinel Slag & Shockwaves
        this.vfx.drawParticlesAndEmbers(ctx);

        // 12. Diegetic Speech Callout ("ĐÓ LÀ LỆNH!" / "X-MEN KHÔNG BỎ AI LẠI!")
        if (this.callout.active) {
          ns.drawCommandCallout(ctx, this.callout.x, this.callout.y, this.callout.text, this.callout.sub, this.callout.tone, this.callout.alpha);
        }

        // 13. Final Rest Close-up Vignette (Movie 00:41: Scott calmly closing glowing red eyes!)
        if (this.finalRestAlpha > 0.01) {
          this.vfx.drawFinalRestCloseUp(ctx, this.finalRestAlpha, this.finalRestClose);
        }
      }

      ctx.restore();

      // 14. Screen-space Post-Process (Crimson Wash, White Flash, Vignette, Cinema Letterbox)
      this.vfx.drawPostProcess(ctx, this.crimsonWash, this.whiteFlash, this.letterbox);
      ctx.restore();
    }

    _drawPlayReticle(ctx, x, y) {
      ctx.save();
      ctx.translate(x, y);
      ctx.strokeStyle = "rgba(248, 113, 113, 0.85)";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-26, 0); ctx.lineTo(-10, 0);
      ctx.moveTo(10, 0); ctx.lineTo(26, 0);
      ctx.moveTo(0, -26); ctx.lineTo(0, -10);
      ctx.moveTo(0, 10); ctx.lineTo(0, 26);
      ctx.stroke();
      ctx.fillStyle = "#fef08a";
      ctx.beginPath();
      ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // =========================================================================
    // UI SYNC HELPERS
    // =========================================================================
    _syncSceneControls(sceneKey) {
      if (this.dom.selectScene.value !== sceneKey) this.dom.selectScene.value = sceneKey;
      this.dom.actPills.forEach((p) => p.classList.toggle("active", p.dataset.scene === sceneKey));
    }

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

    _updateHUD(evacPct, sentinelsLeft, visorText, opticPct, opticMode, opticStatus, isUnleashed) {
      this.dom.hudEvac.textContent = `${evacPct}%`;
      this.dom.hudSentinels.textContent = `${sentinelsLeft} / 6`;
      this.dom.hudVisor.textContent = visorText;
      this.dom.hudOpticVal.textContent = `${opticPct}%`;
      this.dom.hudOpticFill.style.width = `${opticPct}%`;
      this.dom.hudOpticMode.textContent = opticMode;
      this.dom.hudOpticStatus.textContent = opticStatus;
      this.dom.opticMeter.classList.toggle("unleashed", isUnleashed);
    }

    _showOutcomeCard(survived, evacPct, kills) {
      this.outcomeShown = true;
      this.dom.outcomeCard.classList.remove("hidden");
      this.dom.outcomeCard.classList.toggle("survived", survived);
      this.dom.endEvac.textContent = `${evacPct}%`;
      this.dom.endKills.textContent = `${kills} / 6`;

      if (survived) {
        this.dom.outcomeTag.textContent = "WHAT IF • X-JET EXTRACTION";
        this.dom.outcomeTitle.textContent = this._tr("cyc.end.surv_title", "ĐỘI TRƯỞNG CYCLOPS SỐNG SÓT!");
        this.dom.outcomeDesc.textContent = this._tr("cyc.q.rescue", "X-Jet kịp vòng lại đón Scott an toàn!");
        this.dom.endPower.textContent = "SURVIVED";
        this.dom.btnEndReplay.textContent = this._tr("btn.replay_r", "Xem lại (R)");
        this.dom.btnEndTryPlay.textContent = this._tr("mode.cinematic", "Điện ảnh / Đạo diễn");
      } else {
        this.dom.outcomeTag.textContent = "CANON • X-MEN LEGACY";
        this.dom.outcomeTitle.textContent = this._tr("cyc.end.canon_title", "“ĐÓ LÀ LỆNH!” — X-JET ĐÃ THOÁT AN TOÀN");
        this.dom.outcomeDesc.textContent = this._tr("cyc.q.xjet_safe", "Scott Summers tháo bỏ kính Ruby-Quartz để đồng đội thoát nạn.");
        this.dom.endPower.textContent = "UNLEASHED";
        this.dom.btnEndReplay.textContent = this._tr("btn.replay_r", "Xem lại (R)");
        this.dom.btnEndTryPlay.textContent =
          this.mode === "play" ? this._tr("mode.cinematic", "Điện ảnh / Đạo diễn") : this._tr("mode.play", "Chơi nhanh (Action)");
      }
    }
  }

  window.addEventListener("DOMContentLoaded", () => {
    window._cyclopsEngine = new CyclopsEngine();
  });
})(window.CyclopsGame);
