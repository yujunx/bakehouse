import { CakeViewer } from './cake-3d.js?v=20261207g';
import { designCake } from './ai-client.js?v=20261207g';
import { emptySpec, encodeSpec, decodeSpec, describeTier, describeTopping, describeText, orderText } from './cake-spec.js?v=20261207g';

// Sending goes through whatsapp.js (window.IimooWhatsApp), which holds iimoo's number (+60 11-5841 9886),
// uploads the cake picture and shortens the 3D link.
const WhatsApp = window.IimooWhatsApp;

const $ = (id) => document.getElementById(id);
const els = {
  form: $('prompt-form'), prompt: $('prompt'), submit: $('submit'), source: $('source'),
  design: $('design'), name: $('design-name'), list: $('design-list'), notes: $('notes'), undo: $('undo'),
  whatsapp: $('whatsapp'), copy: $('copy-link'), startOver: $('start-over'),
  loading: $('viewer-loading'), loadingText: $('loading-text'), spin: $('spin'), reset: $('reset-view'), save: $('save-png'), toast: $('toast')
};

let viewer;
let spec = null;
const undoStack = [];

function toast(message) {
  els.toast.textContent = message;
  els.toast.hidden = false;
  els.toast.classList.remove('toast-in');
  void els.toast.offsetWidth;
  els.toast.classList.add('toast-in');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => { els.toast.hidden = true; }, 2600);
}

const shareLink = () => location.origin + location.pathname + '#design=' + encodeSpec(spec);

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

function swatch(hex) { return '<span class="ai-swatch" style="background:' + hex + '"></span>'; }

function renderSummary() {
  els.design.hidden = false;
  els.name.textContent = spec.name;
  const total = spec.tiers.length;
  const rows = spec.character
    ? [['Shape', spec.character.name + ' sculpture'], ['Cake size', spec.tiers[0].size + ' inches']]
    : [['Shape', spec.shape[0].toUpperCase() + spec.shape.slice(1) + ' · ' + total + (total === 1 ? ' tier' : ' tiers')]];
  if (!spec.character) {
    [...spec.tiers].reverse().forEach((tier, r) => {
      const i = total - 1 - r;
      const { name, detail } = describeTier(tier, i, total);
      rows.push([name, swatch(tier.color) + escapeHtml(detail), true]);
    });
  }
  rows.push(['Toppings', spec.toppings.length ? spec.toppings.map((t) => escapeHtml(describeTopping(t, total, Boolean(spec.character)))).join('<br>') : 'None', true]);
  rows.push(['Writing', spec.text ? escapeHtml(spec.character ? '“' + spec.text.content + '” on the cake board' : describeText(spec.text, total)) : 'None', true]);
  els.list.innerHTML = rows.map(([term, value, html]) => '<div><dt>' + term + '</dt><dd>' + (html ? value : escapeHtml(value)) + '</dd></div>').join('');
  els.notes.hidden = !spec.notes.length;
  els.notes.innerHTML = spec.notes.length ? '<li class="notes-title">For the baker (not shown in 3D)</li>' + spec.notes.map((n) => '<li>' + escapeHtml(n) + '</li>').join('') : '';
  els.undo.hidden = !undoStack.length;
  // Plain link as a fallback; a click sends the full message with the photo and a short link.
  els.whatsapp.href = WhatsApp.chatUrl('Hi iimoo! I would like to order this cake 🎂\n\n' + orderText(spec, shareLink()));
  els.submit.textContent = 'Update my cake';
  els.prompt.placeholder = 'Change anything: “make the top tier blue”, “add 3 candles”, “remove the dots”…';
}

function show(next, { keepView = true } = {}) {
  spec = next;
  viewer?.setSpec(spec, { keepView });
  $('viewer').setAttribute('aria-label', spec.character ? '3D preview of ' + spec.character.name + ' sculpture' : '3D cake preview');
  renderSummary();
  window.history.replaceState(null, '', '#design=' + encodeSpec(spec));
}

const loadingLines = ['Whisking up your cake…', 'Stacking the tiers…', 'Placing the toppings…', 'Piping the words…'];
function setBusy(busy) {
  els.submit.disabled = busy;
  els.loading.hidden = !busy;
  clearInterval(setBusy.timer);
  if (busy) {
    let i = 0;
    els.loadingText.textContent = loadingLines[0];
    setBusy.timer = setInterval(() => { i = (i + 1) % loadingLines.length; els.loadingText.textContent = loadingLines[i]; }, 1400);
  }
}

