// RING OR RUN - input: mouse (click a card, then a rope or a decision row)
// and keyboard (1-5 select, Q/W/E play on a rope, Space run, G gallery,
// M mute, Enter start/restart). Pure hit-testing against render layout.
(function (g) {
  'use strict';
  var LAYOUT = g.ROR_RENDER.LAYOUT;

  function hit(rects, x, y) {
    for (var i = 0; i < rects.length; i++) {
      var r = rects[i];
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
    }
    return -1;
  }

  function bind(canvas, game) {
    canvas.addEventListener('pointerdown', function (ev) {
      var rect = canvas.getBoundingClientRect();
      var x = (ev.clientX - rect.left) * (1280 / rect.width);
      var y = (ev.clientY - rect.top) * (800 / rect.height);
      var cardIdx = hit(LAYOUT.hand, x, y);
      if (cardIdx >= 0) { game.selectCard(cardIdx); return; }
      var laneIdx = hit(LAYOUT.lanes, x, y);
      if (laneIdx >= 0) { game.playOnLane(LAYOUT.lanes[laneIdx].id); return; }
      var decisionIdx = hit(LAYOUT.decisions, x, y);
      if (decisionIdx === 0) game.ringBest();
      else if (decisionIdx === 1) game.muffleBest();
      else if (decisionIdx === 2) game.runNow();
    });

    window.addEventListener('keydown', function (ev) {
      var key = ev.key.toLowerCase();
      if (key >= '1' && key <= '5') game.selectCard(Number(key) - 1);
      else if (key === 'q') game.playOnLane('dawn');
      else if (key === 'w') game.playOnLane('river');
      else if (key === 'e') game.playOnLane('market');
      else if (key === ' ') { ev.preventDefault(); game.runNow(); }
      else if (key === 'g') game.toggleGallery();
      else if (key === 'm') game.toggleMute();
      else if (key === 'enter') game.confirm();
    });
  }

  g.ROR_INPUT = { bind: bind, hit: hit };
})(globalThis);
