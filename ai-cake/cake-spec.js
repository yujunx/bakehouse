// The cake "spec" is the contract between the AI and the 3D renderer.
// The AI (or the offline parser) only ever produces this JSON; the renderer only ever reads it.

import { characterForPrompt, characterTarget, normalizeCharacter } from './characters.js?v=20261207i';

export const SHAPES = ['round', 'square', 'heart', 'rectangle'];
export const HEIGHTS = { short: 3, regular: 4, tall: 5.5 };
export const PATTERNS = ['none', 'dots', 'stripes', 'stars', 'hearts', 'swags', 'confetti'];
// How the tier's outside is finished: piped buttercream, semi-naked (sponge showing), pearly shimmer, mirror glaze or marble.
export const FINISHES = ['buttercream', 'naked', 'shimmer', 'mirror', 'marble'];
export const BORDERS = ['none', 'pearls', 'shells'];
export const TEXT_PLACEMENTS = ['top', 'front', 'topper'];

// Every topping the renderer can draw. `count` is the default when the customer gives no number.
export const TOPPINGS = {
  strawberry: { label: 'Strawberries', count: 6, words: 'strawberr(?:y|ies)|strawberi' },
  cherry: { label: 'Cherries', count: 6, words: 'cherr(?:y|ies)|ceri' },
  blueberry: { label: 'Blueberries', count: 10, words: 'blueberr(?:y|ies)' },
  raspberry: { label: 'Raspberries', count: 6, words: 'raspberr(?:y|ies)' },
  banana: { label: 'Banana', count: 1, words: 'bananas?|pisang' },
  'banana-slice': { label: 'Banana slices', count: 8, words: 'banana slices?|sliced bananas?|banana coins?|hirisan pisang' },
  'orange-slice': { label: 'Orange slices', count: 5, words: 'orange slices?|oranges|limau|jeruk' },
  'lemon-slice': { label: 'Lemon slices', count: 5, words: 'lemon slices?|lemons?' },
  'kiwi-slice': { label: 'Kiwi slices', count: 5, words: 'kiwi(?: slices?)?|kiwis' },
  rosette: { label: 'Cream rosettes', count: 8, words: 'rosettes?|cream swirls?|swirls?|piped cream|whipped cream|krim' },
  macaron: { label: 'Macarons', count: 4, words: 'macarons?|macaroons?' },
  candle: { label: 'Candles', count: 1, words: 'candles?|lilin' },
  flower: { label: 'Flowers', count: 3, words: 'flowers?|roses?|bunga|blooms?|dais(?:y|ies)' },
  heart: { label: 'Hearts', count: 3, words: 'hearts?(?![\\s-]*(?:shape|shaped|cake|kek))' },
  star: { label: 'Stars', count: 3, words: 'stars?(?![\\s-]*(?:shape|shaped))|bintang' },
  sprinkles: { label: 'Sprinkles', count: 1, words: 'sprinkles?|rainbow sprinkles|hundreds and thousands|meses' },
  pearls: { label: 'Sugar pearls', count: 1, words: 'sugar pearls?|edible pearls?|sugar balls?|dragees?' },
  chocolate: { label: 'Chocolate pieces', count: 5, words: 'chocolate (?:pieces?|shards?|bars?|squares?)|choc(?:olate)? shards?|coklat|kinder(?: bueno)?s?' },
  cookie: { label: 'Cookies', count: 4, words: 'cookies?|biscuits?|biskut|biscoff|lotus' },
  oreo: { label: 'Oreos', count: 5, words: 'oreos?' },
  ferrero: { label: 'Ferrero Rochers', count: 5, words: 'ferrero(?: rochers?)?|rochers?|chocolate balls?|lindts?' },
  bow: { label: 'Bows', count: 1, words: 'bows?|ribbon bows?' },
  butterfly: { label: 'Butterflies', count: 3, words: 'butterfl(?:y|ies)|rama-rama|kupu-kupu' },
  crown: { label: 'Crown', count: 1, words: 'crowns?|tiaras?|mahkota' },
  'gold-leaf': { label: 'Gold leaf', count: 1, words: 'gold (?:leaf|leaves|flakes?|foil)|edible gold|daun emas' },
  'number-candle': { label: 'Number candle', count: 1, words: 'number candles?|digit candles?|lilin (?:nombor|angka)' },
  sparkler: { label: 'Sparkler candles', count: 2, words: 'sparklers?|sparkling candles?|sparkle candles?|fireworks? candles?|bunga api' },
  balloon: { label: 'Balloons', count: 3, words: 'balloons?|belon|bubble balloons?|chrome balloons?' },
  gem: { label: 'Gems', count: 8, words: 'gems?|gemstones?|jewels?|crystals?|diamonds?|permata|bejewel(?:l)?ed' },
  meringue: { label: 'Meringue kisses', count: 8, words: 'meringues?(?: kisses)?|meringue kiss' },
  coin: { label: 'Gold coins', count: 6, words: '(?:gold |chocolate )?coins?|duit syiling|syiling' },
  money: { label: 'Money fan', count: 1, words: 'money(?: pull| fan| topper)?|cash|banknotes?|bank notes?|ringgit notes?|rm notes?|duit|wang' },
  bear: { label: 'Teddy bear', count: 1, words: '(?:teddy )?bears?|beruang|teddy' },
  unicorn: { label: 'Unicorn horn', count: 1, words: 'unicorns?(?: horn)?|unicorn ears' },
  marshmallow: { label: 'Marshmallows', count: 8, words: 'marshmall?ows?' },
  'mint-leaf': { label: 'Mint leaves', count: 5, words: 'mint leaf|mint leaves|leaves|daun pudina|daun' },
  grape: { label: 'Grapes', count: 8, words: 'grapes?|anggur' },
  mango: { label: 'Mango cubes', count: 8, words: 'mango(?:es)?(?: cubes?| pieces?)?|mangga' },
  pocky: { label: 'Pocky sticks', count: 8, words: 'pocky(?: sticks?)?|pockies|biscuit sticks?|chocolate sticks?' }
};

export const COLORS = {
  red: '#d7263d', 'dark red': '#9e1b32', maroon: '#7a1f2b', merah: '#d7263d',
  pink: '#f4a7bb', 'light pink': '#f9cfd9', 'baby pink': '#f9cfd9', 'hot pink': '#e8488a', 'pastel pink': '#f7c6d4', 'merah jambu': '#f4a7bb',
  rose: '#e57d98', blush: '#f6d5d9', peach: '#f9c29d', coral: '#f28470',
  orange: '#f4903e', oren: '#f4903e', jingga: '#f4903e',
  yellow: '#f7d54a', 'pastel yellow': '#fbe8a0', 'butter yellow': '#f8e39a', kuning: '#f7d54a', gold: '#d4a73c', golden: '#d4a73c', emas: '#d4a73c',
  green: '#6fae5f', 'mint green': '#a8dcc0', mint: '#a8dcc0', 'pastel green': '#c4e3b9', pistachio: '#bcd39a', 'pandan green': '#8cc46c', pandan: '#8cc46c', 'sage green': '#a9b99a', sage: '#a9b99a', hijau: '#6fae5f', 'dark green': '#2f6b3a',
  blue: '#4f8fd6', 'baby blue': '#a9cfee', 'light blue': '#a9cfee', 'pastel blue': '#b8d7f0', 'sky blue': '#8ec5ee', 'navy blue': '#1f3561', navy: '#1f3561', 'royal blue': '#2f55c2', turquoise: '#3cc0b8', teal: '#2a9a96', biru: '#4f8fd6',
  purple: '#8f63c9', lavender: '#c3aee6', lilac: '#cdb6e8', violet: '#7f4fc0', ungu: '#8f63c9',
  white: '#fbf7f0', putih: '#fbf7f0', cream: '#f6e7c9', ivory: '#fbf3e2', vanilla: '#f7e6bf',
  black: '#2b2326', hitam: '#2b2326', grey: '#a29a9a', gray: '#a29a9a', silver: '#c9c9cf',
  brown: '#7a4b35', chocolate: '#5b3428', coklat: '#5b3428', cocoa: '#6d4433', caramel: '#c98a4b', beige: '#e7d3b3', nude: '#e9cdb8'
};
const COLOR_NAMES = Object.keys(COLORS).sort((a, b) => b.length - a.length);
const COLOR_RE = '(?:' + COLOR_NAMES.map((name) => name.replace(/ /g, '\\s+')).join('|') + ')';

