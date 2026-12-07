import assert from 'node:assert/strict';
import test from 'node:test';
import services from '../mock-services.js';
import { decodeSpec, encodeSpec, normalizeSpec, orderText, parsePrompt, resolveCharacter } from '../ai-cake/cake-spec.js';
import { asksForCharacter } from '../ai-cake/characters.js';

test('guided answers produce a prompt usable by the existing 3D builder', () => {
  const prompt = services.CakeServices.guidedPrompt({
    idea: 'Doraemon birthday cake', size: '6 inches', flavour: 'Chocolate',
    detail: 'Add an 18th birthday number candle', message: 'Happy Birthday Alex'
  });
  const spec = parsePrompt(prompt);
  assert.equal(spec.character?.model, 'doraemon');
  assert.equal(spec.tiers[0].size, 6);
  assert.equal(spec.text.content, 'Happy Birthday Alex');
  assert.equal(spec.toppings.find(({ type }) => type === 'number-candle')?.label, '18');
  assert.ok(spec.notes.some((note) => note.includes('Chocolate')));
});

test('named and described characters stay sculpted through tweaks and share links', () => {
  const doraemon = parsePrompt('Doraemon cake with gold sprinkles');
  const update = parsePrompt('Add three cherries', doraemon);
  assert.equal(update.character?.model, 'doraemon');
  assert.equal(update.character.color, '#258ed5');
  assert.equal(update.toppings.find(({ type }) => type === 'cherry')?.count, 3);
  assert.equal(parsePrompt('Replace cherries with strawberries', update).character?.name, 'Doraemon');
  assert.deepEqual(decodeSpec(encodeSpec(update)), update);
  assert.match(orderText(update), /Doraemon.*sculpt/i);
  assert.match(orderText(update), /cherries on the cake board/i);
  assert.equal(parsePrompt('Pikachu cake').character?.model, 'pikachu');
  const monster = parsePrompt('A purple cartoon monster with one eye and horns');
  assert.equal(monster.character?.model, 'custom');
  assert.ok(monster.character.parts.length > 3);
});

test('explicit standard cakes stay tiered and old share specs remain valid', () => {
  const doraemon = parsePrompt('Doraemon cake');
  assert.equal(parsePrompt('A round cake with a Doraemon theme').character, null);
  assert.equal(parsePrompt('Change it to a heart-shaped cake', doraemon).character, null);
  assert.equal(parsePrompt('Change its shape to square', doraemon).shape, 'square');
  assert.equal(parsePrompt('Change its shape to square', doraemon).character, null);
  assert.equal(parsePrompt('A cake shaped like a heart').shape, 'heart');
  assert.equal(normalizeSpec({ name: 'Example', shape: 'heart', tiers: [{ size: 8 }] }).shape, 'heart');
});

test('changing characters uses the new subject or asks for details instead of retaining the old one', () => {
  const doraemon = parsePrompt('Doraemon cake');
  assert.equal(parsePrompt('Replace Doraemon with Pikachu', doraemon).character?.model, 'pikachu');
  assert.equal(parsePrompt('Make a cake shaped like Elsa', doraemon).character, null);
  assert.equal(resolveCharacter('Replace Doraemon with Elsa', doraemon.character, doraemon.character), null);
  assert.equal(asksForCharacter('Elsa cake'), true);
  assert.equal(asksForCharacter('Chocolate cake with cherries'), false);
});

test('AI geometry is normalized to safe supported volumes and round-trips', () => {
  const spec = normalizeSpec({
    character: { name: 'Blue robot', model: 'custom', parts: [
      { shape: 'block', center: [1000, 88, 0], size: [43, 80, 32], color: '#406aba' },
      { shape: 'oval', center: [null, 0, 0], size: [2, 2, 2], color: '#ffffff' },
      { shape: 'unsupported', center: [0, 10, 0], size: [10, 10, 10] }
    ] }
  });
  assert.equal(spec.character?.parts.length, 1);
  assert.ok(spec.character.parts[0].center[0] < 1000);
  assert.deepEqual(decodeSpec(encodeSpec(spec)), spec);
});
