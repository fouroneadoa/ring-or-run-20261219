// RING OR RUN - the four screenshot scenes. Each is a real engine state
// (a mid-campaign snapshot), and every printed number is recomputed from
// that state by engine forecasts, never typed into the art.
(function (g) {
  'use strict';
  var DATA = g.ROR_DATA || (typeof require !== 'undefined' ? require('./data.js') : null);
  var E = g.ROR_ENGINE || (typeof require !== 'undefined' ? require('./engine.js') : null);
  var K = E.kindByName;

  function piles(deckCount, discardCount, seed) {
    var all = E.buildDeck(seed);
    return { deck: all.slice(5, 5 + deckCount), discard: all.slice(5 + deckCount, 5 + deckCount + discardCount) };
  }

  // Cover: festival 7, Resonance 63, Wake 14, the priced decision on show.
  function coverScene() {
    var s = E.newGame(7);
    var p = piles(28, 7, 7);
    s.festival = 7; s.turn = 9; s.resonance = 63; s.wake = 14; s.cloth = 2;
    s.ribbonsTied = 3; s.closestWake = 14; s.festivalsDone = 6; s.quietTurns = 4;
    s.deck = p.deck; s.discard = p.discard;
    s.hand = [K('Great Toll'), K('Echo Chime'), K('Festival Cloth'), K('Ribbon Knot'), K('Soft Mallet')];
    s.lanes = { dawn: { you: 27, guard: 24 }, river: { you: 11, guard: 14 }, market: { you: 16, guard: 9 } };
    s.coveredLane = 'dawn';
    s.history = [
      { action: 'ring', card: 'Dawn Peal', lane: 'dawn' },
      { action: 'ring', card: 'Echo Chime', lane: 'dawn' }
    ];
    s.log = ['One more toll, Mai - then we run.'];
    return s;
  }

  // Gallery / title: the whole collection before the first festival.
  function galleryScene() {
    var s = E.newGame(7);
    s.phase = 'title';
    s.deck = E.buildDeck(7); s.hand = []; s.discard = [];
    return s;
  }

  // Boss: the final festival. Wake 18, Resonance 91, one loud toll wakes him.
  function bossScene() {
    var s = E.newGame(11);
    var p = piles(12, 23, 11);
    s.festival = 24; s.turn = 14; s.resonance = 91; s.wake = 18; s.cloth = 0;
    s.ribbonsTied = 9; s.closestWake = 18; s.festivalsDone = 23; s.quietTurns = 11;
    s.deck = p.deck; s.discard = p.discard;
    s.hand = [K('Great Toll'), K('Soft Mallet'), K('Echo Chime'), K('Ribbon Knot'), K('Festival Cloth')];
    s.lanes = { dawn: { you: 31, guard: 29 }, river: { you: 18, guard: 21 }, market: { you: 22, guard: 17 } };
    s.coveredLane = 'dawn';
    s.history = [
      { action: 'ring', card: 'Great Toll', lane: 'dawn' },
      { action: 'ring', card: 'Soft Mallet', lane: 'dawn' }
    ];
    s.log = ['The Guardian is almost awake.'];
    return s;
  }

  // Trophy: a perfect 24-festival run, ledger ready to add up on screen.
  function trophyScene() {
    var s = E.newGame(23);
    var p = piles(0, 35, 23);
    s.phase = 'won'; s.festival = 24; s.turn = 16; s.resonance = 100; s.wake = 6;
    s.cloth = 3; s.ribbonsTied = 31; s.closestWake = 18; s.festivalsDone = 24;
    s.quietTurns = 12; s.deck = p.deck; s.discard = p.discard;
    s.hand = [K('Great Toll'), K('Echo Chime'), K('Festival Cloth'), K('Ribbon Knot'), K('Soft Mallet')];
    s.lanes = { dawn: { you: 34, guard: 29 }, river: { you: 26, guard: 21 }, market: { you: 28, guard: 17 } };
    s.banked = 100;
    s.result = { won: true, score: 100 };
    s.log = ['Resonance 100. The bell rings free.'];
    return s;
  }

  var SCENES = { cover: coverScene, gallery: galleryScene, boss: bossScene, trophy: trophyScene };
  g.ROR_SCENES = SCENES;
  if (typeof module !== 'undefined' && module.exports) module.exports = SCENES;
})(globalThis);
