/* ==========================================================================
   SENTRY: THE VOID FALL — VFX & Twin-Earth Incursion Renderer
   - Dynamic Descending Colliding Alternate Earth vs Earth-616 Coastal Ocean
   - Magneto Ionosphere Lightning Cascades
   - Colossal Amplified Ten Rings of Shang-Chi (10 Giant Interlocking Energy Rings)
   - Namor Towering Ocean Tidal Pillars & Seafoam Surges
   - Interactive Professor X Sunlit Study PiP (Doom Assassin Ambush & Defense!)
   - Action Mode 3-Hero Synergy Timing Ring
   - Dual Orbital Finales:
     1. Canon: Twin-Earth Head-On Collision & Planetary Annihilation Supernova
     2. What If: Sentry Cruciform Solar Eruption Pushing Alternate Earth Back!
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

      for (let i = 0; i < 110; i++) {
        this.stars.push({ x: Math.random() * W, y: Math.random() * H, r: rand(0.5, 1.8), a: rand(0.25, 0.9), tw: rand(0, 6.28) });
      }
      for (let i = 0; i < 84; i++) {
        this.collisionShards.push({
          a: rand(0, Math.PI * 2),
          sp: rand(120, 640),
          size: rand(3, 15),
          hue: i % 3 === 0 ? 200 : rand(14, 44),
          delay: rand(0, 0.2),
        });
      }
      this.resetDynamic();
    }

    resetDynamic() {
      this.particles = [];
      this.shockwaves = [];
      this.embers = [];
      for (let i = 0; i < 65; i++) {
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
    // LAYER 1: DESCENDING COLLIDING EARTH + STORMY OCEAN & COASTAL RUINS
    // =========================================================================
    drawBackdrop(ctx, time, earthDescend = 0.45, solarGlow = 0, voidDark = 0) {
      const { W, H } = this;

      // Sky transitions between stormy amber-violet -> radiant solar gold -> suffocating Void blackness
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      if (voidDark > 0.3) {
        sky.addColorStop(0, "#050208");
        sky.addColorStop(0.5, "#150712");
        sky.addColorStop(1, "#09040b");
      } else {
        sky.addColorStop(0, "#0a0714");
        sky.addColorStop(0.45, solarGlow > 0.3 ? "#362012" : "#1d1024");
        sky.addColorStop(0.78, "#161b2e");
        sky.addColorStop(1, "#060b16");
      }
      ctx.fillStyle = sky;
      ctx.fillRect(-80, -80, W + 160, H + 160);

      // Stars
      for (const s of this.stars) {
        if (s.y > H * 0.65) continue;
        ctx.fillStyle = `rgba(226, 232, 240, ${s.a * 0.55 * (0.65 + 0.35 * Math.sin(time * 2 + s.tw))})`;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
      }

      // MASSIVE DESCENDING COLLIDING ALTERNATE EARTH CURVING DOWN FROM TOP SKY!
      // earthDescend: 0.0 (pushed safely high) -> 0.5 (hovering low) -> 1.0 (crushing Earth-616!)
      const planetR = W * 1.15;
      const lowestEdgeY = lerp(82, 415, clamp(earthDescend, 0, 1));
      const planetCY = lowestEdgeY - planetR;
      const planetCX = W * 0.52;

      ctx.save();
      // Blazing atmospheric re-entry fire halo around the colliding planet!
      const atm = ctx.createRadialGradient(planetCX, planetCY, planetR * 0.94, planetCX, planetCY, planetR * 1.1);
      atm.addColorStop(0, "rgba(234, 88, 12, 0)");
      atm.addColorStop(0.45, `rgba(249, 115, 22, ${0.72 * (1 - voidDark * 0.4)})`);
      atm.addColorStop(0.75, `rgba(220, 38, 38, ${0.32 * (1 - voidDark * 0.3)})`);
      atm.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = atm;
      ctx.beginPath(); ctx.arc(planetCX, planetCY, planetR * 1.1, 0, Math.PI * 2); ctx.fill();

      // Alternate Earth fiery amber crust body
      const bodyG = ctx.createLinearGradient(0, lowestEdgeY - 260, 0, lowestEdgeY);
      bodyG.addColorStop(0, "#431407");
      bodyG.addColorStop(0.55, "#9a3412");
      bodyG.addColorStop(0.88, "#ea580c");
      bodyG.addColorStop(1, "#fef08a");
      ctx.fillStyle = bodyG;
      ctx.beginPath(); ctx.arc(planetCX, planetCY, planetR, 0, Math.PI * 2); ctx.fill();

      // Atmospheric clouds/fire streaks across the underside of the Colliding Earth
      ctx.save();
      ctx.beginPath(); ctx.arc(planetCX, planetCY, planetR, 0, Math.PI * 2); ctx.clip();
      ctx.strokeStyle = "rgba(255, 237, 213, 0.25)";
      ctx.lineWidth = 16;
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.arc(planetCX, planetCY, planetR - 26 - i * 32, Math.PI * 0.22, Math.PI * 0.78);
        ctx.stroke();
      }
      ctx.restore();

      // Bright burning terminator rim
      ctx.strokeStyle = "rgba(254, 240, 138, 0.9)";
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(planetCX, planetCY, planetR, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
      ctx.restore();

      // Radiant Golden Solar Glow between Earths when Sentry is blazing!
      if (solarGlow > 0.03) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const sg = ctx.createRadialGradient(W * 0.56, lowestEdgeY + 60, 20, W * 0.56, lowestEdgeY + 60, 480);
        sg.addColorStop(0, `rgba(255, 251, 235, ${0.72 * solarGlow})`);
        sg.addColorStop(0.35, `rgba(250, 204, 21, ${0.42 * solarGlow})`);
        sg.addColorStop(1, "rgba(249, 115, 22, 0)");
        ctx.fillStyle = sg;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }

      // Coastal Ruined Shoreline (Left: Magneto + Shang-Chi + Crashed Quinjet) & Stormy Ocean (Right: Namor!)
      const seaY = 585;
      const seaG = ctx.createLinearGradient(0, seaY, 0, H);
      seaG.addColorStop(0, "#083344");
      seaG.addColorStop(0.45, "#0c4a6e");
      seaG.addColorStop(1, "#020617");
      ctx.fillStyle = seaG;
      ctx.fillRect(-80, seaY, W + 160, H - seaY + 80);

      // Animated reflective ocean swells
      ctx.save();
      ctx.strokeStyle = "rgba(56, 189, 248, 0.28)";
      ctx.lineWidth = 2;
      for (let r = 0; r < 5; r++) {
        const y = seaY + 18 + r * 24;
        ctx.beginPath();
        for (let x = 420; x <= W + 40; x += 40) {
          const wy = y + Math.sin(x * 0.025 + time * 3.5 + r) * 5;
          if (x === 420) ctx.moveTo(x, wy);
          else ctx.lineTo(x, wy);
        }
        ctx.stroke();
      }
      ctx.restore();

      // Left Rocky Cliff Platform where Magneto & Shang-Chi stand (and Quinjet hull behind them)
      ctx.save();
      const cliffG = ctx.createLinearGradient(0, 560, 0, H);
      cliffG.addColorStop(0, "#1e293b");
      cliffG.addColorStop(0.4, "#0f172a");
      cliffG.addColorStop(1, "#020617");
      ctx.fillStyle = cliffG;
      ctx.beginPath();
      ctx.moveTo(-80, H + 40);
      ctx.lineTo(-80, 562);
      ctx.lineTo(445, 574);
      ctx.lineTo(505, 608);
      ctx.lineTo(555, H + 40);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(251, 146, 60, 0.35)";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-80, 562); ctx.lineTo(445, 574); ctx.lineTo(505, 608); ctx.stroke();

      // Damaged Quinjet wing/fuselage silhouette on far-left shore (homage to Video 1!)
      ctx.fillStyle = "#111827";
      ctx.strokeStyle = "rgba(148, 163, 184, 0.35)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(35, 566); ctx.lineTo(72, 536); ctx.lineTo(175, 542); ctx.lineTo(205, 568); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = "rgba(56, 189, 248, 0.35)";
      ctx.fillRect(102, 546, 36, 7);
      ctx.restore();

      return { earthEdgeY: lowestEdgeY };
    }

    // =========================================================================
    // LAYER 2: MAGNETO IONOSPHERE LIGHTNING -> SHANG-CHI GIANT TEN RINGS + NAMOR WAVES
    // =========================================================================
    drawIonosphereLightning(ctx, magX, magY, shangX, shangY, earthEdgeY, intensity, time) {
      if (intensity <= 0.02) return;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      // Sky ionosphere violet-cyan charge arc right along the colliding horizon
      const ig = ctx.createRadialGradient(this.W * 0.42, earthEdgeY + 20, 20, this.W * 0.42, earthEdgeY + 20, 420);
      ig.addColorStop(0, `rgba(217, 70, 239, ${0.32 * intensity})`);
      ig.addColorStop(0.55, `rgba(56, 189, 248, ${0.22 * intensity})`);
      ig.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = ig;
      ctx.fillRect(0, 0, this.W, this.H);

      // Jagged ionizing lightning bolts cascading from Magneto -> upper sky -> Shang-Chi's rings!
      const bolts = [
        [magX, magY - 45, magX + 90, earthEdgeY + 12],
        [magX + 90, earthEdgeY + 12, shangX + 120, earthEdgeY + 18],
        [magX + 18, magY - 30, shangX, shangY - 22],
      ];
      bolts.forEach(([x1, y1, x2, y2], idx) => {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        for (let s = 1; s < 8; s++) {
          const t = s / 8;
          const jit = Math.sin(time * 36 + s * 2.9 + idx * 4) * 24 * intensity * Math.sin(t * Math.PI);
          ctx.lineTo(lerp(x1, x2, t) + jit, lerp(y1, y2, t) + jit * 0.5);
        }
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = idx === 2 ? `rgba(240, 171, 252, ${0.85 * intensity})` : `rgba(125, 211, 252, ${0.72 * intensity})`;
        ctx.lineWidth = idx === 2 ? 3.0 : 2.2;
        ctx.stroke();
      });
      ctx.restore();
    }

    // Colossal Ground-to-Earth Amplified Ten Rings of Shang-Chi!
    drawGiantTenRings(ctx, centerX, groundY, earthEdgeY, expandP, strain, time) {
      if (expandP <= 0.02) return;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      const spanH = Math.max(80, groundY - earthEdgeY);
      const ringCount = 10;
      const shake = strain * Math.sin(time * 48) * 5;

      for (let i = 0; i < ringCount; i++) {
        const frac = i / (ringCount - 1);
        const ry = lerp(groundY - 12, earthEdgeY + 18, frac) + shake;
        const radiusX = lerp(95, 310, Math.sin(frac * Math.PI * 0.85 + 0.15)) * expandP;
        const radiusY = lerp(22, 62, Math.sin(frac * Math.PI)) * expandP;
        const rx = centerX + Math.sin(time * 3.5 + i * 0.8) * 16 + (i % 2 === 0 ? -40 : 40) * expandP;

        // Outer golden-amber aura
        ctx.strokeStyle = i % 3 === 0
          ? `rgba(217, 70, 239, ${0.42 * expandP})` // Magneto ionized violet boost!
          : `rgba(251, 146, 60, ${0.58 * expandP})`;
        ctx.lineWidth = 11 * expandP;
        ctx.beginPath();
        ctx.ellipse(rx, ry, radiusX, radiusY, Math.sin(time + i) * 0.06, 0, Math.PI * 2);
        ctx.stroke();

        // Crisp luminous golden-white Ten Rings core!
        ctx.strokeStyle = `rgba(254, 249, 195, ${0.92 * expandP})`;
        ctx.lineWidth = 3.2 * expandP;
        ctx.stroke();
      }

      // Vertical energy pressure column bridging ground -> Colliding Earth
      const colG = ctx.createLinearGradient(centerX, groundY, centerX, earthEdgeY);
      colG.addColorStop(0, `rgba(251, 191, 36, ${0.32 * expandP})`);
      colG.addColorStop(0.5, `rgba(192, 38, 211, ${0.24 * expandP})`);
      colG.addColorStop(1, `rgba(254, 240, 138, ${0.45 * expandP})`);
      ctx.fillStyle = colG;
      ctx.fillRect(centerX - 110 * expandP, earthEdgeY, 220 * expandP, spanH);
      ctx.restore();
    }

    // Namor's Towering Surging Ocean Tsunami Pillars holding the right flank!
    drawNamorWaves(ctx, namorX, seaY, earthEdgeY, power, time) {
      if (power <= 0.02) return;
      ctx.save();
      const waveTop = lerp(seaY - 40, earthEdgeY + 12, clamp(power, 0, 1));
      const baseW = 145 * power;

      // Translucent bioluminescent cyan-emerald water column rising from ocean to planet!
      const wg = ctx.createLinearGradient(namorX, seaY, namorX, waveTop);
      wg.addColorStop(0, `rgba(8, 145, 178, ${0.82 * power})`);
      wg.addColorStop(0.55, `rgba(34, 211, 238, ${0.65 * power})`);
      wg.addColorStop(1, `rgba(224, 242, 254, ${0.88 * power})`);
      ctx.fillStyle = wg;

      for (const offset of [-48, 0, 52]) {
        ctx.beginPath();
        ctx.moveTo(namorX + offset - baseW * 0.45, seaY + 25);
        for (let y = seaY; y >= waveTop; y -= 22) {
          const t = (seaY - y) / Math.max(1, seaY - waveTop);
          const sway = Math.sin(y * 0.035 - time * 9 + offset) * 18 * t;
          const halfW = lerp(baseW * 0.4, baseW * 0.65, t);
          ctx.lineTo(namorX + offset - halfW * 0.45 + sway, y);
        }
        ctx.lineTo(namorX + offset + baseW * 0.55, waveTop + 14);
        ctx.lineTo(namorX + offset + baseW * 0.45, seaY + 25);
        ctx.closePath();
        ctx.fill();
      }

      // Crashing luminous white seafoam cap pressing against the Colliding Earth!
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const cap = ctx.createRadialGradient(namorX, waveTop + 10, 10, namorX, waveTop + 10, 130 * power);
      cap.addColorStop(0, `rgba(224, 242, 254, ${0.78 * power})`);
      cap.addColorStop(0.5, `rgba(56, 189, 248, ${0.42 * power})`);
      cap.addColorStop(1, "rgba(56, 189, 248, 0)");
      ctx.fillStyle = cap;
      ctx.beginPath();
      ctx.arc(namorX, waveTop + 10, 130 * power, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.restore();
    }

    // =========================================================================
    // LAYER 3: PARALLEL SUNLIT SANCTUM PiP — PROFESSOR X & DOOM ASSASSIN AMBUSH!
    // (Matches Video 2 00:22 - 01:15 AND acts as live interactive Defense Box!)
    // =========================================================================
    drawXavierSanctumPiP(ctx, box, state, time) {
      // box = { x, y, w, h }, state = { alpha, assassinProgress (0..1), xavierDead, shieldFlash, interactive, sentryX, sentryY, linkBroken }
      if (state.alpha <= 0.02) return;
      const { x, y, w, h } = box;

      // Golden Telepathic Tether connecting Professor X's temple -> Sentry between the two Earths!
      if (!state.xavierDead && !state.linkBroken) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = state.alpha * 0.72;
        const sx = x + w * 0.62, sy = y + h * 0.46;
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 3.2;
        ctx.setLineDash([10, 6]);
        ctx.lineDashOffset = -time * 65;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(lerp(sx, state.sentryX, 0.5), sy - 38, state.sentryX, state.sentryY);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      ctx.save();
      ctx.globalAlpha = state.alpha;

      // Panel outer border (glows urgent red when Doom's assassin is closing in!)
      const danger = state.assassinProgress > 0.35 && !state.xavierDead;
      ctx.fillStyle = "#160d09";
      ctx.strokeStyle = state.xavierDead ? "#ef4444" : danger ? "#f97316" : "#facc15";
      ctx.lineWidth = danger ? 3.2 : 2.2;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 12);
      ctx.fill();
      ctx.stroke();

      // Clip interior sunlit study room (Venetian blinds golden backlight from Video 2 00:22 & 01:04!)
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(x + 2, y + 2, w - 4, h - 4, 10);
      ctx.clip();

      const roomG = ctx.createLinearGradient(x, y, x + w, y + h);
      roomG.addColorStop(0, "#1c120c");
      roomG.addColorStop(0.55, state.xavierDead ? "#2a0a0c" : "#422714");
      roomG.addColorStop(1, state.xavierDead ? "#120406" : "#78350f");
      ctx.fillStyle = roomG;
      ctx.fillRect(x, y, w, h);

      // Sunlit window Venetian blinds behind Professor X's wheelchair!
      const winX = x + w * 0.52, winY = y + 18, winW = w * 0.42, winH = h * 0.64;
      ctx.fillStyle = state.xavierDead ? "rgba(185, 28, 28, 0.32)" : "rgba(254, 240, 138, 0.42)";
      ctx.fillRect(winX, winY, winW, winH);
      ctx.fillStyle = "rgba(28, 16, 10, 0.65)";
      for (let by = winY; by < winY + winH; by += 8) {
        ctx.fillRect(winX, by, winW, 3);
      }

      // Professor X (Patrick Stewart) in Wheelchair on right side!
      const px = x + w * 0.68, py = y + h * 0.72;
      // Wheelchair silhouette
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(px + 8, py + 12, 18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(px - 10, py - 24, 24, 34); // dark coat
      // Bald illuminated head
      const headTilt = state.xavierDead ? 0.45 : 0;
      ctx.save();
      ctx.translate(px + 2, py - 35);
      ctx.rotate(headTilt);
      ctx.fillStyle = state.xavierDead ? "#947468" : "#e6be9e";
      ctx.beginPath(); ctx.ellipse(0, 0, 10, 12, 0, 0, Math.PI * 2); ctx.fill();
      // Fingers raised to temple channeling golden telepathy!
      if (!state.xavierDead) {
        ctx.strokeStyle = "#e6be9e"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(-6, 14); ctx.lineTo(-9, 0); ctx.stroke();
        // Expanding golden telepathic rings around Charles' temple!
        ctx.strokeStyle = "rgba(254, 240, 138, 0.75)";
        ctx.lineWidth = 1.6;
        const rr = 14 + ((time * 28) % 24);
        ctx.beginPath(); ctx.arc(-4, -2, rr, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();

      // Ally downstairs / foreground with glowing magenta kinetic staff (Video 2 00:38-00:41!)
      if (state.assassinProgress > 0.05 && state.assassinProgress < 0.75) {
        const ax = x + w * 0.16, ay = y + h * 0.78;
        ctx.fillStyle = "#1e1b2e";
        ctx.fillRect(ax - 7, ay - 26, 14, 28);
        ctx.fillStyle = "#d49b76";
        ctx.beginPath(); ctx.arc(ax, ay - 33, 6.5, 0, Math.PI * 2); ctx.fill();
        // Glowing magenta kinetic staff!
        ctx.save(); ctx.globalCompositeOperation = "lighter";
        ctx.strokeStyle = "#e879f9"; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(ax - 12, ay - 6); ctx.lineTo(ax + 34, ay - 34 + Math.sin(time * 24) * 8); ctx.stroke();
        ctx.restore();
      }

      // DR. DOOM'S MASKED CRIMSON-CLOAKED ASSASSIN lunging toward Professor X (Video 2 00:57-01:06!)
      if (state.assassinProgress > 0.04) {
        const ap = clamp(state.assassinProgress, 0, 1);
        const mx = lerp(x + 26, px - 22, ap);
        const my = py - 8;
        // Crimson hood & flowing cloak
        ctx.fillStyle = "#7f1d1d";
        ctx.beginPath();
        ctx.moveTo(mx - 12, my - 34); ctx.lineTo(mx + 12, my - 34);
        ctx.lineTo(mx + 18, my + 24); ctx.lineTo(mx - 20, my + 24);
        ctx.closePath(); ctx.fill();
        // Iconic metallic silver-gold Doom minion mask!
        ctx.fillStyle = "#d4af37";
        ctx.strokeStyle = "#451a03";
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.ellipse(mx + 2, my - 26, 8, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#0f172a"; ctx.fillRect(mx - 2, my - 28, 8, 2.2);
        // Reaching armored hand glowing with LETHAL EMERALD-GREEN DOOM ENERGY (Video 2 01:03!)
        const handX = lerp(mx + 12, px + 2, clamp((ap - 0.55) / 0.45, 0, 1));
        const handY = lerp(my - 14, py - 44, clamp((ap - 0.55) / 0.45, 0, 1));
        ctx.strokeStyle = "#334155"; ctx.lineWidth = 5; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(mx + 6, my - 14); ctx.lineTo(handX, handY); ctx.stroke();
        ctx.save(); ctx.globalCompositeOperation = "lighter";
        const eg = ctx.createRadialGradient(handX, handY, 2, handX, handY, 18);
        eg.addColorStop(0, "#ffffff"); eg.addColorStop(0.45, "#4ade80"); eg.addColorStop(1, "rgba(34,197,94,0)");
        ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(handX, handY, 18, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        // Action Mode Target Reticle on Doom Assassin!
        if (state.interactive && !state.xavierDead) {
          ctx.strokeStyle = "#facc15"; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(mx + 2, my - 18, 22 + Math.sin(time * 16) * 3, 0, Math.PI * 2); ctx.stroke();
        }
      }

      // Telepathic Shield Deflect Flash when player repels assassin!
      if (state.shieldFlash > 0.02) {
        ctx.save(); ctx.globalCompositeOperation = "lighter";
        ctx.fillStyle = `rgba(254, 240, 138, ${state.shieldFlash * 0.65})`;
        ctx.fillRect(x, y, w, h);
        ctx.restore();
      }

      // Header label strip inside PiP
      ctx.fillStyle = "rgba(8, 5, 12, 0.78)";
      ctx.fillRect(x, y, w, 22);
      ctx.font = '800 10px ui-monospace, monospace';
      ctx.fillStyle = state.xavierDead ? "#f87171" : danger ? "#fb923c" : "#fde047";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(
        state.xavierDead ? "✖ XAVIER LINK LOST" : danger ? "⚠ AMBUSH • CLICK / [E]!" : "● PROF. X • TELEPATHIC LINK",
        x + 9, y + 11
      );

      ctx.restore();
      ctx.restore();
    }

    // =========================================================================
    // LAYER 4: ACTION MODE SYNERGY TIMING RING (Stage 1 Rhythm Mini-Game!)
    // =========================================================================
    drawSynergyRing(ctx, cx, cy, phaseVal, hitsDone, time) {
      ctx.save();
      ctx.translate(cx, cy);
      // Sweet spot target ring (radius 62..86)
      ctx.strokeStyle = "rgba(250, 204, 21, 0.45)";
      ctx.lineWidth = 14;
      ctx.beginPath(); ctx.arc(0, 0, 74, 0, Math.PI * 2); ctx.stroke();

      // Shrinking rhythmic pulse ring
      const r = lerp(148, 36, phaseVal);
      const inSweet = r >= 58 && r <= 90;
      ctx.strokeStyle = inSweet ? "#fef08a" : "#e879f9";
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
    // LAYER 5A: CANON ORBITAL FINALE — TWIN-EARTH COLLISION & EXPLOSION!
    // =========================================================================
    drawTwinEarthCollision(ctx, progress, time) {
      const { W, H } = this;
      const p = clamp(progress, 0, 1);
      ctx.save();
      ctx.fillStyle = "#020308";
      ctx.fillRect(-80, -80, W + 160, H + 160);
      for (const s of this.stars) {
        ctx.fillStyle = `rgba(226,232,240,${s.a * 0.65})`;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
      }

      const R = 175;
      const impactP = clamp(p / 0.42, 0, 1);
      const blastP = clamp((p - 0.38) / 0.62, 0, 1);
      const e616X = lerp(W * 0.28, W * 0.45, Math.pow(impactP, 1.8));
      const altX = lerp(W * 0.72, W * 0.55, Math.pow(impactP, 1.8));
      const cy = H * 0.5;

      // Draw Earth-616 (Blue) & Colliding Alternate Earth (Amber) slamming together!
      if (blastP < 0.72) {
        ctx.save();
        ctx.globalAlpha = 1 - Math.pow(blastP / 0.72, 2);

        // Earth-616 Blue
        const g1 = ctx.createRadialGradient(e616X - 45, cy - 45, 16, e616X, cy, R);
        g1.addColorStop(0, "#38bdf8"); g1.addColorStop(0.55, "#1d4ed8"); g1.addColorStop(1, "#081226");
        ctx.fillStyle = g1; ctx.beginPath(); ctx.arc(e616X, cy, R, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "rgba(125,211,252,0.75)"; ctx.lineWidth = 4; ctx.stroke();

        // Alternate Earth Amber-Crimson
        const g2 = ctx.createRadialGradient(altX + 45, cy - 45, 16, altX, cy, R);
        g2.addColorStop(0, "#fb923c"); g2.addColorStop(0.55, "#c2410c"); g2.addColorStop(1, "#2a0a06");
        ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(altX, cy, R, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "rgba(253,186,116,0.75)"; ctx.lineWidth = 4; ctx.stroke();
        ctx.restore();
      }

      // Blinding Cataclysmic Collision Supernova!
      if (blastP > 0.01) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const fireR = lerp(45, 760, 1 - Math.pow(1 - blastP, 2.3));
        const cg = ctx.createRadialGradient(W * 0.5, cy, 18, W * 0.5, cy, fireR);
        cg.addColorStop(0, "rgba(255,255,255,1)");
        cg.addColorStop(0.24, "rgba(254,240,138,0.94)");
        cg.addColorStop(0.52, "rgba(249,115,22,0.72)");
        cg.addColorStop(0.8, "rgba(185,28,28,0.34)");
        cg.addColorStop(1, "rgba(2,3,8,0)");
        ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(W * 0.5, cy, fireR, 0, Math.PI * 2); ctx.fill();

        // Expanding twin shockwave rings & shattered planetary fragments!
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
    // LAYER 5B: WHAT IF GOOD ENDING — SENTRY CRUCIFORM SOLAR ERUPTION (Video 1 00:29!)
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

      const R = 185;
      const pushEase = 1 - Math.pow(1 - p, 2.4);
      const e616X = lerp(W * 0.34, W * 0.24, pushEase);
      const altX = lerp(W * 0.66, W * 0.80, pushEase); // Alternate Earth pushed safely BACK!
      const cy = H * 0.5;

      // Earth-616 (Calm Blue)
      const g1 = ctx.createRadialGradient(e616X - 40, cy - 40, 20, e616X, cy, R);
      g1.addColorStop(0, "#38bdf8"); g1.addColorStop(0.55, "#1d4ed8"); g1.addColorStop(1, "#091632");
      ctx.fillStyle = g1; ctx.beginPath(); ctx.arc(e616X, cy, R, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(186,230,253,0.85)"; ctx.lineWidth = 4; ctx.stroke();

      // Alternate Earth (Pushed Back!)
      const g2 = ctx.createRadialGradient(altX + 40, cy - 40, 20, altX, cy, R);
      g2.addColorStop(0, "#fb923c"); g2.addColorStop(0.55, "#c2410c"); g2.addColorStop(1, "#2a0a06");
      ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(altX, cy, R, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(254,215,170,0.85)"; ctx.lineWidth = 4; ctx.stroke();

      // BLINDING GOLDEN CRUCIFORM SENTRY SOLAR ERUPTION RIGHT BETWEEN BOTH WORLDS!
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const starX = lerp(e616X, altX, 0.5);
      const pulse = 1 + 0.08 * Math.sin(time * 16);
      const starGlow = ctx.createRadialGradient(starX, cy, 10, starX, cy, 290 * pulse);
      starGlow.addColorStop(0, "rgba(255,255,255,1)");
      starGlow.addColorStop(0.3, "rgba(254,240,138,0.95)");
      starGlow.addColorStop(0.65, "rgba(245,158,11,0.45)");
      starGlow.addColorStop(1, "rgba(245,158,11,0)");
      ctx.fillStyle = starGlow; ctx.beginPath(); ctx.arc(starX, cy, 290 * pulse, 0, Math.PI * 2); ctx.fill();

      // Iconic vertical + horizontal golden solar cross beams pushing both planets apart!
      const hLen = lerp(160, 420, pushEase) * pulse;
      const vLen = lerp(180, 310, pushEase) * pulse;
      ctx.fillStyle = "rgba(255,251,235,0.92)";
      ctx.beginPath(); ctx.ellipse(starX, cy, hLen, 36 * pulse, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(starX, cy, 42 * pulse, vLen, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // Orbital planetary labels
      ctx.font = '800 13px ui-monospace, monospace';
      ctx.textAlign = "center";
      ctx.fillStyle = "#bae6fd"; ctx.fillText("EARTH-616", e616X, cy + R + 28);
      ctx.fillStyle = "#fed7aa"; ctx.fillText("ALTERNATE EARTH (PUSHED BACK)", altX, cy + R + 28);
      ctx.fillStyle = "#fef08a"; ctx.fillText("★ SENTRY SOLAR ERUPTION ★", starX, cy - R - 24);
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
      vig.addColorStop(0, "rgba(0,0,0,0)"); vig.addColorStop(1, "rgba(2,2,8,0.58)");
      ctx.fillStyle = vig; ctx.fillRect(0, 0, W, H);
      if (letterbox > 0.01) {
        const b = 32 * letterbox;
        ctx.fillStyle = "#020106"; ctx.fillRect(0, 0, W, b); ctx.fillRect(0, H - b, W, b);
      }
    }
  }

  ns.SentryVFX = SentryVFX;
})(window.SentryGame);
