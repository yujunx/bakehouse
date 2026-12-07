/* The cake order page the iimoo owner opens from WhatsApp.
 *
 * The whole order travels in the link (order.html#o=...), packed by whatsapp.js (IimooWhatsApp.sendOrder),
 * so no database is needed. The link holds:
 *   k   kind: 'mim' (Make It Mine), 'upload' (Bring Your Inspiration), 'build' (studio builder), '3d' (AI 3D cake)
 *   t   title          at  date sent (YYYY-MM-DD)
 *   i   photo URL (a site picture, or a stored customer photo)    pa  1 when the photo was sent in the chat instead
 *   s   3D cake spec (ai-cake/cake-spec.js): shown spinning, and turned into the details below
 *   r   [[label, value, hex?], ...] the cake details     n  [[heading, text], ...] notes
 */
const VERSION = '20261207n';
const KINDS = {
  mim: { label: 'Make It Mine', note: 'Picked from the iimoo gallery' },
  upload: { label: 'Bring Your Inspiration', note: 'Customer’s own inspiration photo' },
  build: { label: 'Dream It, Build It', note: 'Designed in the cake studio' },
  '3d': { label: '3D cake by AI', note: 'Described in words, built in 3D' }
};

const root = document.getElementById('order');
const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function fromBase64Url(text) {
  const binary = atob(text.replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(binary, (c) => c.charCodeAt(0));
}

// '1' + deflate-raw + base64url, or '0' + base64url for browsers without CompressionStream.
async function unpack(code) {
  let bytes = fromBase64Url(code.slice(1));
  if (code[0] === '1') {
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    bytes = new Uint8Array(await new Response(stream).arrayBuffer());
  }
  return JSON.parse(new TextDecoder().decode(bytes));
}

// A colour chip whose text stays readable on any colour.
function chip(text, hex) {
  if (!/^#[0-9a-f]{6}$/i.test(hex || '')) return '<span class="part">' + esc(text) + '</span>';
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const light = 0.299 * r + 0.587 * g + 0.114 * b > 150;
  return `<span class="chip${light ? ' light' : ''}" style="--c:${hex}">${esc(text)}</span>`;
}
const value = (parts) => (Array.isArray(parts) ? parts : [parts]).map((p) => (typeof p === 'string' ? chip(p) : p.h || chip(p.t, p.c))).join('');

// A Malaysian number as typed ("012-345 6789") with tap-to-call and WhatsApp links (+60 added when it starts with 0).
function phoneLinks(phone) {
  const digits = String(phone).replace(/\D/g, '');
  if (!digits) return [];
  const intl = String(phone).trim().startsWith('+') || digits.startsWith('60') ? digits : digits.startsWith('0') ? '60' + digits.slice(1) : digits;
  return [{ h: '<a class="phone-link" href="tel:+' + intl + '">' + esc(phone) + '</a>' }, { h: '<a class="chip phone-wa" href="https://wa.me/' + intl + '" target="_blank" rel="noopener">WhatsApp</a>' }];
}

function group(kind, title, rows) {
  if (!rows.length) return '';
  return `<section class="group ${kind}"><h2>${title}</h2><dl>${rows.map(([label, parts]) =>
    `<div><dt>${esc(label)}</dt><dd>${value(parts)}</dd></div>`).join('')}</dl></section>`;
}

// Notes as a bulleted list: every note, and every sentence or line inside one, gets its own point.
const bullets = (text) => String(text || '').split(/\n+|(?<=[.!?])\s+(?=[A-Z0-9“"'])/)
  .map((line) => line.replace(/^\s*[-•*]\s*/, '').trim()).filter(Boolean);
function notesGroup(sections) {
  const parts = sections.filter(([, list]) => list.length).map(([heading, list]) =>
    (heading ? '<h3>' + esc(heading) + '</h3>' : '') + '<ul class="note-list">' + list.map((line) => '<li>' + esc(line) + '</li>').join('') + '</ul>');
  return parts.length ? '<section class="group g-notes"><h2>Notes</h2>' + parts.join('') + '</section>' : '';
}

// The 3D cake spec as readable rows, with every colour as a chip.
function specGroups(spec, S) {
  const n = spec.tiers.length;
  const cake = [];
  if (spec.character) cake.push(['Shape', [spec.character.name + ' sculpture', spec.tiers[0].size + '" cake']]);
  else cake.push(['Shape', [spec.shape[0].toUpperCase() + spec.shape.slice(1), n + (n === 1 ? ' tier' : ' tiers')]]);
  const finishes = { naked: 'semi-naked', shimmer: 'pearl shimmer', mirror: 'mirror glaze', marble: 'marble' };
  const name = (hex) => S.colorName(hex);
  if (!spec.character) {
    spec.tiers.slice().reverse().forEach((tier) => {
      const i = spec.tiers.indexOf(tier);
      const parts = [tier.size + '"', { t: name(tier.color) + (finishes[tier.finish] ? ' ' + finishes[tier.finish] : ''), c: tier.color }];
      const p = tier.pattern;
      if (p.type === 'confetti') parts.push('confetti sprinkles');
      else if (p.type === 'swags') parts.push({ t: name(p.color) + ' swags', c: p.color });
      else if (p.type !== 'none') parts.push({ t: name(p.color) + ' ' + p.type, c: p.color });
      if (tier.ombre) parts.push({ t: 'ombré to ' + name(tier.ombre), c: tier.ombre });
      if (tier.drip) parts.push({ t: name(tier.drip) + ' drip', c: tier.drip });
      if (tier.wall) parts.push('KitKat wall');
      if (tier.ribbon) parts.push({ t: name(tier.ribbon) + ' ribbon', c: tier.ribbon });
      if (tier.border.type !== 'none') parts.push({ t: name(tier.border.color) + ' ' + (tier.border.type === 'pearls' ? 'pearl' : 'shell') + ' border', c: tier.border.color });
      cake.push([S.describeTier(tier, i, n).name, parts]);
    });
  }
  const toppings = spec.toppings.map((item) => {
    const text = S.describeTopping(item, n, Boolean(spec.character));
    return ['', [item.color ? { t: text, c: item.color } : text]];
  });
  const words = [];
  if (spec.text) {
    const where = spec.character ? 'on the cake board' : spec.text.placement === 'topper' ? 'on a topper' : spec.text.placement === 'front' ? 'on the side' + (n > 1 ? ' of tier ' + (spec.text.tier + 1) : '') : 'on top';
    words.push(['Words', [{ t: '“' + spec.text.content + '”', c: spec.text.color }, name(spec.text.color) + ' letters, ' + where]]);
  }
  const notes = [['', spec.notes.flatMap(bullets)]];
  return group('g-cake', 'The cake', cake) + group('g-deco', 'Decorations', toppings) + group('g-words', 'Writing', words) + notesGroup(notes);
}

function senderGroups(order) {
  const isWords = ([label]) => /wording|writing/i.test(label);
  const rows = (order.r || []).map(([label, text, hex]) => [label, [hex ? { t: text, c: hex } : String(text)]]);
  const notes = (order.n || []).map(([heading, text]) => [heading, bullets(text)]);
  return group('g-cake', 'The cake', rows.filter((r) => !isWords(r))) + group('g-words', 'Writing', rows.filter(isWords)) + notesGroup(notes);
}

const prettyDate = (iso, long = false) => {
  const date = new Date(iso + 'T12:00:00');
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString('en-GB', { ...(long ? { weekday: 'long' } : {}), day: 'numeric', month: long ? 'long' : 'short', year: 'numeric' });
};
const prettyTime = (hhmm) => {
  const [h, m] = String(hhmm).split(':').map(Number);
  return Number.isFinite(h) ? ((h % 12) || 12) + (m ? ':' + String(m).padStart(2, '0') : '') + (h < 12 ? ' am' : ' pm') : '';
};

// g = { m: 'pickup' | 'delivery', d: date, tm: time, a: address, ph: phone, nm: name }
function whenGroup(g) {
  if (!g || typeof g !== 'object') return '';
  const delivery = g.m === 'delivery';
  const rows = [['Method', [{ t: delivery ? '🚗 Delivery' : '🏠 Self pickup', c: delivery ? '#5b3a85' : '#a72d52' }]]];
  if (g.d) rows.push([delivery ? 'Deliver on' : 'Pickup on', [{ t: prettyDate(g.d, true), c: '#fbe3ea' }, ...(g.tm ? [{ t: prettyTime(g.tm), c: '#fbe3ea' }] : [])]]);
  if (delivery && g.a) rows.push(['Address', [g.a]]);
  if (g.ph) rows.push(['Phone', phoneLinks(g.ph)]);
  if (g.nm) rows.push(['Name', [g.nm]]);
  return group('g-when', delivery ? 'Delivery details' : 'Pickup details', rows);
}

async function show() {
  const code = location.hash.match(/^#o=([01][\w-]+)$/)?.[1];
  let order;
  try { order = code && await unpack(code); } catch { order = null; }
  if (!order || typeof order !== 'object') {
    root.innerHTML = '<div class="order-empty"><h1>This order link is incomplete</h1><p>Ask the customer to send it again from the iimoo website.</p><a class="button primary" href="index.html">Go to iimoo Bakehouse</a></div>';
    return;
  }
  const kind = KINDS[order.k] || KINDS.mim;
  const S = order.s ? await import('./ai-cake/cake-spec.js?v=' + VERSION) : null;
  const spec = S ? S.normalizeSpec(order.s) : null;
  const title = (spec?.name !== 'Your cake' && spec?.name) || order.t || 'Custom cake';
  document.title = title + ' · iimoo cake order';

  const media = [];
  if (spec) {
    media.push(`<figure class="media-card viewer-card"><div id="viewer" class="order-viewer" role="img" aria-label="${esc(title)} in 3D, turning"></div>
      <figcaption><span>Spinning in 3D · drag to turn</span><a class="text-link" href="ai-cake.html#design=${S.encodeSpec(spec)}">Open in 3D editor</a></figcaption></figure>`);
  }
  if (order.i) {
    media.push(`<figure class="media-card photo-card"><img src="${esc(order.i)}" alt="${esc(order.k === 'upload' ? 'Customer’s inspiration photo' : 'Reference cake: ' + title)}">
      <figcaption>${order.k === 'upload' ? 'Customer’s inspiration photo' : 'Reference photo'}</figcaption></figure>`);
  } else if (order.pa) {
    media.push('<p class="media-card photo-note">📷 The customer’s inspiration photo came in the WhatsApp chat with this link.</p>');
  }

  root.innerHTML = `<div class="order-top">
      <span class="order-kind k-${esc(order.k)}">${kind.label}</span>
      <h1 tabindex="-1">${esc(title)}</h1>
      <p>New cake order · ${kind.note}${order.at ? ' · sent ' + esc(prettyDate(order.at)) : ''}</p>
    </div>
    <div class="order-grid${media.length ? '' : ' no-media'}">
      ${media.length ? '<div class="order-media">' + media.join('') + '</div>' : ''}
      <div class="order-details">${whenGroup(order.g)}${spec ? specGroups(spec, S) : senderGroups(order)}</div>
    </div>
    <p class="order-foot">Reply to the customer in WhatsApp to confirm the design, date and price.</p>`;

  if (spec) {
    try {
      const { CakeViewer } = await import('./ai-cake/cake-3d.js?v=' + VERSION);
      await Promise.race([document.fonts.load('italic 600 64px Fraunces'), new Promise((r) => setTimeout(r, 1500))]).catch(() => {});
      const viewer = new CakeViewer(document.getElementById('viewer'));
      viewer.setSpec(spec);
      viewer.setAutoRotate(!matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (error) {
      console.error(error);
      document.querySelector('.viewer-card figcaption span').textContent = 'This browser could not open the 3D view.';
    }
  }
}

show();
