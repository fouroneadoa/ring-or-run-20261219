// RING OR RUN - rendering. One giant bell, huge type, at most four panels
// (intent, the 1/2/3 decision, the rope strip, the footer). Everything else
// lives on objects: Wake on the Guardian's forehead band, Resonance on the
// bell-rim banner, piles in the footer. All numbers come from engine state.
(function (g) {
  'use strict';
  var DATA = g.ROR_DATA, E = g.ROR_ENGINE, A = g.ROR_ART;
  var W = 1280, H = 800;
  var INK = '#3a2415', CREAM = '#fff8e8', RED = '#c0392b', TEAL = '#148f77', GOLD = '#d4a017';

  var LAYOUT = {
    hand: [], lanes: [], decisions: [],
    handY: 592, cardW: 146, cardH: 160, cardX0: 40, cardGap: 10,
    laneY: 514, laneH: 64, decisionX: 828, decisionY: 522, decisionW: 432
  };
  for (var i = 0; i < 5; i++) {
    LAYOUT.hand.push({ x: LAYOUT.cardX0 + i * (LAYOUT.cardW + LAYOUT.cardGap), y: LAYOUT.handY, w: LAYOUT.cardW, h: LAYOUT.cardH });
  }
  DATA.LANES.forEach(function (lane, idx) {
    LAYOUT.lanes.push({ id: lane.id, x: 40 + idx * 260, y: LAYOUT.laneY, w: 250, h: LAYOUT.laneH });
  });
  for (var d = 0; d < 3; d++) {
    LAYOUT.decisions.push({ x: LAYOUT.decisionX + 14, y: LAYOUT.decisionY + 44 + d * 62, w: LAYOUT.decisionW - 28, h: 56 });
  }

  function txt(ctx, str, x, y, size, color, align, weight) {
    ctx.font = (weight || '700') + ' ' + size + 'px Georgia, "Times New Roman", serif';
    ctx.fillStyle = color || INK;
    ctx.textAlign = align || 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y);
  }
  function wrap(ctx, str, x, y, maxW, size, color, align, lineH, weight) {
    ctx.font = (weight || '700') + ' ' + size + 'px Georgia, serif';
    var words = str.split(' '), lines = [], line = '';
    words.forEach(function (word) {
      var trial = line ? line + ' ' + word : word;
      if (ctx.measureText(trial).width > maxW && line) { lines.push(line); line = word; }
      else line = trial;
    });
    if (line) lines.push(line);
    lines.forEach(function (l, idx) { txt(ctx, l, x, y + idx * (lineH || size * 1.25), size, color, align, weight); });
    return lines.length;
  }
  function panel(ctx, x, y, w, h, fill) {
    ctx.fillStyle = 'rgba(90,50,18,0.35)';
    A.rr(ctx, x + 5, y + 6, w, h, 16); ctx.fill();
    ctx.fillStyle = fill || CREAM;
    A.rr(ctx, x, y, w, h, 16); ctx.fill();
    ctx.strokeStyle = '#8a5426'; ctx.lineWidth = 3; ctx.stroke();
  }

  function cardFace(ctx, card, x, y, w, h, opts) {
    opts = opts || {};
    ctx.fillStyle = 'rgba(90,50,18,0.35)';
    A.rr(ctx, x + 4, y + 5, w, h, 14); ctx.fill();
    ctx.fillStyle = opts.selected ? '#fff2cf' : CREAM;
    A.rr(ctx, x, y, w, h, 14); ctx.fill();
    ctx.strokeStyle = opts.selected ? RED : '#8a5426';
    ctx.lineWidth = opts.selected ? 6 : 3; ctx.stroke();
    ctx.fillStyle = card.color;
    A.rr(ctx, x + 6, y + 6, w - 12, h * 0.3, 10); ctx.fill();
    // Type icon in the band: bell, chime triangle, muffle waves, knot cross.
    if (!opts.mini) {
    ctx.strokeStyle = '#fff8e8'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    var ix = x + 20, iy = y + h * 0.15;
    if (card.type === 'ring') {
      ctx.beginPath(); ctx.arc(ix, iy + 2, 8, Math.PI, 0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(ix - 10, iy + 8); ctx.lineTo(ix + 10, iy + 8); ctx.stroke();
    } else if (card.type === 'chime') {
      ctx.beginPath(); ctx.moveTo(ix, iy - 9); ctx.lineTo(ix + 9, iy + 8); ctx.lineTo(ix - 9, iy + 8); ctx.closePath(); ctx.stroke();
    } else if (card.type === 'muffle') {
      [-6, 0, 6].forEach(function (o) {
        ctx.beginPath(); ctx.moveTo(ix - 9, iy + o);
        ctx.quadraticCurveTo(ix, iy + o - 5, ix + 9, iy + o); ctx.stroke();
      });
    } else {
      ctx.beginPath(); ctx.moveTo(ix - 8, iy - 8); ctx.lineTo(ix + 8, iy + 8); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(ix + 8, iy - 8); ctx.lineTo(ix - 8, iy + 8); ctx.stroke();
    }
    }
    if (opts.mini) {
      wrap(ctx, card.name.toUpperCase(), x + w / 2, y + h * 0.11, w - 10, 9.5, '#fff8e8', 'center', 11);
    } else {
      wrap(ctx, card.name.toUpperCase(), x + w / 2 + 8, y + h * 0.13, w - 44,
        Math.max(14, w * 0.115), '#fff8e8', 'center', w * 0.13);
    }
    var big = card.type === 'muffle' ? '-' + card.value : '' + card.value;
    txt(ctx, big, x + w / 2, y + h * 0.54, h * 0.34, INK, 'center', '900');
    var sub = opts.mini
      ? card.type.toUpperCase() + (card.noise ? ' ' + card.noise : '')
      : card.type === 'ring' ? 'RING - noise ' + card.noise
      : card.type === 'chime' ? 'CHIME - noise ' + card.noise
      : card.type === 'muffle' ? 'MUFFLE - 1 cloth'
      : 'KNOT - draw ' + card.value;
    txt(ctx, sub, x + w / 2, y + h * 0.76, opts.mini ? 10.5 : Math.max(13, w * 0.105), '#6b4423', 'center');
    if (opts.badge) {
      ctx.fillStyle = RED;
      A.rr(ctx, x + w * 0.16, y + h * 0.9 - 13, w * 0.68, 26, 13); ctx.fill();
      txt(ctx, opts.badge, x + w / 2, y + h * 0.9, 16, '#fff8e8', 'center', '900');
    }
    if (opts.key) {
      ctx.fillStyle = '#fff8e8';
      ctx.beginPath(); ctx.arc(x + w - 16, y + 16, 12, 0, Math.PI * 2); ctx.fill();
      txt(ctx, opts.key, x + w - 16, y + 17, 15, INK, 'center', '900');
    }
  }

  function headline(ctx, main, sub) {
    ctx.fillStyle = 'rgba(58,36,21,0.92)';
    A.rr(ctx, 24, 12, W - 48, 92, 18); ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.stroke();
    txt(ctx, main, W / 2, 46, 50, '#ffe9b0', 'center', '900');
    txt(ctx, sub, W / 2, 86, 22, '#fff8e8', 'center');
  }

  function piles(ctx, state) {
    var items = [
      ['DECK', state.deck.length, '#2e4a7a'],
      ['DISCARD', state.discard.length, '#7d3c98'],
      ['CLOTH', state.cloth, TEAL]
    ];
    items.forEach(function (it, idx) {
      var x = 36 + idx * 188;
      for (var k = 2; k >= 0; k--) {
        ctx.fillStyle = k === 0 ? it[2] : 'rgba(255,248,232,0.9)';
        A.rr(ctx, x + k * 4, 758 - k * 4, 44, 34, 6); ctx.fill();
        ctx.strokeStyle = '#8a5426'; ctx.lineWidth = 2; ctx.stroke();
      }
      txt(ctx, it[0] + ' ' + it[1], x + 56, 776, 20, INK, 'left', '900');
    });
  }

  function footer(ctx, state, ui, rightText) {
    ctx.fillStyle = 'rgba(255,243,214,0.92)';
    ctx.fillRect(0, 750, W, 50);
    piles(ctx, state);
    txt(ctx, rightText, W - 28, 776, 19, INK, 'right');
    if (ui && ui.muted) txt(ctx, 'SOUND OFF (M)', W - 28, 738, 16, RED, 'right', '900');
  }

  function laneStrip(ctx, state, ui) {
    DATA.LANES.forEach(function (lane, idx) {
      var r = LAYOUT.lanes[idx], s = state.lanes[lane.id];
      panel(ctx, r.x, r.y, r.w, r.h, ui && ui.lane === lane.id ? '#fff2cf' : CREAM);
      ctx.fillStyle = lane.color;
      A.rr(ctx, r.x + 8, r.y + 8, 14, r.h - 16, 7); ctx.fill();
      txt(ctx, lane.name + ' ' + s.you + '-' + s.guard, r.x + 32, r.y + 22, 20, INK, 'left', '900');
      txt(ctx, lane.rule + '  [' + lane.key + ']', r.x + 32, r.y + 47, 16, '#6b4423', 'left');
    });
  }

  function decisionPanel(ctx, state, ui) {
    var x = LAYOUT.decisionX, y = LAYOUT.decisionY, w = LAYOUT.decisionW;
    panel(ctx, x, y, w, 228);
    txt(ctx, 'CHOOSE: RING, MUFFLE, OR RUN', x + w / 2, y + 23, 23, RED, 'center', '900');
    var toll = state.hand.filter(function (c) { return c.name === 'Great Toll'; })[0] || state.hand[0];
    var clothCard = state.hand.filter(function (c) { return c.type === 'muffle'; })[0];
    var fr = E.forecastRing(state, toll, 'dawn');
    var rows = [
      { n: '1 RING', color: RED, lines: [
        toll.name + ' ' + toll.value + ': Resonance ' + fr.resonanceFrom + ' -> ' + fr.resonanceTo,
        'Wake ' + fr.wakeFrom + ' -> ' + fr.wakeTo + ' (noise +' + fr.noise + ')' +
          (fr.wakes ? ' - HE WAKES!' : ' - wakes at 20 next toll')
      ] },
      { n: '2 MUFFLE', color: TEAL, lines: clothCard ? (function () {
          var fm = E.forecastMuffle(state, clothCard, 'dawn');
          return [
            clothCard.name + ': Wake ' + fm.wakeFrom + ' -> ' + fm.wakeTo,
            fm.canPay ? 'Cloth ' + fm.clothFrom + ' -> ' + fm.clothTo + ', Resonance stays ' + fm.resonance
                      : 'No cloth left! Resonance stays ' + fm.resonance
          ];
        })() : ['No muffle card in hand', 'Resonance stays ' + state.resonance] },
      { n: '3 RUN', color: GOLD, lines: (function () {
          var fb = E.forecastRun(state, 'dawn');
          return ['Bank ' + fb.bank + ' now, festival ends', 'Score ' + fb.bank + ' (goal ' + fb.goal + ')'];
        })() }
    ];
    rows.forEach(function (row, idx) {
      var r = LAYOUT.decisions[idx];
      ctx.fillStyle = idx === 0 ? '#fdeceb' : idx === 1 ? '#e6f4f0' : '#fdf6e0';
      A.rr(ctx, r.x, r.y, r.w, r.h, 12); ctx.fill();
      ctx.strokeStyle = row.color; ctx.lineWidth = 3; ctx.stroke();
      txt(ctx, row.n + ' - ' + row.lines[0], r.x + 16, r.y + 17, 18.5, INK, 'left', '900');
      txt(ctx, row.lines[1], r.x + 16, r.y + 40, 17, '#6b4423', 'left');
    });
  }

  function intentPanel(ctx, state) {
    var intent = E.guardianIntent(state);
    var toll = state.hand.filter(function (c) { return c.name === 'Great Toll'; })[0] || state.hand[0];
    var fr = E.forecastRing(state, toll, 'dawn');
    panel(ctx, 786, 430, 474, 82, '#fff2cf');
    txt(ctx, 'THE GUARDIAN STIRS: Wake ' + fr.wakeFrom + ' -> ' + fr.wakeTo + ' if you ring',
      806, 453, 19, RED, 'left', '900');
    var coveredName = intent.covered
      ? intent.covered.charAt(0).toUpperCase() + intent.covered.slice(1) : null;
    txt(ctx, coveredName
      ? 'READS YOU: you rang twice, so he covers the ' + coveredName + ' Rope'
      : 'READS YOU: he dreams of quiet. Ring and he stirs',
      806, 483, 18, INK, 'left');
  }

  function stage(ctx, state, ui, mood) {
    A.sky(ctx, W, H, mood);
    A.rooftops(ctx, W, 520);
    A.bannerPole(ctx, 26, 118, 400, false);
    A.bannerPole(ctx, 1256, 118, 400, true);
    var awake = mood === 'boss' || state.phase === 'lost';
    A.guardian(ctx, 985, 352, 238, 218, awake, state.wake);
    // Wake huge on the forehead band.
    ctx.fillStyle = awake ? RED : '#33473d';
    A.rr(ctx, 776, 182, 304, 58, 16); ctx.fill();
    ctx.strokeStyle = '#ffe9b0'; ctx.lineWidth = 3; ctx.stroke();
    txt(ctx, 'WAKE ' + state.wake + ' / ' + DATA.WAKE_MAX, 928, 212, 42, '#fff8e8', 'center', '900');
    // Guardian's hand, top right, values readable.
    txt(ctx, "GUARDIAN'S HAND", 1176, 118, 15, INK, 'center', '900');
    state.guardianHand.forEach(function (card, idx) {
      cardFace(ctx, card, 1094 + idx * 58, 130, 54, 80, { mini: true });
    });
    // The giant bell: 710px wide, over 55% of the frame.
    var bell = A.bell(ctx, 392, 178, 710, 332, mood === 'trophy');
    // Resonance on the rim banner.
    ctx.fillStyle = RED;
    A.rr(ctx, 392 - 225, 452, 450, 54, 16); ctx.fill();
    ctx.strokeStyle = '#ffe9b0'; ctx.lineWidth = 3; ctx.stroke();
    txt(ctx, 'RESONANCE ' + state.resonance + ' / ' + DATA.GOAL, 392, 480, 40, '#fff8e8', 'center', '900');
    // Dawn rope with Mai hanging on it; Ba Tu steadies the ladder.
    A.rope(ctx, 662, 150, 548, RED);
    A.mai(ctx, 654, 372, 1.02, mood === 'boss');
    A.baTu(ctx, 748, 448, 0.92);
    // Speech bubble: the human moment.
    panel(ctx, 432, 112, 342, 54);
    ctx.fillStyle = CREAM;
    ctx.beginPath(); ctx.moveTo(700, 166); ctx.lineTo(736, 196); ctx.lineTo(668, 166); ctx.closePath(); ctx.fill();
    txt(ctx, mood === 'boss' ? '"Run, Mai! Run now!"' : '"One more toll, Mai - then we run."',
      603, 140, 19, INK, 'center', '900');
    return bell;
  }

  function drawPlay(ctx, state, ui, mood) {
    stage(ctx, state, ui, mood);
    var toll = state.hand.filter(function (c) { return c.name === 'Great Toll'; })[0] || state.hand[0];
    var fr = E.forecastRing(state, toll, 'dawn');
    if (mood === 'boss') {
      headline(ctx,
        'WAKE ' + fr.wakeFrom + ' + ' + fr.noise + ' = ' + fr.wakeTo + ' - OVER ' + DATA.WAKE_MAX + ': HE WAKES',
        'FINAL FESTIVAL 24 OF 24 - BANK HALVED ' + state.resonance + ' -> ' + Math.floor(state.resonance / 2) + ' IF YOU RING');
    } else {
      headline(ctx,
        'TOLL ' + fr.toll + ' + ECHO ' + fr.echo + ' = ' + fr.laneTotal + ' > GUARDIAN ' + fr.guardLane,
        'THE BELL RINGS +' + fr.laneTotal + ' ON THE DAWN ROPE - FESTIVAL ' + state.festival +
          ' OF 24: ' + DATA.FESTIVALS[state.festival - 1].toUpperCase());
    }
    intentPanel(ctx, state);
    laneStrip(ctx, state, ui);
    decisionPanel(ctx, state, ui);
    state.hand.forEach(function (card, idx) {
      var r = LAYOUT.hand[idx];
      cardFace(ctx, card, r.x, r.y, r.w, r.h, {
        selected: ui && ui.selected === idx,
        key: '' + (idx + 1),
        badge: card.name === 'Great Toll' ? 'RING = +' + fr.laneTotal : null
      });
    });
    if (mood === 'boss') {
      // The real loss state, inset over the bell.
      panel(ctx, 46, 288, 410, 168, '#3a2415');
      txt(ctx, 'THE GUARDIAN WAKES', 251, 326, 32, '#ffe9b0', 'center', '900');
      txt(ctx, 'Bank halved ' + state.resonance + ' -> ' + Math.floor(state.resonance / 2),
        248, 372, 27, '#fff8e8', 'center', '900');
      txt(ctx, 'or RUN now and keep all ' + state.resonance + '.', 248, 408, 21, '#fff8e8', 'center');
      txt(ctx, 'Enter: ring again', 248, 436, 18, '#ffd98a', 'center');
    }
    if (ui && ui.message) {
      panel(ctx, 240, 540, 560, 42, '#fff2cf');
      txt(ctx, ui.message, 520, 562, 20, INK, 'center', '900');
    }
    footer(ctx, state, ui, 'Keys 1-5 card - Q/W/E rope - Space run - M mute');
    A.grain(ctx, W, H, 777);
  }

  function drawGallery(ctx, state, ui) {
    A.sky(ctx, W, H, 'cover');
    A.rooftops(ctx, W, 560);
    A.bannerPole(ctx, 26, 110, 430, false);
    A.bannerPole(ctx, 1256, 110, 430, true);
    // Title sign hung across the plaza gate.
    ctx.fillStyle = 'rgba(58,36,21,0.94)';
    A.rr(ctx, 290, 22, 700, 108, 20); ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 4; ctx.stroke();
    txt(ctx, 'RING OR RUN', 640, 66, 72, '#ffe9b0', 'center', '900');
    txt(ctx, 'Toll the festival bell - or muffle it before the Guardian wakes', 640, 112, 21, '#fff8e8', 'center');
    txt(ctx, DATA.KINDS.length + ' KINDS x ' + DATA.WEATHERS.length + ' FESTIVAL-WEATHERS = ' +
      DATA.CARD_COUNT.toLocaleString('en-US') + ' CARDS', 640, 162, 38, RED, 'center', '900');
    txt(ctx, 'Every turn Wake +4 toward 20. Ring for Resonance, muffle with cloth, or run and bank it.',
      640, 196, 21, INK, 'center');
    // All 80 kind tiles with names.
    DATA.KINDS.forEach(function (kind, idx) {
      var col = idx % 10, row = Math.floor(idx / 10);
      var x = 52 + col * 119, y = 218 + row * 50;
      ctx.fillStyle = CREAM;
      A.rr(ctx, x, y, 111, 44, 8); ctx.fill();
      ctx.strokeStyle = 'rgba(138,84,38,0.7)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = kind.color;
      ctx.beginPath(); ctx.arc(x + 13, y + 14, 7, 0, Math.PI * 2); ctx.fill();
      txt(ctx, '' + kind.value, x + 13, y + 34, 16, INK, 'center', '900');
      wrap(ctx, kind.name, x + 25, y + 13, 82, 12.5, INK, 'left', 14, '700');
    });
    // The 24-festival route.
    txt(ctx, '24 FESTIVALS: ' + DATA.FESTIVALS[0] + ' to ' + DATA.FESTIVALS[23] +
      '  -  80 BELL-RINGERS  -  48 RIBBONS', 640, 640, 24, INK, 'center', '900');
    for (var f = 0; f < 24; f++) {
      var fx = 92 + f * 47.5, fy = 682 + Math.sin(f * 0.9) * 12;
      ctx.fillStyle = f === 23 ? RED : TEAL;
      ctx.beginPath(); ctx.arc(fx, fy, f === 23 ? 13 : 9, 0, Math.PI * 2); ctx.fill();
      txt(ctx, '' + (f + 1), fx, fy + 1, 12, '#fff8e8', 'center', '900');
      if (f < 23) {
        ctx.strokeStyle = 'rgba(58,36,21,0.5)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(fx + 10, fy);
        ctx.lineTo(fx + 37.5, 682 + Math.sin((f + 1) * 0.9) * 12); ctx.stroke();
      }
    }
    txt(ctx, 'Mai rings. Ba Tu holds the ladder. The Guardian sleeps - for now.',
      640, 726, 21, '#6b4423', 'center');
    footer(ctx, state, ui, 'Press Enter to ring - G gallery - M mute');
    A.grain(ctx, W, H, 4242);
  }

  function drawTrophy(ctx, state, ui) {
    stage(ctx, state, ui, 'trophy');
    headline(ctx, 'RESONANCE ' + state.resonance + ' - THE BELL RINGS FREE',
      'ALL 24 FESTIVALS RUNG - CLOSEST WAKE ' + state.closestWake + ' / ' + DATA.WAKE_MAX + ' - MAI AND BA TU WIN');
    // Ribbon confetti over the bell only, never over text.
    var s = 999;
    function rnd() { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }
    var colors = [RED, GOLD, TEAL, '#7d3c98', '#d94f30'];
    for (var i = 0; i < 70; i++) {
      ctx.fillStyle = colors[i % colors.length];
      ctx.save();
      ctx.translate(60 + rnd() * 700, 130 + rnd() * 300);
      ctx.rotate(rnd() * Math.PI);
      ctx.fillRect(-11, -3, 22, 6);
      ctx.restore();
    }
    // Ledger panel: every line adds up, full addition shown.
    var led = E.ledger(state);
    panel(ctx, 820, 430, 440, 320);
    txt(ctx, 'FESTIVAL LEDGER', 1040, 462, 30, RED, 'center', '900');
    var lines = [
      ['Festivals ' + led.festivalCount + ' x 10', led.festivals],
      ['Resonance', led.resonance],
      ['Ribbons ' + led.ribbonCount + ' x 3', led.ribbons],
      ['Quiet bonus (' + state.quietTurns + ' muffles x 5)', led.quiet],
      ['Closest Wake ' + led.closestWake + ' / ' + DATA.WAKE_MAX, '']
    ];
    lines.forEach(function (line, idx) {
      var y = 504 + idx * 40;
      txt(ctx, line[0], 850, y, 23, INK, 'left');
      txt(ctx, '' + line[1], 1230, y, 25, INK, 'right', '900');
    });
    ctx.strokeStyle = GOLD; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(850, 700); ctx.lineTo(1230, 700); ctx.stroke();
    txt(ctx, led.line, 1040, 728, 27, RED, 'center', '900');
    laneStrip(ctx, state, ui);
    state.hand.forEach(function (card, idx) {
      var r = LAYOUT.hand[idx];
      cardFace(ctx, card, r.x, r.y, r.w, r.h, { key: '' + (idx + 1) });
    });
    footer(ctx, state, ui, 'Enter: ring again - G gallery - M mute');
    A.grain(ctx, W, H, 31337);
  }

  function drawEnd(ctx, state, ui) {
    drawPlay(ctx, state, ui, state.phase === 'lost' ? 'boss' : 'cover');
    panel(ctx, 340, 270, 600, 230, state.phase === 'won' ? '#fff2cf' : '#3a2415');
    var won = state.phase === 'won';
    txt(ctx, won ? 'THE BELL RINGS FREE' : 'THE GUARDIAN WAKES', 640, 326, 42,
      won ? RED : '#ffe9b0', 'center', '900');
    txt(ctx, won ? 'Resonance ' + state.resonance + ' - score ' + state.banked
      : 'Bank halved ' + state.resonance + ' -> ' + state.banked,
      640, 384, 28, won ? INK : '#fff8e8', 'center', '900');
    txt(ctx, 'Enter: ring again - G: gallery', 640, 442, 21, won ? '#6b4423' : '#ffd98a', 'center');
  }

  function draw(ctx, state, ui) {
    ui = ui || {};
    if (ui.screen === 'gallery' || state.phase === 'title') drawGallery(ctx, state, ui);
    else if (ui.screen === 'trophy' || state.phase === 'won') drawTrophy(ctx, state, ui);
    else if (ui.screen === 'boss') drawPlay(ctx, state, ui, 'boss');
    else if (state.phase === 'lost') drawEnd(ctx, state, ui);
    else drawPlay(ctx, state, ui, 'cover');
  }

  g.ROR_RENDER = { draw: draw, LAYOUT: LAYOUT, W: W, H: H };
})(globalThis);
