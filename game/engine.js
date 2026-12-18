// RING OR RUN - pure engine. One rule: every turn the Guardian's Wake rises
// +4 toward 20. RING a loud card for Resonance but add its noise to Wake,
// MUFFLE with Cloth to cut Wake, or RUN to bank Resonance and end the
// festival early for less. Reach Resonance 100 before Wake 20; if the
// Guardian wakes, banked Resonance is halved. No DOM, no randomness outside
// the seeded generator, so bots and the audit replay the exact same game.
(function (g) {
  'use strict';
  var DATA = g.ROR_DATA || (typeof require !== 'undefined' ? require('./data.js') : null);

  function rng(seed) {
    var s = (seed >>> 0) || 1;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function kindByName(name) {
    for (var i = 0; i < DATA.KINDS.length; i++) {
      if (DATA.KINDS[i].name === name) return DATA.KINDS[i];
    }
    throw new Error('unknown kind ' + name);
  }

  // A 40-card deck: the five hero kinds plus a seeded draft of the other 75.
  function buildDeck(seed) {
    var rand = rng(seed);
    var heroes = ['Great Toll', 'Echo Chime', 'Festival Cloth', 'Ribbon Knot', 'Soft Mallet']
      .map(kindByName);
    var rest = DATA.KINDS.filter(function (k) { return heroes.indexOf(k) < 0; }).slice();
    for (var i = rest.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1));
      var t = rest[i]; rest[i] = rest[j]; rest[j] = t;
    }
    var deck = heroes.concat(rest.slice(0, DATA.DECK_SIZE - heroes.length));
    // Shuffle all but keep the heroes reachable in the opening hand.
    var tail = deck.slice(5);
    for (var a = tail.length - 1; a > 0; a--) {
      var b = Math.floor(rand() * (a + 1));
      var u = tail[a]; tail[a] = tail[b]; tail[b] = u;
    }
    return deck.slice(0, 5).concat(tail);
  }

  function newGame(seed) {
    var deck = buildDeck(seed || 7);
    var hand = deck.splice(0, 5);
    return {
      seed: seed || 7, phase: 'play', festival: 1, turn: 1,
      resonance: 0, wake: 0, cloth: 2, ribbonsTied: 0, closestWake: 0,
      deck: deck, hand: hand, discard: [],
      lanes: { dawn: { you: 0, guard: 0 }, river: { you: 0, guard: 0 }, market: { you: 0, guard: 0 } },
      guardianHand: [kindByName('Red Storm Toll'), kindByName('Gold High Chime'), kindByName('Teal Bronze Heart')],
      history: [], log: ['The festival opens. The Guardian sleeps.'],
      banked: 0, festivalsDone: 0, quietTurns: 0, result: null, draft: null
    };
  }

  function echoBonus(state) { return 3 * Math.min(3, state.ribbonsTied); }

  // Forecasts: every number a panel prints comes from one of these.
  function forecastRing(state, card, laneId) {
    var echo = laneId === 'dawn' ? echoBonus(state) : 0;
    return {
      resonanceFrom: state.resonance, resonanceTo: state.resonance + card.value,
      wakeFrom: state.wake, wakeTo: state.wake + card.noise, noise: card.noise,
      toll: card.value, echo: echo, laneTotal: card.value + echo,
      guardLane: state.lanes[laneId].guard,
      wakes: state.wake + card.noise >= DATA.WAKE_MAX
    };
  }
  function forecastMuffle(state, card, laneId) {
    var cut = card.value + (laneId === 'river' ? 2 : 0);
    return {
      wakeFrom: state.wake, wakeTo: Math.max(0, state.wake - cut), cut: cut,
      clothFrom: state.cloth, clothTo: state.cloth - 1,
      resonance: state.resonance, canPay: state.cloth >= 1
    };
  }
  function forecastRun(state, laneId) {
    var bonus = laneId === 'market' ? 6 : 0;
    return { bank: state.resonance + bonus, bonus: bonus, goal: DATA.GOAL };
  }

  // The Guardian reads you: if you rang twice in a row he covers that rope.
  function guardianIntent(state) {
    var rings = state.history.filter(function (h) { return h.action === 'ring'; });
    var lastTwo = state.history.slice(-2);
    var covered = null;
    if (lastTwo.length === 2 && lastTwo.every(function (h) { return h.action === 'ring'; })) {
      covered = lastTwo[1].lane;
    }
    return {
      covered: covered, ringsSoFar: rings.length,
      wakeNext: Math.min(DATA.WAKE_MAX, state.wake + DATA.WAKE_PER_TURN),
      text: covered
        ? 'You rang twice, so he covers the ' + covered.toUpperCase() + ' ROPE.'
        : 'He dreams of quiet. Ring and he stirs.'
    };
  }

  function draw(state, n) {
    for (var i = 0; i < n; i++) {
      if (state.deck.length === 0 && state.discard.length > 0) {
        state.deck = state.discard; state.discard = [];
      }
      if (state.deck.length > 0) state.hand.push(state.deck.shift());
    }
  }

  function endTurn(state) {
    state.turn += 1;
    state.wake += DATA.WAKE_PER_TURN;
    state.closestWake = Math.max(state.closestWake, Math.min(state.wake, DATA.WAKE_MAX));
    if (state.wake >= DATA.WAKE_MAX && state.phase === 'play') wakeGuardian(state);
    else if (state.hand.length < 5) draw(state, 5 - state.hand.length);
  }

  function wakeGuardian(state) {
    state.phase = 'lost';
    state.banked = Math.floor(state.resonance / 2);
    state.result = { won: false, score: state.banked, halvedFrom: state.resonance };
    state.log.push('THE GUARDIAN WAKES. Bank halved ' + state.resonance + ' -> ' + state.banked + '.');
  }

  function checkWin(state) {
    if (state.resonance >= DATA.GOAL && state.phase === 'play') {
      state.phase = 'won';
      state.banked = state.resonance;
      state.result = { won: true, score: state.resonance };
      state.log.push('Resonance ' + state.resonance + '. The bell rings free.');
    }
  }

  function playCard(state, handIndex, laneId) {
    if (state.phase !== 'play') return { ok: false, why: 'game over' };
    var card = state.hand[handIndex];
    if (!card) return { ok: false, why: 'no card' };
    var lane = state.lanes[laneId];
    var covered = guardianIntent(state).covered === laneId;
    var event = { action: (card.type === 'ring' || card.type === 'chime') ? 'ring' : card.type, card: card.name, lane: laneId };

    if (card.type === 'muffle') {
      var fm = forecastMuffle(state, card, laneId);
      if (!fm.canPay) return { ok: false, why: 'no cloth' };
      state.cloth -= 1;
      state.wake = fm.wakeTo;
      state.quietTurns += 1;
      state.log.push('Muffled: Wake ' + fm.wakeFrom + ' -> ' + fm.wakeTo + '.');
    } else if (card.type === 'knot') {
      state.ribbonsTied += 1;
      state.cloth += 1;
      state.log.push('Ribbon tied (' + state.ribbonsTied + '). Cloth +1, draw ' + card.value + '.');
      state.hand.splice(handIndex, 1);
      state.discard.push(card);
      state.history.push(event);
      draw(state, card.value);
      endTurn(state);
      return { ok: true, event: event };
    } else { // ring or chime
      var fr = forecastRing(state, card, laneId);
      state.resonance += card.value;
      state.wake += card.noise;
      lane.you += fr.laneTotal;
      state.log.push('Rang ' + card.name + ': Resonance +' + card.value +
        ', Wake +' + card.noise + (covered ? ' on the covered rope.' : '.'));
      // Reading you: two rings on one rope and he covers it, guard +6 there.
      var prev = state.history[state.history.length - 1];
      if (prev && prev.action === 'ring' && prev.lane === laneId && state.coveredLane !== laneId) {
        state.coveredLane = laneId;
        lane.guard += 6;
        state.log.push('He covers the ' + laneId.toUpperCase() + ' ROPE: guard +6.');
      }
      if (state.wake >= DATA.WAKE_MAX) {
        state.hand.splice(handIndex, 1);
        state.discard.push(card);
        state.history.push(event);
        wakeGuardian(state);
        return { ok: true, event: event };
      }
    }
    state.hand.splice(handIndex, 1);
    state.discard.push(card);
    state.history.push(event);
    checkWin(state);
    if (state.phase === 'play') endTurn(state);
    return { ok: true, event: event };
  }

  function runAway(state, laneId) {
    if (state.phase !== 'play') return { ok: false, why: 'game over' };
    var fr = forecastRun(state, laneId || 'market');
    state.banked = fr.bank;
    state.festivalsDone += 1;
    state.history.push({ action: 'run', lane: laneId || 'market' });
    if (state.banked >= DATA.GOAL || state.festival >= DATA.FESTIVALS.length) {
      state.phase = state.banked >= DATA.GOAL ? 'won' : 'lost';
      state.result = { won: state.phase === 'won', score: state.banked };
    } else {
      state.festival += 1;
      state.wake = 0;
      state.resonance = state.banked;
      state.lanes = { dawn: { you: 0, guard: 0 }, river: { you: 0, guard: 0 }, market: { you: 0, guard: 0 } };
      state.log.push('Ran with ' + state.banked + '. Festival ' + state.festival + ' opens.');
    }
    return { ok: true, banked: state.banked };
  }

  // Draft 1 of 3 between festivals: pick a kind, it replaces a discard card.
  function draftChoices(state) {
    var rand = rng(state.seed * 31 + state.festival * 7);
    var picks = [];
    while (picks.length < 3) {
      var k = DATA.KINDS[Math.floor(rand() * DATA.KINDS.length)];
      if (picks.indexOf(k) < 0) picks.push(k);
    }
    state.draft = picks;
    return picks;
  }
  function takeDraft(state, i) {
    if (!state.draft || !state.draft[i]) return { ok: false };
    state.deck.push(state.draft[i]);
    if (state.discard.length > 0) state.discard.pop();
    state.draft = null;
    return { ok: true };
  }

  function ledger(state) {
    var festivals = state.festivalsDone * 10;
    var ribbons = state.ribbonsTied * 3;
    var quiet = state.quietTurns * 5;
    var total = festivals + state.resonance + ribbons + quiet;
    return {
      festivals: festivals, festivalCount: state.festivalsDone,
      resonance: state.resonance, ribbons: ribbons, ribbonCount: state.ribbonsTied,
      quiet: quiet, closestWake: state.closestWake, total: total,
      line: festivals + ' + ' + state.resonance + ' + ' + ribbons + ' + ' + quiet + ' = ' + total
    };
  }

  // Bots for the audit: greedy prices every turn, reckless only rings.
  function botPlay(seed, style) {
    var state = newGame(seed);
    var guard = 0;
    while (state.phase === 'play' && guard++ < 400) {
      var muffleIdx = state.hand.findIndex(function (c) { return c.type === 'muffle'; });
      var knotIdx = state.hand.findIndex(function (c) { return c.type === 'knot'; });
      var ringIdx = -1, best = -1;
      state.hand.forEach(function (c, i) {
        if ((c.type === 'ring' || c.type === 'chime') && c.value > best) { best = c.value; ringIdx = i; }
      });
      if (style === 'reckless') {
        if (ringIdx >= 0) playCard(state, ringIdx, 'dawn');
        else if (knotIdx >= 0) playCard(state, knotIdx, 'dawn');
        else runAway(state, 'market');
        continue;
      }
      // Greedy: muffle before the stir wakes him, ring the biggest safe toll,
      // tie knots for cloth, and run with the bank rather than lose half.
      var canMuffle = muffleIdx >= 0 && state.cloth > 0;
      var winningRing = ringIdx >= 0 && state.resonance + state.hand[ringIdx].value >= DATA.GOAL &&
        state.wake + state.hand[ringIdx].noise < DATA.WAKE_MAX;
      if (state.wake + DATA.WAKE_PER_TURN >= DATA.WAKE_MAX && !canMuffle && !winningRing) {
        runAway(state, 'market');
      } else if (state.wake >= 12 && canMuffle) {
        playCard(state, muffleIdx, 'river');
      } else if (ringIdx >= 0 && state.wake + state.hand[ringIdx].noise + DATA.WAKE_PER_TURN < DATA.WAKE_MAX) {
        playCard(state, ringIdx, 'dawn');
      } else if (knotIdx >= 0) {
        playCard(state, knotIdx, 'market');
      } else if (muffleIdx >= 0 && state.cloth > 0) {
        playCard(state, muffleIdx, 'river');
      } else if (ringIdx >= 0 && state.wake + state.hand[ringIdx].noise < DATA.WAKE_MAX &&
                 state.resonance + state.hand[ringIdx].value >= DATA.GOAL) {
        playCard(state, ringIdx, 'dawn');
      } else {
        runAway(state, 'market');
      }
    }
    return state;
  }

  var ENGINE = {
    rng: rng, kindByName: kindByName, buildDeck: buildDeck, newGame: newGame,
    echoBonus: echoBonus, forecastRing: forecastRing, forecastMuffle: forecastMuffle,
    forecastRun: forecastRun, guardianIntent: guardianIntent, playCard: playCard,
    runAway: runAway, draftChoices: draftChoices, takeDraft: takeDraft,
    ledger: ledger, botPlay: botPlay
  };
  g.ROR_ENGINE = ENGINE;
  if (typeof module !== 'undefined' && module.exports) module.exports = ENGINE;
})(globalThis);
