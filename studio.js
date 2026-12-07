(function () {
  'use strict';

  const { icon, colors, frostingColor, frostingFinishes, frostingBorders, flavors, flavorMenu, flavorLabel, shapes, decorations, sweet, decoration, transform, cake, defaultCamera, onCake, miniCake, mascot, escape } = CakeArt;
  const view = document.querySelector('#view');
  const dialog = document.querySelector('#studio-dialog');
  const sizes = [4, 6, 8, 10];

  const gallery = [
    ['strawberry', 'Strawberry Sunday', 'Strawberry shortcake', 'pink', 'Round'],
    ['ribbon', 'Lilac Ribbon', 'Vintage ribbon cake', 'lilac', 'Round'],
    ['chocolate', 'Midnight Fudge', 'Chocolate celebration cake', 'cocoa', 'Round'],
    ['floral', 'Daisy Wishes', 'Floral birthday cake', 'yellow', 'Round'],
    ['minimal', 'Soft Daydream', 'Korean minimalist cake', 'vanilla', 'Round'],
    ['heart', 'Love Letter', 'Heart-shaped cake', 'pink', 'Heart'],
    ['rainbow', 'After the Rain', 'Pastel rainbow cake', 'blue', 'Round'],
    ['bunny', 'Little Cotton Tail', 'Bunny celebration cake', 'vanilla', 'Round'],
    ['bento', 'A Little Birthday', 'Bento cake', 'vanilla', 'Round'],
    ['pearl', 'Pearl & Promise', 'Ivory pearl cake', 'vanilla', 'Round']
  ].map(([id, name, style, color, shape]) => ({ id, name, style, color, shape, img: 'assets/cake-' + id + '.jpg' }));

  gallery.unshift({ id: 'DfYnQxUAQCl', name: 'Autumn Florals', style: 'iimoo Bakehouse · Custom birthday cake', color: 'vanilla', shape: 'Round', img: 'assets/instagram/DfYnQxUAQCl.jpg' });

  gallery.unshift(
    { id: 'DfYnJRhhQ7a', name: 'Celebration Cake', style: 'iimoo Bakehouse · Custom design', color: 'vanilla', shape: 'Round', img: 'assets/instagram/DfYnJRhhQ7a.jpg' },
    { id: 'DfYm6NftBDR', name: 'Fruit Cake Inspiration', style: 'iimoo Bakehouse · Custom design', color: 'vanilla', shape: 'Round', img: 'assets/instagram/DfYm6NftBDR.jpg' }
  );
  const instagramPosts = [
  "305b02618bf6863f",
  "331799e1894b7030",
  "5d1c11a94cd4514d",
  "7acc79c569684eb2",
  "8044652cec407ba1",
  "bf4452c984c18757",
  "519f42f8e294b671",
  "596a81dc081089a1",
  "66854cff3b466e98",
  "9c104322381f2559",
  "a42cf819156e6aba",
  "a5ef22747de4c787",
  "a783af890f5c86d1",
  "c3b29704739a9366",
  "c567bd557434bdd6",
  "c6246bbd29013fb5",
  "f36ec7338d2f238b",
  "07fae3c14a3063bb",
  "0f4e046bad099726",
  "26541c2e42e4543f",
  "285beb61d7a13a62",
  "6754cb389d1aa165",
  "89de40e6311603cb",
  "a214f129aebfd44e",
  "b6c3f90a82cc746f",
  "c03ef8d6a50d1ad3",
  "c85f6d1513e313d6",
  "fc1422388f554951",
  "ffe5c22b3c5080d7",
  "14b67a0fae6d1abd",
  "24a487b1aaebcb9c",
  "2b592577bde5f6ff",
  "2ddb0e4dc0894adb",
  "56248c31c4fb7dd6",
  "7135b479381ed213",
  "aca75bdc6372a803",
  "c6249f12f6d0e928",
  "ebb6df5b9bbe91c5",
  "6f2e3a0aad757afd",
  "89978472fbed1dfc",
  "c3226296eb3d3bd4",
  "0d9459ad3aba07bd",
  "2079983ce735d458",
  "47b56dfd49cfb98b",
  "4c78f4759a3c46b7",
  "5c30baa40856f58c",
  "653c15e4233fd78d",
  "8730dccbaf6abfe4",
  "dbf6bdaa176d1dac"
,
    "0b62374c6b446d78",
    "10b5fa0acc85714d",
    "28f5e4a48783bfa2",
    "2ef74e99468ba11f",
    "31abbd9f699c610e",
    "33513ee6ab3331ed",
    "43f8b8cd03682ff2",
    "73e06e12b5b6cc04",
    "91ab44857c5c7327",
    "b7f5b9e7b33a20ef",
    "d72f1e0115a85e4a",
    "ec3542175fb207d8"
];
  gallery.unshift(...instagramPosts.map((id, index) => ({
    id, name: 'Studio design ' + (index + 1), style: 'iimoo Bakehouse',
    shape: 'Round', color: 'vanilla', img: 'assets/instagram/' + id + '.jpg'
  })));
  const designsById = new Map(gallery.map(design => [design.id, design]));
  const coveredIds = new Set();
  const postDesigns = window.iimooInstagramCovers.map(([mediaId, ...previousIds], index) => {
    const previous = previousIds.map(id => designsById.get(id)).find(Boolean);
    const design = {
      id: mediaId, name: 'iimoo design ' + (index + 1), style: 'iimoo Bakehouse',
      shape: 'Round', color: 'vanilla', ...previous,
      img: 'assets/instagram/covers/' + mediaId + '.webp'
    };
    for (const id of previousIds) coveredIds.add(id);
    designsById.set(design.id, design);
    return design;
  });
  const galleryDesigns = [...postDesigns, ...gallery.filter(design => !coveredIds.has(design.id))];
  const galleryPageSize = 24;
  const galleryPageCount = Math.ceil(galleryDesigns.length / galleryPageSize);
  let galleryPage = 0;
  const paths = {
    gallery: { title: 'Make It Mine', action: 'Browse cakes', image: 'path-gallery.png', description: 'Pick a favourite from the sample gallery and make it your own.', headline: 'Pick one of our cakes', blurb: 'Like a cake we have made? Choose it, then change the size, flavour or words.', how: ['Pick a cake', 'Change the details', 'Send on WhatsApp'], button: 'Browse our cakes', steps: [['', 'Pick a cake'], ['details', 'Make it yours'], ['review', 'Review']] },
    upload: { title: 'Bring Your Inspiration', action: 'Bring a photo', image: 'path-upload.png', description: 'Share a cake photo and tell us which details you love.', headline: 'Send us a cake photo', blurb: 'Saw a cake on Instagram or Pinterest? Upload the picture and tell us what to change.', how: ['Upload your photo', 'Add the details', 'Send on WhatsApp'], button: 'Upload a photo', steps: [['', 'Add a photo'], ['details', 'Make it yours'], ['review', 'Review']] },
    build: { title: 'Dream It, Build It', action: 'Start designing', image: 'path-build.png', description: 'Answer a few questions or describe your idea directly. See your cake in 3D.', headline: 'Describe it, see it in 3D', blurb: 'No photo? Type your idea in English or BM and our AI builds the cake in 3D.', how: ['Type your idea', 'See it in 3D', 'Send on WhatsApp'], button: 'Describe my cake', steps: [['', 'Cake idea'], ['decorate', 'Decorate'], ['notes', 'Finishing touches'], ['review', 'Review']] }
  };

  const defaultFoundation = {
    shape: 'Round', size: 6, flavour: flavors[0].name, color: 'pink',
    customFrosting: '#f2aabd', topFrosting: '', trimFrosting: '', finish: 'spatula', border: 'shells'
  };

  const initialDraft = (path) => ({
    path, ...defaultFoundation, color: path === 'build' ? 'pink' : 'vanilla',
    reference: null, file: null, items: [], history: [], selected: null, category: 'Fruit', camera: { ...defaultCamera },
    original: '', refined: '', helper: null, designPrompt: '', visited: new Set(['']), seenHint: false,
    guideAnswers: {}, guideIndex: 0
  });

  const drafts = Object.fromEntries(Object.keys(paths).map((key) => [key, initialDraft(key)]));
  let route = { path: 'home', step: '' };
  let toastTimer;
  let activeDrag;
  let activeOrbit;
  let dragLibrary = false;
  let nextId = 0;
  let uploadVersion = 0;
  let submitted = false;
  const editingColor = new WeakSet();

  const labelIcon = (label, name) => label + ' ' + icon(name);
  const href = (path, step = '') => '#' + path + (step ? '/' + step : '');
  const current = () => drafts[route.path];
  const colorFor = frostingColor;
  const foundationSnapshot = (draft) => Object.fromEntries(Object.keys(defaultFoundation).map((field) => [field, draft[field]]));
  const refFor = (draft) => designsById.get(draft.reference) || window.MakeItMine?.designFor?.(draft.reference);
  const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canReset = (draft) => Boolean(draft.items.length) ||
    Object.keys(defaultFoundation).some((field) => draft[field] !== defaultFoundation[field]);

  function announce(message) {
    document.querySelector('#announcer').textContent = message;
  }

  function toast(message, mark = 'check') {
    const element = document.querySelector('#toast');
    element.innerHTML = icon(mark) + '<span>' + escape(message) + '</span>';
    element.hidden = false;
    element.classList.remove('toast-in');
    void element.offsetWidth;
    element.classList.add('toast-in');
    announce(message);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { element.hidden = true; }, 3100);
  }

  function burst(target, count = 10) {
    if (reducedMotion() || !target) return;
    const box = target.getBoundingClientRect();
    const dialogParent = target.closest('dialog[open]');
    const bounds = dialogParent?.getBoundingClientRect();
    const originX = bounds ? -bounds.left : window.scrollX;
    const originY = bounds ? -bounds.top : window.scrollY;
    const colors = ['#bd3865', '#e5ad43', '#ab83cb', '#87a46e', '#e786a4'];
    const confetti = document.createElement('div');
    confetti.className = 'burst';
    confetti.setAttribute('aria-hidden', 'true');
    confetti.style.cssText = 'left:' + (box.left + box.width / 2 + originX) + 'px;top:' + (box.top + box.height / 2 + originY) + 'px';
    for (let i = 0; i < count; i++) {
      const particle = document.createElement('i');
      const angle = i * 2 * Math.PI / count;
      const distance = 26 + (i % 4) * 10;
      particle.style.cssText = '--x:' + Math.cos(angle) * distance + 'px;--y:' + Math.sin(angle) * distance + 'px;--c:' + colors[i % colors.length] + ';--r:' + (i * 37) + 'deg';
      confetti.append(particle);
    }
    (dialogParent || document.body).append(confetti);
    setTimeout(() => confetti.remove(), 720);
  }

  function go(path, step = '') {
    const link = href(path, step);
    if (location.hash === link) renderRoute();
    else location.hash = link;
  }

  const featuredCakes = [
    ['piped-hearts', 'Piped hearts', 'Ivory birthday cake with red piped hearts and a scalloped border', 72, 8],
    ['pressed-flowers', 'Garden party', 'White cake covered with orange, pink and purple flowers', 69, 4],
    ['purple-princess', 'Princess in purple', 'Princess cake with a purple skirt and white piped garlands', 70, -11],
    ['orchid-bows', 'Orchids and ribbons', 'Pale pink cake with orchids, white bows and pearl details', 70, 8],
    ['star-topper', 'Birthday wish', 'Round character cake with a rosy face and a tall star-tipped party hat', 64, -13],
    ['raspberry-party', 'Raspberry party', 'Smiling yellow cake topped with raspberries and a striped birthday hat', 59, 5]
  ];

  let stopHomeSlideshow;

  function startHomeSlideshow(showcase) {
    const track = showcase.querySelector('.hero-track');
    const caption = showcase.querySelector('.hero-caption');
    const counter = showcase.querySelector('.hero-count');
    const toggle = showcase.querySelector('[data-playback]');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let playing;
    let index = 0;
    let slideWidth = track.getBoundingClientRect().width;

    function setPlaying(value) {
      playing = value;
      toggle.textContent = value ? 'Pause' : 'Play';
      toggle.setAttribute('aria-label', value ? 'Pause slideshow' : 'Play slideshow');
      caption.setAttribute('aria-live', value ? 'off' : 'polite');
    }

    function advance(direction) {
      const next = (index + direction + featuredCakes.length) % featuredCakes.length;
      const wrap = Math.abs(next - index) > 1;
      track.scrollTo({ left: next * slideWidth, behavior: motion.matches || wrap ? 'instant' : 'smooth' });
    }

    track.addEventListener('scroll', () => {
      const visible = Math.max(0, Math.min(featuredCakes.length - 1, Math.round(track.scrollLeft / slideWidth)));
      if (visible === index) return;
      index = visible;
      caption.textContent = featuredCakes[index][1];
      counter.textContent = (index + 1) + ' / ' + featuredCakes.length;
    }, { passive: true });
    const resize = new ResizeObserver(([entry]) => {
      const width = entry.contentRect.width;
      if (!width || width === slideWidth) return;
      slideWidth = width;
      track.scrollTo({ left: index * slideWidth, behavior: 'instant' });
    });
    resize.observe(track);
    track.addEventListener('pointerdown', () => setPlaying(false));
    showcase.addEventListener('focusin', event => {
      if (event.target.matches(':focus-visible')) setPlaying(false);
    });
    showcase.addEventListener('click', event => {
      const step = event.target.closest('[data-slide-step]');
      if (step) {
        setPlaying(false);
        advance(Number(step.dataset.slideStep));
      } else if (toggle.contains(event.target)) {
        setPlaying(!playing);
      }
    });
    const respectMotion = () => { if (motion.matches) setPlaying(false); };
    motion.addEventListener('change', respectMotion);
    setPlaying(!motion.matches);
    const timer = window.setInterval(() => {
      if (!playing || document.hidden || (matchMedia('(hover: hover)').matches && showcase.matches(':hover'))) return;
      const bounds = track.getBoundingClientRect();
      if (bounds.bottom > 0 && bounds.top < window.innerHeight) advance(1);
    }, 6000);
    return () => {
      clearInterval(timer);
      resize.disconnect();
      motion.removeEventListener('change', respectMotion);
    };
  }

  // Real pictures for the three ways to order: our cakes, a customer's photo, and the AI's 3D cake.
  function pathPicture(key) {
    const photo = (src) => `<img src="${src}" alt="" loading="lazy" decoding="async">`;
    if (key === 'gallery') {
      return `<span class="pic-fan">${['raspberry-party', 'piped-hearts', 'star-topper'].map((name) => photo('assets/featured-cakes/' + name + '.webp')).join('')}</span>`;
    }
    if (key === 'upload') {
      return `<span class="pic-phone">${photo('assets/featured-cakes/pressed-flowers.webp')}<span class="pic-badge">${icon('upload')} Your photo</span></span>`;
    }
    return `<span class="pic-3d">${photo('assets/option-3d.jpg')}<span class="pic-badge">${icon('sparkle')} 3D by AI</span></span>`;
  }

  function home() {
    return `<div class="home">
      <section class="shell hero" aria-labelledby="home-title">
        <div class="hero-copy">
          <h1 id="home-title" tabindex="-1">A little cake.<br><em>A lot of you.</em></h1>
          <p>From the first swirl to the cherry on top, dream up a celebration cake that feels like yours.</p>
          <a class="button primary" href="#start">${labelIcon('Choose how to order', 'down')}</a>
        </div>
        <section class="hero-showcase" aria-label="Cakes from iimoo Bakehouse" aria-roledescription="carousel">
        <div class="hero-art">
          <div class="hero-photo"><div class="hero-track">
            ${featuredCakes.map(([file, , alt, focus, offset], index) => `<div class="hero-slide">
              <img src="assets/featured-cakes/${file}.webp" alt="${alt}" style="--photo-focus: ${focus}%; --photo-offset: ${offset}%" ${index === 0 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" width="1120" height="1493">
            </div>`).join('')}
          </div></div>
          <div class="floating hero-cherry">${sweet('cherry')}</div>
          <div class="floating hero-star">${icon('sparkle')}</div>
          <div class="floating hero-bow">${sweet('bow')}</div>
          <div class="floating hero-berry">${sweet('strawberry')}</div>
          <div class="floating hero-sprinkles">${sweet('sprinkles')}</div>
        </div>
        <div class="hero-controls">
          <span class="hero-caption">${featuredCakes[0][1]}</span>
          <button type="button" data-slide-step="-1" aria-label="Previous cake">‹</button>
          <span class="hero-count">1 / ${featuredCakes.length}</span>
          <button type="button" data-slide-step="1" aria-label="Next cake">›</button>
          <button type="button" data-playback aria-label="Pause slideshow">Pause</button>
        </div>
        </section>
      </section>
      <section class="path-section" aria-labelledby="start">
        <div class="shell">
          <div class="paths-heading">
            <h2 id="start" tabindex="-1">How would you like to order?</h2>
            <p>Pick one of three easy ways. Each one ends with your cake request sent to iimoo on WhatsApp.</p>
          </div>
          <div class="pathways">
            ${Object.entries(paths).map(([key, details], index) => `<a class="path-card ${key}" href="${href(key)}">
              <span class="path-number" aria-hidden="true">${index + 1}</span>
              <div class="path-picture" aria-hidden="true">${pathPicture(key)}</div>
              <div class="path-copy"><span class="path-tag">${details.title}</span><h3>${details.headline}</h3><p>${details.blurb}</p>
                <ol class="path-how">${details.how.map((step, n) => `<li><b>${n + 1}</b>${step}</li>`).join('')}</ol>
                <span class="path-action">${labelIcon(details.button, 'arrow')}</span></div></a>`).join('')}
          </div>
        </div>
      </section>
    </div>`;
  }

  function rail(draft, step) {
    const list = paths[draft.path].steps;
    const parent = step ? href(draft.path, list[list.findIndex(([id]) => step === id) - 1]?.[0]) : '#start';
    return `<div class="journey-rail">
      <a class="text-link back-link" href="${parent}">${icon('back')} <span>${step ? 'Back' : 'All starting points'}</span></a>
      ${draft.path === 'build' && !step ? '' : `<nav aria-label="Cake request progress"><ol class="steps">${list.map(([id, name], index) => {
        const currentStep = id === step;
        const visited = draft.visited.has(id);
        const done = index < list.findIndex(([phase]) => phase === step);
        return `<li>${visited ? '<a href="' + href(draft.path, id) + '"' + (currentStep ? ' aria-current="step"' : '') + '>' : '<span class="future">' }<b>${done ? icon('check') : index + 1}</b><span>${name}</span>${visited ? '</a>' : '</span>'}</li>`;
      }).join('')}</ol></nav>`}
    </div>`;
  }

  function sheet(draft, title, description, body) {
    return `<div class="shell workspace">${rail(draft, route.step)}<div class="workspace-heading">
      <h1 id="page-title" tabindex="-1">${title}</h1>${description ? '<p>' + description + '</p>' : ''}
      </div>${body}</div>`;
  }

  function galleryView(draft) {
    const start = galleryPage * galleryPageSize;
    const options = Array.from({ length: galleryPageCount }, (_, i) =>
      `<option value="${i}" ${galleryPage === i ? 'selected' : ''}>${i + 1} of ${galleryPageCount}</option>`).join('');
    return sheet(draft, 'Make It Mine', 'Pick a cake photo and tell the baker what you’d like to change.', `<div class="gallery-navigation">
      <label>Page <select id="gallery-page">${options}</select></label>
      <span>${start + 1}–${Math.min(start + galleryPageSize, galleryDesigns.length)} of ${galleryDesigns.length.toLocaleString()} designs</span>
    </div><div class="gallery-grid">
      ${galleryDesigns.slice(start, start + galleryPageSize).map((design) => `<button type="button" class="gallery-card" data-cake="${design.id}" aria-pressed="${draft.reference === design.id}">
        <span class="gallery-photo"><img src="${design.img}" alt="" width="500" height="500" loading="lazy" decoding="async"><span class="gallery-ribbon" aria-hidden="true">${icon('heart')}</span></span>
        <span class="gallery-label"><span><strong>${design.name}</strong><small>${design.style}</small></span>${icon('arrow')}</span>
      </button>`).join('')}
    </div><nav class="gallery-navigation gallery-turn" aria-label="Gallery pages">
      <button type="button" class="button secondary" data-gallery-page="${galleryPage - 1}" ${galleryPage === 0 ? 'disabled' : ''}>Previous page</button>
      <button type="button" class="button secondary" data-gallery-page="${galleryPage + 1}" ${galleryPage + 1 === galleryPageCount ? 'disabled' : ''}>Next page</button>
    </nav>`);
  }

  function showGalleryPage(page, draft) {
    galleryPage = Math.max(0, Math.min(page, galleryPageCount - 1));
    view.innerHTML = galleryView(draft);
    const picker = view.querySelector('#gallery-page');
    picker.focus({ preventScroll: true });
    picker.scrollIntoView({ block: 'center' });
    announce('Gallery page ' + (galleryPage + 1) + ' of ' + galleryPageCount);
  }

  function fileInput() {
    return '<input id="reference-file" class="visually-hidden" type="file" tabindex="-1" accept="image/*,.heic,.heif">';
  }

  function uploadView(draft) {
    const contents = `<div class="upload-stage" id="upload-stage">
      ${fileInput()}
      <button class="upload-pad" type="button" data-action="choose-file" aria-describedby="upload-types">
        <span class="upload-polaroids" aria-hidden="true"><span></span><span>${icon('image')}${icon('heart')}</span></span>
        <strong>Drop your cake photo here</strong>
        <span class="button primary">${labelIcon('Choose a photo', 'upload')}</span>
        <small id="upload-types">Image files up to 20 MB</small>
      </button>
      <p id="upload-error" class="error-text" role="alert" hidden></p>
      <p class="upload-note">${icon('heart')} Your photo is inspiration. The baker will confirm which details they can recreate.</p>
      ${draft.file ? '<a class="text-link" href="#upload/details">Continue with ' + escape(draft.file.name) + ' ' + icon('arrow') + '</a>' : ''}
    </div>`;
    return sheet(draft, 'Bring Your Inspiration', 'Share a photo of a cake you love and tell the baker what caught your eye.', contents);
  }

  function choices(draft, kind) {
    if (kind === 'shape') {
      return `<fieldset class="choice-set"><legend>Cake shape</legend><div class="shape-options">
        ${shapes.map(({ label }) => `<label class="tile"><input type="radio" name="shape" value="${label}" ${draft.shape === label ? 'checked' : ''}><span>${miniCake(label)}${label}</span></label>`).join('')}
      </div></fieldset>`;
    }
    if (kind === 'size') {
      return `<fieldset class="choice-set"><legend>Cake size</legend><div class="size-options">
        ${sizes.map((size) => `<label class="tile"><input type="radio" name="size" value="${size}" ${draft.size === size ? 'checked' : ''}><span>${miniCake('Round', size)}${size} in</span></label>`).join('')}
      </div></fieldset>`;
    }
    if (kind === 'flavour') {
      return `<fieldset class="choice-set"><legend>${flavorMenu.title} <small class="flavour-menu-zh" lang="zh">${flavorMenu.zh}</small></legend><div class="flavour-options">
        ${flavors.map((flavor) => `<label class="tile flavour-tile"><input type="radio" name="flavour" value="${flavor.name}" ${draft.flavour === flavor.name ? 'checked' : ''}><span>${flavorLabel(flavor)}</span></label>`).join('')}
      </div></fieldset>`;
    }
    return `<fieldset class="choice-set color-choices"><legend>Main frosting colour <span id="color-name">${colorFor(draft).name}</span></legend><div class="swatches">
      ${colors.map(({ id, name, hex }) => `<label class="swatch" title="${name}"><input type="radio" name="color" value="${id}" aria-label="${name}" ${draft.color === id ? 'checked' : ''}><span style="--swatch:${hex}">${icon('check')}</span></label>`).join('')}
    </div></fieldset>`;
  }

  function options(draft) {
    return (draft.path === 'build' ? choices(draft, 'shape') : '') +
      choices(draft, 'size') + choices(draft, 'flavour') +
      (draft.path === 'build' ? '<div id="frosting-tools">' + frostingTools(draft) + '</div>' : choices(draft, 'color'));
  }

  function frostingTools(draft) {
    const base = colorFor(draft);
    const picker = (field, label, fallback, clearLabel = '') => {
      const value = field === 'customFrosting' ? base.hex : draft[field] || fallback;
      return `<div class="frosting-picker">
        <label><input type="color" value="${value}" data-frosting-color="${field}"><span>${label}</span></label>
        ${clearLabel ? `<button type="button" class="text-link" data-clear-frosting="${field}" ${draft[field] ? '' : 'disabled'}>${clearLabel}</button>` : ''}
      </div>`;
    };
    const optionsFor = (values, selected) => Object.entries(values).map(([value, name]) =>
      `<option value="${value}" ${selected === value ? 'selected' : ''}>${name}</option>`).join('');
    return choices(draft, 'color') + `<div class="frosting-design">
      <div class="frosting-pickers">
        ${picker('customFrosting', 'Custom base', base.hex)}
        ${picker('topFrosting', 'Top colour', base.hex, 'Match base')}
        ${picker('trimFrosting', 'Border colour', draft.border === 'drip' ? '#713b30' : base.light, 'Use default')}
      </div>
      <div class="frosting-selects">
        <label>Buttercream finish<select data-frosting-style="finish">${optionsFor(frostingFinishes, draft.finish)}</select></label>
        <label>Border style<select data-frosting-style="border">${optionsFor(frostingBorders, draft.border)}</select></label>
      </div>
    </div>`;
  }

  function preview(draft, editable = false) {
    if (draft.path === 'build') {
      return `<div class="cake-stage ${editable ? 'interactive-stage' : ''}" id="cake-stage">
        <div class="cake-art-slot" id="cake-art-slot" title="Drag the cake to change the view">${cake(draft, editable)}</div>
        <div class="cake-stage-caption" id="stage-caption">${editable ? (draft.items.length ? 'Pick a decoration to adjust it.' : 'Every masterpiece starts with a little frosting!') : '<span>' + draft.shape + ' · ' + draft.size + ' in · ' + escape(colorFor(draft).name) + '</span>'}</div>
        <div class="cake-camera" role="group" aria-label="3D view controls">
          <label>Rotate view<input type="range" data-camera="yaw" min="-180" max="180" value="${draft.camera.yaw}"></label>
          <label>Tilt view<input type="range" data-camera="pitch" min="22" max="78" value="${draft.camera.pitch}"></label>
          <button type="button" class="text-link" data-action="reset-view">${icon('reset')} Reset view</button>
        </div>
      </div>`;
    }
    const isUpload = draft.path === 'upload';
    const ref = isUpload ? draft.file : refFor(draft);
    return `<figure class="reference-frame ${isUpload ? 'polaroid' : 'gallery-preview'}" id="reference-frame">
      <img src="${escape(isUpload ? ref.url : ref.img)}" alt="${escape(isUpload ? 'Uploaded cake reference: ' + ref.name : ref.style)}" width="600" height="540">
      <figcaption><strong>${escape(isUpload ? 'Your inspiration photo' : ref.name)}</strong>${isUpload ? '<span class="file-name">' + escape(ref.name) + '</span>' : '<span>' + escape(ref.style) + '</span>'}</figcaption>
    </figure>`;
  }

  function journeyButtons(next, previous = '', nextLabel = 'Review cake request') {
    return `<div class="journey-buttons">
      ${previous ? '<a class="text-link" href="' + previous + '">' + icon('back') + ' Back</a>' : ''}
      <a class="button primary" href="${next}">${labelIcon(nextLabel, 'arrow')}</a>
    </div>`;
  }

  function detailsView(draft) {
    const isUpload = draft.path === 'upload';
    const pane = `<div class="split-layout details-layout">
      <aside class="preview-column">
        ${preview(draft)}
        ${isUpload ? `<div class="reference-controls">${fileInput()}<button type="button" class="text-link" data-action="choose-file">${labelIcon('Replace photo', 'upload')}</button><button type="button" class="text-link" data-action="remove-file">${labelIcon('Remove', 'trash')}</button></div>
        <p id="upload-error" class="error-text" role="alert" hidden></p><p class="footnote">The baker will confirm which details they can recreate.</p>`
        : '<a class="text-link reference-change" href="#gallery">' + icon('back') + ' Choose another design</a>'}
      </aside>
      <div class="editing-column"><h2 class="group-heading">The cake details</h2>${options(draft)}${notes(draft)}${journeyButtons(href(draft.path, 'review'))}</div>
    </div>`;
    return sheet(draft, isUpload ? 'Make the inspiration yours' : 'Your own little twist', isUpload ? 'Pick the basics, then tell the baker what to keep, change or leave off.' : 'Keep what you love and swap what you want.', pane);
  }

  function guidedView(draft) {
    const questions = CakeServices.guidedQuestions();
    const question = questions[draft.guideIndex];
    const answer = draft.guideAnswers[question.key] || '';
    return sheet(draft, 'Dream It, Build It', 'Answer a few questions to draft your prompt, or go straight to the 3D builder.', `<form class="guide-card" id="cake-guide">
      <p class="guide-progress">Question ${draft.guideIndex + 1} of ${questions.length}</p>
      <h2 id="guide-question" tabindex="-1">${question.title}</h2>
      ${question.label ? `<label class="visually-hidden" for="guide-answer">${question.label}</label>
        <input class="guide-text" id="guide-answer" name="answer" type="text" value="${escape(answer)}" maxlength="${question.maxLength}" placeholder="${question.placeholder}" ${question.key === 'idea' ? 'required' : ''}>
        ${question.options ? '<div class="guide-options">' + question.options.map((option) => `<button type="button" class="button secondary" data-guide-example="${option}">${option}</button>`).join('') + '</div>' : ''}`
      : `<fieldset class="guide-options"><legend class="visually-hidden">${question.title}</legend>
        ${question.key === 'flavour' ? `<p class="flavour-menu-note">${flavorMenu.title} <small lang="zh">${flavorMenu.zh}</small></p>` : ''}
        ${question.options.map((option) => {
          const flavor = question.key === 'flavour' && flavors.find(({ name }) => name === option);
          return `<label${flavor ? ' class="flavour-option"' : ''}><input type="radio" name="answer" value="${option}" ${answer === option ? 'checked' : ''} required><span>${flavor ? flavorLabel(flavor) : option}</span></label>`;
        }).join('')}
      </fieldset>`}
      <div class="guide-actions">
        ${draft.guideIndex ? '<button type="button" class="text-link" data-action="guide-back">' + icon('back') + ' Previous question</button>' : ''}
        <button type="submit" class="button primary">${labelIcon(question.key === 'message' ? 'Use my answers in 3D builder' : 'Next question', 'arrow')}</button>
        <a class="button secondary" href="ai-cake.html">${labelIcon('Skip to 3D builder', 'sparkle')}</a>
      </div>
    </form>`);
  }

  function crepeView() {
    return `<div class="shell workspace"><a class="text-link" href="#home">${icon('back')} Back to the bakehouse</a>
      <section class="crepe-card"><h1 id="page-title" tabindex="-1">Crepe roll cakes</h1>
      <p>November 2026 menu · Prices in Malaysian ringgit.</p>
      <p><strong>Away 20 November–4 December.</strong> The bakehouse says enquiries and orders resume after the break. The next batch date has yet to be announced.</p>
      <table><caption>Crepe roll prices and November batch dates</caption><thead><tr><th scope="col">Flavour</th><th scope="col">Half (RM)</th><th scope="col">Whole (RM)</th><th scope="col">November dates</th></tr></thead><tbody>
      ${[
        ['Japan Uji Matcha',16,28,'All batches'], ['Hazelnut Choco Oreo',16,28,'All batches'],
        ['Mascarpone Tiramisu',17,30,'All batches'], ['Pinang Yam Taro',18,32,'All batches'],
        ['Thailand Mango',18,32,'All batches'], ['Musang King',24,44,'All batches'],
        ['Lotus Biscoff Macadamia',18,32,'6–7'], ['Almond Choco Brownie',18,32,'6–7 and 19'],
        ['Salted Sofuto Cheese',18,32,'19']
      ].map(([name,half,whole,dates]) => `<tr><th scope="row">${name}</th><td>${half}</td><td>${whole}</td><td>${dates}</td></tr>`).join('')}
      </tbody></table><p>November batches ran on 6–7, 12–13 and 19 November.</p>
      <div class="guide-actions"><a class="button secondary" href="https://www.instagram.com/stories/highlights/18134589946705495/" target="_blank" rel="noopener">View Instagram menu</a>
      <a class="button primary" href="${IimooWhatsApp.chatUrl('Hi iimoo! I would like to order crepe rolls 🥞\n\nFlavour(s): \nHalf or whole: \nCollection date: ')}" target="_blank" rel="noopener">${icon('send')} Ask to order on WhatsApp</a></div></section></div>`;
  }

  const categories = [...new Set(decorations.map(({ category }) => category))];

  function library(draft) {
    return `<div class="category-tabs" aria-label="Decoration categories">
      ${categories.map((category) => `<button type="button" class="chip" data-category="${category}" aria-pressed="${draft.category === category}">${category}</button>`).join('')}
    </div>
    <div class="decoration-grid" id="decoration-grid">
      ${libraryItems(draft)}
    </div>`;
  }

  function libraryItems(draft) {
    return decorations.filter(({ category }) => category === draft.category).map(({ id, name }) => `<button type="button" class="decoration-tile" data-decoration="${id}" draggable="${id !== 'text'}" aria-label="Add ${name}">${sweet(id)}<span>${name}</span></button>`).join('');
  }

  function itemControls(draft) {
    const item = draft.items.find(({ id }) => id === draft.selected);
    if (!item) return '<p class="selection-empty">Select a decoration on the cake to move, resize or rotate it.</p>';
    const meta = decorations.find(({ id }) => id === item.kind);
    return `<div class="selection-head"><strong>${escape(item.text || meta.name)}</strong><button type="button" class="text-link danger" data-action="remove-item">${icon('trash')} Remove</button></div>
      <div class="item-control-grid"><label>Size <output id="item-scale-value">${Math.round(item.scale * 100)}%</output><input id="item-scale" type="range" min="45" max="190" step="5" value="${Math.round(item.scale * 100)}"></label>
      <label>Rotation <output id="item-rotate-value">${item.rotation}°</output><input id="item-rotate" type="range" min="-180" max="180" step="5" value="${item.rotation}"></label></div>
      <div class="item-actions"><button class="text-link" type="button" data-action="duplicate-item">${icon('copy')} Duplicate</button>
      ${item.kind === 'text' ? '<button class="text-link" type="button" data-action="edit-text">' + icon('edit') + ' Edit lettering</button>' : ''}</div>
      <p class="field-hint">Arrow keys move a selected piece. Delete removes it.</p>`;
  }

  function decorateView(draft) {
    const first = !draft.seenHint;
    draft.seenHint = true;
    return sheet(draft, 'Let’s decorate', 'Drag a treat onto the cake, or tap it to add one.', `<div class="split-layout studio-layout decoration-layout">
      <div class="preview-column">
        <div class="canvas-tools"><span>Your cake</span><div><button type="button" class="text-link" data-action="undo" ${draft.history.length ? '' : 'disabled'}>${icon('undo')} Undo</button><button type="button" class="text-link" data-action="reset" ${canReset(draft) ? '' : 'disabled'}>${icon('reset')} Reset</button></div></div>
        ${preview(draft, true)}
        ${first ? '<p class="drag-hint"><span class="hint-art">' + sweet('cherry') + icon('arrow') + '</span> Try a cherry first. You can move it anywhere on the cake.</p>' : ''}
      </div>
      <div class="editing-column"><button type="button" class="button secondary design-helper-launch" data-action="design-helper">${icon('sparkle')} Design with a prompt</button>
        <details class="frosting-drawer"><summary>Frosting and piping</summary><div id="frosting-tools">${frostingTools(draft)}</div></details>
        <h2 class="group-heading">Decoration drawer</h2>
        ${library(draft)}
        <section class="item-controls" id="item-controls" aria-label="Selected decoration">${itemControls(draft)}</section>
        ${journeyButtons('#build/notes', '', 'Add finishing touches')}
      </div>
    </div>`);
  }

  function notes(draft) {
    const placeholder = {
      gallery: 'I want to keep this design but change the colour to pink, remove the cherries and add a white bow.',
      upload: 'Keep the scalloped piping and the pearls. I’d like pistachio frosting instead of white.',
      build: 'I’d love fluffy frosting, a little sparkle and “Happy Birthday Chloe” across the top.'
    }[draft.path];
    return `<section class="notes-section" aria-labelledby="notes-title">
      <h2 id="notes-title">${draft.path === 'build' ? 'A note for the baker' : 'What would you change?'}</h2>
      <label class="visually-hidden" for="customer-notes">Original instructions for the baker</label>
      <textarea id="customer-notes" rows="4" maxlength="1200" placeholder="${escape(placeholder)}">${escape(draft.original)}</textarea>
      <div class="helper" id="helper">${helperMarkup(draft)}</div>
    </section>`;
  }

  function notesView(draft) {
    return sheet(draft, 'Finishing touches', 'Add the details a picture can’t show, like texture, lettering or a special arrangement.', `<div class="split-layout studio-layout">
      <div class="preview-column">${preview(draft)}</div>
      <div class="editing-column">${notes(draft)}${journeyButtons('#build/review')}</div>
    </div>`);
  }

  function helperMarkup(draft) {
    const state = draft.helper;
    const isPhoto = draft.path === 'upload';
    const description = isPhoto ? 'Tell the baker which details to keep or change.' : 'A little help making your ideas clear.';
    const head = `<div class="helper-head">${mascot()}<div><h3>Little Cake Helper</h3><p>${state?.phase === 'busy' ? 'Whisking your ideas together…' : description}</p></div></div>`;
    if (state?.phase === 'busy') return head + `<div class="mixing" role="status">${icon('whisk')} <span>Stirring in the details</span></div>`;
    if (state?.phase === 'questions') {
      const questions = state.questions.map(({ id, title, choices, example }, index) => {
        const isMessage = id === 'message' || id === 'photo-message';
        return `<fieldset class="question" style="--question-delay:${index * 45}ms">
          <legend>${escape(title)}</legend><div class="answer-chips">${[...new Set(choices)].map((answer) => `<button type="button" class="chip" data-answer="${escape(id)}" data-value="${escape(answer)}" aria-pressed="${state.answers[id] === answer}">${escape(answer)}</button>`).join('')}</div>
          <label class="custom-answer"><span>${isMessage ? 'Or write the exact wording' : 'Or tell us in your own words'}</span><input type="text" data-custom-answer="${escape(id)}" value="${escape(choices.includes(state.answers[id]) ? '' : state.answers[id] || '')}" maxlength="140" placeholder="${escape(example || (isMessage ? 'Happy Birthday Chloe' : 'Your own answer'))}"></label>
        </fieldset>`;
      }).join('');
      const lead = isPhoto ? (state.followUp ? 'A few follow-up questions. You can skip any of them.' : 'Answer any questions that help describe your cake.') : 'Let’s sprinkle in a little more detail.';
      const nextLabel = isPhoto ? (state.followUp ? 'Draft my note' : 'Continue') : 'Refine my description';
      const draftNow = isPhoto && !state.followUp ? '<button type="button" class="text-link" data-action="draft-helper-now">Draft my note now</button>' : '';
      const closeLabel = isPhoto && !draft.original.trim() ? 'Close helper' : 'Keep my original';
      return head + `<p class="helper-lead" tabindex="-1" id="helper-result">${lead}</p>${questions}<div class="helper-actions"><button type="button" class="button secondary" data-action="refine-answers">${labelIcon(nextLabel, 'sparkle')}</button>${draftNow}<button type="button" class="text-link" data-action="keep-original">${closeLabel}</button></div>`;
    }
    if (state?.phase === 'suggestion') {
      return head + `<p class="helper-lead" tabindex="-1" id="helper-result">Sweet! Here’s a clearer version.</p>
        <label class="visually-hidden" for="helper-suggestion">Editable suggested instructions</label>
        <textarea rows="5" id="helper-suggestion" maxlength="${isPhoto ? 3600 : 2400}">${escape(state.suggestion)}</textarea>
        <div class="helper-actions"><button type="button" class="button secondary" data-action="accept-helper">${labelIcon('Use this version', 'check')}</button><button type="button" class="text-link" data-action="edit-helper">Edit suggestion</button><button type="button" class="text-link" data-action="keep-original">Keep my original</button></div>`;
    }
    if (state?.phase === 'accepted') {
      const savedMessage = draft.original.trim() ? 'Helper version saved. Your original is included in the request.' : 'Your note is included in the request.';
      const resetLabel = draft.original.trim() ? 'Keep my original only' : 'Remove helper note';
      return head + `<p class="accepted-note">${icon('check')} ${savedMessage}</p><div class="helper-actions"><button type="button" class="text-link" data-action="edit-helper">Edit saved version</button><button type="button" class="text-link" data-action="keep-original">${resetLabel}</button></div>`;
    }
    return head + '<div class="helper-actions"><button type="button" class="button secondary" data-action="ask-helper">' + labelIcon('Help me refine this', 'sparkle') + '</button></div><p class="helper-error error-text" role="alert" hidden></p>';
  }

  function updateHelper(draft, focus) {
    if (draft !== current()) return;
    const helperNode = document.querySelector('#helper');
    if (!helperNode) return;
    helperNode.innerHTML = helperMarkup(draft);
    if (focus) helperNode.querySelector(focus)?.focus();
  }

  function decorationList(draft) {
    const counts = new Map();
    for (const item of draft.items) {
      const entry = decorations.find(({ id }) => id === item.kind);
      const name = entry.name + (item.kind === 'text' ? ' “' + item.text + '”' : '');
      counts.set(name, (counts.get(name) || 0) + 1);
    }
    return Array.from(counts, ([name, count]) => count + ' × ' + name);
  }

  function getRequest(draft) {
    return {
      path: draft.path,
      reference: draft.path === 'gallery' ? refFor(draft).name : draft.file?.name,
      shape: draft.path === 'upload' ? '' : draft.shape,
      size: draft.size, flavour: draft.flavour, frosting: colorFor(draft).name, decorations: decorationList(draft),
      frostingFinish: draft.path === 'build' ? frostingFinishes[draft.finish] : '',
      frostingTop: draft.topFrosting.toUpperCase(),
      frostingBorder: draft.path === 'build' ? frostingBorders[draft.border] : '',
      frostingTrim: draft.path === 'build' && draft.border !== 'none' ? draft.trimFrosting.toUpperCase() : '',
      original: draft.original.trim(), refined: draft.refined
    };
  }

  // The cake details as [label, value, colour hex]: shown on the review page and on the owner's order page.
  function summaryRows(draft) {
    const request = getRequest(draft);
    return [
      ['Starting point', paths[draft.path].title], ['Design idea', request.designIdea], ['Reference', request.reference], ['Cake shape', request.shape],
      ['Cake size', request.size + ' inches'], ['Cake flavour', request.flavour], ['Main frosting', request.frosting, colorFor(draft).hex],
      ['Top frosting', request.frostingTop, request.frostingTop], ['Frosting finish', request.frostingFinish], ['Border', request.frostingBorder],
      ['Border colour', request.frostingTrim, request.frostingTrim], ['Decorations', draft.path === 'build' ? request.decorations.join(', ') || 'None' : '']
    ].filter(([, value]) => value);
  }

  function reviewView(draft) {
    const request = getRequest(draft);
    const rows = summaryRows(draft).filter(([label]) => label !== 'Decorations');
    return sheet(draft, 'Your cake request', 'Give the details one last look before sharing your idea with the baker.', `<div class="split-layout review-layout">
      <div class="preview-column">
        <div class="reveal-box">${preview(draft)}<div class="box-lid" aria-hidden="true"></div></div>
        ${draft.path === 'build' ? '<button type="button" class="button secondary cake-preview-download" data-action="download-preview">' + icon('image') + ' Download cake image</button>' : ''}
        <p class="footnote">The baker will confirm the final design and availability.</p>
      </div>
      <div class="request-sheet">
        <div class="request-heading"><h2>For the baker</h2><img src="assets/cherry.svg" width="38" height="38" alt=""></div>
        <dl class="request-list">${rows.map(([label, value]) => `<div><dt>${label}</dt><dd>${label === 'Main frosting' ? '<i class="summary-swatch" style="--swatch:' + colorFor(draft).hex + '"></i>' : ''}${escape(value)}</dd></div>`).join('')}</dl>
        ${draft.path === 'build' ? `<section class="request-notes"><h3>Decorations</h3>${request.decorations.length ? '<ul class="request-decorations">' + request.decorations.map((item) => '<li>' + escape(item) + '</li>').join('') + '</ul>' : '<p>None selected.</p>'}</section>` : ''}
        <section class="request-notes"><h3>Original instructions</h3><p>${escape(request.original || 'No additional instructions.')}</p></section>
        ${request.refined ? '<section class="request-notes refined"><h3>Accepted helper version</h3><p>' + escape(request.refined) + '</p></section>' : ''}
        <div class="review-actions"><button class="button primary" type="button" data-action="submit">${labelIcon('Send Cake Request', 'send')}</button><button class="button secondary" type="button" data-action="copy">${labelIcon('Copy Cake Request', 'copy')}</button></div>
        <a class="text-link request-edit" href="${href(draft.path, draft.path === 'build' ? 'notes' : 'details')}">${icon('edit')} Edit cake details</a>
        <p class="footnote">Send Cake Request asks pickup or delivery, then sends iimoo (+60 11-5841 9886) one link with your request${draft.path === 'upload' ? ' and your inspiration photo' : ''}.</p>
      </div>
    </div>`);
  }

  function renderRoute() {
    const hash = location.hash.slice(1);
    const [path, stepName = ''] = hash.split('/');
    const draft = drafts[path];
    if (stopHomeSlideshow && (draft || path === 'crepes')) {
      stopHomeSlideshow();
      stopHomeSlideshow = null;
    }
    if (dialog.open) dialog.close();
    if (draft?.path !== route.path || stepName !== route.step) {
      activeDrag = null;
      activeOrbit = null;
      dragLibrary = false;
      document.querySelector('#toast').hidden = true;
      document.querySelectorAll('.burst').forEach((element) => element.remove());
    }
    document.querySelectorAll('[data-nav]').forEach((nav) => {
      if (nav.dataset.nav === path) nav.setAttribute('aria-current', 'page');
      else nav.removeAttribute('aria-current');
    });
    if (path === 'crepes') {
      route = { path, step: '' };
      view.innerHTML = crepeView();
      window.scrollTo(0, 0);
      document.querySelector('#page-title').focus({ preventScroll: true });
      document.title = 'Crepe roll cakes · iimoo Bakehouse';
      return;
    }
    if (!draft) {
      const fromHome = route.path === 'home' && view.querySelector('.home');
      route = { path: 'home', step: '' };
      if (!fromHome) {
        view.innerHTML = home();
        stopHomeSlideshow = startHomeSlideshow(view.querySelector('.hero-showcase'));
      }
      if (hash === 'start') {
        const start = document.querySelector('#start');
        start.focus({ preventScroll: true });
        start.scrollIntoView({ behavior: reducedMotion() ? 'instant' : 'smooth', block: 'start' });
      } else if (hash !== 'main') {
        window.scrollTo({ top: 0, behavior: 'instant' });
        if (hash === 'home') document.querySelector('#home-title').focus({ preventScroll: true });
      }
      document.title = 'iimoo Bakehouse · Custom Cake Studio';
      return;
    }
    let step = paths[path].steps.some(([id]) => id === stepName) ? stepName : '';
    if (path === 'build' && stepName === 'design') step = 'decorate';
    if ((path === 'gallery' && !draft.reference) || (path === 'upload' && !draft.file)) step = '';
    route = { path, step };
    draft.visited.add(step);
    submitted = false;
    const makeItMine = path === 'gallery' && window.MakeItMine?.ready;
    if (makeItMine) view.innerHTML = window.MakeItMine.render(draft, step);
    else if (step === 'review') view.innerHTML = reviewView(draft);
    else if (path === 'gallery') view.innerHTML = step === 'details' ? detailsView(draft) : galleryView(draft);
    else if (path === 'upload') view.innerHTML = step === 'details' ? detailsView(draft) : uploadView(draft);
    else if (step === 'decorate') view.innerHTML = decorateView(draft);
    else if (step === 'notes') view.innerHTML = notesView(draft);
    else view.innerHTML = guidedView(draft);
    window.scrollTo({ top: 0, behavior: 'instant' });
    document.querySelector('#page-title').focus({ preventScroll: true });
    document.title = document.querySelector('#page-title').textContent + ' · iimoo Bakehouse';
    if (makeItMine) window.MakeItMine.afterRender(draft, step);
    else if (step === 'review') {
      const box = document.querySelector('.reveal-box');
      setTimeout(() => { if (box.isConnected) burst(box, 13); }, 420);
    }
  }

  function updatePreview(draft, effect) {
    const stage = document.querySelector('#cake-art-slot');
    if (!stage) return;
    stage.innerHTML = cake(draft, route.step === 'decorate');
    if (effect) stage.querySelector('.cake-foundation').classList.add(effect);
    const caption = document.querySelector('#stage-caption > span');
    if (caption) caption.textContent = draft.shape + ' · ' + draft.size + ' in · ' + colorFor(draft).name;
  }

  function updateFrosting(draft, activeField, effect = '') {
    const controls = view.querySelector('#frosting-tools');
    const base = colorFor(draft);
    const pickerValues = { customFrosting: base.hex, topFrosting: draft.topFrosting || base.hex,
      trimFrosting: draft.trimFrosting || (draft.border === 'drip' ? '#713b30' : base.light) };
    controls.querySelector('#color-name').textContent = base.name;
    controls.querySelectorAll('[name="color"]').forEach((input) => { input.checked = input.value === draft.color; });
    controls.querySelectorAll('[data-frosting-color]').forEach((input) => {
      if (input !== activeField) input.value = pickerValues[input.dataset.frostingColor];
    });
    controls.querySelectorAll('[data-clear-frosting]').forEach((button) => { button.disabled = !draft[button.dataset.clearFrosting]; });
    controls.querySelectorAll('[data-frosting-style]').forEach((select) => { select.value = draft[select.dataset.frostingStyle]; });
    updatePreview(draft, effect);
    if (route.step === 'decorate') {
      view.querySelector('[data-action="undo"]').disabled = !draft.history.length;
      view.querySelector('[data-action="reset"]').disabled = !canReset(draft);
    }
  }

  function refreshCamera(draft) {
    const slot = document.querySelector('#cake-art-slot');
    slot.innerHTML = cake(draft, route.step === 'decorate');
    for (const input of view.querySelectorAll('[data-camera]')) input.value = draft.camera[input.dataset.camera];
  }

  // The current cake drawing as a PNG Blob (used for the download and for the WhatsApp photo link).
  async function previewBlob() {
    const original = view.querySelector('#cake-preview');
    if (!original) return null;
    const svg = original.cloneNode(true);
    svg.querySelectorAll('.item-hit').forEach((node) => node.remove());
    const upright = original.querySelectorAll('.upright-decoration');
    svg.querySelectorAll('.upright-decoration').forEach((node, index) => {
      node.style.transform = getComputedStyle(upright[index]).transform;
    });
    const { width, height } = original.viewBox.baseVal;
    svg.setAttribute('width', width);
    svg.setAttribute('height', height);
    const source = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml;charset=utf-8' }));
    try {
      const image = new Image();
      image.src = source;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = width * 3;
      canvas.height = height * 3;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#fff9f0';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      return await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    } finally {
      URL.revokeObjectURL(source);
    }
  }

  async function downloadCakePreview(button) {
    const original = view.querySelector('#cake-preview');
    const svg = original.cloneNode(true);
    svg.querySelectorAll('.item-hit').forEach((node) => node.remove());
    const upright = original.querySelectorAll('.upright-decoration');
    svg.querySelectorAll('.upright-decoration').forEach((node, index) => {
      node.style.transform = getComputedStyle(upright[index]).transform;
    });
    const { width, height } = original.viewBox.baseVal;
    svg.setAttribute('width', width);
    svg.setAttribute('height', height);
    const source = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml;charset=utf-8' }));
    button.disabled = true;
    try {
      const image = new Image();
      image.src = source;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = width * 3;
      canvas.height = height * 3;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#fff9f0';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      const png = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (!png) throw new Error('Cake image could not be encoded.');
      const link = document.createElement('a');
      link.href = URL.createObjectURL(png);
      link.download = 'iimoo-cake-design.png';
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    } catch {
      toast('Couldn’t save the cake image. You can still copy the request.');
    } finally {
      URL.revokeObjectURL(source);
      button.disabled = false;
    }
  }

  function updateItems(draft, animatedId, effect, preserveCanvasFocus = false) {
    const layer = document.querySelector('.cake-items');
    if (!layer) return;
    layer.innerHTML = draft.items.map((item) => decoration(item, true, draft.selected)).join('');
    const caption = document.querySelector('#stage-caption');
    caption.textContent = draft.items.length ? 'Pick a decoration to adjust it.' : 'Every masterpiece starts with a little frosting!';
    updateItemControls(draft);
    const piece = layer.querySelector('[data-item="' + (animatedId || draft.selected) + '"]');
    if (piece && effect) {
      piece.querySelector('.item-art').classList.add(effect);
      if (effect === 'placed') burst(piece, 6);
    }
    if (preserveCanvasFocus) (piece || document.querySelector('[data-decoration]'))?.focus({ preventScroll: true });
  }

  function updateItemControls(draft) {
    document.querySelector('#item-controls').innerHTML = itemControls(draft);
    document.querySelector('[data-action="undo"]').disabled = !draft.history.length;
    document.querySelector('[data-action="reset"]').disabled = !canReset(draft);
  }

  function remember(draft, foundation) {
    draft.history.push({ items: structuredClone(draft.items), selected: draft.selected, foundation });
    if (draft.history.length > 80) draft.history.shift();
  }

  const constrain = (value, lower, upper) => Math.max(lower, Math.min(upper, value));
  function snapPoint(draft, point) {
    return onCake(draft, {
      x: constrain(Math.round(point.x / 5) * 5, 60, 360),
      y: constrain(Math.round(point.y / 5) * 5, 65, 283)
    });
  }

  function canvasPoint(event) {
    const scale = document.querySelector('.cake-scale').getScreenCTM();
    return new DOMPoint(event.clientX, event.clientY).matrixTransform(scale.inverse());
  }

  function addDecoration(draft, kind, point, lettering) {
    remember(draft);
    const stagger = draft.items.length % 7;
    const target = snapPoint(draft, point || { x: 145 + stagger * 22, y: 138 + (stagger % 3) * 30 });
    const item = { id: ++nextId, kind, ...target, scale: 1, rotation: 0, text: lettering || '' };
    draft.items.push(item);
    draft.selected = item.id;
    updateItems(draft, item.id, 'placed');
    announce(decorations.find(({ id }) => id === kind).name + ' added.');
  }

  function selectDecoration(draft, id) {
    draft.selected = id;
    document.querySelectorAll('[data-item]').forEach((element) => {
      const selected = Number(element.dataset.item) === id;
      element.classList.toggle('picked', selected);
      element.setAttribute('aria-pressed', String(selected));
    });
    updateItemControls(draft);
  }

  function removeSelected(draft, keyboard = false) {
    const index = draft.items.findIndex(({ id }) => id === draft.selected);
    if (index < 0) return;
    remember(draft);
    const element = document.querySelector('[data-item="' + draft.selected + '"]');
    const disappearing = element?.cloneNode(true);
    if (element) burst(element, 6);
    draft.items.splice(index, 1);
    draft.selected = draft.items[Math.max(0, index - 1)]?.id || null;
    updateItems(draft, null, null, keyboard);
    if (disappearing && !reducedMotion()) {
      for (const attribute of ['data-item', 'role', 'tabindex', 'aria-pressed', 'aria-label']) disappearing.removeAttribute(attribute);
      disappearing.classList.remove('picked');
      disappearing.classList.add('removing');
      disappearing.setAttribute('aria-hidden', 'true');
      document.querySelector('.cake-items').append(disappearing);
      setTimeout(() => disappearing.remove(), 290);
    }
    toast('Decoration removed.', 'sparkle');
  }

  function openLettering(draft, item) {
    dialog.className = 'studio-dialog';
    dialog.innerHTML = `<form method="dialog" class="dialog-inner">
      <div class="dialog-head"><h2>${item ? 'Edit your lettering' : 'A little lettering'}</h2><button type="submit" value="cancel" class="icon-button" aria-label="Close">${icon('close')}</button></div>
      <label for="lettering">Cake message</label><input id="lettering" maxlength="34" placeholder="Happy Birthday Chloe" value="${escape(item?.text || '')}" autofocus>
      <div class="dialog-buttons"><button type="submit" value="cancel" class="text-link">Cancel</button><button type="submit" value="save" class="button primary">${item ? 'Save lettering' : 'Add lettering'}</button></div>
    </form>`;
    dialog.showModal();
    dialog.querySelector('form').onsubmit = (event) => {
      if (event.submitter?.value === 'cancel') return;
      event.preventDefault();
      const input = document.querySelector('#lettering');
      if (!input.value.trim()) {
        input.setCustomValidity('Write a little message to add to your cake.');
        input.reportValidity();
        input.oninput = () => input.setCustomValidity('');
        return;
      }
      if (item) {
        remember(draft);
        item.text = input.value.trim();
        updateItems(draft, item.id, 'placed');
      } else addDecoration(draft, 'text', null, input.value.trim());
      dialog.close();
      document.querySelector('[data-item="' + draft.selected + '"]')?.focus({ preventScroll: true });
    };
  }

  function openDesignHelper(draft, trigger) {
    dialog.className = 'studio-dialog design-helper-dialog';
    dialog.innerHTML = `<form class="dialog-inner">
      <div class="dialog-head"><h2>Design with a prompt</h2><button type="button" class="icon-button" data-design-close aria-label="Close">${icon('close')}</button></div>
      <label for="design-prompt">Describe your cake idea</label>
      <textarea id="design-prompt" rows="3" maxlength="240" required autofocus placeholder="A yellow cartoon cake with lightning bolts and “Happy Birthday Alex”">${escape(draft.designPrompt)}</textarea>
      <div class="design-examples" aria-label="Example prompts">
        <button type="button" class="text-link" data-example="A Pokémon-inspired yellow cake with lightning bolts and a smile">Electric cartoon</button>
        <button type="button" class="text-link" data-example="A space birthday cake with purple frosting and gold piping">Space birthday</button>
        <button type="button" class="text-link" data-example="A heart-shaped vintage cake with pink frosting, cherries and bows">Vintage heart</button>
      </div>
      <p class="field-hint">The demo uses matching colours and decorations from the editor to suggest a design.</p>
      <button type="submit" class="button primary">${icon('sparkle')} Preview idea</button>
      <div class="design-result"></div>
    </form>`;
    const form = dialog.querySelector('form');
    const input = form.querySelector('#design-prompt');
    const result = form.querySelector('.design-result');
    let plan;
    const concept = (replace) => {
      const cakeDraft = { ...draft, ...plan.changes, camera: { yaw: 0, pitch: 55 } };
      const existing = replace ? [] : draft.items.map((item) => ({ ...item, ...onCake(cakeDraft, item) }));
      const additions = plannedDecorations(cakeDraft, plan);
      return { ...cakeDraft, items: [...existing, ...additions] };
    };
    form.onsubmit = (event) => {
      event.preventDefault();
      draft.designPrompt = input.value.trim();
      if (!draft.designPrompt) return;
      plan = CakeServices.suggestDesign(draft.designPrompt);
      if (!plan.recognized) {
        result.innerHTML = '<p role="status">Try adding a frosting colour, a cake shape, or a theme such as space, woodland, or electric cartoon.</p>';
        return;
      }
      const sample = concept(false);
      const list = plan.decorations.map(({ kind, text }) => text || decorations.find(({ id }) => id === kind).name);
      result.innerHTML = `<h3 tabindex="-1">${escape(plan.name)}</h3><div class="design-concept-art">${cake(sample)}</div>
        ${list.length ? '<p>' + escape([...new Set(list)].join(' · ')) + '</p>' : ''}
        ${draft.items.length ? '<label class="design-replace"><input type="checkbox" name="replace-decoration"> Replace my current decorations</label>' : ''}
        <button type="button" class="button primary" data-apply-design>${icon('check')} Apply design</button>`;
      result.querySelector('h3').focus();
    };
    input.oninput = () => { result.replaceChildren(); };
    result.onchange = (event) => {
      if (event.target.name === 'replace-decoration') result.querySelector('.design-concept-art').innerHTML = cake(concept(event.target.checked));
    };
    form.onclick = (event) => {
      const button = event.target.closest('button');
      if (!button) return;
      if (button.hasAttribute('data-design-close')) dialog.close();
      if (button.dataset.example) {
        input.value = button.dataset.example;
        form.requestSubmit();
      }
      if (!button.hasAttribute('data-apply-design')) return;
      const replace = form.elements['replace-decoration']?.checked;
      const sample = concept(replace);
      remember(draft, { ...foundationSnapshot(draft), camera: { ...draft.camera } });
      Object.assign(draft, plan.changes);
      draft.items = sample.items.map((item) => item.id < 0 ? { ...item, id: ++nextId } : item);
      const firstAddition = sample.items.findIndex(({ id }) => id < 0);
      draft.selected = draft.items[firstAddition]?.id || (replace ? null : draft.selected);
      Object.assign(draft.camera, sample.camera);
      dialog.close();
      updateFrosting(draft);
      refreshCamera(draft);
      updateItems(draft);
      toast('Design applied. You can edit it or undo the change.', 'sparkle');
    };
    dialog.addEventListener('close', () => { if (trigger.isConnected) trigger.focus(); }, { once: true });
    dialog.showModal();
  }

  function plannedDecorations(draft, plan) {
    const positions = [[210, 166], [145, 145], [270, 154], [204, 221], [155, 206], [258, 206], [180, 113], [239, 119]];
    return plan.decorations.map((item, index) => {
      const [x, y] = item.kind === 'text' ? [217, 251] : positions[index];
      return { ...item, ...onCake(draft, { x, y }), id: -(index + 1), scale: item.kind === 'smile' ? 1.5 : item.kind === 'candle' && item.text ? 1.7 : 1, rotation: 0 };
    });
  }

  function showGuideQuestion() {
    renderRoute();
    view.querySelector('#guide-question')?.focus();
  }

  view.addEventListener('submit', (event) => {
    if (event.target.id !== 'cake-guide') return;
    event.preventDefault();
    const draft = current();
    const questions = CakeServices.guidedQuestions();
    const question = questions[draft.guideIndex];
    const answer = String(new FormData(event.target).get('answer') || '').trim();
    if (!answer && question.key === 'idea') {
      const input = event.target.elements.answer;
      input.setCustomValidity('Tell us a little about the cake first.');
      input.reportValidity();
      input.addEventListener('input', () => input.setCustomValidity(''), { once: true });
      return;
    }
    draft.guideAnswers[question.key] = answer;
    if (draft.guideIndex < questions.length - 1) {
      draft.guideIndex++;
      return showGuideQuestion();
    }
    location.href = 'ai-cake.html#prompt=' + encodeURIComponent(CakeServices.guidedPrompt(draft.guideAnswers));
  });

  function confirmReset(draft) {
    dialog.className = 'studio-dialog';
    dialog.innerHTML = `<form method="dialog" class="dialog-inner"><div class="dialog-head"><h2>Start your cake over?</h2><button class="icon-button" type="submit" value="cancel" aria-label="Close">${icon('close')}</button></div><p>This resets the foundation and clears your decorations. Undo restores the design.</p><div class="dialog-buttons"><button class="text-link" type="submit" value="cancel" autofocus>Keep decorating</button><button class="button primary" type="submit" value="clear">Reset my cake</button></div></form>`;
    dialog.showModal();
    dialog.querySelector('form').onsubmit = (event) => {
      if (event.submitter?.value !== 'clear') return;
      event.preventDefault();
      remember(draft, foundationSnapshot(draft));
      Object.assign(draft, defaultFoundation, { items: [], selected: null });
      updateFrosting(draft);
      updateItems(draft);
      dialog.close();
      document.querySelector('[data-action="undo"]').focus();
      toast('A fresh canvas is ready.', 'sparkle');
    };
  }

  async function useFile(file) {
    if (!file) return;
    const draft = drafts.upload;
    const pending = ++uploadVersion;
    const error = document.querySelector('#upload-error');
    const fail = (message) => {
      if (pending !== uploadVersion || !error?.isConnected) return;
      error.textContent = message;
      error.hidden = false;
    };
    if (error) error.hidden = true;
    if (file.size > 20 * 1024 * 1024) return fail('That photo is over 20 MB. Choose a smaller image.');
    if (!file.type.startsWith('image/') && !/\.(png|jpe?g|gif|webp|avif|bmp|svg|heic|heif)$/i.test(file.name)) return fail('Choose a picture file, like a JPG, PNG or WebP.');
    const url = URL.createObjectURL(file);
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
    } catch {
      URL.revokeObjectURL(url);
      return fail('This browser can’t preview that file. Try exporting it as a JPG or PNG.');
    }
    if (pending !== uploadVersion) {
      URL.revokeObjectURL(url);
      return;
    }
    if (draft.file) URL.revokeObjectURL(draft.file.url);
    draft.file = { name: file.name, url };
    if (current() !== draft) return;
    go('upload', 'details');
    setTimeout(() => {
      if (current() !== draft || route.step !== 'details') return;
      toast('Your inspiration photo is ready.', 'heart');
      burst(document.querySelector('#reference-frame'), 11);
    }, 140);
  }

  async function askHelper(draft, answers, finish = false) {
    if (draft.path !== 'upload' && !draft.original.trim()) {
      const error = document.querySelector('.helper-error');
      error.textContent = 'Write a few words about your cake first.';
      error.hidden = false;
      document.querySelector('#customer-notes').focus();
      return;
    }
    const session = { phase: 'busy' };
    draft.helper = session;
    updateHelper(draft);
    announce('Whisking your ideas together.');
    const payload = { original: draft.original, context: getRequest(draft), answers, finish };
    let result = await CakeServices.suggest(payload);
    if (draft.helper !== session) return;
    if (result.questions && !result.questions.length) {
      result = await CakeServices.suggest({ ...payload, answers: {}, finish: true });
      if (draft.helper !== session) return;
    }
    draft.helper = result.questions
      ? { phase: 'questions', questions: result.questions, answers: answers || {}, followUp: result.followUp }
      : { phase: 'suggestion', suggestion: result.suggestion };
    updateHelper(draft, '#helper-result');
    if (result.suggestion && draft === current()) burst(document.querySelector('.helper .mascot'), 7);
  }

  async function copyRequest(draft) {
    const content = formatCakeRequest(getRequest(draft));
    try {
      await navigator.clipboard.writeText(content);
    } catch {
      const prior = document.activeElement;
      const text = document.createElement('textarea');
      text.className = 'clip-input';
      text.value = content;
      document.body.append(text);
      text.select();
      let copied = false;
      try { copied = document.execCommand('copy'); } catch { /* Use selectable text below. */ }
      text.remove();
      prior?.focus();
      if (!copied) {
        dialog.className = 'studio-dialog';
        dialog.innerHTML = `<form method="dialog" class="dialog-inner"><div class="dialog-head"><h2>Copy your cake request</h2><button type="submit" class="icon-button" aria-label="Close">${icon('close')}</button></div><p>Select and copy this text to share your cake idea.</p><textarea id="manual-copy" rows="9" readonly>${escape(content)}</textarea><div class="dialog-buttons"><button type="submit" class="button secondary">Done</button></div></form>`;
        dialog.showModal();
        const copy = document.querySelector('#manual-copy');
        copy.focus();
        copy.select();
        return;
      }
    }
    toast('Cake request copied!');
    burst(document.querySelector('[data-action="copy"]'));
  }

  // Sends the request to iimoo on WhatsApp with a photo link: the customer's own photo for "Bring a photo",
  // otherwise the cake drawing.
  async function submitRequest(draft, button) {
    if (submitted) return;
    submitted = true;
    button.disabled = true;
    const text = 'Hi iimoo! I would like to order this cake 🎂\n\n' + formatCakeRequest(getRequest(draft))
      .replace(/\nReference photo: Please attach the image when sharing this request\./, '');
    let result = 'cancelled';
    const request = getRequest(draft);
    const order = {
      k: draft.path === 'gallery' ? 'mim' : draft.path,
      t: draft.path === 'gallery' ? refFor(draft).name : draft.path === 'upload' ? 'Cake like my photo' : 'My own cake design',
      r: summaryRows(draft).filter(([label]) => label !== 'Starting point').map(([label, value, hex]) => (hex ? [label, value, hex] : [label, value])),
      n: [['Customer notes', request.original], ['Helper version', request.refined || '']]
    };
    try {
      // A gallery picture is on this site, so the order page shows it. Any other photo goes with the message.
      if (draft.path === 'gallery') order.i = refFor(draft).img;
      const photo = draft.path === 'upload' && draft.file ? draft.file.url : draft.path === 'gallery' ? null : await previewBlob().catch(() => null);
      result = await IimooWhatsApp.sendOrder({ order, photo });
    } catch {
      IimooWhatsApp.open(text);
      result = 'sent';
    }
    submitted = false;
    if (!button.isConnected) return;
    button.disabled = false;
    if (result !== 'sent' || draft !== current() || route.step !== 'review') return;
    dialog.className = 'studio-dialog confirmation';
    dialog.innerHTML = `<form method="dialog" class="dialog-inner"><div class="dialog-head"><span></span><button type="submit" class="icon-button" aria-label="Close">${icon('close')}</button></div><div class="confirmation-content">${mascot()}<h2>Sweet! Your cake idea is on its way.</h2><p>A short link to your order is in WhatsApp for iimoo. Once you press send there, the baker will reply to confirm the design and availability.</p><button type="submit" class="button primary">${labelIcon('Back to my request', 'check')}</button></div></form>`;
    dialog.showModal();
    burst(dialog.querySelector('.mascot'), 19);
  }

  view.addEventListener('click', (event) => {
    const target = event.target.closest('button, a, [data-item]');
    if (!target) return;
    const draft = current();
    if (!draft) return;
    if (target.dataset.guideExample) {
      const input = view.querySelector('#guide-answer');
      input.value = target.dataset.guideExample;
      input.setCustomValidity('');
      input.focus();
      return;
    }
    const { action, category, answer, value, item, clearFrosting, decoration: decorationId, cake: cakeId } = target.dataset;
    if (target.hasAttribute('data-gallery-page')) return showGalleryPage(Number(target.dataset.galleryPage), draft);
    if (action === 'guide-back') {
      draft.guideIndex--;
      return showGuideQuestion();
    }
    if (clearFrosting) {
      if (route.step === 'decorate') remember(draft, foundationSnapshot(draft));
      draft[clearFrosting] = '';
      updateFrosting(draft);
      view.querySelector('[data-frosting-color="' + clearFrosting + '"]').focus();
      return;
    }
    if (cakeId) {
      const design = designsById.get(cakeId);
      draft.reference = cakeId;
      draft.shape = design.shape;
      if (!draft.customColor) draft.color = design.color;
      view.querySelectorAll('[data-cake]').forEach((card) => card.setAttribute('aria-pressed', String(card === target)));
      burst(target.querySelector('.gallery-ribbon'), 8);
      const selectedPath = route.path;
      clearTimeout(draft.galleryTimer);
      draft.galleryTimer = setTimeout(() => {
        if (route.path !== selectedPath || route.step !== '' || draft.reference !== cakeId) return;
        if (reducedMotion() || !document.startViewTransition) {
          go('gallery', 'details');
          return;
        }
        target.querySelector('img').style.viewTransitionName = 'selected-cake';
        document.startViewTransition(() => {
          history.pushState(null, '', href('gallery', 'details'));
          renderRoute();
        });
      }, reducedMotion() ? 0 : 185);
      return;
    }
    if (category) {
      draft.category = category;
      view.querySelectorAll('[data-category]').forEach((button) => button.setAttribute('aria-pressed', String(button === target)));
      document.querySelector('#decoration-grid').innerHTML = libraryItems(draft);
      return;
    }
    if (decorationId) {
      if (decorationId === 'text') openLettering(draft);
      else {
        addDecoration(draft, decorationId);
        const artwork = target.querySelector('svg');
        artwork.classList.remove('tile-placed');
        void artwork.getBoundingClientRect();
        artwork.classList.add('tile-placed');
      }
      return;
    }
    if (item && target.closest('#cake-canvas')) {
      selectDecoration(draft, Number(item));
      return;
    }
    if (answer) {
      const fieldset = target.closest('fieldset');
      const shouldClear = draft.helper.answers[answer] === value;
      draft.helper.answers[answer] = shouldClear ? '' : value;
      fieldset.querySelectorAll('[data-answer]').forEach((button) => button.setAttribute('aria-pressed', String(!shouldClear && button === target)));
      fieldset.querySelector('input').value = '';
      return;
    }
    if (action === 'choose-file') document.querySelector('#reference-file').click();
    if (action === 'remove-file') {
      uploadVersion++;
      URL.revokeObjectURL(draft.file.url);
      draft.file = null;
      draft.visited.delete('details');
      draft.visited.delete('review');
      go('upload');
      announce('Photo removed.');
    }
    if (action === 'undo') {
      const last = draft.history.pop();
      if (!last) return;
      draft.items = last.items;
      draft.selected = last.selected;
      if (last.foundation) Object.assign(draft, last.foundation);
      for (const item of draft.items) Object.assign(item, onCake(draft, item));
      if (last.foundation) updateFrosting(draft);
      if (last.foundation?.camera) refreshCamera(draft);
      updateItems(draft, null, 'restored');
      if (target.disabled) document.querySelector('[data-decoration]')?.focus({ preventScroll: true });
      toast('Last change undone.', 'undo');
    }
    if (action === 'reset') confirmReset(draft);
    if (action === 'design-helper') openDesignHelper(draft, target);
    if (action === 'reset-view') {
      Object.assign(draft.camera, defaultCamera);
      refreshCamera(draft);
    }
    if (action === 'remove-item') removeSelected(draft, true);
    if (action === 'duplicate-item') {
      const piece = draft.items.find(({ id }) => id === draft.selected);
      remember(draft);
      const copy = { ...piece, ...snapPoint(draft, { x: piece.x + 20, y: piece.y + 15 }), id: ++nextId };
      draft.items.push(copy);
      draft.selected = copy.id;
      updateItems(draft, copy.id, 'placed', true);
      announce('Decoration duplicated.');
    }
    if (action === 'edit-text') openLettering(draft, draft.items.find(({ id }) => id === draft.selected));
    if (action === 'ask-helper') askHelper(draft);
    if (action === 'refine-answers' || action === 'draft-helper-now') {
      askHelper(draft, { ...draft.helper.answers }, draft.helper.followUp || action === 'draft-helper-now');
    }
    if (action === 'edit-helper') {
      if (draft.helper.phase === 'accepted') {
        draft.helper = { phase: 'suggestion', suggestion: draft.refined };
        updateHelper(draft, '#helper-suggestion');
      } else document.querySelector('#helper-suggestion').focus();
    }
    if (action === 'accept-helper') {
      const textarea = document.querySelector('#helper-suggestion');
      if (!textarea.value.trim()) {
        textarea.setCustomValidity('Write a few words to save this version.');
        textarea.reportValidity();
        textarea.oninput = () => textarea.setCustomValidity('');
        return;
      }
      draft.refined = textarea.value.trim();
      draft.helper = { phase: 'accepted' };
      updateHelper(draft, '[data-action="edit-helper"]');
      toast('Helper version saved.', 'heart');
    }
    if (action === 'keep-original') {
      draft.refined = '';
      draft.helper = null;
      updateHelper(draft, '[data-action="ask-helper"]');
      if (draft.original.trim()) toast('Your original wording is ready.');
    }
    if (action === 'copy') copyRequest(draft);
    if (action === 'download-preview') downloadCakePreview(target);
    if (action === 'submit') submitRequest(draft, target);
  });

  view.addEventListener('input', (event) => {
    const draft = current();
    const field = event.target;
    if (!draft) return;
    if (field.dataset.frostingColor) {
      const key = field.dataset.frostingColor;
      if (!/^#[a-f0-9]{6}$/i.test(field.value)) return;
      if (route.step === 'decorate' && !editingColor.has(field)) remember(draft, foundationSnapshot(draft));
      editingColor.add(field);
      draft[key] = field.value;
      if (key === 'customFrosting') draft.color = 'custom';
      updateFrosting(draft, field);
      return;
    }
    if (field.dataset.camera) {
      draft.camera[field.dataset.camera] = Number(field.value);
      refreshCamera(draft);
      return;
    }
    if (field.id === 'customer-notes') {
      draft.original = field.value;
      if (draft.helper || draft.refined) {
        draft.helper = null;
        draft.refined = '';
        updateHelper(draft);
      }
      const error = document.querySelector('.helper-error');
      if (error) error.hidden = true;
    }
    if (field.id === 'helper-suggestion') draft.helper.suggestion = field.value;
    if (field.dataset.customAnswer) {
      const id = field.dataset.customAnswer;
      draft.helper.answers[id] = field.value.trim();
      field.closest('fieldset').querySelectorAll('[data-answer]').forEach((button) => button.setAttribute('aria-pressed', 'false'));
    }
    if (field.id !== 'item-scale' && field.id !== 'item-rotate') return;
    const piece = draft.items.find(({ id }) => id === draft.selected);
    if (!piece) return;
    const value = Number(field.value);
    if (!draft.rangeEdit) {
      remember(draft);
      draft.rangeEdit = true;
      document.querySelector('[data-action="undo"]').disabled = false;
    }
    if (field.id === 'item-scale') piece.scale = value / 100;
    else piece.rotation = value;
    document.querySelector('#' + field.id + '-value').textContent = value + (field.id === 'item-scale' ? '%' : '°');
    document.querySelector('[data-item="' + piece.id + '"]').setAttribute('transform', transform(piece));
  });

  view.addEventListener('change', (event) => {
    const draft = current();
    const field = event.target;
    if (!draft) return;
    if (field.id === 'gallery-page') return showGalleryPage(Number(field.value), draft);
    if (field.dataset.frostingColor) {
      editingColor.delete(field);
      return;
    }
    if (field.dataset.frostingStyle) {
      if (route.step === 'decorate') remember(draft, foundationSnapshot(draft));
      draft[field.dataset.frostingStyle] = field.value;
      updateFrosting(draft);
      return;
    }
    if (field.id === 'reference-file') {
      useFile(field.files[0]);
      field.value = '';
      return;
    }
    if (field.matches('input[type="range"]')) {
      draft.rangeEdit = false;
      return;
    }
    if (field.closest('.mim')) return; // Make It Mine controls are handled in make-it-mine.js
    if (!field.matches('input[type="radio"]') || field.name === 'answer') return;
    if (field.name === 'color' && route.step === 'decorate') remember(draft, foundationSnapshot(draft));
    draft[field.name] = field.name === 'size' ? Number(field.value) : field.value;
    if (draft.path === 'build' && field.name === 'shape') {
      for (const item of draft.items) Object.assign(item, onCake(draft, item));
    }
    if (field.name === 'color') {
      draft.customColor = true;
      document.querySelector('#color-name').textContent = colorFor(draft).name;
      const ink = field.nextElementSibling;
      ink.classList.remove('swatch-pop');
      void ink.offsetWidth;
      ink.classList.add('swatch-pop');
      if (draft.path === 'build') return updateFrosting(draft, null, 'frosting-sweep');
    }
    if (draft.path === 'build') updatePreview(draft, field.name === 'color' ? 'frosting-sweep' : field.name === 'shape' || field.name === 'size' ? 'cake-settle' : '');
  });

  view.addEventListener('dragstart', (event) => {
    const element = event.target.closest('[data-decoration]');
    if (!element || element.draggable === false) return;
    event.dataTransfer.setData('text/x-cake-decoration', element.dataset.decoration);
    event.dataTransfer.effectAllowed = 'copy';
    dragLibrary = true;
    element.classList.add('lifted');
  });

  view.addEventListener('dragend', () => {
    dragLibrary = false;
    view.querySelectorAll('.lifted, .is-over').forEach((element) => element.classList.remove('lifted', 'is-over'));
  });

  function dropTarget(event) {
    return event.target.closest('#cake-stage.interactive-stage, #upload-stage, #reference-frame.polaroid');
  }

  view.addEventListener('dragover', (event) => {
    const target = dropTarget(event);
    if (!target) return;
    const decorationDrop = target.id === 'cake-stage' && (dragLibrary || event.dataTransfer.types.includes('text/x-cake-decoration'));
    const photoDrop = target.id !== 'cake-stage' && event.dataTransfer.types.includes('Files');
    if (!decorationDrop && !photoDrop) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
    target.classList.add('is-over');
  });

  view.addEventListener('dragleave', (event) => {
    const target = dropTarget(event);
    if (target && !target.contains(event.relatedTarget)) target.classList.remove('is-over');
  });

  view.addEventListener('drop', (event) => {
    const target = dropTarget(event);
    if (!target) return;
    event.preventDefault();
    target.classList.remove('is-over');
    if (target.id !== 'cake-stage') {
      useFile(event.dataTransfer.files[0]);
      return;
    }
    const kind = event.dataTransfer.getData('text/x-cake-decoration');
    if (decorations.some(({ id }) => id === kind && id !== 'text')) addDecoration(current(), kind, canvasPoint(event));
  });

  view.addEventListener('pointerdown', (event) => {
    const element = event.target.closest('[data-item]');
    const slot = event.target.closest('#cake-art-slot');
    if (!slot || event.button !== 0 || activeDrag || activeOrbit) return;
    const draft = current();
    if (!element?.closest('#cake-canvas')) {
      slot.setPointerCapture(event.pointerId);
      activeOrbit = { pointer: event.pointerId, slot, draft, x: event.clientX, y: event.clientY, ...draft.camera };
      slot.classList.add('orbiting');
      return;
    }
    const piece = draft.items.find(({ id }) => id === Number(element.dataset.item));
    const point = canvasPoint(event);
    selectDecoration(draft, piece.id);
    element.focus({ preventScroll: true });
    element.setPointerCapture(event.pointerId);
    activeDrag = { pointer: event.pointerId, element, draft, piece, origin: { x: piece.x, y: piece.y }, dx: point.x - piece.x, dy: point.y - piece.y, moved: false };
  });

  view.addEventListener('pointermove', (event) => {
    if (activeOrbit?.pointer === event.pointerId) {
      const { draft, x, y, yaw, pitch } = activeOrbit;
      draft.camera.yaw = ((Math.round(yaw + (event.clientX - x) * 1.2) % 360 + 540) % 360) - 180;
      draft.camera.pitch = constrain(Math.round(pitch - (event.clientY - y) * 0.45), 22, 78);
      refreshCamera(draft);
      return;
    }
    if (!activeDrag || activeDrag.pointer !== event.pointerId) return;
    const { element, piece, origin, dx, dy, draft } = activeDrag;
    const point = canvasPoint(event);
    const target = onCake(draft, { x: constrain(point.x - dx, 60, 360), y: constrain(point.y - dy, 65, 283) });
    if (!activeDrag.moved && Math.hypot(target.x - origin.x, target.y - origin.y) < 4) return;
    if (!activeDrag.moved) {
      remember(draft);
      activeDrag.moved = true;
      element.classList.add('dragging');
      document.querySelector('[data-action="undo"]').disabled = false;
    }
    Object.assign(piece, target);
    element.setAttribute('transform', transform(piece));
  });

  function endPointer(event) {
    if (activeOrbit?.pointer === event.pointerId) {
      activeOrbit.slot.classList.remove('orbiting');
      activeOrbit = null;
      return;
    }
    if (!activeDrag || activeDrag.pointer !== event.pointerId) return;
    const { element, piece, moved, draft } = activeDrag;
    activeDrag = null;
    if (!moved || !element.isConnected) return;
    Object.assign(piece, snapPoint(draft, piece));
    element.setAttribute('transform', transform(piece));
    element.classList.remove('dragging');
    const art = element.querySelector('.item-art');
    art.classList.remove('placed');
    void art.getBoundingClientRect();
    art.classList.add('placed');
    burst(element, 5);
    announce('Decoration moved.');
  }
  view.addEventListener('pointerup', endPointer);
  view.addEventListener('pointercancel', endPointer);
  view.addEventListener('lostpointercapture', endPointer);

  view.addEventListener('keydown', (event) => {
    const element = event.target.closest('[data-item]');
    if (!element?.closest('#cake-canvas')) return;
    const draft = current();
    const id = Number(element.dataset.item);
    const piece = draft.items.find((decorationItem) => decorationItem.id === id);
    const step = event.shiftKey ? 15 : 5;
    const arrows = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (!['Enter', ' ', 'Delete', 'Backspace', ...Object.keys(arrows)].includes(event.key)) return;
    event.preventDefault();
    selectDecoration(draft, id);
    if (event.key === 'Delete' || event.key === 'Backspace') return removeSelected(draft, true);
    if (!arrows[event.key]) return;
    const [x, y] = arrows[event.key];
    const point = snapPoint(draft, { x: piece.x + x, y: piece.y + y });
    if (point.x === piece.x && point.y === piece.y) return;
    remember(draft);
    Object.assign(piece, point);
    element.setAttribute('transform', transform(piece));
    document.querySelector('[data-action="undo"]').disabled = false;
    announce('Decoration moved.');
  });

  view.addEventListener('animationend', (event) => {
    if (event.animationName === 'place-piece') event.target.classList.remove('placed');
  });

  const visibility = new IntersectionObserver((entries) => {
    for (const entry of entries) entry.target.classList.toggle('out-of-view', !entry.isIntersecting);
  });
  const moving = new Set();
  new MutationObserver(() => {
    for (const element of moving) {
      if (element.isConnected) continue;
      visibility.unobserve(element);
      moving.delete(element);
    }
    document.querySelectorAll('.floating, .mascot-eyes').forEach((element) => {
      if (moving.has(element)) return;
      moving.add(element);
      visibility.observe(element);
    });
  }).observe(view, { childList: true, subtree: true });
  document.querySelector('.skip-link').addEventListener('click', (event) => {
    event.preventDefault();
    const main = document.querySelector('#main');
    main.focus();
    main.scrollIntoView();
  });
  // Shared helpers for feature modules (currently make-it-mine.js). Add to this object rather than reaching into the closure.
  window.StudioHost = { view, dialog, drafts, go, href, icon, escape, toast, burst, announce, reducedMotion, sheet, notes, renderRoute };
  window.MakeItMine?.attach?.(window.StudioHost);
  window.addEventListener('hashchange', () => {
    const destination = location.hash.slice(1);
    const fromHome = route.path === 'home';
    renderRoute();
    if (fromHome && (Object.hasOwn(paths, destination) || destination === 'crepes') && !reducedMotion()) {
      view.firstElementChild.dataset.entryMotion = destination;
    }
  });
  renderRoute();
})();
