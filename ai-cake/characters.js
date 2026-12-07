/* Sculpted cake recipes, built from rounded volumes in cake-board coordinates. */

const ivory = '#fff6e6';
const ink = '#302532';
const blush = '#ee8397';
const scarlet = '#e84a59';
const gold = '#f9c447';
const recipes = [
  { model: 'doraemon', name: 'Doraemon', match: /\bdoraemon\b/i, color: '#258ed5' },
  { model: 'pikachu', name: 'Pikachu', match: /\bpikachu\b/i, color: '#f7cc43' },
  { model: 'kirby', name: 'Kirby', match: /\bkirby\b/i, color: '#f5a7c8' },
  { model: 'hello-kitty', name: 'Hello Kitty', match: /\bhello[\s-]+kitty\b/i, color: '#fff5e9' },
  { model: 'spongebob', name: 'SpongeBob', match: /\bsponge[\s-]*bob\b/i, color: '#f1d84b' },
  { model: 'minion', name: 'Minion', match: /\b(?:minions?|bob the minion)\b/i, color: '#f5cc4d' }
];

export const CHARACTER_MODELS = [...recipes.map(({ model }) => model), 'custom'];
export const CHARACTER_PARTS = ['oval', 'block', 'cone'];
const recipeFor = (text) => recipes.find(({ match }) => match.test(text));
const hexColor = (value, fallback) => /^#[\da-f]{6}$/i.test(value) ? value.toLowerCase() : fallback;
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

export function normalizeCharacter(raw) {
  if (!raw || !CHARACTER_MODELS.includes(raw.model)) return null;
  const recipe = recipes.find(({ model }) => model === raw.model);
  if (recipe) return { model: recipe.model, name: recipe.name, color: hexColor(raw.color, recipe.color) };
  const triple = (input) => Array.isArray(input) && input.length === 3 && input.every(Number.isFinite);
  const parts = (Array.isArray(raw.parts) ? raw.parts : []).slice(0, 32).flatMap((item) => {
    if (!CHARACTER_PARTS.includes(item?.shape) || !triple(item.center) || !triple(item.size)) return [];
    return [{
      shape: item.shape,
      center: item.center.map((n, i) => clamp(n, i === 1 ? 0 : -100, i === 1 ? 220 : 100)),
      size: item.size.map((n) => clamp(n, 1, 105)),
      rotation: Number.isFinite(item.rotation) ? clamp(item.rotation, -180, 180) : 0,
      color: hexColor(item.color, '#ad83d5')
    }];
  });
  if (!parts.some(({ size }) => Math.max(...size) >= 22 && Math.min(...size) >= 6)) return null;
  const name = typeof raw.name === 'string' ? raw.name.trim().slice(0, 42) : '';
  return { model: 'custom', name: name || 'Custom character', parts };
}

