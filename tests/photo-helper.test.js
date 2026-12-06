const assert = require('node:assert/strict');
const test = require('node:test');
const { CakeServices, formatCakeRequest } = require('../mock-services.js');

const context = { path: 'upload', reference: 'cake.webp', frosting: 'Vanilla', size: 6, flavour: 'Vanilla' };
const ids = (questions) => questions.map(({ id }) => id);

test('the photo helper offers a starting point without a written note', () => {
  const questions = CakeServices.questions('', context);
  assert.deepEqual(ids(questions), ['photo-keep', 'photo-change', 'photo-message']);
  assert.match(questions[0].title, /from the photo/i);
});

test('clarifies an undecided colour and pearl placement without repeating the exact message', () => {
  const questions = CakeServices.questions('Keep the pearls. Make it pink. Write “Happy Birthday Mia” on top.', context);
  assert.ok(ids(questions).includes('photo-pearls'));
  assert.ok(ids(questions).includes('photo-palette'));
  assert.ok(!ids(questions).includes('photo-keep'));
  assert.ok(!ids(questions).includes('photo-message'));
  assert.ok(!ids(questions).includes('photo-message-placement'));
  assert.match(questions.find(({ id }) => id === 'photo-palette').title, /pink/i);
});

test('honours clear placements, omitted decorations and a request for no writing', () => {
  const questions = CakeServices.questions('Keep the bows on the sides. No pearls or writing. Use pastel pink frosting.', context);
  assert.ok(!ids(questions).includes('photo-bows'));
  assert.ok(!ids(questions).includes('photo-pearls'));
  assert.ok(!ids(questions).includes('photo-palette'));
  assert.ok(!ids(questions).includes('photo-message'));
});

test('asks about the replacement colour only when it still needs a shade', () => {
  const replacement = CakeServices.questions('Swap the red bows for ivory.', context);
  assert.ok(!ids(replacement).includes('photo-palette'));

  const undecided = CakeServices.questions('Swap the red bows for pink.', context);
  assert.match(undecided.find(({ id }) => id === 'photo-palette')?.title || '', /pink/i);
});

test('still asks for exact wording when the note also removes a decoration', () => {
  const questions = CakeServices.questions('Remove the candles and write a message.', context);
  assert.ok(ids(questions).includes('photo-message'));
  assert.ok(!ids(questions).includes('photo-toppings'));
});

test('asks one round of specific follow-ups and carries all answers into the baker’s note', async () => {
  const original = 'I like this cake for a birthday.';
  const answers = {
    'photo-keep': 'Keep the piping and border',
    'photo-change': 'Change the frosting colours',
    'photo-message': 'Happy Birthday Mia!'
  };
  const followUp = await CakeServices.suggest({ original, context, answers });
  assert.deepEqual(ids(followUp.questions), ['photo-piping', 'photo-palette', 'photo-message-placement']);

  const completed = await CakeServices.suggest({
    original,
    context,
    answers: { ...answers, 'photo-piping': 'Shell border along the base', 'photo-palette': 'Lilac base with ivory piping' },
    finish: true
  });
  const request = formatCakeRequest({ ...context, original, refined: completed.suggestion });
  for (const detail of [original, ...Object.values(answers), 'Shell border along the base', 'Lilac base with ivory piping']) {
    assert.ok(request.includes(detail), detail);
  }
  assert.doesNotMatch(request, /Message placement —/);
});

test('can draft immediately and does not invent details when answers are skipped', async () => {
  const result = await CakeServices.suggest({ original: '', context, answers: {} });
  assert.equal(result.suggestion, 'Please use my reference photo as inspiration.');
});

test('the gallery helper can still refine a note using its existing questions', async () => {
  const gallery = { ...context, path: 'gallery', reference: 'Cherry Cake' };
  const result = await CakeServices.suggest({ original: 'Make it pink.', context: gallery, answers: { color: 'Pastel pink' } });
  assert.match(result.suggestion, /Cherry Cake.*pastel pink/);
});
