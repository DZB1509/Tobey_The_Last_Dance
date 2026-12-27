/* ==========================================================================
   VFX & Cinematic Environment Renderer
   - Incursion Sky (glowing curved blue Earth limb + colliding crimson clouds)
   - Multi-layer Ruined Metropolis Skyline + volumetric smoke & rising embers
   - Zero-G Floating Debris (Manhattan Streetlamp & NYC Taxi anchor points)
   - Magneto Electromagnetic Flux Rings, Lorentz Arcs & Orbiting Scrap Metal
   - Tactical Aim Angle Protractor & Ballistic Reach Overlay
   - 4-Phase Cataclysmic Thermonuclear Explosion & Orbital Incursion Aftermath
   ========================================================================== */

window.TobeyGame = window.TobeyGame || {};

(function (ns) {
  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  class VFXSystem {
    constructor(W, H) {
      this.W = W;
      this.H = H;

      this.stars = [];
      this.buildingsFar = [];
      this.buildingsMid = [];
      this.buildingsNear = [];
      this.embers = [];
      this.ash = [];
      this.smokeClouds = [];
      this.floatingDebris = [];
      this.magneticScrap = [];
      this.particles = [];
      this.shockwaves = [];
      this.bombTrail = [];
      this.orbitalShards = [];
      this.orbitalClouds = [];
      this.orbitalAccretion = [];
      this.survivingClouds = [];
      this.victoryMotes = [];

      // Streetlamp & NYC Car zero-G anchors (homage to Video 1 upgraded to Video 2 dark realism)
      this.anchorLamp = { baseX: 255, baseY: 162, x: 255, y: 162, rot: -0.34, vx: 0, vy: 0, vrot: 0, sparkT: 0 };
      this.anchorCar = { baseX: 525, baseY: 146, x: 525, y: 146, rot: 0.24, vx: 0, vy: 0, vrot: 0 };

      this._initStaticScene();
      this._initOrbitalAssets();
      this.resetDynamic();
    }

    _initOrbitalAssets() {
      // Deterministic jagged molten planetary fragments for Earth-96283 shatter -> singularity collapse
      const singX = this.W * 0.56;
      const singY = this.H * 0.30;
      const e1CX = this.W * 0.40;
      const e1CY = this.H * 0.38;
      const e1R = this.H * 0.56;

      this.orbitalShards = [];
      for (let i = 0; i < 86; i++) {
        // Place fragments across the Doomed Earth-96283 disc
        const ang = rand(0, Math.PI * 2);
        const radFrac = Math.pow(Math.random(), 0.58);
        const px = e1CX + Math.cos(ang) * e1R * radFrac;
        const py = e1CY + Math.sin(ang) * e1R * radFrac;

        // Outward shatter direction away from core
        const outAng = Math.atan2(py - singY, px - singX) + rand(-0.28, 0.28);
        const burstDist = rand(26, 138) * (0.45 + radFrac * 0.85);

        // Irregular rocky polygon contour
        const verts = [];
        const vCount = 5 + (i % 3);
        const baseSize = rand(4.5, 22) * (1.2 - radFrac * 0.35);
        for (let v = 0; v < vCount; v++) {
          const va = (v / vCount) * Math.PI * 2;
          const vr = baseSize * rand(0.55, 1.15);
          verts.push({ x: Math.cos(va) * vr, y: Math.sin(va) * vr });
        }

        this.orbitalShards.push({
          ox: px,
          oy: py,
          bx: px + Math.cos(outAng) * burstDist,
          by: py + Math.sin(outAng) * burstDist,
          rot: rand(0, Math.PI * 2),
          vrot: rand(-2.8, 2.8),
          swirl: rand(-0.7, 0.7),
          delay: clamp(radFrac * 0.28 + rand(0, 0.1), 0, 0.36),
          hot: Math.random() < 0.62,
          size: baseSize,
          verts,
        });
      }

      // Fiery molten magma cloud plumes torn off the shattering Earth & sucked into the singularity
      this.orbitalClouds = [];
      for (let i = 0; i < 52; i++) {
        const ang = rand(0, Math.PI * 2);
        const radFrac = rand(0.12, 1.05);
        const px = e1CX + Math.cos(ang) * e1R * radFrac;
        const py = e1CY + Math.sin(ang) * e1R * radFrac;
        const outAng = Math.atan2(py - singY, px - singX);
        const burst = rand(20, 110);
        this.orbitalClouds.push({
          ox: px,
          oy: py,
          bx: px + Math.cos(outAng) * burst,
          by: py + Math.sin(outAng) * burst,
          r: rand(26, 78),
          delay: clamp(radFrac * 0.22 + rand(0, 0.12), 0, 0.34),
          hue: rand(12, 38),
          alpha: rand(0.28, 0.65),
        });
      }

      // Curving inward gravitational accretion suction filaments
      this.orbitalAccretion = [];
      for (let i = 0; i < 42; i++) {
        this.orbitalAccretion.push({
          angle: (i / 42) * Math.PI * 2 + rand(-0.08, 0.08),
          outerR: rand(180, 560),
          curve: rand(-0.42, 0.42),
          width: rand(2.2, 8.5),
          phase: rand(0, 1),
          warm: i % 3 !== 0,
        });
      }

      // Detailed atmospheric cloud bands on the Surviving Blue Earth (lower-right!)
      this.survivingClouds = [];
      for (let i = 0; i < 36; i++) {
        this.survivingClouds.push({
          xOff: rand(-0.88, 0.45),
          yOff: rand(-0.92, 0.15),
          rx: rand(38, 155),
          ry: rand(14, 46),
          rot: rand(-0.65, 0.25),
          alpha: rand(0.14, 0.38),
        });
      }

      // Warm golden celebration light motes for What If Saved ending
      this.victoryMotes = [];
      for (let i = 0; i < 48; i++) {
        this.victoryMotes.push({
          x: rand(0, this.W),
          y: rand(0, this.H),
          vx: rand(-12, 18),
          vy: rand(-42, -14),
          r: rand(1.5, 4.2),
          phase: rand(0, Math.PI * 2),
        });
      }
    }

    _initStaticScene() {
      // Deep space stars visible near the Incursion horizon
      for (let i = 0; i < 95; i++) {
        this.stars.push({
          x: Math.random() * this.W,
          y: Math.random() * (this.H * 0.55),
          r: rand(0.5, 1.8),
          a: rand(0.25, 0.9),
          twinkle: rand(0, Math.PI * 2),
        });
      }

      // Generate 3 parallax layers of shattered ruined skyscrapers
      this.buildingsFar = this._makeSkyline(16, 170, 320, 0.45);
      this.buildingsMid = this._makeSkyline(13, 195, 390, 0.72);
      this.buildingsNear = this._makeSkyline(9, 130, 310, 1.0);

      // Rolling dark ash/smoke plumes
      for (let i = 0; i < 14; i++) {
        this.smokeClouds.push({
          x: rand(-120, this.W + 120),
          y: rand(this.H * 0.48, this.H * 0.92),
          r: rand(90, 210),
          vx: rand(-14, -5),
          alpha: rand(0.08, 0.19),
          warmth: Math.random() > 0.55 ? 1 : 0,
        });
      }
    }

    _makeSkyline(count, minH, maxH, detailScale) {
      const list = [];
      const step = this.W / count;
      for (let i = 0; i < count; i++) {
        const w = rand(step * 0.62, step * 1.12);
        const h = rand(minH, maxH);
        const x = i * step + rand(-18, 12);
        const brokenLeft = rand(0, 36);
        const brokenRight = rand(0, 44);
        const midJag = rand(0.25, 0.75);
        const midDip = rand(8, 42);

        // Exposed rebar spikes on shattered rooftop
        const rebar = [];
        const rebarCount = Math.floor(rand(2, 6) * detailScale);
        for (let r = 0; r < rebarCount; r++) {
          rebar.push({
            rx: rand(6, w - 6),
            len: rand(10, 28) * detailScale,
            lean: rand(-0.35, 0.35),
          });
        }

        // Faint fire / broken window glints
        const windows = [];
        const cols = Math.max(2, Math.floor(w / 18));
        const rows = Math.max(3, Math.floor(h / 26));
        for (let c = 0; c < cols; c++) {
          for (let r = 0; r < rows; r++) {
            if (Math.random() < 0.11 * detailScale) {
              windows.push({
                wx: 8 + c * ((w - 16) / cols),
                wy: 28 + r * ((h - 48) / rows),
                ww: rand(4, 9),
                wh: rand(5, 11),
                fire: Math.random() < 0.52,
                flicker: rand(0, Math.PI * 2),
              });
            }
          }
        }

        list.push({ x, w, h, brokenLeft, brokenRight, midJag, midDip, rebar, windows });
      }
      return list;
    }

    resetDynamic() {
      this.particles = [];
      this.shockwaves = [];
      this.bombTrail = [];
      this.embers = [];
      this.ash = [];
      this.floatingDebris = [];
      this.magneticScrap = [];

      // Reset hero floating anchors
      this.anchorLamp = { baseX: 255, baseY: 162, x: 255, y: 162, rot: -0.34, vx: 0, vy: 0, vrot: 0, sparkT: 0 };
      this.anchorCar = { baseX: 525, baseY: 146, x: 525, y: 146, rot: 0.24, vx: 0, vy: 0, vrot: 0 };

      // Rising glowing embers
      for (let i = 0; i < 62; i++) {
        this.embers.push({
          x: rand(0, this.W),
          y: rand(0, this.H),
          vx: rand(-18, 22),
          vy: rand(-55, -16),
          size: rand(1.1, 3.2),
          alpha: rand(0.35, 0.95),
          hue: rand(14, 42),
          phase: rand(0, Math.PI * 2),
        });
      }

      // Drifting dark volcanic/urban ash flakes
      for (let i = 0; i < 44; i++) {
        this.ash.push({
          x: rand(0, this.W),
          y: rand(0, this.H),
          vx: rand(-26, -6),
          vy: rand(-14, 14),
          size: rand(1.5, 4.2),
          rot: rand(0, Math.PI * 2),
          vrot: rand(-2, 2),
          alpha: rand(0.18, 0.45),
        });
      }

      // Zero-G tumbling concrete chunks, glass shards, girders
      const kinds = ["chunk", "girder", "shard", "plate"];
      for (let i = 0; i < 26; i++) {
        this.floatingDebris.push({
          x: rand(50, this.W - 50),
          y: rand(70, this.H - 130),
          baseY: 0,
          vx: rand(-4, 4),
          vy: rand(-6, 4),
          rot: rand(0, Math.PI * 2),
          vrot: rand(-0.6, 0.6),
          size: rand(6, 20),
          kind: kinds[i % kinds.length],
          depth: rand(0.45, 1.0),
          bobPhase: rand(0, Math.PI * 2),
        });
      }

      // Orbiting metallic scrap pulled around Magneto's electromagnetic field
      for (let i = 0; i < 18; i++) {
        this.magneticScrap.push({
          angle: rand(0, Math.PI * 2),
          radiusX: rand(44, 128),
          radiusY: rand(22, 74),
          speed: rand(1.2, 3.1) * (Math.random() < 0.5 ? 1 : -1),
          size: rand(3, 9),
          tilt: rand(-0.5, 0.5),
        });
      }
    }

    spawnSparks(x, y, count, color = "#fbbf24", speedMin = 80, speedMax = 340, lifeMax = 0.65) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = rand(speedMin, speedMax);
        this.particles.push({
          kind: "spark",
          x,
          y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          life: rand(lifeMax * 0.4, lifeMax),
          maxLife: lifeMax,
          size: rand(1.5, 3.8),
          color,
          drag: 0.94,
          gravity: 160,
        });
      }
    }

    spawnWebDroplets(x, y, dirX, dirY, count = 12) {
      for (let i = 0; i < count; i++) {
        const spread = rand(-0.55, 0.55);
        const baseA = Math.atan2(dirY, dirX) + spread;
        const sp = rand(70, 260);
        this.particles.push({
          kind: "web",
          x,
          y,
          vx: Math.cos(baseA) * sp,
          vy: Math.sin(baseA) * sp,
          life: rand(0.35, 0.85),
          maxLife: 0.85,
          size: rand(1.6, 3.6),
          color: "#f8fafc",
          drag: 0.93,
          gravity: 210,
        });
      }
    }

    spawnShockwave(x, y, maxR, color, lineWidth = 5, duration = 0.65) {
      this.shockwaves.push({
        x,
        y,
        r: 12,
        maxR,
        color,
        lineWidth,
        t: 0,
        duration,
      });
    }

    triggerBlastImpulse(cx, cy) {
      // Blast the floating streetlamp, NYC car, and all zero-G debris outward!
      const blastObj = (obj, mult = 1) => {
        const dx = obj.x - cx;
        const dy = obj.y - cy;
        const d = Math.hypot(dx, dy) || 1;
        const force = clamp(950 / (d * 0.0045 + 0.65), 240, 1100) * mult;
        obj.vx = (dx / d) * force;
        obj.vy = (dy / d) * force - 120;
        obj.vrot = rand(-9, 9);
      };
      blastObj(this.anchorLamp, 1.05);
      blastObj(this.anchorCar, 1.0);
      for (const d of this.floatingDebris) {
        blastObj(d, 1.15);
      }

      // Massive radial debris, fireballs, glowing cinders & smoke plumes
      this.spawnShockwave(cx, cy, 1380, "rgba(255, 245, 220, 0.95)", 14, 0.95);
      this.spawnShockwave(cx, cy, 1120, "rgba(251, 146, 60, 0.85)", 22, 1.25);
      this.spawnShockwave(cx, cy, 820, "rgba(239, 68, 68, 0.7)", 12, 1.55);

      for (let i = 0; i < 150; i++) {
        const a = rand(-Math.PI, 0.15); // mostly erupting upward & outward from city street
        const sp = rand(180, 1280);
        const isChunk = i < 42;
        this.particles.push({
          kind: isChunk ? "debris" : "fire",
          x: cx + rand(-28, 28),
          y: cy + rand(-18, 12),
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          life: rand(0.9, 2.5),
          maxLife: 2.5,
          size: isChunk ? rand(4, 14) : rand(3, 18),
          color: isChunk
            ? "#1e293b"
            : ["#fff7ed", "#fde047", "#fb923c", "#f97316", "#dc2626"][i % 5],
          drag: isChunk ? 0.985 : 0.955,
          gravity: isChunk ? 480 : -40,
          rot: rand(0, Math.PI * 2),
          vrot: rand(-12, 12),
        });
      }
    }

    pushBombTrail(x, y, armed) {
      this.bombTrail.push({ x, y, life: 0.45, maxLife: 0.45, armed });
      if (this.bombTrail.length > 48) this.bombTrail.shift();
    }

    update(dt, time, blasted) {
      // Smoke clouds drift
      for (const c of this.smokeClouds) {
        c.x += c.vx * dt;
        if (c.x < -c.r * 1.4) c.x = this.W + c.r * 1.2;
      }

      // Embers rise
      for (const e of this.embers) {
        e.x += (e.vx + Math.sin(time * 2.1 + e.phase) * 14) * dt;
        e.y += e.vy * dt;
        if (e.y < -15) {
          e.y = this.H + 15;
          e.x = rand(0, this.W);
        }
        if (e.x < -20) e.x = this.W + 20;
        if (e.x > this.W + 20) e.x = -20;
      }

      // Ash drifts
      for (const a of this.ash) {
        a.x += a.vx * dt;
        a.y += (a.vy + Math.sin(time * 1.5 + a.rot) * 10) * dt;
        a.rot += a.vrot * dt;
        if (a.x < -20) a.x = this.W + 20;
        if (a.y < -20) a.y = this.H + 20;
        if (a.y > this.H + 20) a.y = -20;
      }

      // Anchors (gentle zero-G hover before blast; violent radial fling after blast)
      if (!blasted) {
        this.anchorLamp.x = this.anchorLamp.baseX + Math.sin(time * 0.95) * 6;
        this.anchorLamp.y = this.anchorLamp.baseY + Math.cos(time * 1.1) * 8;
        this.anchorLamp.rot = -0.34 + Math.sin(time * 0.7) * 0.05;
        this.anchorLamp.sparkT -= dt;
        if (this.anchorLamp.sparkT <= 0) {
          this.anchorLamp.sparkT = rand(0.9, 2.4);
          this.spawnSparks(this.anchorLamp.x - 16, this.anchorLamp.y - 38, 6, "#fde047", 35, 130, 0.45);
        }

        this.anchorCar.x = this.anchorCar.baseX + Math.cos(time * 0.78) * 9;
        this.anchorCar.y = this.anchorCar.baseY + Math.sin(time * 0.95) * 7;
        this.anchorCar.rot = 0.24 + Math.sin(time * 0.55) * 0.06;
      } else {
        for (const obj of [this.anchorLamp, this.anchorCar]) {
          obj.x += obj.vx * dt;
          obj.y += obj.vy * dt;
          obj.rot += obj.vrot * dt;
        }
      }

      // Floating zero-G debris
      for (const d of this.floatingDebris) {
        if (!blasted) {
          d.x += d.vx * dt;
          d.y += (d.vy + Math.sin(time * 1.1 + d.bobPhase) * 6) * dt;
          d.rot += d.vrot * dt;
          if (d.x < -40) d.x = this.W + 40;
          if (d.x > this.W + 40) d.x = -40;
          if (d.y < 30) d.y = this.H - 130;
          if (d.y > this.H - 110) d.y = 40;
        } else {
          d.x += d.vx * dt;
          d.y += d.vy * dt;
          d.rot += d.vrot * dt;
        }
      }

      // Orbiting magnetic scrap
      for (const s of this.magneticScrap) {
        s.angle += s.speed * dt;
      }

      // Bomb dive trail decay
      for (let i = this.bombTrail.length - 1; i >= 0; i--) {
        this.bombTrail[i].life -= dt;
        if (this.bombTrail[i].life <= 0) this.bombTrail.splice(i, 1);
      }

      // Active particles
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        const damp = Math.pow(p.drag || 0.95, dt * 60);
        p.vx *= damp;
        p.vy = p.vy * damp + (p.gravity || 0) * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.rot !== undefined) p.rot += (p.vrot || 0) * dt;
      }

      // Shockwave rings
      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const sw = this.shockwaves[i];
        sw.t += dt;
        if (sw.t >= sw.duration) {
          this.shockwaves.splice(i, 1);
          continue;
        }
        const p = sw.t / sw.duration;
        const ease = 1 - Math.pow(1 - p, 3);
        sw.r = lerp(12, sw.maxR, ease);
      }
    }

    // =========================================================================
    // LAYER 1: INCURSION SKY + EARTH CURVED ATMOSPHERE + RUINED SKYLINE
    // =========================================================================
    drawBackdrop(ctx, time, explosionIntensity = 0) {
      const { W, H } = this;

      // Deep dark incursion void gradient
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, "#03050b");
      sky.addColorStop(0.32, "#0b1122");
      sky.addColorStop(0.68, "#16111c");
      sky.addColorStop(1, "#1f0e0d");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Stars in upper deep space
      ctx.save();
      for (const s of this.stars) {
        const tw = 0.65 + 0.35 * Math.sin(time * 2.2 + s.twinkle);
        ctx.fillStyle = `rgba(226, 232, 240, ${s.a * tw})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // COLLIDING EARTH INCURSION CLOUD BANDS (amber-rust cosmic horizon, echoing Video 2 00:03)
      ctx.save();
      const incGlow = ctx.createRadialGradient(W * 0.28, H * 0.14, 30, W * 0.28, H * 0.14, W * 0.62);
      incGlow.addColorStop(0, "rgba(234, 88, 12, 0.22)");
      incGlow.addColorStop(0.38, "rgba(153, 27, 27, 0.14)");
      incGlow.addColorStop(0.7, "rgba(30, 58, 138, 0.1)");
      incGlow.addColorStop(1, "rgba(3, 5, 11, 0)");
      ctx.fillStyle = incGlow;
      ctx.fillRect(0, 0, W, H * 0.7);

      // Glowing blue curved planetary atmosphere limb (iconic visual from Video 2!)
      const planetR = W * 1.48;
      const planetCX = W * 0.42;
      const planetCY = H * 0.36 + planetR;

      // Outer atmospheric cyan halo
      ctx.beginPath();
      ctx.arc(planetCX, planetCY, planetR + 12, Math.PI * 1.15, Math.PI * 1.85);
      ctx.strokeStyle = "rgba(56, 189, 248, 0.14)";
      ctx.lineWidth = 34;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(planetCX, planetCY, planetR + 2, Math.PI * 1.16, Math.PI * 1.84);
      ctx.strokeStyle = "rgba(125, 211, 252, 0.52)";
      ctx.lineWidth = 6;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(planetCX, planetCY, planetR, Math.PI * 1.17, Math.PI * 1.83);
      ctx.strokeStyle = "rgba(224, 242, 254, 0.72)";
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Subtle shadowed planetary body darkening below the atmospheric rim
      ctx.beginPath();
      ctx.arc(planetCX, planetCY, planetR - 1, Math.PI * 1.12, Math.PI * 1.88);
      ctx.fillStyle = "rgba(4, 7, 15, 0.55)";
      ctx.fill();
      ctx.restore();

      // Distant urban fire glow from below the ruins
      const fireBase = ctx.createLinearGradient(0, H * 0.52, 0, H);
      fireBase.addColorStop(0, "rgba(234, 88, 12, 0)");
      fireBase.addColorStop(0.65, `rgba(194, 65, 12, ${0.14 + explosionIntensity * 0.35})`);
      fireBase.addColorStop(1, `rgba(249, 115, 22, ${0.26 + explosionIntensity * 0.45})`);
      ctx.fillStyle = fireBase;
      ctx.fillRect(0, H * 0.52, W, H * 0.48);

      // 3-layer ruined metropolis skyline
      this._drawSkylineLayer(ctx, this.buildingsFar, "#0c1220", "#162033", time, 0.38);
      this._drawSmokeLayer(ctx, 0, 7);
      this._drawSkylineLayer(ctx, this.buildingsMid, "#090d17", "#121a2a", time, 0.65);
      this._drawSkylineLayer(ctx, this.buildingsNear, "#05070e", "#0e1320", time, 1.0);
      this._drawSmokeLayer(ctx, 7, this.smokeClouds.length);

      // Ruined street rubble silhouette at bottom
      ctx.save();
      ctx.fillStyle = "#04060b";
      ctx.beginPath();
      ctx.moveTo(0, H);
      ctx.lineTo(0, H - 34);
      for (let x = 0; x <= W; x += 48) {
        const mound = Math.sin(x * 0.017) * 14 + Math.cos(x * 0.043) * 9;
        ctx.lineTo(x, H - 30 - Math.max(0, mound));
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    _drawSkylineLayer(ctx, buildings, fill, rimColor, time, intensity) {
      const H = this.H;
      ctx.save();
      for (const b of buildings) {
        const topY = H - b.h;
        ctx.beginPath();
        ctx.moveTo(b.x, H);
        ctx.lineTo(b.x, topY + b.brokenLeft);
        ctx.lineTo(b.x + b.w * b.midJag, topY + b.midDip);
        ctx.lineTo(b.x + b.w, topY + b.brokenRight);
        ctx.lineTo(b.x + b.w, H);
        ctx.closePath();

        ctx.fillStyle = fill;
        ctx.fill();

        // Subtle rim-light on shattered top edge from the Incursion sky
        ctx.strokeStyle = rimColor;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(b.x, topY + b.brokenLeft);
        ctx.lineTo(b.x + b.w * b.midJag, topY + b.midDip);
        ctx.lineTo(b.x + b.w, topY + b.brokenRight);
        ctx.stroke();

        // Exposed jagged rebar rods
        ctx.strokeStyle = "rgba(100, 116, 139, 0.35)";
        ctx.lineWidth = 1;
        for (const r of b.rebar) {
          const rx = b.x + r.rx;
          const tFrac = r.rx / b.w;
          const ry =
            tFrac < b.midJag
              ? lerp(topY + b.brokenLeft, topY + b.midDip, tFrac / b.midJag)
              : lerp(topY + b.midDip, topY + b.brokenRight, (tFrac - b.midJag) / (1 - b.midJag));
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx + Math.sin(r.lean) * r.len, ry - r.len);
          ctx.stroke();
        }

        // Faint smoldering/broken windows
        for (const win of b.windows) {
          const fl = 0.55 + 0.45 * Math.sin(time * 5.2 + win.flicker);
          ctx.fillStyle = win.fire
            ? `rgba(249, 115, 22, ${0.28 * intensity * fl})`
            : `rgba(148, 163, 184, ${0.12 * intensity})`;
          ctx.fillRect(b.x + win.wx, topY + win.wy, win.ww, win.wh);
        }
      }
      ctx.restore();
    }

    _drawSmokeLayer(ctx, startIdx, endIdx) {
      ctx.save();
      for (let i = startIdx; i < endIdx; i++) {
        const c = this.smokeClouds[i];
        const g = ctx.createRadialGradient(c.x, c.y, c.r * 0.1, c.x, c.y, c.r);
        if (c.warmth) {
          g.addColorStop(0, `rgba(124, 45, 18, ${c.alpha})`);
          g.addColorStop(0.55, `rgba(30, 24, 34, ${c.alpha * 0.7})`);
          g.addColorStop(1, "rgba(10, 12, 20, 0)");
        } else {
          g.addColorStop(0, `rgba(51, 65, 85, ${c.alpha})`);
          g.addColorStop(0.6, `rgba(15, 23, 42, ${c.alpha * 0.6})`);
          g.addColorStop(1, "rgba(5, 8, 16, 0)");
        }
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // =========================================================================
    // LAYER 2: ZERO-G FLOATING DEBRIS + STREETLAMP & NYC CAR ANCHORS
    // =========================================================================
    drawFloatingEnvironment(ctx, time) {
      // Zero-G debris chunks & steel girders
      ctx.save();
      for (const d of this.floatingDebris) {
        ctx.save();
        ctx.translate(d.x, d.y);
        ctx.rotate(d.rot);
        ctx.globalAlpha = 0.55 + d.depth * 0.4;

        if (d.kind === "girder") {
          ctx.fillStyle = "#1e293b";
          ctx.strokeStyle = "rgba(148, 163, 184, 0.35)";
          ctx.lineWidth = 1;
          ctx.fillRect(-d.size * 1.1, -d.size * 0.25, d.size * 2.2, d.size * 0.5);
          ctx.strokeRect(-d.size * 1.1, -d.size * 0.25, d.size * 2.2, d.size * 0.5);
        } else if (d.kind === "shard") {
          ctx.fillStyle = "rgba(186, 230, 253, 0.24)";
          ctx.strokeStyle = "rgba(186, 230, 253, 0.55)";
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.moveTo(0, -d.size * 0.7);
          ctx.lineTo(d.size * 0.5, d.size * 0.2);
          ctx.lineTo(-d.size * 0.4, d.size * 0.6);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else {
          ctx.fillStyle = "#172030";
          ctx.strokeStyle = "rgba(251, 146, 60, 0.25)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(-d.size * 0.6, -d.size * 0.4);
          ctx.lineTo(d.size * 0.5, -d.size * 0.55);
          ctx.lineTo(d.size * 0.7, d.size * 0.35);
          ctx.lineTo(-d.size * 0.3, d.size * 0.55);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }
      ctx.restore();

      // Anchor 1: Bent NYC Cast-Iron Streetlamp
      this._drawStreetlamp(ctx, this.anchorLamp, time);

      // Anchor 2: Floating Battered NYC Sedan/Cab
      this._drawFloatingCar(ctx, this.anchorCar, time);
    }

    _drawStreetlamp(ctx, lamp, time) {
      ctx.save();
      ctx.translate(lamp.x, lamp.y);
      ctx.rotate(lamp.rot);

      // Tapered metal pole with rim highlight
      const poleGrad = ctx.createLinearGradient(-8, 0, 8, 0);
      poleGrad.addColorStop(0, "#0f172a");
      poleGrad.addColorStop(0.5, "#334155");
      poleGrad.addColorStop(1, "#0f172a");
      ctx.fillStyle = poleGrad;
      ctx.beginPath();
      ctx.moveTo(-5, 58);
      ctx.lineTo(-3, -44);
      ctx.lineTo(3, -44);
      ctx.lineTo(6, 58);
      ctx.closePath();
      ctx.fill();

      // Broken jagged bottom base
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-5, 58);
      ctx.lineTo(-2, 66);
      ctx.lineTo(3, 60);
      ctx.lineTo(6, 67);
      ctx.stroke();

      // Lamp head + curved arm
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, -40);
      ctx.quadraticCurveTo(0, -56, 20, -54);
      ctx.stroke();

      ctx.fillStyle = "#1e293b";
      ctx.beginPath();
      ctx.ellipse(22, -52, 11, 5, 0.1, 0, Math.PI * 2);
      ctx.fill();

      // Flickering dying warm sodium lamp glow
      const flicker = Math.sin(time * 18) * Math.sin(time * 7.3) > -0.25 ? 1 : 0.15;
      const g = ctx.createRadialGradient(22, -48, 1, 22, -48, 34);
      g.addColorStop(0, `rgba(254, 240, 138, ${0.85 * flicker})`);
      g.addColorStop(0.4, `rgba(251, 146, 60, ${0.35 * flicker})`);
      g.addColorStop(1, "rgba(251, 146, 60, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(22, -48, 34, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    _drawFloatingCar(ctx, car, time) {
      ctx.save();
      ctx.translate(car.x, car.y);
      ctx.rotate(car.rot);

      // Battered NYC taxi/sedan silhouette
      ctx.fillStyle = "#1e2433";
      ctx.strokeStyle = "rgba(148, 163, 184, 0.45)";
      ctx.lineWidth = 1.5;

      // Body chassis
      ctx.beginPath();
      ctx.moveTo(-48, 8);
      ctx.lineTo(-44, -4);
      ctx.lineTo(-24, -7);
      ctx.lineTo(-12, -22);
      ctx.lineTo(18, -22);
      ctx.lineTo(30, -6);
      ctx.lineTo(48, -2);
      ctx.lineTo(48, 10);
      ctx.lineTo(-46, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Faded NYC yellow stripe / taxi roof sign
      ctx.fillStyle = "rgba(234, 179, 8, 0.48)";
      ctx.fillRect(-44, 1, 90, 4);
      ctx.fillStyle = "rgba(250, 204, 21, 0.55)";
      ctx.fillRect(-5, -27, 13, 5);

      // Shattered windows
      ctx.fillStyle = "rgba(56, 189, 248, 0.16)";
      ctx.beginPath();
      ctx.moveTo(-20, -7);
      ctx.lineTo(-10, -19);
      ctx.lineTo(2, -19);
      ctx.lineTo(2, -7);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(6, -7);
      ctx.lineTo(6, -19);
      ctx.lineTo(16, -19);
      ctx.lineTo(25, -7);
      ctx.closePath();
      ctx.fill();

      // Wheels
      for (const wx of [-27, 27]) {
        ctx.fillStyle = "#090d16";
        ctx.beginPath();
        ctx.arc(wx, 11, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = "#64748b";
        ctx.beginPath();
        ctx.arc(wx, 11, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Dim flickering headlight beam
      const hl = 0.5 + 0.5 * Math.sin(time * 13);
      const beam = ctx.createLinearGradient(48, 0, 125, 10);
      beam.addColorStop(0, `rgba(254, 249, 195, ${0.42 * hl})`);
      beam.addColorStop(1, "rgba(254, 249, 195, 0)");
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(47, -2);
      ctx.lineTo(125, -18);
      ctx.lineTo(125, 22);
      ctx.lineTo(47, 5);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }

    // =========================================================================
    // LAYER 3: MAGNETO ELECTROMAGNETIC FIELD (FERROKINESIS, NOT TELEKINESIS!)
    // =========================================================================
    drawElectromagneticField(ctx, handX, handY, bombX, bombY, strength, surging, time) {
      if (strength <= 0.02) return;

      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      const dx = bombX - handX;
      const dy = bombY - handY;
      const dist = Math.hypot(dx, dy) || 1;
      const ang = Math.atan2(dy, dx);

      // 1. Soft magnetic flux aura around the bomb
      const auraR = 48 + strength * 34 + (surging ? Math.sin(time * 28) * 9 : 0);
      const bombAura = ctx.createRadialGradient(bombX, bombY, 10, bombX, bombY, auraR);
      bombAura.addColorStop(0, `rgba(244, 63, 94, ${0.22 * strength})`);
      bombAura.addColorStop(0.55, `rgba(192, 38, 211, ${0.34 * strength})`);
      bombAura.addColorStop(0.85, `rgba(99, 102, 241, ${0.18 * strength})`);
      bombAura.addColorStop(1, "rgba(99, 102, 241, 0)");
      ctx.fillStyle = bombAura;
      ctx.beginPath();
      ctx.arc(bombX, bombY, auraR, 0, Math.PI * 2);
      ctx.fill();

      // 2. Palm emitter glow on Magneto's outstretched gauntlet
      const palmGlow = ctx.createRadialGradient(handX, handY, 2, handX, handY, 42 + strength * 26);
      palmGlow.addColorStop(0, `rgba(255, 228, 255, ${0.75 * strength})`);
      palmGlow.addColorStop(0.35, `rgba(217, 70, 239, ${0.52 * strength})`);
      palmGlow.addColorStop(1, "rgba(192, 38, 211, 0)");
      ctx.fillStyle = palmGlow;
      ctx.beginPath();
      ctx.arc(handX, handY, 42 + strength * 26, 0, Math.PI * 2);
      ctx.fill();

      // 3. 3D-tilted electromagnetic Lorentz flux rings traveling from Bomb -> Magneto's palm (pulling!)
      const ringCount = 5;
      for (let i = 0; i < ringCount; i++) {
        // Rings flow FROM bomb TOWARD Magneto's hand to clearly communicate PULL force!
        const frac = 1 - ((time * (surging ? 1.85 : 0.95) + i / ringCount) % 1);
        const rx = lerp(handX, bombX, frac);
        const ry = lerp(handY, bombY, frac);
        const radius = lerp(12, 40, frac) * (0.65 + 0.45 * strength);
        const alpha = Math.sin(frac * Math.PI) * (0.38 + 0.52 * strength);

        ctx.save();
        ctx.translate(rx, ry);
        ctx.rotate(ang);
        ctx.strokeStyle = surging
          ? `rgba(251, 113, 133, ${alpha})`
          : `rgba(217, 70, 239, ${alpha})`;
        ctx.lineWidth = surging ? 2.6 : 1.9;
        ctx.beginPath();
        ctx.ellipse(0, 0, radius * 0.34, radius, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Inner cyan-violet harmonic ring
        ctx.strokeStyle = `rgba(129, 140, 248, ${alpha * 0.7})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(0, 0, radius * 0.24, radius * 0.76, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 4. Crackling electromagnetic flux arcs bridging Magneto's hand & the metallic warhead
      const arcCount = surging ? 4 : 2;
      for (let a = 0; a < arcCount; a++) {
        ctx.beginPath();
        ctx.moveTo(handX, handY);
        const segs = 9;
        for (let s = 1; s < segs; s++) {
          const t = s / segs;
          const bx = lerp(handX, bombX, t);
          const by = lerp(handY, bombY, t);
          const perpX = -dy / dist;
          const perpY = dx / dist;
          const jitter =
            Math.sin(time * 32 + s * 2.4 + a * 3.1) *
            Math.sin(t * Math.PI) *
            (surging ? 28 : 16) *
            strength;
          ctx.lineTo(bx + perpX * jitter, by + perpY * jitter);
        }
        ctx.lineTo(bombX, bombY);
        ctx.strokeStyle =
          a === 0
            ? `rgba(245, 208, 254, ${0.65 * strength})`
            : `rgba(244, 63, 94, ${0.42 * strength})`;
        ctx.lineWidth = a === 0 ? 1.8 : 1.1;
        ctx.stroke();
      }

      ctx.restore();

      // 5. Orbiting magnetized metallic shards around the bomb / Magneto axis
      ctx.save();
      for (const s of this.magneticScrap) {
        const ox = bombX + Math.cos(s.angle) * s.radiusX * (0.7 + 0.3 * strength);
        const oy = bombY + Math.sin(s.angle) * s.radiusY * (0.7 + 0.3 * strength);
        ctx.save();
        ctx.translate(ox, oy);
        ctx.rotate(s.angle + s.tilt);
        ctx.fillStyle = "#94a3b8";
        ctx.strokeStyle = "rgba(217, 70, 239, 0.65)";
        ctx.lineWidth = 1;
        ctx.fillRect(-s.size, -s.size * 0.28, s.size * 2, s.size * 0.56);
        ctx.strokeRect(-s.size, -s.size * 0.28, s.size * 2, s.size * 0.56);
        ctx.restore();
      }
      ctx.restore();
    }

    // =========================================================================
    // LAYER 4: TACTICAL AIM ANGLE OVERLAY & MAGNETIC DRIFT WARNING
    // =========================================================================
    drawAimOverlay(ctx, wristX, wristY, aimAngleDeg, maxReach, bombX, bombY, predictedBombX, predictedBombY, magneticPull, alpha, interactiveMode, time) {
      if (alpha <= 0.01) return;

      const rad = (-aimAngleDeg * Math.PI) / 180;
      const endX = wristX + Math.cos(rad) * maxReach;
      const endY = wristY + Math.sin(rad) * maxReach;

      ctx.save();
      ctx.globalAlpha = alpha;

      // 1. Protractor angle arc anchored at Spidey's wrist
      const arcR = 96;
      ctx.strokeStyle = "rgba(56, 189, 248, 0.28)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(wristX, wristY, arcR, -Math.PI * 0.38, -Math.PI * 0.04);
      ctx.stroke();

      // Horizontal baseline tick
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = "rgba(148, 163, 184, 0.32)";
      ctx.beginPath();
      ctx.moveTo(wristX, wristY);
      ctx.lineTo(wristX + arcR + 24, wristY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Filled angle wedge
      ctx.fillStyle = interactiveMode ? "rgba(56, 189, 248, 0.16)" : "rgba(56, 189, 248, 0.1)";
      ctx.beginPath();
      ctx.moveTo(wristX, wristY);
      ctx.arc(wristX, wristY, arcR, rad, 0);
      ctx.closePath();
      ctx.fill();

      // Angle degree badge next to protractor
      const midA = rad * 0.5;
      const lx = wristX + Math.cos(midA) * (arcR + 28);
      const ly = wristY + Math.sin(midA) * (arcR + 28);
      ctx.font = '700 13px ui-monospace, "Cascadia Code", monospace';
      ctx.fillStyle = "#7dd3fc";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`${Math.round(aimAngleDeg)}°`, lx, ly);

      // 2. Ballistic organic web trajectory dashed line
      ctx.save();
      ctx.setLineDash([8, 7]);
      ctx.lineDashOffset = -time * 48;
      ctx.strokeStyle = interactiveMode ? "rgba(224, 242, 254, 0.85)" : "rgba(224, 242, 254, 0.65)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(wristX, wristY);
      ctx.lineTo(endX, endY);
      ctx.stroke();
      ctx.restore();

      // 3. Max Organic Web Reach tick reticle
      ctx.save();
      ctx.translate(endX, endY);
      ctx.rotate(rad);
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(0, 10);
      ctx.moveTo(-8, 0);
      ctx.lineTo(8, 0);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, 13, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(56, 189, 248, 0.55)";
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();

      // Max range micro-label
      ctx.font = '600 10px ui-monospace, monospace';
      ctx.fillStyle = "rgba(125, 211, 252, 0.8)";
      ctx.textAlign = "left";
      ctx.fillText("TẦM TƠ TỐI ĐA", endX + 16, endY + 4);

      // 4. Tactical Target Lock Diamond around the Incursion Bomb
      const pulse = 1 + 0.08 * Math.sin(time * 9);
      const rLock = 42 * pulse;
      ctx.save();
      ctx.translate(bombX, bombY);
      ctx.strokeStyle = "rgba(251, 191, 36, 0.78)";
      ctx.lineWidth = 1.6;
      const corner = 11;
      for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        ctx.beginPath();
        ctx.moveTo(sx * rLock, sy * (rLock - corner));
        ctx.lineTo(sx * rLock, sy * rLock);
        ctx.lineTo(sx * (rLock - corner), sy * rLock);
        ctx.stroke();
      }
      ctx.restore();

      // 5. Magnetic Drift Prediction Vector (shows Magneto pulling the bomb away!)
      if (magneticPull > 0.08) {
        const pdx = predictedBombX - bombX;
        const pdy = predictedBombY - bombY;
        const plen = Math.hypot(pdx, pdy);
        if (plen > 8) {
          ctx.save();
          ctx.setLineDash([4, 4]);
          ctx.strokeStyle = "rgba(244, 63, 94, 0.78)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(bombX, bombY);
          ctx.lineTo(predictedBombX, predictedBombY);
          ctx.stroke();
          ctx.setLineDash([]);

          // Ghost predicted bomb outline
          ctx.strokeStyle = "rgba(244, 63, 94, 0.5)";
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(predictedBombX, predictedBombY, 22, 0, Math.PI * 2);
          ctx.stroke();

          // Arrowhead
          const pa = Math.atan2(pdy, pdx);
          ctx.fillStyle = "#f43f5e";
          ctx.beginPath();
          ctx.moveTo(predictedBombX, predictedBombY);
          ctx.lineTo(predictedBombX - Math.cos(pa - 0.4) * 10, predictedBombY - Math.sin(pa - 0.4) * 10);
          ctx.lineTo(predictedBombX - Math.cos(pa + 0.4) * 10, predictedBombY - Math.sin(pa + 0.4) * 10);
          ctx.closePath();
          ctx.fill();

          ctx.font = '700 10px ui-monospace, monospace';
          ctx.fillStyle = "#fda4af";
          ctx.textAlign = "center";
          ctx.fillText(`LỰC KÉO TỪ TRƯỜNG (${Math.round(magneticPull * 100)}%)`, predictedBombX, predictedBombY - 28);
          ctx.restore();
        }
      }

      ctx.restore();
    }

    // =========================================================================
    // LAYER 5: BOMB PLUNGE TRAIL, PARTICLES, SHOCKWAVES & 4-PHASE EXPLOSION
    // =========================================================================
    drawBombDiveTrail(ctx) {
      if (this.bombTrail.length < 2) return;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let i = 1; i < this.bombTrail.length; i++) {
        const prev = this.bombTrail[i - 1];
        const cur = this.bombTrail[i];
        const frac = cur.life / cur.maxLife;
        ctx.strokeStyle = cur.armed
          ? `rgba(239, 68, 68, ${frac * 0.85})`
          : `rgba(56, 189, 248, ${frac * 0.6})`;
        ctx.lineWidth = frac * 24;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(prev.x, prev.y);
        ctx.lineTo(cur.x, cur.y);
        ctx.stroke();

        ctx.strokeStyle = `rgba(255, 237, 213, ${frac * 0.55})`;
        ctx.lineWidth = frac * 7;
        ctx.stroke();
      }
      ctx.restore();
    }

    drawParticlesAndEmbers(ctx) {
      // Ambient ash
      ctx.save();
      for (const a of this.ash) {
        ctx.save();
        ctx.translate(a.x, a.y);
        ctx.rotate(a.rot);
        ctx.fillStyle = `rgba(148, 163, 184, ${a.alpha})`;
        ctx.fillRect(-a.size * 0.5, -a.size * 0.3, a.size, a.size * 0.6);
        ctx.restore();
      }

      // Rising orange embers
      ctx.globalCompositeOperation = "lighter";
      for (const e of this.embers) {
        ctx.fillStyle = `hsla(${e.hue}, 96%, 62%, ${e.alpha})`;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // Dynamic particles (sparks, fire, web droplets, blast debris)
      for (const p of this.particles) {
        const f = clamp(p.life / p.maxLife, 0, 1);
        if (p.kind === "debris") {
          ctx.save();
          ctx.globalCompositeOperation = "source-over";
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot || 0);
          ctx.fillStyle = p.color;
          ctx.globalAlpha = f;
          ctx.fillRect(-p.size * 0.6, -p.size * 0.35, p.size * 1.2, p.size * 0.7);
          ctx.restore();
        } else if (p.kind === "spark") {
          ctx.strokeStyle = p.color;
          ctx.globalAlpha = f;
          ctx.lineWidth = p.size * 0.75;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - p.vx * 0.032, p.y - p.vy * 0.032);
          ctx.stroke();
        } else if (p.kind === "web") {
          ctx.globalCompositeOperation = "source-over";
          ctx.fillStyle = `rgba(248, 250, 252, ${f * 0.9})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * f, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.globalCompositeOperation = "lighter";
          ctx.fillStyle = p.color;
          ctx.globalAlpha = f * 0.85;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (0.4 + 0.8 * f), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();

      // Shockwave rings
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (const sw of this.shockwaves) {
        const p = sw.t / sw.duration;
        const alpha = (1 - p) * (1 - p);
        ctx.strokeStyle = sw.color;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = sw.lineWidth * (1 - p * 0.65);
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 4-Phase Cataclysmic Explosion (directly inspired by Video 2 00:23-00:48!)
    drawCataclysmicExplosion(ctx, cx, cy, blastTime, time) {
      if (blastTime <= 0) return;
      const { W, H } = this;

      // Phase A (0.0 -> 1.35s): Ground thermonuclear fireball + Mach dome + blistering anamorphic flare
      if (blastTime < 1.85) {
        const p = clamp(blastTime / 1.25, 0, 1);
        const ease = 1 - Math.pow(1 - p, 2.7);
        const coreR = lerp(24, 780, ease);

        ctx.save();
        ctx.globalCompositeOperation = "lighter";

        // Outer red-orange atmospheric scorch bloom
        const outer = ctx.createRadialGradient(cx, cy, coreR * 0.1, cx, cy, coreR * 1.45);
        outer.addColorStop(0, "rgba(255, 255, 255, 1)");
        outer.addColorStop(0.24, "rgba(254, 240, 138, 0.96)");
        outer.addColorStop(0.52, "rgba(249, 115, 22, 0.84)");
        outer.addColorStop(0.8, "rgba(185, 28, 28, 0.45)");
        outer.addColorStop(1, "rgba(127, 29, 29, 0)");
        ctx.fillStyle = outer;
        ctx.beginPath();
        ctx.arc(cx, cy, coreR * 1.45, 0, Math.PI * 2);
        ctx.fill();

        // Turbulent inner plasma lobes (no cartoon confetti triangles!)
        for (let i = 0; i < 9; i++) {
          const a = (i / 9) * Math.PI * 2 + time * 0.6;
          const dist = coreR * (0.28 + 0.14 * Math.sin(i * 3.1 + blastTime * 4));
          const lx = cx + Math.cos(a) * dist;
          const ly = cy + Math.sin(a) * dist * 0.85;
          const lr = coreR * (0.36 + 0.1 * Math.cos(i * 2.2));
          const lg = ctx.createRadialGradient(lx, ly, lr * 0.08, lx, ly, lr);
          lg.addColorStop(0, "rgba(255, 251, 235, 0.65)");
          lg.addColorStop(0.5, "rgba(251, 146, 60, 0.45)");
          lg.addColorStop(1, "rgba(220, 38, 38, 0)");
          ctx.fillStyle = lg;
          ctx.beginPath();
          ctx.arc(lx, ly, lr, 0, Math.PI * 2);
          ctx.fill();
        }

        // Cinema anamorphic horizontal lens flare across blast core
        const flareH = lerp(18, 95, Math.sin(p * Math.PI));
        const flare = ctx.createLinearGradient(0, cy, W, cy);
        flare.addColorStop(0, "rgba(255, 237, 213, 0)");
        flare.addColorStop(0.5, "rgba(255, 251, 235, 0.9)");
        flare.addColorStop(1, "rgba(255, 237, 213, 0)");
        ctx.fillStyle = flare;
        ctx.fillRect(0, cy - flareH * 0.5, W, flareH);

        ctx.restore();
      }

      // Phase B (0.55s -> 1.75s): Blinding Incandescent Whiteout (Video 2 frame 00:24!)
      let whiteAlpha = 0;
      if (blastTime >= 0.45 && blastTime < 1.15) {
        whiteAlpha = clamp((blastTime - 0.45) / 0.42, 0, 1);
      } else if (blastTime >= 1.15 && blastTime < 2.15) {
        whiteAlpha = 1 - clamp((blastTime - 1.15) / 1.0, 0, 1);
      }

      // Phase C (1.15s+): Movie-Accurate Orbital Shatter -> Singularity Implosion -> Cosmic Void!
      // Runs over 4.2 seconds so the player sees: shatter -> inward suction -> pinpoint blink -> empty space
      if (blastTime >= 1.15) {
        const orbP = clamp((blastTime - 1.15) / 4.2, 0, 1);
        this._drawOrbitalAftermath(ctx, orbP, time);
      }

      if (whiteAlpha > 0.005) {
        ctx.save();
        const wg = ctx.createRadialGradient(cx, cy, 40, W * 0.5, H * 0.5, W * 0.85);
        wg.addColorStop(0, `rgba(255, 255, 255, ${whiteAlpha})`);
        wg.addColorStop(0.7, `rgba(255, 247, 237, ${whiteAlpha * 0.96})`);
        wg.addColorStop(1, `rgba(254, 215, 170, ${whiteAlpha * 0.92})`);
        ctx.fillStyle = wg;
        ctx.fillRect(-80, -80, W + 160, H + 160);
        ctx.restore();
      }
    }

    _drawOrbitalAftermath(ctx, progress, time) {
      const { W, H } = this;
      const singX = W * 0.58;
      const singY = H * 0.30;
      const e1CX = W * 0.40;
      const e1CY = H * 0.38;
      const e1R = H * 0.56;

      // Sub-phases matching Video 2 (00:43 -> 00:55):
      // 0.00..0.24: Earth-96283 cracks & shatters outward into molten crust fragments + magma plumes
      // 0.24..0.78: Gravitational implosion pulls every fragment, magma cloud & planetary limb INTO (singX, singY)
      // 0.78..0.88: Final hyper-compressed white -> crimson-magenta pinpoint with horizontal flare, snaps out
      // 0.88..1.00: Complete empty cosmic void beside the Surviving Blue Earth!
      const shatterP = clamp(progress / 0.24, 0, 1);
      const collapseGlobal = clamp((progress - 0.22) / 0.58, 0, 1);
      const pinpointP = clamp((progress - 0.76) / 0.13, 0, 1);
      const vanished = progress >= 0.885;

      ctx.save();

      // 1. Deep cosmic void background + subtle distant starfield (padded against camera shake)
      ctx.fillStyle = "#010308";
      ctx.fillRect(-80, -80, W + 160, H + 160);

      for (const s of this.stars) {
        const tw = 0.6 + 0.4 * Math.sin(time * 2.0 + s.twinkle);
        ctx.fillStyle = `rgba(226, 232, 240, ${s.a * 0.72 * tw})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y * 1.75, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. DOOMED EARTH-96283 (Upper-Left Globe — fracturing & collapsing inward into the singularity!)
      if (!vanished && collapseGlobal < 0.92) {
        const planetShrink = 1 - Math.pow(collapseGlobal, 1.8) * 0.92;
        const curE1X = lerp(e1CX, singX, Math.pow(collapseGlobal, 2.0));
        const curE1Y = lerp(e1CY, singY, Math.pow(collapseGlobal, 2.0));
        const curE1R = Math.max(4, e1R * planetShrink);
        const limbAlpha = clamp(1 - collapseGlobal * 1.18, 0, 1);

        if (limbAlpha > 0.02) {
          ctx.save();
          ctx.globalAlpha = limbAlpha;

          // Dark planetary shadow sphere
          const bodyGrad = ctx.createRadialGradient(
            curE1X - curE1R * 0.45,
            curE1Y - curE1R * 0.2,
            curE1R * 0.1,
            curE1X,
            curE1Y,
            curE1R
          );
          bodyGrad.addColorStop(0, "#0b1930");
          bodyGrad.addColorStop(0.65, "#050b18");
          bodyGrad.addColorStop(1, "#02050c");
          ctx.fillStyle = bodyGrad;
          ctx.beginPath();
          ctx.arc(curE1X, curE1Y, curE1R, 0, Math.PI * 2);
          ctx.fill();

          // Left curved cyan atmospheric rim of Doomed Earth-96283 (Video 2 00:43–00:50!)
          ctx.strokeStyle = `rgba(56, 189, 248, ${0.72 * limbAlpha})`;
          ctx.lineWidth = 8 * planetShrink;
          ctx.beginPath();
          ctx.arc(curE1X, curE1Y, curE1R, Math.PI * 0.68, Math.PI * 1.42);
          ctx.stroke();

          ctx.strokeStyle = `rgba(186, 230, 253, ${0.85 * limbAlpha})`;
          ctx.lineWidth = 2.2 * planetShrink;
          ctx.beginPath();
          ctx.arc(curE1X, curE1Y, curE1R, Math.PI * 0.72, Math.PI * 1.38);
          ctx.stroke();

          // Blazing molten tectonic cracks ripping across the doomed planet before full collapse
          ctx.save();
          ctx.beginPath();
          ctx.arc(curE1X, curE1Y, curE1R, 0, Math.PI * 2);
          ctx.clip();
          ctx.globalCompositeOperation = "lighter";
          ctx.strokeStyle = `rgba(251, 146, 60, ${0.85 * limbAlpha})`;
          ctx.lineWidth = 3.2 * (0.5 + shatterP);
          for (let c = 0; c < 7; c++) {
            const ca = (c / 7) * Math.PI * 2 + 0.3;
            ctx.beginPath();
            ctx.moveTo(singX, singY);
            for (let step = 1; step <= 4; step++) {
              const frac = step / 4;
              const jag = Math.sin(c * 4.7 + step * 3.1) * 28 * planetShrink;
              ctx.lineTo(
                singX + Math.cos(ca) * curE1R * 1.1 * frac + Math.sin(ca) * jag,
                singY + Math.sin(ca) * curE1R * 1.1 * frac - Math.cos(ca) * jag
              );
            }
            ctx.stroke();
          }
          ctx.restore();
          ctx.restore();
        }
      }

      // 3. FIERY MAGMA PLUMES & DEBRIS CLOUDS (Expanding outward on shatter -> Sucked INWARD to singX, singY!)
      if (!vanished) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        for (const cl of this.orbitalClouds) {
          const localCollapse = clamp((collapseGlobal - cl.delay) / Math.max(0.18, 0.76 - cl.delay), 0, 1);
          const pullEase = Math.pow(localCollapse, 2.25);

          // Position: shatter outward from (ox, oy) -> (bx, by), then accelerate INWARD into (singX, singY)!
          const burstEase = 1 - Math.pow(1 - shatterP, 2.2);
          const midX = lerp(cl.ox, cl.bx, burstEase);
          const midY = lerp(cl.oy, cl.by, burstEase);
          const cx = lerp(midX, singX, pullEase);
          const cy = lerp(midY, singY, pullEase);

          const curR = cl.r * (0.75 + 0.45 * burstEase) * (1 - pullEase * 0.88);
          const a = cl.alpha * (1 - Math.pow(localCollapse, 3.0));
          if (a <= 0.01 || curR <= 1.5) continue;

          // Stretch cloud slightly along the suction vector toward singularity!
          const dx = singX - cx;
          const dy = singY - cy;
          const ang = Math.atan2(dy, dx);
          const stretch = 1 + localCollapse * 2.1;

          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(ang);
          ctx.scale(stretch, 1 / Math.sqrt(stretch));
          const g = ctx.createRadialGradient(0, 0, curR * 0.08, 0, 0, curR);
          g.addColorStop(0, `hsla(${cl.hue + 14}, 100%, 72%, ${a})`);
          g.addColorStop(0.45, `hsla(${cl.hue}, 95%, 52%, ${a * 0.72})`);
          g.addColorStop(1, "rgba(127, 29, 29, 0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(0, 0, curR, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // 4. INWARD GRAVITATIONAL ACCRETION STREAMS (Matching Video 2 00:47–00:51 inward rush!)
        if (collapseGlobal > 0.04 && collapseGlobal < 0.96) {
          const streamEnv = Math.sin(collapseGlobal * Math.PI);
          for (const st of this.orbitalAccretion) {
            // Animated inward sliding packet along curved suction line toward (singX, singY)
            const flow = 1 - ((progress * 2.8 + st.phase) % 1);
            const rOuter = st.outerR * (1 - collapseGlobal * 0.76) * (0.45 + 0.55 * flow);
            const rInner = Math.max(4, rOuter * 0.22);
            const a1 = st.angle + st.curve * (1 - collapseGlobal);
            const a2 = st.angle + st.curve * 0.25;

            const x1 = singX + Math.cos(a1) * rOuter;
            const y1 = singY + Math.sin(a1) * rOuter;
            const ctrlX = singX + Math.cos((a1 + a2) * 0.5 + 0.14) * ((rOuter + rInner) * 0.52);
            const ctrlY = singY + Math.sin((a1 + a2) * 0.5 + 0.14) * ((rOuter + rInner) * 0.52);
            const x2 = singX + Math.cos(a2) * rInner;
            const y2 = singY + Math.sin(a2) * rInner;

            const lg = ctx.createLinearGradient(x1, y1, x2, y2);
            lg.addColorStop(0, "rgba(180, 40, 15, 0)");
            lg.addColorStop(0.55, st.warm ? `rgba(249, 115, 22, ${0.42 * streamEnv})` : `rgba(253, 186, 116, ${0.34 * streamEnv})`);
            lg.addColorStop(1, `rgba(255, 247, 237, ${0.65 * streamEnv})`);

            ctx.strokeStyle = lg;
            ctx.lineWidth = st.width * (1 - collapseGlobal * 0.6);
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.quadraticCurveTo(ctrlX, ctrlY, x2, y2);
            ctx.stroke();
          }
        }
        ctx.restore();

        // 5. JAGGED SHATTERED PLANETARY CRUST SHARDS (Breaking apart -> Spiraling INWARD to 1 point!)
        ctx.save();
        for (const sh of this.orbitalShards) {
          const localCollapse = clamp((collapseGlobal - sh.delay) / Math.max(0.16, 0.74 - sh.delay), 0, 1);
          if (localCollapse >= 0.995) continue;

          const burstEase = 1 - Math.pow(1 - shatterP, 2.1);
          const midX = lerp(sh.ox, sh.bx, burstEase);
          const midY = lerp(sh.oy, sh.by, burstEase);

          // Spiral acceleration inward into the gravitational singularity!
          const pullEase = Math.pow(localCollapse, 2.35);
          const dx0 = midX - singX;
          const dy0 = midY - singY;
          const swirlAng = sh.swirl * pullEase * 1.4;
          const cs = Math.cos(swirlAng);
          const sn = Math.sin(swirlAng);
          const rx = (dx0 * cs - dy0 * sn) * (1 - pullEase);
          const ry = (dx0 * sn + dy0 * cs) * (1 - pullEase);
          const sx = singX + rx;
          const sy = singY + ry;

          const scaleF = (1 - pullEase * 0.85);
          const stretch = 1 + pullEase * 2.8;
          const toCoreAng = Math.atan2(singY - sy, singX - sx);

          ctx.save();
          ctx.translate(sx, sy);
          if (localCollapse > 0.15) {
            ctx.rotate(toCoreAng);
            ctx.scale(stretch * scaleF, (scaleF / Math.sqrt(stretch)));
          } else {
            ctx.rotate(sh.rot + sh.vrot * progress * 3);
            ctx.scale(scaleF, scaleF);
          }

          ctx.beginPath();
          sh.verts.forEach((v, idx) => {
            if (idx === 0) ctx.moveTo(v.x, v.y);
            else ctx.lineTo(v.x, v.y);
          });
          ctx.closePath();

          // Dark charred planetary crust with incandescent lava edge facing the core!
          ctx.fillStyle = localCollapse > 0.55 ? "#fb923c" : sh.hot ? "#431407" : "#1c1917";
          ctx.fill();
          ctx.strokeStyle = localCollapse > 0.45 ? "#fef08a" : "#f97316";
          ctx.lineWidth = localCollapse > 0.45 ? 1.8 : 1.3;
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();

        // 6. COLLAPSING SINGULARITY CORE -> CRIMSON-MAGENTA PINPOINT BLINK (Video 2 00:45 -> 00:52.8!)
        ctx.save();
        ctx.globalCompositeOperation = "lighter";

        let coreR = 0;
        if (progress < 0.76) {
          // Swells hot during implosion, peaking as mass compresses into it
          const grow = clamp(progress / 0.55, 0, 1);
          const compress = clamp((progress - 0.55) / 0.21, 0, 1);
          coreR = lerp(28, 128, grow) * lerp(1.0, 0.52, compress);
        } else {
          // Rapidly collapses from 66px -> tiny intense pinpoint -> 0!
          coreR = 66 * Math.pow(1 - pinpointP, 1.85);
        }

        if (coreR > 0.5) {
          const isFinalBlink = progress >= 0.80;
          const cg = ctx.createRadialGradient(singX, singY, 1, singX, singY, coreR * 2.2);
          if (isFinalBlink) {
            // Iconic crimson-magenta collapse blink right before vanishing (Video 2 00:52.5!)
            cg.addColorStop(0, "rgba(255, 255, 255, 1)");
            cg.addColorStop(0.28, "rgba(254, 205, 211, 0.95)");
            cg.addColorStop(0.55, "rgba(236, 72, 153, 0.75)");
            cg.addColorStop(0.8, "rgba(220, 38, 38, 0.35)");
            cg.addColorStop(1, "rgba(0, 0, 0, 0)");
          } else {
            cg.addColorStop(0, "rgba(255, 255, 255, 1)");
            cg.addColorStop(0.24, "rgba(254, 240, 138, 0.96)");
            cg.addColorStop(0.52, "rgba(249, 115, 22, 0.68)");
            cg.addColorStop(0.82, "rgba(185, 28, 28, 0.24)");
            cg.addColorStop(1, "rgba(0, 0, 0, 0)");
          }
          ctx.fillStyle = cg;
          ctx.beginPath();
          ctx.arc(singX, singY, coreR * 2.2, 0, Math.PI * 2);
          ctx.fill();

          // Sharp horizontal anamorphic singularity lens flare during final compression!
          if (progress >= 0.72) {
            const flareStr = Math.sin(clamp((progress - 0.72) / 0.16, 0, 1) * Math.PI);
            const flareW = lerp(180, 420, flareStr);
            const fl = ctx.createLinearGradient(singX - flareW, singY, singX + flareW, singY);
            fl.addColorStop(0, "rgba(244, 63, 94, 0)");
            fl.addColorStop(0.5, isFinalBlink ? `rgba(255, 228, 240, ${0.95 * flareStr})` : `rgba(255, 247, 237, ${0.85 * flareStr})`);
            fl.addColorStop(1, "rgba(244, 63, 94, 0)");
            ctx.fillStyle = fl;
            ctx.fillRect(singX - flareW, singY - 3.5, flareW * 2, 7);
          }
        }
        ctx.restore();
      }

      // 7. SURVIVING BLUE EARTH IN LOWER-RIGHT FOREGROUND (Rich clouds & atmosphere, Video 2 00:43–00:55!)
      const e2X = W * 0.91;
      const e2Y = H * 1.16;
      const e2R = H * 0.88;

      // Outer atmospheric cyan-blue halo
      const e2Atmos = ctx.createRadialGradient(e2X, e2Y, e2R * 0.94, e2X, e2Y, e2R * 1.11);
      e2Atmos.addColorStop(0, "rgba(15, 23, 42, 0)");
      e2Atmos.addColorStop(0.45, "rgba(56, 189, 248, 0.72)");
      e2Atmos.addColorStop(0.78, "rgba(37, 99, 235, 0.25)");
      e2Atmos.addColorStop(1, "rgba(1, 3, 8, 0)");
      ctx.fillStyle = e2Atmos;
      ctx.beginPath();
      ctx.arc(e2X, e2Y, e2R * 1.11, 0, Math.PI * 2);
      ctx.fill();

      // Clipped Earth marble surface (deep ocean + swirling clouds + subtle warm flash reflection that dies out!)
      ctx.save();
      ctx.beginPath();
      ctx.arc(e2X, e2Y, e2R, 0, Math.PI * 2);
      ctx.clip();

      const ocean = ctx.createRadialGradient(e2X - e2R * 0.45, e2Y - e2R * 0.65, 20, e2X, e2Y, e2R * 1.1);
      ocean.addColorStop(0, "#1d4ed8");
      ocean.addColorStop(0.38, "#1e3a8a");
      ocean.addColorStop(0.75, "#0b1736");
      ocean.addColorStop(1, "#030712");
      ctx.fillStyle = ocean;
      ctx.fillRect(e2X - e2R, e2Y - e2R, e2R * 2, e2R * 2);

      // Swirling planetary cloud cover
      for (const cl of this.survivingClouds) {
        const cx = e2X + cl.xOff * e2R + time * 1.8;
        const cy = e2Y + cl.yOff * e2R;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(cl.rot);
        const cg = ctx.createRadialGradient(0, 0, 4, 0, 0, cl.rx);
        cg.addColorStop(0, `rgba(224, 242, 254, ${cl.alpha})`);
        cg.addColorStop(0.65, `rgba(148, 197, 255, ${cl.alpha * 0.45})`);
        cg.addColorStop(1, "rgba(148, 197, 255, 0)");
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.ellipse(0, 0, cl.rx, cl.ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Warm orange reflection cast onto the surviving Earth's clouds — fades completely to cool blue when Earth-96283 vanishes!
      if (!vanished) {
        const reflFade = clamp(1 - pinpointP * 1.1, 0, 1);
        ctx.globalCompositeOperation = "lighter";
        const refl = ctx.createRadialGradient(
          e2X - e2R * 0.56,
          e2Y - e2R * 0.80,
          12,
          e2X - e2R * 0.56,
          e2Y - e2R * 0.80,
          290
        );
        refl.addColorStop(0, `rgba(251, 146, 60, ${0.42 * reflFade})`);
        refl.addColorStop(0.55, `rgba(234, 88, 12, ${0.18 * reflFade})`);
        refl.addColorStop(1, "rgba(234, 88, 12, 0)");
        ctx.fillStyle = refl;
        ctx.beginPath();
        ctx.arc(e2X - e2R * 0.56, e2Y - e2R * 0.80, 290, 0, Math.PI * 2);
        ctx.fill();
      }

      // Crisp bright blue sunlit terminator rim along the planet edge
      ctx.globalCompositeOperation = "source-over";
      ctx.strokeStyle = "rgba(186, 230, 253, 0.88)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(e2X, e2Y, e2R - 1, Math.PI * 1.02, Math.PI * 1.62);
      ctx.stroke();

      ctx.restore();
      ctx.restore();
    }

    // Golden-Hour Sam Raimi Victory Sunset + Rooftop Celebration Perch (What If Saved!)
    drawVictoryAtmosphere(ctx, savedProgress, time) {
      if (savedProgress <= 0.01) return;
      const { W, H } = this;
      const p = clamp(savedProgress, 0, 1);

      ctx.save();

      // 1. Warm Sam Raimi Manhattan Golden-Hour Sunbreak parting the dark storm!
      ctx.globalCompositeOperation = "lighter";
      const sunX = W * 0.52;
      const sunY = H * 0.24;
      const sunGlow = ctx.createRadialGradient(sunX, sunY, 18, sunX, sunY, W * 0.72);
      sunGlow.addColorStop(0, `rgba(255, 251, 235, ${0.42 * p})`);
      sunGlow.addColorStop(0.25, `rgba(251, 191, 36, ${0.32 * p})`);
      sunGlow.addColorStop(0.58, `rgba(249, 115, 22, ${0.16 * p})`);
      sunGlow.addColorStop(1, "rgba(249, 115, 22, 0)");
      ctx.fillStyle = sunGlow;
      ctx.fillRect(0, 0, W, H);

      // Volumetric golden sunbeams fanning down over Manhattan
      for (let i = 0; i < 7; i++) {
        const a = 0.28 + i * 0.14 + Math.sin(time * 0.4 + i) * 0.02;
        const beamW = 48 + (i % 3) * 28;
        ctx.save();
        ctx.translate(sunX, sunY);
        ctx.rotate(a);
        const bg = ctx.createLinearGradient(0, 0, 0, H * 1.15);
        bg.addColorStop(0, `rgba(254, 243, 199, ${0.14 * p})`);
        bg.addColorStop(0.65, `rgba(251, 191, 36, ${0.06 * p})`);
        bg.addColorStop(1, "rgba(251, 191, 36, 0)");
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.moveTo(-beamW * 0.3, 0);
        ctx.lineTo(beamW * 0.3, 0);
        ctx.lineTo(beamW * 1.6, H * 1.15);
        ctx.lineTo(-beamW * 1.6, H * 1.15);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Drifting golden celebratory dust motes
      for (const m of this.victoryMotes) {
        const my = ((m.y - time * 26 + H * 10) % H);
        const mx = m.x + Math.sin(time * 1.8 + m.phase) * 18;
        const tw = 0.45 + 0.55 * Math.sin(time * 4 + m.phase);
        ctx.fillStyle = `rgba(254, 240, 138, ${0.65 * p * tw})`;
        ctx.beginPath();
        ctx.arc(mx, my, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 2. Heroic Foreground Manhattan Rooftop Spire / Gargoyle Ledge rising cleanly under Tobey!
      const riseEase = 1 - Math.pow(1 - clamp(p * 1.6, 0, 1), 3);
      const ledgeY = lerp(H + 140, 560, riseEase);
      const ledgeX = 415;

      ctx.save();
      // Stone spire parapet with warm golden top rim light
      const stoneG = ctx.createLinearGradient(ledgeX - 110, ledgeY, ledgeX + 110, H);
      stoneG.addColorStop(0, "#1e293b");
      stoneG.addColorStop(0.35, "#0f172a");
      stoneG.addColorStop(1, "#020617");
      ctx.fillStyle = stoneG;

      ctx.beginPath();
      ctx.moveTo(ledgeX - 108, H + 20);
      ctx.lineTo(ledgeX - 96, ledgeY + 22);
      ctx.lineTo(ledgeX - 118, ledgeY + 12);
      ctx.lineTo(ledgeX - 114, ledgeY);
      ctx.lineTo(ledgeX + 114, ledgeY);
      ctx.lineTo(ledgeX + 118, ledgeY + 12);
      ctx.lineTo(ledgeX + 96, ledgeY + 22);
      ctx.lineTo(ledgeX + 108, H + 20);
      ctx.closePath();
      ctx.fill();

      // Golden sunset highlight across the stone parapet edge
      ctx.strokeStyle = `rgba(251, 191, 36, ${0.68 * p})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(ledgeX - 114, ledgeY);
      ctx.lineTo(ledgeX + 114, ledgeY);
      ctx.stroke();

      // Subtle architectural gothic trim lines
      ctx.strokeStyle = "rgba(148, 163, 184, 0.22)";
      ctx.lineWidth = 1.4;
      ctx.strokeRect(ledgeX - 78, ledgeY + 26, 156, 42);
      ctx.restore();
    }

    // In-World Diegetic Tug-of-War Clash Bar above the Bomb
    drawTugClashBar(ctx, x, y, progress, time) {
      ctx.save();
      ctx.translate(x, y - 66);

      const bw = 176;
      const bh = 11;
      const bx = -bw * 0.5;
      const by = -bh * 0.5;

      // Dark backing frame
      ctx.fillStyle = "rgba(7, 11, 22, 0.86)";
      ctx.strokeStyle = "rgba(251, 191, 36, 0.65)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(bx - 3, by - 3, bw + 6, bh + 6, 7);
      ctx.fill();
      ctx.stroke();

      // Left (Spidey) fill
      const splitX = bx + bw * clamp(progress, 0.04, 0.96);
      const gLeft = ctx.createLinearGradient(bx, 0, splitX, 0);
      gLeft.addColorStop(0, "#0284c7");
      gLeft.addColorStop(1, "#38bdf8");
      ctx.fillStyle = gLeft;
      ctx.beginPath();
      ctx.roundRect(bx, by, Math.max(4, splitX - bx), bh, [4, 0, 0, 4]);
      ctx.fill();

      // Right (Magneto) fill
      const gRight = ctx.createLinearGradient(splitX, 0, bx + bw, 0);
      gRight.addColorStop(0, "#f43f5e");
      gRight.addColorStop(1, "#a21caf");
      ctx.fillStyle = gRight;
      ctx.beginPath();
      ctx.roundRect(splitX, by, Math.max(4, bx + bw - splitX), bh, [0, 4, 4, 0]);
      ctx.fill();

      // Clash spark point between Spidey & Magneto force!
      const sparkR = 7 + Math.sin(time * 40) * 2.5;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const sg = ctx.createRadialGradient(splitX, 0, 1, splitX, 0, sparkR * 2);
      sg.addColorStop(0, "#ffffff");
      sg.addColorStop(0.5, "#fde047");
      sg.addColorStop(1, "rgba(253, 224, 71, 0)");
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(splitX, 0, sparkR * 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.font = '800 9.5px ui-monospace, monospace';
      ctx.textBaseline = "bottom";
      ctx.textAlign = "left";
      ctx.fillStyle = "#7dd3fc";
      ctx.fillText("SPIDEY", bx, by - 5);
      ctx.textAlign = "right";
      ctx.fillStyle = "#f0abfc";
      ctx.fillText("MAGNETO", bx + bw, by - 5);

      ctx.restore();
    }

    // Cinematic Vignette + Subtle Letterbox Bars + Bullet-Time Desaturation Ring
    drawPostProcess(ctx, bulletTimeIntensity, letterboxAmount, dangerFlash) {
      const { W, H } = this;

      // Bullet-Time cool cyan-blue peripheral tension focus
      if (bulletTimeIntensity > 0.02) {
        ctx.save();
        const bt = ctx.createRadialGradient(W * 0.5, H * 0.48, H * 0.22, W * 0.5, H * 0.48, W * 0.65);
        bt.addColorStop(0, "rgba(56, 189, 248, 0)");
        bt.addColorStop(1, `rgba(14, 116, 144, ${0.32 * bulletTimeIntensity})`);
        ctx.fillStyle = bt;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }

      // Red danger vignette when bomb arms
      if (dangerFlash > 0.01) {
        ctx.save();
        const dg = ctx.createRadialGradient(W * 0.5, H * 0.5, H * 0.25, W * 0.5, H * 0.5, W * 0.62);
        dg.addColorStop(0, "rgba(239, 68, 68, 0)");
        dg.addColorStop(1, `rgba(220, 38, 38, ${0.35 * dangerFlash})`);
        ctx.fillStyle = dg;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }

      // Classic cinema edge vignette
      ctx.save();
      const vig = ctx.createRadialGradient(W * 0.5, H * 0.5, H * 0.34, W * 0.5, H * 0.5, W * 0.68);
      vig.addColorStop(0, "rgba(0, 0, 0, 0)");
      vig.addColorStop(1, "rgba(2, 4, 10, 0.62)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, W, H);

      // Subtle dynamic anamorphic cinema letterbox bars during dramatic beats
      if (letterboxAmount > 0.01) {
        const barH = 34 * letterboxAmount;
        ctx.fillStyle = "#020308";
        ctx.fillRect(0, 0, W, barH);
        ctx.fillRect(0, H - barH, W, barH);
      }
      ctx.restore();
    }
  }

  ns.VFXSystem = VFXSystem;
})(window.TobeyGame);
