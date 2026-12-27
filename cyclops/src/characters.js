/* ==========================================================================
   CYCLOPS: THE LAST COMMAND — Marvel Character Rigs
   1. DOOMSDAY SENTINEL (100% redesigned from the Avengers: Doomsday poster!
      Colossal metallic royal-purple ribbed armor, angular chest harness,
      utility belt, Kirby ridged purple helmet, carved metallic silver humanoid
      face, piercing DOOM EMERALD-GREEN EYES, charging palm repulsors, and
      multi-stage vaporization leaving smoking leg stubs during UNLEASHED!)
   2. DOCTOR DOOM (Hovering commander in hooded emerald cloak, gunmetal armor,
      silver Latverian mask, arcane green energy runes & summoning tendrils)
   3. CAPTAIN CYCLOPS (James Marsden 90s Jim Lee cobalt-blue & golden-yellow
      X-harness costume, metallic Ruby-Quartz Visor, visor-removal animation,
      unshielded blazing crimson eyes!)
   ========================================================================== */

window.CyclopsGame = window.CyclopsGame || {};

(function (ns) {
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  function drawLimb(ctx, x1, y1, x2, y2, r1, r2, fill, stroke = null) {
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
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
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  }

  // Helper: draw ribbed metallic Sentinel arm/leg segment (signature Hot Toys armor ridges!)
  function drawRibbedSentinelLimb(ctx, x1, y1, x2, y2, r1, r2, baseFill, ribColor) {
    drawLimb(ctx, x1, y1, x2, y2, r1, r2, baseFill, "#1e102c");
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const steps = Math.max(3, Math.floor(len / 9));
    ctx.strokeStyle = ribColor;
    ctx.lineWidth = 1.2;
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const cx = lerp(x1, x2, t);
      const cy = lerp(y1, y2, t);
      const r = lerp(r1, r2, t) * 0.88;
      ctx.beginPath();
      ctx.moveTo(cx - nx * r, cy - ny * r);
      ctx.lineTo(cx + nx * r, cy + ny * r);
      ctx.stroke();
    }
  }

  // =========================================================================
  // 1. DOOMSDAY SENTINEL TITAN (Faithful to the Avengers: Doomsday Poster!)
  // =========================================================================
  function drawDoomsdaySentinel(ctx, s, time) {
    // s = { x, y, scale, stridePhase, armRaise, palmCharge, hp, maxHp, melt, hitFlash, depthAlpha }
    if (s.melt >= 0.99) return { palmX: s.x, palmY: s.y - 120 };

    const sc = s.scale;
    const bob = Math.abs(Math.sin(s.stridePhase)) * 5 * (1 - s.melt);
    const legSwing = Math.sin(s.stridePhase) * 14 * (1 - s.melt);
    const melt = clamp(s.melt || 0, 0, 1);

    // World palm emitter coords (for Sentinel palm repulsor attack!)
    const lArmLift = clamp(s.armRaise || 0, 0, 1);
    const palmLocalX = lerp(-48, -82, lArmLift);
    const palmLocalY = lerp(-128, -196, lArmLift);
    const palmWorld = {
      x: s.x + palmLocalX * sc,
      y: s.y - bob + palmLocalY * sc,
    };

    ctx.save();
    ctx.translate(s.x, s.y - bob);
    ctx.scale(sc, sc);
    ctx.globalAlpha = (s.depthAlpha || 1) * clamp(1 - Math.max(0, melt - 0.72) / 0.28, 0, 1);

    // Metallic royal-purple / plum palette matching the Hot Toys poster!
    const purpleDark = "#2a1238";
    const purpleMid = "#581c6b";
    const purpleRim = "#9d4edd";
    const steelChest = "#36254a";
    const ribHighlight = "rgba(192, 132, 252, 0.34)";

    // --- MASSIVE ARMORED LEGS (Remain visible as smoking stubs during UNLEASHED vaporize, Movie 00:25!) ---
    const lFootX = -26 + legSwing;
    const rFootX = 26 - legSwing;

    // Back right leg
    drawRibbedSentinelLimb(ctx, 20, -118, 24 - legSwing * 0.4, -62, 18, 15, purpleDark, ribHighlight);
    drawLimb(ctx, 24 - legSwing * 0.4, -62, rFootX, -6, 15, 16, "#1f122d", "#4c1d6e");
    // Armored kneepad & heavy steel boot
    ctx.fillStyle = "#3b1c4e";
    ctx.strokeStyle = "#7e22ce";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(23 - legSwing * 0.4, -64, 13, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#1a1026";
    ctx.fillRect(rFootX - 18, -14, 34, 15);

    // Front left leg
    drawRibbedSentinelLimb(ctx, -20, -118, -22 + legSwing * 0.4, -62, 19, 15, purpleMid, ribHighlight);
    drawLimb(ctx, -22 + legSwing * 0.4, -62, lFootX, -6, 16, 17, "#28153b", "#6b21a8");
    ctx.fillStyle = "#4c1d6e";
    ctx.beginPath();
    ctx.ellipse(-22 + legSwing * 0.4, -64, 13, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#1a1026";
    ctx.fillRect(lFootX - 20, -14, 36, 15);

    // --- UPPER BODY CLIPPED BY VAPORIZATION LINE (Melts from top/torso down during UNLEASHED!) ---
    // melt = 0 -> full towering titan; melt = 0.7 -> melted down to glowing molten waist!
    const meltCutY = lerp(-310, -88, clamp(melt / 0.78, 0, 1));

    ctx.save();
    ctx.beginPath();
    ctx.rect(-150, meltCutY, 300, 320);
    ctx.clip();

    // --- PELVIS & WIDE MECHANICAL UTILITY BELT (Poster Detail!) ---
    ctx.fillStyle = "#2b193d";
    ctx.strokeStyle = "#6d28d9";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-36, -142);
    ctx.lineTo(36, -142);
    ctx.lineTo(28, -108);
    ctx.lineTo(0, -98);
    ctx.lineTo(-28, -108);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Ribbed belt + iconic central rectangular mechanical buckle
    ctx.fillStyle = "#1e132b";
    ctx.fillRect(-38, -152, 76, 14);
    ctx.fillStyle = "#3f2c54";
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 1.3;
    ctx.fillRect(-14, -155, 28, 20);
    ctx.strokeRect(-14, -155, 28, 20);

    // --- BACK RIGHT ARM ---
    drawRibbedSentinelLimb(ctx, 44, -220, 62, -168, 16, 13, purpleDark, ribHighlight);
    drawRibbedSentinelLimb(ctx, 62, -168, 52, -118, 13, 12, "#241336", ribHighlight);

    // --- MASSIVE RIBBED ABDOMEN & ANGULAR METALLIC CHEST HARNESS (Hot Toys Poster!) ---
    const torsoG = ctx.createLinearGradient(-46, -245, 48, -145);
    torsoG.addColorStop(0, "#7e22ce");
    torsoG.addColorStop(0.45, "#4c1d6e");
    torsoG.addColorStop(1, "#1e0d2e");
    ctx.fillStyle = torsoG;
    ctx.beginPath();
    ctx.moveTo(-48, -234);
    ctx.lineTo(48, -234);
    ctx.lineTo(37, -150);
    ctx.lineTo(-37, -150);
    ctx.closePath();
    ctx.fill();

    // Ribbed abdomen horizontal segments
    ctx.strokeStyle = "rgba(216, 180, 254, 0.25)";
    ctx.lineWidth = 1.3;
    for (let ry = -182; ry <= -158; ry += 7) {
      ctx.beginPath();
      ctx.moveTo(-36, ry);
      ctx.lineTo(36, ry);
      ctx.stroke();
    }

    // Heavy Sculpted Gunmetal-Purple Chest Plate Harness (Poster exact silhouette!)
    const chestG = ctx.createLinearGradient(-44, -242, 44, -180);
    chestG.addColorStop(0, "#4b3869");
    chestG.addColorStop(0.5, steelChest);
    chestG.addColorStop(1, "#1c1329");
    ctx.fillStyle = chestG;
    ctx.strokeStyle = "#a855f7";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-50, -236);
    ctx.lineTo(-18, -248);
    ctx.lineTo(18, -248);
    ctx.lineTo(50, -236);
    ctx.lineTo(42, -196);
    ctx.lineTo(0, -182);
    ctx.lineTo(-42, -196);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Recessed Hexagonal/Circular Chest Core Vent (Subtle emerald-violet glow — NOT a giant green circle!)
    ctx.fillStyle = "#150e21";
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(0, -214, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = s.hitFlash > 0.1 ? "#fef08a" : "rgba(74, 222, 128, 0.45)";
    ctx.beginPath();
    ctx.arc(0, -214, 5.5, 0, Math.PI * 2);
    ctx.fill();

    // Heavy ribbed pauldrons (shoulders)
    for (const side of [-1, 1]) {
      ctx.fillStyle = side < 0 ? "#6b21a8" : "#3b1354";
      ctx.strokeStyle = "#a855f7";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(side * 48, -222, 18, 22, side * 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // --- FRONT LEFT ARM & GIANT PALM REPULSOR CANNON (Movie 00:18!) ---
    const elbX = lerp(-58, -68, lArmLift);
    const elbY = lerp(-176, -198, lArmLift);
    drawRibbedSentinelLimb(ctx, -46, -218, elbX, elbY, 17, 13.5, purpleMid, ribHighlight);
    drawLimb(ctx, elbX, elbY, palmLocalX, palmLocalY, 14, 12.5, "#2b1640", "#9333ea");

    // Heavy mechanical gauntlet + 5 articulated metallic fingers spread when firing!
    ctx.save();
    ctx.translate(palmLocalX, palmLocalY);
    ctx.fillStyle = "#1e132b";
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Spread mechanical fingers
    for (const fa of [-2.4, -2.85, Math.PI, 2.75, 2.3]) {
      ctx.strokeStyle = "#64748b";
      ctx.lineWidth = 3.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(Math.cos(fa) * 8, Math.sin(fa) * 8);
      ctx.lineTo(Math.cos(fa) * 19, Math.sin(fa) * 19);
      ctx.stroke();
    }

    // Blazing Palm Repulsor Charge (White-gold / Doom emerald energy!)
    const ch = clamp(s.palmCharge || 0, 0, 1);
    if (ch > 0.05) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const cr = 12 + ch * 32 + Math.sin(time * 36) * 4;
      const cg = ctx.createRadialGradient(0, 0, 2, 0, 0, cr);
      cg.addColorStop(0, "rgba(255, 255, 255, 1)");
      cg.addColorStop(0.32, `rgba(254, 240, 138, ${0.95 * ch})`);
      cg.addColorStop(0.68, `rgba(34, 197, 94, ${0.72 * ch})`);
      cg.addColorStop(1, "rgba(34, 197, 94, 0)");
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(0, 0, cr, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // --- ICONIC SENTINEL HEAD (Ridged Purple Helmet + Carved Silver Humanoid Face + EMERALD-GREEN EYES!) ---
    ctx.save();
    ctx.translate(0, -270);

    // Armored collar
    ctx.fillStyle = "#2a1238";
    ctx.fillRect(-16, 12, 32, 14);

    // Metallic purple domed helmet with iconic Kirby vertical forehead ridges & ear pods!
    const helmG = ctx.createLinearGradient(-22, -26, 22, 18);
    helmG.addColorStop(0, "#9333ea");
    helmG.addColorStop(0.45, "#581c6b");
    helmG.addColorStop(1, "#240d33");
    ctx.fillStyle = helmG;
    ctx.strokeStyle = "#c084fc";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(-21, -24, 42, 42, [18, 18, 10, 10]);
    ctx.fill();
    ctx.stroke();

    // Side ear sensor pods
    ctx.fillStyle = "#3b174d";
    ctx.fillRect(-25, -10, 5, 18);
    ctx.fillRect(20, -10, 5, 18);

    // Vertical purple crest ribs across brow (signature Hot Toys Sentinel detail!)
    ctx.strokeStyle = "rgba(216, 180, 254, 0.55)";
    ctx.lineWidth = 1.6;
    for (const rx of [-10, -4, 4, 10]) {
      ctx.beginPath();
      ctx.moveTo(rx, -23);
      ctx.lineTo(rx, -10);
      ctx.stroke();
    }

    // Carved Metallic Silver-Grey Humanoid Robotic Faceplate!
    const faceG = ctx.createLinearGradient(-14, -10, 14, 16);
    faceG.addColorStop(0, "#cbd5e1");
    faceG.addColorStop(0.55, "#94a3b8");
    faceG.addColorStop(1, "#475569");
    ctx.fillStyle = faceG;
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-15, -9);
    ctx.lineTo(15, -9);
    ctx.lineTo(13, 12);
    ctx.lineTo(6, 18);
    ctx.lineTo(-6, 18);
    ctx.lineTo(-13, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sculpted metallic nose ridge & grim robotic mouth slit
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-2, -6);
    ctx.lineTo(-3, 5);
    ctx.lineTo(0, 6);
    ctx.moveTo(-8, 12);
    ctx.lineTo(6, 12);
    ctx.stroke();

    // PIERCING GLOWING DOOM EMERALD-GREEN EYES (Signature Detail from Poster & Movie 00:18!)
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const ex of [-8.5, 4.5]) {
      const eg = ctx.createRadialGradient(ex, -2, 0.5, ex, -2, 10);
      eg.addColorStop(0, "#ffffff");
      eg.addColorStop(0.35, "#4ade80");
      eg.addColorStop(1, "rgba(34, 197, 94, 0)");
      ctx.fillStyle = eg;
      ctx.beginPath();
      ctx.arc(ex, -2, 10, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#dcfce7";
      ctx.fillRect(ex - 3.2, -3.4, 6.4, 2.8);
    }
    ctx.restore();

    ctx.restore(); // end head

    // Hit flash highlight when struck by Cyclops' Visor Blast!
    if (s.hitFlash > 0.05) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = `rgba(254, 202, 202, ${s.hitFlash * 0.55})`;
      ctx.beginPath();
      ctx.arc(0, -195, 76, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore(); // end melt clip

    // Incandescent molten disintegration edge when vaporizing under UNLEASHED!
    if (melt > 0.04 && melt < 0.92) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const mg = ctx.createRadialGradient(0, meltCutY, 6, 0, meltCutY, 72);
      mg.addColorStop(0, "rgba(255, 255, 255, 0.95)");
      mg.addColorStop(0.35, "rgba(253, 224, 71, 0.85)");
      mg.addColorStop(0.7, "rgba(239, 68, 68, 0.55)");
      mg.addColorStop(1, "rgba(239, 68, 68, 0)");
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.ellipse(0, meltCutY, 68, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Subtle tactical armor integrity bar ONLY in Action Play Mode when Sentinel is damaged
    if (s.showHpBar && s.hp > 0 && s.hp < s.maxHp && melt < 0.05) {
      const bw = 58;
      ctx.fillStyle = "rgba(10, 6, 16, 0.8)";
      ctx.fillRect(-bw * 0.5, -310, bw, 6);
      ctx.fillStyle = "#4ade80";
      ctx.fillRect(-bw * 0.5 + 1, -309, (bw - 2) * clamp(s.hp / s.maxHp, 0, 1), 4);
    }

    ctx.restore();
    return { palmX: palmWorld.x, palmY: palmWorld.y };
  }

  // =========================================================================
  // 2. DOCTOR DOOM (Summoner & Mastermind in Hooded Emerald Cloak!)
  // =========================================================================
  function drawDoctorDoom(ctx, x, y, time, alpha = 1, sentinelTargets = []) {
    if (alpha <= 0.02) return;
    const hoverY = y + Math.sin(time * 1.9) * 7;

    // Arcane emerald-green summoning energy tethers linking Doom -> Sentinels!
    if (sentinelTargets.length) {
      ctx.save();
      ctx.globalAlpha = alpha * 0.52;
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < sentinelTargets.length; i++) {
        const t = sentinelTargets[i];
        ctx.strokeStyle = "rgba(34, 197, 94, 0.45)";
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(x - 16, hoverY - 4);
        const mx = lerp(x - 16, t.x, 0.5);
        const my = lerp(hoverY - 4, t.y, 0.5) - 24 + Math.sin(time * 5 + i) * 14;
        ctx.quadraticCurveTo(mx, my, t.x, t.y);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, hoverY);

    // Emerald Latverian arcane magic circle behind Doom
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.rotate(time * 0.6);
    ctx.strokeStyle = "rgba(74, 222, 128, 0.35)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, -8, 56, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(0, -8, 44, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Billowing Dark Emerald-Green Cloak (Poster accurate!)
    const w = Math.sin(time * 3.8) * 10;
    const cloakG = ctx.createLinearGradient(-32, -32, 34, 58);
    cloakG.addColorStop(0, "#14532d");
    cloakG.addColorStop(0.5, "#166534");
    cloakG.addColorStop(1, "#052e16");
    ctx.fillStyle = cloakG;
    ctx.strokeStyle = "rgba(74, 222, 128, 0.38)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-16, -28);
    ctx.lineTo(16, -28);
    ctx.bezierCurveTo(34 + w * 0.5, -2, 38 + w, 34, 42 + w, 62);
    ctx.quadraticCurveTo(0, 72, -40 + w * 0.6, 62);
    ctx.bezierCurveTo(-36, 30, -32, -2, -16, -28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Metallic titanium armor torso & tunic skirt
    ctx.fillStyle = "#64748b";
    ctx.fillRect(-13, -20, 26, 36);
    ctx.fillStyle = "#15803d";
    ctx.fillRect(-12, 6, 24, 34);
    ctx.fillStyle = "#eab308";
    ctx.fillRect(-13, 6, 26, 5); // iconic Doom belt buckle!

    // Twin gold cloak clasps
    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.arc(-11, -18, 3.5, 0, Math.PI * 2);
    ctx.arc(11, -18, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Spread armored arms commanding the Sentinel army (exact Poster silhouette!)
    drawLimb(ctx, -13, -16, -38, -2, 5, 4, "#64748b", "#1e293b");
    drawLimb(ctx, 13, -16, 38, -2, 5, 4, "#64748b", "#1e293b");

    // Emerald arcane palm energy in both hands
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const hx of [-40, 40]) {
      const hg = ctx.createRadialGradient(hx, -2, 1, hx, -2, 20);
      hg.addColorStop(0, "#ffffff");
      hg.addColorStop(0.4, "rgba(74, 222, 128, 0.85)");
      hg.addColorStop(1, "rgba(34, 197, 94, 0)");
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(hx, -2, 20, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Hooded Emerald Cowl & Iconic Silver Latverian Faceplate
    ctx.fillStyle = "#14532d";
    ctx.beginPath();
    ctx.moveTo(0, -48);
    ctx.quadraticCurveTo(17, -42, 15, -22);
    ctx.lineTo(-15, -22);
    ctx.quadraticCurveTo(-17, -42, 0, -48);
    ctx.closePath();
    ctx.fill();

    // Metallic silver mask inside dark hood shadow
    ctx.fillStyle = "#cbd5e1";
    ctx.beginPath();
    ctx.ellipse(0, -32, 7.2, 9.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(-4.5, -27, 9, 2.5); // mask grill
    // Glowing emerald eyes inside mask slits
    ctx.fillStyle = "#4ade80";
    ctx.fillRect(-4.5, -34.5, 3, 1.8);
    ctx.fillRect(1.5, -34.5, 3, 1.8);

    ctx.restore();
  }

  // =========================================================================
  // 3. CAPTAIN CYCLOPS (James Marsden 90s Jim Lee X-Men Costume!)
  // =========================================================================
  function getCyclopsPose(poseName, aimRad, time) {
    if (poseName === "command") {
      // Standing resolute, left arm gesturing back toward X-Jet ("Đó là lệnh!")
      return {
        bodyRot: -0.05,
        head: { x: 2, y: -35, tilt: -0.06, expr: "stern", hasVisor: true, eyesBlaze: false },
        lShoulder: { x: -14, y: -20 },
        lElbow: { x: -30, y: -26 },
        lHand: { x: -46, y: -38 },
        rShoulder: { x: 14, y: -20 },
        rElbow: { x: 24, y: -6 },
        rHand: { x: 20, y: 12 },
        lHip: { x: -9, y: 15 },
        lKnee: { x: -16, y: 36 },
        lFoot: { x: -18, y: 58 },
        rHip: { x: 9, y: 15 },
        rKnee: { x: 18, y: 36 },
        rFoot: { x: 20, y: 58 },
      };
    }

    if (poseName === "visor_blast") {
      // Iconic Cyclops firing stance: braced wide, fingers touching ruby-quartz visor trigger!
      const recoil = Math.sin(time * 48) * 1.6;
      return {
        bodyRot: -0.1,
        head: { x: 3 - recoil, y: -34, tilt: clamp(aimRad * 0.55, -0.45, 0.35), expr: "grit", hasVisor: true, eyesBlaze: false },
        lShoulder: { x: -14, y: -20 },
        lElbow: { x: -24, y: -28 },
        lHand: { x: -4, y: -35 }, // iconic fingers on visor side trigger!
        rShoulder: { x: 14, y: -20 },
        rElbow: { x: 26, y: -8 },
        rHand: { x: 34, y: 8 },
        lHip: { x: -10, y: 14 },
        lKnee: { x: -24, y: 34 },
        lFoot: { x: -30, y: 58 },
        rHip: { x: 10, y: 14 },
        rKnee: { x: 22, y: 34 },
        rFoot: { x: 28, y: 58 },
      };
    }

    if (poseName === "ambushed") {
      // Knocked down onto one knee in the fiery rubble!
      return {
        bodyRot: 0.24,
        head: { x: 4, y: -28, tilt: 0.22, expr: "pain", hasVisor: true, crackedVisor: true, eyesBlaze: false },
        lShoulder: { x: -13, y: -15 },
        lElbow: { x: -22, y: 4 },
        lHand: { x: -16, y: 24 }, // bracing hand on cracked earth
        rShoulder: { x: 13, y: -15 },
        rElbow: { x: 26, y: 2 },
        rHand: { x: 28, y: 22 },
        lHip: { x: -10, y: 16 },
        lKnee: { x: -22, y: 36 },
        lFoot: { x: -34, y: 54 },
        rHip: { x: 10, y: 16 },
        rKnee: { x: 22, y: 26 },
        rFoot: { x: 18, y: 56 },
      };
    }

    if (poseName === "removing_visor") {
      // Iconic Movie 00:19-00:20: Kneeling, raising both hands to pull off Ruby-Quartz Visor!
      return {
        bodyRot: 0.14,
        head: { x: 3, y: -30, tilt: 0.12, expr: "grit", hasVisor: true, crackedVisor: true, eyesBlaze: false },
        lShoulder: { x: -13, y: -16 },
        lElbow: { x: -24, y: -24 },
        lHand: { x: -6, y: -31 },
        rShoulder: { x: 13, y: -16 },
        rElbow: { x: 24, y: -24 },
        rHand: { x: 14, y: -31 },
        lHip: { x: -10, y: 16 },
        lKnee: { x: -20, y: 38 },
        lFoot: { x: -32, y: 56 },
        rHip: { x: 10, y: 16 },
        rKnee: { x: 22, y: 28 },
        rFoot: { x: 18, y: 56 },
      };
    }

    if (poseName === "unleashed") {
      // Movie 00:21 & 00:31-00:33: Kneeling braced back, ROARING as unshielded crimson beam erupts!
      const vib = Math.sin(time * 65) * 2.2;
      return {
        bodyRot: -0.26,
        head: { x: 2 - vib, y: -33, tilt: aimRad * 0.7 - 0.12, expr: "roar", hasVisor: false, eyesBlaze: true },
        lShoulder: { x: -14, y: -17 },
        lElbow: { x: -30, y: -4 },
        lHand: { x: -38, y: 16 }, // arms thrown back against titanic recoil!
        rShoulder: { x: 14, y: -17 },
        rElbow: { x: 28, y: -2 },
        rHand: { x: 34, y: 18 },
        lHip: { x: -10, y: 16 },
        lKnee: { x: -20, y: 38 },
        lFoot: { x: -32, y: 56 },
        rHip: { x: 10, y: 16 },
        rKnee: { x: 22, y: 28 },
        rFoot: { x: 18, y: 56 },
      };
    }

    if (poseName === "rescued") {
      // What If Action survival: Standing proud, fist raised toward swooping X-Jet!
      return {
        bodyRot: -0.04,
        head: { x: 2, y: -35, tilt: -0.22, expr: "relief", hasVisor: false, eyesBlaze: false },
        lShoulder: { x: -14, y: -20 },
        lElbow: { x: -24, y: -6 },
        lHand: { x: -22, y: 14 },
        rShoulder: { x: 14, y: -20 },
        rElbow: { x: 24, y: -38 },
        rHand: { x: 26, y: -58 },
        lHip: { x: -9, y: 15 },
        lKnee: { x: -14, y: 36 },
        lFoot: { x: -15, y: 58 },
        rHip: { x: 9, y: 15 },
        rKnee: { x: 15, y: 36 },
        rFoot: { x: 16, y: 58 },
      };
    }

    // "final_rest" — Exhausted kneeling, head bowed peacefully with faint glowing eyes closed
    return {
      bodyRot: 0.28,
      head: { x: 5, y: -28, tilt: 0.34, expr: "peace", hasVisor: false, eyesBlaze: false },
      lShoulder: { x: -13, y: -15 },
      lElbow: { x: -18, y: 6 },
      lHand: { x: -12, y: 26 },
      rShoulder: { x: 13, y: -15 },
      rElbow: { x: 18, y: 6 },
      rHand: { x: 14, y: 26 },
      lHip: { x: -10, y: 16 },
      lKnee: { x: -20, y: 38 },
      lFoot: { x: -32, y: 56 },
      rHip: { x: 10, y: 16 },
      rKnee: { x: 20, y: 34 },
      rFoot: { x: 14, y: 56 },
    };
  }

  function drawCyclops(ctx, x, y, poseName, aimRad, time, scale = 1.18) {
    const pose = getCyclopsPose(poseName, aimRad, time);

    // Calculate world eye/visor origin for pixel-exact optic blast emission!
    const c = Math.cos(pose.bodyRot);
    const s = Math.sin(pose.bodyRot);
    const eyeLocalX = pose.head.x + 8;
    const eyeLocalY = pose.head.y - 2;
    const eyeWorld = {
      x: x + (eyeLocalX * c - eyeLocalY * s) * scale,
      y: y + (eyeLocalX * s + eyeLocalY * c) * scale,
    };

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(pose.bodyRot);
    ctx.scale(scale, scale);

    // Subtle crimson/gold heroic rim aura
    const aura = ctx.createRadialGradient(0, -10, 6, 0, -10, 64);
    aura.addColorStop(0, pose.head.eyesBlaze ? "rgba(239, 68, 68, 0.52)" : "rgba(250, 204, 21, 0.16)");
    aura.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -10, 64, 0, Math.PI * 2);
    ctx.fill();

    // 90s Jim Lee X-Men Cyclops Suit Colors!
    const suitBlue = "#1d4ed8";
    const suitDarkBlue = "#1e3a8a";
    const xGold = "#facc15";
    const xGoldDark = "#ca8a04";

    // --- LEGS (Cobalt Blue + Iconic Yellow Boots & Thigh Straps!) ---
    drawLimb(ctx, pose.lHip.x, pose.lHip.y, pose.lKnee.x, pose.lKnee.y, 8.2, 6.2, suitDarkBlue, "#0f172a");
    drawLimb(ctx, pose.lKnee.x, pose.lKnee.y, pose.lFoot.x, pose.lFoot.y, 6.2, 5.2, xGoldDark, "#422006");
    drawLimb(ctx, pose.rHip.x, pose.rHip.y, pose.rKnee.x, pose.rKnee.y, 8.6, 6.5, suitBlue, "#0f172a");
    drawLimb(ctx, pose.rKnee.x, pose.rKnee.y, pose.rFoot.x, pose.rFoot.y, 6.4, 5.4, xGold, "#422006");

    // Back Left Arm
    drawLimb(ctx, pose.lShoulder.x, pose.lShoulder.y, pose.lElbow.x, pose.lElbow.y, 6.2, 5.0, suitDarkBlue);
    drawLimb(ctx, pose.lElbow.x, pose.lElbow.y, pose.lHand.x, pose.lHand.y, 5.0, 4.2, xGoldDark);

    // --- ATHLETIC TORSO (Cobalt Suit + Iconic Yellow X-Men Diagonal Harness & Belt!) ---
    const torsoG = ctx.createLinearGradient(-15, -22, 16, 18);
    torsoG.addColorStop(0, "#1e40af");
    torsoG.addColorStop(0.55, suitBlue);
    torsoG.addColorStop(1, "#172554");
    ctx.fillStyle = torsoG;
    ctx.strokeStyle = "#0b1120";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-16, -22);
    ctx.lineTo(16, -22);
    ctx.lineTo(12, 17);
    ctx.lineTo(-12, 17);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Yellow tactical trunks + utility belt with iconic crimson/gold X-Buckle!
    ctx.fillStyle = xGold;
    ctx.fillRect(-13, 10, 26, 9);
    ctx.fillStyle = "#b91c1c";
    ctx.strokeStyle = "#fef08a";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 13.5, 4.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Signature Jim Lee Yellow Diagonal Shoulder-to-Hip Tactical Strap + Pouches!
    ctx.strokeStyle = xGold;
    ctx.lineWidth = 5.2;
    ctx.lineCap = "butt";
    ctx.beginPath();
    ctx.moveTo(-14, -21);
    ctx.lineTo(12, 11);
    ctx.stroke();
    ctx.strokeStyle = "#854d0e";
    ctx.lineWidth = 1;
    ctx.stroke();

    // Golden X-Emblem badge on upper strap
    ctx.fillStyle = "#dc2626";
    ctx.strokeStyle = "#fef08a";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(-5, -10, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Front Right Arm
    drawLimb(ctx, pose.rShoulder.x, pose.rShoulder.y, pose.rElbow.x, pose.rElbow.y, 6.4, 5.2, suitBlue, "#0f172a");
    drawLimb(ctx, pose.rElbow.x, pose.rElbow.y, pose.rHand.x, pose.rHand.y, 5.2, 4.3, xGold, "#422006");

    // --- HEAD: JAMES MARSDEN CYCLOPS (Ruby-Quartz Visor OR Unshielded Blazing Eyes!) ---
    ctx.save();
    ctx.translate(pose.head.x, pose.head.y);
    ctx.rotate(pose.head.tilt);

    // Blue cowl neck & lower jaw frame
    ctx.fillStyle = suitDarkBlue;
    ctx.fillRect(-6, 8, 12, 7);

    // Sculpted face
    const skinG = ctx.createRadialGradient(3, -1, 2, 0, 0, 14);
    skinG.addColorStop(0, "#f2c6a6");
    skinG.addColorStop(0.68, "#d49b76");
    skinG.addColorStop(1, "#8c573c");
    ctx.fillStyle = skinG;
    ctx.beginPath();
    ctx.ellipse(0, 0, 10.6, 12.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Swept James Marsden tousled brown hair (uncovered top like Jim Lee 90s / Movie!)
    ctx.fillStyle = "#362015";
    ctx.beginPath();
    ctx.moveTo(-11, 0);
    ctx.quadraticCurveTo(-13, -13, -1, -15);
    ctx.quadraticCurveTo(10, -15, 11, -5);
    ctx.quadraticCurveTo(5, -9, -2, -8);
    ctx.quadraticCurveTo(-8, -7, -10, 1);
    ctx.closePath();
    ctx.fill();

    // Expression mouth (roaring during UNLEASHED, stern during command, calm during Final Rest)
    const expr = pose.head.expr;
    if (expr === "roar") {
      ctx.fillStyle = "#450a0a";
      ctx.beginPath();
      ctx.ellipse(4.5, 6.2, 4.2, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(2, 3.8, 5.2, 1.8);
    } else if (expr === "grit" || expr === "pain") {
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(2, 4.6, 5.6, 2.0);
    } else {
      ctx.strokeStyle = "#5c2b29";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(2, 5.4);
      ctx.lineTo(7.4, 5.0);
      ctx.stroke();
    }

    if (pose.head.hasVisor) {
      // ICONIC METALLIC RUBY-QUARTZ VISOR!
      const visorG = ctx.createLinearGradient(-10, -5, 12, 2);
      visorG.addColorStop(0, "#64748b");
      visorG.addColorStop(0.5, "#facc15");
      visorG.addColorStop(1, "#94a3b8");
      ctx.fillStyle = visorG;
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.roundRect(-8, -5.5, 20.5, 6.8, 3);
      ctx.fill();
      ctx.stroke();

      // Blazing crimson Ruby-Quartz emission slit!
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = "#ff1e38";
      ctx.fillRect(-1, -3.5, 13.5, 2.8);
      ctx.fillStyle = "#fff1f2";
      ctx.fillRect(1, -2.8, 11.2, 1.3);
      ctx.restore();

      // Sparks if cracked during Ambush
      if (pose.head.crackedVisor && Math.sin(time * 28) > 0) {
        ctx.strokeStyle = "#fef08a";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(7, -4);
        ctx.lineTo(12, -9);
        ctx.lineTo(15, -5);
        ctx.stroke();
      }
    } else if (pose.head.eyesBlaze) {
      // UNSHIELDED BLAZING WHITE-CRIMSON EYES!
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const eg = ctx.createRadialGradient(6, -2, 1, 6, -2, 20);
      eg.addColorStop(0, "#ffffff");
      eg.addColorStop(0.4, "#ef4444");
      eg.addColorStop(1, "rgba(239, 68, 68, 0)");
      ctx.fillStyle = eg;
      ctx.beginPath();
      ctx.arc(6, -2, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else {
      // Closed glowing eyes in peaceful Final Rest (or relieved eyes in Rescued)
      ctx.strokeStyle = expr === "peace" ? "#fca5a5" : "#1e293b";
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(2, -1.8); ctx.lineTo(5.2, -1.5);
      ctx.moveTo(6.4, -1.5); ctx.lineTo(9.4, -1.8);
      ctx.stroke();
    }

    ctx.restore();
    ctx.restore();

    return { eyeX: eyeWorld.x, eyeY: eyeWorld.y };
  }

  // Draw the discarded Ruby-Quartz Visor lying cracked & sparking on the rocky ground!
  function drawDiscardedVisor(ctx, x, y, rot, time) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = "#ca8a04";
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(-14, -4, 28, 8, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = `rgba(239, 68, 68, ${0.5 + 0.3 * Math.sin(time * 9)})`;
    ctx.fillRect(-10, -1.8, 20, 3.2);
    ctx.restore();
  }

  // Diegetic Command Speech Bubble ("Đó là lệnh!" / "Go!")
  function drawCommandCallout(ctx, x, y, text, sub, tone = "crimson", alpha = 1) {
    if (alpha <= 0.02) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    const w = 174;
    const h = sub ? 44 : 30;
    const bx = -w * 0.5;
    const by = -h - 14;
    const border = tone === "cyan" ? "#38bdf8" : tone === "gold" ? "#facc15" : "#ef4444";
    const bg = tone === "cyan" ? "rgba(8, 47, 73, 0.9)" : "rgba(69, 10, 10, 0.9)";

    ctx.fillStyle = bg;
    ctx.strokeStyle = border;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(bx, by, w, h, 9);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = border;
    ctx.beginPath();
    ctx.moveTo(-6, -14); ctx.lineTo(6, -14); ctx.lineTo(0, -6); ctx.closePath();
    ctx.fill();

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = '800 13px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = "#fff7ed";
    ctx.fillText(text, 0, by + (sub ? 15 : h * 0.5));
    if (sub) {
      ctx.font = '600 10px ui-monospace, monospace';
      ctx.fillStyle = tone === "cyan" ? "#7dd3fc" : "#fde047";
      ctx.fillText(sub, 0, by + 32);
    }
    ctx.restore();
  }

  ns.drawDoomsdaySentinel = drawDoomsdaySentinel;
  ns.drawDoctorDoom = drawDoctorDoom;
  ns.drawCyclops = drawCyclops;
  ns.drawDiscardedVisor = drawDiscardedVisor;
  ns.drawCommandCallout = drawCommandCallout;
})(window.CyclopsGame);
