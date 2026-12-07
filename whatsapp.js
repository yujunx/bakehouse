/* Sends every cake request to iimoo Bakehouse on WhatsApp.
 *
 *   IimooWhatsApp.send({ text, photo, link, win })
 *     text   the request, ready to read in a chat
 *     photo  optional picture: a Blob, a data: URL, a blob: URL, a same-site image path or a <canvas>
 *     link   optional long link (the 3D design). It is shortened with v.gd before sending.
 *     win    optional window opened earlier with IimooWhatsApp.prepareWindow() inside the click,
 *            so phones and pop-up blockers let the chat open after the upload finishes.
 *
 * WhatsApp links carry text only, so the picture is uploaded first and sent as a link:
 *   1. our /api/cake-photo function (Vercel) stores it on catbox.moe, where it stays;
 *   2. without that server (for example on GitHub Pages) it goes to litterbox.catbox.moe for 72 hours.
 * Pictures already on this site (gallery photos) are linked directly, without uploading.
 */
(function () {
  const NUMBER = '601158419886'; // +60 11-5841 9886, international format without "+"

  const timeout = (ms) => {
    const controller = new AbortController();
    setTimeout(() => controller.abort(), ms);
    return controller.signal;
  };

  // The AI endpoint's folder also holds cake-photo (see the cake-ai-endpoint meta tag on ai-cake.html).
  // GitHub Pages has no server, so the copy there uses the Vercel site's functions.
  const VERCEL = 'https://iimoo-cakestudio.vercel.app';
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

  // Any picture source becomes a JPEG Blob no wider or taller than maxSide, small enough to upload quickly.
  async function toJpeg(source, maxSide = 1400) {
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
    return new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('No image'))), 'image/jpeg', 0.88));
  }

  const asDataUrl = (blob) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });

  async function uploadPhoto(source) {
    if (!source) return '';
    // A picture that already lives on this site needs no upload.
    if (typeof source === 'string' && !/^(?:data|blob):/.test(source)) return new URL(source, location.href).href;
    let jpeg;
    try { jpeg = await toJpeg(source); } catch { return ''; }
    try {
      const response = await fetch(apiBase() + 'cake-photo', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: await asDataUrl(jpeg) }), signal: timeout(20000)
      });
      const data = await response.json();
      if (response.ok && /^https:\/\//.test(data.url || '')) return data.url;
    } catch { /* no server here: use the 72-hour host below */ }
    try {
      const form = new FormData();
      form.append('reqtype', 'fileupload');
      form.append('time', '72h');
      form.append('fileToUpload', jpeg, 'iimoo-cake.jpg');
      const response = await fetch('https://litterbox.catbox.moe/resources/internals/api.php', { method: 'POST', body: form, signal: timeout(20000) });
      const url = (await response.text()).trim();
      if (response.ok && /^https:\/\//.test(url)) return url;
    } catch { /* send the message without a photo link */ }
    return '';
  }

  // Open the chat tab straight away, while the browser still counts the click, then fill it in later.
  function prepareWindow() {
    const win = window.open('', '_blank');
    if (win) {
      try {
        win.document.title = 'Opening WhatsApp…';
        win.document.body.innerHTML = '<p style="font:16px system-ui,sans-serif;padding:24px;color:#5b3428">Preparing your cake request for WhatsApp…</p>';
      } catch { /* cross-origin or locked down: still usable for navigation */ }
    }
    return win;
  }

  // Empty request fields leave blank lines behind; keep at most one blank line in a row.
  function chatUrl(text) {
    return 'https://wa.me/' + NUMBER + '?text=' + encodeURIComponent(String(text).replace(/\n[ \t]*(?:\n[ \t]*){2,}/g, '\n\n').trim());
  }

  function open(text, win) {
    const url = chatUrl(text);
    if (win && !win.closed) win.location.href = url;
    else location.href = url;
  }

  async function send({ text, photo, link, win, linkLabel = 'See it in 3D' }) {
    const [uploaded, shortLink] = await Promise.all([uploadPhoto(photo), shorten(link)]);
    // catbox links are already short; a gallery photo on this site gets a short link too.
    const photoUrl = uploaded.length > 45 ? await shorten(uploaded) : uploaded;
    const lines = [text.trim()];
    if (photoUrl) lines.push('', '📷 Photo: ' + photoUrl);
    if (shortLink) lines.push((photoUrl ? '' : '\n') + '🎂 ' + linkLabel + ': ' + shortLink);
    open(lines.join('\n'), win);
    return { photoUrl, shortLink };
  }

  window.IimooWhatsApp = Object.freeze({ NUMBER, send, open, chatUrl, shorten, uploadPhoto, toJpeg, prepareWindow });
})();