const unquoted = (prompt) => String(prompt).replace(/[“"‘「][^”"’」]*[”"’」]/g, '');
const sculpted = /\b(?:sculpt(?:ed|ure)?|carved|shaped like|in the shape of|bentuk watak)\b/i;

export function characterTarget(prompt, currentName = '') {
  const text = unquoted(prompt).trim();
  const replacement = text.match(/\breplace\s+([^\n.!?]+?)\s+with\s+([^\n.!?,]+?)(?=\s+(?:with|wearing|for|in|and)\b|[\n.!?,]|$)/i);
  const oldSubject = replacement?.[1].trim().replace(/^(?:the|my)\s+/i, '');
  const isReplacingCharacter = oldSubject && (recipeFor(oldSubject) || /^(?:character|sculpture)$/i.test(oldSubject) || oldSubject.toLowerCase() === currentName.toLowerCase());
  const directed = (isReplacingCharacter ? replacement[2] : '') ||
    text.match(/\b(?:shaped like|in the shape of|sculpture of|(?:change|switch) (?:the )?(?:character|sculpture) to)\s+([^\n.!?,]+?)(?=\s+(?:with|wearing|for|in|and)\b|[\n.!?,]|$)/i)?.[1];
  if (directed) return directed.replace(/^(?:a|an|the)\s+/i, '').trim();
  const named = text.match(/^(?:(?:[Aa]n?|[Tt]he)\s+)?([A-Z][\p{L}\d-]+(?:\s+[A-Z][\p{L}\d-]+){0,2})\s+(?:birthday\s+)?[Cc]ake\b/u)?.[1];
  const ordinary = /\b(?:birthday|chocolate|vanilla|strawberry|pandan|buttercream|coffee|carrot|matcha|cheese|red velvet|chiffon|sponge|lemon|rainbow|marble|wedding|vintage|space|pistachio|floral|fruit|pink|blue|short|coconut|durian|tiramisu|oreo|biscoff)\b/i;
  return named && !ordinary.test(named) ? named : '';
}

export function requestsStandardCake(prompt) {
  const text = unquoted(prompt);
  const known = recipeFor(text)?.match.exec(text);
  if (/\b(?:remove|without|no)\s+(?:the\s+)?(?:character|sculpture)\b/i.test(text) ||
    /\b(?:shaped like|in the shape of)\s+(?:a\s+)?(?:circle|heart|square|rectangle)\b/i.test(text) ||
    /\b(?:figurine|edible print|photo print|character topper|fondant topper)\b|\b(?:as|for) (?:a |the )?topper\b|\btopper (?:of|with)\b/i.test(text) ||
    (known && /^\s+(?:cake )?topper\b/i.test(text.slice(known.index + known[0].length)))) return true;
  return !sculpted.test(text) &&
    /\b(?:round|circle|square|rectangle|rectangular|heart|bulat|hati|segi empat)(?:[ -]shaped)?\s+(?:tiered\s+)?(?:cake|base|kek)\b|\b(?:shape|bentuk)\s*:?\s*(?:to\s+)?(?:round|square|rectangle|heart|bulat|hati)\b/i.test(text);
}

export function asksForCharacter(prompt, currentName) {
  const text = unquoted(prompt);
  return !requestsStandardCake(text) && Boolean(characterTarget(text, currentName) || recipeFor(text) || sculpted.test(text) ||
    /\b(?:fictional|cartoon|movie|anime|game) character\b|\bcharacter(?:-shaped)? cake\b/i.test(text));
}

export function characterForPrompt(prompt, color, currentName) {
  const text = unquoted(prompt).toLowerCase();
  if (requestsStandardCake(text)) return null;
  const target = characterTarget(prompt, currentName);
  const recipe = recipeFor(target || text);
  if (recipe) return { model: recipe.model, name: recipe.name, color: color || recipe.color };

  const subject = text.match(/\b(monster|robot|dragon|bunny|rabbit|cat|dog|puppy|bear|alien)\b/)?.[1];
  const eyeWord = text.match(/\b(one|two|three|[123]|single)\s+(?:big\s+)?eyes?\b/)?.[1];
  const body = text.match(/\b(square|boxy|tall|round)\s+(?:body|head|face)\b/)?.[1];
  const feature = [
    ['horns', /\bhorns?\b/], ['long-ears', /\b(?:long|floppy|bunny|rabbit) ears?\b/],
    ['pointed-ears', /\b(?:sharp|pointy|pointed|cat) ears?\b/], ['round-ears', /\bears?\b/],
    ['antennae', /\bantenn(?:a|as|ae)\b/], ['wings', /\bwings?\b/], ['tail', /\btails?\b/]
  ].find(([, match]) => match.test(text))?.[0];
  const characterIntent = target || subject || sculpted.test(text) || /\b(?:cartoon|character|mascot)\b/.test(text);
  if (!characterIntent || !(eyeWord || body || feature)) return undefined;
  const label = subject || target || 'Custom character';
  const name = label[0].toUpperCase() + label.slice(1);
  const eyes = { one: 1, single: 1, two: 2, three: 3 }[eyeWord] || Number(eyeWord) || 2;
  const outline = body === 'boxy' ? 'square' : body || (subject === 'robot' ? 'square' : 'round');
  return { model: 'custom', name, parts: plainParts(models.custom(color || '#ad83d5', { eyes, feature, body: outline })) };
}

// Angles rotate parts in the upright plane. A lower roundness makes rounded blocks.
const part = (x, y, z, rx, ry, rz, color, angle = 0, roundness = 1) =>
  ({ x, y, z, rx, ry, rz, color, angle, roundness });
const pair = (x, y, z, rx, ry, rz, color, angle = 0) =>
  [-1, 1].map((side) => part(side * x, y, z, rx, ry, rz, color, side * angle));
const line = (x1, y1, x2, y2, z, thickness, color = ink) =>
  part((x1 + x2) / 2, (y1 + y2) / 2, z, Math.hypot(x2 - x1, y2 - y1) / 2 + thickness,
    thickness, thickness, color, Math.atan2(y2 - y1, x2 - x1));
const smile = (y, z, width) => [
  ...pair(width * .52, y + width * .12, z, width * .57, 2, 2, ink, .24),
  ...pair(width * .91, y + width * .34, z - 2, width * .24, 2, 2, ink, .65)
];
const whiskers = (y, z, dx, length) => [-1, 1].flatMap((side) => [-1, 0, 1].map((row) =>
  line(side * dx, y + row * 6, side * (dx + length), y + row * 13, z - 2 * Math.abs(row), 1.5)
));

const models = {
  doraemon: (blue) => [
    part(0, 53, 0, 47, 47, 35, blue),
    part(0, 49, 24, 33, 33, 17, ivory),
    part(0, 41, 39, 21, 11, 3, '#f0e2cd'),
    part(0, 44, 41, 18, 9, 3, ivory),
    ...pair(33, 13, 17, 26, 13, 31, ivory),
    ...pair(48, 57, 2, 15, 27, 16, blue, .6),
    ...pair(58, 42, 12, 14, 14, 14, ivory),
    part(0, 33, -39, 9, 9, 9, scarlet),
    part(0, 86, 1, 43, 7, 37, scarlet),
    part(0, 77, 38, 10, 10, 9, gold),
    part(0, 75, 46, 6.5, 1.3, 1.4, '#b77524'),
    part(0, 71, 44, 2.4, 2.4, 2, '#865122'),
    part(0, 137, 0, 64, 58, 51, blue),
    part(0, 130, 29, 52, 45, 28, ivory),
    ...pair(13, 154, 48, 13, 19, 9, ivory),
    ...pair(7, 153, 56, 3.5, 7, 2.7, ink),
    ...pair(6, 155, 58.3, 1.1, 1.7, .9, '#ffffff'),
    part(0, 133, 57, 9, 9, 7, scarlet),
    line(0, 126, 0, 111, 56.5, 1.5),
    ...smile(110, 54, 26),
    ...whiskers(126, 51, 21, 21)
  ],
  pikachu: (yellow) => [
    part(0, 46, 0, 44, 46, 37, yellow),
    ...pair(25, 9, 20, 21, 9, 24, yellow),
    ...pair(37, 54, 16, 14, 26, 13, yellow, .4),
    part(36, 42, -36, 18, 7, 10, '#98633a', .36, .6),
    part(49, 65, -41, 9, 23, 8, yellow, -.5, .6),
    part(65, 86, -42, 23, 8, 8, yellow, .3, .6),
    part(87, 105, -42, 24, 13, 9, yellow, .3, .5),
    ...pair(41, 168, -1, 12, 31, 10, yellow, -.48),
    ...pair(51, 189, -1, 10, 13, 9, ink, -.48),
    part(0, 122, 4, 54, 46, 43, yellow),
    ...pair(19, 126, 43, 8, 10, 5, ink),
    ...pair(17, 130, 47, 2.8, 3.2, 1.4, '#fffdfa'),
    ...pair(34, 110, 37, 11, 10, 5, scarlet),
    part(0, 115, 47, 4, 3, 2.8, ink),
    ...smile(104, 45, 11)
  ],
  kirby: (pink) => [
    ...pair(32, 14, 28, 26, 14, 32, '#d94e74', .12),
    ...pair(54, 64, 1, 19, 27, 19, pink, .64),
    part(0, 80, 0, 61, 62, 57, pink),
    ...pair(14, 88, 55, 6, 17, 4, ink),
    ...pair(14, 83, 58, 3.5, 6.5, 1.8, '#5687c8'),
    ...pair(14, 95, 59, 2.6, 6, 1.6, '#fffdfa'),
    ...pair(33, 74, 48, 10, 5, 3, blush),
    part(0, 65, 56, 7, 7, 3.8, '#733454'),
    part(0, 63, 59, 3.8, 2.7, 1.3, blush)
  ],
  'hello-kitty': (white) => [
    part(0, 42, 0, 44, 39, 32, scarlet),
    ...pair(24, 10, 22, 22, 10, 27, white),
    ...pair(43, 51, 4, 15, 25, 15, white, .42),
    ...pair(37, 149, -1, 20, 26, 19, white, -.32),
    part(0, 111, 7, 60, 43, 40, white, 0, .77),
    ...pair(19, 108, 46, 4.5, 7, 3, ink),
    part(0, 103, 48, 7, 4.5, 3, gold),
    ...whiskers(103, 37, 37, 15),
    part(28, 144, 36, 13, 10, 7, scarlet, -.48),
    part(50, 143, 30, 13, 11, 8, scarlet, .58),
    part(39, 143, 40, 8, 8, 7, '#ff6778')
  ],
  spongebob: (yellow) => [
    ...pair(25, 10, 21, 20, 10, 24, ink),
    ...pair(25, 25, 6, 8, 19, 8, ivory),
    part(0, 46, 0, 50, 13, 32, '#9b6542', 0, .4),
    part(0, 62, 0, 51, 9, 32, ivory, 0, .4),
    part(0, 112, 0, 52, 46, 34, yellow, 0, .38),
    ...pair(58, 80, 2, 9, 25, 11, yellow, -.2),
    ...pair(18, 123, 33, 18, 20, 9, ivory),
    ...pair(15, 124, 41, 7, 9, 4, '#71bce6'),
    ...pair(14, 124, 44, 4, 6, 2, ink),
    part(0, 109, 41, 7, 7, 11, yellow),
    ...smile(95, 36, 26),
    ...pair(6, 93, 37, 4, 6, 3, ivory),
    part(0, 60, 33, 5, 11, 4, scarlet),
    ...[[40, 140, 30], [-41, 135, 32], [-31, 84, 32], [42, 85, 31]].map(([x, y, z]) =>
      part(x, y, z, 5, 4, 3, '#d0af33'))
  ],
  minion: (yellow) => [
    ...pair(23, 10, 19, 20, 10, 23, ink),
    part(0, 86, 0, 46, 70, 40, yellow, 0, .68),
    part(0, 41, 1, 46, 25, 41, '#4c80b1', 0, .66),
    part(0, 62, 37, 25, 17, 7, '#5589ba', 0, .5),
    ...pair(46, 57, 7, 10, 25, 11, yellow, -.22),
    ...pair(51, 40, 13, 12, 10, 12, ink),
    part(0, 110, 0, 47, 8, 42, ink, 0, .68),
    part(0, 110, 39, 26, 24, 10, '#a5a8ae'),
    part(0, 110, 47, 19, 18, 8, ivory),
    part(0, 110, 54, 8, 9, 4, '#7d523c'),
    part(0, 110, 57, 4.5, 5.5, 2.3, ink),
    ...smile(81, 42, 15)
  ],
  custom: (color, { eyes, feature, body }) => {
    const tall = body === 'tall';
    const height = tall ? 84 : 63;
    const wide = tall ? 47 : 55;
    const face = height + 15;
    const pupils = { 1: [0], 2: [-16, 16], 3: [-26, 0, 26] }[eyes];
    const extras = {
      horns: () => pair(35, height * 1.74, 1, 10, 23, 10, gold, -.44),
      'long-ears': () => pair(31, height * 1.8, -3, 12, 27, 10, color, -.23),
      'pointed-ears': () => pair(38, height * 1.75, -4, 16, 23, 14, color, -.35),
      'round-ears': () => pair(45, height * 1.68, -3, 17, 17, 13, color),
      antennae: () => [...pair(20, height * 1.9, 0, 4, 22, 4, color, -.2), ...pair(24, height * 2 + 14, 0, 9, 9, 9, blush)],
      wings: () => pair(54, height * .86, -18, 23, 37, 10, '#a88acc', -.6),
      tail: () => [part(35, 27, -43, 16, 14, 36, color, .25)]
    };
    return [
      ...pair(26, 10, 22, 21, 10, 26, color),
      ...pair(wide - 3, height * .72, 0, 13, 24, 13, color, .35),
      part(0, height, 0, wide, height, 42, color, 0, body === 'square' ? .48 : 1),
      ...(extras[feature]?.() || []),
      ...pupils.flatMap((x) => [
        part(x, face, 41 - Math.abs(x) * .11, eyes === 1 ? 18 : 11, eyes === 1 ? 20 : 13, 7, ivory),
        part(x, face, 47 - Math.abs(x) * .11, 5, 7, 3, ink)
      ]),
      ...smile(face - (eyes === 1 ? 28 : 23), 41, 16)
    ];
  }
};

function plainParts(parts) {
  return parts.map(({ x, y, z, rx, ry, rz, color, angle, roundness }) => ({
    shape: roundness < .7 ? 'block' : 'oval', center: [x, y, z], size: [rx, ry, rz],
    color, rotation: angle * 180 / Math.PI
  }));
}

export function characterParts(character) {
  return character.model === 'custom' ? character.parts : plainParts(models[character.model](character.color));
}
