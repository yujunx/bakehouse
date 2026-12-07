/* Sends every cake order to iimoo Bakehouse on WhatsApp (+60 11-5841 9886) as one short link.
 *
 *   const result = await IimooWhatsApp.sendOrder({ order, photo, when });   // 'sent' or 'cancelled'
 *     order  what order.html shows: { k, t, i, s, r, n } (see order.js)
 *     photo  optional customer photo that is not on this site: a Blob, data: URL, blob: URL or <canvas>
 *     when   optional prefill for the pickup / delivery form, e.g. { d: '2026-12-20' }
 *
 * First a small form asks: self pickup or delivery, the date, an optional time, the address (delivery) and a name.
 * The whole order is packed into order.html#o=..., shortened with v.gd and sent as a two-line WhatsApp message.
 * The owner taps the link and sees the photo, the cake spinning in 3D and every detail.
 * A customer photo needs a photo store (api/cake-photo.js) to appear on the order page. Without one it is sent
 * in the chat itself: phones use the share sheet, computers copy it so Ctrl+V adds it.
 */
(function () {
  const NUMBER = '601158419886'; // international format without "+"
  const PRETTY = '+60 11-5841 9886';
  const VERCEL = 'https://iimoo-cakestudio.vercel.app'; // GitHub Pages has no server: use the Vercel functions

  const timeout = (ms) => {
    const controller = new AbortController();
    setTimeout(() => controller.abort(), ms);
    return controller.signal;
  };

  function apiBase() {
    if (location.hostname.endsWith('github.io')) return VERCEL + '/api/';
    const endpoint = document.querySelector('meta[name="cake-ai-endpoint"]')?.content || '/api/design-cake';
    return endpoint.replace(/design-cake\/?$/, '');
  }

  // spoo.me redirects straight to the order page. v.gd (backup) now shows a warning page first, so it comes second.
  async function shorten(url) {
    if (!url) return '';
    try {
      const response = await fetch('https://spoo.me/', {
        method: 'POST', headers: { Accept: 'application/json' }, body: new URLSearchParams({ url }), signal: timeout(7000)
      });
      const data = await response.json();
      if (/^https?:\/\/spoo\.me\/\w+$/.test(data.short_url || '')) return data.short_url.replace(/^http:/, 'https:');
    } catch { /* try the backup */ }
    try {
      const response = await fetch('https://v.gd/create.php?format=json&url=' + encodeURIComponent(url), { signal: timeout(7000) });
      const data = await response.json();
      return data.shorturl || url;
    } catch {
      return url;
    }
  }

  // Any picture source drawn onto a canvas no wider or taller than maxSide.
  async function toCanvas(source, maxSide = 1400) {
    let image = source;
    if (!(source instanceof HTMLCanvasElement)) {
      const url = source instanceof Blob ? URL.createObjectURL(source) : source;
      image = new Image();
      image.src = url;
      await image.decode();
      if (source instanceof Blob) URL.revokeObjectURL(url);
    }
    const width = image.naturalWidth || image.width, height = image.naturalHeight || image.height;
    const scale = Math.min(1, maxSide / Math.max(width, height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff9f0';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas;
  }
  const canvasBlob = (canvas, type, quality) => new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('No image'))), type, quality));
  async function toJpeg(source) { return canvasBlob(await toCanvas(source), 'image/jpeg', 0.88); }

  const asDataUrl = (blob) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });

  // Optional photo link: only when the site has a photo store (api/cake-photo). Otherwise ''.
  async function uploadPhoto(jpeg) {
    try {
      const response = await fetch(apiBase() + 'cake-photo', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: await asDataUrl(jpeg) }), signal: timeout(15000)
      });
      const data = await response.json();
      if (response.ok && /^https:\/\//.test(data.url || '')) return data.url;
    } catch { /* no store: the photo still goes by share sheet or paste */ }
    return '';
  }

  // Empty request fields leave blank lines behind; keep at most one blank line in a row.
  const tidy = (text) => String(text).replace(/\n[ \t]*(?:\n[ \t]*){2,}/g, '\n\n').trim();
  // api.whatsapp.com directly: the wa.me redirect turns emoji such as 🎂 into "�".
  const chatUrl = (text) => 'https://api.whatsapp.com/send?phone=' + NUMBER + '&text=' + encodeURIComponent(tidy(text));

  function open(text) {
    const win = window.open(chatUrl(text), '_blank'); // "noopener" would hide whether it opened
    if (win) win.opener = null;
    else location.href = chatUrl(text);
  }

  const isPhone = () => /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));

  const STYLE = `.wa-dialog{border:0;border-radius:20px;padding:24px 22px 20px;width:min(400px,calc(100% - 28px));background:#fff9f0;color:#4a2b25;box-shadow:0 24px 70px rgba(70,25,30,.28)}
.wa-dialog::backdrop{background:rgba(45,20,25,.38)}
.wa-dialog h2{margin:0 34px 4px 0;font-size:1.3rem;line-height:1.25}
.wa-dialog p{margin:8px 0;font-size:.93rem;line-height:1.45}
.wa-dialog .wa-photo{display:block;width:100%;max-height:230px;object-fit:contain;border-radius:14px;background:#fff;margin:12px 0 4px}
.wa-dialog .wa-actions{display:flex;flex-direction:column;gap:9px;margin-top:14px}
.wa-dialog .wa-actions .button{justify-content:center;width:100%}
.wa-dialog .wa-close{position:absolute;top:12px;right:14px;border:0;background:none;color:inherit;font-size:26px;line-height:1;cursor:pointer;padding:4px}
.wa-dialog .wa-tip{background:#fde9ee;border-radius:12px;padding:10px 12px}
.wa-dialog kbd{font:inherit;font-weight:700;background:#fff;border:1px solid #e3c3cb;border-radius:6px;padding:1px 6px}
.wa-dialog .wa-busy{display:flex;align-items:center;gap:12px;margin:14px 0 6px}
.wa-dialog .wa-busy i{width:22px;height:22px;border-radius:50%;border:3px solid #f2c7d2;border-top-color:#a33a5c;animation:wa-spin .8s linear infinite}
@keyframes wa-spin{to{transform:rotate(360deg)}}
.wa-dialog form{display:grid;gap:12px;margin-top:12px}
.wa-modes{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.wa-modes label{position:relative;cursor:pointer}
.wa-modes input{position:absolute;opacity:0;pointer-events:none}
.wa-modes span{display:grid;justify-items:center;gap:2px;padding:12px 8px;border-radius:16px;background:#fff;border:2px solid #ecd2d8;text-align:center;font-size:1.6rem;line-height:1.1;transition:border-color .15s,background .15s}
.wa-modes b{font-size:.98rem}
.wa-modes small{font-size:.76rem;font-weight:600;color:#7a5a55}
.wa-modes input:checked+span{border-color:#a72d52;background:#fdeef2;box-shadow:0 0 0 3px #a72d5222}
.wa-modes input:focus-visible+span{outline:3px solid #a72d52;outline-offset:2px}
.wa-field{display:grid;gap:5px;font-size:.88rem;font-weight:800}
.wa-field small{font-weight:600;color:#7a5a55}
.wa-field input,.wa-field textarea{width:100%;font:inherit;font-weight:600;padding:10px 12px;border-radius:12px;border:1.5px solid #e3c3cb;background:#fff;color:inherit}
.wa-field textarea{resize:vertical;min-height:72px}
.wa-row{display:grid;grid-template-columns:1.3fr 1fr;gap:10px}
.wa-row-even{grid-template-columns:1fr 1fr}
@media (max-width:380px){.wa-row-even{grid-template-columns:1fr}}
.wa-dialog form .button{justify-content:center;width:100%;margin-top:4px}
.wa-small{font-size:.8rem!important;color:#7a5a55;text-align:center;margin:0!important}`;

  const SAVED = 'iimoo-delivery';
  const todayIso = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
  const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  function dialogUI() {
    if (!document.getElementById('wa-style')) {
      const style = document.createElement('style');
      style.id = 'wa-style';
      style.textContent = STYLE;
      document.head.append(style);
    }
    const dialog = document.createElement('dialog');
    dialog.className = 'wa-dialog';
    dialog.setAttribute('aria-labelledby', 'wa-title');
    document.body.append(dialog);
    let settle;
    const done = new Promise((resolve) => { settle = resolve; });
    let result = 'cancelled';
    const urls = [];
    dialog.addEventListener('close', () => { urls.forEach((u) => URL.revokeObjectURL(u)); dialog.remove(); settle(result); });
    const render = (html) => {
      dialog.innerHTML = '<button type="button" class="wa-close" aria-label="Close">×</button>' + html;
      dialog.querySelector('.wa-close').onclick = () => dialog.close();
    };
    return {
      done,
      // Pickup or delivery, date, time, address and name. Calls onSend(values) inside the click, so a window can open.
      ask(prefill, onSend) {
        let saved = {};
        try { saved = JSON.parse(localStorage.getItem(SAVED)) || {}; } catch { /* nothing saved */ }
        const v = { m: 'pickup', ...saved, ...prefill };
        const today = todayIso();
        render(`<h2 id="wa-title">How do you get your cake?</h2>
          <form novalidate>
            <div class="wa-modes" role="radiogroup" aria-label="Pickup or delivery">
              <label><input type="radio" name="m" value="pickup" ${v.m !== 'delivery' ? 'checked' : ''}><span>🏠<b>Self pickup</b><small>Collect from iimoo</small></span></label>
              <label><input type="radio" name="m" value="delivery" ${v.m === 'delivery' ? 'checked' : ''}><span>🚗<b>Delivery</b><small>Bring it to me</small></span></label>
            </div>
            <div class="wa-row">
              <label class="wa-field"><span data-wa-date>Pickup date</span><input type="date" name="d" min="${today}" value="${escapeHtml(v.d && v.d >= today ? v.d : '')}" required></label>
              <label class="wa-field"><span>Time <small>(optional)</small></span><input type="time" name="tm" value="${escapeHtml(v.tm || '')}"></label>
            </div>
            <label class="wa-field" data-wa-address><span>Delivery address</span><textarea name="a" rows="3" maxlength="300" autocomplete="street-address" placeholder="House no., street, area, postcode">${escapeHtml(v.a || '')}</textarea></label>
            <div class="wa-row wa-row-even">
              <label class="wa-field"><span>Phone number</span><input name="ph" type="tel" inputmode="tel" maxlength="20" autocomplete="tel" placeholder="012-345 6789" value="${escapeHtml(v.ph || '')}" required></label>
              <label class="wa-field"><span>Your name <small>(optional)</small></span><input name="nm" maxlength="60" autocomplete="name" value="${escapeHtml(v.nm || '')}"></label>
            </div>
            <p class="error-text" role="alert" hidden></p>
            <button type="submit" class="button primary">Send to iimoo on WhatsApp</button>
            <p class="wa-small">iimoo replies to confirm the date, price and any delivery fee. Nothing is charged here.</p>
          </form>`);
        const form = dialog.querySelector('form');
        const sync = () => {
          const delivery = form.m.value === 'delivery';
          dialog.querySelector('[data-wa-address]').hidden = !delivery;
          dialog.querySelector('[data-wa-date]').textContent = delivery ? 'Delivery date' : 'Pickup date';
          form.a.required = delivery;
        };
        form.addEventListener('change', sync);
        sync();
        form.addEventListener('submit', (event) => {
          event.preventDefault();
          const error = form.querySelector('.error-text');
          const values = { m: form.m.value, d: form.d.value, tm: form.tm.value, a: form.m.value === 'delivery' ? form.a.value.trim() : '', ph: form.ph.value.trim(), nm: form.nm.value.trim() };
          const digits = values.ph.replace(/\D/g, '');
          const problem = !values.d ? ['d', 'Please choose a date.'] : values.d < today ? ['d', 'Please choose today or a later date.']
            : values.m === 'delivery' && values.a.length < 8 ? ['a', 'Please write the delivery address.']
            : digits.length < 9 || digits.length > 15 ? ['ph', 'Please write your phone number, e.g. 012-345 6789.'] : null;
          if (problem) { error.textContent = problem[1]; error.hidden = false; form[problem[0]].focus(); return; }
          try { localStorage.setItem(SAVED, JSON.stringify({ m: values.m, a: values.a || saved.a || '', ph: values.ph, nm: values.nm })); } catch { /* private mode */ }
          onSend(values);
        });
        if (!dialog.open) dialog.showModal();
      },
      busy(text = 'Getting your cake photo and a short link ready.') {
        render('<h2 id="wa-title">Preparing your order…</h2><div class="wa-busy"><i></i><span>' + text + '</span></div>');
        if (!dialog.open) dialog.showModal();
      },
      sent() { result = 'sent'; dialog.close(); },
      ready({ message, jpeg }) {
        const photoUrl = jpeg ? URL.createObjectURL(jpeg) : '';
        if (photoUrl) urls.push(photoUrl);
        const file = jpeg ? new File([jpeg], 'iimoo-cake.jpg', { type: 'image/jpeg' }) : null;
        const share = file && isPhone() && navigator.canShare?.({ files: [file], text: message });
        const photo = photoUrl ? '<img class="wa-photo" src="' + photoUrl + '" alt="Your cake photo">' : '';
        const finish = () => { result = 'sent'; dialog.close(); };

        if (share) {
          render(`<h2 id="wa-title">Ready to send to iimoo</h2>${photo}
            <p class="wa-tip">Tap <b>Send photo on WhatsApp</b>, choose <b>WhatsApp</b>, then the <b>iimoo Bakehouse</b> chat (${PRETTY}). Your photo arrives with the order underneath.</p>
            <div class="wa-actions"><button type="button" class="button primary" data-wa="share">Send photo on WhatsApp</button>
            <button type="button" class="button secondary" data-wa="chat">Open iimoo chat (message only)</button></div>`);
          dialog.querySelector('[data-wa="share"]').onclick = async () => {
            try { await navigator.share({ files: [file], text: tidy(message) }); finish(); }
            catch (error) { if (error.name !== 'AbortError') { open(message); finish(); } }
          };
          dialog.querySelector('[data-wa="chat"]').onclick = () => { open(message); finish(); };
          return;
        }

        // Computers (and phones that cannot share files): copy the photo, then open the chat.
        render(`<h2 id="wa-title">Ready to send to iimoo</h2>${photo}
          <p>We'll open WhatsApp to iimoo Bakehouse (${PRETTY}) with your order filled in${jpeg ? ' and copy your cake photo' : ''}.</p>
          <div class="wa-actions"><button type="button" class="button primary" data-wa="go">Open WhatsApp${jpeg ? ' and copy photo' : ''}</button></div>`);
        dialog.querySelector('[data-wa="go"]').onclick = async () => {
          let copied = false;
          if (jpeg && navigator.clipboard?.write && window.ClipboardItem) {
            try {
              const png = toCanvas(jpeg).then((c) => canvasBlob(c, 'image/png'));
              await navigator.clipboard.write([new ClipboardItem({ 'image/png': png })]);
              copied = true;
            } catch { /* show the save option below */ }
          }
          open(message);
          result = 'sent';
          const mac = /Mac/.test(navigator.platform);
          render(`<h2 id="wa-title">${jpeg ? 'Now add your photo' : 'WhatsApp is open'}</h2>${photo}
            ${jpeg ? (copied
              ? `<p class="wa-tip">Your cake photo is copied. In the WhatsApp chat, press <kbd>${mac ? '⌘' : 'Ctrl'}</kbd> + <kbd>V</kbd> to add it, then press send.</p>`
              : `<p class="wa-tip">Save the photo below, then drag it into the WhatsApp chat before you press send.</p>`) : '<p>Press send in WhatsApp to share your order.</p>'}
            <div class="wa-actions">${jpeg ? (copied ? '<button type="button" class="button secondary" data-wa="copy">Copy photo again</button>' : `<a class="button secondary" download="iimoo-cake.jpg" href="${photoUrl}">Save photo</a>`) : ''}
            <button type="button" class="button primary" data-wa="done">Done</button></div>`);
          dialog.querySelector('[data-wa="done"]').onclick = () => dialog.close();
          const again = dialog.querySelector('[data-wa="copy"]');
          if (again) again.onclick = async () => {
            try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': toCanvas(jpeg).then((c) => canvasBlob(c, 'image/png')) })]); again.textContent = 'Copied!'; }
            catch { again.textContent = 'Could not copy'; }
          };
        };
      }
    };
  }

  // The order travels inside the link: JSON, deflate-compressed where the browser can, then base64url.
  const base64Url = (bytes) => {
    let binary = '';
    bytes.forEach((b) => { binary += String.fromCharCode(b); });
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  };
  async function orderLink(order) {
    const bytes = new TextEncoder().encode(JSON.stringify(order));
    let code = '0' + base64Url(bytes);
    if (window.CompressionStream) {
      try {
        const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'));
        code = '1' + base64Url(new Uint8Array(await new Response(stream).arrayBuffer()));
      } catch { /* keep the plain version */ }
    }
    return new URL('order.html#o=' + code, location.href).href;
  }

  const greeting = (order, link, photoInChat) => 'Hi iimoo! I would like to order ' + (order.t ? '“' + order.t + '”' : 'a cake') + ' 🎂\n'
    + (photoInChat ? '📷 My inspiration photo is attached.\n' : '') + '👉 ' + link;

  async function sendOrder({ order, photo, when = {} }) {
    const ui = dialogUI();
    const external = Boolean(photo) && !(typeof photo === 'string' && !/^(?:data|blob):/.test(photo));
    ui.ask(when, (g) => {
      const full = { ...order, g, at: todayIso() };
      if (!external) {
        // Open the tab inside the click, so browsers allow it; fill in WhatsApp once the short link is ready.
        const win = isPhone() ? null : window.open('', '_blank');
        if (win) { try { win.opener = null; win.document.title = 'Opening WhatsApp…'; win.document.body.textContent = 'Opening WhatsApp…'; } catch { /* fine */ } }
        ui.busy('Making a short link to your order.');
        orderLink(full).then(shorten).then((link) => {
          const url = chatUrl(greeting(full, link));
          if (win) win.location.href = url;
          else location.href = url;
          ui.sent();
        });
        return;
      }
      ui.busy();
      (async () => {
        let jpeg = null;
        try { jpeg = await toJpeg(photo); } catch { jpeg = null; }
        const stored = jpeg ? await uploadPhoto(jpeg) : '';
        if (stored) full.i = stored;
        else if (jpeg) full.pa = 1;
        const link = await shorten(await orderLink(full));
        ui.ready({ message: greeting(full, link, !stored && jpeg), jpeg: stored ? null : jpeg });
      })();
    });
    return ui.done;
  }

  window.IimooWhatsApp = Object.freeze({ NUMBER, sendOrder, open, chatUrl, shorten, toJpeg, orderLink });
})();
