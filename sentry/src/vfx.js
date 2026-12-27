/* ==========================================================================
   SENTRY: THE VOID FALL — High-Craft Movie-Accurate Twin-Earth Incursion VFX
   - Detailed Colliding Earth-828 & Ionosphere Emerald-Cyan Aurora Eddy Currents
   - Movie-Accurate Sky-Launched & Vertically Interlocking Colossal Ten Rings
     Cathedral Arches (matching movie clip 00:28-01:01!)
   - Central Sculptural Spiraling Ocean Maelstrom / Waterspout powered by Namor
   - Enlarged Professor X Sunlit Study PiP featuring GAMBIT + YELENA BELOVA vs
     Dr. Doom's Masked Crimson Assassin!
   - Wide Orbital Sentry Reveal Shot (Earth-616 & Earth-828 nearly touching with
     Sentry's blazing golden concentric aura erupting between them — Image 7!)
   - Dual Detailed Planetary Finales clearly annotated EARTH-616 × EARTH-828!
   ========================================================================== */

window.SentryGame = window.SentryGame || {};

(function (ns) {
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  class SentryVFX {
    constructor(W, H) {
      this.W = W;
      this.H = H;
      this.stars = [];
      this.embers = [];
      this.particles = [];
      this.shockwaves = [];
      this.collisionShards = [];

      for (let i = 0; i < 130; i++) {
        this.stars.push({
          x: Math.random() * W,
          y: Math.random() * H,
          r: rand(0.5, 1.9),
          a: rand(0.25, 0.92),
          tw: rand(0, 6.28),
        });
      }
      for (let i = 0; i < 92; i++) {
        this.collisionShards.push({
          a: rand(0, Math.PI * 2),
          sp: rand(120, 660),
          size: rand(3, 15),
          hue: i % 3 === 0 ? 198 : rand(14, 44),
          delay: rand(0, 0.2),
        });
      }
      this.resetDynamic();
    }

    resetDynamic() {
      this.particles = [];
      this.shockwaves = [];
      this.embers = [];
      for (let i = 0; i < 68; i++) {
        this.embers.push({
          x: rand(0, this.W), y: rand(0, this.H),
          vx: rand(-22, 22), vy: rand(-62, -16),
          size: rand(1.1, 3.2), alpha: rand(0.35, 0.9), hue: rand(24, 52), ph: rand(0, 6.28),
        });
      }
    }

    spawnSparks(x, y, count, color = "#fde047", sMin = 80, sMax = 360, lm = 0.65) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2, sp = rand(sMin, sMax);
        this.particles.push({
          kind: "spark", x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
          life: rand(lm * 0.4, lm), maxLife: lm, size: rand(1.6, 3.8), color, drag: 0.94, gravity: 140,
        });
      }
    }

    spawnVoidSmoke(x, y, count = 10) {
      for (let i = 0; i < count; i++) {
        this.particles.push({
          kind: "void", x: x + rand(-28, 28), y: y + rand(-36, 36),
          vx: rand(-65, 65), vy: rand(-90, 40),
          life: rand(0.55, 1.2), maxLife: 1.2, size: rand(12, 34), color: "#050208", drag: 0.96, gravity: -15,
        });
      }
    }

    spawnShockwave(x, y, maxR, color, lw = 5, dur = 0.6) {
      this.shockwaves.push({ x, y, r: 16, maxR, color, lineWidth: lw, t: 0, duration: dur });
    }

    update(dt, time) {
      for (const e of this.embers) {
        e.x += (e.vx + Math.sin(time * 2.2 + e.ph) * 16) * dt;
        e.y += e.vy * dt;
        if (e.y < -15) { e.y = this.H + 15; e.x = rand(0, this.W); }
        if (e.x < -20) e.x = this.W + 20;
        if (e.x > this.W + 20) e.x = -20;
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        if (p.life <= 0) { this.particles.splice(i, 1); continue; }
        const dm = Math.pow(p.drag || 0.94, dt * 60);
        p.vx *= dm;
        p.vy = p.vy * dm + (p.gravity || 0) * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }
      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const sw = this.shockwaves[i];
        sw.t += dt;
        if (sw.t >= sw.duration) { this.shockwaves.splice(i, 1); continue; }
        sw.r = lerp(16, sw.maxR, 1 - Math.pow(1 - sw.t / sw.duration, 3));
      }
    }

    // =========================================================================
    // LAYER 1: DESCENDING EARTH-828 + IONOSPHERE AURORA + COASTAL CLIFF & CENTRAL BAY
    // =========================================================================
    drawBackdrop(ctx, time, earthDescend = 0.42, solarGlow = 0, voidDark = 0, aurora = 0.5) {
      const { W, H } = this;

      // Sky gradient (stormy dusk amber-teal -> blazing solar -> suffocating Void)
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      if (voidDark > 0.3) {
        sky.addColorStop(0, "#050208");
        sky.addColorStop(0.5, "#150712");
        sky.addColorStop(1, "#08040b");
      } else {
        sky.addColorStop(0, "#070b14");
        sky.addColorStop(0.42, solarGlow > 0.35 ? "#382210" : "#151d2e");
        sky.addColorStop(0.75, "#1b2030");
        sky.addColorStop(1, "#050a14");
      }
      ctx.fillStyle = sky;
      ctx.fillRect(-80, -80, W + 160, H + 160);

      for (const s of this.stars) {
        if (s.y > H * 0.62) continue;
        ctx.fillStyle = `rgba(226, 232, 240, ${s.a * 0.52 * (0.65 + 0.35 * Math.sin(time * 2 + s.tw))})`;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
      }

      // DESCENDING COLLIDING EARTH-828 CURVING DOWN FROM TOP SKY!
      const planetR = W * 1.18;
      const lowestEdgeY = lerp(74, 395, clamp(earthDescend, 0, 1));
      const planetCY = lowestEdgeY - planetR;
      const planetCX = W * 0.5;

      ctx.save();
      const atm = ctx.createRadialGradient(planetCX, planetCY, planetR * 0.94, planetCX, planetCY, planetR * 1.1);
      atm.addColorStop(0, "rgba(234, 88, 12, 0)");
      atm.addColorStop(0.45, `rgba(249, 115, 22, ${0.74 * (1 - voidDark * 0.42)})`);
      atm.addColorStop(0.76, `rgba(220, 38, 38, ${0.32 * (1 - voidDark * 0.3)})`);
      atm.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = atm;
      ctx.beginPath(); ctx.arc(planetCX, planetCY, planetR * 1.1, 0, Math.PI * 2); ctx.fill();

      const bodyG = ctx.createLinearGradient(0, lowestEdgeY - 260, 0, lowestEdgeY);
      bodyG.addColorStop(0, "#3b1106");
      bodyG.addColorStop(0.52, "#9a3412");
      bodyG.addColorStop(0.86, "#ea580c");
      bodyG.addColorStop(1, "#fef08a");
      ctx.fillStyle = bodyG;
      ctx.beginPath(); ctx.arc(planetCX, planetCY, planetR, 0, Math.PI * 2); ctx.fill();

      // Atmospheric clouds / fiery re-entry eddies along underside of Earth-828
      ctx.save();
      ctx.beginPath(); ctx.arc(planetCX, planetCY, planetR, 0, Math.PI * 2); ctx.clip();
      ctx.strokeStyle = "rgba(255, 237, 213, 0.24)";
      ctx.lineWidth = 14;
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.arc(planetCX + Math.sin(time * 0.4 + i) * 35, planetCY, planetR - 22 - i * 30, Math.PI * 0.2, Math.PI * 0.8);
        ctx.stroke();
      }
      ctx.restore();

      ctx.strokeStyle = "rgba(254, 240, 138, 0.92)";
      ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.arc(planetCX, planetCY, planetR, Math.PI * 0.14, Math.PI * 0.86); ctx.stroke();
      ctx.restore();

      // MOVIE-ACCURATE EMERALD-TEAL & CYAN IONOSPHERE AURORA EDDY CURRENTS (Movie Clip 00:17-00:31!)
      if (aurora > 0.04 && voidDark < 0.65) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        for (let b = 0; b < 3; b++) {
          const ay = lowestEdgeY + 26 + b * 48;
          const ag = ctx.createLinearGradient(0, ay - 30, W, ay + 40);
          ag.addColorStop(0, "rgba(20, 184, 166, 0)");
          ag.addColorStop(0.28, `rgba(45, 212, 191, ${0.24 * aurora})`);
          ag.addColorStop(0.52, `rgba(56, 189, 248, ${0.32 * aurora})`);
          ag.addColorStop(0.76, `rgba(20, 184, 166, ${0.22 * aurora})`);
          ag.addColorStop(1, "rgba(20, 184, 166, 0)");
          ctx.strokeStyle = ag;
          ctx.lineWidth = 28 - b * 5;
          ctx.beginPath();
          for (let x = 0; x <= W; x += 48) {
            const wy = ay + Math.sin(x * 0.009 + time * 1.8 + b * 2.1) * 26;
            if (x === 0) ctx.moveTo(x, wy);
            else ctx.lineTo(x, wy);
          }
          ctx.stroke();
        }
        ctx.restore();
      }

      // Radiant Golden Solar Flare when Sentry is blazing
      if (solarGlow > 0.03) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const sg = ctx.createRadialGradient(W * 0.5, lowestEdgeY + 55, 18, W * 0.5, lowestEdgeY + 55, 520);
        sg.addColorStop(0, `rgba(255, 251, 235, ${0.76 * solarGlow})`);
        sg.addColorStop(0.35, `rgba(250, 204, 21, ${0.44 * solarGlow})`);
        sg.addColorStop(1, "rgba(249, 115, 22, 0)");
        ctx.fillStyle = sg;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }

      // Distant Mountain Silhouette across horizon (Movie Clip 00:32-00:35!)
      ctx.save();
      ctx.fillStyle = "#0b1120";
      ctx.beginPath();
      ctx.moveTo(-40, 585);
      ctx.lineTo(140, 515); ctx.lineTo(310, 540); ctx.lineTo(440, 570);
      ctx.lineTo(840, 574); ctx.lineTo(1010, 524); ctx.lineTo(1180, 504); ctx.lineTo(W + 40, 565);
      ctx.lineTo(W + 40, 620); ctx.lineTo(-40, 620);
      ctx.closePath(); ctx.fill();
      ctx.restore();

      // EXPANSIVE STORMY OCEAN BAY (Central + Right — so NAMOR stands DEAD-CENTER at x=640!)
      const seaY = 582;
      const seaG = ctx.createLinearGradient(0, seaY, 0, H);
      seaG.addColorStop(0, "#082f49");
      seaG.addColorStop(0.45, "#0c4a6e");
      seaG.addColorStop(1, "#020617");
      ctx.fillStyle = seaG;
      ctx.fillRect(-80, seaY, W + 160, H - seaY + 80);

      // Animated reflective ocean swells converging toward center vortex!
      ctx.save();
      ctx.strokeStyle = "rgba(56, 189, 248, 0.3)";
      ctx.lineWidth = 2;
      for (let r = 0; r < 5; r++) {
        const y = seaY + 16 + r * 24;
        ctx.beginPath();
        for (let x = 350; x <= W + 40; x += 36) {
          const wy = y + Math.sin(x * 0.025 + time * 3.8 + r) * 5;
          if (x === 350) ctx.moveTo(x, wy);
          else ctx.lineTo(x, wy);
        }
        ctx.stroke();
      }
      ctx.restore();

      // Left Rocky Cliff Promontory (Magneto x=185 & Shang-Chi x=325!)
      ctx.save();
      const cliffG = ctx.createLinearGradient(0, 558, 0, H);
      cliffG.addColorStop(0, "#1e293b");
      cliffG.addColorStop(0.4, "#0f172a");
      cliffG.addColorStop(1, "#020617");
      ctx.fillStyle = cliffG;
      ctx.beginPath();
      ctx.moveTo(-80, H + 40);
      ctx.lineTo(-80, 560);
      ctx.lineTo(368, 572);
      ctx.lineTo(422, 608);
      ctx.lineTo(468, H + 40);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(251, 146, 60, 0.38)";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-80, 560); ctx.lineTo(368, 572); ctx.lineTo(422, 608); ctx.stroke();

      // Damaged Quinjet hull on far-left shore
      ctx.fillStyle = "#111827";
      ctx.strokeStyle = "rgba(148, 163, 184, 0.35)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(16, 564); ctx.lineTo(50, 536); ctx.lineTo(132, 542); ctx.lineTo(154, 565); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = "rgba(56, 189, 248, 0.36)";
      ctx.fillRect(68, 546, 30, 6);
      ctx.restore();

      return { earthEdgeY: lowestEdgeY };
    }

    // =========================================================================
    // LAYER 2: MAGNETO IONOSPHERE EDDY CURRENTS (Emerald-Teal & Electric Violet!)
    // =========================================================================
    drawIonosphereLightning(ctx, magX, magY, shangX, shangY, earthEdgeY, intensity, time) {
      if (intensity <= 0.02) return;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      const ig = ctx.createRadialGradient(this.W * 0.5, earthEdgeY + 25, 20, this.W * 0.5, earthEdgeY + 25, 480);
      ig.addColorStop(0, `rgba(45, 212, 191, ${0.3 * intensity})`);
      ig.addColorStop(0.45, `rgba(192, 38, 211, ${0.24 * intensity})`);
      ig.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = ig;
      ctx.fillRect(0, 0, this.W, this.H);

      const bolts = [
        [magX + 26, magY - 52, magX + 125, earthEdgeY + 18],
        [magX + 125, earthEdgeY + 18, this.W * 0.5, earthEdgeY + 24],
        [magX + 24, magY - 38, shangX + 16, shangY - 40],
      ];
      bolts.forEach(([x1, y1, x2, y2], idx) => {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        for (let s = 1; s < 8; s++) {
          const t = s / 8;
          const jit = Math.sin(time * 34 + s * 2.7 + idx * 4) * 22 * intensity * Math.sin(t * Math.PI);
          ctx.lineTo(lerp(x1, x2, t) + jit, lerp(y1, y2, t) + jit * 0.45);
        }
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = idx === 2 ? `rgba(240, 171, 252, ${0.82 * intensity})` : `rgba(94, 234, 212, ${0.78 * intensity})`;
        ctx.lineWidth = idx === 2 ? 2.6 : 2.2;
        ctx.stroke();
      });
      ctx.restore();
    }

    // =========================================================================
    // LAYER 3: MOVIE-ACCURATE COLOSSAL VERTICAL INTERLOCKING TEN RINGS ARCHES!
    // (Matches Movie Clip 00:28-00:41 Sky Launch -> 00:46-01:01 Towering Vertical
    //  Interlocking Magnetic Cathedral Ribs converging around Namor's Vortex!)
    // =========================================================================
    drawGiantTenRings(ctx, centerX, seaY, earthEdgeY, expandP, strain, time, shangPos = { x: 325, y: 535 }) {
      if (expandP <= 0.02) return;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      const spanH = Math.max(120, seaY - earthEdgeY);
      const midY = (seaY + earthEdgeY) * 0.5 + 8;
      const shake = strain * Math.sin(time * 48) * 4.5;

      // Phase A (expandP 0..0.38): 10 blazing golden rings streaking upward from Shang-Chi into the clouds!
      if (expandP < 0.38) {
        const lp = clamp(expandP / 0.38, 0, 1);
        for (let i = 0; i < 10; i++) {
          const frac = i / 9;
          const tx = lerp(shangPos.x + 20, centerX + (frac - 0.5) * 620, lp);
          const ty = lerp(shangPos.y - 50, earthEdgeY + 55 + Math.sin(frac * Math.PI * 2) * 85, lp);
          const rad = lerp(12, 74, lp);
          ctx.strokeStyle = i % 2 === 0 ? `rgba(253, 224, 71, ${0.88 * lp})` : `rgba(94, 234, 212, ${0.78 * lp})`;
          ctx.lineWidth = 4.5;
          ctx.beginPath();
          ctx.ellipse(tx, ty, rad, rad * 0.44, Math.sin(time * 2 + i) * 0.5, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
        return;
      }

      // Phase B (expandP 0.38..1.0): TOWERING VERTICAL INTERLOCKING CATHEDRAL OF 10 GIANT RINGS!
      // Exact visual geometry from Movie Clip 00:46-00:49 & 00:55-01:01:
      // Sweeping symmetrical vertical rings arching outward left & right and pinching tight
      // down the central pillar cradling Namor's spiraling ocean waterspout!
      const p = clamp((expandP - 0.38) / 0.62, 0, 1);
      const archPairs = [
        // [lateralOffset, radiusX, radiusY, tilt, colorTone]
        [-255, 255, spanH * 0.54, -0.18, "teal"],
        [255, 255, spanH * 0.54, 0.18, "gold"],
        [-195, 205, spanH * 0.56, -0.12, "gold"],
        [195, 205, spanH * 0.56, 0.12, "teal"],
        [-138, 152, spanH * 0.58, -0.06, "teal"],
        [138, 152, spanH * 0.58, 0.06, "gold"],
        [-84, 102, spanH * 0.59, -0.02, "gold"],
        [84, 102, spanH * 0.59, 0.02, "teal"],
        [-38, 56, spanH * 0.60, 0.0, "white"],
        [38, 56, spanH * 0.60, 0.0, "white"],
      ];

      archPairs.forEach(([ox, rx, ry, tilt, tone], idx) => {
        const cx = centerX + ox * p + Math.sin(time * 2.4 + idx) * 6 + shake;
        const cy = midY + Math.cos(time * 2.1 + idx) * 4;
        const radX = Math.max(18, rx * p);
        const radY = Math.max(40, ry * p);

        // Outer luminous ionized aura (Teal-Cyan Ionosphere + Golden Ten Rings Fire!)
        ctx.strokeStyle =
          tone === "teal"
            ? `rgba(45, 212, 191, ${0.46 * p})`
            : tone === "white"
              ? `rgba(255, 251, 235, ${0.65 * p})`
              : `rgba(251, 146, 60, ${0.52 * p})`;
        ctx.lineWidth = (tone === "white" ? 13 : 11) * p;
        ctx.beginPath();
        ctx.ellipse(cx, cy, radX, radY, tilt, 0, Math.PI * 2);
        ctx.stroke();

        // Crisp glowing incandescent ring spine
        ctx.strokeStyle =
          tone === "teal"
            ? `rgba(204, 251, 241, ${0.88 * p})`
            : `rgba(254, 249, 195, ${0.95 * p})`;
        ctx.lineWidth = (tone === "white" ? 3.8 : 2.8) * p;
        ctx.stroke();

        // Racing ionized energy pulse bead orbiting along each giant vertical ring!
        const beadA = time * (2.6 + (idx % 3) * 0.45) * (idx % 2 === 0 ? 1 : -1) + idx * 0.7;
        const bx = cx + Math.cos(beadA) * radX;
        const by = cy + Math.sin(beadA) * radY;
        const bg = ctx.createRadialGradient(bx, by, 1, bx, by, 18 * p);
        bg.addColorStop(0, "rgba(255,255,255,0.95)");
        bg.addColorStop(0.5, tone === "teal" ? "rgba(45,212,191,0.55)" : "rgba(251,191,36,0.6)");
        bg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = bg;
        ctx.beginPath(); ctx.arc(bx, by, 18 * p, 0, Math.PI * 2); ctx.fill();
      });

      // Central convergence vertical pillar glow anchoring earth-to-sky pressure!
      const coreG = ctx.createLinearGradient(centerX, seaY, centerX, earthEdgeY);
      coreG.addColorStop(0, `rgba(45, 212, 191, ${0.26 * p})`);
      coreG.addColorStop(0.5, `rgba(254, 240, 138, ${0.46 * p})`);
      coreG.addColorStop(1, `rgba(255, 251, 235, ${0.62 * p})`);
      ctx.fillStyle = coreG;
      ctx.fillRect(centerX - 38 * p, earthEdgeY, 76 * p, spanH);

      ctx.restore();
    }

    // =========================================================================
    // LAYER 4: NAMOR'S COLOSSAL CENTRAL SPIRALING OCEAN MAELSTROM / WATERSPOUT!
    // (Matches Movie Clip 00:46-01:01 — Sculptural Hourglass Swirling Water Column
    //  Roaring Straight Up DEAD-CENTER Inside the Vertical Ten Rings!)
    // =========================================================================
    drawNamorWaves(ctx, centerX, seaY, earthEdgeY, power, time) {
      if (power <= 0.02) return;
      const p = clamp(power, 0, 1);
      const topY = lerp(seaY - 60, earthEdgeY + 8, p);
      const colH = Math.max(60, seaY - topY);

      ctx.save();

      // 1. Swirling Ocean Base Maelstrom Whirlpool Rings right beneath Namor!
      for (let r = 0; r < 3; r++) {
        const radX = (110 + r * 52 + Math.sin(time * 4 + r) * 8) * p;
        const radY = (20 + r * 9) * p;
        ctx.strokeStyle = `rgba(186, 230, 253, ${(0.58 - r * 0.14) * p})`;
        ctx.lineWidth = (4.5 - r) * p;
        ctx.beginPath();
        ctx.ellipse(centerX, seaY + 12 + r * 4, radX, radY, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 2. Sculpted Hourglass Ocean Waterspout Body (wide surging base -> tight spinning waist -> explosive mushroom crest!)
      const wg = ctx.createLinearGradient(centerX - 95, seaY, centerX + 95, topY);
      wg.addColorStop(0, `rgba(8, 51, 68, ${0.84 * p})`);
      wg.addColorStop(0.28, `rgba(14, 116, 144, ${0.78 * p})`);
      wg.addColorStop(0.55, `rgba(34, 211, 238, ${0.72 * p})`);
      wg.addColorStop(0.82, `rgba(165, 243, 252, ${0.82 * p})`);
      wg.addColorStop(1, `rgba(240, 249, 255, ${0.92 * p})`);
      ctx.fillStyle = wg;

      ctx.beginPath();
      const steps = 20;
      // Left curved vortex contour going UP
      for (let i = 0; i <= steps; i++) {
        const f = i / steps; // 0 = sea, 1 = sky crest
        const y = lerp(seaY + 16, topY, f);
        // Hourglass taper: wide base (92) -> cinched waist (44) -> flaring foaming crest (118)!
        const halfW = (92 * Math.pow(1 - f, 2.2) + 38 + 82 * Math.pow(f, 2.4)) * p;
        const sway = Math.sin(f * 7.5 - time * 9.5) * 10 * p;
        const px = centerX - halfW + sway;
        if (i === 0) ctx.moveTo(px, y);
        else ctx.lineTo(px, y);
      }
      // Billowing frothy crest top edge
      ctx.quadraticCurveTo(centerX, topY - 26 * p, centerX + 118 * p, topY);
      // Right curved vortex contour going DOWN
      for (let i = steps; i >= 0; i--) {
        const f = i / steps;
        const y = lerp(seaY + 16, topY, f);
        const halfW = (92 * Math.pow(1 - f, 2.2) + 38 + 82 * Math.pow(f, 2.4)) * p;
        const sway = Math.sin(f * 7.5 - time * 9.5 + 1.4) * 10 * p;
        ctx.lineTo(centerX + halfW + sway, y);
      }
      ctx.closePath();
      ctx.fill();

      // 3. Dynamic Helical Spiraling Upward Water Ribbons & Seafoam Bands!
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let s = 0; s < 5; s++) {
        ctx.beginPath();
        for (let i = 0; i <= 18; i++) {
          const f = i / 18;
          const y = lerp(seaY + 8, topY + 10, f);
          const halfW = (84 * Math.pow(1 - f, 2.1) + 32 + 72 * Math.pow(f, 2.3)) * p;
          const angle = f * Math.PI * 3.4 - time * 7.2 + s * (Math.PI * 0.4);
          const px = centerX + Math.sin(angle) * halfW * 0.85;
          if (i === 0) ctx.moveTo(px, y);
          else ctx.lineTo(px, y);
        }
        ctx.strokeStyle = s % 2 === 0 ? `rgba(224, 242, 254, ${0.62 * p})` : `rgba(45, 212, 191, ${0.48 * p})`;
        ctx.lineWidth = (3.4 - (s % 2)) * p;
        ctx.stroke();
      }

      // 4. Explosive Billowing White-Foam Plume Slamming Against Earth-828!
      for (let k = -2; k <= 2; k++) {
        const cx = centerX + k * 42 * p + Math.sin(time * 5 + k) * 8;
        const cy = topY + Math.abs(k) * 8 * p;
        const rad = (54 - Math.abs(k) * 8) * p;
        const fg = ctx.createRadialGradient(cx, cy, 4, cx, cy, rad);
        fg.addColorStop(0, `rgba(255, 255, 255, ${0.85 * p})`);
        fg.addColorStop(0.5, `rgba(186, 230, 253, ${0.48 * p})`);
        fg.addColorStop(1, "rgba(56, 189, 248, 0)");
        ctx.fillStyle = fg;
        ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();

      ctx.restore();
    }

    // =========================================================================
    // LAYER 5: PROFESSOR X SUNLIT SANCTUM PiP — TENSE WRESTLING DUEL!
    //   GAMBIT (Image 5) + YELENA BELOVA (Image 4) vs LATVERIAN MASKED SORCERESS
    //   (Image 1) guarding PROFESSOR X (Image 2) in his sunlit Venetian study!
    // =========================================================================
    drawXavierSanctumPiP(ctx, box, state, time) {
      if (state.alpha <= 0.02) return;
      const { x, y, w, h } = box;

      // Golden Telepathic Tether connecting Professor X's temple -> Sentry
      if (!state.xavierDead && !state.linkBroken) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = state.alpha * 0.78;
        const sx = x + w * 0.84, sy = y + h * 0.42;
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 3.2;
        ctx.setLineDash([10, 6]);
        ctx.lineDashOffset = -time * 65;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(lerp(sx, state.sentryX, 0.5), sy - 42, state.sentryX, state.sentryY);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      ctx.save();
      ctx.globalAlpha = state.alpha;

      // Micro combat shake inside PiP when weapons clash or combo bursts!
      const jolt = (state.clashJolt || 0) + (state.clashLock ? 0.25 : 0);
      const jx = jolt > 0 ? Math.sin(time * 75) * 3.5 * jolt : 0;
      const jy = jolt > 0 ? Math.cos(time * 68) * 2.5 * jolt : 0;
      ctx.translate(jx, jy);

      const danger = state.assassinProgress > 0.32 && !state.xavierDead;
      ctx.fillStyle = "#160d09";
      ctx.strokeStyle = state.xavierDead ? "#ef4444" : state.clashLock ? "#e879f9" : danger ? "#4ade80" : "#facc15";
      ctx.lineWidth = danger || state.clashLock ? 3.2 : 2.2;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 12);
      ctx.fill();
      ctx.stroke();

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(x + 2, y + 2, w - 4, h - 4, 10);
      ctx.clip();

      // Rich backlit mansion study interior (Mahogany walls + Sunlit Venetian blinds + Floor)
      const roomG = ctx.createLinearGradient(x, y, x + w, y + h);
      roomG.addColorStop(0, "#140e18");
      roomG.addColorStop(0.5, state.xavierDead ? "#2b090e" : "#3a2214");
      roomG.addColorStop(1, state.xavierDead ? "#120406" : "#6b3410");
      ctx.fillStyle = roomG;
      ctx.fillRect(x, y, w, h);

      // Sunlit tall Venetian-blinds windows behind Professor X!
      const winX = x + w * 0.64, winY = y + 22, winW = w * 0.32, winH = h * 0.64;
      ctx.fillStyle = state.xavierDead ? "rgba(185, 28, 28, 0.35)" : "rgba(254, 240, 138, 0.44)";
      ctx.fillRect(winX, winY, winW, winH);
      ctx.fillStyle = "rgba(24, 14, 10, 0.66)";
      for (let by = winY; by < winY + winH; by += 8) ctx.fillRect(winX, by, winW, 3);
      // Warm volumetric sunlight shafts slanting across the study floor
      if (!state.xavierDead) {
        const sunG = ctx.createLinearGradient(winX, winY, x + w * 0.28, y + h);
        sunG.addColorStop(0, "rgba(254, 240, 138, 0.22)");
        sunG.addColorStop(1, "rgba(254, 240, 138, 0)");
        ctx.fillStyle = sunG;
        ctx.beginPath();
        ctx.moveTo(winX, winY); ctx.lineTo(winX + winW, winY + winH);
        ctx.lineTo(x + w * 0.24, y + h); ctx.lineTo(x + w * 0.12, y + h * 0.65);
        ctx.closePath(); ctx.fill();
      }
      // Polished hardwood study floor
      ctx.fillStyle = "rgba(18, 10, 8, 0.72)";
      ctx.fillRect(x, y + h * 0.84, w, h * 0.16);

      // 1. PROFESSOR X (Patrick Stewart in metallic X-Men wheelchair — Ref Image 2!)
      const px = x + w * 0.84, py = y + h * 0.72;
      if (ns.drawProfessorX) {
        ns.drawProfessorX(ctx, px, py, time, state.xavierDead, 0.82);
      }

      // 2. INTENSE WRESTLING / CLASH CHOREOGRAPHY: GAMBIT + YELENA vs LATVERIAN SORCERESS!
      const ap = clamp(state.assassinProgress || 0, 0, 1);
      const shield = clamp(state.shieldFlash || 0, 0, 1);
      const hurt = clamp(state.sorceressHurt || 0, 0, 1);
      const knocked = clamp(state.heroesKnocked || (ap > 0.76 ? (ap - 0.76) / 0.24 : 0), 0, 1);

      // Dynamic physical jostling positions — Sorceress pushes right while Gambit & Yelena wrestle her back!
      const wrestleOsc = ap > 0.08 && knocked < 0.5 ? Math.sin(time * 16) * 7 : 0;
      const sorcX = lerp(x + w * 0.18, px - 42, ap) - hurt * 24 + wrestleOsc * 0.65;
      const sorcY = y + h * 0.68;

      // Gambit & Yelena dynamically press right up against the Sorceress during weapon-locks!
      const inMelee = ap > 0.06 && knocked < 0.65;
      const gBaseX = inMelee ? clamp(sorcX + 46, x + w * 0.34, px - 74) : x + w * 0.26;
      const yBaseX = inMelee ? clamp(sorcX + 26, x + w * 0.24, px - 92) : x + w * 0.42;
      const atkDrive = clamp(shield * 1.1 + (inMelee ? 0.45 + 0.35 * Math.sin(time * 14) : 0), 0, 1);

      // Draw Latverian Masked Sorceress (Ref Image 1 — Gold Pleated Robes + Chrome Mask + Emerald Magic!)
      if (ap > 0.03 && ns.drawLatverianSorceress) {
        ns.drawLatverianSorceress(ctx, sorcX, sorcY, time, {
          scale: 0.84,
          lunge: ap > 0.6 ? 1 : 0.4,
          clash: inMelee ? 1 : 0.25,
          casting: 0.75 + ap * 0.4,
          hurt: hurt > 0.15,
        });
      }

      // Draw Gambit (flanking with glowing Magenta Bo Staff & flying kinetic cards!)
      if (ns.drawGambit) {
        ctx.save();
        // Flip Gambit to face left toward the intruding Sorceress when she is to his left!
        const faceLeft = ap > 0.04 && sorcX < gBaseX;
        if (faceLeft) {
          ctx.translate(gBaseX, y + h * 0.71);
          ctx.scale(-1, 1);
          ns.drawGambit(ctx, 0, 0, time, atkDrive, 0.76, knocked);
        } else {
          ns.drawGambit(ctx, gBaseX, y + h * 0.71, time, atkDrive, 0.76, knocked);
        }
        ctx.restore();
      }

      // Draw Yelena Belova (low agile vault slashing Dual Electric Cyan Batons!)
      if (ns.drawYelena) {
        ctx.save();
        const faceLeft = ap > 0.04 && sorcX < yBaseX;
        if (faceLeft) {
          ctx.translate(yBaseX, y + h * 0.74);
          ctx.scale(-1, 1);
          ns.drawYelena(ctx, 0, 0, time, atkDrive, 0.72, knocked);
        } else {
          ns.drawYelena(ctx, yBaseX, y + h * 0.74, time, atkDrive, 0.72, knocked);
        }
        ctx.restore();
      }

      // 3. VISCERAL TRI-COLOR WEAPON-LOCK WRESTLING SPARKS (Magenta × Electric Cyan × Latverian Emerald!)
      if (inMelee) {
        const cx = lerp(sorcX, (gBaseX + yBaseX) * 0.5, 0.5);
        const cy = y + h * 0.58 + Math.sin(time * 22) * 5;
        ctx.save();
        ctx.globalCompositeOperation = "lighter";

        // Pulsing clash starburst core right where Bo Staff + Shock Batons collide with Emerald Hex Shield!
        const clashR = (20 + Math.sin(time * 32) * 6) * (state.clashLock ? 1.55 : 1.0);
        const cg = ctx.createRadialGradient(cx, cy, 2, cx, cy, clashR * 1.5);
        cg.addColorStop(0, "rgba(255,255,255,0.95)");
        cg.addColorStop(0.32, "rgba(232, 121, 249, 0.78)");
        cg.addColorStop(0.62, "rgba(56, 189, 248, 0.55)");
        cg.addColorStop(0.85, "rgba(74, 222, 128, 0.42)");
        cg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = cg;
        ctx.beginPath(); ctx.arc(cx, cy, clashR * 1.5, 0, Math.PI * 2); ctx.fill();

        // Jagged tri-color melee clash lightning arcs!
        const colors = ["#f0abfc", "#38bdf8", "#4ade80"];
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2 + time * 11;
          const len = clashR * (0.85 + 0.45 * Math.sin(time * 28 + k * 2));
          ctx.strokeStyle = colors[k % 3];
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + Math.cos(a + 0.18) * len * 0.55, cy + Math.sin(a + 0.18) * len * 0.55);
          ctx.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 4. EMERALD NOVA BREACH SHOCKWAVE (When Sorceress blasts Gambit & Yelena back!)
      if (knocked > 0.08 && knocked < 0.85) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.strokeStyle = `rgba(74, 222, 128, ${(1 - knocked) * 0.9})`;
        ctx.lineWidth = 6 * (1 - knocked * 0.5);
        ctx.beginPath(); ctx.arc(sorcX, sorcY - 12, 22 + knocked * 95, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }

      // 5. GAMBIT × YELENA SYNCHRONIZED X-SLASH COUNTER-STRIKE FLASH!
      if (shield > 0.02) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        // Dramatic Magenta & Cyan diagonal X-slash right across the Sorceress!
        ctx.strokeStyle = `rgba(232, 121, 249, ${shield * 0.95})`;
        ctx.lineWidth = 7 * shield;
        ctx.beginPath(); ctx.moveTo(sorcX - 38, sorcY - 46); ctx.lineTo(sorcX + 38, sorcY + 22); ctx.stroke();
        ctx.strokeStyle = `rgba(56, 189, 248, ${shield * 0.95})`;
        ctx.lineWidth = 7 * shield;
        ctx.beginPath(); ctx.moveTo(sorcX + 38, sorcY - 46); ctx.lineTo(sorcX - 38, sorcY + 22); ctx.stroke();

        const fg = ctx.createLinearGradient(x, y, x + w, y + h);
        fg.addColorStop(0, `rgba(217, 70, 239, ${shield * 0.36})`);
        fg.addColorStop(0.5, `rgba(56, 189, 248, ${shield * 0.36})`);
        fg.addColorStop(1, `rgba(254, 240, 138, ${shield * 0.22})`);
        ctx.fillStyle = fg;
        ctx.fillRect(x, y, w, h);
        ctx.restore();
      }

      // Action Mode Target Reticle & Live Clash Progress Bar at bottom of PiP!
      if (state.interactive && !state.xavierDead && ap > 0.04) {
        ctx.strokeStyle = state.clashLock ? "#f0abfc" : "#facc15";
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(sorcX, sorcY - 16, 26 + Math.sin(time * 18) * 3.5, 0, Math.PI * 2); ctx.stroke();

        // Bottom Clash Tension / Guard Bar inside PiP!
        const barX = x + 10, barY = y + h - 22, barW = w - 20, barH = 14;
        ctx.fillStyle = "rgba(8, 5, 14, 0.88)";
        ctx.beginPath(); ctx.roundRect(barX, barY, barW, barH, 6); ctx.fill();
        const hits = state.clashHits || 0;
        const needed = state.clashNeeded || 2;
        const fillW = (barW - 4) * clamp(hits / needed, 0, 1);
        const bg = ctx.createLinearGradient(barX, barY, barX + barW, barY);
        bg.addColorStop(0, "#d946ef"); bg.addColorStop(0.5, "#38bdf8"); bg.addColorStop(1, "#facc15");
        ctx.fillStyle = bg;
        ctx.beginPath(); ctx.roundRect(barX + 2, barY + 2, Math.max(4, fillW), barH - 4, 4); ctx.fill();
        ctx.font = '800 9px ui-monospace, monospace';
        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(
          state.clashLock
            ? `⚔ WEAPON LOCK! MASH [E] / CLICK (${hits}/${needed})`
            : `⚡ WAVE ${state.wave || 1}/3 • BREAK SORCERESS GUARD (${hits}/${needed})`,
          barX + barW * 0.5, barY + barH * 0.5 + 0.5
        );
      }

      // Header strip inside Sanctum PiP
      ctx.fillStyle = "rgba(8, 5, 14, 0.84)";
      ctx.fillRect(x, y, w, 22);
      ctx.font = '800 9.5px ui-monospace, monospace';
      ctx.fillStyle = state.xavierDead ? "#f87171" : state.clashLock ? "#f0abfc" : danger ? "#4ade80" : "#fde047";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(
        state.xavierDead
          ? "✖ PROF. X FALLEN • LATVERIAN BREACH"
          : state.clashLock
            ? "⚔ GRAPPLE CLASH! GAMBIT & YELENA vs SORCERESS"
            : danger
              ? "⚠ LATVERIAN SORCERESS • CLICK / [E]!"
              : "● GAMBIT & YELENA • GUARDING PROF. X",
        x + 9, y + 11
      );

      ctx.restore();
      ctx.restore();
    }

    // =========================================================================
    // LAYER 6: ACTION MODE SYNERGY TIMING RING (Stage 1)
    // =========================================================================
    drawSynergyRing(ctx, cx, cy, phaseVal, hitsDone, time) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.strokeStyle = "rgba(250, 204, 21, 0.48)";
      ctx.lineWidth = 14;
      ctx.beginPath(); ctx.arc(0, 0, 74, 0, Math.PI * 2); ctx.stroke();

      const r = lerp(148, 36, phaseVal);
      const inSweet = r >= 58 && r <= 90;
      ctx.strokeStyle = inSweet ? "#fef08a" : "#2dd4bf";
      ctx.lineWidth = inSweet ? 6 : 3.5;
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();

      ctx.font = '800 12px ui-monospace, monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = inSweet ? "#fef08a" : "#f8fafc";
      ctx.fillText(`SYNC ${hitsDone}/3`, 0, 0);
      ctx.restore();
    }

    // =========================================================================
    // SHARED HELPER: DETAILED TEXTURED PLANET (EARTH-616 BLUE vs EARTH-828 AMBER!)
    // =========================================================================
    _drawDetailedEarth(ctx, cx, cy, R, variant, time) {
      ctx.save();
      const is616 = variant === "616";

      // Atmospheric halo
      const halo = ctx.createRadialGradient(cx, cy, R * 0.9, cx, cy, R * 1.18);
      if (is616) {
        halo.addColorStop(0, "rgba(56, 189, 248, 0.58)");
        halo.addColorStop(0.55, "rgba(37, 99, 235, 0.22)");
        halo.addColorStop(1, "rgba(0,0,0,0)");
      } else {
        halo.addColorStop(0, "rgba(251, 146, 60, 0.65)");
        halo.addColorStop(0.55, "rgba(220, 38, 38, 0.24)");
        halo.addColorStop(1, "rgba(0,0,0,0)");
      }
      ctx.fillStyle = halo;
      ctx.beginPath(); ctx.arc(cx, cy, R * 1.18, 0, Math.PI * 2); ctx.fill();

      // Base sphere gradient
      const lx = is616 ? cx - R * 0.28 : cx + R * 0.28;
      const g = ctx.createRadialGradient(lx, cy - R * 0.28, R * 0.12, cx, cy, R);
      if (is616) {
        g.addColorStop(0, "#38bdf8");
        g.addColorStop(0.45, "#1d4ed8");
        g.addColorStop(0.84, "#0f172a");
        g.addColorStop(1, "#020617");
      } else {
        g.addColorStop(0, "#fdba74");
        g.addColorStop(0.42, "#ea580c");
        g.addColorStop(0.82, "#7c2d12");
        g.addColorStop(1, "#1c0704");
      }
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();

      // Clipped procedural continents & atmospheric swirl clouds
      ctx.save();
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
      const drift = (time * 8) % (R * 2);

      // Continents
      ctx.fillStyle = is616 ? "rgba(34, 197, 94, 0.34)" : "rgba(254, 215, 170, 0.26)";
      const blobs = is616
        ? [[-0.36, -0.26, 0.38, 0.22], [0.16, -0.1, 0.32, 0.28], [-0.14, 0.32, 0.42, 0.2]]
        : [[-0.22, -0.3, 0.4, 0.24], [0.28, 0.14, 0.36, 0.26], [-0.34, 0.24, 0.3, 0.22]];
      for (const [bx, by, rx, ry] of blobs) {
        ctx.beginPath();
        ctx.ellipse(cx + bx * R + Math.sin(time * 0.25) * 6, cy + by * R, rx * R, ry * R, 0.35, 0, Math.PI * 2);
        ctx.fill();
      }

      // Swirling cloud ribbons
      ctx.strokeStyle = is616 ? "rgba(241, 245, 249, 0.32)" : "rgba(255, 237, 213, 0.32)";
      ctx.lineWidth = R * 0.08;
      ctx.lineCap = "round";
      for (let c = -2; c <= 2; c++) {
        ctx.beginPath();
        ctx.arc(cx + (c % 2 === 0 ? drift * 0.12 : -drift * 0.1), cy + c * R * 0.28, R * 0.75, 0.2, Math.PI - 0.2);
        ctx.stroke();
      }
      ctx.restore();

      // Crisp luminous atmospheric limb rim
      ctx.strokeStyle = is616 ? "rgba(186, 230, 253, 0.85)" : "rgba(254, 215, 170, 0.88)";
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }

    _drawEarthTag(ctx, x, y, text, tone) {
      ctx.save();
      ctx.font = '900 13.5px ui-monospace, monospace';
      const tw = ctx.measureText(text).width + 22;
      ctx.fillStyle = "rgba(6, 10, 22, 0.86)";
      ctx.strokeStyle = tone === "616" ? "#38bdf8" : tone === "828" ? "#fb923c" : "#facc15";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(x - tw * 0.5, y - 14, tw, 28, 999);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = tone === "616" ? "#bae6fd" : tone === "828" ? "#fed7aa" : "#fef08a";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, x, y + 0.5);
      ctx.restore();
    }

    // =========================================================================
    // LAYER 7: WIDE ORBITAL SENTRY REVEAL SHOT (Matched Directly to Image 7!)
    // Two colliding Earths (Earth-616 & Earth-828) nearly touching in deep space
    // -> Blazing Golden Concentric Solar Aura & Sentry erupting RIGHT BETWEEN THEM!
    // =========================================================================
    drawOrbitalSentryReveal(ctx, progress, time) {
      const { W, H } = this;
      const p = clamp(progress, 0, 1);
      ctx.save();

      ctx.fillStyle = "#020309";
      ctx.fillRect(-80, -80, W + 160, H + 160);
      for (const s of this.stars) {
        ctx.fillStyle = `rgba(226, 232, 240, ${s.a * 0.72 * (0.7 + 0.3 * Math.sin(time * 2 + s.tw))})`;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
      }

      // Dramatic giant close spheres almost colliding -> pushed open slightly as Sentry flares!
      const R = 215;
      const auraEase = clamp((p - 0.18) / 0.82, 0, 1);
      const sep = lerp(10, 56, 1 - Math.pow(1 - auraEase, 2.5));
      const e616X = W * 0.5 - R - sep;
      const e828X = W * 0.5 + R + sep;
      const cy = H * 0.51;

      this._drawDetailedEarth(ctx, e616X, cy, R, "616", time);
      this._drawDetailedEarth(ctx, e828X, cy, R, "828", time);

      // Fiery atmospheric friction plasma tearing between the two nearly-touching worlds!
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const midX = W * 0.5;
      const flare = 0.25 + 0.75 * auraEase;
      const pulse = 1 + 0.08 * Math.sin(time * 16);

      // Blinding Volumetric Golden Aura Clouds & Sunburst Rays erupting right between Earth-616 & Earth-828 (Image 7!)
      const bgGlow = ctx.createRadialGradient(midX, cy, 8, midX, cy, 380 * flare * pulse);
      bgGlow.addColorStop(0, "rgba(255, 255, 255, 1)");
      bgGlow.addColorStop(0.18, `rgba(254, 249, 195, ${0.96 * flare})`);
      bgGlow.addColorStop(0.44, `rgba(250, 204, 21, ${0.64 * flare})`);
      bgGlow.addColorStop(0.72, `rgba(234, 88, 12, ${0.28 * flare})`);
      bgGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = bgGlow;
      ctx.beginPath(); ctx.arc(midX, cy, 380 * flare * pulse, 0, Math.PI * 2); ctx.fill();

      // Glowing concentric golden solar aura shock-rings expanding outward around Sentry (Image 7!)
      if (auraEase > 0.05) {
        for (let i = 0; i < 4; i++) {
          const rr = 42 + ((time * 95 + i * 52) % 210) * auraEase;
          const alpha = (1 - (rr - 42) / 210) * 0.72 * auraEase;
          ctx.strokeStyle = `rgba(254, 240, 138, ${Math.max(0, alpha)})`;
          ctx.lineWidth = 4.2;
          ctx.beginPath(); ctx.arc(midX, cy, rr, 0, Math.PI * 2); ctx.stroke();
        }
        // Horizontal & vertical solar flare cross beams bracing against both planets!
        ctx.fillStyle = `rgba(255, 251, 235, ${0.88 * auraEase})`;
        ctx.beginPath(); ctx.ellipse(midX, cy, 240 * auraEase * pulse, 22, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(midX, cy, 24, 260 * auraEase * pulse, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();

      // Radiant Sentry silhouette hovering incandescently right in the gap between both Earths!
      if (auraEase > 0.1 && ns.drawSentry) {
        ns.drawSentry(ctx, midX, cy + 8, time, {
          alpha: clamp((auraEase - 0.1) * 2.5, 0, 1),
          scale: lerp(0.55, 0.92, auraEase),
          pose: "solar",
          solarPower: 1.0,
          voidLevel: 0,
        });
      }

      // Crisp orbital labels annotating EARTH-616 ⇄ SENTRY ⇄ EARTH-828!
      this._drawEarthTag(ctx, e616X, cy + R + 32, "EARTH-616", "616");
      this._drawEarthTag(ctx, e828X, cy + R + 32, "EARTH-828", "828");
      if (auraEase > 0.15) {
        this._drawEarthTag(ctx, midX, cy - R - 18, "★ SENTRY (BOB) • SOLAR AURA ★", "sentry");
      }

      ctx.restore();
    }

    // =========================================================================
    // LAYER 8A: CANON ORBITAL FINALE — EARTH-616 × EARTH-828 COLLISION! (Image 6!)
    // =========================================================================
    drawTwinEarthCollision(ctx, progress, time) {
      const { W, H } = this;
      const p = clamp(progress, 0, 1);
      ctx.save();
      ctx.fillStyle = "#020308";
      ctx.fillRect(-80, -80, W + 160, H + 160);
      for (const s of this.stars) {
        ctx.fillStyle = `rgba(226,232,240,${s.a * 0.68})`;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
      }

      const R = 178;
      const impactP = clamp(p / 0.45, 0, 1);
      const blastP = clamp((p - 0.40) / 0.60, 0, 1);
      const e616X = lerp(W * 0.27, W * 0.44, Math.pow(impactP, 1.7));
      const e828X = lerp(W * 0.73, W * 0.56, Math.pow(impactP, 1.7));
      const cy = H * 0.51;

      if (blastP < 0.72) {
        ctx.save();
        ctx.globalAlpha = 1 - Math.pow(blastP / 0.72, 2);
        this._drawDetailedEarth(ctx, e616X, cy, R, "616", time);
        this._drawDetailedEarth(ctx, e828X, cy, R, "828", time);
        ctx.restore();
      }

      // Clear Orbital Annotations identifying EARTH-616 & EARTH-828! (Image 6 request!)
      if (blastP < 0.85) {
        ctx.save();
        ctx.globalAlpha = clamp(1 - blastP * 0.9, 0.18, 1);
        this._drawEarthTag(ctx, e616X, cy + R + 32, "EARTH-616", "616");
        this._drawEarthTag(ctx, e828X, cy + R + 32, "EARTH-828", "828");
        this._drawEarthTag(ctx, W * 0.5, cy - R - 28, "⚠ INCURSION: EARTH-616 × EARTH-828", "828");
        ctx.restore();
      }

      // Cataclysmic Collision Supernova!
      if (blastP > 0.01) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const fireR = lerp(45, 780, 1 - Math.pow(1 - blastP, 2.3));
        const cg = ctx.createRadialGradient(W * 0.5, cy, 18, W * 0.5, cy, fireR);
        cg.addColorStop(0, "rgba(255,255,255,1)");
        cg.addColorStop(0.24, "rgba(254,240,138,0.94)");
        cg.addColorStop(0.52, "rgba(249,115,22,0.72)");
        cg.addColorStop(0.8, "rgba(185,28,28,0.34)");
        cg.addColorStop(1, "rgba(2,3,8,0)");
        ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(W * 0.5, cy, fireR, 0, Math.PI * 2); ctx.fill();

        ctx.strokeStyle = `rgba(255,247,237,${(1 - blastP) * 0.9})`;
        ctx.lineWidth = 12 * (1 - blastP * 0.6);
        ctx.beginPath(); ctx.arc(W * 0.5, cy, fireR * 0.85, 0, Math.PI * 2); ctx.stroke();

        for (const sh of this.collisionShards) {
          const sp = clamp((blastP - sh.delay) / (1 - sh.delay), 0, 1);
          if (sp <= 0.01) continue;
          const d = sp * sh.sp;
          const sx = W * 0.5 + Math.cos(sh.a) * d, sy = cy + Math.sin(sh.a) * d;
          ctx.strokeStyle = `hsla(${sh.hue}, 96%, 68%, ${(1 - sp * 0.45) * 0.85})`;
          ctx.lineWidth = sh.size * (1 - sp * 0.45);
          ctx.lineCap = "round";
          ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx - Math.cos(sh.a) * Math.min(d, 85 * sp), sy - Math.sin(sh.a) * Math.min(d, 85 * sp)); ctx.stroke();
        }
        ctx.restore();
      }
      ctx.restore();
    }

    // =========================================================================
    // LAYER 8B: WHAT IF GOOD ENDING — SENTRY SEPARATES EARTH-616 & EARTH-828!
    // =========================================================================
    drawSolarEruptionOrbital(ctx, progress, time) {
      const { W, H } = this;
      const p = clamp(progress, 0, 1);
      ctx.save();
      ctx.fillStyle = "#03060f";
      ctx.fillRect(-80, -80, W + 160, H + 160);
      for (const s of this.stars) {
        ctx.fillStyle = `rgba(226,232,240,${s.a * 0.7})`;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
      }

      const R = 182;
      const pushEase = 1 - Math.pow(1 - p, 2.4);
      const e616X = lerp(W * 0.34, W * 0.23, pushEase);
      const e828X = lerp(W * 0.66, W * 0.80, pushEase);
      const cy = H * 0.51;

      this._drawDetailedEarth(ctx, e616X, cy, R, "616", time);
      this._drawDetailedEarth(ctx, e828X, cy, R, "828", time);

      // Blinding Golden Cruciform Solar Eruption + Concentric Rings!
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const starX = lerp(e616X, e828X, 0.5);
      const pulse = 1 + 0.08 * Math.sin(time * 16);
      const starGlow = ctx.createRadialGradient(starX, cy, 10, starX, cy, 310 * pulse);
      starGlow.addColorStop(0, "rgba(255,255,255,1)");
      starGlow.addColorStop(0.28, "rgba(254,240,138,0.95)");
      starGlow.addColorStop(0.62, "rgba(245,158,11,0.46)");
      starGlow.addColorStop(1, "rgba(245,158,11,0)");
      ctx.fillStyle = starGlow; ctx.beginPath(); ctx.arc(starX, cy, 310 * pulse, 0, Math.PI * 2); ctx.fill();

      const hLen = lerp(165, 440, pushEase) * pulse;
      const vLen = lerp(180, 320, pushEase) * pulse;
      ctx.fillStyle = "rgba(255,251,235,0.92)";
      ctx.beginPath(); ctx.ellipse(starX, cy, hLen, 36 * pulse, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(starX, cy, 42 * pulse, vLen, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // Crisp orbital tags for EARTH-616 & EARTH-828!
      this._drawEarthTag(ctx, e616X, cy + R + 32, "EARTH-616 (SAVED)", "616");
      this._drawEarthTag(ctx, e828X, cy + R + 32, "EARTH-828 (PUSHED BACK)", "828");
      this._drawEarthTag(ctx, starX, cy - R - 26, "★ SENTRY SOLAR ERUPTION ★", "sentry");
      ctx.restore();
    }

    drawParticlesAndEmbers(ctx) {
      ctx.save();
      for (const p of this.particles) {
        const f = clamp(p.life / p.maxLife, 0, 1);
        if (p.kind === "void") {
          ctx.globalCompositeOperation = "source-over";
          ctx.fillStyle = `rgba(5, 2, 10, ${f * 0.85})`;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (1.2 - f * 0.3), 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.globalCompositeOperation = "lighter";
          ctx.strokeStyle = p.color;
          ctx.globalAlpha = f;
          ctx.lineWidth = p.size * 0.8;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.03, p.y - p.vy * 0.03); ctx.stroke();
        }
      }
      ctx.globalCompositeOperation = "lighter";
      for (const e of this.embers) {
        ctx.fillStyle = `hsla(${e.hue},96%,64%,${e.alpha})`;
        ctx.beginPath(); ctx.arc(e.x, e.y, e.size, 0, Math.PI * 2); ctx.fill();
      }
      for (const sw of this.shockwaves) {
        const p = sw.t / sw.duration;
        ctx.strokeStyle = sw.color; ctx.globalAlpha = (1 - p) * (1 - p); ctx.lineWidth = sw.lineWidth * (1 - p * 0.6);
        ctx.beginPath(); ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
    }

    drawPostProcess(ctx, voidVeil, solarFlash, letterbox) {
      const { W, H } = this;
      if (voidVeil > 0.02) {
        const vg = ctx.createRadialGradient(W * 0.5, H * 0.5, H * 0.14, W * 0.5, H * 0.5, W * 0.65);
        vg.addColorStop(0, "rgba(0,0,0,0)");
        vg.addColorStop(0.7, `rgba(12, 2, 14, ${0.55 * voidVeil})`);
        vg.addColorStop(1, `rgba(2, 0, 5, ${0.92 * voidVeil})`);
        ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
      }
      if (solarFlash > 0.01) {
        ctx.fillStyle = `rgba(255, 251, 235, ${clamp(solarFlash, 0, 1)})`;
        ctx.fillRect(0, 0, W, H);
      }
      const vig = ctx.createRadialGradient(W * 0.5, H * 0.5, H * 0.34, W * 0.5, H * 0.5, W * 0.68);
      vig.addColorStop(0, "rgba(0,0,0,0)"); vig.addColorStop(1, "rgba(2,2,8,0.56)");
      ctx.fillStyle = vig; ctx.fillRect(0, 0, W, H);
      if (letterbox > 0.01) {
        const b = 30 * letterbox;
        ctx.fillStyle = "#020106"; ctx.fillRect(0, 0, W, b); ctx.fillRect(0, H - b, W, b);
      }
    }
  }

  ns.SentryVFX = SentryVFX;
})(window.SentryGame);
