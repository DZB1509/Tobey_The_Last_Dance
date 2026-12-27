/* ==========================================================================
   SENTRY: THE VOID FALL — High-Craft Movie-Accurate 2D Hero Rigs
   1. Magneto (Weathered Helmet, Crimson Cape, Ionosphere Aurora Channeling)
   2. Shang-Chi (Red-Black Dragon Armor + Iconic Kung-Fu/Tai-Chi Ring Stance)
   3. Namor (Doomsday Tenoch Huerta: Giant Flared Black Scaled Collar, Open-Chest
      Cropped Jacket, Ivory-Jade Pectoral Necklace, Gold Curved Vibranium Trident)
   4. SENTRY / THE VOID (Doomsday Lewis Pullman: Brushed Metallic Antique-Gold
      Armored Suit, Dark Midnight-Navy Collar/Cape/Gauntlets, Bold Dark Oval 'S'
      Belt Buckle, Swept Dirty-Blonde Hair -> Creeping Black Void Corruption)
   5. Gambit (Channing Tatum: Black Head-Cowl, Olive-Brown Leather Trenchcoat,
      Quilted Maroon Lapels, Glowing Magenta Bo Staff & Kinetic Playing Cards)
   6. Yelena Belova (Florence Pugh: Blonde Wavy Hair, Dark Tactical Black Widow
      Suit & Harnesses, Crackling Electric Cyan-Blue Shock Batons)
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
  // 1. MAGNETO (Movie-Accurate Ionosphere Rerouting Stance)
  // =========================================================================
  function drawMagnetoIon(ctx, x, y, time, charging = 1, shocked = false) {
    ctx.save();
    ctx.translate(x, y);

    // Flowing weathered dark-crimson cape with shaded folds
    const w = Math.sin(time * 4.4) * 11;
    const capeG = ctx.createLinearGradient(-22, -26, 36 + w, 62);
    capeG.addColorStop(0, "#7f1d1d");
    capeG.addColorStop(0.55, "#4c0f24");
    capeG.addColorStop(1, "#2a0814");
    ctx.fillStyle = capeG;
    ctx.beginPath();
    ctx.moveTo(-16, -26);
    ctx.lineTo(15, -26);
    ctx.bezierCurveTo(30 + w, -2, 36 + w, 34, 40 + w, 60);
    ctx.quadraticCurveTo(2, 68, -34 + w * 0.5, 58);
    ctx.bezierCurveTo(-30, 26, -24, 2, -16, -26);
    ctx.closePath();
    ctx.fill();

    // Boots & Armored Legs
    drawLimb(ctx, -7, 16, -12, 57, 7, 5.2, "#1c1220", "#09050b");
    drawLimb(ctx, 7, 16, 13, 57, 7, 5.2, "#1c1220", "#09050b");

    // Dark Maroon-Charcoal Tactical Breastplate & Metallic Mantle Clasp
    const torsoG = ctx.createLinearGradient(-15, -26, 15, 18);
    torsoG.addColorStop(0, "#6b1831");
    torsoG.addColorStop(0.55, "#3f1428");
    torsoG.addColorStop(1, "#1e0d18");
    ctx.fillStyle = torsoG;
    ctx.beginPath();
    ctx.moveTo(-16, -25); ctx.lineTo(16, -25); ctx.lineTo(11, 18); ctx.lineTo(-11, 18);
    ctx.closePath(); ctx.fill();
    // Shoulder armor mantle & silver clasps
    ctx.fillStyle = "#334155";
    ctx.beginPath();
    ctx.moveTo(-18, -26); ctx.lineTo(18, -26); ctx.lineTo(13, -15); ctx.lineTo(-13, -15);
    ctx.closePath(); ctx.fill();

    // Dramatic wide-swept arms channeling invisible ionosphere currents!
    const lHand = shocked ? { x: -20, y: -4 } : { x: -30, y: -44 + Math.sin(time * 3) * 3 };
    const rHand = shocked ? { x: 22, y: -6 } : { x: 38, y: -56 + Math.cos(time * 3) * 3 };
    drawLimb(ctx, -14, -20, lHand.x, lHand.y, 5.8, 4.4, "#7c1934", "#1b0912");
    drawLimb(ctx, 14, -20, rHand.x, rHand.y, 5.8, 4.4, "#7c1934", "#1b0912");
    // Open gloved palms
    ctx.fillStyle = "#1e293b";
    ctx.beginPath(); ctx.arc(lHand.x, lHand.y, 4.5, 0, Math.PI * 2); ctx.arc(rHand.x, rHand.y, 4.5, 0, Math.PI * 2); ctx.fill();

    // Ionosphere Teal-Cyan & Violet Magnetic Aura around Magneto's hands
    if (charging > 0.08 && !shocked) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (const h of [lHand, rHand]) {
        const g = ctx.createRadialGradient(h.x, h.y, 2, h.x, h.y, 26 * charging);
        g.addColorStop(0, "rgba(255,255,255,0.95)");
        g.addColorStop(0.42, `rgba(45, 212, 191, ${0.72 * charging})`);
        g.addColorStop(0.75, `rgba(192, 38, 211, ${0.42 * charging})`);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(h.x, h.y, 26 * charging, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    // Weathered Face + Short Grey Beard + Classic Metallic-Maroon Helmet
    ctx.fillStyle = "#d9b59c";
    ctx.beginPath(); ctx.ellipse(0, -35, 8.2, 9.8, 0, 0, Math.PI * 2); ctx.fill();
    // White-grey trimmed beard
    ctx.fillStyle = "#cbd5e1";
    ctx.beginPath();
    ctx.arc(0, -33, 7.6, 0.2, Math.PI - 0.2);
    ctx.fill();
    // Iconic Magneto Helmet
    const helmG = ctx.createLinearGradient(-11, -46, 11, -28);
    helmG.addColorStop(0, "#7c2d3b"); helmG.addColorStop(0.5, "#3b1726"); helmG.addColorStop(1, "#1e0d16");
    ctx.fillStyle = helmG;
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.arc(0, -38, 10.6, Math.PI * 0.9, Math.PI * 2.1);
    ctx.lineTo(10.5, -28); ctx.lineTo(5.2, -28); ctx.lineTo(3.5, -36);
    ctx.lineTo(0, -40); ctx.lineTo(-3.5, -36); ctx.lineTo(-5.2, -28); ctx.lineTo(-10.5, -28);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    ctx.restore();
  }

  // =========================================================================
  // 2. SHANG-CHI (Movie-Accurate Kung-Fu / Tai-Chi Stance + Dragon Armor)
  // pose: "idle" | "throw" | "channel"
  // =========================================================================
  function drawShangChi(ctx, x, y, time, pose = "idle", ringsOnArms = 1) {
    ctx.save();
    ctx.translate(x, y);

    const isChannel = pose === "channel" || pose === true;
    const isThrow = pose === "throw";

    // Low wide heroic martial arts horse-stance when channeling the colossal rings!
    const crouchY = isChannel ? 9 : isThrow ? -4 : 0;
    ctx.translate(0, crouchY);

    // Legs (wide grounded martial arts stance matching Video 00:32-00:35!)
    if (isChannel) {
      // Back braced leg + forward bent knee!
      drawLimb(ctx, -6, 14, -22, 34, 7.5, 6.2, "#111827", "#030712");
      drawLimb(ctx, -22, 34, -32, 50, 6.2, 5.0, "#111827", "#030712");
      drawLimb(ctx, 8, 14, 24, 30, 7.5, 6.2, "#111827", "#030712");
      drawLimb(ctx, 24, 30, 28, 50, 6.2, 5.0, "#111827", "#030712");
    } else {
      drawLimb(ctx, -7, 15, -14, 56, 7.2, 5.2, "#111827", "#030712");
      drawLimb(ctx, 7, 15, 16, 56, 7.2, 5.2, "#111827", "#030712");
    }

    // Dragon-Scale Crimson & Charcoal Armored Tunic
    const tg = ctx.createLinearGradient(-14, -25, 16, 18);
    tg.addColorStop(0, "#991b1b");
    tg.addColorStop(0.5, "#dc2626");
    tg.addColorStop(1, "#450a0a");
    ctx.fillStyle = tg;
    ctx.beginPath();
    ctx.moveTo(-14, -23); ctx.lineTo(14, -23); ctx.lineTo(12, 18); ctx.lineTo(-12, 18);
    ctx.closePath(); ctx.fill();

    // Sculpted Black Shoulder Pauldrons & Chest V-Emblem
    ctx.fillStyle = "#18181b";
    ctx.beginPath();
    ctx.moveTo(-16, -24); ctx.lineTo(-4, -24); ctx.lineTo(-8, -11); ctx.lineTo(-16, -13); ctx.closePath();
    ctx.moveTo(16, -24); ctx.lineTo(4, -24); ctx.lineTo(8, -11); ctx.lineTo(16, -13); ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(-10, -21); ctx.lineTo(0, -6); ctx.lineTo(10, -21); ctx.stroke();

    // Martial Arms (Video 00:32-00:35: Tai-Chi open palms directing rings in the sky!)
    let lElbow, lHand, rElbow, rHand;
    if (isThrow) {
      lElbow = { x: -20, y: -32 }; lHand = { x: -16, y: -56 };
      rElbow = { x: 22, y: -36 }; rHand = { x: 30, y: -62 };
    } else if (isChannel) {
      const flow = Math.sin(time * 4.5) * 4;
      lElbow = { x: -18, y: -24 }; lHand = { x: 4, y: -48 + flow };       // High sweeping Tai-Chi palm!
      rElbow = { x: 20, y: -14 }; rHand = { x: 38, y: -24 - flow * 0.6 }; // Forward thrust palm!
    } else {
      lElbow = { x: -18, y: -6 }; lHand = { x: -20, y: 12 };
      rElbow = { x: 18, y: -6 }; rHand = { x: 20, y: 12 };
    }
    drawLimb(ctx, -13, -19, lElbow.x, lElbow.y, 5.4, 4.6, "#1f2937");
    drawLimb(ctx, lElbow.x, lElbow.y, lHand.x, lHand.y, 4.6, 3.8, "#d9a782");
    drawLimb(ctx, 13, -19, rElbow.x, rElbow.y, 5.4, 4.6, "#1f2937");
    drawLimb(ctx, rElbow.x, rElbow.y, rHand.x, rHand.y, 4.6, 3.8, "#d9a782");

    // Glowing Golden Ten Rings coiled around forearms (or chi resonance ripples when thrown!)
    if (ringsOnArms > 0.08) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = isChannel ? "rgba(253, 224, 71, 0.72)" : "#fbbf24";
      ctx.lineWidth = isChannel ? 2.0 : 2.5;
      for (const h of [lHand, rHand]) {
        const count = isChannel ? 2 : 5;
        for (let r = 0; r < count; r++) {
          const rad = isChannel ? 12 + r * 7 + Math.sin(time * 8) * 2 : 7 + r * 2.4;
          ctx.beginPath();
          ctx.ellipse(h.x, h.y, rad, rad * 0.45, time * 2.6 + r, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // Head & Short Swept Black Hair
    ctx.fillStyle = "#dfb08c";
    ctx.beginPath(); ctx.ellipse(1, -34, 8.2, 9.8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#141110";
    ctx.beginPath();
    ctx.arc(0, -37, 9.2, Math.PI * 0.95, Math.PI * 2.08);
    ctx.lineTo(8, -34); ctx.lineTo(3, -41); ctx.lineTo(-8, -36);
    ctx.closePath(); ctx.fill();

    ctx.restore();
  }

  // =========================================================================
  // 3. NAMOR (Avengers: Doomsday — Matched Directly to User's Reference Image 3!)
  //    - NO green hat! Slick dark hair, mustache & goatee, jade septum ornament
  //    - Giant high flared upturned black/dark-teal scaled Talokan collar
  //    - Cropped open-chest scaled dark jacket + ornate ivory-pearl/jade pectoral
  //    - Sculpted bare muscular torso + dark Mayan high-waisted belt + winged ankles
  //    - Sculpted golden curved-blade Vibranium Trident!
  // =========================================================================
  function drawNamor(ctx, x, y, time, surging = 1, scale = 1.08) {
    const hover = Math.sin(time * 3.2) * 5;
    ctx.save();
    ctx.translate(x, y + hover);
    ctx.scale(scale, scale);

    // Subtle ocean-cyan hydro aura when summoning the central maelstrom
    if (surging > 0.15) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const ag = ctx.createRadialGradient(0, -8, 12, 0, -8, 66 * surging);
      ag.addColorStop(0, `rgba(103, 232, 249, ${0.42 * surging})`);
      ag.addColorStop(0.55, `rgba(6, 182, 212, ${0.22 * surging})`);
      ag.addColorStop(1, "rgba(6, 182, 212, 0)");
      ctx.fillStyle = ag;
      ctx.beginPath(); ctx.arc(0, -8, 66 * surging, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Back of the HUGE Iconic High Flared Upturned Black/Teal Scaled Collar (Image 3!)
    const collarG = ctx.createLinearGradient(0, -58, 0, -16);
    collarG.addColorStop(0, "#1e3a4a");
    collarG.addColorStop(0.5, "#0d1f2d");
    collarG.addColorStop(1, "#061018");
    ctx.fillStyle = collarG;
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-14, -18);
    ctx.quadraticCurveTo(-28, -42, -21, -55); // High dramatic left flared collar tip!
    ctx.quadraticCurveTo(-10, -48, 0, -34);
    ctx.quadraticCurveTo(10, -48, 21, -55);  // High dramatic right flared collar tip!
    ctx.quadraticCurveTo(28, -42, 14, -18);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(125, 211, 252, 0.45)";
    ctx.stroke();

    // Muscular Legs + High-Waisted Dark Mayan Greaves & Feathered Winged Ankles!
    drawLimb(ctx, -8, 16, -13, 56, 7.6, 5.4, "#13222b", "#050b10");
    drawLimb(ctx, 8, 16, 13, 56, 7.6, 5.4, "#13222b", "#050b10");
    // Iconic White Feathered Winged Ankles!
    ctx.fillStyle = "#f1f5f9";
    for (const side of [-1, 1]) {
      const flap = Math.sin(time * 22) * 3.5;
      ctx.beginPath();
      ctx.moveTo(side * 15, 48);
      ctx.lineTo(side * 28, 39 + flap);
      ctx.lineTo(side * 25, 47 + flap * 0.6);
      ctx.lineTo(side * 15, 53);
      ctx.closePath();
      ctx.fill();
    }

    // Bare Sculpted Muscular Bronze Torso (Center Open Chest — Image 3!)
    const skinG = ctx.createLinearGradient(-12, -22, 12, 16);
    skinG.addColorStop(0, "#d49c74");
    skinG.addColorStop(0.55, "#b97f57");
    skinG.addColorStop(1, "#8c5938");
    ctx.fillStyle = skinG;
    ctx.beginPath();
    ctx.moveTo(-15, -24); ctx.lineTo(15, -24); ctx.lineTo(11, 14); ctx.lineTo(-11, 14);
    ctx.closePath(); ctx.fill();
    // Subtle pectoral & abs definition
    ctx.strokeStyle = "rgba(84, 48, 25, 0.45)";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-9, -10); ctx.quadraticCurveTo(-4, -7, 0, -10); ctx.quadraticCurveTo(4, -7, 9, -10);
    ctx.moveTo(0, -10); ctx.lineTo(0, 8);
    ctx.stroke();

    // Dark Mayan-Carved High-Waist Armored Belt / Trunks (Image 3!)
    const beltG = ctx.createLinearGradient(-13, 8, 13, 24);
    beltG.addColorStop(0, "#1f353d");
    beltG.addColorStop(0.5, "#112028");
    beltG.addColorStop(1, "#091318");
    ctx.fillStyle = beltG;
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(-12, 9); ctx.lineTo(0, 6); ctx.lineTo(12, 9);
    ctx.lineTo(12, 23); ctx.lineTo(0, 26); ctx.lineTo(-12, 23);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Cropped Open-Chest Dark Scaled Talokan Bolero Jacket Sides (Image 3!)
    ctx.fillStyle = "#0e1f2b";
    ctx.strokeStyle = "rgba(148, 163, 184, 0.35)";
    ctx.lineWidth = 1.0;
    // Left jacket lapel & shoulder
    ctx.beginPath();
    ctx.moveTo(-17, -25); ctx.lineTo(-9, -23); ctx.quadraticCurveTo(-12, -8, -14, 1); ctx.lineTo(-19, -8);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Right jacket lapel & shoulder
    ctx.beginPath();
    ctx.moveTo(17, -25); ctx.lineTo(9, -23); ctx.quadraticCurveTo(12, -8, 14, 1); ctx.lineTo(19, -8);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Ornate Layered Ivory-Pearl & Jade-Gold Talokan Pectoral Necklace (Image 3!)
    ctx.fillStyle = "#164e63";
    ctx.strokeStyle = "#d4af37";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-11, -24); ctx.quadraticCurveTo(0, -10, 11, -24); ctx.quadraticCurveTo(0, -17, -11, -24);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Layered cream-ivory beads
    ctx.strokeStyle = "#f5efe0";
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(0, -25, 8.2, 0.28, Math.PI - 0.28); ctx.stroke();
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(0, -25, 10.6, 0.35, Math.PI - 0.35); ctx.stroke();

    // Scaled Black/Dark-Teal Jacket Sleeves with Embossed Mayan-Gold Arm Bands!
    const lHand = { x: -29, y: -32 + Math.sin(time * 5) * 4 };
    const rHand = { x: 28, y: -26 + Math.cos(time * 4) * 3 };
    drawLimb(ctx, -16, -21, lHand.x, lHand.y, 6.2, 4.6, "#10222e", "#334155");
    drawLimb(ctx, 16, -21, rHand.x, rHand.y, 6.2, 4.6, "#10222e", "#334155");
    // Mayan gold cuff & bicep bands
    ctx.strokeStyle = "#ca8a04"; ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-24, -27); ctx.lineTo(-20, -23);
    ctx.moveTo(20, -23); ctx.lineTo(24, -20);
    ctx.stroke();
    // Bronze hands
    ctx.fillStyle = "#c48b63";
    ctx.beginPath(); ctx.arc(lHand.x, lHand.y, 4.4, 0, Math.PI * 2); ctx.arc(rHand.x, rHand.y, 4.4, 0, Math.PI * 2); ctx.fill();

    // ORNATE GOLDEN CURVED-BLADE VIBRANIUM TRIDENT (Matched Directly to Image 3!)
    const tx = rHand.x + 2;
    ctx.save();
    // Metallic gold shaft + emerald grip wrap
    ctx.strokeStyle = "#c9a452"; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(tx, 30); ctx.lineTo(tx, -72); ctx.stroke();
    ctx.strokeStyle = "#047857"; ctx.lineWidth = 4.2;
    ctx.beginPath(); ctx.moveTo(tx, rHand.y - 10); ctx.lineTo(tx, rHand.y + 10); ctx.stroke();
    // Sculpted Gold Trident Crown (tall central spear blade + symmetrical swept side horns!)
    const triG = ctx.createLinearGradient(tx - 16, -104, tx + 16, -66);
    triG.addColorStop(0, "#fef08a"); triG.addColorStop(0.5, "#d4af37"); triG.addColorStop(1, "#854d0e");
    ctx.fillStyle = triG;
    ctx.strokeStyle = "#fef9c3"; ctx.lineWidth = 0.9;
    ctx.beginPath();
    // Center tall leaf spearhead
    ctx.moveTo(tx, -108); ctx.lineTo(tx + 5.5, -82); ctx.lineTo(tx, -74); ctx.lineTo(tx - 5.5, -82); ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Twin curved golden crescent side prongs!
    ctx.beginPath();
    ctx.moveTo(tx, -73);
    ctx.quadraticCurveTo(tx - 14, -75, tx - 17, -96);
    ctx.quadraticCurveTo(tx - 11, -83, tx - 4, -79);
    ctx.lineTo(tx + 4, -79);
    ctx.quadraticCurveTo(tx + 11, -83, tx + 17, -96);
    ctx.quadraticCurveTo(tx + 14, -75, tx, -73);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();

    // HEAD: Slick Short Dark Swept Hair + Goatee/Mustache + Emerald Septum Bar (Image 3!)
    ctx.fillStyle = "#c89068";
    ctx.beginPath(); ctx.ellipse(0, -37, 8.2, 10.2, 0, 0, Math.PI * 2); ctx.fill();
    // Short neat swept dark hair (NO green triangle hat!)
    ctx.fillStyle = "#111318";
    ctx.beginPath();
    ctx.arc(0, -40, 8.8, Math.PI * 0.96, Math.PI * 2.04);
    ctx.lineTo(8.5, -36); ctx.lineTo(6.5, -42); ctx.lineTo(-6.5, -42); ctx.lineTo(-8.5, -36);
    ctx.closePath(); ctx.fill();
    // Eyes & stern brows
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(-5, -39, 3.2, 1.4); ctx.fillRect(1.8, -39, 3.2, 1.4);
    // Iconic Jade Septum Nose Bar!
    ctx.strokeStyle = "#10b981"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-2.5, -35); ctx.lineTo(2.5, -35); ctx.stroke();
    // Mustache & Goatee
    ctx.fillStyle = "#141418";
    ctx.beginPath();
    ctx.moveTo(-4, -32.2); ctx.quadraticCurveTo(0, -34, 4, -32.2); ctx.lineTo(3, -31); ctx.lineTo(-3, -31); ctx.closePath();
    ctx.fill();
    ctx.beginPath(); ctx.arc(0, -28.6, 2.2, 0, Math.PI * 2); ctx.fill();

    ctx.restore();
  }

  // =========================================================================
  // 4. SENTRY / THE VOID (Avengers: Doomsday — Matched Directly to Image 2!)
  //    - Brushed antique champagne-gold armored suit with dark navy paneling
  //    - Sculpted dark midnight-navy high collar + shoulder yoke & cape
  //    - Bold dark metallic oval 'S' belt buckle & dark armored gauntlets
  //    - Swept dirty-blonde hair -> creeping black Void veins & pitch-black eyes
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

    // 1. RADIANT CONCENTRIC SOLAR AURA & FIERY GOLDEN WINGS (Image 7!)
    if (sol > 0.04) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const pulse = 1 + 0.07 * Math.sin(time * 13);
      const auraR = (102 + sol * 95) * pulse;
      const ag = ctx.createRadialGradient(0, -12, 8, 0, -12, auraR);
      ag.addColorStop(0, `rgba(255, 255, 255, ${0.96 * sol})`);
      ag.addColorStop(0.24, `rgba(254, 240, 138, ${0.84 * sol})`);
      ag.addColorStop(0.56, `rgba(234, 179, 8, ${0.42 * sol})`);
      ag.addColorStop(1, "rgba(234, 88, 12, 0)");
      ctx.fillStyle = ag;
      ctx.beginPath(); ctx.arc(0, -12, auraR, 0, Math.PI * 2); ctx.fill();

      // Concentric radiant solar aura rings pulsing outward (matching Image 7!)
      for (let i = 0; i < 3; i++) {
        const rr = ((time * 58 + i * 38) % 115) + 32;
        const ra = (1 - (rr - 32) / 115) * 0.62 * sol;
        ctx.strokeStyle = `rgba(254, 240, 138, ${ra})`;
        ctx.lineWidth = 3.0;
        ctx.beginPath(); ctx.arc(0, -12, rr, 0, Math.PI * 2); ctx.stroke();
      }

      // Radiant golden plasma wings flaring behind Sentry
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

    // 2. CREEPING ABYSSAL VOID SHADOW TENDRILS (when Prof. X falls!)
    if (v > 0.05) {
      ctx.save();
      const vg = ctx.createRadialGradient(0, -10, 12, 0, -10, 118 * v);
      vg.addColorStop(0, `rgba(3, 1, 8, ${0.96 * v})`);
      vg.addColorStop(0.65, `rgba(20, 4, 24, ${0.68 * v})`);
      vg.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = vg;
      ctx.beginPath(); ctx.arc(0, -10, 118 * v, 0, Math.PI * 2); ctx.fill();

      ctx.strokeStyle = `rgba(6, 2, 12, ${0.94 * v})`;
      ctx.lineWidth = 6 * v;
      ctx.lineCap = "round";
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2 + time * 1.5;
        const len = (58 + 46 * Math.sin(time * 5.2 + i)) * v;
        ctx.beginPath();
        ctx.moveTo(0, -10);
        ctx.quadraticCurveTo(Math.cos(a + 0.4) * len * 0.6, Math.sin(a + 0.4) * len * 0.6, Math.cos(a) * len, Math.sin(a) * len);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 3. DEEP MIDNIGHT-NAVY FLOWING CAPE (Matched to Image 2!)
    const cw = Math.sin(time * 5.8) * 12;
    const capeG = ctx.createLinearGradient(-24, -24, 34 + cw, 78);
    if (v > 0.55) {
      capeG.addColorStop(0, "#050308"); capeG.addColorStop(1, "#09040e");
    } else {
      capeG.addColorStop(0, "#172554"); capeG.addColorStop(0.55, "#0f172a"); capeG.addColorStop(1, "#090e1f");
    }
    ctx.fillStyle = capeG;
    ctx.strokeStyle = v > 0.55 ? "rgba(239,68,68,0.3)" : "rgba(212, 167, 74, 0.45)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-18, -25); ctx.lineTo(18, -25);
    ctx.bezierCurveTo(38 + cw, 8, 46 + cw, 44, 50 + cw, 78);
    ctx.quadraticCurveTo(0, 90, -48 + cw * 0.6, 76);
    ctx.bezierCurveTo(-42, 40, -34, 8, -18, -25);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // 4. BRUSHED METALLIC ANTIQUE-GOLD ARMORED SUIT (Matched Directly to Image 2!)
    const suitG = ctx.createLinearGradient(-18, -26, 18, 22);
    if (v > 0.62) {
      suitG.addColorStop(0, "#120c1a"); suitG.addColorStop(0.5, "#09060e"); suitG.addColorStop(1, "#050308");
    } else if (v > 0.25) {
      suitG.addColorStop(0, "#926c24"); suitG.addColorStop(0.5, "#5c4113"); suitG.addColorStop(1, "#2b1d09");
    } else {
      suitG.addColorStop(0, "#ebd07a");   // Brushed champagne-gold specular highlight
      suitG.addColorStop(0.45, "#c99a3e"); // Authentic muted metallic gold (Image 2!)
      suitG.addColorStop(1, "#7c5818");    // Sculpted shadow fold
    }
    const navyPanel = v > 0.62 ? "#07040a" : "#111b33";
    const goldTrim = v > 0.62 ? "#7f1d1d" : "#eab308";

    // Legs with dark-navy thigh seam lines & armored boots
    drawLimb(ctx, -9, 16, -14, 56, 8.2, 6.2, suitG, navyPanel);
    drawLimb(ctx, 9, 16, 14, 56, 8.2, 6.2, suitG, navyPanel);
    drawLimb(ctx, -12, 37, -15, 62, 6.5, 5.4, navyPanel, goldTrim);
    drawLimb(ctx, 12, 37, 15, 62, 6.5, 5.4, navyPanel, goldTrim);

    // Muscular Brushed-Gold Torso + Dark Navy Side Seam Contours (Image 2!)
    ctx.fillStyle = suitG;
    ctx.beginPath();
    ctx.moveTo(-19, -24); ctx.lineTo(19, -24); ctx.lineTo(13, 18); ctx.lineTo(-13, 18);
    ctx.closePath(); ctx.fill();
    // Dark navy lateral armor seams & pectoral ridge lines (exact match to Image 2!)
    ctx.strokeStyle = navyPanel;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-16, -12); ctx.quadraticCurveTo(-8, -7, 0, -10); ctx.quadraticCurveTo(8, -7, 16, -12);
    ctx.moveTo(-14, -4); ctx.lineTo(-10, 12);
    ctx.moveTo(14, -4); ctx.lineTo(10, 12);
    ctx.stroke();

    // Sleek Sculpted Dark Midnight-Navy High Collar & Curved Shoulder Yoke (Image 2!)
    ctx.fillStyle = navyPanel;
    ctx.strokeStyle = goldTrim;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(-19, -25);
    ctx.quadraticCurveTo(-8, -14, 0, -13);
    ctx.quadraticCurveTo(8, -14, 19, -25);
    ctx.lineTo(11, -30);
    ctx.lineTo(-11, -30);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Heavy Dark Tactical Belt + BOLD DARK METALLIC OVAL 'S' BELT BUCKLE (Image 2!)
    ctx.fillStyle = navyPanel;
    ctx.fillRect(-14, 9, 28, 9);
    // Bold dark gunmetal-navy oval buckle with raised silver-gold S curve!
    ctx.fillStyle = "#0b1120";
    ctx.strokeStyle = v > 0.62 ? "#ef4444" : "#ca8a04";
    ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.ellipse(0, 13.5, 9.2, 8.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = v > 0.62 ? "#ef4444" : "#f5d061";
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(4.2, 9.8);
    ctx.bezierCurveTo(-5, 8.2, -5.5, 13.2, 0, 13.6);
    ctx.bezierCurveTo(5.5, 14.0, 5, 18.6, -4.2, 17.2);
    ctx.stroke();

    // Arms + Dark Midnight-Navy Armored Forearm Gauntlets (Image 2!)
    if (state.pose === "void_fall") {
      drawLimb(ctx, -16, -20, -35, -36, 6.6, 5.2, suitG, navyPanel);
      drawLimb(ctx, 16, -20, 35, -36, 6.6, 5.2, suitG, navyPanel);
      drawLimb(ctx, -26, -28, -36, -37, 5.4, 4.8, navyPanel, goldTrim);
      drawLimb(ctx, 26, -28, 36, -37, 5.4, 4.8, navyPanel, goldTrim);
    } else {
      const pushY = state.pose === "solar" ? -70 : -61;
      drawLimb(ctx, -16, -20, -24, pushY, 6.8, 5.4, suitG, navyPanel);
      drawLimb(ctx, 16, -20, 24, pushY, 6.8, 5.4, suitG, navyPanel);
      // Dark navy armored gauntlets with thin gold edge trim
      drawLimb(ctx, -21, pushY + 18, -24, pushY - 4, 5.8, 5.1, navyPanel, goldTrim);
      drawLimb(ctx, 21, pushY + 18, 24, pushY - 4, 5.8, 5.1, navyPanel, goldTrim);
    }

    // 5. HEAD: SWEPT-BACK WAVY DIRTY-BLONDE HAIR (Lewis Pullman — Image 2!)
    ctx.save();
    ctx.translate(0, -39);
    // Back wavy hair volume (neck-length swept back, darkens under Void)
    const hairBack = v > 0.62 ? "#0a070f" : "#9c7a42";
    const hairTop = v > 0.62 ? "#120c18" : "#d4b46a";
    ctx.fillStyle = hairBack;
    ctx.beginPath(); ctx.ellipse(0, -1, 13.8, 12.6, 0, 0, Math.PI * 2); ctx.fill();

    // Face
    ctx.fillStyle = v > 0.72 ? "#110a16" : "#ecc4a8";
    ctx.beginPath(); ctx.ellipse(0, 1.5, 9.2, 11.2, 0, 0, Math.PI * 2); ctx.fill();

    // Swept-back blonde hair crest framing high forehead (Image 2!)
    ctx.fillStyle = hairTop;
    ctx.beginPath();
    ctx.moveTo(-11, -2);
    ctx.quadraticCurveTo(-13, -13, 0, -14.5);
    ctx.quadraticCurveTo(13, -13, 11, -2);
    ctx.quadraticCurveTo(6, -9, 0, -9.2);
    ctx.quadraticCurveTo(-6, -9, -11, -2);
    ctx.closePath();
    ctx.fill();

    // Creeping spider-web black Void veins across face & neck (Movie 01:18!)
    if (v > 0.08) {
      ctx.strokeStyle = `rgba(6, 2, 12, ${Math.min(1, v * 1.45)})`;
      ctx.lineWidth = 1.45;
      ctx.beginPath();
      ctx.moveTo(-8, -1); ctx.lineTo(-3, 2.5); ctx.lineTo(-5, 8);
      ctx.moveTo(-3, 2.5); ctx.lineTo(2, 4.5);
      if (v > 0.38) { ctx.moveTo(8, -2); ctx.lineTo(3, 1.5); ctx.lineTo(5, 8.5); ctx.moveTo(0, 6); ctx.lineTo(-1, 13); }
      ctx.stroke();
    }

    // Eyes: Blazing incandescent gold-white -> Pitch-black Void eyes with eerie white dots!
    if (v > 0.52) {
      ctx.fillStyle = "#000000";
      ctx.beginPath(); ctx.ellipse(-3.5, 0.5, 2.7, 2.0, 0, 0, Math.PI * 2); ctx.ellipse(3.5, 0.5, 2.7, 2.0, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(-3.5, 0.5, 0.9, 0, Math.PI * 2); ctx.arc(3.5, 0.5, 0.9, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.save(); ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.ellipse(-3.5, 0.5, 2.4, 1.7, 0, 0, Math.PI * 2); ctx.ellipse(3.5, 0.5, 2.4, 1.7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    ctx.restore();
  }

  // =========================================================================
  // 5. GAMBIT (Channing Tatum — Matched Directly to User's Reference Image 5!)
  //    - Matte black head-cowl leaving tousled brown hair out on top
  //    - Weathered olive-brown leather trenchcoat + quilted maroon lapels
  //    - Diagonal glowing magenta kinetic bo staff + fanned glowing cards!
  // =========================================================================
  function drawGambit(ctx, x, y, time, attacking = 0, scale = 0.72) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    const lunge = attacking * 10;
    ctx.translate(lunge, 0);

    // Long weathered olive-brown leather trenchcoat trailing behind (Image 5!)
    const coatSw = Math.sin(time * 7) * 5;
    const coatG = ctx.createLinearGradient(-16, -24, 18, 44);
    coatG.addColorStop(0, "#4a442d");
    coatG.addColorStop(0.55, "#333122");
    coatG.addColorStop(1, "#1c1a14");
    ctx.fillStyle = coatG;
    ctx.beginPath();
    ctx.moveTo(-15, -24); ctx.lineTo(15, -24);
    ctx.lineTo(24 + coatSw, 42); ctx.lineTo(-26 + coatSw * 0.5, 42);
    ctx.closePath(); ctx.fill();

    // Dark tactical legs & armored knee boots
    drawLimb(ctx, -6, 12, -13, 46, 6.2, 4.8, "#18181b");
    drawLimb(ctx, 6, 12, 14, 46, 6.2, 4.8, "#18181b");

    // Dark slate chest armor under coat + Popped Quilted Maroon/Burgundy Lapels (Image 5!)
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(-9, -22, 18, 32);
    ctx.fillStyle = "#581c2e"; // Quilted burgundy inner lapels!
    ctx.beginPath();
    ctx.moveTo(-14, -26); ctx.lineTo(-4, -22); ctx.lineTo(-9, 4); ctx.lineTo(-16, -6); ctx.closePath();
    ctx.moveTo(14, -26); ctx.lineTo(4, -22); ctx.lineTo(9, 4); ctx.lineTo(16, -6); ctx.closePath();
    ctx.fill();

    // Olive-brown coat sleeves
    const lHand = { x: -20, y: -12 + Math.sin(time * 12) * 3 }; // Throwing kinetic playing cards!
    const rHand = { x: 18 + attacking * 8, y: -6 };             // Wielding magenta bo staff!
    drawLimb(ctx, -13, -18, lHand.x, lHand.y, 5.4, 4.2, "#3f3b28");
    drawLimb(ctx, 13, -18, rHand.x, rHand.y, 5.4, 4.2, "#3f3b28");

    // GLOWING MAGENTA KINETIC BO STAFF (Diagonal slash — Image 5!)
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const sAngle = -0.32 + Math.sin(time * 14) * 0.08 - attacking * 0.35;
    const sx1 = rHand.x - Math.cos(sAngle) * 34, sy1 = rHand.y - Math.sin(sAngle) * 34;
    const sx2 = rHand.x + Math.cos(sAngle) * 48, sy2 = rHand.y + Math.sin(sAngle) * 48;
    ctx.strokeStyle = "rgba(217, 70, 239, 0.55)"; ctx.lineWidth = 10; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(sx1, sy1); ctx.lineTo(sx2, sy2); ctx.stroke();
    ctx.strokeStyle = "#f5d0fe"; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(sx1, sy1); ctx.lineTo(sx2, sy2); ctx.stroke();

    // Fanned Glowing Magenta Kinetic Playing Cards at Left Hand (Image 5!)
    for (let c = -1; c <= 1; c++) {
      ctx.save();
      ctx.translate(lHand.x + 8 + attacking * 24, lHand.y - 6 + c * 4);
      ctx.rotate(c * 0.25);
      ctx.fillStyle = "#f0abfc";
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.0;
      ctx.fillRect(-4, -6, 8, 12);
      ctx.strokeRect(-4, -6, 8, 12);
      ctx.restore();
    }
    ctx.restore();

    // HEAD: Matte Black Head-Cowl/Chin-Strap + Tousled Chestnut-Brown Hair on Top (Image 5!)
    ctx.fillStyle = "#111318";
    ctx.beginPath(); ctx.ellipse(0, -34, 9.6, 10.8, 0, 0, Math.PI * 2); ctx.fill();
    // Exposed center face inside cowl
    ctx.fillStyle = "#e2b296";
    ctx.beginPath(); ctx.ellipse(1, -32.5, 6.8, 8.2, 0, 0, Math.PI * 2); ctx.fill();
    // Black brow headband across forehead
    ctx.fillStyle = "#0f1117";
    ctx.fillRect(-9, -40, 18, 4.4);
    // Tousled brown hair spilling out top of cowl!
    ctx.fillStyle = "#5c3d28";
    ctx.beginPath();
    ctx.ellipse(0, -43.5, 9.5, 5.2, -0.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // =========================================================================
  // 6. YELENA BELOVA (Florence Pugh — Matched Directly to User's Image 4!)
  //    - Shoulder-length wavy blonde hair + smokey eyes
  //    - Crouched dark slate-navy tactical Black Widow suit & chest straps
  //    - Crackling electric cyan-blue Widow's Bite shock batons!
  // =========================================================================
  function drawYelena(ctx, x, y, time, attacking = 0, scale = 0.68) {
    ctx.save();
    ctx.translate(x + attacking * 12, y + 6);
    ctx.scale(scale, scale);

    // Dynamic crouched Black Widow combat legs (Image 4!)
    drawLimb(ctx, -6, 10, -20, 26, 6.5, 5.2, "#1e293b", "#0f172a");
    drawLimb(ctx, -20, 26, -16, 42, 5.2, 4.4, "#111827");
    drawLimb(ctx, 6, 10, 18, 28, 6.5, 5.2, "#1e293b", "#0f172a");
    drawLimb(ctx, 18, 28, 12, 42, 5.2, 4.4, "#111827");

    // Dark Slate-Navy Tactical Black Widow Armor Suit & Chest Harness (Image 4!)
    const suitG = ctx.createLinearGradient(-12, -20, 14, 14);
    suitG.addColorStop(0, "#334155");
    suitG.addColorStop(0.5, "#1e293b");
    suitG.addColorStop(1, "#0f172a");
    ctx.fillStyle = suitG;
    ctx.beginPath();
    ctx.moveTo(-13, -18); ctx.lineTo(13, -18); ctx.lineTo(10, 14); ctx.lineTo(-10, 14);
    ctx.closePath(); ctx.fill();
    // Tactical shoulder pads & crossed vest harness straps
    ctx.strokeStyle = "#64748b"; ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-10, -17); ctx.lineTo(8, 12);
    ctx.moveTo(10, -17); ctx.lineTo(-8, 12);
    ctx.stroke();

    // Arms wielding CRACKLING ELECTRIC CYAN-BLUE SHOCK BATONS (Image 4!)
    const lHand = { x: -16, y: -4 };
    const rHand = { x: 22 + attacking * 10, y: -14 + Math.sin(time * 16) * 3 };
    drawLimb(ctx, -12, -14, lHand.x, lHand.y, 4.8, 3.8, "#1e293b");
    drawLimb(ctx, 12, -14, rHand.x, rHand.y, 4.8, 3.8, "#1e293b");

    // Electric Cyan-Blue Widow's Bite Shock Baton with Jagged Lightning!
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const bx1 = rHand.x - 4, by1 = rHand.y + 4;
    const bx2 = rHand.x + 28, by2 = rHand.y - 22;
    ctx.strokeStyle = "rgba(56, 189, 248, 0.72)"; ctx.lineWidth = 8; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(bx1, by1); ctx.lineTo(bx2, by2); ctx.stroke();
    ctx.strokeStyle = "#e0f2fe"; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(bx1, by1); ctx.lineTo(bx2, by2); ctx.stroke();
    // Crackling blue electric arcs along baton
    ctx.strokeStyle = "#7dd3fc"; ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(bx1, by1);
    for (let s = 1; s < 5; s++) {
      const f = s / 5;
      ctx.lineTo(lerp(bx1, bx2, f) + Math.sin(time * 42 + s * 3) * 5, lerp(by1, by2, f) + Math.cos(time * 38 + s) * 5);
    }
    ctx.lineTo(bx2, by2);
    ctx.stroke();
    ctx.restore();

    // HEAD: Wavy Shoulder-Length Blonde Hair + Smokey Eyes (Image 4!)
    // Back flowing blonde locks
    ctx.fillStyle = "#d4b46a";
    ctx.beginPath();
    ctx.moveTo(-12, -32);
    ctx.quadraticCurveTo(-15, -18, -11, -12);
    ctx.lineTo(11, -12);
    ctx.quadraticCurveTo(15, -18, 12, -32);
    ctx.closePath(); ctx.fill();
    // Face
    ctx.fillStyle = "#f1ccb4";
    ctx.beginPath(); ctx.ellipse(0, -29, 7.8, 9.2, 0, 0, Math.PI * 2); ctx.fill();
    // Blonde crown swept back
    ctx.fillStyle = "#e6ca80";
    ctx.beginPath();
    ctx.arc(0, -32, 9.0, Math.PI * 0.92, Math.PI * 2.08);
    ctx.closePath(); ctx.fill();
    // Smokey eyes
    ctx.fillStyle = "#0f172a";
    ctx.beginPath(); ctx.ellipse(-3, -29, 2.0, 1.3, 0, 0, Math.PI * 2); ctx.ellipse(3, -29, 2.0, 1.3, 0, 0, Math.PI * 2); ctx.fill();

    ctx.restore();
  }

  ns.drawMagnetoIon = drawMagnetoIon;
  ns.drawShangChi = drawShangChi;
  ns.drawNamor = drawNamor;
  ns.drawSentry = drawSentry;
  ns.drawGambit = drawGambit;
  ns.drawYelena = drawYelena;
})(window.SentryGame);
