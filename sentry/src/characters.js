/* ==========================================================================
   SENTRY: THE VOID FALL — High-Craft Movie-Accurate 2D Character Rigs
   Balanced 2D comic-cinematic linework, layered lighting & exact film details:
   1. Magneto (Ian McKellen Doomsday — Ref Image 3: Long silver-white hair
      beneath maroon/gunmetal horned helmet, tailored burgundy coat-tunic,
      [X] silver belt buckle, steel-grey shoulder mantle & sweeping cape,
      black fingerless gloves & glossy knee boots)
   2. Shang-Chi (Ref Image 4: Crimson dragon-scale jacket with black-carbon
      V-yoke, split red side coat-tails, stacked antique-gold forearm ring
      cuffs, dark trousers & combat boots, dynamic Kung-Fu/Tai-Chi stances)
   3. Namor (Doomsday Tenoch Huerta: Giant flared black scaled collar, bare
      sculpted torso, ivory-pearl & jade pectoral necklace, gold curved trident)
   4. SENTRY / THE VOID (Doomsday Lewis Pullman: Brushed antique champagne-gold
      suit, midnight-navy collar/cape/gauntlets, bold dark oval 'S' buckle)
   5. Professor X (Patrick Stewart — Ref Image 2: Charcoal 3-piece suit,
      powder-blue shirt, polka-dot tie, white pocket square, futuristic
      metallic titanium-silver X-Men wheelchair & golden telepathy rings)
   6. Latverian Masked Sorceress (Ref Image 1: Burnished ochre-gold pleated
      hooded robes, twin silver medallion shoulder clasps with draped chain,
      sculpted chrome-silver humanoid mask & neck armor, emerald Latverian magic)
   7. Gambit (Channing Tatum: Black head-cowl, olive leather trenchcoat,
      maroon lapels, glowing magenta bo staff & kinetic throwing cards)
   8. Yelena Belova (Florence Pugh: Wavy blonde hair, dark navy Black Widow
      tactical suit & harness, crackling cyan-blue shock batons)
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
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }
  }

  // =========================================================================
  // 1. MAGNETO (Matched Directly to Reference Image 3 — Ian McKellen Doomsday!)
  // =========================================================================
  function drawMagnetoIon(ctx, x, y, time, charging = 1, shocked = false) {
    ctx.save();
    ctx.translate(x, y);

    const w = Math.sin(time * 4.4) * 14;
    const hover = shocked ? 0 : Math.sin(time * 2.6) * 3;
    ctx.translate(0, hover);

    // 1. HUGE SWEEPING BILLOWING MAROON-CRIMSON LINED CAPE (Ref Image 3!)
    const capeG = ctx.createLinearGradient(-44, -26, 48 + w, 66);
    capeG.addColorStop(0, "#5e1c24");
    capeG.addColorStop(0.45, "#7d2530");
    capeG.addColorStop(0.85, "#421118");
    capeG.addColorStop(1, "#26080d");
    ctx.fillStyle = capeG;
    ctx.beginPath();
    ctx.moveTo(-20, -24);
    ctx.lineTo(20, -24);
    ctx.bezierCurveTo(46 + w, 4, 62 + w, 34, 58 + w, 58);
    ctx.quadraticCurveTo(22 + w * 0.4, 66, 0, 56);
    ctx.quadraticCurveTo(-28 + w * 0.3, 68, -56 + w * 0.5, 56);
    ctx.bezierCurveTo(-52, 26, -38, 2, -20, -24);
    ctx.closePath();
    ctx.fill();
    // Cape fold highlights
    ctx.strokeStyle = "rgba(255, 196, 204, 0.16)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-14, -18); ctx.quadraticCurveTo(-34, 24, -44 + w * 0.4, 54);
    ctx.moveTo(14, -18); ctx.quadraticCurveTo(36 + w * 0.5, 22, 46 + w, 54);
    ctx.stroke();

    // 2. BURGUNDY TACTICAL TROUSERS (RIBBED KNEES) + TALL GLOSSY BLACK BOOTS (Ref Image 3!)
    drawLimb(ctx, -8, 16, -13, 38, 7.8, 6.6, "#651e26", "#2c0b10");
    drawLimb(ctx, 8, 16, 13, 38, 7.8, 6.6, "#651e26", "#2c0b10");
    // Ribbed knee pads
    ctx.strokeStyle = "#3a0f15"; ctx.lineWidth = 1.1;
    for (let ry = 28; ry <= 34; ry += 2.5) {
      ctx.beginPath(); ctx.moveTo(-16, ry); ctx.lineTo(-8, ry); ctx.moveTo(8, ry); ctx.lineTo(16, ry); ctx.stroke();
    }
    // Tall glossy black leather boots
    drawLimb(ctx, -12, 36, -14, 60, 6.4, 5.2, "#111318", "#334155");
    drawLimb(ctx, 12, 36, 14, 60, 6.4, 5.2, "#111318", "#334155");
    // Boot specular sheen
    ctx.strokeStyle = "rgba(226, 232, 240, 0.28)"; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(-14, 39); ctx.lineTo(-15, 55); ctx.moveTo(11, 39); ctx.lineTo(12, 55); ctx.stroke();

    // 3. TAILORED DEEP-BURGUNDY LEATHER COAT-TUNIC & FLARED SKIRT FLAPS (Ref Image 3!)
    const coatG = ctx.createLinearGradient(-18, -26, 18, 22);
    coatG.addColorStop(0, "#842630");
    coatG.addColorStop(0.5, "#671d25");
    coatG.addColorStop(1, "#3d0f15");
    ctx.fillStyle = coatG;
    ctx.strokeStyle = "#2b0a0e";
    ctx.lineWidth = 1.1;
    // Flared coat skirts over thighs
    ctx.beginPath();
    ctx.moveTo(-13, 12); ctx.lineTo(-22, 32); ctx.lineTo(-8, 26); ctx.lineTo(0, 18);
    ctx.lineTo(8, 26); ctx.lineTo(22, 32); ctx.lineTo(13, 12);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Main tailored torso
    ctx.beginPath();
    ctx.moveTo(-16, -26); ctx.lineTo(16, -26); ctx.lineTo(13, 15); ctx.lineTo(-13, 15);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Iconic vertical asymmetric coat seam line (Ref Image 3!)
    ctx.strokeStyle = "rgba(32, 8, 12, 0.65)"; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(-4, -25); ctx.lineTo(-4, 14); ctx.stroke();

    // 4. BLACK BELT + ICONIC SILVER RECTANGULAR 'X' BUCKLE (Ref Image 3!)
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(-14, 9, 28, 6);
    ctx.fillStyle = "#64748b";
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1.0;
    ctx.fillRect(-6, 8, 12, 8);
    ctx.strokeRect(-6, 8, 12, 8);
    // Red-etched X emblem inside silver buckle!
    ctx.strokeStyle = "#991b1b"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-4, 9.5); ctx.lineTo(4, 14.5); ctx.moveTo(4, 9.5); ctx.lineTo(-4, 14.5); ctx.stroke();

    // 5. STEEL-GREY DRAPED SHOULDER MANTLE (Ref Image 3!)
    const mantleG = ctx.createLinearGradient(-22, -28, 22, -8);
    mantleG.addColorStop(0, "#94a3b8");
    mantleG.addColorStop(0.55, "#64748b");
    mantleG.addColorStop(1, "#334155");
    ctx.fillStyle = mantleG;
    ctx.beginPath();
    ctx.moveTo(-11, -28); ctx.lineTo(11, -28);
    ctx.quadraticCurveTo(24, -24, 26, -6);
    ctx.quadraticCurveTo(18, -14, 12, -18);
    ctx.quadraticCurveTo(0, -23, -12, -18);
    ctx.quadraticCurveTo(-18, -14, -26, -6);
    ctx.quadraticCurveTo(-24, -24, -11, -28);
    ctx.closePath(); ctx.fill();

    // 6. BURGUNDY SLEEVES + BLACK FINGERLESS TACTICAL GLOVES (Ref Image 3!)
    const lHand = shocked ? { x: -22, y: -2 } : { x: -34, y: -42 + Math.sin(time * 3.1) * 3.5 };
    const rHand = shocked ? { x: 24, y: -4 } : { x: 38, y: -52 + Math.cos(time * 3.1) * 3.5 };
    drawLimb(ctx, -16, -20, lHand.x, lHand.y, 5.8, 4.4, "#6f202a", "#2b0a0e");
    drawLimb(ctx, 16, -20, rHand.x, rHand.y, 5.8, 4.4, "#6f202a", "#2b0a0e");
    // Black fingerless gloves with exposed pale fingertips
    for (const h of [lHand, rHand]) {
      ctx.fillStyle = "#18181b";
      ctx.beginPath(); ctx.arc(h.x, h.y, 4.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#dfc0a8";
      ctx.beginPath(); ctx.arc(h.x + (h === lHand ? -2 : 2), h.y - 3, 2.4, 0, Math.PI * 2); ctx.fill();
    }

    // Violet & Ionosphere Teal Magnetic Aura at Open Palms
    if (charging > 0.08 && !shocked) {
      ctx.save(); ctx.globalCompositeOperation = "lighter";
      for (const h of [lHand, rHand]) {
        const g = ctx.createRadialGradient(h.x, h.y, 2, h.x, h.y, 28 * charging);
        g.addColorStop(0, "rgba(255,255,255,0.95)");
        g.addColorStop(0.38, `rgba(217, 70, 239, ${0.72 * charging})`);
        g.addColorStop(0.72, `rgba(45, 212, 191, ${0.46 * charging})`);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(h.x, h.y, 28 * charging, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    // 7. FLOWING WAVY SILVER-WHITE HAIR SPILLING OUT BELOW HELMET (Ref Image 3!)
    const hairW = Math.sin(time * 5.2) * 2.5;
    ctx.fillStyle = "#cbd5e1";
    ctx.beginPath();
    ctx.moveTo(-10, -32);
    ctx.quadraticCurveTo(-22, -27 + hairW, -20, -21);
    ctx.quadraticCurveTo(-13, -24, -8, -26);
    ctx.lineTo(8, -26);
    ctx.quadraticCurveTo(13, -24, 20, -21);
    ctx.quadraticCurveTo(22, -27 - hairW, 10, -32);
    ctx.closePath(); ctx.fill();

    // 8. WEATHERED IAN MCKELLEN FACE + GREY BEARD + MAROON/GUNMETAL HELMET (Ref Image 3!)
    ctx.fillStyle = "#dcb69b";
    ctx.beginPath(); ctx.ellipse(0, -36, 8.2, 10.0, 0, 0, Math.PI * 2); ctx.fill();
    // Trimmed white-grey beard & mustache
    ctx.fillStyle = "#d1d5db";
    ctx.beginPath(); ctx.arc(0, -34, 7.6, 0.18, Math.PI - 0.18); ctx.fill();
    ctx.fillStyle = "#334155";
    ctx.fillRect(-4.2, -38.2, 2.6, 1.2); ctx.fillRect(1.6, -38.2, 2.6, 1.2);

    // Metallic Deep-Burgundy Dome + Gunmetal-Slate Brow Crest & Cheek Guards (Ref Image 3!)
    const helmG = ctx.createLinearGradient(-10, -49, 10, -28);
    helmG.addColorStop(0, "#9f3a46");
    helmG.addColorStop(0.55, "#6b1f2a");
    helmG.addColorStop(1, "#2c0d14");
    ctx.fillStyle = helmG;
    ctx.beginPath();
    ctx.arc(0, -39, 11.2, Math.PI * 0.9, Math.PI * 2.1);
    ctx.lineTo(11, -27); ctx.lineTo(5.8, -27); ctx.lineTo(4.2, -37);
    ctx.lineTo(0, -40.5); ctx.lineTo(-4.2, -37); ctx.lineTo(-5.8, -27); ctx.lineTo(-11, -27);
    ctx.closePath(); ctx.fill();
    // Sculpted metallic slate-blue brow trim & center chevron emblem!
    ctx.strokeStyle = "#64748b"; ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-10.5, -28); ctx.lineTo(-9.5, -40); ctx.lineTo(-4, -38);
    ctx.lineTo(0, -43); ctx.lineTo(4, -38); ctx.lineTo(9.5, -40); ctx.lineTo(10.5, -28);
    ctx.stroke();

    ctx.restore();
  }

  // =========================================================================
  // 2. SHANG-CHI (Matched Directly to Reference Image 4!)
  //    - Crimson dragon-scale jacket + Black-carbon V-shaped chest yoke
  //    - Split crimson side coat-tails draping down both thighs
  //    - Stacked antique-gold & bronze forearm ring cuffs (5 per arm!)
  //    - Fitted black trousers & lace-up combat boots
  // =========================================================================
  function drawShangChi(ctx, x, y, time, pose = "idle", ringsOnArms = 1) {
    ctx.save();
    ctx.translate(x, y);

    const isChannel = pose === "channel" || pose === true;
    const isThrow = pose === "throw";
    ctx.translate(0, isChannel ? 9 : isThrow ? -4 : 0);

    // 1. SPLIT CRIMSON MARTIAL COAT-TAILS DRAPING BEHIND THIGHS (Ref Image 4!)
    const tailSw = Math.sin(time * 5.5) * 4;
    const tailG = ctx.createLinearGradient(0, 12, 0, 44);
    tailG.addColorStop(0, "#991b1b");
    tailG.addColorStop(1, "#450a0a");
    ctx.fillStyle = tailG;
    ctx.beginPath();
    ctx.moveTo(-14, 12); ctx.lineTo(-22 - tailSw * 0.4, 42); ctx.lineTo(-11, 36); ctx.lineTo(-8, 16); ctx.closePath();
    ctx.moveTo(14, 12); ctx.lineTo(22 + tailSw * 0.4, 42); ctx.lineTo(11, 36); ctx.lineTo(8, 16); ctx.closePath();
    ctx.fill();

    // 2. MATTE-BLACK MARTIAL TROUSERS & RUGGED LACE-UP COMBAT BOOTS (Ref Image 4!)
    if (isChannel) {
      drawLimb(ctx, -6, 14, -22, 34, 7.5, 6.0, "#111318", "#020617");
      drawLimb(ctx, -22, 34, -32, 51, 6.0, 5.2, "#111318", "#27272a");
      drawLimb(ctx, 8, 14, 24, 30, 7.5, 6.0, "#111318", "#020617");
      drawLimb(ctx, 24, 30, 29, 51, 6.0, 5.2, "#111318", "#27272a");
    } else {
      drawLimb(ctx, -7, 15, -14, 57, 7.2, 5.4, "#111318", "#27272a");
      drawLimb(ctx, 7, 15, 16, 57, 7.2, 5.4, "#111318", "#27272a");
    }

    // 3. CRIMSON DRAGON-SCALE JACKET WITH BLACK-CARBON V-YOKE (Ref Image 4!)
    const jktG = ctx.createLinearGradient(-15, -25, 15, 20);
    jktG.addColorStop(0, "#b91c1c");
    jktG.addColorStop(0.55, "#88131d");
    jktG.addColorStop(1, "#4c0a12");
    ctx.fillStyle = jktG;
    ctx.strokeStyle = "#2a060a";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-15, -24); ctx.lineTo(15, -24); ctx.lineTo(13, 18); ctx.lineTo(0, 14); ctx.lineTo(-13, 18);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Iconic Black-Carbon Textured V-Chest Yoke & Shoulder Armor (Ref Image 4!)
    ctx.fillStyle = "#18181b";
    ctx.strokeStyle = "#3f3f46";
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(-16, -25); ctx.lineTo(16, -25); ctx.lineTo(13, -15);
    ctx.lineTo(0, -3); ctx.lineTo(-13, -15);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Diagonal crimson leather piping ribs across abdomen (Ref Image 4!)
    ctx.strokeStyle = "rgba(254, 202, 202, 0.25)";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-12, -12); ctx.lineTo(-2, 10);
    ctx.moveTo(12, -12); ctx.lineTo(2, 10);
    ctx.stroke();

    // 4. DYNAMIC KUNG-FU / TAI-CHI ARMS + STACKED GOLD TEN-RINGS FOREARM CUFFS (Ref Image 4!)
    let lElbow, lHand, rElbow, rHand;
    if (isThrow) {
      lElbow = { x: -20, y: -32 }; lHand = { x: -16, y: -56 };
      rElbow = { x: 22, y: -36 }; rHand = { x: 30, y: -62 };
    } else if (isChannel) {
      const flow = Math.sin(time * 4.5) * 4;
      lElbow = { x: -19, y: -24 }; lHand = { x: 4, y: -49 + flow };
      rElbow = { x: 20, y: -13 }; rHand = { x: 40, y: -24 - flow * 0.6 };
    } else {
      lElbow = { x: -18, y: -5 }; lHand = { x: -21, y: 14 };
      rElbow = { x: 18, y: -5 }; rHand = { x: 21, y: 14 };
    }
    // Red-black segmented upper sleeves
    drawLimb(ctx, -14, -20, lElbow.x, lElbow.y, 5.6, 4.6, "#7f1d1d", "#18181b");
    drawLimb(ctx, 14, -20, rElbow.x, rElbow.y, 5.6, 4.6, "#7f1d1d", "#18181b");
    // Forearms
    drawLimb(ctx, lElbow.x, lElbow.y, lHand.x, lHand.y, 4.6, 3.8, "#d9a782");
    drawLimb(ctx, rElbow.x, rElbow.y, rHand.x, rHand.y, 4.6, 3.8, "#d9a782");

    // Iconic 5 Stacked Metallic Antique-Gold Forearm Ring Cuffs on EACH Arm (Ref Image 4!)
    const drawCuffs = (ex, ey, hx, hy) => {
      const dx = hx - ex, dy = hy - ey, ang = Math.atan2(dy, dx);
      for (let r = 0; r < 5; r++) {
        const f = 0.24 + r * 0.14;
        const rx = lerp(ex, hx, f), ry = lerp(ey, hy, f);
        ctx.save();
        ctx.translate(rx, ry);
        ctx.rotate(ang + Math.PI * 0.5);
        ctx.fillStyle = ringsOnArms > 0.7 ? "#f59e0b" : "#926328";
        ctx.strokeStyle = ringsOnArms > 0.7 ? "#fef08a" : "#d4af37";
        ctx.lineWidth = 1.0;
        ctx.fillRect(-4.6, -1.3, 9.2, 2.6);
        ctx.strokeRect(-4.6, -1.3, 9.2, 2.6);
        ctx.restore();
      }
    };
    drawCuffs(lElbow.x, lElbow.y, lHand.x, lHand.y);
    drawCuffs(rElbow.x, rElbow.y, rHand.x, rHand.y);

    // Glowing Chi / Ring Energy Halo around Hands!
    if (ringsOnArms > 0.08) {
      ctx.save(); ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = isChannel ? "rgba(253, 224, 71, 0.74)" : "#fbbf24";
      ctx.lineWidth = 2.0;
      for (const h of [lHand, rHand]) {
        for (let r = 0; r < 2; r++) {
          const rad = (isChannel ? 13 : 9) + r * 6 + Math.sin(time * 8) * 2;
          ctx.beginPath(); ctx.ellipse(h.x, h.y, rad, rad * 0.45, time * 2.8 + r, 0, Math.PI * 2); ctx.stroke();
        }
      }
      ctx.restore();
    }

    // 5. HEAD & CLEAN SWEPT DARK HAIR
    ctx.fillStyle = "#dfb08c";
    ctx.beginPath(); ctx.ellipse(1, -34, 8.2, 9.8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#141110";
    ctx.beginPath();
    ctx.arc(0, -37.2, 9.2, Math.PI * 0.94, Math.PI * 2.08);
    ctx.lineTo(8.5, -34); ctx.lineTo(3, -41.5); ctx.lineTo(-8, -36);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#1e1b18";
    ctx.fillRect(-3, -35.2, 2.4, 1.2); ctx.fillRect(2.4, -35.2, 2.4, 1.2);

    ctx.restore();
  }

  // =========================================================================
  // 3. NAMOR (Doomsday Tenoch Huerta — Central Vortex Commander)
  // =========================================================================
  function drawNamor(ctx, x, y, time, surging = 1, scale = 1.08) {
    const hover = Math.sin(time * 3.2) * 5;
    ctx.save();
    ctx.translate(x, y + hover);
    ctx.scale(scale, scale);

    if (surging > 0.15) {
      ctx.save(); ctx.globalCompositeOperation = "lighter";
      const ag = ctx.createRadialGradient(0, -8, 12, 0, -8, 66 * surging);
      ag.addColorStop(0, `rgba(103, 232, 249, ${0.42 * surging})`);
      ag.addColorStop(0.55, `rgba(6, 182, 212, ${0.22 * surging})`);
      ag.addColorStop(1, "rgba(6, 182, 212, 0)");
      ctx.fillStyle = ag; ctx.beginPath(); ctx.arc(0, -8, 66 * surging, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Giant Flared Upturned Black/Teal Scaled Collar
    const collarG = ctx.createLinearGradient(0, -58, 0, -16);
    collarG.addColorStop(0, "#1e3a4a"); collarG.addColorStop(0.5, "#0d1f2d"); collarG.addColorStop(1, "#061018");
    ctx.fillStyle = collarG;
    ctx.beginPath();
    ctx.moveTo(-14, -18);
    ctx.quadraticCurveTo(-28, -42, -21, -55);
    ctx.quadraticCurveTo(-10, -48, 0, -34);
    ctx.quadraticCurveTo(10, -48, 21, -55);
    ctx.quadraticCurveTo(28, -42, 14, -18);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(125, 211, 252, 0.45)"; ctx.lineWidth = 1.1; ctx.stroke();

    // Legs & Feathered Winged Ankles
    drawLimb(ctx, -8, 16, -13, 56, 7.6, 5.4, "#13222b", "#050b10");
    drawLimb(ctx, 8, 16, 13, 56, 7.6, 5.4, "#13222b", "#050b10");
    ctx.fillStyle = "#f1f5f9";
    for (const side of [-1, 1]) {
      const flap = Math.sin(time * 22) * 3.5;
      ctx.beginPath();
      ctx.moveTo(side * 15, 48); ctx.lineTo(side * 28, 39 + flap); ctx.lineTo(side * 25, 47 + flap * 0.6); ctx.lineTo(side * 15, 53);
      ctx.closePath(); ctx.fill();
    }

    // Bare Sculpted Bronze Torso
    const skinG = ctx.createLinearGradient(-12, -22, 12, 16);
    skinG.addColorStop(0, "#d49c74"); skinG.addColorStop(0.55, "#b97f57"); skinG.addColorStop(1, "#8c5938");
    ctx.fillStyle = skinG;
    ctx.beginPath(); ctx.moveTo(-15, -24); ctx.lineTo(15, -24); ctx.lineTo(11, 14); ctx.lineTo(-11, 14); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(84, 48, 25, 0.45)"; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(-9, -10); ctx.quadraticCurveTo(-4, -7, 0, -10); ctx.quadraticCurveTo(4, -7, 9, -10); ctx.moveTo(0, -10); ctx.lineTo(0, 8); ctx.stroke();

    // High-Waisted Carved Mayan Belt
    const beltG = ctx.createLinearGradient(-13, 8, 13, 24);
    beltG.addColorStop(0, "#1f353d"); beltG.addColorStop(0.5, "#112028"); beltG.addColorStop(1, "#091318");
    ctx.fillStyle = beltG; ctx.strokeStyle = "#64748b"; ctx.lineWidth = 1.0;
    ctx.beginPath(); ctx.moveTo(-12, 9); ctx.lineTo(0, 6); ctx.lineTo(12, 9); ctx.lineTo(12, 23); ctx.lineTo(0, 26); ctx.lineTo(-12, 23); ctx.closePath(); ctx.fill(); ctx.stroke();

    // Cropped Open-Chest Scaled Jacket Sides
    ctx.fillStyle = "#0e1f2b"; ctx.strokeStyle = "rgba(148, 163, 184, 0.35)"; ctx.lineWidth = 1.0;
    ctx.beginPath(); ctx.moveTo(-17, -25); ctx.lineTo(-9, -23); ctx.quadraticCurveTo(-12, -8, -14, 1); ctx.lineTo(-19, -8); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(17, -25); ctx.lineTo(9, -23); ctx.quadraticCurveTo(12, -8, 14, 1); ctx.lineTo(19, -8); ctx.closePath(); ctx.fill(); ctx.stroke();

    // Layered Ivory-Pearl & Jade-Gold Pectoral Necklace
    ctx.fillStyle = "#164e63"; ctx.strokeStyle = "#d4af37"; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(-11, -24); ctx.quadraticCurveTo(0, -10, 11, -24); ctx.quadraticCurveTo(0, -17, -11, -24); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#f5efe0"; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(0, -25, 8.2, 0.28, Math.PI - 0.28); ctx.stroke();
    ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(0, -25, 10.6, 0.35, Math.PI - 0.35); ctx.stroke();

    // Scaled Sleeves & Curved Golden Vibranium Trident
    const lHand = { x: -29, y: -32 + Math.sin(time * 5) * 4 };
    const rHand = { x: 28, y: -26 + Math.cos(time * 4) * 3 };
    drawLimb(ctx, -16, -21, lHand.x, lHand.y, 6.2, 4.6, "#10222e", "#334155");
    drawLimb(ctx, 16, -21, rHand.x, rHand.y, 6.2, 4.6, "#10222e", "#334155");
    ctx.strokeStyle = "#ca8a04"; ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.moveTo(-24, -27); ctx.lineTo(-20, -23); ctx.moveTo(20, -23); ctx.lineTo(24, -20); ctx.stroke();
    ctx.fillStyle = "#c48b63";
    ctx.beginPath(); ctx.arc(lHand.x, lHand.y, 4.4, 0, Math.PI * 2); ctx.arc(rHand.x, rHand.y, 4.4, 0, Math.PI * 2); ctx.fill();

    const tx = rHand.x + 2;
    ctx.strokeStyle = "#c9a452"; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(tx, 30); ctx.lineTo(tx, -72); ctx.stroke();
    ctx.strokeStyle = "#047857"; ctx.lineWidth = 4.2;
    ctx.beginPath(); ctx.moveTo(tx, rHand.y - 10); ctx.lineTo(tx, rHand.y + 10); ctx.stroke();
    const triG = ctx.createLinearGradient(tx - 16, -104, tx + 16, -66);
    triG.addColorStop(0, "#fef08a"); triG.addColorStop(0.5, "#d4af37"); triG.addColorStop(1, "#854d0e");
    ctx.fillStyle = triG; ctx.strokeStyle = "#fef9c3"; ctx.lineWidth = 0.9;
    ctx.beginPath(); ctx.moveTo(tx, -108); ctx.lineTo(tx + 5.5, -82); ctx.lineTo(tx, -74); ctx.lineTo(tx - 5.5, -82); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(tx, -73); ctx.quadraticCurveTo(tx - 14, -75, tx - 17, -96); ctx.quadraticCurveTo(tx - 11, -83, tx - 4, -79);
    ctx.lineTo(tx + 4, -79); ctx.quadraticCurveTo(tx + 11, -83, tx + 17, -96); ctx.quadraticCurveTo(tx + 14, -75, tx, -73);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Head: Slick Dark Hair + Jade Septum + Goatee/Mustache
    ctx.fillStyle = "#c89068";
    ctx.beginPath(); ctx.ellipse(0, -37, 8.2, 10.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#111318";
    ctx.beginPath(); ctx.arc(0, -40, 8.8, Math.PI * 0.96, Math.PI * 2.04); ctx.lineTo(8.5, -36); ctx.lineTo(6.5, -42); ctx.lineTo(-6.5, -42); ctx.lineTo(-8.5, -36); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#0f172a"; ctx.fillRect(-5, -39, 3.2, 1.4); ctx.fillRect(1.8, -39, 3.2, 1.4);
    ctx.strokeStyle = "#10b981"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-2.5, -35); ctx.lineTo(2.5, -35); ctx.stroke();
    ctx.fillStyle = "#141418";
    ctx.beginPath(); ctx.moveTo(-4, -32.2); ctx.quadraticCurveTo(0, -34, 4, -32.2); ctx.lineTo(3, -31); ctx.lineTo(-3, -31); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -28.6, 2.2, 0, Math.PI * 2); ctx.fill();

    ctx.restore();
  }

  // =========================================================================
  // 4. SENTRY / THE VOID (Doomsday Lewis Pullman)
  // =========================================================================
  function drawSentry(ctx, x, y, time, state) {
    if (state.alpha <= 0.02) return;
    const sc = state.scale || 1.24;
    const v = clamp(state.voidLevel || 0, 0, 1);
    const sol = clamp(state.solarPower || 1, 0, 1) * (1 - v);

    ctx.save();
    ctx.globalAlpha = state.alpha;
    ctx.translate(x, y);
    ctx.scale(sc, sc);
    if (state.pose === "void_fall") ctx.rotate(0.42 + Math.sin(time * 3.2) * 0.08);

    if (sol > 0.04) {
      ctx.save(); ctx.globalCompositeOperation = "lighter";
      const pulse = 1 + 0.07 * Math.sin(time * 13);
      const auraR = (102 + sol * 95) * pulse;
      const ag = ctx.createRadialGradient(0, -12, 8, 0, -12, auraR);
      ag.addColorStop(0, `rgba(255, 255, 255, ${0.96 * sol})`);
      ag.addColorStop(0.24, `rgba(254, 240, 138, ${0.84 * sol})`);
      ag.addColorStop(0.56, `rgba(234, 179, 8, ${0.42 * sol})`);
      ag.addColorStop(1, "rgba(234, 88, 12, 0)");
      ctx.fillStyle = ag; ctx.beginPath(); ctx.arc(0, -12, auraR, 0, Math.PI * 2); ctx.fill();

      for (let i = 0; i < 3; i++) {
        const rr = ((time * 58 + i * 38) % 115) + 32;
        const ra = (1 - (rr - 32) / 115) * 0.62 * sol;
        ctx.strokeStyle = `rgba(254, 240, 138, ${ra})`; ctx.lineWidth = 3.0;
        ctx.beginPath(); ctx.arc(0, -12, rr, 0, Math.PI * 2); ctx.stroke();
      }
      for (const side of [-1, 1]) {
        const wg = ctx.createLinearGradient(0, -16, side * 148, -68);
        wg.addColorStop(0, `rgba(255, 251, 235, ${0.82 * sol})`);
        wg.addColorStop(0.5, `rgba(245, 158, 11, ${0.46 * sol})`);
        wg.addColorStop(1, "rgba(234, 88, 12, 0)");
        ctx.fillStyle = wg;
        ctx.beginPath();
        ctx.moveTo(0, -18);
        ctx.quadraticCurveTo(side * 76, -84 + Math.sin(time * 7.5) * 9, side * 152, -46);
        ctx.quadraticCurveTo(side * 86, 18, 0, 10);
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }

    if (v > 0.05) {
      ctx.save();
      const vg = ctx.createRadialGradient(0, -10, 12, 0, -10, 118 * v);
      vg.addColorStop(0, `rgba(3, 1, 8, ${0.96 * v})`);
      vg.addColorStop(0.65, `rgba(20, 4, 24, ${0.68 * v})`);
      vg.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = vg; ctx.beginPath(); ctx.arc(0, -10, 118 * v, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = `rgba(6, 2, 12, ${0.94 * v})`; ctx.lineWidth = 6 * v; ctx.lineCap = "round";
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2 + time * 1.5;
        const len = (58 + 46 * Math.sin(time * 5.2 + i)) * v;
        ctx.beginPath(); ctx.moveTo(0, -10);
        ctx.quadraticCurveTo(Math.cos(a + 0.4) * len * 0.6, Math.sin(a + 0.4) * len * 0.6, Math.cos(a) * len, Math.sin(a) * len);
        ctx.stroke();
      }
      ctx.restore();
    }

    const cw = Math.sin(time * 5.8) * 12;
    const capeG = ctx.createLinearGradient(-24, -24, 34 + cw, 78);
    if (v > 0.55) { capeG.addColorStop(0, "#050308"); capeG.addColorStop(1, "#09040e"); }
    else { capeG.addColorStop(0, "#172554"); capeG.addColorStop(0.55, "#0f172a"); capeG.addColorStop(1, "#090e1f"); }
    ctx.fillStyle = capeG; ctx.strokeStyle = v > 0.55 ? "rgba(239,68,68,0.3)" : "rgba(212, 167, 74, 0.45)"; ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-18, -25); ctx.lineTo(18, -25);
    ctx.bezierCurveTo(38 + cw, 8, 46 + cw, 44, 50 + cw, 78);
    ctx.quadraticCurveTo(0, 90, -48 + cw * 0.6, 76);
    ctx.bezierCurveTo(-42, 40, -34, 8, -18, -25);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    const suitG = ctx.createLinearGradient(-18, -26, 18, 22);
    if (v > 0.62) { suitG.addColorStop(0, "#120c1a"); suitG.addColorStop(0.5, "#09060e"); suitG.addColorStop(1, "#050308"); }
    else if (v > 0.25) { suitG.addColorStop(0, "#926c24"); suitG.addColorStop(0.5, "#5c4113"); suitG.addColorStop(1, "#2b1d09"); }
    else { suitG.addColorStop(0, "#ebd07a"); suitG.addColorStop(0.45, "#c99a3e"); suitG.addColorStop(1, "#7c5818"); }
    const navyPanel = v > 0.62 ? "#07040a" : "#111b33";
    const goldTrim = v > 0.62 ? "#7f1d1d" : "#eab308";

    drawLimb(ctx, -9, 16, -14, 56, 8.2, 6.2, suitG, navyPanel);
    drawLimb(ctx, 9, 16, 14, 56, 8.2, 6.2, suitG, navyPanel);
    drawLimb(ctx, -12, 37, -15, 62, 6.5, 5.4, navyPanel, goldTrim);
    drawLimb(ctx, 12, 37, 15, 62, 6.5, 5.4, navyPanel, goldTrim);

    ctx.fillStyle = suitG;
    ctx.beginPath(); ctx.moveTo(-19, -24); ctx.lineTo(19, -24); ctx.lineTo(13, 18); ctx.lineTo(-13, 18); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = navyPanel; ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-16, -12); ctx.quadraticCurveTo(-8, -7, 0, -10); ctx.quadraticCurveTo(8, -7, 16, -12);
    ctx.moveTo(-14, -4); ctx.lineTo(-10, 12); ctx.moveTo(14, -4); ctx.lineTo(10, 12);
    ctx.stroke();

    ctx.fillStyle = navyPanel; ctx.strokeStyle = goldTrim; ctx.lineWidth = 1.25;
    ctx.beginPath(); ctx.moveTo(-19, -25); ctx.quadraticCurveTo(-8, -14, 0, -13); ctx.quadraticCurveTo(8, -14, 19, -25); ctx.lineTo(11, -30); ctx.lineTo(-11, -30); ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.fillStyle = navyPanel; ctx.fillRect(-14, 9, 28, 9);
    ctx.fillStyle = "#0b1120"; ctx.strokeStyle = v > 0.62 ? "#ef4444" : "#ca8a04"; ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.ellipse(0, 13.5, 9.2, 8.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = v > 0.62 ? "#ef4444" : "#f5d061"; ctx.lineWidth = 2.1;
    ctx.beginPath(); ctx.moveTo(4.2, 9.8); ctx.bezierCurveTo(-5, 8.2, -5.5, 13.2, 0, 13.6); ctx.bezierCurveTo(5.5, 14.0, 5, 18.6, -4.2, 17.2); ctx.stroke();

    if (state.pose === "void_fall") {
      drawLimb(ctx, -16, -20, -35, -36, 6.6, 5.2, suitG, navyPanel);
      drawLimb(ctx, 16, -20, 35, -36, 6.6, 5.2, suitG, navyPanel);
      drawLimb(ctx, -26, -28, -36, -37, 5.4, 4.8, navyPanel, goldTrim);
      drawLimb(ctx, 26, -28, 36, -37, 5.4, 4.8, navyPanel, goldTrim);
    } else {
      const pushY = state.pose === "solar" ? -70 : -61;
      drawLimb(ctx, -16, -20, -24, pushY, 6.8, 5.4, suitG, navyPanel);
      drawLimb(ctx, 16, -20, 24, pushY, 6.8, 5.4, suitG, navyPanel);
      drawLimb(ctx, -21, pushY + 18, -24, pushY - 4, 5.8, 5.1, navyPanel, goldTrim);
      drawLimb(ctx, 21, pushY + 18, 24, pushY - 4, 5.8, 5.1, navyPanel, goldTrim);
    }

    ctx.save(); ctx.translate(0, -39);
    const hairBack = v > 0.62 ? "#0a070f" : "#9c7a42";
    const hairTop = v > 0.62 ? "#120c18" : "#d4b46a";
    ctx.fillStyle = hairBack; ctx.beginPath(); ctx.ellipse(0, -1, 13.8, 12.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = v > 0.72 ? "#110a16" : "#ecc4a8"; ctx.beginPath(); ctx.ellipse(0, 1.5, 9.2, 11.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = hairTop;
    ctx.beginPath(); ctx.moveTo(-11, -2); ctx.quadraticCurveTo(-13, -13, 0, -14.5); ctx.quadraticCurveTo(13, -13, 11, -2); ctx.quadraticCurveTo(6, -9, 0, -9.2); ctx.quadraticCurveTo(-6, -9, -11, -2); ctx.closePath(); ctx.fill();

    if (v > 0.08) {
      ctx.strokeStyle = `rgba(6, 2, 12, ${Math.min(1, v * 1.45)})`; ctx.lineWidth = 1.45;
      ctx.beginPath(); ctx.moveTo(-8, -1); ctx.lineTo(-3, 2.5); ctx.lineTo(-5, 8); ctx.moveTo(-3, 2.5); ctx.lineTo(2, 4.5);
      if (v > 0.38) { ctx.moveTo(8, -2); ctx.lineTo(3, 1.5); ctx.lineTo(5, 8.5); ctx.moveTo(0, 6); ctx.lineTo(-1, 13); }
      ctx.stroke();
    }
    if (v > 0.52) {
      ctx.fillStyle = "#000000"; ctx.beginPath(); ctx.ellipse(-3.5, 0.5, 2.7, 2.0, 0, 0, Math.PI * 2); ctx.ellipse(3.5, 0.5, 2.7, 2.0, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(-3.5, 0.5, 0.9, 0, Math.PI * 2); ctx.arc(3.5, 0.5, 0.9, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.ellipse(-3.5, 0.5, 2.4, 1.7, 0, 0, Math.PI * 2); ctx.ellipse(3.5, 0.5, 2.4, 1.7, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    ctx.restore();
    ctx.restore();
  }

  // =========================================================================
  // 5. PROFESSOR X (Matched Directly to Reference Image 2 — Patrick Stewart!)
  //    - Tailored charcoal-black 3-piece suit, powder-blue dress shirt,
  //      polka-dot silk necktie, crisp white pocket square
  //    - Brushed titanium-silver futuristic X-Men wheelchair & armrests
  //    - Sunlit bald crown + golden telepathic focus rings!
  // =========================================================================
  function drawProfessorX(ctx, x, y, time, dead = false, scale = 0.88) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // 1. FUTURISTIC BRUSHED TITANIUM-SILVER X-MEN WHEELCHAIR BACK & BASE (Ref Image 2!)
    const metalG = ctx.createLinearGradient(-28, -26, 28, 34);
    metalG.addColorStop(0, "#cbd5e1");
    metalG.addColorStop(0.5, "#94a3b8");
    metalG.addColorStop(1, "#475569");
    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1.6;
    // Chair back & central metallic pedestal
    ctx.beginPath(); ctx.roundRect(-20, -28, 40, 32, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = metalG;
    ctx.fillRect(-16, 4, 32, 22);
    // Angled footrest plate
    ctx.fillRect(-18, 26, 36, 4.5);

    // 2. TAILORED DARK CHARCOAL 3-PIECE SUIT & TROUSERS (Ref Image 2!)
    const suitG = ctx.createLinearGradient(-18, -26, 18, 22);
    suitG.addColorStop(0, "#1e2028");
    suitG.addColorStop(0.55, "#111319");
    suitG.addColorStop(1, "#07080c");
    // Seated tailored trousers + polished black-white dress shoes
    drawLimb(ctx, -9, 6, -12, 24, 6.8, 5.2, "#111319");
    drawLimb(ctx, 9, 6, 12, 24, 6.8, 5.2, "#111319");
    ctx.fillStyle = "#e2e8f0";
    ctx.beginPath(); ctx.ellipse(-12, 26, 4.5, 2.6, 0, 0, Math.PI * 2); ctx.ellipse(12, 26, 4.5, 2.6, 0, 0, Math.PI * 2); ctx.fill();

    // Suit jacket & inner vest
    ctx.fillStyle = suitG;
    ctx.beginPath();
    ctx.moveTo(-18, -25); ctx.lineTo(18, -25); ctx.lineTo(15, 11); ctx.lineTo(-15, 11);
    ctx.closePath(); ctx.fill();
    // Powder-blue dress shirt V-collar (Ref Image 2!)
    ctx.fillStyle = "#7ea1c4";
    ctx.beginPath(); ctx.moveTo(-6, -26); ctx.lineTo(6, -26); ctx.lineTo(0, -11); ctx.closePath(); ctx.fill();
    // Dark patterned polka-dot silk necktie!
    ctx.fillStyle = "#1e293b";
    ctx.beginPath(); ctx.moveTo(-2.2, -25); ctx.lineTo(2.2, -25); ctx.lineTo(3, -10); ctx.lineTo(0, -6); ctx.lineTo(-3, -10); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(-0.8, -20, 1.4, 1.4); ctx.fillRect(0.6, -15, 1.4, 1.4); ctx.fillRect(-1, -11, 1.4, 1.4);
    // Crisp folded white pocket square on chest!
    ctx.fillStyle = "#f8fafc";
    ctx.beginPath(); ctx.moveTo(6, -15); ctx.lineTo(12, -17); ctx.lineTo(11, -13); ctx.closePath(); ctx.fill();

    // 3. TWIN LARGE METALLIC WHEELCHAIR WHEELS & ANGLED ARMRESTS (Ref Image 2!)
    for (const side of [-1, 1]) {
      const wx = side * 24;
      ctx.strokeStyle = "#cbd5e1"; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.ellipse(wx, 10, 5.2, 22, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "#475569"; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(wx, 10, 3.0, 17, 0, 0, Math.PI * 2); ctx.stroke();
      // Metallic angled armrest bar + control pod
      ctx.strokeStyle = "#94a3b8"; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.moveTo(side * 16, 4); ctx.lineTo(side * 23, -10); ctx.stroke();
      ctx.fillStyle = "#334155";
      ctx.fillRect(side * 23 - 5, -13, 10, 5);
    }

    // Arms: Left resting on armrest, Right raised gracefully to temple channeling telepathy!
    drawLimb(ctx, 16, -21, 22, -12, 4.8, 3.8, "#14161e");
    ctx.fillStyle = dead ? "#9a7a6c" : "#e5bc9c";
    ctx.beginPath(); ctx.arc(22, -12, 3.6, 0, Math.PI * 2); ctx.fill();

    if (!dead) {
      drawLimb(ctx, -16, -21, -21, -14, 4.8, 3.8, "#14161e");
      drawLimb(ctx, -21, -14, -10, -38, 3.8, 3.0, "#14161e");
      ctx.fillStyle = "#e5bc9c";
      ctx.beginPath(); ctx.arc(-9, -38, 3.0, 0, Math.PI * 2); ctx.fill();
    } else {
      drawLimb(ctx, -16, -21, -22, -10, 4.8, 3.8, "#14161e");
    }

    // 4. PATRICK STEWART HEAD (Sunlit Bald Crown + Sculpted Jawline + Golden Telepathy!)
    ctx.save();
    ctx.translate(0, -39);
    ctx.rotate(dead ? 0.45 : 0);
    const headG = ctx.createRadialGradient(-2, -6, 2, 0, 0, 13);
    headG.addColorStop(0, dead ? "#a68576" : "#f7d7be"); // Iconic sunlit bald crown highlight!
    headG.addColorStop(0.65, dead ? "#8a6a5e" : "#dfa984");
    headG.addColorStop(1, "#9a6b4d");
    ctx.fillStyle = headG;
    ctx.beginPath(); ctx.ellipse(0, 0, 9.6, 12.2, 0, 0, Math.PI * 2); ctx.fill();
    // Ears
    ctx.beginPath(); ctx.ellipse(-9.5, 1, 2.2, 3.6, 0, 0, Math.PI * 2); ctx.ellipse(9.5, 1, 2.2, 3.6, 0, 0, Math.PI * 2); ctx.fill();
    // Stern dignified brow & focused eyes
    ctx.strokeStyle = "#5c3d2e"; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-6, -2); ctx.lineTo(-1.8, -1.5); ctx.moveTo(1.8, -1.5); ctx.lineTo(6, -2); ctx.stroke();
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(-4.6, -0.5, 2.2, 1.3); ctx.fillRect(2.4, -0.5, 2.2, 1.3);

    // Expanding Golden Telepathic Concentric Rings around Charles' temple!
    if (!dead) {
      ctx.save(); ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < 2; i++) {
        const rr = 12 + ((time * 32 + i * 14) % 28);
        const alpha = (1 - (rr - 12) / 28) * 0.85;
        ctx.strokeStyle = `rgba(254, 240, 138, ${alpha})`;
        ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(-6, -2, rr, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();

    ctx.restore();
  }

  // =========================================================================
  // 6. LATVERIAN MASKED SORCERESS (Matched Directly to Reference Image 1!)
  //    - Flowing burnished ochre-gold pleated hooded robes & floor gown
  //    - Twin circular silver-gold medallion shoulder clasps + draped chain
  //    - Wide embossed gold belt with twin vertical silver clasps
  //    - Sculpted chrome-silver metallic humanoid mask & segmented metallic neck
  //    - Articulated chrome hands channeling Latverian Emerald-Green Sorcery!
  // =========================================================================
  function drawLatverianSorceress(ctx, x, y, time, state = {}) {
    // state = { scale, lunge, clash, casting, hurt, reachX, reachY }
    const sc = state.scale || 0.82;
    const sway = Math.sin(time * 5.2) * 3.5;
    ctx.save();
    ctx.translate(x + (state.hurt ? -10 : 0), y);
    ctx.scale(sc, sc);
    if (state.hurt) ctx.rotate(-0.18);

    // 1. FLOWING ANTIQUE OCHRE-GOLD HOODED CAPE & PLEATED FLOOR ROBES (Ref Image 1!)
    const robeG = ctx.createLinearGradient(-22, -32, 26, 48);
    robeG.addColorStop(0, "#d4a448");   // Burnished ochre-gold highlight
    robeG.addColorStop(0.45, "#a87928"); // Rich antique mustard-gold
    robeG.addColorStop(0.85, "#6b4814"); // Deep drapery shadow
    robeG.addColorStop(1, "#452c0a");
    ctx.fillStyle = robeG;
    ctx.strokeStyle = "#3f280b";
    ctx.lineWidth = 1.1;

    // Outer sweeping ochre-gold cloak panels
    ctx.beginPath();
    ctx.moveTo(-17, -26); ctx.lineTo(17, -26);
    ctx.bezierCurveTo(28 + sway, 4, 30 + sway, 30, 28 + sway, 52);
    ctx.lineTo(-28 + sway * 0.6, 52);
    ctx.bezierCurveTo(-30, 28, -26, 4, -17, -26);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Sculpted vertical pleated inner gown folds (Ref Image 1!)
    ctx.strokeStyle = "rgba(62, 38, 10, 0.55)";
    ctx.lineWidth = 1.4;
    for (const fx of [-11, -5, 0, 5, 11]) {
      ctx.beginPath();
      ctx.moveTo(fx * 0.7, -20);
      ctx.quadraticCurveTo(fx + sway * 0.25, 16, fx * 1.4 + sway * 0.4, 51);
      ctx.stroke();
    }

    // 2. WIDE EMBOSSED GOLD WAIST BELT WITH TWIN VERTICAL SILVER CLASPS (Ref Image 1!)
    ctx.fillStyle = "#c99738";
    ctx.strokeStyle = "#5c3b0e";
    ctx.lineWidth = 1.0;
    ctx.fillRect(-13, -3, 26, 10);
    ctx.strokeRect(-13, -3, 26, 10);
    // Twin vertical chrome-silver belt bars
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(-6.5, -4, 2.8, 12);
    ctx.fillRect(3.7, -4, 2.8, 12);

    // 3. TWIN CIRCULAR SILVER-GOLD MEDALLION BROOCHES + DRAPED CHEST CHAIN (Ref Image 1!)
    for (const cx of [-13, 13]) {
      ctx.fillStyle = "#cbd5e1";
      ctx.strokeStyle = "#4d7c0f";
      ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.arc(cx, -23, 5.0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#86efac";
      ctx.beginPath(); ctx.arc(cx, -23, 1.8, 0, Math.PI * 2); ctx.fill();
    }
    // Draped metallic chain curving between the two shoulder medallions
    ctx.strokeStyle = "#d6d3d1";
    ctx.lineWidth = 1.4;
    ctx.setLineDash([2.5, 1.5]);
    ctx.beginPath(); ctx.moveTo(-11, -21); ctx.quadraticCurveTo(0, -8, 11, -21); ctx.stroke();
    ctx.setLineDash([]);

    // 4. SEGMENTED CHROME-SILVER METALLIC NECK ARMOR (Ref Image 1!)
    ctx.fillStyle = "#b8c7be";
    ctx.strokeStyle = "#3f5347";
    ctx.lineWidth = 0.9;
    ctx.fillRect(-4.5, -32, 9, 9);
    ctx.strokeRect(-4.5, -32, 9, 9);

    // 5. OCHRE-GOLD HOOD + POLISHED CHROME-SILVER HUMANOID MASK (Ref Image 1!)
    // Hood draped around head
    ctx.fillStyle = "#b07d28";
    ctx.strokeStyle = "#4a2f0c";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-14, -25);
    ctx.quadraticCurveTo(-16, -48, 0, -52);
    ctx.quadraticCurveTo(16, -48, 14, -25);
    ctx.quadraticCurveTo(0, -29, -14, -25);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Sculpted chrome-silver metallic female mask with eerie green metallic reflection!
    const maskG = ctx.createLinearGradient(-8, -46, 9, -28);
    maskG.addColorStop(0, "#eef5f0");
    maskG.addColorStop(0.45, "#a7bfb0");
    maskG.addColorStop(0.8, "#587362");
    maskG.addColorStop(1, "#2a3b31");
    ctx.fillStyle = maskG;
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 1.0;
    ctx.beginPath(); ctx.ellipse(0.5, -38, 8.2, 10.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Carved cheekbone & nose ridge lines
    ctx.strokeStyle = "rgba(30, 41, 59, 0.55)"; ctx.lineWidth = 0.9;
    ctx.beginPath(); ctx.moveTo(0.5, -45); ctx.lineTo(0.5, -34); ctx.moveTo(-5, -33); ctx.lineTo(-2, -30); ctx.moveTo(6, -33); ctx.lineTo(3, -30); ctx.stroke();
    // Hollowed dark eye sockets with faint eerie emerald glint!
    ctx.fillStyle = "#050908";
    ctx.beginPath(); ctx.ellipse(-2.8, -39.5, 2.4, 1.5, 0, 0, Math.PI * 2); ctx.ellipse(3.6, -39.5, 2.4, 1.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#4ade80";
    ctx.beginPath(); ctx.arc(-2.6, -39.5, 0.85, 0, Math.PI * 2); ctx.arc(3.4, -39.5, 0.85, 0, Math.PI * 2); ctx.fill();

    // 6. ARTICULATED CHROME ARMORED ARMS & EMERALD LATVERIAN SORCERY!
    const atk = state.casting || 0.7;
    const lHand = { x: -24 - (state.clash ? 8 : 0), y: -12 + Math.sin(time * 12) * 4 };
    const rHand = { x: 26 + (state.lunge || 0) * 14, y: -16 + Math.cos(time * 11) * 4 };
    drawLimb(ctx, -14, -20, lHand.x, lHand.y, 5.0, 3.8, "#9c6d24", "#3f280b");
    drawLimb(ctx, 14, -20, rHand.x, rHand.y, 5.0, 3.8, "#9c6d24", "#3f280b");
    // Chrome-silver metallic gauntlets
    ctx.fillStyle = "#cbd5e1";
    ctx.beginPath(); ctx.arc(lHand.x, lHand.y, 4.2, 0, Math.PI * 2); ctx.arc(rHand.x, rHand.y, 4.2, 0, Math.PI * 2); ctx.fill();

    // Blazing Latverian Emerald Arcane Orbs & Hexagonal Rune Shield!
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    for (const h of [lHand, rHand]) {
      const eg = ctx.createRadialGradient(h.x, h.y, 2, h.x, h.y, 22 * atk);
      eg.addColorStop(0, "#ffffff");
      eg.addColorStop(0.4, "rgba(74, 222, 128, 0.9)");
      eg.addColorStop(1, "rgba(22, 163, 74, 0)");
      ctx.fillStyle = eg;
      ctx.beginPath(); ctx.arc(h.x, h.y, 22 * atk, 0, Math.PI * 2); ctx.fill();
    }
    // Rotating emerald eldritch ward circle when clashing with Gambit & Yelena!
    if (state.clash > 0.1) {
      ctx.save();
      ctx.translate(lHand.x - 4, lHand.y);
      ctx.rotate(time * 4);
      ctx.strokeStyle = `rgba(74, 222, 128, ${0.85 * state.clash})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        if (i === 0) ctx.moveTo(Math.cos(a) * 18, Math.sin(a) * 18);
        else ctx.lineTo(Math.cos(a) * 18, Math.sin(a) * 18);
      }
      ctx.closePath(); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    ctx.restore();
  }

  // =========================================================================
  // 7. GAMBIT (Channing Tatum — Enhanced Wrestling/Striking Motion!)
  // =========================================================================
  function drawGambit(ctx, x, y, time, attacking = 0, scale = 0.76, knocked = 0) {
    ctx.save();
    ctx.translate(x + attacking * 14 - knocked * 16, y + knocked * 12);
    ctx.scale(scale, scale);
    ctx.rotate(attacking * 0.14 - knocked * 0.35);

    const coatSw = Math.sin(time * 8) * 6;
    const coatG = ctx.createLinearGradient(-16, -24, 18, 44);
    coatG.addColorStop(0, "#4a442d"); coatG.addColorStop(0.55, "#333122"); coatG.addColorStop(1, "#1c1a14");
    ctx.fillStyle = coatG;
    ctx.beginPath();
    ctx.moveTo(-15, -24); ctx.lineTo(15, -24); ctx.lineTo(25 + coatSw, 42); ctx.lineTo(-27 + coatSw * 0.5, 42);
    ctx.closePath(); ctx.fill();

    drawLimb(ctx, -6, 12, -14, 46, 6.2, 4.8, "#18181b");
    drawLimb(ctx, 6, 12, 16, 46, 6.2, 4.8, "#18181b");

    ctx.fillStyle = "#1e293b"; ctx.fillRect(-9, -22, 18, 32);
    ctx.fillStyle = "#581c2e";
    ctx.beginPath();
    ctx.moveTo(-14, -26); ctx.lineTo(-4, -22); ctx.lineTo(-9, 4); ctx.lineTo(-16, -6); ctx.closePath();
    ctx.moveTo(14, -26); ctx.lineTo(4, -22); ctx.lineTo(9, 4); ctx.lineTo(16, -6); ctx.closePath();
    ctx.fill();

    const swing = Math.sin(time * 15) * 6;
    const lHand = { x: -16 + attacking * 12, y: -15 + swing * 0.4 };
    const rHand = { x: 20 + attacking * 12, y: -8 - swing * 0.5 };
    drawLimb(ctx, -13, -18, lHand.x, lHand.y, 5.4, 4.2, "#3f3b28");
    drawLimb(ctx, 13, -18, rHand.x, rHand.y, 5.4, 4.2, "#3f3b28");

    // Crackling Neon-Magenta Kinetic Bo Staff thrusting into combat!
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    const sAngle = -0.24 + Math.sin(time * 16) * 0.16 - attacking * 0.32;
    const sx1 = rHand.x - Math.cos(sAngle) * 32, sy1 = rHand.y - Math.sin(sAngle) * 32;
    const sx2 = rHand.x + Math.cos(sAngle) * 54, sy2 = rHand.y + Math.sin(sAngle) * 54;
    ctx.strokeStyle = "rgba(217, 70, 239, 0.62)"; ctx.lineWidth = 10; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(sx1, sy1); ctx.lineTo(sx2, sy2); ctx.stroke();
    ctx.strokeStyle = "#f5d0fe"; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(sx1, sy1); ctx.lineTo(sx2, sy2); ctx.stroke();

    // Fanned Kinetic Playing Cards flying out when attacking!
    for (let c = -1; c <= 1; c++) {
      ctx.save();
      ctx.translate(lHand.x + 12 + attacking * 34, lHand.y - 6 + c * 5);
      ctx.rotate(c * 0.28 + attacking * 0.6);
      ctx.fillStyle = "#f0abfc"; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.0;
      ctx.fillRect(-4, -6, 8, 12); ctx.strokeRect(-4, -6, 8, 12);
      ctx.restore();
    }
    ctx.restore();

    // Matte Black Head-Cowl + Tousled Brown Hair
    ctx.fillStyle = "#111318"; ctx.beginPath(); ctx.ellipse(0, -34, 9.6, 10.8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#e2b296"; ctx.beginPath(); ctx.ellipse(1, -32.5, 6.8, 8.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#0f1117"; ctx.fillRect(-9, -40, 18, 4.4);
    ctx.fillStyle = "#5c3d28"; ctx.beginPath(); ctx.ellipse(0, -43.5, 9.5, 5.2, -0.1, 0, Math.PI * 2); ctx.fill();

    ctx.restore();
  }

  // =========================================================================
  // 8. YELENA BELOVA (Florence Pugh — Agile Acrobatics & Dual Cyan Batons!)
  // =========================================================================
  function drawYelena(ctx, x, y, time, attacking = 0, scale = 0.72, knocked = 0) {
    ctx.save();
    const leap = Math.sin(time * 10) * 3 - attacking * 9;
    ctx.translate(x + attacking * 16 - knocked * 14, y + 6 + leap + knocked * 10);
    ctx.scale(scale, scale);
    ctx.rotate(attacking * 0.22 - knocked * 0.32);

    drawLimb(ctx, -6, 10, -20, 26, 6.5, 5.2, "#1e293b", "#0f172a");
    drawLimb(ctx, -20, 26, -16, 42, 5.2, 4.4, "#111827");
    drawLimb(ctx, 6, 10, 18, 28, 6.5, 5.2, "#1e293b", "#0f172a");
    drawLimb(ctx, 18, 28, 12, 42, 5.2, 4.4, "#111827");

    const suitG = ctx.createLinearGradient(-12, -20, 14, 14);
    suitG.addColorStop(0, "#334155"); suitG.addColorStop(0.5, "#1e293b"); suitG.addColorStop(1, "#0f172a");
    ctx.fillStyle = suitG;
    ctx.beginPath(); ctx.moveTo(-13, -18); ctx.lineTo(13, -18); ctx.lineTo(10, 14); ctx.lineTo(-10, 14); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#64748b"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-10, -17); ctx.lineTo(8, 12); ctx.moveTo(10, -17); ctx.lineTo(-8, 12); ctx.stroke();

    const slash = Math.sin(time * 18) * 6;
    const lHand = { x: -16 + attacking * 10, y: -8 - slash * 0.5 };
    const rHand = { x: 24 + attacking * 14, y: -15 + slash * 0.6 };
    drawLimb(ctx, -12, -14, lHand.x, lHand.y, 4.8, 3.8, "#1e293b");
    drawLimb(ctx, 12, -14, rHand.x, rHand.y, 4.8, 3.8, "#1e293b");

    // Dual Crackling Electric Cyan-Blue Widow's Bite Shock Batons!
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    const drawBaton = (hx, hy, dx, dy) => {
      const bx2 = hx + dx, by2 = hy + dy;
      ctx.strokeStyle = "rgba(56, 189, 248, 0.76)"; ctx.lineWidth = 7.5; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(bx2, by2); ctx.stroke();
      ctx.strokeStyle = "#e0f2fe"; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(bx2, by2); ctx.stroke();
      ctx.strokeStyle = "#7dd3fc"; ctx.lineWidth = 1.25;
      ctx.beginPath(); ctx.moveTo(hx, hy);
      for (let s = 1; s < 5; s++) {
        const f = s / 5;
        ctx.lineTo(lerp(hx, bx2, f) + Math.sin(time * 44 + s * 3) * 5, lerp(hy, by2, f) + Math.cos(time * 38 + s) * 5);
      }
      ctx.lineTo(bx2, by2); ctx.stroke();
    };
    drawBaton(rHand.x - 4, rHand.y + 4, 30, -22 + slash * 0.5);
    drawBaton(lHand.x + 2, lHand.y + 4, -22, -16 - slash * 0.4);
    ctx.restore();

    // Wavy Blonde Hair + Smokey Eyes
    ctx.fillStyle = "#d4b46a";
    ctx.beginPath(); ctx.moveTo(-12, -32); ctx.quadraticCurveTo(-15, -18, -11, -12); ctx.lineTo(11, -12); ctx.quadraticCurveTo(15, -18, 12, -32); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#f1ccb4"; ctx.beginPath(); ctx.ellipse(0, -29, 7.8, 9.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#e6ca80"; ctx.beginPath(); ctx.arc(0, -32, 9.0, Math.PI * 0.92, Math.PI * 2.08); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#0f172a"; ctx.beginPath(); ctx.ellipse(-3, -29, 2.0, 1.3, 0, 0, Math.PI * 2); ctx.ellipse(3, -29, 2.0, 1.3, 0, 0, Math.PI * 2); ctx.fill();

    ctx.restore();
  }

  ns.drawMagnetoIon = drawMagnetoIon;
  ns.drawShangChi = drawShangChi;
  ns.drawNamor = drawNamor;
  ns.drawSentry = drawSentry;
  ns.drawProfessorX = drawProfessorX;
  ns.drawLatverianSorceress = drawLatverianSorceress;
  ns.drawGambit = drawGambit;
  ns.drawYelena = drawYelena;
})(window.SentryGame);