export const DEFAULT_TIER_COLOR = '#fbf1e1';

export function colorValue(value, fallback) {
  if (typeof value !== 'string') return fallback;
  const text = value.trim().toLowerCase().replace(/\s+/g, ' ');
  if (/^#[0-9a-f]{6}$/.test(text)) return text;
  if (/^#[0-9a-f]{3}$/.test(text)) return '#' + text.slice(1).split('').map((c) => c + c).join('');
  return COLORS[text] || fallback;
}

export function colorName(hex) {
  const exact = Object.entries(COLORS).find(([, value]) => value === hex);
  if (exact) return exact[0];
  // Nearest named colour, so summaries read "pink" rather than "#f3a6ba".
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [r, g, b] = rgb(hex);
  let best = hex, bestDistance = Infinity;
  for (const [name, value] of Object.entries(COLORS)) {
    if (!/^[a-z ]+$/.test(name) || ['merah', 'putih', 'hitam', 'biru', 'hijau', 'kuning', 'ungu', 'oren', 'jingga', 'emas', 'coklat', 'merah jambu'].includes(name)) continue;
    const [r2, g2, b2] = rgb(value);
    const distance = (r - r2) ** 2 + (g - g2) ** 2 + (b - b2) ** 2;
    if (distance < bestDistance) { best = name; bestDistance = distance; }
  }
  return best;
}

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const pick = (value, allowed, fallback) => (allowed.includes(value) ? value : fallback);
const FINISH_ALIASES = { seminaked: 'naked', rustic: 'naked', pearl: 'shimmer', pearly: 'shimmer', pearlescent: 'shimmer', metallic: 'shimmer', glitter: 'shimmer', glaze: 'mirror', mirrorglaze: 'mirror', glossy: 'mirror', marbled: 'marble', smooth: 'buttercream' };
const finishValue = (value) => { const key = String(value || '').toLowerCase().replace(/[^a-z]/g, ''); return pick(FINISH_ALIASES[key] || key, FINISHES, 'buttercream'); };

export function defaultTierSizes(count) {
  return { 1: [8], 2: [10, 7], 3: [11, 8, 5], 4: [12, 10, 8, 6] }[count];
}

export function emptySpec() {
  return {
    name: 'Your cake',
    shape: 'round',
    character: null,
    tiers: [{ size: 8, height: 'regular', color: DEFAULT_TIER_COLOR, pattern: { type: 'none', color: '#d7263d' }, border: { type: 'pearls', color: '#ffffff' }, drip: null, ombre: null, ribbon: null, wall: null, finish: 'buttercream' }],
    toppings: [],
    text: null,
    notes: []
  };
}

// Make any JSON (from the AI, a share link or the parser) safe for the renderer.
export function normalizeSpec(raw) {
  const base = emptySpec();
  if (!raw || typeof raw !== 'object') return base;
  const notes = Array.isArray(raw.notes) ? raw.notes.filter((n) => typeof n === 'string' && n.trim()).map((n) => n.trim().slice(0, 160)).slice(0, 6) : [];
  const character = normalizeCharacter(raw.character);
  const rawShape = String(raw.shape || '').toLowerCase();
  const shape = pick(/rect|sheet|oblong|bento box/.test(rawShape) ? 'rectangle' : rawShape, SHAPES, 'round');
  let tiers = Array.isArray(raw.tiers) && raw.tiers.length ? raw.tiers.slice(0, character ? 1 : 4) : base.tiers;
  if (Array.isArray(raw.tiers) && raw.tiers.length > 4) notes.push('Customer asked for ' + raw.tiers.length + ' tiers; preview shows 4.');
  const sizes = defaultTierSizes(tiers.length);
  tiers = tiers.map((tier, index) => {
    const t = tier && typeof tier === 'object' ? tier : {};
    const pattern = t.pattern && typeof t.pattern === 'object' ? t.pattern : { type: t.pattern };
    const border = t.border && typeof t.border === 'object' ? t.border : { type: t.border };
    const drip = t.drip ? colorValue(typeof t.drip === 'object' ? t.drip.color : t.drip, '#5b3428') : null;
    return {
      size: clamp(Number(t.size) || sizes[index], 4, 14),
      height: pick(t.height, Object.keys(HEIGHTS), 'regular'),
      color: colorValue(t.color, DEFAULT_TIER_COLOR),
      pattern: { type: pick(pattern.type, PATTERNS, 'none'), color: colorValue(pattern.color, '#d7263d') },
      border: { type: pick(border.type, BORDERS, 'pearls'), color: colorValue(border.color, '#ffffff') },
      drip,
      ombre: t.ombre ? colorValue(t.ombre, null) : null,
      ribbon: t.ribbon ? colorValue(typeof t.ribbon === 'object' ? t.ribbon.color : t.ribbon, '#f4a7bb') : null,
      wall: t.wall === 'kitkat' ? 'kitkat' : null,
      finish: finishValue(t.finish)
    };
  });
  // Each tier must sit on a wider one below it.
  for (let i = 1; i < tiers.length; i += 1) {
    if (tiers[i].size > tiers[i - 1].size - 2) tiers[i].size = Math.max(4, tiers[i - 1].size - 2);
  }
  for (let i = tiers.length - 2; i >= 0; i -= 1) {
    if (tiers[i].size < tiers[i + 1].size + 2) tiers[i].size = Math.min(14, tiers[i + 1].size + 2);
  }
  const toppings = (Array.isArray(raw.toppings) ? raw.toppings : []).flatMap((item) => {
    const type = String(item?.type || '').toLowerCase().replace(/\s+/g, '-');
    if (!TOPPINGS[type]) {
      if (type) notes.push('Customer asked for ' + type.replace(/-/g, ' ') + ' (not shown in the 3D preview).');
      return [];
    }
    const tierIndex = Number.isInteger(item.tier) ? clamp(item.tier, 0, tiers.length - 1) : tiers.length - 1;
    return [{
      type, count: ['money', 'unicorn', 'crown'].includes(type) ? 1 : clamp(Math.round(Number(item.count) || TOPPINGS[type].count), 1, 24), color: item.color ? colorValue(item.color, null) : null, tier: tierIndex,
      size: pick(item.size, ['small', 'regular', 'big'], 'regular'), // A handful of berries can sit in the middle; a dozen of anything goes round the edge instead of piling up.
      position: item.position === 'center' && (Number(item.count) || 1) <= 3 && !['sprinkles', 'pearls', 'gold-leaf'].includes(type) ? 'center' : null,
      ...(type === 'number-candle' ? { count: 1, label: String(item.label ?? item.text ?? item.number ?? '1').replace(/\D/g, '').slice(0, 3) || '1' } : {})
    }];
  }).slice(0, 12);
  let text = null;
  const rawText = raw.text && typeof raw.text === 'object' ? raw.text : typeof raw.text === 'string' ? { content: raw.text } : null;
  if (rawText && typeof rawText.content === 'string' && rawText.content.trim()) {
    let placement = pick(rawText.placement, TEXT_PLACEMENTS, 'top');
    let tier = Number.isInteger(rawText.tier) ? clamp(rawText.tier, 0, tiers.length - 1) : (placement === 'front' ? 0 : tiers.length - 1);
    // Heart cakes have no flat front, so side writing moves to the top tier.
    if (character || (shape === 'heart' && placement === 'front')) { placement = 'top'; tier = tiers.length - 1; }
    if (placement !== 'front') tier = tiers.length - 1;
    text = { content: rawText.content.trim().replace(/\s+/g, ' ').slice(0, 40), placement, color: colorValue(rawText.color, '#8b2143'), tier };
  }
  return {
    name: typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim().slice(0, 48) : base.name,
    shape,
    character,
    tiers,
    toppings,
    text,
    notes: [...new Set(notes)].slice(0, 6)
  };
}

// ---------- Share links: the whole design lives in the URL so the baker sees the same 3D cake. ----------

export function encodeSpec(spec) {
  const bytes = new TextEncoder().encode(JSON.stringify(spec));
  let binary = '';
  bytes.forEach((b) => { binary += String.fromCharCode(b); });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeSpec(code) {
  try {
    const binary = atob(code.replace(/-/g, '+').replace(/_/g, '/'));
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return normalizeSpec(JSON.parse(new TextDecoder().decode(bytes)));
  } catch {
    return null;
  }
}

// ---------- Human-readable summary for the baker ----------

const inches = (n) => n + '"';
const singular = (label) => label.replace(/leaves$/, 'leaf').replace(/ies$/, 'y').replace(/(ss|sh|ch)es$/, '$1').replace(/(?<!s)s$/, '');
const ordinal = (n) => n + ((n % 100 >= 11 && n % 100 <= 13) ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th'));
export function describeTier(tier, index, total) {
  const name = total === 1 ? 'Cake' : index === 0 ? 'Bottom tier' : index === total - 1 ? 'Top tier' : 'Tier ' + (index + 1);
  const finish = { naked: 'semi-naked', shimmer: 'pearl shimmer', mirror: 'mirror glaze', marble: 'marble' }[tier.finish];
  const parts = [inches(tier.size) + ' ' + colorName(tier.color) + (finish ? ' ' + finish : '')];
  if (tier.pattern.type === 'confetti') parts.push('confetti sprinkles on the side');
  else if (tier.pattern.type === 'swags') parts.push(colorName(tier.pattern.color) + ' vintage swags');
  else if (tier.pattern.type !== 'none') parts.push(colorName(tier.pattern.color) + ' ' + tier.pattern.type);
  if (tier.ombre) parts.push('ombré to ' + colorName(tier.ombre));
  if (tier.drip) parts.push(colorName(tier.drip) + ' drip');
  if (tier.wall) parts.push('KitKat wall');
  if (tier.ribbon) parts.push(colorName(tier.ribbon) + ' ribbon');
  if (tier.border.type !== 'none') parts.push(colorName(tier.border.color) + ' ' + (tier.border.type === 'pearls' ? 'pearl' : 'shell') + ' border');
  return { name, detail: parts.join(' · ') };
}

export function describeTopping(item, total, onBoard = false) {
  const where = onBoard ? 'the cake board' : total > 1 ? (item.tier === total - 1 ? 'top tier' : item.tier === 0 ? 'bottom tier' : 'tier ' + (item.tier + 1)) : 'top';
  const placement = !onBoard && item.position === 'center' ? ' in the centre of the ' : ' on ';
  if (item.type === 'number-candle') return 'number candle “' + item.label + '”' + (item.color ? ' (' + colorName(item.color) + ')' : '') + ' on ' + where;
  const amount = ['sprinkles', 'pearls', 'gold-leaf'].includes(item.type) ? '' : item.count + ' × ';
  const size = item.size === 'big' ? 'big ' : item.size === 'small' ? 'small ' : '';
  const label = TOPPINGS[item.type].label.toLowerCase();
  const name = item.count === 1 && amount ? singular(label) : label;
  return amount + size + name + (item.color ? ' (' + colorName(item.color) + ')' : '') + placement + where;
}

export function describeText(text, total) {
  if (!text) return '';
  const where = text.placement === 'topper' ? 'on a topper' : text.placement === 'front' ? 'on the side' + (total > 1 ? ' of tier ' + (text.tier + 1) : '') : 'on top';
  return '“' + text.content + '” in ' + colorName(text.color) + ', ' + where;
}

export function orderText(spec, link) {
  const lines = ['iimoo Bakehouse · 3D cake request', '', spec.name];
  if (spec.character) {
    lines.push('Shape: ' + spec.character.name + ' sculpture', 'Cake size: ' + inches(spec.tiers[0].size));
  } else {
    lines.push('Shape: ' + spec.shape + ', ' + spec.tiers.length + (spec.tiers.length === 1 ? ' tier' : ' tiers'));
    spec.tiers.forEach((tier, i) => {
      const { name, detail } = describeTier(tier, i, spec.tiers.length);
      lines.push(name + ': ' + detail);
    });
  }
  if (spec.toppings.length) lines.push('Toppings: ' + spec.toppings.map((t) => describeTopping(t, spec.tiers.length, Boolean(spec.character))).join('; '));
  if (spec.text) lines.push('Writing: ' + (spec.character ? '“' + spec.text.content + '” on the cake board' : describeText(spec.text, spec.tiers.length)));
  if (spec.notes.length) lines.push('Notes: ' + spec.notes.join(' '));
  if (link) lines.push('', 'See it in 3D: ' + link);
  return lines.join('\n');
}

// ---------- Offline prompt reader ----------
// Used when the ILMU API is not reachable (no key, offline, GitHub Pages). Understands
// English, Malay and Manglish for the common requests: tiers, colours, toppings, patterns and writing.

const NUMBER_WORDS = { one: 1, a: 1, an: 1, single: 1, two: 2, double: 2, three: 3, triple: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twelve: 12,
  satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5, enam: 6, tujuh: 7, lapan: 8, sembilan: 9, sepuluh: 10 };
const NUMBER_RE = '(\\d+|' + Object.keys(NUMBER_WORDS).join('|') + ')';
const toNumber = (word) => (/^\d+$/.test(word) ? Number(word) : NUMBER_WORDS[word]);
const TIER_WORD = '(?:tiers?|layers?|floors?|stor(?:e)?(?:y|ies|eys)|levels?|tingkat|lapis(?:an)?|层)';

// ---------- Typo tolerance ----------
// Every word the reader understands. A misspelt word ("strawbery", "midle", "thrid") is snapped to the
// closest one, so the offline helper forgives typos the way the AI does.
const VOCABULARY = [...new Set([
  ...Object.keys(COLORS).flatMap((name) => name.split(' ')),
  // Keep only whole words each topping pattern accepts ("macarons", not the fragment "strawberr").
  ...Object.values(TOPPINGS).flatMap(({ words }) => (words.match(/[a-z]{3,}/g) || []).flatMap((w) => [w, w.replace(/s$/, ''), w + 's', w + 'y', w + 'ies']).filter((w) => new RegExp('^(?:' + words + ')$').test(w))),
  'strawberry', 'strawberries', 'cherry', 'cherries', 'blueberry', 'blueberries', 'raspberry', 'raspberries', 'topper', 'candle', 'candles',
  'tier', 'tiers', 'layer', 'layers', 'floor', 'floors', 'level', 'levels', 'storey', 'tingkat', 'lapis',
  'top', 'bottom', 'middle', 'center', 'centre', 'upper', 'lower', 'first', 'second', 'third', 'fourth', 'base', 'tengah', 'atas', 'bawah',
  'dots', 'polka', 'stripes', 'striped', 'drip', 'border', 'shells', 'piping', 'pattern', 'side', 'front',
  'write', 'writing', 'words', 'text', 'message', 'lettering', 'remove', 'without', 'change', 'make', 'only',
  'big', 'large', 'small', 'tiny', 'huge', 'giant', 'round', 'square', 'heart', 'shape', 'shaped', 'cake', 'birthday',
  'ribbon', 'ombre', 'gradient', 'kitkat', 'vintage', 'lambeth', 'korean', 'number', 'digit', 'candle', 'years', 'turning',
  'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'satu', 'dua', 'tiga', 'empat', 'lima',
  'naked', 'semi', 'shimmer', 'pearly', 'pearlescent', 'mirror', 'glaze', 'marble', 'marbled', 'swag', 'swags', 'garland', 'drapes',
  'confetti', 'funfetti', 'rectangle', 'rectangular', 'sheet', 'bento', 'berries', 'fruits', 'fruit', 'mixed', 'theme', 'figurine', 'fondant'
])].filter((word) => word.length >= 3);
// Everyday words that are one letter away from a cake word ("want" → "wang", "leave" → "leaves"): never "correct" them.
const COMMON = ['want', 'wants', 'wanted', 'case', 'cast', 'gets', 'leave', 'beat', 'dawn', 'grade', 'make', 'like', 'have', 'with', 'this', 'that',
  'them', 'then', 'than', 'plus', 'also', 'just', 'need', 'cute', 'nice', 'love', 'same', 'size', 'name', 'note', 'date', 'time', 'very', 'much',
  'many', 'here', 'there', 'where', 'wait', 'word', 'give', 'gift', 'girl', 'boys', 'wife', 'kids', 'year', 'sure', 'please', 'pick', 'today',
  'cover', 'full', 'half', 'look', 'around', 'behind', 'under', 'over', 'each', 'every', 'more', 'some', 'cool', 'bake', 'sweet', 'mine', 'more'];
const KNOWN = new Set([...VOCABULARY, ...COMMON]);

// Optimal string alignment distance: insertions, deletions, substitutions and swapped neighbours cost 1.
function editDistance(a, b, limit) {
  if (Math.abs(a.length - b.length) > limit) return limit + 1;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j += 1) d[0][j] = j;
  for (let i = 1; i <= a.length; i += 1) {
    let best = Infinity;
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      best = Math.min(best, d[i][j]);
    }
    if (best > limit) return limit + 1;
  }
  return d[a.length][b.length];
}

export function fixTypos(text) {
  return text.replace(/[a-z]{3,}/g, (word) => {
    if (KNOWN.has(word) || word === 'qquoteq') return word;
    if (word.length === 3) {
      // Short words only get swapped-letter fixes ("tpo" → "top", "rde" → "red"), so "too" and "the" stay put.
      const swaps = [word[1] + word[0] + word[2], word[0] + word[2] + word[1]];
      return swaps.find((s) => KNOWN.has(s)) || word;
    }
    const limit = word.length >= 7 ? 2 : 1;
    let best = null, bestDistance = limit + 1;
    for (const candidate of VOCABULARY) {
      // Same first letter keeps everyday words ("make", "want") from being "corrected" into cake words.
      if (candidate[0] !== word[0]) continue;
      const distance = editDistance(word, candidate, limit);
      if (distance < bestDistance) { best = candidate; bestDistance = distance; }
    }
    return best || word;
  });
}

const CENTRE = /\b(?:in|on|at)?\s*(?:the\s+)?(?:very\s+)?(?:middle|center|centre|tengah)\b(?![\s-]*(?:tiers?|layers?|floors?|levels?|tingkat|one)\b)/;
const BIG = /\b(?:big|bigger|large|huge|giant|jumbo|besar)\b/;
const SMALL = /\b(?:small|smaller|tiny|mini|little|kecil)\b/;

function tierReference(clause, total) {
  if (/\b(?:bottom|base|lowest|first|1st|paling bawah|bawah)\b/.test(clause) && new RegExp(TIER_WORD).test(clause + ' tier')) return 0;
  // "middle" alone means the centre of the top; "middle tier" / "middle one" means a tier.
  if (/\b(?:middle|tengah)[\s-]*(?:tiers?|layers?|floors?|levels?|tingkat|one)\b/.test(clause)) return total >= 3 ? Math.floor(total / 2) : 0;
  if (/\b(?:second|2nd|kedua)\b/.test(clause)) return Math.min(1, total - 1);
  if (/\b(?:third|3rd|ketiga)\b/.test(clause)) return 2;
  if (/\b(?:fourth|4th|keempat)\b/.test(clause)) return 3;
  if (/\b(?:top|upper|highest|atas|paling atas)\b/.test(clause)) return total - 1;
  if (/\b(?:bottom|base|lowest|bawah)\b/.test(clause)) return 0;
  return null;
}

// Ways customers ask to take something off: "remove", "no", "delete", "take out", "get rid of", "buang", "cabut", "tak nak".
const REMOVE_RE = '(?:no|without|remove|delete|take (?:away|out|off)|get rid of|tanpa|buang|cabut|keluarkan|tak nak|x nak)';

export function resolveCharacter(prompt, current, proposed) {
  const text = String(prompt).toLowerCase().replace(/[“"‘「][^”"’」]*[”"’」]/g, '');
  const colour = text.match(new RegExp('\\b(' + COLOR_RE + ')\\s+(?:(?:main |base )?frosting|body|fondant)\\b'))?.[1]
    || text.match(new RegExp('\\b(?:make (?:it|the body) |(?:body|frosting) colou?r[ :]+)(' + COLOR_RE + ')\\s*(?:[.!?]|$)'))?.[1]
    || (/\b(?:cartoon|character|mascot|monster|robot|dragon)\b/.test(text) ? text.match(new RegExp('\\b(' + COLOR_RE + ')\\s+(?:cartoon|character|mascot|monster|robot|dragon)\\b'))?.[1] : null);
  const paint = colorValue(colour, null);
  const described = characterForPrompt(prompt, paint, current?.name);
  if (described === null) return null;
  const candidate = normalizeCharacter(proposed);
  if (described && described.model !== 'custom') {
    if (!paint && current?.model === described.model) return current;
    return described;
  }
  const target = characterTarget(prompt, current?.name);
  const changingCharacter = target && current && target.toLowerCase() !== current.name.toLowerCase();
  if (candidate && !(changingCharacter && candidate.name === current.name)) return candidate;
  if (described) return normalizeCharacter(described);
  if (changingCharacter) return null;
  if (paint && current && current.model !== 'custom') return { ...current, color: paint };
  return current || null;
}

export function parsePrompt(prompt, current) {
  const spec = current ? JSON.parse(JSON.stringify(current)) : emptySpec();
  const source = String(prompt || '');
  spec.character = resolveCharacter(source, spec.character);
  const guidedFlavour = source.match(/^flavou?r:\s*([^\n.]{1,60})$/im)?.[1].trim();
  if (guidedFlavour) spec.notes = [...(spec.notes || []), 'Requested flavour: ' + guidedFlavour + '.'];
  const details = source.replace(/^flavou?r:[^\n]*(?:\n|$)/im, '');
  // Pull out the writing first so words inside it ("Happy Birthday Mum") are not read as instructions.
  const guidedWriting = details.match(/^write “([^\n”]{1,40})”\s*$/im);
  const quoted = guidedWriting || details.match(/[“"'‘「]([^“”"'’」]{1,40})[”"'’」]/);
  let lettering = quoted?.[1]?.trim();
  let text = fixTypos((guidedWriting ? details.replace(guidedWriting[0], 'write qquoteq') : details)
    .replace(/[“"'‘「][^“”"'’」]{1,40}[”"'’」]/g, ' qquoteq ').toLowerCase());
  if (!lettering) {
    const unquoted = text.match(/\b(?:write|written|writing|words?|wording|says?|saying|tulis(?:kan)?|ayat|message)\b\s*(?:of|is|as|:|-)?\s*([a-z0-9 !&'’]{2,40}?)(?=$|[.,;]| on the | at the | in )/);
    const words = unquoted?.[1].trim().replace(/^(?:to|to say|to read|into)\s+/, '');
    const notWriting = new RegExp('^(?:on|it|the|in|at|bigger|smaller|larger|colou?r|' + COLOR_RE + ')\\b');
    // "a candle that says 18" is a number candle, not writing.
    const candleNumber = /^\d{1,3}$/.test(words || '') && /\b(?:candles?|lilin)\b[\w\s]{0,15}$/.test(text.slice(0, unquoted.index));
    if (words && !notWriting.test(words) && !candleNumber) {
      lettering = words.replace(/\b\w/g, (c) => c.toUpperCase());
      text = text.replace(unquoted[1], ' qquoteq ');
    }
  }

  // Shape
  // "square chocolate cake" too: square and heart may have a few words before "cake" (round and love may not: "ribbon round the cake", "I love this cake").
  const shape = text.match(/\b(round|circle|bulat|square|segi empat|heart|love|hati)\b(?=[\s-]*(?:shape|shaped|cake|kek|bentuk))/)?.[1]
    || text.match(/\b(square|heart|hati)\b(?=[\s-]+(?:[a-z]+\s+){1,3}(?:cake|kek)\b)(?![\s-]+(?:shaped?\s+)?(?:toppers?|sprinkles?|candles?|cookies?|on|in|at)\b)/)?.[1]
    || text.match(/\b(?:shaped like|in the shape of|shape|bentuk)\s*:?\s*(?:(?:a|to)\s+)?(round|circle|bulat|square|heart|hati)\b/)?.[1];
  if (shape) spec.shape = /square|segi/.test(shape) ? 'square' : /heart|love|hati/.test(shape) ? 'heart' : 'round';
  if (/\b(?:rectangle|rectangular|oblong|sheet cake|segi empat tepat|long cake)\b/.test(text)) spec.shape = 'rectangle';
  // A bento (lunchbox) cake is one small 4" tier.
  const bento = /\bbento\b|\blunch ?box cake\b/.test(text);
  if (bento) {
    spec.tiers = [{ ...spec.tiers[0], size: 4, height: 'short' }];
    spec.toppings.forEach((t) => { t.tier = 0; });
    spec.notes = [...(spec.notes || []), 'Bento cake: 4" in a lunchbox, usually with a plastic fork.'];
  }
  // "Loaded with berries" / "mixed fruit" are several fruits at once.
  text = text.replace(/\b(?:mixed\s+|fresh\s+|loaded\s+(?:with\s+)?|lots of\s+)?berries\b/g, ' 4 strawberries 8 blueberries 4 raspberries ')
    .replace(/\b(?:mixed|fresh|assorted|campur)\s+fruits?\b|\bbuah[\s-]*buahan\b|\bfruits\b/g, ' 3 strawberries 3 kiwi slices 4 grapes 4 mango 6 blueberries ');

  // Number of tiers
  let tierCount = null;
  const counted = text.match(new RegExp('\\b' + NUMBER_RE + '[\\s-]*' + TIER_WORD));
  if (counted) tierCount = toNumber(counted[1]);
  const kekTingkat = text.match(/\b(?:kek|cake)\s+(\d|dua|tiga|empat)\s+(?:tingkat|tier|layer|floor)/);
  if (kekTingkat) tierCount = toNumber(kekTingkat[1]);
  if (!tierCount) {
    if (new RegExp('\\b(?:fourth|4th|keempat)\\s+' + TIER_WORD).test(text)) tierCount = 4;
    else if (new RegExp('\\b(?:third|3rd|ketiga)\\s+' + TIER_WORD).test(text)) tierCount = 3;
    else if (new RegExp('\\b(?:second|2nd|kedua)\\s+' + TIER_WORD).test(text)) tierCount = 2;
    if (tierCount && current && current.tiers.length >= tierCount) tierCount = null;
  }
  if (tierCount) {
    tierCount = clamp(tierCount, 1, 4);
    const sizes = defaultTierSizes(tierCount);
    const template = spec.tiers[spec.tiers.length - 1];
    spec.tiers = sizes.map((size, i) => ({ ...JSON.parse(JSON.stringify(spec.tiers[i] || template)), size }));
    spec.toppings.forEach((t) => { t.tier = Math.min(t.tier, tierCount - 1); });
  }
  const size = text.match(/\b(\d{1,2})[ -]?\s*(?:inch(?:es)?|inci)\b/);
  if (size) spec.tiers[0].size = Number(size[1]);
  const total = spec.tiers.length;
  const everyTier = (fn) => spec.tiers.forEach(fn);

  // Removing candles comes first, so "remove the candle 19" does not read as "add a 19 candle". It takes off plain
  // and number candles alike: "no candle", "remove the 19 candle", "delete number candle", "buang lilin", "remove 19".
  const label = spec.toppings.find((t) => t.type === 'number-candle')?.label;
  const candleOff = text.match(new RegExp('\\b' + REMOVE_RE + '\\b[\\w\\s]{0,15}?\\b((?:\\d{1,3}(?:st|nd|rd|th)?\\s+)?(?:number\\s+|digit\\s+|age\\s+)?(?:candles?|lilin)\\b(?:\\s+(?:no\\.?\\s*|number\\s+|nombor\\s+)?\\d{1,3}\\b)?)'))
    || (label && text.match(new RegExp('\\b' + REMOVE_RE + '\\s+(?:the\\s+)?(?:number\\s+)?(' + label + ')\\b(?!\\s*[a-z])')));
  if (candleOff) {
    spec.toppings = spec.toppings.filter((t) => t.type !== 'candle' && t.type !== 'number-candle');
    text = text.replace(candleOff[1], ' ');
  }

  // Number candles: "candle for 18 age", "candle 1 and candle 8", "number candle 21", "18th birthday number candle", "lilin nombor 5".
  const numberCandle = candleOff ? null : (() => {
    const candle = '(?:number\\s+|digit\\s+|age\\s+)?(?:candles?|lilin)';
    const singles = [...text.matchAll(new RegExp('\\b' + candle + '\\s+(?:no\\.?\\s*|number\\s+|nombor\\s+|angka\\s+)?(\\d)(?!\\d)', 'g'))];
    if (singles.length > 1) return { digits: singles.map((m) => m[1]).join(''), phrases: singles.map((m) => m[0]) };
    // Up to four small words may sit between the candle and the number: "candle ages 18", "candle that says 18",
    // "change the candle to 18", "candle for my 18 birthday". A number followed by a topping is a count, not an age
    // ("candle with 2 strawberries").
    const filler = '(?:(?:for|of|with|that|which|says?|saying|shows?|showing|reads?|to|be|is|as|ages?|aged|age|umur|my|her|his|their|the|a|no\\.?|number|nombor|angka|=|:)\\s*){0,4}';
    const notCount = '(?!\\s*(?:x\\s*)?(?:' + Object.values(TOPPINGS).map((t) => t.words).join('|') + '|tiers?|layers?|floors?|tingkat|inch|")\\b)';
    const after = text.match(new RegExp('\\b' + candle + '\\s+' + filler + '(\\d{1,3})(?:st|nd|rd|th)?\\b' + notCount + '(?:\\s+(?:age|years?(?: old)?|tahun|birthday|bday))?'));
    if (after) return { digits: after[1], phrases: [after[0]] };
    const before = text.match(/\b(\d{1,3})(?:st|nd|rd|th)?\s*(?:years?\s*old\s*|age\s*)?(number\s+|digit\s+)?(?:candles?|lilin)\b/);
    if (before && (before[2] || Number(before[1]) > 12 || /(?:st|nd|rd|th)\s*(?:candle|lilin)/.test(before[0]))) return { digits: before[1], phrases: [before[0]] };
    // An age said anywhere plus ONE candle ("turning 18, add a candle", "18th birthday with a candle") means a number
    // candle. A counted "3 candles" stays as plain candles.
    const ageCandle = text.match(/\b(?:number|digit|age)\s+candles?\b|\blilin (?:nombor|angka|umur)\b/)
      || (!/\b(?:\d+|two|three|four|five|six|seven|eight|nine|ten|some|few|many)\s+(?:candles|lilin)\b/.test(text) && text.match(/\b(?:a\s+|one\s+|the\s+)?(?:candle|lilin)\b/));
    if (ageCandle) {
      const age = text.match(/\b(?:age|aged|umur|turning|turns|berusia)\s+(\d{1,3})\b|\b(\d{1,3})(?:st|nd|rd|th)?\s*(?:birthday|bday|years?\s*old|tahun|yo)\b/);
      if (age) return { digits: age[1] || age[2], phrases: [ageCandle[0]] };
    }
    return null;
  })();
  if (numberCandle) {
    // A single plain candle becomes the number candle ("make the candle 18"); a set of several candles stays.
    spec.toppings = spec.toppings.filter((t) => t.type !== 'number-candle' && !(t.type === 'candle' && t.count <= 1));
    spec.toppings.push({ type: 'number-candle', count: 1, label: numberCandle.digits.slice(0, 3), color: null, tier: total - 1, size: 'regular', position: null });
    numberCandle.phrases.forEach((phrase) => { text = text.replace(phrase, ' '); });
  }

  // Work clause by clause so "red dots on the second tier" stays together.
  const clauses = text.split(/[.;!?\n]|,(?!\s*\d)|\band then\b|\bthen\b|\bdan\b|\band\b(?=\s+(?:the|a|an|some|put|add|make|write|with|on|i|it|tier|layer|floor|\d))/).map((c) => c.trim()).filter(Boolean);
  const toppingTypes = Object.entries(TOPPINGS).sort((a, b) => b[1].words.length - a[1].words.length);
  const removed = new Set();
  let letteringColor = null;
  for (const clause of clauses) {
    const tier = tierReference(clause, total);
    let rest = clause;

    // Removal: "no sprinkles", "remove the banana", "without candles"
    for (const [type, { words }] of toppingTypes) {
      if (new RegExp('\\b' + REMOVE_RE + '\\b[\\w\\s]{0,12}?\\b(?:' + words + ')\\b').test(clause)) {
        removed.add(type);
        rest = rest.replace(new RegExp('\\b(?:' + words + ')\\b', 'g'), ' ');
      }
    }
    if (/\b(?:no|remove|without|tanpa|buang)\b[\w\s]{0,8}\b(?:writing|words?|text|message|tulisan)\b/.test(clause)) { spec.text = null; lettering = null; }
    if (/\b(?:no|remove|without|tanpa|buang)\b[\w\s]{0,8}\b(?:dots?|polka|stripes?|pattern|corak)\b/.test(clause)) {
      (tier === null ? spec.tiers : [spec.tiers[tier]]).forEach((t) => { t.pattern.type = 'none'; });
      continue;
    }

    // Patterns on the side: "red dots", "polka dot", "blue stripes", "gold stars on the side"
    const pattern = rest.match(new RegExp('(?:(' + COLOR_RE + ')\\s+)?(?:polka[\\s-]*)?\\b(dots?|polka[\\s-]*dots?|bintik|titik|stripes?|striped|belang|(?:stars?|hearts?)(?=[\\w\\s]{0,20}\\b(?:side|sides|around|all over|sekeliling|tepi)\\b))'));
    if (pattern) {
      const kind = /dot|polka|bintik|titik/.test(pattern[2]) ? 'dots' : /stripe|belang/.test(pattern[2]) ? 'stripes' : /star/.test(pattern[2]) ? 'stars' : 'hearts';
      const color = colorValue(pattern[1]?.replace(/\s+/g, ' '), null) || (rest.match(new RegExp('\\b' + COLOR_RE + '\\b'))?.[0] && colorValue(rest.match(new RegExp('\\b' + COLOR_RE + '\\b'))[0].replace(/\s+/g, ' '), null));
      (tier === null ? spec.tiers : [spec.tiers[tier]]).forEach((t) => {
        t.pattern = { type: kind, color: color || (t.pattern.type !== 'none' ? t.pattern.color : '#d7263d') };
      });
      rest = rest.replace(pattern[0], ' ');
      if (pattern[1]) rest = rest.replace(new RegExp('\\b' + pattern[1] + '\\b'), ' ');
    }

    // Drip: "chocolate drip", "pink drip"
    const drip = rest.match(new RegExp('(?:(' + COLOR_RE + ')\\s+)?(?:ganache\\s+)?drips?|drip(?:ping)?\\s+(?:of\\s+)?(' + COLOR_RE + ')'));
    if (drip) {
      const color = colorValue((drip[1] || drip[2] || 'chocolate').replace(/\s+/g, ' '), '#5b3428');
      (tier === null ? spec.tiers : [spec.tiers[tier]]).forEach((t) => { t.drip = color; });
      rest = rest.replace(drip[0], ' ');
    }

    // Borders
    const border = rest.match(new RegExp('(?:(' + COLOR_RE + ')\\s+)?(pearls?|shells?|piping|border|rope)\\s*(?:border|piping|trim)?'));
    if (border && !new RegExp('\\b(?:sugar|edible)\\s+pearls?').test(rest)) {
      const type = /shell|rope|piping/.test(border[2]) ? 'shells' : /no/.test(rest) ? 'none' : 'pearls';
      (tier === null ? spec.tiers : [spec.tiers[tier]]).forEach((t) => {
        t.border = { type, color: colorValue(border[1]?.replace(/\s+/g, ' '), t.border.color) };
      });
      rest = rest.replace(border[0], ' ');
    }
    if (/\bno (?:border|piping)\b/.test(clause)) everyTier((t) => { t.border.type = 'none'; });
    const tiersHere = tier === null ? spec.tiers : [spec.tiers[tier]];
    // Korean "vintage" / Lambeth piping is shell piping top and bottom.
    if (/\b(?:vintage|lambeth|korean)\b/.test(rest)) tiersHere.forEach((t) => { t.border.type = 'shells'; });

    // KitKat wall round the side
    if (/\bkit\s?kats?\b/.test(rest)) {
      if (/\b(?:no|remove|without|tanpa|buang)\b[\w\s]{0,8}\bkit\s?kats?\b/.test(rest)) tiersHere.forEach((t) => { t.wall = null; });
      else tiersHere.forEach((t) => { t.wall = 'kitkat'; });
      rest = rest.replace(/\bkit\s?kats?\b(?:\s+(?:wall|around|round|fence|keliling))?/, ' ');
    }

    // Ribbon band: "pink ribbon", "ribbon around the cake", "reben merah" (a "ribbon bow" is a topping instead)
    const ribbon = rest.match(new RegExp('(?:(' + COLOR_RE + ')\\s+)?\\b(?:ribbons?|reben)\\b(?!\\s+bows?)(?:\\s+(' + COLOR_RE + '))?'));
    if (ribbon) {
      if (/\b(?:no|remove|without|tanpa|buang)\b[\w\s]{0,8}\b(?:ribbons?|reben)\b/.test(rest)) tiersHere.forEach((t) => { t.ribbon = null; });
      else {
        const color = colorValue((ribbon[1] || ribbon[2] || '').replace(/\s+/g, ' '), null);
        (tier === null ? [spec.tiers[0]] : tiersHere).forEach((t) => { t.ribbon = color || t.ribbon || '#f4a7bb'; });
      }
      rest = rest.replace(ribbon[0], ' ');
    }

    // Ombré: "pink ombre", "ombre from blue to white", "gradient purple"
    const ombre = rest.match(new RegExp('(?:(' + COLOR_RE + ')\\s+)?\\b(?:ombre|ombré|gradient|fade)\\b(?:\\s+(?:from\\s+)?(' + COLOR_RE + '))?(?:\\s+(?:to|into|ke)\\s+(' + COLOR_RE + '))?'));
    if (ombre) {
      const c1 = colorValue((ombre[1] || ombre[2] || '').replace(/\s+/g, ' '), null);
      const c2 = colorValue((ombre[3] || '').replace(/\s+/g, ' '), null);
      tiersHere.forEach((t) => {
        if (c1 && c2) { t.color = c1; t.ombre = c2; } else if (c1) { t.ombre = '#fbf7f0'; t.color = c1; } else t.ombre = '#fbf7f0';
      });
      rest = rest.replace(ombre[0], ' ');
    }

    // Finish: "semi naked", "pearl shimmer", "mirror glaze", "marble"
    const finish = rest.match(/\b(?:semi[\s-]*)?naked\b|\brustic\b|\bshimmer(?:ing|y)?\b|\bpearl(?:y|escent)? (?:finish|shimmer|effect)\b|\bmetallic finish\b|\bmirror(?:[\s-]*glaze)?\b|\bglazed?\s+(?:cake|finish|kek)\b|\bmarbl(?:e|ed|ing)\b/);
    if (finish) {
      const kind = /naked|rustic/.test(finish[0]) ? 'naked' : /shimmer|pearl|metallic/.test(finish[0]) ? 'shimmer' : /mirror|glaze/.test(finish[0]) ? 'mirror' : 'marble';
      const off = /\b(?:no|remove|without|tanpa|buang)\b[\w\s]{0,8}$/.test(rest.slice(0, finish.index));
      tiersHere.forEach((t) => { t.finish = off ? 'buttercream' : kind; });
      rest = rest.replace(finish[0], ' ');
    }

    // Vintage swags (draped garlands) and confetti (funfetti sprinkles) on the side
    const swag = rest.match(new RegExp('(?:(' + COLOR_RE + ')\\s+)?\\b(?:swags?|garlands?|drapes?|draping)\\b'));
    if (swag) {
      const color = colorValue(swag[1]?.replace(/\s+/g, ' '), null);
      tiersHere.forEach((t) => { t.pattern = { type: 'swags', color: color || '#ffffff' }; });
      rest = rest.replace(swag[0], ' ');
    }
    if (/\b(?:confetti|funfetti)\b/.test(rest)) {
      tiersHere.forEach((t) => { t.pattern = { type: 'confetti', color: t.pattern.color }; });
      rest = rest.replace(/\b(?:confetti|funfetti)\b(?:\s+sprinkles?)?/, ' ');
    }

    // Toppings with optional count and colour: "3 strawberries", "pink flowers", "banana"
    for (const [type, { words, count }] of toppingTypes) {
      if (removed.has(type)) continue;
      const re = new RegExp('(?:\\b' + NUMBER_RE + '\\s+)?(?:(' + COLOR_RE + ')\\s+)?(?:fresh\\s+|whole\\s+|small\\s+|big\\s+|mini\\s+)?\\b(?:' + words + ')\\b');
      const found = rest.match(re);
      if (!found) continue;
      // "A strawberry cake" is a cake covered in strawberries, not one strawberry.
      const styleOfCake = /^\s*(?:cake|kek)\b/.test(rest.slice(found.index + found[0].length));
      const number = found[1] && !(styleOfCake && /^(?:a|an)$/.test(found[1])) ? toNumber(found[1]) : null;
      // "Mint leaves" are green leaves, not mint-coloured ones.
      const color = type === 'mint-leaf' && /^mint/.test(found[2] || '') ? null : colorValue(found[2]?.replace(/\s+/g, ' '), null);
      const centre = CENTRE.test(clause);
      const size = BIG.test(clause) ? 'big' : SMALL.test(clause) ? 'small' : null;
      // Something "in the middle" goes on the centre of the top tier.
      const targetTier = centre ? total - 1 : tier ?? total - 1;
      const existing = spec.toppings.find((t) => t.type === type && t.tier === targetTier);
      // "a big strawberry", "one strawberry" mean exactly one.
      const single = !styleOfCake && /\b(?:a|an|one|satu|sebiji)\s+(?:[a-z]+\s+){0,2}$/.test(rest.slice(0, found.index) + ' ');
      const amount = number || (centre || single ? 1 : type === 'banana' && /bananas|pisang-pisang/.test(found[0]) ? 2 : count);
      if (existing) {
        existing.count = number || (centre ? 1 : existing.count);
        if (color) existing.color = color;
        if (size) existing.size = size;
        if (centre) existing.position = 'center';
      } else spec.toppings.push({ type, count: amount, color, tier: targetTier, size: size || 'regular', position: centre ? 'center' : null });
      rest = rest.replace(found[0], ' ');
    }

    // Writing colour: "gold writing", "words in black"
    const WRITING = '(?:writing|words?|text|letters?|lettering|tulisan|ayat|qquoteq)';
    const textColor = rest.match(new RegExp('(' + COLOR_RE + ')\\s+' + WRITING + '|' + WRITING + '\\s+(?:qquoteq\\s+)?(?:in\\s+|warna\\s+)?(' + COLOR_RE + ')'));
    if (textColor && (lettering || spec.text)) {
      letteringColor = colorValue((textColor[1] || textColor[2]).replace(/\s+/g, ' '), null);
      rest = rest.replace(textColor[0], ' ');
    }

    // Whatever colour is left belongs to the frosting: "pink cake", "second tier blue", "kek warna hijau"
    const frosting = rest.match(new RegExp('\\b(' + COLOR_RE + ')\\b'));
    if (frosting && !/\bqquoteq\b/.test(rest.slice(0, rest.indexOf(frosting[0])).slice(-6))) {
      const color = colorValue(frosting[1].replace(/\s+/g, ' '), null);
      if (color) (tier === null ? spec.tiers : [spec.tiers[tier]]).forEach((t) => { t.color = color; });
    }
  }
  spec.toppings = spec.toppings.filter((t) => !removed.has(t.type));
  // A number candle with no number given: ask the baker to confirm instead of guessing.
  if (spec.toppings.some((t) => t.type === 'number-candle' && !t.label)) {
    spec.toppings = spec.toppings.filter((t) => !(t.type === 'number-candle' && !t.label));
    spec.notes = [...(spec.notes || []), 'Customer wants a number candle. Please confirm the age.'];
  }

  // Popular requests the preview can't draw still reach the baker as notes.
  const NOTE_RULES = [
    [/\b(?:figurines?|fondant (?:characters?|figures?|toppers?)|toys?|cartoon characters?|patung)\b/, 'Customer wants a figurine or fondant character. Please confirm which one.'],
    [/\b(?:photo|picture|gambar|edible (?:print|image|photo))\b/, 'Customer wants an edible photo print. Ask them to send the picture.'],
    [/\b(?:pinata|surprise inside|hidden (?:candy|sweets)|gender reveal)\b/, 'Customer wants a surprise inside (piñata or reveal). Please confirm the filling.'],
    [/\bmoney (?:pull|box)\b|\bpull[\s-]*out money\b|\bduit tarik\b/, 'Money pull cake: customer provides the notes; confirm the amount.'],
    [/\b(?:flavou?rs?|perisa|rasa|red velvet|tiramisu|matcha|pistachio|durian|cheese ?cake|ondeh|biscoff flavou?r|chocolate moist|moist chocolate)\b/, 'Customer mentioned a flavour. Please confirm the sponge and filling.'],
    [/\b(?:eggless|no eggs?|halal|no alcohol|alcohol[\s-]*free|nut[\s-]*free|allerg(?:y|ies|ic)|vegan|gluten|less sugar|kurang manis)\b/, 'Customer has a dietary request. Please check it before baking.'],
    [/\b(?:tomorrow|today|tonight|esok|lusa|this (?:week|weekend|friday|saturday|sunday)|on \d{1,2}(?:st|nd|rd|th)?\s*(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)|delivery|deliver|pick ?up|hantar|ambil)\b/, 'Customer mentioned a date, pickup or delivery. Please confirm it.']
  ];
  for (const [rule, note] of NOTE_RULES) if (rule.test(text) && !(spec.character && note.includes('figurine'))) spec.notes = [...(spec.notes || []), note];

  // Only treat "on the side / on top" as the writing's position when it follows the writing itself.
  const near = (where) => new RegExp('\\b(?:write|written|writing|words?|wording|text|lettering|message|tulis\\w*|tulisan|ayat|qquoteq)\\b[^.,;!?]{0,40}?(?:' + where + ')').test(text);
  const asked = near('\\b(?:on|at)\\s+(?:the\\s+)?(?:side|front)\\b|\\btepi\\b|\\bdepan\\b') ? 'front'
    : /\btopper\b/.test(text) ? 'topper' : near('\\b(?:on|at)\\s+(?:the\\s+)?top\\b|\\bdi atas\\b') ? 'top' : null;
  if (lettering) {
    // On tiered cakes the bottom tier's front is the easiest place to read the writing.
    const placement = asked || spec.text?.placement || (total > 1 && spec.shape !== 'heart' ? 'front' : 'top');
    spec.text = { content: lettering, placement, color: letteringColor || spec.text?.color || '#8b2143', tier: placement === 'front' ? 0 : total - 1 };
  } else if (!spec.text && /\b(?:words?|writing|text|message|tulis\w*|ayat)\b/.test(text) && !/\b(?:no|without|tanpa|remove)\b[\w\s]{0,8}\b(?:words?|writing|text)/.test(text)) {
    spec.notes = [...(spec.notes || []), 'Customer wants writing on the cake. Please confirm the words.'];
  } else if (spec.text) {
    if (letteringColor) spec.text.color = letteringColor;
    if (asked) { spec.text.placement = asked; spec.text.tier = asked === 'front' ? 0 : total - 1; }
  }
  // Name a new cake; after a change, rename it only if the old name was our own automatic one
  // (so removing the 19 candle no longer leaves "19th birthday cake"), never a name the AI chose.
  if (!current || spec.character?.model !== current.character?.model || current.name === autoName(current)) spec.name = autoName(spec);
  return normalizeSpec(spec);
}

function autoName(spec) {
  if (spec.character) return spec.character.name + ' cake';
  const bits = [];
  if (spec.tiers.length > 1) bits.push(spec.tiers.length + '-tier'); else if (spec.shape !== 'round') bits.push(spec.shape);
  const garnish = ['sprinkles', 'pearls', 'gold-leaf', 'mint-leaf', 'candle', 'sparkler', 'balloon'];
  const main = spec.toppings.find((t) => ['money', 'unicorn', 'number-candle'].includes(t.type)) || spec.toppings.find((t) => !garnish.includes(t.type)) || spec.toppings[0];
  if (main && TOPPINGS[main.type]) bits.push(main.type === 'number-candle' ? ordinal(main.label) + ' birthday' : { money: 'money', unicorn: 'unicorn' }[main.type] || singular(TOPPINGS[main.type].label.toLowerCase()));
  return bits.length ? bits.join(' ').replace(/^./, (c) => c.toUpperCase()) + ' cake' : 'Your cake';
}