els.form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const prompt = els.prompt.value.trim();
  if (!prompt || els.submit.disabled) return;
  setBusy(true);
  els.source.textContent = '';
  const result = await designCake(prompt, spec);
  setBusy(false);
  if (result.needsCharacterDetails) {
    els.source.textContent = 'Describe a few of the character’s features, such as its colour, body shape, ears or eyes.';
    els.prompt.focus();
    return;
  }
  if (spec) undoStack.push(spec);
  show(result.spec, { keepView: Boolean(spec) && spec.character?.name === result.spec.character?.name });
  const online = result.source === 'ai';
  els.source.textContent = online ? '✦ Designed by ' + result.provider + ' AI' : 'Quick helper (AI offline)';
  els.source.title = online ? (result.model || '') : (result.reason || '');
  els.source.dataset.source = result.source;
  els.prompt.value = '';
  if (matchMedia('(max-width: 900px)').matches) $('viewer').scrollIntoView({ block: 'start' });
});

els.prompt.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); els.form.requestSubmit(); }
});

document.querySelectorAll('[data-example]').forEach((chip) => chip.addEventListener('click', () => {
  els.prompt.value = chip.dataset.example;
  els.prompt.focus();
}));

els.undo.addEventListener('click', () => { if (undoStack.length) show(undoStack.pop()); });
els.startOver.addEventListener('click', () => {
  undoStack.length = 0;
  spec = null;
  window.history.replaceState(null, '', location.pathname);
  els.design.hidden = true;
  els.submit.textContent = 'Show my cake';
  els.source.textContent = '';
  $('viewer').setAttribute('aria-label', '3D cake preview');
  viewer?.setSpec(emptySpec());
  els.prompt.focus();
});
els.whatsapp.addEventListener('click', async (event) => {
  if (!spec || !viewer) return; // keep the plain link
  event.preventDefault();
  if (els.whatsapp.getAttribute('aria-busy') === 'true') return;
  const win = WhatsApp.prepareWindow();
  const label = els.whatsapp.textContent;
  els.whatsapp.setAttribute('aria-busy', 'true');
  els.whatsapp.textContent = 'Preparing photo and link…';
  try {
    await WhatsApp.send({ text: 'Hi iimoo! I would like to order this cake 🎂\n\n' + orderText(spec), photo: viewer.snapshot(), link: shareLink(), win });
    toast('WhatsApp is opening with your cake request');
  } catch {
    WhatsApp.open('Hi iimoo! I would like to order this cake 🎂\n\n' + orderText(spec, shareLink()), win);
  } finally {
    els.whatsapp.removeAttribute('aria-busy');
    els.whatsapp.textContent = label;
  }
});
els.copy.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(shareLink()); toast('Link copied: anyone with it sees this cake in 3D'); }
  catch { window.prompt('Copy this link', shareLink()); }
});
els.spin.addEventListener('click', () => {
  const on = els.spin.getAttribute('aria-pressed') !== 'true';
  els.spin.setAttribute('aria-pressed', String(on));
  viewer?.setAutoRotate(on);
});
els.reset.addEventListener('click', () => viewer?.resetView());
els.save.addEventListener('click', () => {
  if (!viewer) return;
  const link = document.createElement('a');
  link.download = (spec?.name || 'cake').replace(/[^\w]+/g, '-').toLowerCase() + '.png';
  link.href = viewer.snapshot();
  link.click();
});

async function start() {
  // Guided answers arrive as an editable draft. A direct visit opens an empty field.
  const handed = location.hash.match(/^#prompt=(.+)$/)?.[1];
  if (handed) {
    try { els.prompt.value = decodeURIComponent(handed).slice(0, els.prompt.maxLength); } catch { /* ignore a broken link */ }
  }
  try {
    viewer = new CakeViewer(document.getElementById('viewer'));
  } catch (error) {
    console.error(error);
    document.getElementById('viewer-error').hidden = false;
  }
  if (viewer) {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    viewer.setAutoRotate(!reduced);
    els.spin.setAttribute('aria-pressed', String(!reduced));
    viewer.onInteract = () => { viewer.setAutoRotate(false); els.spin.setAttribute('aria-pressed', 'false'); };
  }
  // Wait for the lettering font so text on the cake uses Fraunces.
  await Promise.race([document.fonts.load('italic 600 64px Fraunces'), new Promise((r) => setTimeout(r, 1500))]).catch(() => {});
  const code = location.hash.match(/^#design=(.+)$/)?.[1];
  const shared = code && decodeSpec(code);
  if (shared) {
    document.getElementById('shared-banner').hidden = false;
    show(shared, { keepView: false });
  } else {
    viewer?.setSpec(emptySpec());
  }
  window.__cake = { get spec() { return spec; }, viewer };
}
start();
