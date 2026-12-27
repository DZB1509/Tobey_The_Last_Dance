/* ==========================================================================
   SENTRY: THE VOID FALL — Master Dual-Mode Game Engine
   1. Cinematic Director Mode (6 Scrubbable Acts + Canon / What-If Branch Toggle):
      Act 1 (0-18%):  Magneto charges ionosphere + Shang-Chi dialogue -> Ground Slam
      Act 2 (18-36%): Giant Ionized Ten Rings + Namor Tidal Pillars slow Colliding Earth
      Act 3 (36-56%): "IT'S BOB!" Sentry blazes between 2 Earths + Prof. X PiP link
      Act 4 (56-74%): Doom's Masked Assassin ambushes Prof. X (Canon kill vs What-If repel)
      Act 5 (74-88%): Canon THE VOID takeover & fall ("What happened?") OR What-If Solar Eruption
      Act 6 (88-100%): Canon Twin-Earth Collision Explosion OR What-If Both Worlds Saved!
   2. Rich 3-Stage Action Play Mode:
      Stage 1 (Synergy Charge):   3-hit Timing Ring syncing Magneto + Shang-Chi + Namor
      Stage 2 (Dual-Front Hold):  Hold SPACE/W to push Earth with Sentry WHILE clicking
                                  Doom's Assassins in the Sanctum PiP (or pressing E/F) to save Prof. X!
      Stage 3 (Climax Branch):    Protect Prof. X -> Solar Eruption QTE (Good Ending)
                                  Fail Prof. X -> The Void Fall & Twin-Earth Explosion (Canon Ending)
   ========================================================================== */

window.SentryGame = window.SentryGame || {};

