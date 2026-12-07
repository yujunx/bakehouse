/* Sends every cake request to iimoo Bakehouse on WhatsApp (+60 11-5841 9886), with the real cake photo.
 *
 *   const result = await IimooWhatsApp.send({ text, photo, link });   // 'sent' or 'cancelled'
 *     text   the request, ready to read in a chat
 *     photo  optional picture: a Blob, a data: URL, a blob: URL, a same-site image path or a <canvas>
 *     link   optional long link (the 3D design). It is shortened with v.gd.
 *
 * A wa.me link can only carry text, so the photo travels another way. A small "Ready to send" window:
 *   - phones: opens the share sheet with the photo and the message together. The customer picks WhatsApp
 *     and the iimoo chat, and the photo arrives with the order as its caption;
 *   - computers: copies the photo, then opens the iimoo chat with the message filled in. Ctrl+V adds the photo.
 * If a photo store is available (api/cake-photo.js with Vercel Blob), the message also carries a photo link.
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

  async function shorten(url) {
    if (!url) return '';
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
  const chatUrl = (text) => 'https://wa.me/' + NUMBER + '?text=' + encodeURIComponent(tidy(text));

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
@keyframes wa-spin{to{transform:rotate(360deg)}}`;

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
      busy() {
        render('<h2 id="wa-title">Preparing your request…</h2><div class="wa-busy"><i></i><span>Getting your cake photo and a short link ready.</span></div>');
        dialog.showModal();
      },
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

  async function send({ text, photo, link, linkLabel = 'See it in 3D' }) {
    const ui = dialogUI();
    ui.busy();
    let jpeg = null;
    if (photo) { try { jpeg = await toJpeg(photo); } catch { jpeg = null; } }
    const onSite = typeof photo === 'string' && !/^(?:data|blob):/.test(photo);
    const [stored, shortLink] = await Promise.all([
      onSite ? new URL(photo, location.href).href : jpeg ? uploadPhoto(jpeg) : '',
      shorten(link)
    ]);
    const photoLink = stored.length > 45 ? await shorten(stored) : stored;
    const lines = [String(text).trim()];
    if (photoLink) lines.push('', '📷 Photo: ' + photoLink);
    if (shortLink) lines.push((photoLink ? '' : '\n') + '🎂 ' + linkLabel + ': ' + shortLink);
    ui.ready({ message: lines.join('\n'), jpeg });
    return ui.done;
  }

  window.IimooWhatsApp = Object.freeze({ NUMBER, send, open, chatUrl, shorten, toJpeg });
})();
