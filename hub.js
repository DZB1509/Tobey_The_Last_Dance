/* ==========================================================================
   AVENGERS: DOOMSDAY — Hub Live 60fps Cinema Previews & Rift Backdrop
   Directly renders real-time highlights from TobeyGame & CyclopsGame engines
   so each chapter card matches the exact visual quality inside the games!
   ========================================================================== */

(function () {
  const W = 1280;
  const H = 720;

  function fitCanvas(canvas) {
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
  }

  function applyCoverTransform(ctx, canvas) {
    const cw = canvas.width;
    const ch = canvas.height;
    const scale = Math.max(cw / W, ch / H);
    ctx.setTransform(scale, 0, 0, scale, (cw - W * scale) * 0.5, (ch - H * scale) * 0.5);
  }

  window.addEventListener("DOMContentLoaded", () => {
    if (window.DoomsdayI18n) {
      window.DoomsdayI18n.mountSelector(".hub-lang-bar");
      window.DoomsdayI18n.applyDOM(document);
    }

    // 1. Background Multiverse Rift Canvas
    const bgCanvas = document.getElementById("hub-bg");
    const bgCtx = bgCanvas.getContext("2d");
    let bgW = 0, bgH = 0;

    const bgStars = Array.from({ length: 95 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.6 + Math.random() * 1.5,
      p: Math.random() * 6.28,
    }));
    const bgEmbers = Array.from({ length: 40 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      vy: 0.014 + Math.random() * 0.032,
      vx: (Math.random() - 0.5) * 0.012,
      r: 1 + Math.random() * 2.2,
      tone: i % 3 === 0 ? "rgba(74,222,128," : i % 2 === 0 ? "rgba(251,146,60," : "rgba(56,189,248,",
      p: Math.random() * 6.28,
    }));

    function resizeBg() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      bgW = window.innerWidth;
      bgH = window.innerHeight;
      bgCanvas.width = Math.floor(bgW * dpr);
      bgCanvas.height = Math.floor(bgH * dpr);
      bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    // 2. LIVE PREVIEW #1: TOBEY — THE LAST DANCE (Powered by real TobeyGame engine!)
    const tobeyCanvas = document.getElementById("preview-tobey");
    const tobeyCtx = tobeyCanvas.getContext("2d");
    const tobeyCard = document.getElementById("card-tobey");
    const tobeyVfx = new window.TobeyGame.VFXSystem(W, H);
    const tobeyWeb = new window.TobeyGame.OrganicWebRope(20);
    let hoverTobey = false;
    let zoomTobey = 1.04;
    if (tobeyCard) {
      tobeyCard.addEventListener("pointerenter", () => { hoverTobey = true; });
      tobeyCard.addEventListener("pointerleave", () => { hoverTobey = false; });
    }

    // 3. LIVE PREVIEW #2: CYCLOPS — THE LAST COMMAND (Powered by real CyclopsGame engine!)
    const cycCanvas = document.getElementById("preview-cyclops");
    const cycCtx = cycCanvas.getContext("2d");
    const cycCard = document.getElementById("card-cyclops");
    const cycVfx = new window.CyclopsGame.CyclopsVFX(W, H);
    let hoverCyclops = false;
    let zoomCyclops = 1.03;
    if (cycCard) {
      cycCard.addEventListener("pointerenter", () => { hoverCyclops = true; });
      cycCard.addEventListener("pointerleave", () => { hoverCyclops = false; });
    }

    const cycSentinels = [
      { x: 1060, y: 590, scale: 0.90, row: 0, stridePhase: 0.5, armRaise: 0.5, palmCharge: 0.5, hitFlash: 0.25, melt: 0.14, depthAlpha: 0.85 },
      { x: 925, y: 586, scale: 0.95, row: 0, stridePhase: 2.2, armRaise: 0.7, palmCharge: 0.7, hitFlash: 0.55, melt: 0.28, depthAlpha: 0.92 },
      { x: 1005, y: 632, scale: 1.12, row: 1, stridePhase: 1.4, armRaise: 0.82, palmCharge: 0.8, hitFlash: 0.45, melt: 0.22, depthAlpha: 1.0 },
      { x: 830, y: 638, scale: 1.22, row: 1, stridePhase: 3.1, armRaise: 0.92, palmCharge: 0.9, hitFlash: 0.75, melt: 0.42, depthAlpha: 1.0 },
      { x: 675, y: 642, scale: 1.26, row: 1, stridePhase: 4.5, armRaise: 0.95, palmCharge: 0.95, hitFlash: 0.85, melt: 0.58, depthAlpha: 1.0 },
    ];

    // 4. LIVE PREVIEW #3: SENTRY — THE VOID FALL (Powered by real SentryGame engine!)
    const sentryCanvas = document.getElementById("preview-sentry");
    const sentryCtx = sentryCanvas ? sentryCanvas.getContext("2d") : null;
    const sentryCard = document.getElementById("card-sentry");
    const sentryVfx = sentryCanvas && window.SentryGame ? new window.SentryGame.SentryVFX(W, H) : null;
    let hoverSentry = false;
    let zoomSentry = 1.03;
    if (sentryCard) {
      sentryCard.addEventListener("pointerenter", () => { hoverSentry = true; });
      sentryCard.addEventListener("pointerleave", () => { hoverSentry = false; });
    }

    function resizeAll() {
      resizeBg();
      fitCanvas(tobeyCanvas);
      fitCanvas(cycCanvas);
      if (sentryCanvas) fitCanvas(sentryCanvas);
    }
    resizeAll();
    window.addEventListener("resize", resizeAll);

    let last = performance.now();
    let t = 0;

    function renderTobeyPreview(dt) {
      tobeyVfx.update(dt, t, false);
      zoomTobey += ((hoverTobey ? 1.11 : 1.04) - zoomTobey) * Math.min(1, dt * 5);

      tobeyCtx.save();
      tobeyCtx.setTransform(1, 0, 0, 1, 0, 0);
      tobeyCtx.clearRect(0, 0, tobeyCanvas.width, tobeyCanvas.height);
      applyCoverTransform(tobeyCtx, tobeyCanvas);

      // Cinematic zoom framing the Spidey -> Bomb -> Magneto diagonal triangle!
      tobeyCtx.save();
      tobeyCtx.translate(W * 0.5, H * 0.5);
      tobeyCtx.scale(zoomTobey, zoomTobey);
      tobeyCtx.translate(-W * 0.54, -H * 0.46);

      tobeyVfx.drawBackdrop(tobeyCtx, t, 0.08);
      tobeyVfx.drawFloatingEnvironment(tobeyCtx, t);

      // Animated cycling web surge reaching inches short of the > ARMED < bomb!
      const surge = 0.5 + 0.5 * Math.sin(t * 1.9);
      const bombX = 810 + surge * 38;
      const bombY = 178 - surge * 36;
      const magnetoPalm = window.TobeyGame.drawMagneto(tobeyCtx, 1045, 196, t, "pulling", 0.78);

      tobeyVfx.drawElectromagneticField(
        tobeyCtx,
        magnetoPalm.x,
        magnetoPalm.y,
        bombX,
        bombY,
        hoverTobey ? 0.96 : 0.78,
        hoverTobey || surge > 0.55,
        t
      );

      const spideyX = 345 + Math.sin(t * 2.1) * 4;
      const spideyY = 486 + Math.cos(t * 2.5) * 6;
      const hands = window.TobeyGame.drawTobeySpiderMan(
        tobeyCtx,
        spideyX,
        spideyY,
        "shot",
        34,
        true,
        t,
        { scale: 1.2 }
      );

      // Subtle dynamic aim protractor arc
      tobeyVfx.drawAimOverlay(
        tobeyCtx,
        hands.rHand.x,
        hands.rHand.y,
        34,
        495,
        bombX,
        bombY,
        858,
        136,
        0.72,
        hoverTobey ? 0.85 : 0.52,
        false,
        t
      );

      // Pearlescent organic web shooting right underneath the bomb rim!
      const rad = (-34 * Math.PI) / 180;
      const webLen = 370 + surge * 112;
      tobeyWeb.active = true;
      tobeyWeb.mode = "firing";
      tobeyWeb.originX = hands.rHand.x;
      tobeyWeb.originY = hands.rHand.y;
      tobeyWeb.tipX = hands.rHand.x + Math.cos(rad) * webLen;
      tobeyWeb.tipY = hands.rHand.y + Math.sin(rad) * webLen;
      tobeyWeb.draw(tobeyCtx, t, hoverTobey ? 0.55 : 0.2);

      // Rotating metallic > ARMED < Incursion warhead
      window.TobeyGame.drawIncursionBomb(
        tobeyCtx,
        bombX,
        bombY,
        33,
        t,
        surge > 0.45,
        0.92,
        false
      );

      tobeyVfx.drawParticlesAndEmbers(tobeyCtx);
      tobeyCtx.restore();

      tobeyVfx.drawPostProcess(tobeyCtx, hoverTobey ? 0.45 : 0.18, 0, 0);
      tobeyCtx.restore();
    }

    function renderCyclopsPreview(dt) {
      const power = hoverCyclops ? 1.0 : 0.86 + 0.14 * Math.sin(t * 2.4);
      cycVfx.update(dt, t, power * 0.7);
      zoomCyclops += ((hoverCyclops ? 1.10 : 1.03) - zoomCyclops) * Math.min(1, dt * 5);

      // Spawn subtle glowing vaporization embers on front melting Sentinels
      if (Math.random() < 0.28) {
        const s = cycSentinels[3 + (Math.random() < 0.5 ? 0 : 1)];
        cycVfx.spawnVaporizeAsh(s.x, s.y - 185 * s.scale, 1);
      }

      cycCtx.save();
      cycCtx.setTransform(1, 0, 0, 1, 0, 0);
      cycCtx.clearRect(0, 0, cycCanvas.width, cycCanvas.height);
      applyCoverTransform(cycCtx, cycCanvas);

      cycCtx.save();
      cycCtx.translate(W * 0.5, H * 0.5);
      cycCtx.scale(zoomCyclops, zoomCyclops);
      cycCtx.translate(-W * 0.52, -H * 0.48);

      cycVfx.drawBackdrop(cycCtx, t, power * 0.85, 0.95);

      // X-Jet climbing safely across the upper-left red clouds!
      const jetP = (t * 0.11) % 1;
      const jx = 120 + jetP * 540;
      const jy = 225 - jetP * 115;
      cycVfx.pushJetTrail(jx - 26, jy + 4);
      cycVfx.drawXJet(cycCtx, jx, jy, -0.21, 0.56, 1.0, t);

      // Dr. Doom commanding from emerald mist upper-right!
      const doomTargets = cycSentinels.slice(0, 3).map((s) => ({ x: s.x, y: s.y - 265 * s.scale }));
      window.CyclopsGame.drawDoctorDoom(cycCtx, 1085, 195, t, 0.96, doomTargets);

      // Poster-accurate metallic purple ribbed Doomsday Sentinels with glowing emerald eyes!
      for (const row of [0, 1]) {
        for (const s of cycSentinels) {
          if (s.row !== row) continue;
          const liveMelt = s.melt * (0.7 + 0.3 * Math.sin(t * 1.4 + s.x * 0.01));
          window.CyclopsGame.drawDoomsdaySentinel(
            cycCtx,
            { ...s, melt: liveMelt, stridePhase: s.stridePhase + t * 0.6 },
            t
          );
        }
      }

      // Discarded Ruby-Quartz Visor on cracked volcanic rocks
      window.CyclopsGame.drawDiscardedVisor(cycCtx, 310, 600, 0.4, t);

      // Captain Cyclops (90s Jim Lee Blue & Yellow) kneeling & roaring UNLEASHED!
      const aimRad = -0.22 + Math.sin(t * 1.3) * 0.04;
      const eye = window.CyclopsGame.drawCyclops(cycCtx, 236, 545, "unleashed", aimRad, t, 1.24);

      // Colossal Sky-Splitting Ruby Optic Cone with racing Mach pressure rings!
      cycVfx.drawUnleashedCone(cycCtx, eye.eyeX, eye.eyeY, power, aimRad, t);
      cycVfx.drawParticlesAndEmbers(cycCtx);

      cycCtx.restore();
      cycVfx.drawPostProcess(cycCtx, power * 0.58, 0, 0);
      cycCtx.restore();
    }

    function renderSentryPreview(dt) {
      if (!sentryCanvas || !sentryCtx || !sentryVfx) return;
      sentryVfx.update(dt, t);
      zoomSentry += ((hoverSentry ? 1.10 : 1.03) - zoomSentry) * Math.min(1, dt * 5);

      // Dramatic alternating cycle between Blazing Golden Sentry Hold & The Void Ambush Threat!
      const cycle = (t * 0.16) % 1;
      const voidThreat = hoverSentry ? 0.58 + 0.24 * Math.sin(t * 4.5) : (cycle > 0.66 ? Math.sin(((cycle - 0.66) / 0.34) * Math.PI) * 0.62 : 0);
      const solar = 1 - voidThreat * 0.75;
      const earthDescend = 0.44 + Math.sin(t * 1.1) * 0.05 + voidThreat * 0.14;

      if (voidThreat > 0.25 && Math.random() < 0.24) {
        sentryVfx.spawnVoidSmoke(W * 0.57, 295, 1);
      }

      sentryCtx.save();
      sentryCtx.setTransform(1, 0, 0, 1, 0, 0);
      sentryCtx.clearRect(0, 0, sentryCanvas.width, sentryCanvas.height);
      applyCoverTransform(sentryCtx, sentryCanvas);

      sentryCtx.save();
      sentryCtx.translate(W * 0.5, H * 0.5);
      sentryCtx.scale(zoomSentry, zoomSentry);
      sentryCtx.translate(-W * 0.52, -H * 0.48);

      const bg = sentryVfx.drawBackdrop(sentryCtx, t, earthDescend, solar, voidThreat * 0.72, 0.9);
      sentryVfx.drawGiantTenRings(sentryCtx, 640, 582, bg.earthEdgeY, 0.92, 0.4 + voidThreat * 0.5, t, { x: 325, y: 540 });
      sentryVfx.drawNamorWaves(sentryCtx, 640, 582, bg.earthEdgeY, 0.9, t);
      sentryVfx.drawIonosphereLightning(sentryCtx, 185, 534, 325, 540, bg.earthEdgeY, 0.92, t);

      window.SentryGame.drawMagnetoIon(sentryCtx, 185, 534, t, 0.95, voidThreat > 0.45);
      window.SentryGame.drawShangChi(sentryCtx, 325, 540, t, "channel", 0.55);
      window.SentryGame.drawNamor(sentryCtx, 640, 544, t, 0.95, 1.08);

      const senX = 640;
      const senY = 278 + Math.sin(t * 2.2) * 8 + voidThreat * 35;
      window.SentryGame.drawSentry(sentryCtx, senX, senY, t, {
        alpha: 1,
        scale: 1.28,
        pose: hoverSentry ? "solar" : "hold",
        solarPower: solar,
        voidLevel: voidThreat,
      });

      sentryVfx.drawParticlesAndEmbers(sentryCtx);

      // Sunlit Sanctum Parallel PiP below top-left badge showing live Gambit + Yelena vs Latverian Sorceress clash!
      sentryVfx.drawXavierSanctumPiP(
        sentryCtx,
        { x: 18, y: 112, w: 368, h: 204 },
        {
          alpha: 0.96,
          assassinProgress: 0.34 + 0.28 * (0.5 + 0.5 * Math.sin(t * 2.2)),
          xavierDead: false,
          shieldFlash: hoverSentry ? 0.55 * (0.5 + 0.5 * Math.sin(t * 8)) : 0,
          sorceressHurt: 0,
          clashJolt: hoverSentry ? 0.45 : 0.15,
          clashLock: true,
          heroesKnocked: 0,
          wave: 2,
          clashHits: 1,
          clashNeeded: 3,
          interactive: false,
          sentryX: senX,
          sentryY: senY - 36,
          linkBroken: voidThreat > 0.55,
        },
        t
      );

      sentryCtx.restore();
      sentryVfx.drawPostProcess(sentryCtx, voidThreat * 0.55, 0, 0);
      sentryCtx.restore();
    }

    function renderBg(dt) {
      bgCtx.clearRect(0, 0, bgW, bgH);

      const g1 = bgCtx.createRadialGradient(bgW * 0.16, bgH * 0.18, 20, bgW * 0.16, bgH * 0.18, bgW * 0.55);
      g1.addColorStop(0, "rgba(56, 189, 248, 0.12)");
      g1.addColorStop(1, "rgba(0, 0, 0, 0)");
      bgCtx.fillStyle = g1;
      bgCtx.fillRect(0, 0, bgW, bgH);

      const g2 = bgCtx.createRadialGradient(bgW * 0.84, bgH * 0.24, 20, bgW * 0.84, bgH * 0.24, bgW * 0.52);
      g2.addColorStop(0, "rgba(34, 197, 94, 0.11)");
      g2.addColorStop(0.55, "rgba(225, 29, 72, 0.07)");
      g2.addColorStop(1, "rgba(0, 0, 0, 0)");
      bgCtx.fillStyle = g2;
      bgCtx.fillRect(0, 0, bgW, bgH);

      for (const s of bgStars) {
        const a = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(t * 1.6 + s.p));
        bgCtx.fillStyle = `rgba(226, 232, 240, ${a})`;
        bgCtx.beginPath();
        bgCtx.arc(s.x * bgW, s.y * bgH, s.r, 0, Math.PI * 2);
        bgCtx.fill();
      }
      for (const e of bgEmbers) {
        e.y -= e.vy * dt;
        e.x += (e.vx + Math.sin(t + e.p) * 0.005) * dt;
        if (e.y < -0.04) { e.y = 1.04; e.x = Math.random(); }
        if (e.x < -0.04) e.x = 1.04;
        if (e.x > 1.04) e.x = -0.04;
        const a = 0.28 + 0.35 * Math.sin(t * 2.4 + e.p);
        bgCtx.fillStyle = `${e.tone}${Math.max(0.08, a)})`;
        bgCtx.beginPath();
        bgCtx.arc(e.x * bgW, e.y * bgH, e.r, 0, Math.PI * 2);
        bgCtx.fill();
      }
    }

    function frame(now) {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      t += dt;

      renderBg(dt);
      renderTobeyPreview(dt);
      renderCyclopsPreview(dt);
      renderSentryPreview(dt);

      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  });
})();
