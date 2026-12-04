// WORDSMITH — Anagram Arcade: round data.
//
// Every word below was hand-picked and hand-checked: each one uses
// only letters from its round's rack, each letter at most as often
// as it appears in the rack (all racks have distinct letters, so at
// most once). The test suite in /tmp/test-wordsmith.mjs re-verifies
// this mechanically for every word, plus uniqueness and lengths.

export const ROUNDS = [
  {
    name: 'Warm-Up',
    rack: 'AELPST',
    seconds: 60,
    targets: ['PASTEL', 'PLATES', 'STAPLE'],
    bonus: [
      'PALE', 'PEAT', 'PEAL', 'PLEA', 'PEST', 'PETS', 'PLATE', 'SLAP',
      'SLEPT', 'STALE', 'STEAL', 'SLATE', 'TALE', 'TALES', 'TEAL',
      'TEAS', 'LEAP', 'LEAPS', 'SEAT', 'SEAL', 'SALE', 'SALT', 'PAST',
      'PATS', 'TAPS', 'LAPS', 'PALS', 'APES', 'LEST', 'LAST', 'LATE',
      'PAL', 'PET', 'PAT', 'TAP', 'LAP', 'ALE', 'ATE', 'EAT', 'TEA',
      'SET', 'LET', 'PEA', 'APE', 'ALP', 'SAP', 'SPA',
      'SEA', 'LEAST', 'PETALS', 'PLEAS', 'PALES', 'SEPAL', 'TAPES',
      'SPATE',
    ],
  },
  {
    name: 'Silent Letters',
    rack: 'EILNST',
    seconds: 60,
    targets: ['LISTEN', 'SILENT', 'ENLIST'],
    bonus: [
      'INLET', 'INSET', 'LINES', 'TILES', 'TINES', 'LINT', 'SENT',
      'NEST', 'LENS', 'LENT', 'LIST', 'SITE', 'LINE', 'ISLE', 'LITE',
      'TINE', 'TILE', 'SIN', 'TIN', 'TEN', 'NET', 'SET', 'LET',
      'SIT', 'LIE', 'LEI', 'STEIN', 'LIT', 'NIL', 'ITS', 'NIT', 'SILT',
      'ISLET', 'LIEST', 'STILE', 'TINSEL',
    ],
  },
  {
    name: 'Heart of the Matter',
    rack: 'ACEHRST',
    seconds: 75,
    targets: ['SEARCH', 'STARCH', 'TRACES'],
    bonus: [
      'HEART', 'EARTH', 'CHEAT', 'CHART', 'CATER', 'CRATE', 'CRATES',
      'REACTS', 'STARE', 'RATES', 'TEARS', 'HEATS', 'HEARS', 'CHATS',
      'CHEST', 'CHASE', 'CARE', 'CART', 'CAST', 'CATS', 'HATS', 'HEAR',
      'HEAT', 'HART', 'RACE', 'RATE', 'TEAR', 'SEAR', 'SEAT', 'EAST',
      'EAT', 'TEA', 'THE', 'SHE', 'RAT', 'TAR', 'ART', 'ARC', 'CAR',
      'CAT', 'HAT', 'SAT', 'SET', 'SEA', 'ACHE', 'ARCH', 'RASH', 'REST',
      'SCARE', 'SHARE', 'TEACH', 'REACH', 'HATES', 'CREST', 'CASTER',
      'HATERS', 'CARES', 'EATS', 'EARS', 'STAR', 'SCAR',
      'CHARES', 'CHASER',
    ],
  },
  {
    name: 'Designed to Win',
    rack: 'DEGINRS',
    seconds: 75,
    targets: ['GRINDS', 'RINGED', 'DESIGN'],
    bonus: [
      'RINGS', 'RING', 'RIDES', 'RIDE', 'SIDE', 'SING', 'SIGN', 'DINE',
      'DING', 'NERD', 'NERDS', 'REND', 'RIND', 'GRIND', 'SINGER',
      'RESIGN', 'DREGS', 'SNIDE', 'REINS', 'RINDS', 'SEND', 'ENDS',
      'DEN', 'DIG', 'RID', 'RIG', 'SIN', 'GIN', 'RED', 'DIRE', 'SIRE',
      'RISE', 'GRIN', 'GRID', 'SIRED', 'GRINS', 'RESIN', 'DINER', 'RISEN', 'GIRDS', 'GIRD',
    ],
  },
  {
    name: 'The Long Game',
    rack: 'AEILNRST',
    seconds: 90,
    targets: ['ENTRAILS', 'RETINALS', 'LATRINES'],
    bonus: [
      'RETAILS', 'RETAINS', 'RETINAL', 'LEARNS', 'REALIST',
      'SALTIER', 'STAINER', 'ALIENS', 'TRAINS', 'STRAIN', 'RETAIL',
      'RETAIN', 'RETINA', 'TRAIL', 'TRIAL', 'LIARS', 'RAILS', 'SAINT',
      'STAIN', 'SATIRE', 'ARISEN', 'SNAIL', 'ALIEN', 'LINER', 'LEARN',
      'ALERT', 'ALTER', 'LATER', 'RATEL', 'LEAST', 'STALE', 'STEAL',
      'SLATE', 'LISTEN', 'SILENT', 'ENLIST', 'INLETS', 'ELASTIN',
      'NAILS', 'LATRINE', 'RESIN', 'RAINS', 'STAIR', 'TRAILS', 'TRIALS',
      'ENTAIL', 'LINEAR', 'LANES', 'LEANS', 'SALINE', 'RETINAS',
    ],
  },
  {
    name: 'Grand Finale',
    rack: 'AEINOPRT',
    seconds: 90,
    targets: ['REPAINT', 'POINTER', 'PAINTER'],
    bonus: [
      'PIRATE', 'OPERANT', 'PRONATE', 'RETINA', 'RETAIN', 'PATRON',
      'POINT', 'PRINT', 'TRAIN', 'PAINT', 'PRONE', 'RATION', 'TRINE',
      'TAPER', 'OPEN', 'OPERA', 'IRATE', 'ENTRAP', 'INERT', 'INTER',
      'INTRO', 'PRATE', 'ROPE', 'RIPE', 'PAIN', 'PAIR', 'PART', 'PEAT',
      'PORT', 'TRIO', 'TRIP', 'TRAP', 'TAPIR', 'RIPEN', 'PINTO',
      'PINT', 'POET', 'RENT', 'TONE', 'NOTE', 'NEAR', 'TEAR', 'TARE',
      'TIER', 'TIRE', 'TINE', 'PEAR', 'PARE', 'RATE', 'ROTE', 'RITE',
      'REIN', 'RAIN', 'RANT', 'ROAN', 'PORE', 'PIER', 'PINE', 'ANTE',
      'ANTI', 'ATOP', 'INTO', 'IRON', 'TORN', 'TARN', 'PROTEIN',
      'PROTEAN',
    ],
  },
];

export const SCORING = {
  targetPerLetter: 20, // a 6-letter target is worth 120
  bonusPerLetter: 5, // a 6-letter bonus word is worth 30
  comboEvery: 3, // every 3rd correct word in a row scores double
  roundClearBonus: 100, // finding all 3 targets before time runs out
  timeBonusPerSecond: 5, // per second left when a round is cleared
  hintCost: 25, // points; score never drops below 0
  minWordLength: 3,
};

export const RANKS = [
  { min: 5000, title: 'Grand Lexicographer' },
  { min: 3800, title: 'Wordsmith' },
  { min: 2600, title: 'Anagram Ace' },
  { min: 1600, title: 'Vocabulary Voyager' },
  { min: 800, title: 'Word Wanderer' },
  { min: 0, title: 'Letter Learner' },
];

export function rankFor(score) {
  for (const r of RANKS) if (score >= r.min) return r.title;
  return 'Letter Learner';
}

// Total words hiding in the whole game (targets + bonus), for the
// results screen's "words found X / Y" line.
export function totalWords() {
  return ROUNDS.reduce((n, r) => n + r.targets.length + r.bonus.length, 0);
}
