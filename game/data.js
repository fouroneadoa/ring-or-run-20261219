// RING OR RUN - content data: 80 card kinds x 18 festival-weathers = 1,440 cards,
// 80 bell-ringers, a 24-festival campaign route, and 48 ribbons (tools).
(function (g) {
  'use strict';

  // 20 bell-craft bases x 4 festival finishes = 80 kinds. Each base fixes the
  // card's job (ring / muffle / knot / chime), value and noise; the finish
  // tints it and nudges the value, so every kind plays a little differently.
  var BASES = [
    ['Great Toll', 'ring', 18, 4], ['Echo Chime', 'chime', 9, 1],
    ['Festival Cloth', 'muffle', 8, 0], ['Ribbon Knot', 'knot', 2, 0],
    ['Soft Mallet', 'ring', 7, 1], ['Dawn Peal', 'ring', 14, 3],
    ['River Bell', 'ring', 12, 2], ['Market Gong', 'ring', 15, 3],
    ['Quiet Wrap', 'muffle', 6, 0], ['Thick Blanket', 'muffle', 10, 0],
    ['Double Knot', 'knot', 3, 0], ['Lucky Ribbon', 'knot', 1, 0],
    ['High Chime', 'chime', 11, 2], ['Low Hum', 'chime', 6, 0],
    ['Storm Toll', 'ring', 20, 5], ['First Light', 'ring', 10, 1],
    ['Grandmother Song', 'muffle', 7, 0], ['Paper Lantern', 'chime', 8, 1],
    ['Bronze Heart', 'ring', 16, 4], ['Feather Touch', 'ring', 5, 0]
  ];
  var FINISHES = [
    ['Red', '#c0392b', 0], ['Gold', '#d4a017', 1],
    ['Teal', '#148f77', 0], ['Violet', '#7d3c98', 2]
  ];
  var KINDS = [];
  BASES.forEach(function (b, bi) {
    FINISHES.forEach(function (f, fi) {
      var value = b[2] + (bi === 0 && fi === 0 ? 0 : f[2]);
      KINDS.push({
        id: bi * 4 + fi,
        name: (bi < 5 && fi === 0) ? b[0] : f[0] + ' ' + b[0],
        base: b[0], type: b[1], value: value, noise: b[3],
        color: f[1], finish: f[0]
      });
    });
  });
  // The five hero kinds keep their plain names and exact cover values.
  KINDS[0].value = 18; KINDS[0].noise = 4;   // Great Toll
  KINDS[4].value = 9;  KINDS[4].noise = 1;   // Echo Chime
  KINDS[8].value = 8;                        // Festival Cloth: Wake -8
  KINDS[12].value = 2;                       // Ribbon Knot: draw 2
  KINDS[16].value = 7; KINDS[16].noise = 1;  // Soft Mallet
  // Hero kinds each carry their own colour so the hand reads at 300px.
  KINDS[0].color = '#c0392b'; KINDS[4].color = '#d4a017';
  KINDS[8].color = '#148f77'; KINDS[12].color = '#7d3c98';
  KINDS[16].color = '#2e4a7a';

  var WEATHERS = ['Dawn Mist', 'First Sun', 'River Breeze', 'Paper Rain',
    'Golden Hour', 'Market Dust', 'Lantern Dusk', 'Monsoon Edge',
    'Clear Bell Sky', 'Harvest Wind', 'Incense Haze', 'Festival Snow',
    'Thunder Far Off', 'Cicada Heat', 'Moonrise', 'Star Festival',
    'Flood Season', 'Last Light'];

  var FIRST = ['Mai', 'Ba Tu', 'Linh', 'Tuan', 'Hoa', 'Duc', 'Lan', 'Phuc', 'Thao', 'Khoa'];
  var FAMILY = ['the Rope-Keeper', 'of the River Gate', 'the Ladder-Holder',
    'of Dawn Market', 'the Cloth-Folder', 'of the Bronze Yard',
    'the Ribbon-Tier', 'of the Last Festival'];
  var RINGERS = [];
  FIRST.forEach(function (f) {
    FAMILY.forEach(function (fam) { RINGERS.push(f + ' ' + fam); });
  });

  var FESTIVALS = ['First Bell', 'River Gate', 'Dawn Market', 'Lantern Row',
    'Bronze Yard', 'Paper Kites', 'Harvest Steps', 'Incense Court',
    'Cicada Square', 'Moon Bridge', 'Star Terrace', 'Flood Steps',
    'Thunder Porch', 'Cloth Alley', 'Ribbon Arch', 'Echo Hollow',
    'Guardian Gate', 'Quiet Garden', 'Golden Roof', 'Last Light Pier',
    'Ancestor Hall', 'Storm Balcony', 'Dawn Stair', 'The Final Festival'];

  var RIBBON_COLORS = ['Red', 'Gold', 'Teal', 'Violet', 'Cream', 'Indigo',
    'Coral', 'Jade', 'Amber', 'Rose', 'Sky', 'Bronze'];
  var RIBBON_PATTERNS = ['Plain', 'Striped', 'Dotted', 'Braided'];
  var RIBBONS = [];
  RIBBON_COLORS.forEach(function (c) {
    RIBBON_PATTERNS.forEach(function (p) {
      RIBBONS.push({ name: c + ' ' + p + ' Ribbon', color: c, pattern: p });
    });
  });

  var LANES = [
    { id: 'dawn', name: 'DAWN ROPE', rule: 'ring: +3 Echo / ribbon', key: 'Q', color: '#c0392b' },
    { id: 'river', name: 'RIVER ROPE', rule: 'muffle: -2 extra Wake', key: 'W', color: '#148f77' },
    { id: 'market', name: 'MARKET ROPE', rule: 'run: banks +6', key: 'E', color: '#d4a017' }
  ];

  var DATA = {
    KINDS: KINDS, WEATHERS: WEATHERS, RINGERS: RINGERS,
    FESTIVALS: FESTIVALS, RIBBONS: RIBBONS, LANES: LANES,
    CARD_COUNT: KINDS.length * WEATHERS.length,
    GOAL: 100, WAKE_MAX: 20, WAKE_PER_TURN: 4, DECK_SIZE: 40
  };
  g.ROR_DATA = DATA;
  if (typeof module !== 'undefined' && module.exports) module.exports = DATA;
})(globalThis);
