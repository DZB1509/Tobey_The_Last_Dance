/* ==========================================================================
   Marvel Character Rigs & Physics Entities
   1. Tobey Maguire Spider-Man (Raimi Suit with raised silver webbing,
      Unmasked battle-damaged Tobey default + Classic Raimi Masked toggle,
      articulated skeletal animation poses: Rise, Slingshot, Aim, Thwip, Tug, Fall)
   2. Ian McKellen Magneto (Billowing procedural multi-node crimson cape,
      dark ridged helmet, weathered bearded face, outstretched ferrokinetic hand)
   3. Incursion Doomsday Bomb (3D-projected rotating beveled metallic polyhedron
      with glowing seams & iconic holographic DISARMED -> > ARMED < / ĐÃ BẬT HUD)
   4. Organic Web Rope (Verlet chain physics for curling/snapping missed web!)
   ========================================================================== */

window.TobeyGame = window.TobeyGame || {};

(function (ns) {
  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  // Helper: draw tapered shaded limb segment
  function drawLimb(ctx, x1, y1, x2, y2, r1, r2, fill, stroke = null) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;

    ctx.beginPath();
    ctx.moveTo(x1 + nx * r1, y1 + ny * r1);
    ctx.lineTo(x2 + nx * r2, y2 + ny * r2);
    ctx.arc(x2, y2, r2, Math.atan2(ny, nx), Math.atan2(-ny, -nx), false);
    ctx.lineTo(x1 - nx * r1, y1 - ny * r1);
    ctx.arc(x1, y1, r1, Math.atan2(-ny, -nx), Math.atan2(ny, nx), false);
    ctx.closePath();

    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }
  }

  // =========================================================================
  // 1. VERLET ORGANIC WEB ROPE (For realistic snap-back & slack curling!)
  // =========================================================================
  class OrganicWebRope {
    constructor(segments = 22) {
      this.segments = segments;
      this.nodes = [];
      this.active = false;
      this.mode = "idle"; // idle | firing | latched | missed | snapped
      this.tipX = 0;
      this.tipY = 0;
      this.originX = 0;
      this.originY = 0;
      this.length = 0;
      this.targetLength = 0;
      this.dirX = 1;
      this.dirY = 0;
    }

    reset() {
      this.active = false;
      this.mode = "idle";
      this.nodes = [];
      this.length = 0;
    }

    fire(ox, oy, angleRad, maxLen) {
      this.active = true;
      this.mode = "firing";
      this.originX = ox;
      this.originY = oy;
      this.dirX = Math.cos(angleRad);
      this.dirY = Math.sin(angleRad);
      this.length = 14;
      this.targetLength = maxLen;
      this.tipX = ox + this.dirX * this.length;
      this.tipY = oy + this.dirY * this.length;
      this.nodes = [];
    }

    convertToVerlet(ox, oy, tipX, tipY, snapImpulse = 0) {
      this.nodes = [];
      for (let i = 0; i <= this.segments; i++) {
        const t = i / this.segments;
        const x = lerp(ox, tipX, t);
        const y = lerp(oy, tipY, t);
        // Add subtle recoil whip velocity when the shot misses or snaps
        const whip = Math.sin(t * Math.PI) * snapImpulse;
        this.nodes.push({
          x,
          y,
          oldX: x - whip * 0.25,
          oldY: y - whip * 0.55,
        });
      }
      this.segLen = Math.hypot(tipX - ox, tipY - oy) / this.segments;
    }

    updateVerlet(dt, ox, oy, gravity = 340, windX = -35) {
      if (!this.nodes.length) return;
      const stepDt = Math.min(dt, 0.033);
      const damp = 0.985;

      // Pin node 0 to Tobey's wrist
      this.nodes[0].x = ox;
      this.nodes[0].y = oy;

      for (let i = 1; i < this.nodes.length; i++) {
        const n = this.nodes[i];
        const vx = (n.x - n.oldX) * damp;
        const vy = (n.y - n.oldY) * damp;
        n.oldX = n.x;
        n.oldY = n.y;
        n.x += vx + windX * stepDt * stepDt;
        n.y += vy + gravity * stepDt * stepDt;
      }

      // Distance constraint solver
      for (let iter = 0; iter < 6; iter++) {
        this.nodes[0].x = ox;
        this.nodes[0].y = oy;
        for (let i = 0; i < this.nodes.length - 1; i++) {
          const a = this.nodes[i];
          const b = this.nodes[i + 1];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d = Math.hypot(dx, dy) || 0.0001;
          const diff = (this.segLen - d) / d;
          if (i === 0) {
            b.x += dx * diff;
            b.y += dy * diff;
          } else {
            a.x -= dx * diff * 0.5;
            a.y -= dy * diff * 0.5;
            b.x += dx * diff * 0.5;
            b.y += dy * diff * 0.5;
          }
        }
      }

      const last = this.nodes[this.nodes.length - 1];
      this.tipX = last.x;
      this.tipY = last.y;
    }

    draw(ctx, time, tension = 0) {
      if (!this.active) return;

      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      if (this.mode === "firing" || this.mode === "latched") {
        // Multi-strand taut organic silk with coiled micro-helix (Raimi web signature!)
        const ox = this.originX;
        const oy = this.originY;
        const tx = this.tipX;
        const ty = this.tipY;
        const dx = tx - ox;
        const dy = ty - oy;
        const dist = Math.hypot(dx, dy) || 1;
        const nx = -dy / dist;
        const ny = dx / dist;

        // Soft luminous outer silk glow
        ctx.strokeStyle =
          tension > 0.55
            ? `rgba(251, 146, 60, ${0.28 + tension * 0.3})`
            : "rgba(224, 242, 254, 0.34)";
        ctx.lineWidth = 7.5;
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.lineTo(tx, ty);
        ctx.stroke();

        // Main central silk core
        ctx.strokeStyle = "#f8fafc";
        ctx.lineWidth = tension > 0.65 ? 2.6 : 3.2;
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.lineTo(tx, ty);
        ctx.stroke();

        // Coiled organic twin filament weaving around the core
        const steps = Math.max(10, Math.floor(dist / 16));
        ctx.strokeStyle = "rgba(226, 232, 240, 0.8)";
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        for (let i = 0; i <= steps; i++) {
          const t = i / steps;
          const vib = tension > 0 ? Math.sin(time * 55 + i) * tension * 3.5 : 0;
          const wave = Math.sin(t * Math.PI * 10 - time * 18) * (3.2 * (1 - t * 0.35)) + vib;
          const px = lerp(ox, tx, t) + nx * wave;
          const py = lerp(oy, ty, t) + ny * wave;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();

        // Viscous pearlescent web-bulb tip (or impact splash rosette if latched)
        if (this.mode === "firing") {
          const g = ctx.createRadialGradient(tx, ty, 1, tx, ty, 11);
          g.addColorStop(0, "#ffffff");
          g.addColorStop(0.55, "rgba(226, 232, 240, 0.92)");
          g.addColorStop(1, "rgba(148, 163, 184, 0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(tx, ty, 11, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Latched web splat gripping the metallic warhead
          ctx.fillStyle = "rgba(248, 250, 252, 0.95)";
          ctx.beginPath();
          ctx.arc(tx, ty, 9, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#e2e8f0";
          ctx.lineWidth = 1.6;
          for (let k = 0; k < 6; k++) {
            const a = (k / 6) * Math.PI * 2;
            ctx.beginPath();
            ctx.moveTo(tx, ty);
            ctx.lineTo(tx + Math.cos(a) * 18, ty + Math.sin(a) * 18);
            ctx.stroke();
          }
        }
      } else if (this.nodes.length > 1) {
        // Missed / Snapped limp curling organic web!
        ctx.strokeStyle = "rgba(226, 232, 240, 0.25)";
        ctx.lineWidth = 6;
        this._traceVerlet(ctx);
        ctx.stroke();

        ctx.strokeStyle = "rgba(241, 245, 249, 0.88)";
        ctx.lineWidth = 2.4;
        this._traceVerlet(ctx);
        ctx.stroke();

        const tip = this.nodes[this.nodes.length - 1];
        ctx.fillStyle = "#f1f5f9";
        ctx.beginPath();
        ctx.arc(tip.x, tip.y, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    _traceVerlet(ctx) {
      ctx.beginPath();
      ctx.moveTo(this.nodes[0].x, this.nodes[0].y);
      for (let i = 1; i < this.nodes.length - 1; i++) {
        const xc = (this.nodes[i].x + this.nodes[i + 1].x) * 0.5;
        const yc = (this.nodes[i].y + this.nodes[i + 1].y) * 0.5;
        ctx.quadraticCurveTo(this.nodes[i].x, this.nodes[i].y, xc, yc);
      }
      const last = this.nodes[this.nodes.length - 1];
      ctx.lineTo(last.x, last.y);
    }
  }

  // Helper to draw taut dual slingshot webs from Tobey's wrists to Streetlamp & Floating Car
  function drawDualSlingshotWebs(ctx, leftHand, rightHand, lampPos, carPos, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.lineCap = "round";

    const pairs = [
      [leftHand, lampPos],
      [rightHand, carPos],
    ];
    for (const [hand, anchor] of pairs) {
      // Glow
      ctx.strokeStyle = "rgba(224, 242, 254, 0.28)";
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(hand.x, hand.y);
      ctx.lineTo(anchor.x, anchor.y);
      ctx.stroke();

      // Core strand
      ctx.strokeStyle = "#f8fafc";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(hand.x, hand.y);
      ctx.lineTo(anchor.x, anchor.y);
      ctx.stroke();

      // Anchor web splat
      ctx.fillStyle = "rgba(248, 250, 252, 0.9)";
      ctx.beginPath();
      ctx.arc(anchor.x, anchor.y, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // =========================================================================
  // 2. TOBEY MAGUIRE SPIDER-MAN (Raimi Suit + Battle-Damaged Unmasked / Masked)
  // =========================================================================
  function getTobeyPose(poseName, aimAngleDeg, time, extra = {}) {
    const aimRad = (-aimAngleDeg * Math.PI) / 180;
    // Returns local joint coordinates relative to torso center (0,0), scale ~1.0
    if (poseName === "rise") {
      const lift = clamp(extra.progress || 0, 0, 1);
      return {
        bodyRot: lerp(0.45, 0.05, lift),
        head: { x: 4, y: -34 + (1 - lift) * 6, tilt: lerp(0.3, -0.18, lift), expr: "grit" },
        lShoulder: { x: -13, y: -20 },
        lElbow: { x: -24, y: -2 },
        lHand: { x: -22, y: lerp(18, -14, lift) },
        rShoulder: { x: 13, y: -20 },
        rElbow: { x: 25, y: -6 },
        rHand: { x: 22, y: lerp(20, -18, lift) },
        lHip: { x: -9, y: 15 },
        lKnee: { x: -20, y: 34 },
        lFoot: { x: -16, y: 54 },
        rHip: { x: 9, y: 15 },
        rKnee: { x: 24, y: 31 },
        rFoot: { x: 16, y: 52 },
      };
    }

    if (poseName === "slingshot") {
      // Dynamic soaring double-arm slingshot pull upward!
      const stretch = Math.sin(time * 12) * 2;
      return {
        bodyRot: -0.06,
        head: { x: 2, y: -35, tilt: -0.22, expr: "grit" },
        lShoulder: { x: -14, y: -20 },
        lElbow: { x: -24, y: -36 },
        lHand: { x: -28, y: -56 - stretch },
        rShoulder: { x: 14, y: -20 },
        rElbow: { x: 24, y: -36 },
        rHand: { x: 28, y: -54 - stretch },
        lHip: { x: -9, y: 14 },
        lKnee: { x: -18, y: 35 },
        lFoot: { x: -10, y: 56 },
        rHip: { x: 9, y: 14 },
        rKnee: { x: 17, y: 33 },
        rFoot: { x: 8, y: 53 },
      };
    }

    if (poseName === "aim" || poseName === "shot" || poseName === "tug") {
      const bodyRot = poseName === "tug" ? -0.28 : -0.14;
      // Subtract bodyRot so the world-space right arm & Thwip wrist align dead-straight with aimAngleDeg!
      const localAimRad = aimRad - bodyRot;
      const recoil = poseName === "shot" ? 4 : poseName === "tug" ? Math.sin(time * 42) * 3 : 0;
      const rArmLen = 46 - recoil;
      const rElbLen = 24;
      const rShX = 14;
      const rShY = -18;
      const rHandX = rShX + Math.cos(localAimRad) * rArmLen;
      const rHandY = rShY + Math.sin(localAimRad) * rArmLen;
      const rElbX = rShX + Math.cos(localAimRad + 0.1) * rElbLen;
      const rElbY = rShY + Math.sin(localAimRad + 0.1) * rElbLen;

      return {
        bodyRot,
        head: { x: 5, y: -34, tilt: localAimRad * 0.35, expr: poseName === "tug" ? "strain" : "grit" },
        lShoulder: { x: -14, y: -18 },
        lElbow: poseName === "tug" ? { x: 6, y: -26 } : { x: -30, y: -24 },
        lHand:
          poseName === "tug"
            ? { x: rHandX - 10, y: rHandY + 4 }
            : { x: -34, y: -42 },
        rShoulder: { x: rShX, y: rShY },
        rElbow: { x: rElbX, y: rElbY },
        rHand: { x: rHandX, y: rHandY },
        lHip: { x: -10, y: 14 },
        lKnee: { x: -24, y: 32 },
        lFoot: { x: -14, y: 53 },
        rHip: { x: 9, y: 14 },
        rKnee: { x: 24, y: 36 },
        rFoot: { x: 34, y: 55 },
      };
    }

    if (poseName === "celebrate_jump") {
      // Classic Raimi Spider-Man triumphant "WOOHOO!" double fist-pump victory!
      const bounce = Math.abs(Math.sin(time * 9.5)) * 7;
      return {
        bodyRot: Math.sin(time * 6) * 0.06,
        head: { x: 2, y: -35 - bounce * 0.2, tilt: -0.14, expr: "joy" },
        lShoulder: { x: -14, y: -20 },
        lElbow: { x: -29, y: -38 },
        lHand: { x: -34, y: -60 - bounce * 0.4 },
        rShoulder: { x: 14, y: -20 },
        rElbow: { x: 29, y: -38 },
        rHand: { x: 35, y: -62 - bounce * 0.4 },
        lHip: { x: -10, y: 15 },
        lKnee: { x: -18, y: 35 },
        lFoot: { x: -14, y: 54 },
        rHip: { x: 10, y: 15 },
        rKnee: { x: 18, y: 35 },
        rFoot: { x: 14, y: 54 },
        fingerGuns: false,
      };
    }

    if (poseName === "celebrate_dance") {
      // Legendary Tobey Maguire "Still got the moves!" Double Finger-Guns & Swagger Strut!
      const beat = time * 6.8;
      const sway = Math.sin(beat) * 0.12;
      const grooveY = Math.abs(Math.sin(beat)) * 4.5;
      const snap = Math.pow(Math.max(0, Math.sin(beat * 2)), 2);
      const aimSide = Math.sin(beat) >= 0 ? 1 : -1;

      return {
        bodyRot: sway,
        head: { x: aimSide * 3, y: -34 + grooveY * 0.4, tilt: -sway * 1.1, expr: "joy" },
        lShoulder: { x: -14, y: -20 + grooveY * 0.4 },
        lElbow: { x: -22 + aimSide * 6, y: -4 + grooveY * 0.5 },
        lHand: { x: -10 + aimSide * (24 + snap * 6), y: -14 - snap * 7 + grooveY * 0.3 },
        rShoulder: { x: 14, y: -20 + grooveY * 0.4 },
        rElbow: { x: 24 + aimSide * 6, y: -6 + grooveY * 0.5 },
        rHand: { x: 20 + aimSide * (28 + snap * 7), y: -18 - snap * 8 + grooveY * 0.3 },
        lHip: { x: -10, y: 15 + grooveY * 0.4 },
        lKnee: { x: -17 - aimSide * 4, y: 35 + grooveY * 0.25 },
        lFoot: { x: -16, y: 55 },
        rHip: { x: 10, y: 15 + grooveY * 0.4 },
        rKnee: { x: 17 - aimSide * 4, y: 35 + grooveY * 0.25 },
        rFoot: { x: 18, y: 55 },
        fingerGuns: true,
        fingerSnap: snap,
        aimSide,
      };
    }

    // "fall" — Heartbreaking slow-motion backward fall reaching helplessly toward the bomb!
    const fallT = clamp(extra.fallProgress || 0, 0, 1);
    const bodyRot = lerp(-0.35, -1.32, fallT);
    return {
      bodyRot,
      head: { x: 4, y: -34, tilt: 0.28, expr: "despair" },
      lShoulder: { x: -14, y: -18 },
      lElbow: { x: -32, y: -10 },
      lHand: { x: -42, y: -26 },
      rShoulder: { x: 14, y: -18 },
      rElbow: { x: 34, y: -26 },
      rHand: { x: 54, y: -34 }, // still desperately reaching up-right!
      lHip: { x: -10, y: 14 },
      lKnee: { x: -22, y: 34 },
      lFoot: { x: -30, y: 55 },
      rHip: { x: 10, y: 14 },
      rKnee: { x: 22, y: 32 },
      rFoot: { x: 28, y: 54 },
    };
  }

  // Transform a local joint point to world space
  function jointToWorld(cx, cy, bodyRot, pt, scale = 1.0) {
    const c = Math.cos(bodyRot);
    const s = Math.sin(bodyRot);
    return {
      x: cx + (pt.x * c - pt.y * s) * scale,
      y: cy + (pt.x * s + pt.y * c) * scale,
    };
  }

  function drawTobeySpiderMan(ctx, x, y, poseName, aimAngleDeg, unmasked, time, extra = {}) {
    const scale = extra.scale || 1.12;
    const pose = getTobeyPose(poseName, aimAngleDeg, time, extra);

    // Compute world-space hand positions so the engine can attach webs accurately!
    const lHandWorld = jointToWorld(x, y, pose.bodyRot, pose.lHand, scale);
    const rHandWorld = jointToWorld(x, y, pose.bodyRot, pose.rHand, scale);

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(pose.bodyRot);
    ctx.scale(scale, scale);

    // Subtle ember rim backlight glow behind Tobey
    const rim = ctx.createRadialGradient(-8, -6, 6, 0, 0, 62);
    rim.addColorStop(0, "rgba(249, 115, 22, 0.22)");
    rim.addColorStop(0.6, "rgba(56, 189, 248, 0.12)");
    rim.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = rim;
    ctx.beginPath();
    ctx.arc(0, 0, 62, 0, Math.PI * 2);
    ctx.fill();

    // Color palette faithful to Sam Raimi Spider-Man suit
    const raimiRed = "#b91c1c";
    const raimiRedBright = "#dc2626";
    const raimiNavy = "#172554";
    const raimiNavyLight = "#1e3a8a";
    const silverWeb = "rgba(203, 213, 225, 0.58)";

    // --- BACK LEGS & ARMS ---
    // Left thigh & calf (navy + crimson Raimi boot)
    drawLimb(ctx, pose.lHip.x, pose.lHip.y, pose.lKnee.x, pose.lKnee.y, 8.5, 6.5, raimiNavy, "#0f172a");
    drawLimb(ctx, pose.lKnee.x, pose.lKnee.y, pose.lFoot.x, pose.lFoot.y, 6.2, 5.2, raimiRed, "#450a0a");
    // Left boot foot
    drawLimb(ctx, pose.lFoot.x, pose.lFoot.y, pose.lFoot.x + 8, pose.lFoot.y + 4, 4.8, 3.4, raimiRedBright);

    // Right thigh & calf
    drawLimb(ctx, pose.rHip.x, pose.rHip.y, pose.rKnee.x, pose.rKnee.y, 8.8, 6.6, raimiNavyLight, "#0f172a");
    drawLimb(ctx, pose.rKnee.x, pose.rKnee.y, pose.rFoot.x, pose.rFoot.y, 6.4, 5.2, raimiRedBright, "#450a0a");
    drawLimb(ctx, pose.rFoot.x, pose.rFoot.y, pose.rFoot.x + 9, pose.rFoot.y + 3, 4.8, 3.4, raimiRedBright);

    // Left Arm (blue underside, crimson sleeve & glove)
    drawLimb(ctx, pose.lShoulder.x, pose.lShoulder.y, pose.lElbow.x, pose.lElbow.y, 6.2, 5.0, raimiNavy);
    drawLimb(ctx, pose.lElbow.x, pose.lElbow.y, pose.lHand.x, pose.lHand.y, 5.0, 4.0, raimiRed);

    // --- ATHLETIC TORSO ---
    // Dark navy side/rib torso silhouette
    ctx.beginPath();
    ctx.moveTo(-16, -22);
    ctx.lineTo(16, -22);
    ctx.lineTo(11, 16);
    ctx.lineTo(-11, 16);
    ctx.closePath();
    ctx.fillStyle = raimiNavy;
    ctx.fill();
    ctx.strokeStyle = "#0b1120";
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Crimson Raimi chest V-panel & shoulder yoke
    const chestGrad = ctx.createLinearGradient(-14, -22, 16, 12);
    chestGrad.addColorStop(0, "#991b1b");
    chestGrad.addColorStop(0.55, raimiRedBright);
    chestGrad.addColorStop(1, "#ef4444");
    ctx.fillStyle = chestGrad;
    ctx.beginPath();
    ctx.moveTo(-16, -22);
    ctx.lineTo(16, -22);
    ctx.lineTo(12, -10);
    ctx.lineTo(7, 13);
    ctx.lineTo(0, 17);
    ctx.lineTo(-7, 13);
    ctx.lineTo(-12, -10);
    ctx.closePath();
    ctx.fill();

    // Raimi Raised Metallic Silver Webbing Pattern across chest!
    ctx.strokeStyle = silverWeb;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    // Vertical radial web lines
    ctx.moveTo(0, -22); ctx.lineTo(0, 15);
    ctx.moveTo(-7, -22); ctx.lineTo(-4, 13);
    ctx.moveTo(7, -22); ctx.lineTo(4, 13);
    // Curved horizontal webbing arcs
    for (const wy of [-16, -9, -1, 7]) {
      ctx.moveTo(-11, wy);
      ctx.quadraticCurveTo(0, wy + 2.5, 11, wy);
    }
    ctx.stroke();

    // Iconic Sharp Angular Raimi Chest Spider Emblem!
    ctx.save();
    ctx.translate(0, -7);
    ctx.fillStyle = "#090d16";
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 0.6;
    // Spider body
    ctx.beginPath();
    ctx.ellipse(0, -1, 2.2, 3.2, 0, 0, Math.PI * 2);
    ctx.ellipse(0, 4, 2.6, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
    // 8 sharp angular Raimi spider legs
    ctx.strokeStyle = "#090d16";
    ctx.lineWidth = 1.3;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * 2, -2); ctx.lineTo(side * 7, -7); ctx.lineTo(side * 9, -12);
      ctx.moveTo(side * 2, 0); ctx.lineTo(side * 8, -3); ctx.lineTo(side * 10, -7);
      ctx.moveTo(side * 2, 2); ctx.lineTo(side * 8, 4); ctx.lineTo(side * 9, 10);
      ctx.moveTo(side * 2, 4); ctx.lineTo(side * 6, 9); ctx.lineTo(side * 6.5, 14);
      ctx.stroke();
    }
    ctx.restore();

    // Crimson Raimi belt V-trim
    ctx.fillStyle = raimiRed;
    ctx.beginPath();
    ctx.moveTo(-11, 11);
    ctx.lineTo(0, 17);
    ctx.lineTo(11, 11);
    ctx.lineTo(10, 16);
    ctx.lineTo(0, 21);
    ctx.lineTo(-10, 16);
    ctx.closePath();
    ctx.fill();

    // --- FRONT RIGHT ARM (Primary Organic Web-Shooting Arm!) ---
    drawLimb(ctx, pose.rShoulder.x, pose.rShoulder.y, pose.rElbow.x, pose.rElbow.y, 6.4, 5.2, raimiRedBright, "#450a0a");
    drawLimb(ctx, pose.rElbow.x, pose.rElbow.y, pose.rHand.x, pose.rHand.y, 5.2, 4.1, raimiRedBright, "#450a0a");

    // Raised silver cuff web bands on forearm
    ctx.strokeStyle = silverWeb;
    ctx.lineWidth = 0.85;
    const fx = lerp(pose.rElbow.x, pose.rHand.x, 0.55);
    const fy = lerp(pose.rElbow.y, pose.rHand.y, 0.55);
    ctx.beginPath();
    ctx.moveTo(pose.rElbow.x, pose.rElbow.y);
    ctx.lineTo(pose.rHand.x, pose.rHand.y);
    ctx.stroke();

    // Iconic "Thwip!" hand gesture (or Tobey Finger-Guns sparkle during celebration!)
    const handAng = Math.atan2(pose.rHand.y - pose.rElbow.y, pose.rHand.x - pose.rElbow.x);
    ctx.save();
    ctx.translate(pose.rHand.x, pose.rHand.y);
    ctx.rotate(handAng);
    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.arc(0, 0, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ef4444";
    ctx.lineWidth = 2.1;
    ctx.lineCap = "round";
    if (pose.fingerGuns) {
      // Classic Bully/Tobey finger-gun thumb up + double index point!
      ctx.beginPath();
      ctx.moveTo(2, -1); ctx.lineTo(11, -1.5);
      ctx.moveTo(1, -2); ctx.lineTo(2, -8);
      ctx.stroke();
    } else {
      // Extended index & pinky Thwip fingers!
      ctx.beginPath();
      ctx.moveTo(2, -2); ctx.lineTo(9, -5);
      ctx.moveTo(2, 2); ctx.lineTo(9, 4.5);
      ctx.stroke();
    }
    ctx.restore();

    // Left finger-gun + golden "pew!" starburst sparkles on the beat!
    if (pose.fingerGuns) {
      const lHandAng = Math.atan2(pose.lHand.y - pose.lElbow.y, pose.lHand.x - pose.lElbow.x);
      ctx.save();
      ctx.translate(pose.lHand.x, pose.lHand.y);
      ctx.rotate(lHandAng);
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.arc(0, 0, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 2.0;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(2, -1); ctx.lineTo(10.5, -1.5);
      ctx.moveTo(1, -2); ctx.lineTo(2, -7.5);
      ctx.stroke();
      ctx.restore();

      if (pose.fingerSnap > 0.35) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        for (const hPt of [pose.rHand, pose.lHand]) {
          const sr = 6 + pose.fingerSnap * 9;
          ctx.strokeStyle = `rgba(254, 240, 138, ${pose.fingerSnap * 0.95})`;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(hPt.x + pose.aimSide * 11 - sr, hPt.y - 2);
          ctx.lineTo(hPt.x + pose.aimSide * 11 + sr, hPt.y - 2);
          ctx.moveTo(hPt.x + pose.aimSide * 11, hPt.y - 2 - sr);
          ctx.lineTo(hPt.x + pose.aimSide * 11, hPt.y - 2 + sr);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    // --- HEAD: UNMASKED BATTLE-DAMAGED TOBEY (Video 2 Default) OR RAIMI MASKED ---
    ctx.save();
    ctx.translate(pose.head.x, pose.head.y);
    ctx.rotate(pose.head.tilt);

    if (unmasked) {
      // Torn crimson collar around neck
      ctx.fillStyle = "#991b1b";
      ctx.fillRect(-6, 8, 12, 7);

      // Face / jaw sculpted shape
      const skinGrad = ctx.createRadialGradient(3, -2, 2, 0, 0, 14);
      skinGrad.addColorStop(0, "#f1c7a6");
      skinGrad.addColorStop(0.65, "#d49b76");
      skinGrad.addColorStop(1, "#8d5b3e");
      ctx.fillStyle = skinGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, 10.5, 12.2, 0, 0, Math.PI * 2);
      ctx.fill();

      // Battle bruises & soot scuff (true to Video 2!)
      ctx.fillStyle = "rgba(127, 29, 29, 0.45)";
      ctx.beginPath();
      ctx.ellipse(-4, 3, 3.2, 2.2, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(153, 27, 27, 0.72)";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(4, -5);
      ctx.lineTo(7, -2);
      ctx.stroke();

      // Tousled windswept dark brown Tobey Maguire hair
      ctx.fillStyle = "#291a12";
      ctx.beginPath();
      ctx.moveTo(-11, -1);
      ctx.quadraticCurveTo(-13, -12, -2, -14);
      ctx.quadraticCurveTo(9, -14, 11, -5);
      ctx.quadraticCurveTo(6, -9, -1, -8);
      ctx.quadraticCurveTo(-8, -7, -10, 1);
      ctx.closePath();
      ctx.fill();
      // Subtle ember highlight on hair edge
      ctx.strokeStyle = "rgba(251, 146, 60, 0.45)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, -3, 11, Math.PI * 1.15, Math.PI * 1.78);
      ctx.stroke();

      // Expressive eyes & brows (determined grit -> horrified despair on fall!)
      const expr = pose.head.expr;
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(2.5, -1.2, expr === "despair" ? 1.8 : 1.3, 0, Math.PI * 2);
      ctx.arc(7.2, -1.2, expr === "despair" ? 1.8 : 1.3, 0, Math.PI * 2);
      ctx.fill();

      // Brows
      ctx.strokeStyle = "#291a12";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      if (expr === "despair") {
        ctx.moveTo(0.5, -3.5); ctx.lineTo(4.2, -5.0);
        ctx.moveTo(5.6, -5.0); ctx.lineTo(9.0, -3.4);
      } else if (expr === "joy") {
        ctx.moveTo(0.8, -5.0); ctx.quadraticCurveTo(2.5, -6.2, 4.4, -4.8);
        ctx.moveTo(5.6, -4.8); ctx.quadraticCurveTo(7.4, -6.2, 9.2, -5.0);
      } else {
        ctx.moveTo(0.5, -4.4); ctx.lineTo(4.4, -3.1);
        ctx.moveTo(5.5, -3.1); ctx.lineTo(9.2, -4.6);
      }
      ctx.stroke();

      // Mouth
      ctx.strokeStyle = "#5c2b29";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      if (expr === "despair") {
        ctx.fillStyle = "#450a0a";
        ctx.ellipse(4.8, 5.4, 2.8, 2.2, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (expr === "joy") {
        // Warm iconic Tobey victory smile!
        ctx.fillStyle = "#f8fafc";
        ctx.beginPath();
        ctx.moveTo(1.6, 4.0);
        ctx.quadraticCurveTo(5.0, 8.6, 8.4, 4.0);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#7c2d12";
        ctx.lineWidth = 1.1;
        ctx.stroke();
      } else if (expr === "strain") {
        ctx.fillStyle = "#f8fafc";
        ctx.fillRect(2.2, 4.0, 5.4, 2.1);
      } else {
        ctx.moveTo(2.4, 5.2);
        ctx.lineTo(7.4, 4.7);
        ctx.stroke();
      }
    } else {
      // CLASSIC SAM RAIMI MASKED HEAD (Iconic sharp metallic-silver angular lenses!)
      const maskGrad = ctx.createRadialGradient(3, -3, 2, 0, 0, 14);
      maskGrad.addColorStop(0, "#ef4444");
      maskGrad.addColorStop(0.65, "#b91c1c");
      maskGrad.addColorStop(1, "#7f1d1d");
      ctx.fillStyle = maskGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, 10.6, 12.6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Raised silver radial webbing across mask
      ctx.strokeStyle = "rgba(226, 232, 240, 0.52)";
      ctx.lineWidth = 0.75;
      for (let a = 0; a < 8; a++) {
        const ang = (a / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(3, -1);
        ctx.lineTo(3 + Math.cos(ang) * 11, -1 + Math.sin(ang) * 12);
        ctx.stroke();
      }

      // Sharp Raimi angular silver-rimmed triangular lenses!
      ctx.fillStyle = "#f8fafc";
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1.7;
      // Left eye
      ctx.beginPath();
      ctx.moveTo(1.5, -1.5);
      ctx.lineTo(-4.8, -5.6);
      ctx.lineTo(-2.5, 1.4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Right eye
      ctx.beginPath();
      ctx.moveTo(4.2, -1.5);
      ctx.lineTo(9.8, -5.2);
      ctx.lineTo(8.4, 1.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    ctx.restore();
    return { lHand: lHandWorld, rHand: rHandWorld };
  }

  // =========================================================================
  // 3. IAN MCKELLEN MAGNETO (Flowing Cape, Iconic Ridged Helmet, Ferrokinesis)
  // =========================================================================
  function drawMagneto(ctx, x, y, time, state = "pulling", pullStrength = 0.72) {
    // Returns world-space palm position for electromagnetic flux emitter
    const hoverY = y + Math.sin(time * 2.1) * 5.5;
    const scale = 1.18;

    const armExtend = state === "throw" ? 0.35 : state === "solemn" ? 0.65 : -0.14;
    const handLocal = {
      x: -54 * Math.cos(armExtend),
      y: -18 + Math.sin(armExtend) * 44,
    };
    const palmWorld = {
      x: x + handLocal.x * scale,
      y: hoverY + handLocal.y * scale,
    };

    ctx.save();
    ctx.translate(x, hoverY);
    ctx.scale(scale, scale);

    // Subtle dark violet-crimson electromagnetic halo around Magneto
    const magGlow = ctx.createRadialGradient(-8, -8, 12, 0, 0, 88);
    magGlow.addColorStop(0, `rgba(192, 38, 211, ${0.14 + pullStrength * 0.22})`);
    magGlow.addColorStop(0.55, `rgba(159, 18, 57, ${0.12 + pullStrength * 0.14})`);
    magGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = magGlow;
    ctx.beginPath();
    ctx.arc(0, 0, 88, 0, Math.PI * 2);
    ctx.fill();

    // --- BILLOWING PROCEDURAL CRIMSON-BURGUNDY CAPE ---
    const w1 = Math.sin(time * 4.4) * 14;
    const w2 = Math.cos(time * 3.7 + 1.1) * 18;
    const w3 = Math.sin(time * 5.2 + 2.0) * 12;

    const capeGrad = ctx.createLinearGradient(-15, -28, 72, 78);
    capeGrad.addColorStop(0, "#7f1d1d");
    capeGrad.addColorStop(0.45, "#9f1239");
    capeGrad.addColorStop(0.85, "#4c0519");
    capeGrad.addColorStop(1, "#2a0814");
    ctx.fillStyle = capeGrad;
    ctx.strokeStyle = "rgba(244, 63, 94, 0.32)";
    ctx.lineWidth = 1.2;

    ctx.beginPath();
    ctx.moveTo(-14, -26);
    ctx.lineTo(18, -26);
    ctx.bezierCurveTo(46 + w1 * 0.4, -6, 66 + w2 * 0.6, 36, 76 + w2, 74);
    ctx.quadraticCurveTo(42 + w3, 88, 8 + w1 * 0.5, 76);
    ctx.quadraticCurveTo(-18 + w3 * 0.4, 82, -26 + w1 * 0.4, 64);
    ctx.bezierCurveTo(-24, 30, -20, -2, -14, -26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner violet shadow fold on cape
    ctx.fillStyle = "rgba(46, 16, 101, 0.48)";
    ctx.beginPath();
    ctx.moveTo(10, -20);
    ctx.bezierCurveTo(32, 12, 46 + w2 * 0.5, 45, 50 + w2 * 0.7, 75);
    ctx.lineTo(24 + w1 * 0.4, 74);
    ctx.closePath();
    ctx.fill();

    // --- ARMORED LEGS (Hovering regal stance) ---
    drawLimb(ctx, -8, 18, -12, 44, 8, 6, "#271422", "#0f0710");
    drawLimb(ctx, -12, 44, -8, 68, 6, 4.8, "#7f1d1d", "#2a0814");
    drawLimb(ctx, 9, 18, 14, 42, 8, 6, "#3b172c", "#0f0710");
    drawLimb(ctx, 14, 42, 12, 65, 6, 4.8, "#881337", "#2a0814");

    // --- BACK ARM (Stabilizing left arm) ---
    drawLimb(ctx, 14, -20, 26, -2, 6.2, 5, "#4c1d3d");
    drawLimb(ctx, 26, -2, 18, 16, 5, 4.2, "#881337");

    // --- TORSO ARMOR (Dark metallic burgundy + gunmetal chest plates) ---
    const armorGrad = ctx.createLinearGradient(-16, -26, 18, 20);
    armorGrad.addColorStop(0, "#881337");
    armorGrad.addColorStop(0.5, "#4c1d3d");
    armorGrad.addColorStop(1, "#1e1b2e");
    ctx.fillStyle = armorGrad;
    ctx.beginPath();
    ctx.moveTo(-17, -25);
    ctx.lineTo(18, -25);
    ctx.lineTo(13, 20);
    ctx.lineTo(-12, 20);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(244, 63, 94, 0.35)";
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Metallic chest trim & collar clasps
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-14, -22);
    ctx.lineTo(0, -10);
    ctx.lineTo(14, -22);
    ctx.stroke();

    // --- EXTENDED FERROKINETIC RIGHT ARM ---
    const elbX = handLocal.x * 0.48;
    const elbY = -20 + (handLocal.y + 20) * 0.45;
    drawLimb(ctx, -14, -20, elbX, elbY, 6.6, 5.4, "#7f1d1d", "#2a0814");
    drawLimb(ctx, elbX, elbY, handLocal.x, handLocal.y, 5.4, 4.4, "#9f1239", "#fda4af");

    // Spread gauntleted fingers channeling magnetism
    ctx.save();
    ctx.translate(handLocal.x, handLocal.y);
    ctx.fillStyle = "#be123c";
    ctx.beginPath();
    ctx.arc(0, 0, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#fda4af";
    ctx.lineWidth = 1.7;
    ctx.lineCap = "round";
    for (const fa of [-0.55, -0.2, 0.15, 0.5]) {
      ctx.beginPath();
      ctx.moveTo(-2, 0);
      ctx.lineTo(-10 * Math.cos(fa), -10 * Math.sin(fa));
      ctx.stroke();
    }
    ctx.restore();

    // --- IAN MCKELLEN HEAD & ICONIC MAGNETO HELMET ---
    ctx.save();
    ctx.translate(0, -39);

    // Wisps of white-silver hair peeking behind helmet (Video 2 detail!)
    ctx.fillStyle = "#cbd5e1";
    ctx.beginPath();
    ctx.moveTo(6, 4);
    ctx.quadraticCurveTo(17 + w1 * 0.2, 6, 15, 13);
    ctx.quadraticCurveTo(9, 12, 4, 9);
    ctx.closePath();
    ctx.fill();

    // Weathered face inside helmet opening
    ctx.fillStyle = "#d8b49c";
    ctx.beginPath();
    ctx.ellipse(-2.5, 2.5, 8.6, 10.6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Short trimmed silver-grey Ian McKellen beard & mustache
    ctx.fillStyle = "#94a3b8";
    ctx.beginPath();
    ctx.moveTo(-10, 4);
    ctx.quadraticCurveTo(-5, 14, 3, 12);
    ctx.quadraticCurveTo(6, 9, 5, 4);
    ctx.quadraticCurveTo(-2, 9, -10, 4);
    ctx.closePath();
    ctx.fill();

    // Intense eyes looking down-left at Tobey / the bomb
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(-6.2, 0.5, 1.3, 0, Math.PI * 2);
    ctx.arc(-1.8, 0.5, 1.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-8.4, -2.0); ctx.lineTo(-4.6, -1.0);
    ctx.moveTo(-3.4, -1.0); ctx.lineTo(0.2, -2.2);
    ctx.stroke();

    // ICONIC RIDGED DARK METALLIC MAGNETO HELMET!
    const helmGrad = ctx.createLinearGradient(-13, -14, 13, 10);
    helmGrad.addColorStop(0, "#7f1d1d");
    helmGrad.addColorStop(0.4, "#3f172a");
    helmGrad.addColorStop(0.75, "#1e1b2e");
    helmGrad.addColorStop(1, "#6b21a8");
    ctx.fillStyle = helmGrad;
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 1.25;

    ctx.beginPath();
    // Dome crown
    ctx.arc(0, -2, 12.6, Math.PI * 0.96, Math.PI * 2.08);
    // Back neck guard
    ctx.lineTo(12, 9);
    ctx.lineTo(5, 10);
    // Iconic curved right cheek guard
    ctx.lineTo(4, 1);
    // Iconic forehead V-bridge
    ctx.lineTo(-3.5, -5.5);
    ctx.lineTo(-4.2, -0.5);
    ctx.lineTo(-6.2, -5.2);
    // Left cheek guard framing face
    ctx.lineTo(-10.5, 0.5);
    ctx.lineTo(-11.2, 10);
    ctx.lineTo(-13.2, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Metallic specular ridge highlight along crown of helmet
    ctx.strokeStyle = "rgba(226, 232, 240, 0.65)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(-1, -3, 10.2, Math.PI * 1.15, Math.PI * 1.72);
    ctx.stroke();

    ctx.restore();
    ctx.restore();

    return palmWorld;
  }

  // =========================================================================
  // 4. INCURSION DOOMSDAY BOMB (Rotating Metallic Polyhedron + > ARMED < HUD!)
  // =========================================================================
  function drawIncursionBomb(ctx, x, y, radius, time, armed, armAnim, disarmedSuccess = false) {
    ctx.save();
    ctx.translate(x, y);

    const rot = time * (armed ? 3.2 : 0.9);
    const coreColor = disarmedSuccess ? "#10b981" : armed ? "#ef4444" : "#f59e0b";
    const seamColor = disarmedSuccess ? "#34d399" : armed ? "#ff2e4c" : "#38bdf8";

    // Outer threatening glow
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const glowR = radius * (armed ? 2.5 + 0.35 * Math.sin(time * 24) : 1.7);
    const g = ctx.createRadialGradient(0, 0, radius * 0.25, 0, 0, glowR);
    g.addColorStop(0, armed ? "rgba(255, 80, 90, 0.8)" : disarmedSuccess ? "rgba(16, 185, 129, 0.55)" : "rgba(245, 158, 11, 0.35)");
    g.addColorStop(0.55, armed ? "rgba(220, 38, 38, 0.32)" : "rgba(56, 189, 248, 0.14)");
    g.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Octagonal beveled dark titanium shell (echoing Video 2 00:15 geometric warhead!)
    const sides = 8;
    ctx.save();
    ctx.rotate(rot);

    // Outer dark steel casing
    ctx.beginPath();
    for (let i = 0; i < sides; i++) {
      const a = (i / sides) * Math.PI * 2;
      const px = Math.cos(a) * radius;
      const py = Math.sin(a) * radius;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();

    const hullGrad = ctx.createLinearGradient(-radius, -radius, radius, radius);
    hullGrad.addColorStop(0, "#475569");
    hullGrad.addColorStop(0.4, "#1e293b");
    hullGrad.addColorStop(1, "#090d16");
    ctx.fillStyle = hullGrad;
    ctx.fill();
    ctx.strokeStyle = armed ? "#f87171" : "#64748b";
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Glowing geometric armor plate vents (Video 2 00:15 bright red chevron segments!)
    ctx.strokeStyle = seamColor;
    ctx.lineWidth = armed ? 2.8 : 1.7;
    for (let i = 0; i < sides; i++) {
      const a = (i / sides) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (radius * 0.44), Math.sin(a) * (radius * 0.44));
      ctx.lineTo(Math.cos(a) * (radius * 0.92), Math.sin(a) * (radius * 0.92));
      ctx.stroke();
    }

    // Inner bevel octagon
    ctx.beginPath();
    for (let i = 0; i < sides; i++) {
      const a = (i / sides) * Math.PI * 2 + Math.PI / sides;
      const px = Math.cos(a) * (radius * 0.62);
      const py = Math.sin(a) * (radius * 0.62);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = "#0f172a";
    ctx.fill();
    ctx.strokeStyle = seamColor;
    ctx.lineWidth = armed ? 2.4 : 1.5;
    ctx.stroke();

    // Rotating internal antimatter core ring
    ctx.rotate(-rot * 2.2);
    ctx.strokeStyle = coreColor;
    ctx.lineWidth = 3.2;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Incandescent center eye
    const corePulse = 0.8 + 0.25 * Math.sin(time * (armed ? 28 : 6));
    const cg = ctx.createRadialGradient(0, 0, 1, 0, 0, radius * 0.3 * corePulse);
    cg.addColorStop(0, "#ffffff");
    cg.addColorStop(0.45, coreColor);
    cg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.3 * corePulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // --- DIEGETIC HOLOGRAPHIC PANEL CALLOUT: DISARMED -> > ARMED < (ĐÃ BẬT) ---
    // Directly honors Video 2 frame 00:14!
    if (armAnim > 0.02 || disarmedSuccess) {
      const boxAlpha = disarmedSuccess ? 0.95 : clamp(armAnim, 0, 1);
      ctx.save();
      ctx.globalAlpha = boxAlpha;

      const bx = -132;
      const by = -radius - 52;
      const bw = 136;
      const bh = 42;

      // Connector line to bomb casing
      ctx.strokeStyle = disarmedSuccess ? "#34d399" : armed ? "#ef4444" : "#38bdf8";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, -radius + 2);
      ctx.lineTo(bx + bw - 10, by + bh);
      ctx.stroke();

      // LCD panel box
      ctx.fillStyle = disarmedSuccess
        ? "rgba(6, 78, 59, 0.9)"
        : armed
          ? "rgba(69, 10, 10, 0.92)"
          : "rgba(8, 47, 73, 0.88)";
      ctx.strokeStyle = disarmedSuccess ? "#34d399" : armed ? "#f87171" : "#38bdf8";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 6);
      ctx.fill();
      ctx.stroke();

      // Scanline accent
      ctx.fillStyle = "rgba(255, 255, 255, 0.06)";
      for (let sy = by + 4; sy < by + bh; sy += 5) {
        ctx.fillRect(bx + 2, sy, bw - 4, 1);
      }

      // Main status label
      const blink = armed ? (Math.sin(time * 26) > -0.3 ? 1 : 0.45) : 1;
      ctx.globalAlpha = boxAlpha * blink;
      ctx.font = '800 13px ui-monospace, "Cascadia Code", monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = disarmedSuccess ? "#a7f3d0" : armed ? "#fecaca" : "#bae6fd";
      ctx.fillText(
        disarmedSuccess ? "DISARMED" : armed ? "> ARMED <" : "DISARMED",
        bx + bw * 0.5,
        by + 15
      );

      ctx.font = '700 10px "Segoe UI", sans-serif';
      ctx.fillStyle = disarmedSuccess ? "#6ee7b7" : armed ? "#fca5a5" : "#7dd3fc";
      ctx.fillText(
        disarmedSuccess ? "ĐÃ VÔ HIỆU HÓA" : armed ? "ĐÃ BẬT • KÍCH HOẠT" : "CHƯA KÍCH HOẠT",
        bx + bw * 0.5,
        by + 31
      );
      ctx.restore();
    }

    ctx.restore();
  }

  // Diegetic World-Space Tactical Callout Pill (Upgraded from Video 1's "Too short!" callout)
  function drawTacticalCallout(ctx, x, y, text, subtext, tone = "danger", alpha = 1) {
    if (alpha <= 0.02) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);

    const w = 178;
    const h = subtext ? 44 : 30;
    const bx = -w * 0.5;
    const by = -h - 14;

    const border =
      tone === "success" ? "#34d399" : tone === "amber" ? "#fb923c" : "#f43f5e";
    const bg =
      tone === "success"
        ? "rgba(6, 78, 59, 0.88)"
        : tone === "amber"
          ? "rgba(67, 20, 7, 0.88)"
          : "rgba(69, 10, 10, 0.9)";

    ctx.fillStyle = bg;
    ctx.strokeStyle = border;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(bx, by, w, h, 9);
    ctx.fill();
    ctx.stroke();

    // Pointer triangle
    ctx.fillStyle = border;
    ctx.beginPath();
    ctx.moveTo(-6, -14);
    ctx.lineTo(6, -14);
    ctx.lineTo(0, -6);
    ctx.closePath();
    ctx.fill();

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = '800 12.5px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = "#fff7ed";
    ctx.fillText(text, 0, by + (subtext ? 15 : h * 0.5));

    if (subtext) {
      ctx.font = '600 10px ui-monospace, monospace';
      ctx.fillStyle = tone === "success" ? "#a7f3d0" : "#fdba74";
      ctx.fillText(subtext, 0, by + 32);
    }

    ctx.restore();
  }

  ns.OrganicWebRope = OrganicWebRope;
  ns.drawDualSlingshotWebs = drawDualSlingshotWebs;
  ns.drawTobeySpiderMan = drawTobeySpiderMan;
  ns.drawMagneto = drawMagneto;
  ns.drawIncursionBomb = drawIncursionBomb;
  ns.drawTacticalCallout = drawTacticalCallout;
})(window.TobeyGame);
