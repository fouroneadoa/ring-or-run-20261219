// RING OR RUN - boot, game flow, and generated WebAudio sound (bell toll,
// muffled thud, run footsteps, win chime). No network, no assets: every
// sound is synthesized, every frame is drawn by render.js from engine state.
// Screenshot scenes: ?shot=cover|gallery|boss|trophy renders that exact state.
(function () {
  'use strict';
  var E = window.ROR_ENGINE, R = window.ROR_RENDER, SCENES = window.ROR_SCENES;
  var canvas = document.getElementById('game');
  var status = document.getElementById('status');
  var ctx = canvas.getContext('2d');

  var params = new URLSearchParams(window.location.search);
  var shot = params.get('shot');
  var state, ui = { screen: 'play', selected: 0, lane: 'dawn', muted: false, message: '' };

  if (shot && SCENES[shot]) {
    state = SCENES[shot]();
    ui.screen = shot === 'cover' ? 'play' : shot;
  } else {
    state = SCENES.gallery();
    ui.screen = 'gallery';
  }

  // ---- generated sound -------------------------------------------------
  var audio = null;
  function ensureAudio() {
    if (!audio && !ui.muted) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audio = new AC();
    }
    if (audio && audio.state === 'suspended') audio.resume();
    return audio;
  }
  function tone(freq, start, dur, gain, type) {
    var ac = ensureAudio();
    if (!ac) return;
    var osc = ac.createOscillator(), amp = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = freq;
    var t = ac.currentTime + start;
    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.exponentialRampToValueAtTime(gain, t + 0.02);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp); amp.connect(ac.destination);
    osc.start(t); osc.stop(t + dur + 0.05);
  }
  function sound(name) {
    if (ui.muted) return;
    if (name === 'ring') { tone(196, 0, 1.4, 0.22); tone(294, 0, 1.0, 0.12); tone(392, 0, 0.7, 0.07); }
    else if (name === 'chime') { tone(587, 0, 0.8, 0.14); tone(880, 0.05, 0.6, 0.08); }
    else if (name === 'muffle') { tone(98, 0, 0.35, 0.2, 'triangle'); }
    else if (name === 'knot') { tone(440, 0, 0.18, 0.1, 'triangle'); tone(554, 0.09, 0.22, 0.1, 'triangle'); }
    else if (name === 'run') { [262, 330, 392, 523].forEach(function (f, i) { tone(f, i * 0.09, 0.25, 0.1, 'triangle'); }); }
    else if (name === 'wake') { tone(82, 0, 1.2, 0.28, 'sawtooth'); tone(87, 0.1, 1.1, 0.2, 'sawtooth'); }
    else if (name === 'win') { [392, 494, 587, 784].forEach(function (f, i) { tone(f, i * 0.14, 0.9, 0.14); }); }
  }

  // ---- flow ------------------------------------------------------------
  function announce() {
    status.textContent = 'Resonance ' + state.resonance + ' of 100. Wake ' + state.wake +
      ' of 20. Festival ' + state.festival + ' of 24. ' + (state.log[state.log.length - 1] || '');
  }
  function draw() {
    R.draw(ctx, state, ui);
    announce();
  }
  function afterAction(result, soundName) {
    if (result && result.ok === false) {
      ui.message = result.why === 'no cloth' ? 'No cloth left - tie a Ribbon Knot first!' : 'That move is not open.';
      sound('muffle');
    } else {
      ui.message = state.log[state.log.length - 1] || '';
      sound(state.phase === 'lost' ? 'wake' : state.phase === 'won' ? 'win' : soundName);
      if (state.phase === 'won') ui.screen = 'trophy';
      ui.selected = Math.min(ui.selected, Math.max(0, state.hand.length - 1));
    }
    draw();
  }

  var game = {
    selectCard: function (idx) {
      if (idx < state.hand.length) { ui.selected = idx; ui.message = ''; draw(); }
    },
    playOnLane: function (laneId) {
      if (ui.screen === 'gallery') { game.confirm(); return; }
      ui.lane = laneId;
      var card = state.hand[ui.selected];
      afterAction(E.playCard(state, ui.selected, laneId), card ? card.type : 'ring');
    },
    ringBest: function () {
      var idx = state.hand.findIndex(function (c) { return c.name === 'Great Toll'; });
      if (idx < 0) idx = state.hand.findIndex(function (c) { return c.type === 'ring' || c.type === 'chime'; });
      if (idx >= 0) { ui.selected = idx; game.playOnLane('dawn'); }
    },
    muffleBest: function () {
      var idx = state.hand.findIndex(function (c) { return c.type === 'muffle'; });
      if (idx >= 0) { ui.selected = idx; game.playOnLane('dawn'); }
      else { ui.message = 'No muffle card in hand.'; draw(); }
    },
    runNow: function () {
      if (ui.screen === 'gallery') { game.confirm(); return; }
      afterAction(E.runAway(state, 'dawn'), 'run');
    },
    toggleGallery: function () {
      ui.screen = ui.screen === 'gallery' ? 'play' : 'gallery';
      if (ui.screen === 'gallery' && state.phase !== 'title') {
        // Keep the live state; the gallery is a view over the collection.
      }
      draw();
    },
    toggleMute: function () { ui.muted = !ui.muted; draw(); },
    confirm: function () {
      if (ui.screen === 'gallery' || state.phase !== 'play') {
        state = E.newGame(7 + Math.floor(Math.random() * 0)); // deterministic opening
        ui.screen = 'play'; ui.selected = 0; ui.message = 'Festival 1: First Bell. Ring, muffle, or run.';
        sound('chime');
      }
      draw();
    }
  };

  function resize() {
    var scale = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
    canvas.width = 1280; canvas.height = 800;
    canvas.style.width = Math.floor(1280 * scale) + 'px';
    canvas.style.height = Math.floor(800 * scale) + 'px';
  }
  window.addEventListener('resize', function () { resize(); draw(); });
  window.ROR_INPUT.bind(canvas, game);
  resize();
  draw();
})();
