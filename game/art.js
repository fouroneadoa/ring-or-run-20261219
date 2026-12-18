// RING OR RUN - painted world: a dawn festival plaza, one giant bronze bell,
// the stone Guardian behind it, Mai on the Dawn Rope and Ba Tu on the ladder.
// One light source (upper left), long shadows to the lower right, paper grain
// and hatch on shadow sides. Bright cream stage, never a dark dashboard.
(function (g) {
  'use strict';

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function sky(ctx, W, H, mood) {
    var grad = ctx.createLinearGradient(0, 0, 0, H);
    if (mood === 'boss') { grad.addColorStop(0, '#ffe3c2'); grad.addColorStop(0.6, '#ffc98f'); grad.addColorStop(1, '#f7a56b'); }
    else if (mood === 'trophy') { grad.addColorStop(0, '#fff7dd'); grad.addColorStop(0.6, '#ffe9b0'); grad.addColorStop(1, '#ffd98a'); }
    else { grad.addColorStop(0, '#fff6de'); grad.addColorStop(0.55, '#ffe7bd'); grad.addColorStop(1, '#ffd9a0'); }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
    // Sun, upper left: the one light source every shadow obeys.
    var sun = ctx.createRadialGradient(150, 105, 8, 150, 105, 190);
    sun.addColorStop(0, 'rgba(255,214,110,0.95)');
    sun.addColorStop(0.35, 'rgba(255,190,90,0.55)');
    sun.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, 560, 420);
    ctx.fillStyle = '#ffcf5e';
    ctx.beginPath(); ctx.arc(150, 105, 44, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffe49a';
    ctx.beginPath(); ctx.arc(150, 105, 34, 0, Math.PI * 2); ctx.fill();
  }

  function rooftops(ctx, W, baseY) {
    // Pale distant roofs and hills: atmospheric perspective, low contrast.
    ctx.fillStyle = 'rgba(120,160,150,0.35)';
    ctx.beginPath();
    ctx.moveTo(0, baseY);
    ctx.quadraticCurveTo(220, baseY - 120, 470, baseY - 40);
    ctx.quadraticCurveTo(760, baseY - 130, 1020, baseY - 45);
    ctx.quadraticCurveTo(1170, baseY - 95, W, baseY - 30);
    ctx.lineTo(W, baseY); ctx.closePath(); ctx.fill();
    var roofs = [[-30, 300, 210], [150, 330, 180], [880, 320, 200], [1060, 295, 240], [700, 345, 170]];
    roofs.forEach(function (r, i) {
      var x = r[0], y = r[1], w = r[2];
      ctx.fillStyle = i % 2 ? 'rgba(20,143,119,0.5)' : 'rgba(23,110,95,0.55)';
      ctx.beginPath();
      ctx.moveTo(x, y); ctx.lineTo(x + w / 2, y - 46); ctx.lineTo(x + w, y);
      ctx.lineTo(x + w - 18, y + 14); ctx.lineTo(x + 18, y + 14);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,240,210,0.75)';
      ctx.fillRect(x + 22, y + 14, w - 44, 90);
    });
    // Plaza ground with long warm shadow wash to the lower right.
    var ground = ctx.createLinearGradient(0, baseY, 0, 800);
    ground.addColorStop(0, '#f2c98a'); ground.addColorStop(1, '#e0a866');
    ctx.fillStyle = ground;
    ctx.fillRect(0, baseY, W, 800 - baseY);
    ctx.fillStyle = 'rgba(160,90,40,0.18)';
    for (var i = 0; i < 7; i++) ctx.fillRect(0, baseY + 26 + i * 34, W, 3);
  }

  function bannerPole(ctx, x, topY, h, flip) {
    ctx.fillStyle = '#274b43';
    ctx.fillRect(x - 5, topY, 10, h);
    ctx.fillStyle = '#c0392b';
    var dir = flip ? -1 : 1;
    ctx.beginPath();
    ctx.moveTo(x, topY + 8);
    ctx.lineTo(x + dir * 92, topY + 26);
    ctx.lineTo(x + dir * 78, topY + 96);
    ctx.lineTo(x, topY + 118);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e8b13c';
    ctx.beginPath(); ctx.arc(x + dir * 40, topY + 58, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c0392b';
    ctx.beginPath(); ctx.arc(x + dir * 40, topY + 58, 10, 0, Math.PI * 2); ctx.fill();
    // Long shadow from the pole, lower right, one light direction.
    ctx.fillStyle = 'rgba(120,60,20,0.20)';
    ctx.beginPath();
    ctx.moveTo(x, topY + h); ctx.lineTo(x + 150, topY + h + 26);
    ctx.lineTo(x + 150, topY + h + 38); ctx.lineTo(x, topY + h + 12);
    ctx.closePath(); ctx.fill();
  }

  function guardian(ctx, cx, cy, rx, ry, awake, wake) {
    // Stone face behind the bell: carved brow, nose, moss, cracks.
    var grad = ctx.createLinearGradient(cx - rx, cy - ry, cx + rx, cy + ry);
    grad.addColorStop(0, '#a8bdb0'); grad.addColorStop(0.55, '#7e978a'); grad.addColorStop(1, '#5d7769');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(40,60,50,0.55)'; ctx.lineWidth = 5; ctx.stroke();
    // Carved rings on the cheeks and chin.
    ctx.strokeStyle = 'rgba(45,70,58,0.4)'; ctx.lineWidth = 4;
    [-0.62, 0.62].forEach(function (k) {
      ctx.beginPath(); ctx.arc(cx + k * rx, cy + ry * 0.34, rx * 0.2, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx + k * rx, cy + ry * 0.34, rx * 0.12, 0, Math.PI * 2); ctx.stroke();
    });
    // Moss patches on the shadow side.
    ctx.fillStyle = 'rgba(70,130,80,0.5)';
    [[0.55, -0.7, 34], [0.78, -0.25, 26], [-0.8, 0.5, 22], [0.4, 0.82, 30]].forEach(function (m) {
      ctx.beginPath(); ctx.ellipse(cx + m[0] * rx, cy + m[1] * ry, m[2], m[2] * 0.55, 0.4, 0, Math.PI * 2); ctx.fill();
    });
    // Brow ridge.
    ctx.fillStyle = '#6d857b';
    rr(ctx, cx - rx * 0.72, cy - ry * 0.34, rx * 1.44, ry * 0.17, 26); ctx.fill();
    ctx.strokeStyle = 'rgba(40,60,50,0.5)'; ctx.lineWidth = 4; ctx.stroke();
    // Eyes: closed arcs asleep, open red discs awake. Wake tilts the lids.
    [-0.38, 0.38].forEach(function (k) {
      var ex = cx + k * rx, ey = cy - ry * 0.08;
      if (awake) {
        ctx.fillStyle = '#fff4e0';
        ctx.beginPath(); ctx.ellipse(ex, ey, rx * 0.17, ry * 0.11, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#b02a1e';
        ctx.beginPath(); ctx.arc(ex, ey, rx * 0.075, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#2b1a12';
        ctx.beginPath(); ctx.arc(ex, ey, rx * 0.035, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.strokeStyle = '#33473d'; ctx.lineWidth = 8; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(ex, ey - ry * 0.05, rx * 0.16, Math.PI * 0.15, Math.PI * 0.85);
        ctx.stroke();
        var lid = Math.min(1, wake / 20);
        ctx.strokeStyle = 'rgba(51,71,61,0.65)'; ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(ex - rx * 0.16, ey + ry * 0.04);
        ctx.quadraticCurveTo(ex, ey + ry * (0.1 - lid * 0.09), ex + rx * 0.16, ey + ry * 0.04);
        ctx.stroke();
      }
    });
    // Headdress arcs carved across the crown.
    ctx.strokeStyle = 'rgba(45,70,58,0.5)'; ctx.lineWidth = 5;
    [0.86, 0.72].forEach(function (k) {
      ctx.beginPath();
      ctx.ellipse(cx, cy - ry * 0.28, rx * k, ry * 0.62, 0, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
    });
    // Nose and mouth.
    ctx.fillStyle = '#718a7d';
    ctx.beginPath();
    ctx.moveTo(cx - 16, cy + ry * 0.02); ctx.lineTo(cx + 16, cy + ry * 0.02);
    ctx.lineTo(cx + 30, cy + ry * 0.34); ctx.lineTo(cx - 30, cy + ry * 0.34);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(40,60,50,0.65)'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#33473d';
    ctx.beginPath(); ctx.arc(cx - 14, cy + ry * 0.3, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 14, cy + ry * 0.3, 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#33473d'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath();
    if (awake) { ctx.arc(cx, cy + ry * 0.62, rx * 0.2, Math.PI * 1.08, Math.PI * 1.92); }
    else { ctx.moveTo(cx - rx * 0.2, cy + ry * 0.6); ctx.quadraticCurveTo(cx, cy + ry * 0.66, cx + rx * 0.2, cy + ry * 0.6); }
    ctx.stroke();
    // Crack lines.
    ctx.strokeStyle = 'rgba(40,60,50,0.45)'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx + rx * 0.6, cy - ry * 0.85); ctx.lineTo(cx + rx * 0.5, cy - ry * 0.55);
    ctx.lineTo(cx + rx * 0.66, cy - ry * 0.35); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - rx * 0.75, cy + ry * 0.1); ctx.lineTo(cx - rx * 0.6, cy + ry * 0.3); ctx.stroke();
  }

  function bell(ctx, cx, topY, w, h, gold) {
    // The hero: a giant bronze bell, carved rings, red ribbons, hatch shadow.
    var left = cx - w / 2, right = cx + w / 2, rimY = topY + h;
    // Hanging beam and crown.
    ctx.fillStyle = '#5d3a1e';
    rr(ctx, cx - w * 0.44, topY - 36, w * 0.88, 30, 10); ctx.fill();
    ctx.fillStyle = '#7a4c26';
    rr(ctx, cx - w * 0.44, topY - 36, w * 0.88, 11, 6); ctx.fill();
    ctx.strokeStyle = '#8a5426'; ctx.lineWidth = 15;
    ctx.beginPath(); ctx.arc(cx, topY - 2, 34, Math.PI, 0); ctx.stroke();
    // Body path: narrow crown, shoulders curving out to a flared rim.
    function bodyPath() {
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.15, topY + 8);
      ctx.bezierCurveTo(left + w * 0.16, topY + h * 0.06, left + w * 0.07, topY + h * 0.34, left + w * 0.035, topY + h * 0.68);
      ctx.bezierCurveTo(left + w * 0.015, topY + h * 0.86, left - 4, rimY - h * 0.09, left, rimY - h * 0.02);
      ctx.quadraticCurveTo(left, rimY, left + w * 0.05, rimY);
      ctx.lineTo(right - w * 0.05, rimY);
      ctx.quadraticCurveTo(right, rimY, right, rimY - h * 0.02);
      ctx.bezierCurveTo(right + 4, rimY - h * 0.09, right - w * 0.015, topY + h * 0.86, right - w * 0.035, topY + h * 0.68);
      ctx.bezierCurveTo(right - w * 0.07, topY + h * 0.34, right - w * 0.16, topY + h * 0.06, cx + w * 0.15, topY + 8);
      ctx.quadraticCurveTo(cx, topY - h * 0.06, cx - w * 0.15, topY + 8);
      ctx.closePath();
    }
    var grad = ctx.createLinearGradient(left, topY, right, rimY);
    if (gold) {
      grad.addColorStop(0, '#f6d67c'); grad.addColorStop(0.4, '#e8b13c');
      grad.addColorStop(0.75, '#c98f22'); grad.addColorStop(1, '#9a6a16');
    } else {
      grad.addColorStop(0, '#e8b06a'); grad.addColorStop(0.38, '#c9823e');
      grad.addColorStop(0.72, '#a8642c'); grad.addColorStop(1, '#7e4a20');
    }
    bodyPath(); ctx.fillStyle = grad; ctx.fill();
    ctx.strokeStyle = 'rgba(90,50,18,0.8)'; ctx.lineWidth = 5; ctx.stroke();
    // Highlight column on the lit (left) side.
    ctx.save(); bodyPath(); ctx.clip();
    var hi = ctx.createLinearGradient(left, 0, cx, 0);
    hi.addColorStop(0, 'rgba(255,240,200,0.55)'); hi.addColorStop(1, 'rgba(255,240,200,0)');
    ctx.fillStyle = hi; ctx.fillRect(left, topY, w * 0.52, h);
    // Hatch shading on the shadow (right) side.
    ctx.strokeStyle = 'rgba(80,42,14,0.35)'; ctx.lineWidth = 3;
    for (var i = 0; i < 26; i++) {
      var hx = cx + w * 0.16 + i * (w * 0.014);
      ctx.beginPath();
      ctx.moveTo(hx, topY + h * 0.16 + (i % 5) * 8);
      ctx.lineTo(hx + 34, rimY - h * 0.14);
      ctx.stroke();
    }
    // Carved horizontal rings.
    ctx.strokeStyle = 'rgba(96,54,20,0.75)';
    [0.2, 0.34, 0.62, 0.76].forEach(function (k, idx) {
      ctx.lineWidth = idx % 2 ? 5 : 8;
      ctx.beginPath();
      ctx.ellipse(cx, topY + h * k, w * (0.34 + k * 0.17), h * 0.055, 0, Math.PI * 0.06, Math.PI * 0.94);
      ctx.stroke();
    });
    // Stud bosses in two rows.
    ctx.fillStyle = 'rgba(110,62,22,0.9)';
    [0.44, 0.56].forEach(function (k) {
      for (var j = -4; j <= 4; j++) {
        ctx.beginPath();
        ctx.arc(cx + j * w * 0.095, topY + h * k + Math.abs(j) * 5, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,230,180,0.8)';
        ctx.beginPath(); ctx.arc(cx + j * w * 0.095 - 3, topY + h * k + Math.abs(j) * 5 - 3, 3.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(110,62,22,0.9)';
      }
    });
    ctx.restore();
    // Rim band.
    ctx.fillStyle = gold ? '#a8781a' : '#8a5426';
    rr(ctx, left - 4, rimY - h * 0.13, w + 8, h * 0.13, 12); ctx.fill();
    ctx.fillStyle = 'rgba(255,236,190,0.85)';
    rr(ctx, left - 4, rimY - h * 0.13, w + 8, 8, 4); ctx.fill();
    // Clapper.
    ctx.strokeStyle = '#5d3a1e'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(cx, rimY - 6); ctx.lineTo(cx, rimY + 26); ctx.stroke();
    ctx.fillStyle = '#6e421c';
    ctx.beginPath(); ctx.arc(cx, rimY + 38, 19, 0, Math.PI * 2); ctx.fill();
    // Red ribbons tied along the rim, fluttering right (wind from the sun side).
    for (var rIdx = 0; rIdx < 6; rIdx++) {
      var rx2 = left + w * (0.12 + rIdx * 0.15);
      ctx.fillStyle = rIdx % 2 ? '#c0392b' : '#d94f30';
      ctx.beginPath();
      ctx.moveTo(rx2, rimY - h * 0.1);
      ctx.quadraticCurveTo(rx2 + 30, rimY + 6, rx2 + 52, rimY - 4);
      ctx.quadraticCurveTo(rx2 + 30, rimY + 22, rx2 + 6, rimY + 26);
      ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.arc(rx2 + 4, rimY - h * 0.08, 7, 0, Math.PI * 2); ctx.fill();
    }
    return { left: left, right: right, rimY: rimY, cx: cx, topY: topY, w: w, h: h };
  }

  function mai(ctx, x, y, scale, running) {
    // Mai, 10, red festival sash, hanging on the rope with both hands.
    ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
    ctx.lineCap = 'round';
    // Legs swinging.
    ctx.strokeStyle = '#37474f'; ctx.lineWidth = 13;
    ctx.beginPath(); ctx.moveTo(0, 58); ctx.lineTo(running ? -34 : -20, running ? 92 : 104); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 58); ctx.lineTo(running ? 30 : 24, running ? 78 : 98); ctx.stroke();
    // Shoes.
    ctx.fillStyle = '#c0392b';
    ctx.beginPath(); ctx.ellipse(running ? -38 : -24, running ? 94 : 108, 11, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(running ? 34 : 28, running ? 80 : 102, 11, 7, 0, 0, Math.PI * 2); ctx.fill();
    // Dress and sash.
    ctx.fillStyle = '#fdf3e0';
    ctx.beginPath();
    ctx.moveTo(-24, -6); ctx.lineTo(24, -6); ctx.lineTo(32, 62); ctx.lineTo(-32, 62);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(120,80,40,0.6)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#c0392b';
    ctx.beginPath();
    ctx.moveTo(-26, 8); ctx.lineTo(26, -14); ctx.lineTo(28, 2); ctx.lineTo(-24, 26);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(14, 4); ctx.quadraticCurveTo(52, 16, 58, 44);
    ctx.quadraticCurveTo(38, 40, 18, 22); ctx.closePath(); ctx.fill();
    // Arms up gripping the rope.
    ctx.strokeStyle = '#f2c094'; ctx.lineWidth = 12;
    ctx.beginPath(); ctx.moveTo(-16, -2); ctx.lineTo(-7, -62); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(16, -2); ctx.lineTo(8, -74); ctx.stroke();
    ctx.fillStyle = '#f2c094';
    ctx.beginPath(); ctx.arc(-7, -64, 8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(8, -76, 8, 0, Math.PI * 2); ctx.fill();
    // Head, hair bun, determined face looking up at the bell.
    ctx.fillStyle = '#f7cfa5';
    ctx.beginPath(); ctx.arc(0, -34, 24, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2b1a12';
    ctx.beginPath(); ctx.arc(0, -44, 24, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
    ctx.beginPath(); ctx.arc(16, -58, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c0392b';
    ctx.beginPath(); ctx.arc(16, -58, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2b1a12';
    ctx.beginPath(); ctx.arc(-8, -36, 3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(9, -36, 3, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a4b2a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(1, -24, 7, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
    ctx.fillStyle = 'rgba(217,79,48,0.45)';
    ctx.beginPath(); ctx.arc(-15, -27, 6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(16, -27, 6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function baTu(ctx, x, y, scale) {
    // Grandmother Ba Tu holding the ladder, indigo robe, grey bun.
    ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
    ctx.lineCap = 'round';
    // Ladder she steadies.
    ctx.strokeStyle = '#7a4c26'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(-58, 108); ctx.lineTo(-30, -118); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-14, 108); ctx.lineTo(14, -118); ctx.stroke();
    ctx.lineWidth = 7;
    for (var i = 0; i < 6; i++) {
      var ly = 78 - i * 36, lx = -52 + i * 5;
      ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + 44, ly); ctx.stroke();
    }
    // Robe.
    ctx.fillStyle = '#2e4a7a';
    ctx.beginPath();
    ctx.moveTo(-26, -8); ctx.lineTo(26, -8); ctx.lineTo(36, 108); ctx.lineTo(-36, 108);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fdf3e0';
    ctx.beginPath(); ctx.moveTo(-12, -8); ctx.lineTo(12, -8); ctx.lineTo(0, 22); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d4a017'; ctx.fillRect(-28, 34, 56, 9);
    // Arms: one on the ladder, one raised cheering.
    ctx.strokeStyle = '#2e4a7a'; ctx.lineWidth = 14;
    ctx.beginPath(); ctx.moveTo(-20, 2); ctx.lineTo(-46, -34); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(20, 2); ctx.lineTo(48, -44); ctx.stroke();
    ctx.fillStyle = '#eebd8f';
    ctx.beginPath(); ctx.arc(-48, -38, 8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(50, -48, 8, 0, Math.PI * 2); ctx.fill();
    // Head.
    ctx.fillStyle = '#f2c094';
    ctx.beginPath(); ctx.arc(0, -36, 23, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#cfd4d1';
    ctx.beginPath(); ctx.arc(0, -47, 23, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
    ctx.beginPath(); ctx.arc(-18, -60, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2b1a12';
    ctx.beginPath(); ctx.arc(-8, -38, 3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(9, -38, 3, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a4b2a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(1, -27, 8, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke();
    ctx.restore();
  }

  function grain(ctx, W, H, seed) {
    // Paper grain: deterministic speckle, hand-drawn feel over flat fills.
    var s = seed || 12345;
    function rnd() { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }
    ctx.fillStyle = 'rgba(120,70,30,0.07)';
    for (var i = 0; i < 900; i++) {
      ctx.fillRect(rnd() * W, rnd() * H, 2, 2);
    }
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    for (var j = 0; j < 500; j++) {
      ctx.fillRect(rnd() * W, rnd() * H, 2, 2);
    }
  }

  function rope(ctx, x, y1, y2, color) {
    ctx.strokeStyle = color; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x, y2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,244,220,0.7)'; ctx.lineWidth = 2;
    for (var y = y1 + 8; y < y2 - 4; y += 16) {
      ctx.beginPath(); ctx.moveTo(x - 4, y); ctx.lineTo(x + 4, y + 7); ctx.stroke();
    }
  }

  g.ROR_ART = {
    rr: rr, sky: sky, rooftops: rooftops, bannerPole: bannerPole,
    guardian: guardian, bell: bell, mai: mai, baTu: baTu, grain: grain, rope: rope
  };
})(globalThis);