(function (ns) {
  const W = 1280;
  const H = 720;
  const TOTAL_SEC = 27.0;

  const ACT_STARTS = {
    ionosphere: 0,
    trinity: 18.5,
    sentry: 36.5,
    ambush: 56.5,
    climax: 74.5,
    finale: 88.5,
  };

  const PIP_BOX = { x: 24, y: 126, w: 300, h: 176 };

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);

  class SentryEngine {
    constructor() {
      this.canvas = document.getElementById("game-canvas");
      this.ctx = this.canvas.getContext("2d");

      this.audio = new ns.SentryAudio();
      this.vfx = new ns.SentryVFX(W, H);

      this.mode = "cinematic"; // "cinematic" | "play"
      this.branch = "canon"; // "canon" | "whatif"
      this.paused = false;
      this.userSpeed = 1.0;

      this.timeline = 0;
      this.scrubbing = false;
      this.time = 0;
      this.hitStop = 0;
      this.outcomeShown = false;
      this.flags = {};

      // Scene visuals
      this.cam = { x: W * 0.5, y: H * 0.5, zoom: 1, targetX: W * 0.5, targetY: H * 0.5, targetZoom: 1, trauma: 0 };
      this.earthDescend = 0.28;
      this.ionIntensity = 0;
      this.ringsExpand = 0;
      this.ringsStrain = 0;
      this.namorPower = 0;
      this.shangSlam = false;
      this.magShocked = false;

      this.sentry = { alpha: 0, x: W * 0.58, y: 310, scale: 1.24, pose: "hold", solarPower: 1, voidLevel: 0 };
      this.pip = { alpha: 0, assassinProgress: 0, xavierDead: false, shieldFlash: 0, interactive: false, sentryX: W * 0.58, sentryY: 310, linkBroken: false };

      this.voidVeil = 0;
      this.solarFlash = 0;
      this.letterbox = 0.32;
      this.orbitalCanonP = 0;
      this.orbitalWhatIfP = 0;

      // Action Play Mode 3-Stage state
      this.play = {
        stage: "synergy", // synergy | dual_front | solar_qte | void_fall | finale_win | finale_loss
        stageTime: 0,
        ringPhase: 0,
        syncHits: 0,
        holdingSpace: false,
        separation: 52, // 0 = collide, 100 = safe
        xavierHp: 100,
        assassinWave: 0,
        assassinProg: 0,
        solarPush: 0.25,
        finalWon: false,
      };

      this._cacheDOM();
      this._bindUI();
      if (window.DoomsdayI18n) {
        window.DoomsdayI18n.mountSelector(".top-actions");
        window.DoomsdayI18n.onChange(() => {
          if (this.mode === "cinematic") this._evalCinematic(0.016, true);
          else this._refreshPlayStrings();
          if (this.outcomeShown) this._showOutcome(this._lastOutcomeSaved);
        });
      }
      this._resize();
      window.addEventListener("resize", () => this._resize());

      this.restart();
      this._last = performance.now();
      requestAnimationFrame((n) => this._loop(n));
    }

    _tr(key, fallback) {
      return window.DoomsdayI18n ? window.DoomsdayI18n.t(key, fallback) : fallback;
    }

    _cacheDOM() {
      const g = (id) => document.getElementById(id);
      this.dom = {
        phasePill: g("phase-pill"), phaseText: g("phase-text"),
        hudSep: g("hud-sep"), hudXavier: g("hud-xavier"), hudSentry: g("hud-sentry"),
        powerMeter: g("power-meter"), hudPowerVal: g("hud-power-val"), hudPowerFill: g("hud-power-fill"),
        hudPowerMode: g("hud-power-mode"), hudPowerStatus: g("hud-power-status"),
        actionBanner: g("action-banner"), actionKey: g("action-key"), actionHint: g("action-hint"), actionTimerFill: g("action-timer-fill"),
        btnDefendXavier: g("btn-defend-xavier"),
        subtitleOverlay: g("subtitle-overlay"), subtitleSpeaker: g("subtitle-speaker"), subtitleText: g("subtitle-text"),
        outcomeCard: g("outcome-card"), outcomeTag: g("outcome-tag"), outcomeTitle: g("outcome-title"), outcomeDesc: g("outcome-desc"),
        endSync: g("end-sync"), endXavier: g("end-xavier"), endSentry: g("end-sentry"),
        btnEndReplay: g("btn-end-replay"), btnEndAlt: g("btn-end-alt"),
        btnBranchCanon: g("btn-branch-canon"), btnBranchWhatIf: g("btn-branch-whatif"),
        actPills: Array.from(document.querySelectorAll(".act-pill")),
        sliderTimeline: g("slider-timeline"), valTimeline: g("val-timeline"),
        sliderSpeed: g("slider-speed"), valSpeed: g("val-speed"),
        btnModeCinematic: g("btn-mode-cinematic"), btnModePlay: g("btn-mode-play"),
        btnAudio: g("btn-audio"), btnUnlockAudio: g("btn-unlock-audio"),
        iconSoundOn: g("icon-sound-on"), iconSoundOff: g("icon-sound-off"),
        btnPlayPause: g("btn-play-pause"), iconPause: g("icon-pause"), iconPlay: g("icon-play"),
        btnReplay: g("btn-replay"),
      };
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
      unlock();
      setTimeout(() => this._syncAudioPrompt(), 120);
      window.addEventListener("pointerdown", unlock, true);
      window.addEventListener("click", unlock, true);
      window.addEventListener("touchstart", unlock, true);
      window.addEventListener("keydown", unlock, true);
      if (this.dom.btnUnlockAudio) {
        this.dom.btnUnlockAudio.addEventListener("click", (e) => { e.stopPropagation(); unlock(); });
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
      this.dom.btnEndAlt.addEventListener("click", () => {
        unlock();
        if (this.mode === "play") {
          this.setMode("cinematic");
        } else {
          this.setBranch(this.branch === "canon" ? "whatif" : "canon");
        }
      });

      this.dom.btnBranchCanon.addEventListener("click", () => { unlock(); this.setBranch("canon"); });
      this.dom.btnBranchWhatIf.addEventListener("click", () => { unlock(); this.setBranch("whatif"); });

      this.dom.actPills.forEach((btn) => {
        btn.addEventListener("click", () => { unlock(); this.jumpToAct(btn.dataset.act); });
      });

      this.dom.sliderTimeline.addEventListener("pointerdown", () => { this.scrubbing = true; });
      window.addEventListener("pointerup", () => { this.scrubbing = false; this.play.holdingSpace = false; });
      this.dom.sliderTimeline.addEventListener("input", (e) => {
        unlock();
        if (this.mode !== "cinematic") this.setMode("cinematic");
        this.timeline = Number(e.target.value);
        this.outcomeShown = false;
        this.dom.outcomeCard.classList.add("hidden");
        this._resetFlags(this.timeline);
        this._evalCinematic(0.016, true);
      });

      this.dom.sliderSpeed.addEventListener("input", (e) => {
        this.userSpeed = Number(e.target.value);
        this.dom.valSpeed.textContent = `${this.userSpeed.toFixed(2)}×`;
      });

      this.dom.btnDefendXavier.addEventListener("click", (e) => {
        e.stopPropagation();
        unlock();
        this._triggerXavierDefense();
      });

      // Canvas click handling for Action Mode (Synergy Sync, Clicking Doom Assassin in PiP, Solar Push QTE!)
      this.canvas.addEventListener("pointerdown", (e) => {
        unlock();
        if (this.mode !== "play") return;
        const rect = this.canvas.getBoundingClientRect();
        const cw = this.canvas.width, ch = this.canvas.height;
        const sc = Math.max(cw / W, ch / H);
        const px = ((e.clientX - rect.left) / Math.max(1, rect.width)) * cw;
        const py = ((e.clientY - rect.top) / Math.max(1, rect.height)) * ch;
        const wx = (px - (cw - W * sc) * 0.5) / sc;
        const wy = (py - (ch - H * sc) * 0.5) / sc;

        if (this.play.stage === "synergy") {
          this._attemptSynergyHit();
        } else if (this.play.stage === "dual_front") {
          // Clicking inside the Professor X Sanctum PiP blasts the Doom Assassin back!
          if (wx >= PIP_BOX.x - 20 && wx <= PIP_BOX.x + PIP_BOX.w + 20 && wy >= PIP_BOX.y - 20 && wy <= PIP_BOX.y + PIP_BOX.h + 20) {
            this._triggerXavierDefense();
          } else {
            this.play.holdingSpace = true;
            this.play.separation = clamp(this.play.separation + 5.5, 0, 100);
          }
        } else if (this.play.stage === "solar_qte") {
          this._attemptSolarPush();
        }
      });

      window.addEventListener("keydown", (e) => {
        if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "SELECT")) return;
        if (e.code === "Space" || e.key === "w" || e.key === "W") {
          e.preventDefault();
          unlock();
          if (this.mode === "play") {
            if (this.play.stage === "synergy") this._attemptSynergyHit();
            else if (this.play.stage === "dual_front") this.play.holdingSpace = true;
            else if (this.play.stage === "solar_qte") this._attemptSolarPush();
          } else if (this.outcomeShown) {
            this.restart();
          } else if (e.code === "Space") {
            this.togglePause();
          }
        } else if ((e.key === "e" || e.key === "E" || e.key === "f" || e.key === "F") && this.mode === "play") {
          unlock();
          this._triggerXavierDefense();
        } else if (e.key === "r" || e.key === "R") {
          unlock();
          this.restart();
        } else if (e.key === "p" || e.key === "P") {
          this.togglePause();
        }
      });
      window.addEventListener("keyup", (e) => {
        if (e.code === "Space" || e.key === "w" || e.key === "W") this.play.holdingSpace = false;
      });
    }

    _resize() {
      const r = this.canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.max(1, Math.floor(r.width * dpr));
      this.canvas.height = Math.max(1, Math.floor(r.height * dpr));
    }

    setMode(m) {
      this.mode = m;
      const isPlay = m === "play";
      this.dom.btnModeCinematic.classList.toggle("active", !isPlay);
      this.dom.btnModePlay.classList.toggle("active", isPlay);
      this.restart();
    }

    setBranch(b) {
      this.branch = b;
      this.dom.btnBranchCanon.classList.toggle("active", b === "canon");
      this.dom.btnBranchWhatIf.classList.toggle("active", b === "whatif");
      if (this.mode !== "cinematic") this.setMode("cinematic");
      else this.restart();
    }

    togglePause() {
      this.paused = !this.paused;
      this.dom.iconPause.classList.toggle("hidden", this.paused);
      this.dom.iconPlay.classList.toggle("hidden", !this.paused);
      if (this.paused) this.audio.updateAmbient(0, "ion", false);
    }

    jumpToAct(act) {
      if (this.mode !== "cinematic") this.setMode("cinematic");
      this.timeline = ACT_STARTS[act] !== undefined ? ACT_STARTS[act] : 0;
      this.paused = false;
      this.dom.iconPause.classList.remove("hidden");
      this.dom.iconPlay.classList.add("hidden");
      this.outcomeShown = false;
      this.dom.outcomeCard.classList.add("hidden");
      this._resetFlags(this.timeline - 0.1);
      this._evalCinematic(0.016, false);
    }

    _resetFlags(pct) {
      this.flags = { rings: pct > 19, sentry: pct > 37, void: pct > 71, solar: pct > 75, boom: pct > 91 };
    }

    restart() {
      this.paused = false;
      this.dom.iconPause.classList.remove("hidden");
      this.dom.iconPlay.classList.add("hidden");
      this.vfx.resetDynamic();

      this.timeline = 0;
      this.hitStop = 0;
      this.outcomeShown = false;
      this.flags = {};

      this.cam = { x: W * 0.5, y: H * 0.5, zoom: 1, targetX: W * 0.5, targetY: H * 0.5, targetZoom: 1, trauma: 0 };
      this.earthDescend = 0.25;
      this.ionIntensity = 0;
      this.ringsExpand = 0;
      this.ringsStrain = 0;
      this.namorPower = 0;
      this.shangSlam = false;
      this.magShocked = false;
      this.sentry = { alpha: 0, x: W * 0.58, y: 310, scale: 1.24, pose: "hold", solarPower: 1, voidLevel: 0 };
      this.pip = { alpha: 0, assassinProgress: 0, xavierDead: false, shieldFlash: 0, interactive: false, sentryX: W * 0.58, sentryY: 310, linkBroken: false };
      this.voidVeil = 0;
      this.solarFlash = 0;
      this.letterbox = 0.3;
      this.orbitalCanonP = 0;
      this.orbitalWhatIfP = 0;

      this.play = {
        stage: "synergy", stageTime: 0, ringPhase: 0, syncHits: 0,
        holdingSpace: false, separation: 54, xavierHp: 100,
        assassinWave: 0, assassinProg: 0, solarPush: 0.25, finalWon: false,
      };

      this.dom.outcomeCard.classList.add("hidden");
      this.dom.outcomeCard.classList.remove("saved");
      this.dom.actionBanner.classList.add("hidden");
      this.dom.btnDefendXavier.classList.add("hidden");

      if (this.mode === "play") {
        this._refreshPlayStrings();
      } else {
        this._evalCinematic(0.016, false);
      }
    }

    _refreshPlayStrings() {
      const st = this.play.stage;
      if (st === "synergy") {
        this._setPhaseUI(this._tr("sen.play.s1.phase", "Stage 1/3 • Đồng bộ Thập Nhẫn × Từ trường × Sóng biển!"), "gold");
        this._showSub("MAGNETO & SHANG-CHI", this._tr("sen.q.mag2", "“ĐẶT THẬP NHẪN XUỐNG ĐẤT NGAY!”"), true);
        this._setBanner(true, "SPACE / CLICK", this._tr("sen.play.s1.hint", "Bấm đúng lúc vòng sáng tím chạm vào vòng vàng (3 lần)!"), false);
      } else if (st === "dual_front") {
        this._setPhaseUI(this._tr("sen.play.s2.phase", "Stage 2/3 • Giữ 2 Trái Đất & Bảo vệ Giáo sư X!"), "solar");
        this._showSub("SENTRY & PROFESSOR X", this._tr("sen.q.bob", "“LÀ BOB!”"), true);
        this._setBanner(true, this._tr("sen.play.s2.key", "GIỮ SPACE + BẤM [E] / CLICK Ô GIÁO SƯ X"), this._tr("sen.play.s2.hint", "Giữ 2 Trái Đất đồng thời chặn 3 đợt sát thủ của Dr. Doom!"), true);
      } else if (st === "solar_qte") {
        this._setPhaseUI(this._tr("sen.play.s3.phase", "Stage 3/3 • SENTRY SOLAR ERUPTION!"), "solar");
        this._showSub("PROFESSOR X", this._tr("sen.q.solar_win", "Giáo sư X an toàn!"), true);
        this._setBanner(true, this._tr("sen.play.s3.key", "NHẤP LIÊN TỤC SPACE / CLICK!"), this._tr("sen.play.s3.hint", "Giải phóng Sức mạnh Một Triệu Mặt Trời đẩy lùi Trái Đất!"), false);
      } else if (st === "void_fall") {
        this._setPhaseUI(this._tr("sen.play.void_phase", "GIÁO SƯ X NGÃ XUỐNG — THE VOID THỨC TỈNH!"), "void");
        this._showSub("SENTRY", this._tr("sen.q.prof", "“GIÁO SƯ!!”"), true);
      }
    }

    // =========================================================================
    // ACTION MODE INTERACTION HANDLERS
    // =========================================================================
    _attemptSynergyHit() {
      const r = lerp(148, 36, this.play.ringPhase);
      if (r >= 50 && r <= 98) {
        this.play.syncHits++;
        this.play.ringPhase = 0;
        this.cam.trauma = 0.35;
        this.vfx.spawnShockwave(W * 0.54, 430, 320, "rgba(254, 240, 138, 0.9)", 7, 0.5);
        this.vfx.spawnSparks(W * 0.54, 430, 26, "#facc15", 100, 380, 0.65);
        this.audio.playTenRingsSlam();
        if (this.play.syncHits >= 3) {
          this.play.stage = "dual_front";
          this.play.stageTime = 0;
          this.play.assassinWave = 1;
          this.play.assassinProg = 0.08;
          this.audio.playSentryArrival();
          this.solarFlash = 0.65;
          this._refreshPlayStrings();
          this.dom.btnDefendXavier.classList.remove("hidden");
        }
      } else {
        this.cam.trauma = 0.2;
        this.earthDescend = clamp(this.earthDescend + 0.05, 0.2, 0.72);
      }
    }

    _triggerXavierDefense() {
      if (this.mode !== "play" || this.play.stage !== "dual_front") return;
      if (this.play.assassinProg > 0.14) {
        this.pip.shieldFlash = 1.0;
        this.play.assassinProg = 0.04;
        this.play.assassinWave++;
        this.cam.trauma = 0.28;
        this.audio.playTelepathicBlast();
        this.vfx.spawnSparks(PIP_BOX.x + PIP_BOX.w * 0.55, PIP_BOX.y + PIP_BOX.h * 0.65, 18, "#fde047", 80, 240, 0.45);
        if (this.play.assassinWave > 3) {
          // Protected Professor X across all 3 waves -> Unlock SOLAR ERUPTION QTE!
          this.play.stage = "solar_qte";
          this.play.stageTime = 0;
          this.play.solarPush = 0.28;
          this.dom.btnDefendXavier.classList.add("hidden");
          this.audio.playSolarEruption();
          this._refreshPlayStrings();
        }
      }
    }

    _attemptSolarPush() {
      this.play.solarPush = clamp(this.play.solarPush + 0.125, 0, 1);
      this.cam.trauma = Math.min(0.55, this.cam.trauma + 0.16);
      this.vfx.spawnSparks(this.sentry.x, this.sentry.y, 12, "#fef08a", 120, 380, 0.5);
      this.audio.playTelepathicBlast();
    }

    // =========================================================================
    // MAIN LOOP
    // =========================================================================
    _loop(now) {
      const raw = Math.min((now - this._last) / 1000, 0.05);
      this._last = now;

      if (!this.paused) {
        if (this.hitStop > 0) this.hitStop -= raw;
        else {
          const dt = raw * this.userSpeed;
          this.time += dt;
          if (this.mode === "cinematic") {
            if (!this.scrubbing && this.timeline < 100) {
              this.timeline = clamp(this.timeline + (dt / TOTAL_SEC) * 100, 0, 100);
            }
            this._evalCinematic(dt, this.scrubbing);
          } else {
            this._updatePlay(dt, raw);
          }
          this.cam.trauma = Math.max(0, this.cam.trauma - raw * 0.75);
          this.cam.x = lerp(this.cam.x, this.cam.targetX, Math.min(1, raw * 4.5));
          this.cam.y = lerp(this.cam.y, this.cam.targetY, Math.min(1, raw * 4.5));
          this.cam.zoom = lerp(this.cam.zoom, this.cam.targetZoom, Math.min(1, raw * 4.2));
          this.vfx.update(dt, this.time);
        }
      }
      this._render();
      requestAnimationFrame((t) => this._loop(t));
    }

    // =========================================================================
    // MODE 1: 6-ACT CINEMATIC TIMELINE (Canon Void Fall vs What-If Solar Save)
    // =========================================================================
    _evalCinematic(dt, scrub) {
      const t = this.timeline;
      this.dom.sliderTimeline.value = t.toFixed(1);
      this.dom.valTimeline.textContent = `${Math.round(t)}%`;

      this.voidVeil = 0;
      this.solarFlash = 0;
      this.orbitalCanonP = 0;
      this.orbitalWhatIfP = 0;
      this.magShocked = false;
      this.pip.interactive = false;
      this.pip.shieldFlash = 0;

      const act =
        t >= 88 ? "finale" :
        t >= 74 ? "climax" :
        t >= 56 ? "ambush" :
        t >= 36 ? "sentry" :
        t >= 18 ? "trinity" : "ionosphere";

      this.dom.actPills.forEach((b) => b.classList.toggle("active", b.dataset.act === act));

      // ---- ACT 1 (0-18%): IONOSPHERE CHARGE ----
      if (act === "ionosphere") {
        const p = clamp(t / 18, 0, 1);
        this.earthDescend = lerp(0.18, 0.42, p);
        this.ionIntensity = clamp(p * 1.4, 0, 1);
        this.ringsExpand = 0;
        this.namorPower = clamp(p * 0.65, 0, 0.55);
        this.shangSlam = p > 0.78;
        this.sentry.alpha = 0;
        this.pip.alpha = 0;
        this.cam.targetX = W * 0.5; this.cam.targetY = H * 0.5; this.cam.targetZoom = 1.0;

        this.audio.updateAmbient(scrub ? 0 : 0.45, "ion", !scrub);
        this._setPhaseUI(this._tr("sen.act1", "1. Tầng điện ly"), "violet");
        if (p < 0.34) this._showSub("SHANG-CHI", this._tr("sen.q.sc1", "“Trông ông chẳng làm gì cả!”"), true);
        else if (p < 0.75) this._showSub("MAGNETO", this._tr("sen.q.mag1", "“Ta đang tích điện tầng điện ly—để khuếch đại sức mạnh Thập Nhẫn của cậu!”"), true);
        else this._showSub("MAGNETO", this._tr("sen.q.mag2", "“ĐẶT THẬP NHẪN XUỐNG ĐẤT NGAY!”"), true);

        this._updateHUD(Math.round((1 - this.earthDescend) * 100), "100%", "STANDBY", 35 + Math.round(p * 25), "IONOSPHERE CHARGE", "CHARGING", "");
      }

      // ---- ACT 2 (18-36%): TRINITY HOLD (Magneto + Shang-Chi Giant Rings + Namor Waves) ----
      else if (act === "trinity") {
        const p = clamp((t - 18) / 18, 0, 1);
        if (!scrub && !this.flags.rings) {
          this.flags.rings = true;
          this.cam.trauma = 0.55;
          this.vfx.spawnShockwave(W * 0.55, 560, 420, "rgba(251,191,36,0.9)", 8, 0.6);
          this.audio.playTenRingsSlam();
        }
        // Stalls briefly then strains as Colliding Earth pushes closer!
        this.earthDescend = p < 0.48 ? lerp(0.42, 0.45, p / 0.48) : lerp(0.45, 0.62, (p - 0.48) / 0.52);
        this.ionIntensity = 1.0;
        this.ringsExpand = clamp(p * 3.5, 0, 1);
        this.ringsStrain = clamp((p - 0.35) / 0.65, 0, 1);
        this.namorPower = 0.95;
        this.shangSlam = true;
        this.sentry.alpha = 0;
        this.pip.alpha = 0;
        this.cam.trauma = Math.max(this.cam.trauma, 0.14 * this.ringsStrain);

        this.audio.updateAmbient(scrub ? 0 : 0.72, "ion", !scrub);
        this._setPhaseUI(this._tr("sen.act2", "2. Bộ ba hợp lực"), "gold");
        this._showSub("MAGNETO × SHANG-CHI × NAMOR", this._tr("sen.q.trinity", "Thập Nhẫn hóa khổng lồ hòa cùng tầng điện ly và sóng biển Namor—nhưng chưa đủ sức!"), true);
        this._updateHUD(Math.round((1 - this.earthDescend) * 100), "100%", "INCOMING", 68, "TRINITY BARRIER", "STRAINING", "");
      }

      // ---- ACT 3 (36-56%): SENTRY RISES ("Là Bob!") + PROFESSOR X LINK ----
      else if (act === "sentry") {
        const p = clamp((t - 36) / 20, 0, 1);
        if (!scrub && !this.flags.sentry) {
          this.flags.sentry = true;
          this.cam.trauma = 0.62;
          this.vfx.spawnShockwave(W * 0.56, 320, 460, "rgba(254,240,138,0.95)", 10, 0.65);
          this.audio.playSentryArrival();
        }
        this.earthDescend = lerp(0.62, 0.44, easeOutCubic(p));
        this.ionIntensity = 0.65;
        this.ringsExpand = lerp(1.0, 0.55, p);
        this.namorPower = 0.72;
        this.solarFlash = p < 0.12 ? (1 - p / 0.12) * 0.72 : 0;

        this.sentry = { alpha: clamp(p * 4, 0, 1), x: W * 0.56, y: lerp(540, 295, easeOutCubic(clamp(p * 2.2, 0, 1))), scale: 1.25, pose: "hold", solarPower: 1.0, voidLevel: 0 };
        this.pip = { alpha: clamp((p - 0.22) / 0.2, 0, 1), assassinProgress: 0, xavierDead: false, shieldFlash: 0, interactive: false, sentryX: this.sentry.x, sentryY: this.sentry.y - 35, linkBroken: false };

        this.audio.updateAmbient(scrub ? 0 : 0.85, "solar", !scrub);
        this._setPhaseUI(this._tr("sen.act3", "3. Sentry xuất hiện"), "solar");
        if (p < 0.34) this._showSub("SHANG-CHI (THOR & CAP vs DR. DOOM)", this._tr("sen.q.bob", "“LÀ BOB!”"), true);
        else if (p < 0.72) this._showSub("PROFESSOR X • TELEPATHY", this._tr("sen.q.xavier", "“Thành công rồi, Robert. Chúng ta đã mở khóa tiềm năng chân chính của cậu...”"), true);
        else this._showSub("SENTRY • ROBERT REYNOLDS", this._tr("sen.q.sentry_more", "“Như thể... tôi có thể làm được hơn thế nữa.”"), true);

        this._updateHUD(Math.round((1 - this.earthDescend) * 100), "100%", "GOLDEN SUN", 92, "SOLAR HOLD • XAVIER LINK", "HOLDING!", "solar");
      }

      // ---- ACT 4 (56-74%): DOOM ASSASSIN AMBUSHES PROFESSOR X! ----
      else if (act === "ambush") {
        const p = clamp((t - 56) / 18, 0, 1);
        const isCanon = this.branch === "canon";
        this.earthDescend = 0.44 + (isCanon && p > 0.75 ? (p - 0.75) * 0.45 : 0);
        this.ionIntensity = 0.45;
        this.ringsExpand = 0.48;
        this.namorPower = 0.65;

        const assassinReach = isCanon ? clamp(p / 0.78, 0, 1) : (p < 0.65 ? clamp(p / 0.65, 0, 0.76) : lerp(0.76, 0.05, (p - 0.65) / 0.35));
        const xavierKilled = isCanon && p >= 0.78;
        const repelled = !isCanon && p >= 0.65;

        this.sentry = { alpha: 1, x: W * 0.56, y: 295, scale: 1.25, pose: "hold", solarPower: xavierKilled ? 0.3 : 1.0, voidLevel: xavierKilled ? clamp((p - 0.78) / 0.22, 0, 0.5) : 0 };
        this.pip = { alpha: 1, assassinProgress: assassinReach, xavierDead: xavierKilled, shieldFlash: repelled && p < 0.8 ? (1 - (p - 0.65) / 0.15) : 0, interactive: false, sentryX: this.sentry.x, sentryY: this.sentry.y - 35, linkBroken: xavierKilled };

        if (xavierKilled && !scrub && !this.flags.void) {
          this.flags.void = true;
          this.hitStop = 0.06;
          this.cam.trauma = 0.75;
          this.audio.playVoidTakeover();
        }
        if (repelled && !scrub && !this.flags.solar) {
          this.flags.solar = true;
          this.audio.playTelepathicBlast();
        }

        this.audio.updateAmbient(scrub ? 0 : 0.75, xavierKilled ? "void" : "solar", !scrub);
        this._setPhaseUI(this._tr("sen.act4", "4. Tập kích Giáo sư X"), xavierKilled ? "void" : "gold");
        if (xavierKilled) this._showSub("SENTRY • ROBERT REYNOLDS", this._tr("sen.q.prof", "“GIÁO SƯ!!”"), true);
        else if (repelled) this._showSub("WHAT IF • MANSION DEFENSE", this._tr("sen.q.solar_win", "Giáo sư X được bảo vệ an toàn!"), true);
        else this._showSub("SANCTUM AMBUSH • DOOM ASSASSIN", this._tr("sen.q.ambush", "Thuộc hạ đeo mặt nạ của Dr. Doom đột nhập phòng Giáo sư X!"), true);

        this._updateHUD(Math.round((1 - this.earthDescend) * 100), xavierKilled ? "0% LOST" : "100%", xavierKilled ? "VOID RISING" : "FULL POWER", xavierKilled ? 18 : 96, xavierKilled ? "LINK SHATTERED" : "XAVIER ANCHORED", xavierKilled ? "THE VOID!" : "DEFENDED", xavierKilled ? "void" : "solar");
      }

      // ---- ACT 5 (74-88%): CANON THE VOID FALL vs WHAT-IF SOLAR ERUPTION ----
      else if (act === "climax") {
        const p = clamp((t - 74) / 14, 0, 1);
        if (this.branch === "canon") {
          // THE VOID consumes Sentry -> loses power & plummets -> Magneto: "What happened?"
          this.earthDescend = lerp(0.55, 0.94, p);
          this.ionIntensity = 0.2;
          this.ringsExpand = lerp(0.45, 0.1, p);
          this.namorPower = lerp(0.55, 0.15, p);
          this.magShocked = true;
          this.voidVeil = clamp(p * 1.15, 0, 0.92);

          this.sentry = { alpha: 1, x: W * 0.56, y: lerp(295, 650, Math.pow(p, 1.5)), scale: 1.22, pose: "void_fall", solarPower: 0, voidLevel: clamp(0.5 + p * 0.5, 0.5, 1) };
          this.pip = { alpha: clamp(1 - p * 2.2, 0, 1), assassinProgress: 1, xavierDead: true, shieldFlash: 0, interactive: false, sentryX: 0, sentryY: 0, linkBroken: true };
          if (!scrub && Math.random() < 0.45) this.vfx.spawnVoidSmoke(this.sentry.x, this.sentry.y, 2);
          this.cam.trauma = Math.max(this.cam.trauma, 0.35 * p);

          this.audio.updateAmbient(scrub ? 0 : 0.9, "void", !scrub);
          this._setPhaseUI(this._tr("sen.act5.void", "5. THE VOID — Sentry rơi tự do!"), "void");
          this._showSub("MAGNETO", this._tr("sen.q.what_happened", "“Chuyện gì xảy ra?”"), true);
          this._updateHUD(Math.round((1 - this.earthDescend) * 100), "LOST", "THE VOID", 0, "VOID CORRUPTION", "FALLING!", "void");
        } else {
          // WHAT IF: Sentry Solar Eruption pushing Colliding Earth BACK!
          if (!scrub && !this.flags.solar) { this.flags.solar = true; this.audio.playSolarEruption(); }
          this.earthDescend = lerp(0.44, 0.08, easeOutCubic(p));
          this.ionIntensity = 0.85;
          this.ringsExpand = 0.72;
          this.namorPower = 0.85;
          this.solarFlash = p < 0.2 ? (1 - p / 0.2) * 0.6 : 0;
          this.sentry = { alpha: 1, x: W * 0.56, y: lerp(295, 195, easeOutCubic(p)), scale: 1.32, pose: "solar", solarPower: 1.0, voidLevel: 0 };
          this.pip = { alpha: 0.9, assassinProgress: 0, xavierDead: false, shieldFlash: 0, interactive: false, sentryX: this.sentry.x, sentryY: this.sentry.y - 30, linkBroken: false };

          this.audio.updateAmbient(scrub ? 0 : 1.0, "solar", !scrub);
          this._setPhaseUI(this._tr("sen.act5.solar", "5. SENTRY SOLAR ERUPTION!"), "solar");
          this._showSub("SENTRY • FULL POTENTIAL UNLOCKED", this._tr("sen.q.solar_win", "Sentry bùng nổ đẩy văng Trái Đất song song!"), true);
          this._updateHUD(Math.round((1 - this.earthDescend) * 100), "100%", "SOLAR GOD", 100, "MILLION EXPLODING SUNS", "ERUPTING!", "solar");
        }
      }

      // ---- ACT 6 (88-100%): ORBITAL TWIN-EARTH COLLISION OR SOLAR SAVE ----
      else {
        const p = clamp((t - 88) / 12, 0, 1);
        this.pip.alpha = 0;
        this._showSub("", "", false);
        this.audio.updateAmbient(0, "ion", false);

        if (this.branch === "canon") {
          this.orbitalCanonP = p;
          if (!scrub && p >= 0.35 && !this.flags.boom) {
            this.flags.boom = true;
            this.cam.trauma = 1.0;
            this.audio.playTwinEarthExplosion();
          }
          this._setPhaseUI(this._tr("sen.act6.canon", "6. HAI TRÁI ĐẤT VA CHẠM & NỔ TUNG!"), "void");
          this._updateHUD(0, "LOST", "THE VOID", 0, "INCURSION ANNIHILATION", "COLLISION!", "void");
          if (!scrub && t >= 99.5 && !this.outcomeShown) this._showOutcome(false);
        } else {
          this.orbitalWhatIfP = p;
          this._setPhaseUI(this._tr("sen.act6.whatif", "6. CẢ HAI THẾ GIỚI ĐƯỢC CỨU!"), "solar");
          this._updateHUD(100, "100%", "VICTORY", 100, "WORLDS SEPARATED", "SAVED!", "solar");
          if (!scrub && t >= 99.5 && !this.outcomeShown) this._showOutcome(true);
        }
      }
    }

    // =========================================================================
    // MODE 2: RICH 3-STAGE INTERACTIVE ACTION PLAY MODE
    // =========================================================================
    _updatePlay(dt, rawDt) {
      const ps = this.play;
      ps.stageTime += dt;
      this.solarFlash = Math.max(0, this.solarFlash - rawDt * 1.8);
      this.pip.shieldFlash = Math.max(0, this.pip.shieldFlash - rawDt * 2.4);
      this.orbitalCanonP = 0;
      this.orbitalWhatIfP = 0;
      this.voidVeil = 0;

      if (ps.stage === "synergy") {
        // Stage 1: Rhythm timing ring!
        ps.ringPhase = (ps.ringPhase + dt * 0.92) % 1;
        this.earthDescend = lerp(0.32, 0.56, clamp(ps.stageTime / 14, 0, 1));
        this.ionIntensity = 0.65 + ps.syncHits * 0.12;
        this.ringsExpand = ps.syncHits / 3;
        this.namorPower = 0.45 + ps.syncHits * 0.18;
        this.shangSlam = ps.syncHits > 0;
        this.sentry.alpha = 0;
        this.pip.alpha = 0;
        this.dom.actionTimerFill.style.width = `${(ps.syncHits / 3) * 100}%`;
        this.audio.updateAmbient(0.55, "ion", true);
        this._updateHUD(Math.round((1 - this.earthDescend) * 100), "100%", "WAITING", 30 + ps.syncHits * 20, `TRINITY SYNC ${ps.syncHits}/3`, "SYNC!", "");
      } else if (ps.stage === "dual_front") {
        // Stage 2: DUAL-FRONT MULTITASKING! Hold SPACE to push Earth with Sentry + Click/E to defend Prof. X!
        const pushForce = ps.holdingSpace ? 22 : -15;
        ps.separation = clamp(ps.separation + pushForce * dt, 5, 100);
        this.earthDescend = lerp(0.75, 0.22, ps.separation / 100);
        this.ionIntensity = 0.5;
        this.ringsExpand = 0.5;
        this.namorPower = 0.65;

        this.sentry = { alpha: 1, x: W * 0.58, y: lerp(385, 225, ps.separation / 100), scale: 1.25, pose: ps.holdingSpace ? "solar" : "hold", solarPower: ps.holdingSpace ? 1 : 0.72, voidLevel: 0 };

        // Doom's Masked Assassin relentlessly closes in on Professor X!
        const waveSpeed = 0.24 + ps.assassinWave * 0.055;
        ps.assassinProg = clamp(ps.assassinProg + waveSpeed * dt, 0, 1);
        this.pip = { alpha: 1, assassinProgress: ps.assassinProg, xavierDead: false, shieldFlash: this.pip.shieldFlash, interactive: true, sentryX: this.sentry.x, sentryY: this.sentry.y - 35, linkBroken: false };

        this.dom.actionTimerFill.style.width = `${((ps.assassinWave - 1) / 3) * 100}%`;
        this.audio.updateAmbient(0.8, "solar", true);
        this._updateHUD(Math.round(ps.separation), `WAVE ${ps.assassinWave}/3`, "SOLAR HOLD", Math.round(ps.separation), "DUAL-FRONT DEFENSE", ps.assassinProg > 0.6 ? "DEFEND X!" : "HOLDING", "solar");

        // Assassin reaches Professor X -> FATAL CANON VOID FALL!
        if (ps.assassinProg >= 0.99 || ps.separation <= 6) {
          ps.stage = "void_fall";
          ps.stageTime = 0;
          ps.xavierHp = 0;
          this.dom.btnDefendXavier.classList.add("hidden");
          this._setBanner(false);
          this.audio.playVoidTakeover();
          this.cam.trauma = 0.85;
          this._refreshPlayStrings();
        }
      } else if (ps.stage === "solar_qte") {
        // Stage 3A (Good Ending Path): Mash SPACE / Click to push Alternate Earth back!
        ps.solarPush = clamp(ps.solarPush - 0.14 * rawDt, 0.05, 1);
        this.earthDescend = lerp(0.45, 0.05, ps.solarPush);
        this.sentry = { alpha: 1, x: W * 0.58, y: lerp(300, 180, ps.solarPush), scale: 1.34, pose: "solar", solarPower: 1, voidLevel: 0 };
        this.pip = { alpha: 0.85, assassinProgress: 0, xavierDead: false, shieldFlash: 0, interactive: false, sentryX: this.sentry.x, sentryY: this.sentry.y - 30, linkBroken: false };
        this.dom.actionTimerFill.style.width = `${ps.solarPush * 100}%`;
        this._updateHUD(Math.round(ps.solarPush * 100), "SAFE!", "SOLAR GOD", 100, "SOLAR ERUPTION QTE", "PUSH!", "solar");

        if (ps.solarPush >= 0.98) {
          ps.stage = "finale_win";
          ps.stageTime = 0;
          ps.finalWon = true;
          this._setBanner(false);
          this.audio.playSolarEruption();
        }
      } else if (ps.stage === "void_fall") {
        const p = clamp(ps.stageTime / 3.0, 0, 1);
        this.earthDescend = lerp(0.55, 0.95, p);
        this.voidVeil = clamp(p * 1.1, 0, 0.92);
        this.magShocked = true;
        this.sentry = { alpha: 1, x: W * 0.58, y: lerp(290, 660, Math.pow(p, 1.5)), scale: 1.2, pose: "void_fall", solarPower: 0, voidLevel: 1 };
        this.pip = { alpha: clamp(1 - p * 2, 0, 1), assassinProgress: 1, xavierDead: true, shieldFlash: 0, interactive: false, sentryX: 0, sentryY: 0, linkBroken: true };
        if (Math.random() < 0.45) this.vfx.spawnVoidSmoke(this.sentry.x, this.sentry.y, 2);
        if (p >= 1) {
          ps.stage = "finale_loss";
          ps.stageTime = 0;
          this.audio.playTwinEarthExplosion();
          this.cam.trauma = 1.0;
        }
      } else if (ps.stage === "finale_win") {
        this.orbitalWhatIfP = clamp(ps.stageTime / 3.2, 0, 1);
        this.pip.alpha = 0;
        this._showSub("", "", false);
        if (this.orbitalWhatIfP >= 0.98 && !this.outcomeShown) this._showOutcome(true);
      } else if (ps.stage === "finale_loss") {
        this.orbitalCanonP = clamp(ps.stageTime / 3.4, 0, 1);
        this.pip.alpha = 0;
        this._showSub("", "", false);
        if (this.orbitalCanonP >= 0.98 && !this.outcomeShown) this._showOutcome(false);
      }
    }

    // =========================================================================
    // RENDER PIPELINE
    // =========================================================================
    _render() {
      const ctx = this.ctx;
      const cw = this.canvas.width, ch = this.canvas.height;
      const sc = Math.max(cw / W, ch / H);

      ctx.save();
      ctx.clearRect(0, 0, cw, ch);
      ctx.translate((cw - W * sc) * 0.5, (ch - H * sc) * 0.5);
      ctx.scale(sc, sc);

      const sm = this.cam.trauma * this.cam.trauma;
      ctx.save();
      ctx.translate(W * 0.5 + (Math.random() * 2 - 1) * 24 * sm, H * 0.5 + (Math.random() * 2 - 1) * 18 * sm);
      ctx.scale(this.cam.zoom, this.cam.zoom);
      ctx.translate(-this.cam.x, -this.cam.y);

      if (this.orbitalCanonP > 0.01) {
        this.vfx.drawTwinEarthCollision(ctx, this.orbitalCanonP, this.time);
      } else if (this.orbitalWhatIfP > 0.01) {
        this.vfx.drawSolarEruptionOrbital(ctx, this.orbitalWhatIfP, this.time);
      } else {
        const bg = this.vfx.drawBackdrop(ctx, this.time, this.earthDescend, this.sentry.alpha * this.sentry.solarPower * (1 - this.sentry.voidLevel), this.voidVeil);

        // 1. Namor's Towering Ocean Tidal Pillars
        this.vfx.drawNamorWaves(ctx, 1020, 585, bg.earthEdgeY, this.namorPower, this.time);

        // 2. Magneto Ionosphere Lightning Cascades
        this.vfx.drawIonosphereLightning(ctx, 250, 540, 380, 544, bg.earthEdgeY, this.ionIntensity, this.time);

        // 3. Shang-Chi Colossal Amplified Ten Rings
        this.vfx.drawGiantTenRings(ctx, 620, 575, bg.earthEdgeY, this.ringsExpand, this.ringsStrain, this.time);

        // 4. Heroes on Ground: Magneto, Shang-Chi, Namor
        ns.drawMagnetoIon(ctx, 250, 535, this.time, this.ionIntensity, this.magShocked);
        ns.drawShangChi(ctx, 380, 540, this.time, this.shangSlam, this.ringsExpand > 0.1 ? 0.4 : 1);
        ns.drawNamor(ctx, 1020, 546, this.time, this.namorPower);

        // 5. Sentry / The Void between the two colliding Earths!
        ns.drawSentry(ctx, this.sentry.x, this.sentry.y, this.time, this.sentry);

        // 6. Action Mode Stage 1 Synergy Rhythm Ring
        if (this.mode === "play" && this.play.stage === "synergy") {
          this.vfx.drawSynergyRing(ctx, W * 0.54, 430, this.play.ringPhase, this.play.syncHits, this.time);
        }

        // 7. Particles, Void Smoke & Shockwaves
        this.vfx.drawParticlesAndEmbers(ctx);

        // 8. Sunlit Sanctum Parallel PiP (Professor X & Doom's Masked Assassin!)
        this.vfx.drawXavierSanctumPiP(ctx, PIP_BOX, this.pip, this.time);
      }

      ctx.restore();
      this.vfx.drawPostProcess(ctx, this.voidVeil, this.solarFlash, this.letterbox);
      ctx.restore();
    }

    // =========================================================================
    // UI HELPERS
    // =========================================================================
    _setPhaseUI(l, tone = "gold") { this.dom.phaseText.textContent = l; this.dom.phasePill.setAttribute("data-tone", tone); }
    _showSub(sp, tx, vis) {
      if (vis) { this.dom.subtitleSpeaker.textContent = sp; this.dom.subtitleText.textContent = tx; this.dom.subtitleOverlay.classList.add("visible"); }
      else this.dom.subtitleOverlay.classList.remove("visible");
    }
    _setBanner(vis, k = "", h = "", urg = false) {
      this.dom.actionBanner.classList.toggle("hidden", !vis);
      this.dom.actionBanner.classList.toggle("urgent", urg);
      if (vis) { this.dom.actionKey.textContent = k; this.dom.actionHint.textContent = h; }
    }
    _updateHUD(sep, xav, sen, pwr, mode, status, meterClass) {
      this.dom.hudSep.textContent = `${sep}%`;
      this.dom.hudXavier.textContent = xav;
      this.dom.hudSentry.textContent = sen;
      this.dom.hudPowerVal.textContent = `${pwr}%`;
      this.dom.hudPowerFill.style.width = `${pwr}%`;
      this.dom.hudPowerMode.textContent = mode;
      this.dom.hudPowerStatus.textContent = status;
      this.dom.powerMeter.classList.toggle("solar", meterClass === "solar");
      this.dom.powerMeter.classList.toggle("void", meterClass === "void");
    }
    _showOutcome(saved) {
      this.outcomeShown = true;
      this._lastOutcomeSaved = saved;
      this.dom.outcomeCard.classList.remove("hidden");
      this.dom.outcomeCard.classList.toggle("saved", saved);
      this.dom.endSync.textContent = this.mode === "play" ? `${this.play.syncHits} / 3` : "3 / 3";
      this.dom.endXavier.textContent = saved ? "SAFE (100%)" : "FALLEN";
      this.dom.endSentry.textContent = saved ? "SOLAR GOD" : "THE VOID";
      this.dom.btnEndReplay.textContent = this._tr("btn.replay_r", "Chơi / Xem lại (R)");

      if (saved) {
        this.dom.outcomeTag.textContent = "WHAT IF • SOLAR ERUPTION";
        this.dom.outcomeTitle.textContent = this._tr("sen.end.saved_title", "SENTRY SOLAR ERUPTION — CẢ HAI THẾ GIỚI ĐƯỢC CỨU!");
        this.dom.outcomeDesc.textContent = this._tr("sen.end.saved_desc", "");
        this.dom.btnEndAlt.textContent = this._tr("sen.ending.canon", "Cảnh gốc: The Void & Nổ tung");
      } else {
        this.dom.outcomeTag.textContent = "CANON • THE VOID FALL";
        this.dom.outcomeTitle.textContent = this._tr("sen.end.canon_title", "THE VOID THỨC TỈNH — HAI TRÁI ĐẤT VA CHẠM");
        this.dom.outcomeDesc.textContent = this._tr("sen.end.canon_desc", "");
        this.dom.btnEndAlt.textContent = this._tr("sen.ending.whatif", "What If: Sentry Đẩy lùi Trái Đất");
      }
    }
  }

  window.addEventListener("DOMContentLoaded", () => {
    window._sentryEngine = new SentryEngine();
  });
})(window.SentryGame);
