/* ==========================================================================
   CYCLOPS: THE LAST COMMAND — VFX, Apocalyptic Battlefield & Planetary Finale
   - Cracked Incursion Sky & Doom Emerald Mist
   - Scorched Volcanic Battlefield with Glowing Molten Fissures
   - X-Jet / Blackbird Stealth Evacuation Craft with Twin Cyan Afterburners
   - Concentrated Ruby-Quartz Visor Blast & Sky-Splitting UNLEASHED Optic Cone
   - Final Rest Eyes-Closed Vignette (Movie 00:41)
   - Orbital Planet-Cracking Supernova (Movie 00:42-00:45)
   ========================================================================== */

window.CyclopsGame = window.CyclopsGame || {};

(function (ns) {
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  class CyclopsVFX {
    constructor(W, H) {
      this.W = W;
      this.H = H;
      this.stars = [];
      this.embers = [];
      this.ash = [];
      this.particles = [];
      this.shockwaves = [];
      this.jetTrail = [];
      this.planetCracks = [];
      this.planetBurstShards = [];

      this._initStatic();
      this.resetDynamic();
    }

    _initStatic() {
      for (let i = 0; i < 110; i++) {
        this.stars.push({
          x: Math.random() * this.W,
          y: Math.random() * this.H,
          r: rand(0.5, 1.8),
          a: rand(0.25, 0.9),
          tw: rand(0, Math.PI * 2),
        });
      }

      // Deterministic jagged mountains / ruined silhouette ridges
      this.ridgeFar = [];
      this.ridgeNear = [];
      for (let x = -40; x <= this.W + 80; x += 64) {
        this.ridgeFar.push({ x, y: 505 + Math.sin(x * 0.008) * 58 + Math.cos(x * 0.023) * 26 });
        this.ridgeNear.push({ x, y: 545 + Math.sin(x * 0.011 + 1.4) * 34 + Math.cos(x * 0.031) * 18 });
      }

      // Glowing magma fissures across the scorched ground
      this.groundFissures = [
        [{ x: 110, y: 632 }, { x: 245, y: 618 }, { x: 380, y: 642 }, { x: 520, y: 622 }],
        [{ x: 540, y: 660 }, { x: 690, y: 640 }, { x: 830, y: 668 }, { x: 1010, y: 642 }],
        [{ x: 260, y: 685 }, { x: 410, y: 672 }, { x: 550, y: 702 }],
        [{ x: 890, y: 615 }, { x: 1040, y: 602 }, { x: 1210, y: 628 }],
      ];

      // Orbital planetary fracture web & supernova ejecta (Movie 00:42-00:45!)
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2 + rand(-0.15, 0.15);
        const pts = [];
        for (let s = 0; s <= 5; s++) {
          const f = s / 5;
          const jag = Math.sin(i * 3.7 + s * 2.9) * 26 * f;
          pts.push({ f, jag });
        }
        this.planetCracks.push({ a, pts, delay: rand(0, 0.35), width: rand(2, 4.8) });
      }

      for (let i = 0; i < 72; i++) {
        const a = rand(0, Math.PI * 2);
        this.planetBurstShards.push({
          a,
          speed: rand(140, 620),
          size: rand(3, 16),
          hue: rand(8, 44),
          delay: rand(0, 0.18),
        });
      }
    }

    resetDynamic() {
      this.particles = [];
      this.shockwaves = [];
      this.jetTrail = [];
      this.embers = [];
      this.ash = [];

      for (let i = 0; i < 72; i++) {
        this.embers.push({
          x: rand(0, this.W),
          y: rand(0, this.H),
          vx: rand(-35, 25),
          vy: rand(-75, -20),
          size: rand(1.1, 3.3),
          alpha: rand(0.35, 0.95),
          hue: rand(8, 40),
          phase: rand(0, Math.PI * 2),
        });
      }
      for (let i = 0; i < 42; i++) {
        this.ash.push({
          x: rand(0, this.W),
          y: rand(0, this.H),
          vx: rand(-48, -12),
          vy: rand(-10, 14),
          size: rand(2, 4.6),
          rot: rand(0, Math.PI * 2),
          vrot: rand(-2, 2),
          alpha: rand(0.16, 0.42),
        });
      }
    }

    spawnSparks(x, y, count, color = "#fb7185", sMin = 90, sMax = 380, lifeMax = 0.65) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = rand(sMin, sMax);
        this.particles.push({
          kind: "spark",
          x,
          y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          life: rand(lifeMax * 0.4, lifeMax),
          maxLife: lifeMax,
          size: rand(1.6, 4.0),
          color,
          drag: 0.93,
          gravity: 220,
        });
      }
    }

    spawnVaporizeAsh(x, y, count = 18) {
      for (let i = 0; i < count; i++) {
        this.particles.push({
          kind: "vapor",
          x: x + rand(-34, 34),
          y: y + rand(-75, 45),
          vx: rand(260, 740),
          vy: rand(-130, 80),
          life: rand(0.4, 1.05),
          maxLife: 1.05,
          size: rand(3, 11),
          color: i % 3 === 0 ? "#fef08a" : i % 2 === 0 ? "#ef4444" : "#9333ea",
          drag: 0.96,
          gravity: -20,
        });
      }
    }

    spawnShockwave(x, y, maxR, color, lineWidth = 5, duration = 0.55) {
      this.shockwaves.push({ x, y, r: 14, maxR, color, lineWidth, t: 0, duration });
    }

    pushJetTrail(x, y) {
      this.jetTrail.push({ x, y, life: 0.85, maxLife: 0.85 });
      if (this.jetTrail.length > 52) this.jetTrail.shift();
    }

    update(dt, time, unleashedPower = 0) {
      const windBoost = 1 + unleashedPower * 3.8;
      for (const e of this.embers) {
        e.x += (e.vx + unleashedPower * 320 + Math.sin(time * 2.4 + e.phase) * 18) * dt;
        e.y += e.vy * windBoost * dt;
        if (e.y < -15) { e.y = this.H + 15; e.x = rand(0, this.W); }
        if (e.x > this.W + 20) e.x = -20;
        if (e.x < -20) e.x = this.W + 20;
      }
      for (const a of this.ash) {
        a.x += (a.vx + unleashedPower * 240) * dt;
        a.y += (a.vy + Math.sin(time * 1.8 + a.rot) * 10) * dt;
        a.rot += a.vrot * dt;
        if (a.x < -20) a.x = this.W + 20;
        if (a.x > this.W + 20) a.x = -20;
      }
      for (let i = this.jetTrail.length - 1; i >= 0; i--) {
        this.jetTrail[i].life -= dt;
        if (this.jetTrail[i].life <= 0) this.jetTrail.splice(i, 1);
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        if (p.life <= 0) { this.particles.splice(i, 1); continue; }
        const damp = Math.pow(p.drag || 0.94, dt * 60);
        p.vx *= damp;
        p.vy = p.vy * damp + (p.gravity || 0) * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }
      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const sw = this.shockwaves[i];
        sw.t += dt;
        if (sw.t >= sw.duration) { this.shockwaves.splice(i, 1); continue; }
        const p = sw.t / sw.duration;
        sw.r = lerp(14, sw.maxR, 1 - Math.pow(1 - p, 3));
      }
    }

    // =========================================================================
    // LAYER 1: APOCALYPTIC SKY + CRACKING INCURSION PLANET + DOOM EMERALD MIST
    // =========================================================================
    drawBackdrop(ctx, time, unleashedIntensity = 0, doomPresence = 1) {
      const { W, H } = this;

      // Sky gradient shifts intense crimson-orange during UNLEASHED!
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, unleashedIntensity > 0.2 ? "#1c0408" : "#07040b");
      sky.addColorStop(0.42, unleashedIntensity > 0.2 ? "#3b0a12" : "#180a16");
      sky.addColorStop(0.75, unleashedIntensity > 0.2 ? "#591314" : "#220f14");
      sky.addColorStop(1, "#120608");
      ctx.fillStyle = sky;
      ctx.fillRect(-80, -80, W + 160, H + 160);

      // Stars
      ctx.save();
      for (const s of this.stars) {
        if (s.y > H * 0.56) continue;
        ctx.fillStyle = `rgba(226, 232, 240, ${s.a * 0.65 * (0.65 + 0.35 * Math.sin(time * 2 + s.tw))})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // LOOMING CRACKED INCURSION PLANET IN SKY (Upgraded from Video 1's cracked orb!)
      const pX = W * 0.50;
      const pY = H * 0.24;
      const pR = 138;
      ctx.save();
      const halo = ctx.createRadialGradient(pX, pY, pR * 0.75, pX, pY, pR * 1.9);
      halo.addColorStop(0, `rgba(239, 68, 68, ${0.26 + unleashedIntensity * 0.28})`);
      halo.addColorStop(0.5, "rgba(180, 83, 9, 0.14)");
      halo.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(pX, pY, pR * 1.9, 0, Math.PI * 2);
      ctx.fill();

      // Planetary sphere body
      const pg = ctx.createRadialGradient(pX - 38, pY - 34, 14, pX, pY, pR);
      pg.addColorStop(0, "#3b171b");
      pg.addColorStop(0.6, "#1f0b12");
      pg.addColorStop(1, "#0b0408");
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(pX, pY, pR, 0, Math.PI * 2);
      ctx.fill();

      // Glowing molten tectonic cracks spider-webbing the doomed planet!
      ctx.save();
      ctx.beginPath();
      ctx.arc(pX, pY, pR, 0, Math.PI * 2);
      ctx.clip();
      ctx.globalCompositeOperation = "lighter";
      const crackGlow = 0.7 + 0.3 * Math.sin(time * 3.8);
      ctx.strokeStyle = `rgba(251, 146, 60, ${0.85 * crackGlow})`;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(pX - 82, pY - 22);
      ctx.lineTo(pX - 24, pY + 14);
      ctx.lineTo(pX + 26, pY - 12);
      ctx.lineTo(pX + 86, pY + 26);
      ctx.moveTo(pX - 24, pY + 14);
      ctx.lineTo(pX - 42, pY - 78);
      ctx.moveTo(pX + 26, pY - 12);
      ctx.lineTo(pX + 18, pY - 68);
      ctx.moveTo(pX - 4, pY + 4);
      ctx.lineTo(pX + 10, pY + 86);
      ctx.stroke();

      ctx.strokeStyle = `rgba(254, 240, 138, ${0.65 * crackGlow})`;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();

      // Subtle atmospheric rim on the cracked orb
      ctx.strokeStyle = "rgba(248, 113, 113, 0.36)";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(pX, pY, pR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // DR. DOOM EMERALD-GREEN MIST SHROUDING THE SENTINEL LEGION (Matches Hot Toys Poster!)
      if (doomPresence > 0.02) {
        ctx.save();
        const doomMist = ctx.createRadialGradient(W * 0.82, H * 0.42, 30, W * 0.80, H * 0.48, W * 0.42);
        doomMist.addColorStop(0, `rgba(34, 197, 94, ${0.22 * doomPresence})`);
        doomMist.addColorStop(0.5, `rgba(21, 128, 61, ${0.14 * doomPresence})`);
        doomMist.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = doomMist;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }

      // Far & near jagged dark mountain / battlefield ruins ridges
      this._drawRidge(ctx, this.ridgeFar, "#140912", "rgba(239, 68, 68, 0.16)");
      this._drawRidge(ctx, this.ridgeNear, "#0c060c", "rgba(249, 115, 22, 0.22)");

      // Scorched Ground Plane (y = 575..720)
      const gnd = ctx.createLinearGradient(0, 565, 0, H);
      gnd.addColorStop(0, "#140b11");
      gnd.addColorStop(0.45, "#0b070c");
      gnd.addColorStop(1, "#050306");
      ctx.fillStyle = gnd;
      ctx.fillRect(-80, 575, W + 160, H - 510);

      // Glowing molten ground cracks
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const fg = 0.65 + 0.35 * Math.sin(time * 4.5);
      for (const line of this.groundFissures) {
        ctx.strokeStyle = `rgba(234, 88, 12, ${0.42 * fg})`;
        ctx.lineWidth = 6.5;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        line.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
        ctx.stroke();

        ctx.strokeStyle = `rgba(253, 224, 71, ${0.82 * fg})`;
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }
      ctx.restore();
    }

    _drawRidge(ctx, pts, fill, rim) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-60, this.H);
      for (const p of pts) ctx.lineTo(p.x, p.y);
      ctx.lineTo(this.W + 80, this.H);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();

      ctx.strokeStyle = rim;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.stroke();
      ctx.restore();
    }

    // =========================================================================
    // LAYER 2: X-JET / BLACKBIRD EVACUATION CRAFT + TWIN CYAN AFTERBURNERS
    // =========================================================================
    drawXJet(ctx, x, y, rot, scale, thrusters, time) {
      // Draw cyan ion contrails first
      if (this.jetTrail.length > 1) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        for (let i = 1; i < this.jetTrail.length; i++) {
          const p0 = this.jetTrail[i - 1];
          const p1 = this.jetTrail[i];
          const f = p1.life / p1.maxLife;
          ctx.strokeStyle = `rgba(56, 189, 248, ${f * 0.55})`;
          ctx.lineWidth = f * 12 * scale;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
        }
        ctx.restore();
      }

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.scale(scale, scale);

      // Twin blazing cyan-blue SR-71 Blackbird afterburner cones (Movie 00:36!)
      if (thrusters > 0.05) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const flLen = (48 + Math.sin(time * 42) * 14) * thrusters;
        for (const ty of [-13, 13]) {
          const fg = ctx.createLinearGradient(-56, ty, -56 - flLen, ty);
          fg.addColorStop(0, "rgba(255, 255, 255, 0.95)");
          fg.addColorStop(0.3, "rgba(56, 189, 248, 0.88)");
          fg.addColorStop(1, "rgba(37, 99, 235, 0)");
          ctx.fillStyle = fg;
          ctx.beginPath();
          ctx.moveTo(-54, ty - 6);
          ctx.lineTo(-56 - flLen, ty);
          ctx.lineTo(-54, ty + 6);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // Stealth Delta Fuselage (Dark obsidian steel + blue highlight)
      const hull = ctx.createLinearGradient(0, -28, 0, 28);
      hull.addColorStop(0, "#334155");
      hull.addColorStop(0.5, "#0f172a");
      hull.addColorStop(1, "#020617");
      ctx.fillStyle = hull;
      ctx.strokeStyle = "rgba(148, 163, 184, 0.52)";
      ctx.lineWidth = 1.4;

      // Swept X-Jet wings & sharp nose cone
      ctx.beginPath();
      ctx.moveTo(78, 0);
      ctx.lineTo(24, -10);
      ctx.lineTo(-42, -38);
      ctx.lineTo(-58, -32);
      ctx.lineTo(-46, -12);
      ctx.lineTo(-58, -10);
      ctx.lineTo(-58, 10);
      ctx.lineTo(-46, 12);
      ctx.lineTo(-58, 32);
      ctx.lineTo(-42, 38);
      ctx.lineTo(24, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Golden-amber cockpit canopy glint
      const canopy = ctx.createLinearGradient(12, -5, 42, 5);
      canopy.addColorStop(0, "#fde047");
      canopy.addColorStop(0.5, "#38bdf8");
      canopy.addColorStop(1, "#0284c7");
      ctx.fillStyle = canopy;
      ctx.beginPath();
      ctx.ellipse(26, 0, 17, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Subtle X-Men wing insignia stripe
      ctx.strokeStyle = "rgba(250, 204, 21, 0.55)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-26, -24);
      ctx.lineTo(-10, -16);
      ctx.moveTo(-26, 24);
      ctx.lineTo(-10, 16);
      ctx.stroke();

      ctx.restore();
    }

    // =========================================================================
    // LAYER 3: PRECISION VISOR OPTIC BLAST (Ruby-Quartz Beam)
    // =========================================================================
    drawVisorBlast(ctx, ox, oy, tx, ty, time, intensity = 1) {
      if (intensity <= 0.02) return;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      const pulse = 1 + Math.sin(time * 60) * 0.14;

      // Outer crimson atmospheric bloom
      ctx.strokeStyle = `rgba(220, 38, 38, ${0.42 * intensity})`;
      ctx.lineWidth = 34 * pulse;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(tx, ty);
      ctx.stroke();

      // Mid bright ruby beam
      ctx.strokeStyle = `rgba(248, 113, 113, ${0.85 * intensity})`;
      ctx.lineWidth = 14 * pulse;
      ctx.stroke();

      // Blinding incandescent white-pink center core
      ctx.strokeStyle = `rgba(255, 241, 242, ${0.98 * intensity})`;
      ctx.lineWidth = 5.2 * pulse;
      ctx.stroke();

      // Visor muzzle flare
      const mf = ctx.createRadialGradient(ox, oy, 2, ox, oy, 36 * pulse);
      mf.addColorStop(0, "rgba(255,255,255,0.95)");
      mf.addColorStop(0.35, "rgba(239,68,68,0.8)");
      mf.addColorStop(1, "rgba(239,68,68,0)");
      ctx.fillStyle = mf;
      ctx.beginPath();
      ctx.arc(ox, oy, 36 * pulse, 0, Math.PI * 2);
      ctx.fill();

      // Impact concussive blast flash on Sentinel armor
      const imp = ctx.createRadialGradient(tx, ty, 4, tx, ty, 58 * pulse);
      imp.addColorStop(0, "rgba(255,255,255,1)");
      imp.addColorStop(0.3, "rgba(254,202,202,0.9)");
      imp.addColorStop(0.65, "rgba(239,68,68,0.55)");
      imp.addColorStop(1, "rgba(239,68,68,0)");
      ctx.fillStyle = imp;
      ctx.beginPath();
      ctx.arc(tx, ty, 58 * pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    // =========================================================================
    // LAYER 4: UNLEASHED SKY-SPLITTING RUBY OPTIC CONE (Movie 00:21 - 00:39!)
    // =========================================================================
    drawUnleashedCone(ctx, ox, oy, power, aimRad, time) {
      if (power <= 0.02) return;
      const len = 1350;
      const halfSpread = lerp(0.14, 0.37, clamp(power, 0, 1));
      const pulse = 1 + Math.sin(time * 52) * 0.04;

      ctx.save();
      ctx.translate(ox, oy);
      ctx.rotate(aimRad);
      ctx.globalCompositeOperation = "lighter";

      // 1. Wide crimson storm outer aura cone
      const outerH = Math.tan(halfSpread * 1.24) * len * pulse;
      const gOuter = ctx.createLinearGradient(0, 0, len, 0);
      gOuter.addColorStop(0, `rgba(239, 68, 68, ${0.88 * power})`);
      gOuter.addColorStop(0.55, `rgba(220, 38, 38, ${0.65 * power})`);
      gOuter.addColorStop(1, `rgba(153, 27, 27, ${0.28 * power})`);
      ctx.fillStyle = gOuter;
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(len, -outerH);
      ctx.lineTo(len, outerH);
      ctx.lineTo(0, 10);
      ctx.closePath();
      ctx.fill();

      // 2. High-energy ruby-scarlet mid cone
      const midH = Math.tan(halfSpread * 0.82) * len * pulse;
      const gMid = ctx.createLinearGradient(0, 0, len, 0);
      gMid.addColorStop(0, `rgba(255, 228, 230, ${0.95 * power})`);
      gMid.addColorStop(0.35, `rgba(248, 113, 113, ${0.82 * power})`);
      gMid.addColorStop(1, `rgba(239, 68, 68, ${0.55 * power})`);
      ctx.fillStyle = gMid;
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.lineTo(len, -midH);
      ctx.lineTo(len, midH);
      ctx.lineTo(0, 6);
      ctx.closePath();
      ctx.fill();

      // 3. Blinding solid incandescent white-hot inner plasma beam
      const coreH = Math.tan(halfSpread * 0.42) * len * pulse;
      const gCore = ctx.createLinearGradient(0, 0, len, 0);
      gCore.addColorStop(0, `rgba(255, 255, 255, ${power})`);
      gCore.addColorStop(0.5, `rgba(255, 241, 242, ${0.92 * power})`);
      gCore.addColorStop(1, `rgba(254, 202, 202, ${0.65 * power})`);
      ctx.fillStyle = gCore;
      ctx.beginPath();
      ctx.moveTo(0, -3);
      ctx.lineTo(len, -coreH);
      ctx.lineTo(len, coreH);
      ctx.lineTo(0, 3);
      ctx.closePath();
      ctx.fill();

      // 4. High-velocity Mach concussive pressure rings racing down the cone!
      for (let i = 0; i < 6; i++) {
        const frac = (time * 2.8 + i / 6) % 1;
        const rx = 55 + frac * (len * 0.88);
        const ry = Math.tan(halfSpread * 0.88) * rx;
        const alpha = Math.sin(frac * Math.PI) * 0.72 * power;
        ctx.strokeStyle = `rgba(255, 241, 242, ${alpha})`;
        ctx.lineWidth = 3.5 + frac * 4;
        ctx.beginPath();
        ctx.ellipse(rx, 0, 14 + frac * 26, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 5. Blinding unshielded eyes origin supernova flare + horizontal anamorphic streak
      const eyeGlow = ctx.createRadialGradient(0, 0, 4, 0, 0, 125 * power);
      eyeGlow.addColorStop(0, "rgba(255, 255, 255, 1)");
      eyeGlow.addColorStop(0.28, "rgba(254, 202, 202, 0.92)");
      eyeGlow.addColorStop(0.6, "rgba(239, 68, 68, 0.55)");
      eyeGlow.addColorStop(1, "rgba(239, 68, 68, 0)");
      ctx.fillStyle = eyeGlow;
      ctx.beginPath();
      ctx.arc(0, 0, 125 * power, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    // =========================================================================
    // LAYER 5: SENTINEL PALM REPULSOR ENERGY BOLT (Ambush & Action Mode)
    // =========================================================================
    drawRepulsorBolt(ctx, x, y, vx, vy, radius = 14) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const ang = Math.atan2(vy, vx);
      ctx.translate(x, y);
      ctx.rotate(ang);

      // Emerald-gold plasma tail
      const tg = ctx.createLinearGradient(0, 0, -78, 0);
      tg.addColorStop(0, "rgba(254, 240, 138, 0.95)");
      tg.addColorStop(0.45, "rgba(74, 222, 128, 0.72)");
      tg.addColorStop(1, "rgba(34, 197, 94, 0)");
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.moveTo(0, -radius * 0.7);
      ctx.lineTo(-78, 0);
      ctx.lineTo(0, radius * 0.7);
      ctx.closePath();
      ctx.fill();

      // Core plasma sphere
      const cg = ctx.createRadialGradient(0, 0, 2, 0, 0, radius * 1.6);
      cg.addColorStop(0, "#ffffff");
      cg.addColorStop(0.45, "#fef08a");
      cg.addColorStop(0.8, "rgba(34, 197, 94, 0.75)");
      cg.addColorStop(1, "rgba(34, 197, 94, 0)");
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 1.6, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    // =========================================================================
    // LAYER 6: FINAL REST PORTRAIT (Movie 00:41) + PLANET FRACTURE (00:42-00:45)
    // =========================================================================
    drawFinalRestCloseUp(ctx, alpha, closeProgress) {
      if (alpha <= 0.01) return;
      const { W, H } = this;
      ctx.save();
      ctx.globalAlpha = alpha;

      // Warm soft ruby-lit close-up veil
      const bg = ctx.createRadialGradient(W * 0.5, H * 0.48, 40, W * 0.5, H * 0.5, W * 0.65);
      bg.addColorStop(0, "rgba(185, 28, 28, 0.85)");
      bg.addColorStop(0.65, "rgba(69, 10, 10, 0.94)");
      bg.addColorStop(1, "rgba(12, 3, 5, 0.98)");
      ctx.fillStyle = bg;
      ctx.fillRect(-80, -80, W + 160, H + 160);

      // Stylized painterly cinema close-up of Scott Summers' brows & glowing eyelids closing calmly
      ctx.save();
      ctx.translate(W * 0.5, H * 0.48);

      // Subtle nose bridge & brow shading
      ctx.strokeStyle = "rgba(45, 10, 12, 0.65)";
      ctx.lineWidth = 14;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-210, -48); ctx.quadraticCurveTo(-135, -72, -55, -52);
      ctx.moveTo(55, -52); ctx.quadraticCurveTo(135, -72, 210, -48);
      ctx.stroke();

      // Two peacefully closing crimson-glowing eyes (Movie 00:41!)
      const lidOpen = clamp(1 - closeProgress * 1.25, 0, 1);
      for (const ex of [-125, 125]) {
        // Soft radiant glow shining through Scott's closed eyelids!
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const eg = ctx.createRadialGradient(ex, 0, 8, ex, 0, 92);
        eg.addColorStop(0, `rgba(255, 235, 230, ${0.55 + lidOpen * 0.4})`);
        eg.addColorStop(0.4, `rgba(248, 113, 113, ${0.5 + lidOpen * 0.35})`);
        eg.addColorStop(1, "rgba(220, 38, 38, 0)");
        ctx.fillStyle = eg;
        ctx.beginPath();
        ctx.arc(ex, 0, 92, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Eyelid crease & lashes
        ctx.strokeStyle = "#3b0a0a";
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(ex - 54, 0);
        ctx.quadraticCurveTo(ex, -16 * lidOpen + 10 * (1 - lidOpen), ex + 54, 0);
        ctx.stroke();

        // Glowing slit fading softly as he closes his eyes
        if (lidOpen > 0.04) {
          ctx.fillStyle = `rgba(255, 245, 245, ${lidOpen})`;
          ctx.beginPath();
          ctx.ellipse(ex, 0, 44, 12 * lidOpen, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();
      ctx.restore();
    }

    // Movie 00:42 -> 00:45: Earth pierced by Cyclops' blinding crimson lance -> Fracturing & Detonating!
    drawPlanetFractureFinale(ctx, progress, time) {
      const { W, H } = this;
      const p = clamp(progress, 0, 1);
      const cx = W * 0.52;
      const cy = H * 0.48;
      const R = 215;

      ctx.save();
      ctx.fillStyle = "#020308";
      ctx.fillRect(-80, -80, W + 160, H + 160);

      for (const s of this.stars) {
        ctx.fillStyle = `rgba(226, 232, 240, ${s.a * 0.65})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      const burstP = clamp((p - 0.56) / 0.44, 0, 1);

      // 1. Earth globe before/during violent tectonic rupture
      if (burstP < 0.85) {
        const globeAlpha = 1 - Math.pow(burstP, 2.2);
        ctx.save();
        ctx.globalAlpha = globeAlpha;

        // Blue atmospheric rim
        const atm = ctx.createRadialGradient(cx, cy, R * 0.9, cx, cy, R * 1.15);
        atm.addColorStop(0, "rgba(56, 189, 248, 0)");
        atm.addColorStop(0.5, "rgba(96, 165, 250, 0.65)");
        atm.addColorStop(1, "rgba(2, 3, 8, 0)");
        ctx.fillStyle = atm;
        ctx.beginPath();
        ctx.arc(cx, cy, R * 1.15, 0, Math.PI * 2);
        ctx.fill();

        // Planetary body
        const bg = ctx.createRadialGradient(cx + 55, cy - 60, 20, cx, cy, R);
        bg.addColorStop(0, "#1e3a8a");
        bg.addColorStop(0.5, "#0f172a");
        bg.addColorStop(1, "#05070e");
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, Math.PI * 2);
        ctx.fill();

        // Spider-webbing molten tectonic fissures spreading across the entire Earth!
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, Math.PI * 2);
        ctx.clip();
        ctx.globalCompositeOperation = "lighter";
        const epicX = cx - R * 0.62;
        const epicY = cy + R * 0.34;

        for (const cr of this.planetCracks) {
          const grow = clamp((p - cr.delay * 0.5) / 0.45, 0, 1);
          if (grow <= 0.01) continue;
          ctx.strokeStyle = `rgba(249, 115, 22, ${0.88 * grow})`;
          ctx.lineWidth = cr.width * (0.7 + p * 0.9);
          ctx.beginPath();
          ctx.moveTo(epicX, epicY);
          for (const pt of cr.pts) {
            const dist = pt.f * grow * R * 1.85;
            ctx.lineTo(
              epicX + Math.cos(cr.a) * dist - Math.sin(cr.a) * pt.jag,
              epicY + Math.sin(cr.a) * dist + Math.cos(cr.a) * pt.jag
            );
          }
          ctx.stroke();

          ctx.strokeStyle = `rgba(254, 240, 138, ${0.75 * grow})`;
          ctx.lineWidth = cr.width * 0.32;
          ctx.stroke();
        }
        ctx.restore();

        // Cyclops' colossal optic lance blasting straight out of Earth's horizon into deep space (Movie 00:42!)
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const lanceX = cx - R * 0.68;
        const lanceY = cy + R * 0.36;
        const lanceLen = lerp(190, 320, clamp(p / 0.5, 0, 1)) * (1 - burstP * 0.6);
        const lg = ctx.createLinearGradient(lanceX, lanceY, lanceX - lanceLen * 0.82, lanceY + lanceLen * 0.56);
        lg.addColorStop(0, "rgba(255, 255, 255, 1)");
        lg.addColorStop(0.35, "rgba(253, 186, 116, 0.92)");
        lg.addColorStop(1, "rgba(239, 68, 68, 0)");
        ctx.strokeStyle = lg;
        ctx.lineWidth = 22 * (1 - burstP * 0.5);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(lanceX, lanceY);
        ctx.lineTo(lanceX - lanceLen * 0.82, lanceY + lanceLen * 0.56);
        ctx.stroke();

        // Epicenter blinding flare on planet crust
        const eg = ctx.createRadialGradient(lanceX, lanceY, 6, lanceX, lanceY, 125 + p * 80);
        eg.addColorStop(0, "rgba(255, 255, 255, 1)");
        eg.addColorStop(0.35, "rgba(254, 240, 138, 0.92)");
        eg.addColorStop(0.7, "rgba(234, 88, 12, 0.55)");
        eg.addColorStop(1, "rgba(234, 88, 12, 0)");
        ctx.fillStyle = eg;
        ctx.beginPath();
        ctx.arc(lanceX, lanceY, 125 + p * 80, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        ctx.restore();
      }

      // 2. Final Planetary Supernova Detonation Burst (Movie 00:44-00:45!)
      if (burstP > 0.01) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const bEase = 1 - Math.pow(1 - burstP, 2.3);
        const fireR = lerp(80, 560, bEase);

        // Deep crimson-orange nebula wash
        const wash = ctx.createRadialGradient(cx, cy, 15, cx, cy, fireR * 1.4);
        wash.addColorStop(0, "rgba(255, 255, 255, 0.98)");
        wash.addColorStop(0.22, "rgba(254, 240, 138, 0.9)");
        wash.addColorStop(0.52, "rgba(234, 88, 12, 0.65)");
        wash.addColorStop(0.82, "rgba(153, 27, 27, 0.34)");
        wash.addColorStop(1, "rgba(2, 3, 8, 0)");
        ctx.fillStyle = wash;
        ctx.beginPath();
        ctx.arc(cx, cy, fireR * 1.4, 0, Math.PI * 2);
        ctx.fill();

        // Shattered glowing planetary ejecta streaks flying outward into the void
        for (const sh of this.planetBurstShards) {
          const sp = clamp((burstP - sh.delay) / (1 - sh.delay), 0, 1);
          if (sp <= 0.01) continue;
          const dist = sp * sh.speed;
          const sx = cx + Math.cos(sh.a) * dist;
          const sy = cy + Math.sin(sh.a) * dist;
          const tail = Math.min(dist, 95 * sp);
          ctx.strokeStyle = `hsla(${sh.hue}, 100%, 66%, ${(1 - sp * 0.45) * 0.85})`;
          ctx.lineWidth = sh.size * (1 - sp * 0.45);
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx - Math.cos(sh.a) * tail, sy - Math.sin(sh.a) * tail);
          ctx.stroke();
        }
        ctx.restore();
      }

      ctx.restore();
    }

    drawParticlesAndEmbers(ctx) {
      ctx.save();
      for (const a of this.ash) {
        ctx.save();
        ctx.translate(a.x, a.y);
        ctx.rotate(a.rot);
        ctx.fillStyle = `rgba(148, 163, 184, ${a.alpha})`;
        ctx.fillRect(-a.size * 0.5, -a.size * 0.3, a.size, a.size * 0.6);
        ctx.restore();
      }

      ctx.globalCompositeOperation = "lighter";
      for (const e of this.embers) {
        ctx.fillStyle = `hsla(${e.hue}, 96%, 62%, ${e.alpha})`;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.size, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const p of this.particles) {
        const f = clamp(p.life / p.maxLife, 0, 1);
        if (p.kind === "spark") {
          ctx.strokeStyle = p.color;
          ctx.globalAlpha = f;
          ctx.lineWidth = p.size * 0.78;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - p.vx * 0.03, p.y - p.vy * 0.03);
          ctx.stroke();
        } else {
          ctx.fillStyle = p.color;
          ctx.globalAlpha = f * 0.85;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (0.4 + 0.8 * f), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      for (const sw of this.shockwaves) {
        const p = sw.t / sw.duration;
        ctx.strokeStyle = sw.color;
        ctx.globalAlpha = (1 - p) * (1 - p);
        ctx.lineWidth = sw.lineWidth * (1 - p * 0.6);
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    drawPostProcess(ctx, crimsonWash, whiteFlash, letterbox) {
      const { W, H } = this;

      if (crimsonWash > 0.01) {
        ctx.save();
        const cw = ctx.createRadialGradient(W * 0.28, H * 0.6, 60, W * 0.5, H * 0.5, W * 0.75);
        cw.addColorStop(0, `rgba(255, 228, 230, ${0.22 * crimsonWash})`);
        cw.addColorStop(0.5, `rgba(220, 38, 38, ${0.26 * crimsonWash})`);
        cw.addColorStop(1, `rgba(127, 29, 29, ${0.42 * crimsonWash})`);
        ctx.fillStyle = cw;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }

      if (whiteFlash > 0.01) {
        ctx.save();
        ctx.fillStyle = `rgba(255, 245, 242, ${clamp(whiteFlash, 0, 1)})`;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }

      ctx.save();
      const vig = ctx.createRadialGradient(W * 0.5, H * 0.5, H * 0.34, W * 0.5, H * 0.5, W * 0.68);
      vig.addColorStop(0, "rgba(0,0,0,0)");
      vig.addColorStop(1, "rgba(3,2,6,0.62)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, W, H);

      if (letterbox > 0.01) {
        const barH = 34 * letterbox;
        ctx.fillStyle = "#020105";
        ctx.fillRect(0, 0, W, barH);
        ctx.fillRect(0, H - barH, W, barH);
      }
      ctx.restore();
    }
  }

  ns.CyclopsVFX = CyclopsVFX;
})(window.CyclopsGame);
