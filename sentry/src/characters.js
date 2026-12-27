/* ==========================================================================
   SENTRY: THE VOID FALL — Hero Character Rigs
   1. Magneto (Ionosphere Sky-Charging Pose)
   2. Shang-Chi (Martial Armor + Glowing Ten Rings Ground-Slam Pose)
   3. Namor (Talokan Emerald Crown, Winged Ankles, Vibranium Spear Tidal Pose)
   4. SENTRY / THE VOID (Blazing Golden Sun-God Suit + Blue Cape + Solar Wings
      with progressive black spider-webbing THE VOID takeover & fall!)
   ========================================================================== */

window.SentryGame = window.SentryGame || {};

(function (ns) {
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  function drawLimb(ctx, x1, y1, x2, y2, r1, r2, fill, stroke = null) {
    const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1;
    const nx = -dy / l, ny = dx / l;
    ctx.beginPath();
    ctx.moveTo(x1 + nx * r1, y1 + ny * r1);
    ctx.lineTo(x2 + nx * r2, y2 + ny * r2);
    ctx.arc(x2, y2, r2, Math.atan2(ny, nx), Math.atan2(-ny, -nx), false);
    ctx.lineTo(x1 - nx * r1, y1 - ny * r1);
    ctx.arc(x1, y1, r1, Math.atan2(-ny, -nx), Math.atan2(ny, nx), false);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.1; ctx.stroke(); }
  }

  // 1. MAGNETO (Charging the Ionosphere sky!)
  function drawMagnetoIon(ctx, x, y, time, charging = 1, shocked = false) {
    ctx.save();
    ctx.translate(x, y);

    // Billowing dark crimson cape
    const w = Math.sin(time * 4.5) * 10;
    ctx.fillStyle = "#881337";
    ctx.beginPath();
    ctx.moveTo(-14, -24); ctx.lineTo(14, -24);
    ctx.bezierCurveTo(28 + w, 0, 32 + w, 34, 34 + w, 58);
    ctx.quadraticCurveTo(0, 66, -30 + w * 0.5, 56);
    ctx.closePath(); ctx.fill();

    // Legs & armored torso
    drawLimb(ctx, -7, 16, -11, 56, 6.5, 5, "#271422");
    drawLimb(ctx, 7, 16, 12, 56, 6.5, 5, "#271422");
    ctx.fillStyle = "#4c1d3d";
    ctx.beginPath(); ctx.moveTo(-14, -24); ctx.lineTo(14, -24); ctx.lineTo(10, 18); ctx.lineTo(-10, 18); ctx.closePath(); ctx.fill();

    // Arms raised skyward channeling ionosphere lightning (or lowered in shock!)
    const armY = shocked ? -8 : -54;
    drawLimb(ctx, -12, -20, -24, armY, 5.5, 4.2, "#9f1239");
    drawLimb(ctx, 12, -20, 24, armY, 5.5, 4.2, "#9f1239");

    if (charging > 0.1 && !shocked) {
      ctx.save(); ctx.globalCompositeOperation = "lighter";
      for (const hx of [-24, 24]) {
        const g = ctx.createRadialGradient(hx, armY, 2, hx, armY, 24 * charging);
        g.addColorStop(0, "#ffffff"); g.addColorStop(0.45, "rgba(217,70,239,0.8)"); g.addColorStop(1, "rgba(56,189,248,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(hx, armY, 24 * charging, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    // Ridged Helmet + Weathered Face
    ctx.fillStyle = "#d8b49c";
    ctx.beginPath(); ctx.ellipse(0, -35, 8, 9.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#581c3a"; ctx.strokeStyle = "#94a3b8"; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(0, -37, 10.5, Math.PI * 0.92, Math.PI * 2.08); ctx.lineTo(10, -28); ctx.lineTo(5, -28); ctx.lineTo(3, -36); ctx.lineTo(0, -40); ctx.lineTo(-3, -36); ctx.lineTo(-5, -28); ctx.lineTo(-10, -28); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  // 2. SHANG-CHI (Dragon-scale Red/Black Armor + Glowing Ten Rings!)
  function drawShangChi(ctx, x, y, time, slamming = false, ringsActive = 1) {
    ctx.save();
    ctx.translate(x, y);

    // Martial crouch legs
    drawLimb(ctx, -8, 15, -22, 56, 7, 5.2, "#111827");
    drawLimb(ctx, 8, 15, 24, 56, 7, 5.2, "#111827");

    // Iconic Dragon-Scale Red & Charcoal Martial Tunic
    const tg = ctx.createLinearGradient(-14, -24, 14, 18);
    tg.addColorStop(0, "#b91c1c"); tg.addColorStop(0.6, "#dc2626"); tg.addColorStop(1, "#7f1d1d");
    ctx.fillStyle = tg;
    ctx.beginPath(); ctx.moveTo(-14, -22); ctx.lineTo(14, -22); ctx.lineTo(11, 18); ctx.lineTo(-11, 18); ctx.closePath(); ctx.fill();
    // Black shoulder armor & golden chest trim
    ctx.strokeStyle = "#facc15"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-12, -20); ctx.lineTo(0, -6); ctx.lineTo(12, -20); ctx.stroke();

    // Arms: either slamming the Ten Rings into the earth OR bracing skyward!
    const lHand = slamming ? { x: -24, y: 24 } : { x: -26, y: -40 };
    const rHand = slamming ? { x: 26, y: 24 } : { x: 28, y: -42 };
    drawLimb(ctx, -13, -18, lHand.x, lHand.y, 5.5, 4.4, "#1e293b");
    drawLimb(ctx, 13, -18, rHand.x, rHand.y, 5.5, 4.4, "#1e293b");

    // Glowing Golden-Orange Ten Rings orbiting forearms!
    if (ringsActive > 0.05) {
      ctx.save(); ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = "#fbbf24"; ctx.lineWidth = 2.6;
      for (const h of [lHand, rHand]) {
        for (let r = 0; r < 5; r++) {
          const rad = 10 + r * 3.2;
          ctx.beginPath(); ctx.ellipse(h.x, h.y, rad, rad * 0.42, time * 3 + r, 0, Math.PI * 2); ctx.stroke();
        }
      }
      ctx.restore();
    }

    // Head
    ctx.fillStyle = "#e2b28e";
    ctx.beginPath(); ctx.ellipse(0, -34, 8.5, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#171312";
    ctx.beginPath(); ctx.arc(0, -37, 9.2, Math.PI, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // 3. NAMOR (Talokan Emerald-Gold Crown, Winged Ankles & Vibranium Spear!)
  function drawNamor(ctx, x, y, time, surging = 1) {
    const hover = Math.sin(time * 3.4) * 5;
    ctx.save();
    ctx.translate(x, y + hover);

    // Legs + Iconic Feathered Winged Ankles!
    drawLimb(ctx, -7, 16, -12, 54, 6.8, 5, "#c68e66");
    drawLimb(ctx, 7, 16, 12, 54, 6.8, 5, "#c68e66");
    ctx.fillStyle = "#e2e8f0";
    for (const wx of [-17, 17]) {
      ctx.beginPath(); ctx.moveTo(wx, 48); ctx.lineTo(wx + (wx < 0 ? -12 : 12), 40 + Math.sin(time * 22) * 4); ctx.lineTo(wx, 54); ctx.closePath(); ctx.fill();
    }

    // Emerald-Gold Talokan Trunks, Torso & Ornate Jade Necklace
    ctx.fillStyle = "#c68e66";
    ctx.beginPath(); ctx.moveTo(-14, -22); ctx.lineTo(14, -22); ctx.lineTo(10, 14); ctx.lineTo(-10, 14); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#047857"; ctx.strokeStyle = "#facc15"; ctx.lineWidth = 1.4;
    ctx.fillRect(-11, 10, 22, 11); ctx.strokeRect(-11, 10, 22, 11);
    ctx.strokeStyle = "#10b981"; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(0, -21, 11, 0.2, Math.PI - 0.2); ctx.stroke();

    // Arms thrusting the Vibranium Spear upward commanding ocean waves!
    drawLimb(ctx, -13, -18, -28, -42, 5.5, 4.4, "#c68e66");
    drawLimb(ctx, 13, -18, 28, -44, 5.5, 4.4, "#c68e66");

    // Vibranium Spear glowing cyan
    ctx.strokeStyle = "#cbd5e1"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(28, 12); ctx.lineTo(28, -88); ctx.stroke();
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath(); ctx.moveTo(28, -104); ctx.lineTo(21, -84); ctx.lineTo(35, -84); ctx.closePath(); ctx.fill();

    // Head + Mayan-Talokan Emerald Feathered Headdress/Crown
    ctx.fillStyle = "#c68e66";
    ctx.beginPath(); ctx.ellipse(0, -34, 8.2, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#059669";
    ctx.beginPath(); ctx.moveTo(-16, -40); ctx.lineTo(0, -56); ctx.lineTo(16, -40); ctx.lineTo(8, -38); ctx.lineTo(-8, -38); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#facc15"; ctx.lineWidth = 1.4; ctx.stroke();

    ctx.restore();
  }

  // 4. SENTRY / THE VOID (Blazing Golden Sun-God -> Pitch-Black Void Corruption!)
  function drawSentry(ctx, x, y, time, state) {
    // state = { alpha, scale, pose: "hold" | "solar" | "void_fall", solarPower (0..1), voidLevel (0..1) }
    if (state.alpha <= 0.02) return;
    const sc = state.scale || 1.2;
    const v = clamp(state.voidLevel || 0, 0, 1);
    const sol = clamp(state.solarPower || 1, 0, 1) * (1 - v);

    ctx.save();
    ctx.globalAlpha = state.alpha;
    ctx.translate(x, y);
    ctx.scale(sc, sc);
    if (state.pose === "void_fall") ctx.rotate(0.45 + Math.sin(time * 3) * 0.08);

    // 1. RADIANT SOLAR PLASMA WINGS / AURA (snuffs into pitch-black Void tendrils as v -> 1!)
    if (sol > 0.05) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const auraR = 95 + sol * 85 + Math.sin(time * 14) * 10;
      const ag = ctx.createRadialGradient(0, -10, 10, 0, -10, auraR);
      ag.addColorStop(0, `rgba(255, 255, 255, ${0.95 * sol})`);
      ag.addColorStop(0.28, `rgba(254, 240, 138, ${0.85 * sol})`);
      ag.addColorStop(0.62, `rgba(245, 158, 11, ${0.42 * sol})`);
      ag.addColorStop(1, "rgba(245, 158, 11, 0)");
      ctx.fillStyle = ag;
      ctx.beginPath(); ctx.arc(0, -10, auraR, 0, Math.PI * 2); ctx.fill();

      // Radiant fiery golden energy wings flaring behind Sentry (Video 2 00:08-00:14!)
      for (const side of [-1, 1]) {
        const wg = ctx.createLinearGradient(0, -15, side * 145, -70);
        wg.addColorStop(0, `rgba(255, 251, 235, ${0.85 * sol})`);
        wg.addColorStop(0.5, `rgba(251, 191, 36, ${0.5 * sol})`);
        wg.addColorStop(1, "rgba(234, 88, 12, 0)");
        ctx.fillStyle = wg;
        ctx.beginPath();
        ctx.moveTo(0, -18);
        ctx.quadraticCurveTo(side * 75, -82 + Math.sin(time * 8) * 10, side * 150, -45);
        ctx.quadraticCurveTo(side * 85, 18, 0, 12);
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }

    // 2. CREEPING ABYSSAL VOID SHADOW TENDRILS (when Professor X falls!)
    if (v > 0.05) {
      ctx.save();
      const vg = ctx.createRadialGradient(0, -10, 12, 0, -10, 110 * v);
      vg.addColorStop(0, `rgba(3, 1, 8, ${0.95 * v})`);
      vg.addColorStop(0.65, `rgba(20, 4, 24, ${0.65 * v})`);
      vg.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = vg;
      ctx.beginPath(); ctx.arc(0, -10, 110 * v, 0, Math.PI * 2); ctx.fill();

      // Writhing pitch-black Void tentacles
      ctx.strokeStyle = `rgba(6, 2, 12, ${0.92 * v})`;
      ctx.lineWidth = 6 * v;
      ctx.lineCap = "round";
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + time * 1.4;
        const len = (55 + 45 * Math.sin(time * 5 + i)) * v;
        ctx.beginPath();
        ctx.moveTo(0, -10);
        ctx.quadraticCurveTo(Math.cos(a + 0.4) * len * 0.6, Math.sin(a + 0.4) * len * 0.6, Math.cos(a) * len, Math.sin(a) * len);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 3. FLOWING MIDNIGHT-BLUE CAPE (turns pitch-black under The Void!)
    const cw = Math.sin(time * 6) * 12;
    ctx.fillStyle = v > 0.55 ? "#06040b" : "#1e3a8a";
    ctx.strokeStyle = v > 0.55 ? "rgba(239, 68, 68, 0.35)" : "rgba(250, 204, 21, 0.5)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-16, -24); ctx.lineTo(16, -24);
    ctx.bezierCurveTo(36 + cw, 8, 44 + cw, 44, 48 + cw, 76);
    ctx.quadraticCurveTo(0, 88, -46 + cw * 0.6, 74);
    ctx.bezierCurveTo(-40, 38, -32, 6, -16, -24);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // 4. SENTRY GOLDEN SUIT ANATOMY (corrupts into matte Void black!)
    const suitMain = v > 0.6 ? "#09070f" : v > 0.25 ? "#854d0e" : "#facc15";
    const suitAccent = v > 0.6 ? "#181024" : "#1d4ed8";

    // Legs
    drawLimb(ctx, -9, 16, -14, 56, 8, 6, suitMain, "#09050f");
    drawLimb(ctx, 9, 16, 14, 56, 8, 6, suitMain, "#09050f");
    // Blue boots
    drawLimb(ctx, -12, 38, -15, 62, 6.2, 5.2, suitAccent);
    drawLimb(ctx, 12, 38, 15, 62, 6.2, 5.2, suitAccent);

    // Muscular Torso + Iconic Golden 'S' Belt Emblem!
    ctx.fillStyle = suitMain;
    ctx.beginPath(); ctx.moveTo(-17, -24); ctx.lineTo(17, -24); ctx.lineTo(12, 18); ctx.lineTo(-12, 18); ctx.closePath(); ctx.fill();
    ctx.fillStyle = suitAccent;
    ctx.fillRect(-13, 10, 26, 8);
    // Iconic Sentry 'S' medallion buckle!
    ctx.fillStyle = v > 0.6 ? "#1f1224" : "#fde047";
    ctx.strokeStyle = v > 0.6 ? "#ef4444" : "#92400e";
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(0, 14, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.font = '900 10px system-ui, sans-serif';
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillStyle = v > 0.6 ? "#ef4444" : "#1e3a8a";
    ctx.fillText("S", 0, 14.5);

    // Arms: pressing straight UP against the Colliding Earth (or falling limp in Void fall!)
    if (state.pose === "void_fall") {
      drawLimb(ctx, -15, -20, -34, -36, 6.4, 5, suitMain);
      drawLimb(ctx, 15, -20, 34, -36, 6.4, 5, suitMain);
    } else {
      const pushY = state.pose === "solar" ? -68 : -60;
      drawLimb(ctx, -15, -20, -24, pushY, 6.6, 5.4, suitMain, "#09050f");
      drawLimb(ctx, 15, -20, 24, pushY, 6.6, 5.4, suitMain, "#09050f");
      // Blue gauntlets pushing the planet skyward
      drawLimb(ctx, -21, pushY + 14, -24, pushY - 4, 5.6, 5.0, suitAccent);
      drawLimb(ctx, 21, pushY + 14, 24, pushY - 4, 5.6, 5.0, suitAccent);
    }

    // 5. HEAD: GOLDEN FLOWING HAIR + BLAZING WHITE EYES -> CREEPING BLACK VOID VEINS (Video 2 01:17-01:22!)
    ctx.save();
    ctx.translate(0, -37);
    // Golden tousled hair (darkens under Void!)
    ctx.fillStyle = v > 0.65 ? "#0b0810" : "#f59e0b";
    ctx.beginPath(); ctx.ellipse(0, -3, 13.5, 13, 0, 0, Math.PI * 2); ctx.fill();

    // Face
    ctx.fillStyle = v > 0.72 ? "#110b16" : "#f2cbb0";
    ctx.beginPath(); ctx.ellipse(0, 1, 9.5, 11.2, 0, 0, Math.PI * 2); ctx.fill();

    // Creeping spider-web black Void veins across face (Movie 01:18!)
    if (v > 0.08) {
      ctx.strokeStyle = `rgba(8, 3, 14, ${Math.min(1, v * 1.4)})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-8, -2); ctx.lineTo(-3, 2); ctx.lineTo(-5, 7);
      ctx.moveTo(-3, 2); ctx.lineTo(2, 4);
      if (v > 0.4) { ctx.moveTo(8, -3); ctx.lineTo(3, 1); ctx.lineTo(5, 8); }
      ctx.stroke();
    }

    // Eyes: Blazing incandescent white-gold -> Pitch-black Void eyes with eerie white dots!
    if (v > 0.55) {
      ctx.fillStyle = "#000000";
      ctx.beginPath(); ctx.ellipse(-3.6, 0, 2.6, 2.0, 0, 0, Math.PI * 2); ctx.ellipse(3.6, 0, 2.6, 2.0, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(-3.6, 0, 0.9, 0, Math.PI * 2); ctx.arc(3.6, 0, 0.9, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.save(); ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.ellipse(-3.6, 0, 2.5, 1.8, 0, 0, Math.PI * 2); ctx.ellipse(3.6, 0, 2.5, 1.8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    ctx.restore();
  }

  ns.drawMagnetoIon = drawMagnetoIon;
  ns.drawShangChi = drawShangChi;
  ns.drawNamor = drawNamor;
  ns.drawSentry = drawSentry;
})(window.SentryGame);
