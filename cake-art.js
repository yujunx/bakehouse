(function (root) {
  'use strict';

  const paths = {
    arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
    back: '<path d="M20 12H5m6 6-6-6 6-6"/>',
    down: '<path d="M12 4v15m-6-6 6 6 6-6"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    close: '<path d="m6 6 12 12M6 18 18 6"/>',
    upload: '<path d="M12 16V4m-5 5 5-5 5 5M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="9" r="1.5"/><path d="m3 16 5-4 4 4 4-5 5 5"/>',
    copy: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
    send: '<path d="m3 4 18 8-18 8 4-8-4-8Zm4 8h14"/>',
    undo: '<path d="M4 10h11a5 5 0 1 1 0 10h-3M9 5l-5 5 5 5"/>',
    reset: '<path d="M4 12a8 8 0 1 1 2 5.5M4 5v7h7"/>',
    rotate: '<path d="M20 12a8 8 0 1 0-2 5.5M20 5v7h-7"/>',
    sparkle: '<path d="M12 2c.5 6 3.6 9.1 10 10-6.4.9-9.5 4-10 10-.5-6-3.6-9.1-10-10C8.4 11.1 11.5 8 12 2Z"/>',
    heart: '<path d="M12 20 4.6 13A4.9 4.9 0 0 1 12 6.7a4.9 4.9 0 0 1 7.4 6.3Z"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5m4-5v5"/>',
    edit: '<path d="m14 5 5 5M4 20l4-.8L20 7l-3-3L5 16l-1 4Z"/>',
    whisk: '<path d="M14 11 21 4m-9 9c2-5 4-6 5-5s0 3-5 5Zm0 0c-4 1-7 3-7 5s2 3 4 1 3-6 3-6Zm0 0c-6 .5-10 2-10 5 0 3 5 4 8 1 2-2 2-4 2-6Z"/>'
  };

  function icon(name, extra = '') {
    return '<svg ' + extra + ' viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (paths[name] || '') + '</svg>';
  }

  const colors = [
    { id: 'vanilla', name: 'Vanilla cream', hex: '#f9e6bb', light: '#fff6db', shade: '#d9ae7d' },
    { id: 'pink', name: 'Strawberry milk', hex: '#f2aabd', light: '#ffdae6', shade: '#cc7290' },
    { id: 'lilac', name: 'Lavender cloud', hex: '#c9b3e8', light: '#ede2fa', shade: '#9d7cc7' },
    { id: 'green', name: 'Pistachio', hex: '#b8cf9f', light: '#e0edcd', shade: '#829964' },
    { id: 'blue', name: 'Baby blue', hex: '#a9cfe1', light: '#dceef7', shade: '#739bb8' },
    { id: 'yellow', name: 'Butter yellow', hex: '#f7d985', light: '#fff0b9', shade: '#d4aa58' },
    { id: 'cocoa', name: 'Chocolate', hex: '#9f6654', light: '#d6a48c', shade: '#694438' },
    { id: 'berry', name: 'Raspberry', hex: '#e5749b', light: '#ffbdcd', shade: '#b94773' }
  ];

  const frostingFinishes = { smooth: 'Smooth buttercream', combed: 'Combed ridges', spatula: 'Spatula texture' };
  const frostingBorders = { none: 'No border', pearls: 'Pearl piping', shells: 'Shell piping', drip: 'Ganache drip' };

  function mixColor(from, to, amount) {
    const channels = [1, 3, 5].map((offset) => {
      const a = parseInt(from.slice(offset, offset + 2), 16);
      const b = parseInt(to.slice(offset, offset + 2), 16);
      return Math.round(a + (b - a) * amount).toString(16).padStart(2, '0');
    });
    return '#' + channels.join('');
  }

  function frostingColor(draft) {
    if (draft.color !== 'custom') return colors.find(({ id }) => id === draft.color);
    const hex = draft.customFrosting;
    return { name: hex.toUpperCase(), hex, light: mixColor(hex, '#ffffff', .38), shade: mixColor(hex, '#412a25', .33) };
  }

  // iimoo's custom cake flavours 「 客制蛋糕口味限定 」, shared by every cake flow.
  // `name` (English) is what requests and the 3D builder receive; `zh` is shown underneath it.
  const flavorMenu = { title: 'Custom cake flavours', zh: '客制蛋糕口味限定' };
  const flavors = [
    { id: 'hazelnut_chocolate_oreo', emoji: '🌰', name: 'Hazelnut chocolate Oreo', zh: '巧克力奥利奥' },
    { id: 'pinang_yam_taro', emoji: '🍠', name: 'Pinang yam taro', zh: '槟榔芋头' },
    { id: 'uji_matcha_pudding', emoji: '🍵', name: 'Japan Uji matcha pudding', zh: '日本抹茶奶冻' },
    { id: 'mascarpone_tiramisu', emoji: '☕️', name: 'Mascarpone tiramisu', zh: '提拉米苏' },
    { id: 'thailand_mango', emoji: '🥭', name: 'Thailand mango', zh: '泰国芒果' },
    { id: 'lotus_biscoff', emoji: '🥨', name: 'Lotus Biscoff', zh: '焦糖餅乾' },
    { id: 'almond_raw_chocolate_brownie', emoji: '🍫', name: 'Almond raw chocolate brownie', zh: '生巧布朗尼' },
    { id: 'musang_king', emoji: '🌳', name: 'Musang King', zh: '猫山王' }
  ];
  const flavorLabel = (flavor) => `<span class="flavour-emoji" aria-hidden="true">${flavor.emoji}</span><span class="flavour-name">${flavor.name}<small lang="zh">${flavor.zh}</small></span>`;
  const shapes = ['Round', 'Heart', 'Square'].map((label) => ({ label }));

  const decorations = [
    { id: 'strawberry', name: 'Strawberry', category: 'Fruit' },
    { id: 'cherry', name: 'Cherry', category: 'Fruit' },
    { id: 'blueberries', name: 'Blueberries', category: 'Fruit' },
    { id: 'raspberry', name: 'Raspberry', category: 'Fruit' },
    { id: 'lemon', name: 'Lemon slice', category: 'Fruit' },
    { id: 'swirl', name: 'Cream swirl', category: 'Frosting' },
    { id: 'rosette', name: 'Rosette', category: 'Frosting' },
    { id: 'border', name: 'Piped border', category: 'Frosting' },
    { id: 'dollop', name: 'Meringue kiss', category: 'Frosting' },
    { id: 'bow', name: 'Bow', category: 'Extras' },
    { id: 'ribbon', name: 'Ribbon', category: 'Extras' },
    { id: 'pearls', name: 'Pearls', category: 'Extras' },
    { id: 'sprinkles', name: 'Sprinkles', category: 'Extras' },
    { id: 'heart', name: 'Heart', category: 'Extras' },
    { id: 'star', name: 'Star', category: 'Extras' },
    { id: 'flower', name: 'Flower', category: 'Extras' },
    { id: 'macaron', name: 'Macaron', category: 'Extras' },
    { id: 'chocolate', name: 'Chocolate square', category: 'Extras' },
    { id: 'cookie', name: 'Cookie', category: 'Extras' },
    { id: 'gold', name: 'Gold flakes', category: 'Extras' },
    { id: 'bolt', name: 'Lightning bolt', category: 'Cartoon' },
    { id: 'comic-cloud', name: 'Comic cloud', category: 'Cartoon' },
    { id: 'smile', name: 'Cartoon smile', category: 'Cartoon' },
    { id: 'paw', name: 'Paw print', category: 'Cartoon' },
    { id: 'bubble', name: 'Bubble', category: 'Cartoon' },
    { id: 'candle', name: 'Candle', category: 'Celebration' },
    { id: 'topper', name: 'Birthday topper', category: 'Celebration' },
    { id: 'text', name: 'Custom text', category: 'Celebration' }
  ];

  const sweets = {
    bolt: '<path d="M2-23-18 4H-3l-4 20L20-8H4l7-15Z" fill="#ffcf59" stroke="#985f37" stroke-width="2" stroke-linejoin="round"/><path d="m2-17-12 16" stroke="#fff2b7" stroke-width="2.5" stroke-linecap="round"/>',
    'comic-cloud': '<path d="M-17 15a9 9 0 0 1-3-17 12 12 0 0 1 22-8 9 9 0 0 1 14 5 10 10 0 0 1 1 20Z" fill="#fff6e8" stroke="#8b7d9d" stroke-width="2"/>',
    smile: '<path d="M-13 5q13 16 26 0" fill="none" stroke="#593631" stroke-width="3.5" stroke-linecap="round"/><circle cx="-12" cy="-7" r="3.8" fill="#593631"/><circle cx="12" cy="-7" r="3.8" fill="#593631"/><ellipse cx="-18" cy="4" rx="4" ry="2.5" fill="#e88e98"/><ellipse cx="18" cy="4" rx="4" ry="2.5" fill="#e88e98"/>',
    paw: '<path d="M-15 11Q-13 4-7 3 0-5 7 3 14 5 15 12 15 20 5 16 0 13-5 16-16 20-15 11Z" fill="#ae6d62" stroke="#84483d"/><g fill="#cb8b7d" stroke="#84483d"><ellipse cx="-16" cy="-3" rx="4" ry="6" transform="rotate(-24 -16 -3)"/><ellipse cx="-6" cy="-11" rx="4" ry="6"/><ellipse cx="6" cy="-11" rx="4" ry="6"/><ellipse cx="16" cy="-3" rx="4" ry="6" transform="rotate(24 16 -3)"/></g>',
    bubble: '<circle r="15" fill="#b9e2e6" stroke="#7399b3" stroke-width="1.8"/><path d="M-9 0a9 9 0 0 1 8-9" fill="none" stroke="#f7ffff" stroke-width="3" stroke-linecap="round"/><circle cx="7" cy="7" r="2" fill="#e5f6fc"/>',
    raspberry: '<path d="M-8-15Q0-23 7-14" fill="none" stroke="#68804d" stroke-width="4" stroke-linecap="round"/><g stroke="#a32b49" stroke-width="1.2"><circle cx="-9" cy="-7" r="8" fill="#ce4565"/><circle cx="4" cy="-9" r="9" fill="#e56277"/><circle cx="12" cy="0" r="7" fill="#b83352"/><circle cx="-11" cy="5" r="7.5" fill="#e65b74"/><circle cx="0" cy="4" r="8" fill="#de4467"/><circle cx="4" cy="14" r="6.5" fill="#af2849"/><circle cx="-6" cy="14" r="6" fill="#c83756"/></g><path d="M1-13l2-1m-16 16 2-1m8 0 2-1" stroke="#ff9caa" stroke-width="2" stroke-linecap="round"/>',
    lemon: '<path d="M-23 0a23 23 0 0 1 46 0Z" fill="#edb743" stroke="#cb8c2c" stroke-width="2"/><path d="M-18-2a18 18 0 0 1 36 0Z" fill="#fff1aa" stroke="#ffda62" stroke-width="2"/><path d="M0-2v-17M0-2l-13-12M0-2l13-12" stroke="#fffaf0" stroke-width="2" stroke-linecap="round"/>',
    dollop: '<path d="M-18 11Q-19 4-11 1-14-7-5-10-3-20 6-22 3-16 10-11 18-7 13 0 22 4 17 12 0 21-18 11Z" fill="#fff2df" stroke="#cfaa92" stroke-width="1.5"/><path d="M-12 3Q0 8 13 2M-5-8q8 2 13-2" fill="none" stroke="#e7cdb5" stroke-width="2" stroke-linecap="round"/>',
    macaron: '<path d="M-22 4Q-25-8-13-12 1-17 15-10 24-6 21 5 19 17 1 19-18 17-22 4Z" fill="#ad625f" stroke="#95504d" stroke-width="1.4"/><path d="M-20 5Q0 14 20 5" fill="none" stroke="#f8d9bd" stroke-width="5"/><ellipse cx="0" cy="-4" rx="21" ry="11" fill="#e3928c" stroke="#b9706c" stroke-width="1.4"/><path d="M-15-5q5-6 15-5" fill="none" stroke="#f9b5a7" stroke-width="2" stroke-linecap="round"/>',
    gold: '<path d="m-20 0 7-9 5 2-1 7-6 4zm13 9 7-5 5 5-2 7-8-2zM4-10l3-8 9 3-1 6-7 4zm11 13 5-4 5 6-4 5-7-2z" fill="#d5a345" stroke="#a97431" stroke-width="1.2"/><path d="m-17-1 5-5M8-13l4-3M0 7l3 3m15-6 3 1" stroke="#ffeb9f" stroke-width="1.5"/>',
    strawberry: '<path d="M-17-9C-22 2-8 23 0 24 8 24 23 2 17-9 13-17-13-17-17-9Z" fill="#de4562" stroke="#b62c48" stroke-width="1.4"/><path d="M-12-14-5-10 0-24 5-11 15-15 9-6 1-9-5-6Z" fill="#658949"/><path d="m-10-1 1 1m10-3 1 1m8 1 1 1m-15 7 1 1m11-1 1 1m-8 7 1 1" fill="none" stroke="#ffda98" stroke-width="2.5" stroke-linecap="round"/><path d="M-12-4c-3 4 0 7 1 9" fill="none" stroke="#fc99a1" stroke-width="2" stroke-linecap="round"/>',
    cherry: '<path d="M-10 5C-7-7 2-12 7-22 8-10 14-4 14 4" fill="none" stroke="#526d3b" stroke-width="2.2" stroke-linecap="round"/><path d="M7-19c1-8 7-9 14-5-4 6-10 7-14 5Z" fill="#789758"/><circle cx="-11" cy="11" r="10" fill="#e4506a"/><circle cx="12" cy="10" r="10" fill="#a8244d"/><path d="M-17 10q1-5 5-5m18 3q1-4 4-4" fill="none" stroke="#ffb4bc" stroke-width="2" stroke-linecap="round"/>',
    blueberries: '<circle cx="-10" cy="5" r="12" fill="#6e6fa5"/><circle cx="11" cy="7" r="12" fill="#5477a8"/><circle cx="1" cy="-8" r="12" fill="#8291c7"/><path d="m-13 2 5 4m15 0 6 1m-13-17 5 5m-5 0 5-5" stroke="#414d82" stroke-width="2.4" stroke-linecap="round"/>',
    swirl: '<path d="M-20 12Q-19 2-12 1-14-7-6-9-8-15 3-15 2-21 7-22 15-16 12-10 20-6 16 1 25 8 18 16 5 24-13 20-20 12Z" fill="#fff3db" stroke="#d6aa8f" stroke-width="1.3"/><path d="M-14 2Q1 9 15 1M-7-8Q4-4 12-10M-18 12Q0 20 18 13" fill="none" stroke="#e7bea7" stroke-linecap="round" stroke-width="2"/>',
    rosette: '<path d="M-22 5Q-23-10-12-16-4-25 4-18 18-22 22-8 29 3 16 11 16 22 1 20-12 26-18 14-25 13-22 5Z" fill="#f196b3" stroke="#bc527c" stroke-width="1.3"/><path d="M-13 11C-23 2-10-14 2-14S20-3 11 5 1 14-6 7-6-4 1-5s9 7 3 8" fill="none" stroke="#ffccda" stroke-width="3.5" stroke-linecap="round"/>',
    border: '<path d="M-22 0q5-11 11 0t11 0 11 0 11 0" fill="none" stroke="#b66d8e" stroke-width="8" stroke-linecap="round"/><path d="M-22-2q5-11 11 0t11 0 11 0 11 0" fill="none" stroke="#ffd4e6" stroke-width="5.5" stroke-linecap="round"/>',
    bow: '<path d="M-2 0C-9 4-13 13-13 22l7-4 4 3C-3 13 3 9 4 3m-4 0c4 5 8 11 9 19l5-6 7 1C17 7 13 4 5 0" fill="#ce5985" stroke="#aa4977" stroke-width="1.2"/><path d="M0 0C-6-4-16-16-22-12c-5 4 0 18 7 18C-9 6-2 3 0 0Zm0 0C7-5 16-16 22-12c5 4 0 18-7 18C9 6 2 3 0 0Z" fill="#f08fb0" stroke="#be5b84" stroke-width="1.5"/><path d="M-6-1-16-6M6-1l10-5" stroke="#ffcee1" stroke-width="1.7" stroke-linecap="round"/><rect x="-4" y="-5" width="8" height="10" rx="3" fill="#d86391"/>',
    ribbon: '<path d="M-23-3q10-14 21 0t24-2l1 8Q8 17-4 4t-19 2l2-5Z" fill="#ad91d9" stroke="#8667b5" stroke-width="1.4"/><path d="M-19-3Q-10-11-3-2T17 0" fill="none" stroke="#ebdafa" stroke-width="1.8"/>',
    pearls: '<circle cx="-17" cy="4" r="6.5" fill="#fff1d7" stroke="#d0a87c"/><circle cx="-6" cy="0" r="7" fill="#fff8e8" stroke="#d0a87c"/><circle cx="7" cy="0" r="7" fill="#ffe6cf" stroke="#d0a87c"/><circle cx="19" cy="4" r="6" fill="#fff8e8" stroke="#d0a87c"/><path d="M-20 3h1m10-5h1m13 0h1m11 4h1" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>',
    sprinkles: '<path d="m-20-5 6-3m3 11 3 6m9-20 1-6M9 1l6-4m1 14 5 2M-2 14l-3 4" stroke="#d84f83" stroke-width="3.4" stroke-linecap="round"/><path d="m-15-14 3 3m9 6 1 4m9 9 4 3m8-22 5 2m-43 22 4 1" stroke="#83a274" stroke-width="3.2" stroke-linecap="round"/><path d="m6-8 4-3m-17 18 4 1m19-5 5-1" stroke="#d7a035" stroke-width="3.4" stroke-linecap="round"/>',
    heart: '<path d="M0 20-18 3C-27-9-10-23 0-10 10-23 27-9 18 3Z" fill="#ea7a9d" stroke="#c7507a" stroke-width="1.6"/><path d="M-15-3q0-7 7-7" fill="none" stroke="#ffd0df" stroke-width="2.5" stroke-linecap="round"/>',
    star: '<path d="m0-22 7 14 16 2-11 11 3 16L0 14l-15 7 3-16-11-11 16-2Z" fill="#f8d065" stroke="#bc8849" stroke-width="1.6" stroke-linejoin="round"/><path d="m0-15 4 9m-15 4 5-1" stroke="#fff2ba" stroke-width="2.4" stroke-linecap="round"/>',
    flower: '<path d="M0-7c-12-27-25 2-9 6-21 3-4 26 5 12 2 22 28 8 15-3 23-1 11-26-2-14 3-17-14-18-9-1Z" fill="#fff2d9" stroke="#d3a785" stroke-width="1.2"/><circle cx="0" cy="2" r="6" fill="#e8ad49"/><circle cx="-2" cy="0" r="1.8" fill="#fff0af"/>',
    candle: '<rect x="-5" y="-4" width="10" height="30" rx="2" fill="#ed8aab" stroke="#ad4e76" stroke-width="1.4"/><path d="m-4 3 8 5m-8 2 8 5m-8 2 8 5" stroke="#ffe6ee" stroke-width="2"/><path d="M0-5v-6" stroke="#644137" stroke-width="1.5"/><path d="M0-12c-7 0-6-9 1-16 1 5 8 15-1 16Z" fill="#f6b94c" stroke="#d98a47"/>',
    topper: '<path d="M-11 6v22M11 6v22" fill="none" stroke="#a07257" stroke-width="2"/><path d="M-24-17Q0-23 24-17l-4 24Q0 1-20 7Z" fill="#f6d17e" stroke="#b98746" stroke-width="1.4"/><text x="0" y="-9" font-family="Georgia,serif" font-size="8.5" font-weight="bold" fill="#733746" text-anchor="middle">Happy</text><text x="0" y="0" font-family="Georgia,serif" font-size="8.5" font-weight="bold" fill="#733746" text-anchor="middle">Birthday!</text>',
    text: '<path d="M-18-10h36v24h-36z" fill="#f7e3ee" stroke="#ba7694" stroke-width="1.4" rx="5"/><text y="9" x="0" text-anchor="middle" font-family="Georgia,serif" font-size="23" fill="#974061">Aa</text>',
    chocolate: '<path d="m-19-10 29-9 11 28-30 10Z" fill="#754838" stroke="#512d27" stroke-width="1.5"/><path d="m-14-7 11-3 4 10-11 4Zm15-5 7-3 4 10-8 3ZM-9 9l11-4 3 9-11 3Zm15-5 8-3 3 8-8 3Z" fill="#a57256"/>',
    leaf: '<path d="M-16 17C-25-9 1-22 21-19 19 2 5 19-16 17Z" fill="#84a762" stroke="#658548" stroke-width="1.7"/><path d="M-20 22 13-12M-9 10l-1-11M-3 4 7 5m-3-9 1-8" fill="none" stroke="#e0edbd" stroke-width="1.8" stroke-linecap="round"/>',
    cookie: '<path d="M18-8q-1 5 3 9c1 9-8 19-20 19C-12 20-21 11-21 0c0-13 10-21 23-20 9 0 13 4 16 12Z" fill="#c68f5f" stroke="#976139" stroke-width="1.6"/><path d="m-12-5 3-2m11-6 4 2m6 9 1 3M-2 3l4 2m-11 7 3-1m11 3 4-2" stroke="#6b4135" stroke-width="4.5" stroke-linecap="round"/>'
  };

  const escape = (value) => String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);

  function sweet(id, attributes = '') {
    return '<svg ' + attributes + ' viewBox="-30 -30 60 60" aria-hidden="true">' + (sweets[id] || '') + '</svg>';
  }

  // A candle with digits ("18") is drawn as gold number candles, one wick and flame per digit.
  function numberCandle(digits) {
    const size = digits.length > 2 ? 24 : digits.length > 1 ? 32 : 40;
    const top = 22 - size * 0.72;
    const flames = [...digits].map((_, index) => {
      const x = (index - (digits.length - 1) / 2) * size * 0.6;
      return '<path d="M' + x + ' ' + top + 'v-5" stroke="#644137" stroke-width="1.4"/><path d="M' + x + ' ' + (top - 5) + 'c-5 0-4.5-7 .7-12 .8 4 6 11-.7 12Z" fill="#f6b94c" stroke="#d98a47"/>';
    }).join('');
    return flames + '<text x="0" y="22" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="' + size + '" fill="#e8b54e" stroke="#a87526" stroke-width="1.6" paint-order="stroke">' + escape(digits) + '</text>';
  }

  function decorationGraphic(item) {
    if (item.kind === 'candle' && /^\d{1,3}$/.test(item.text || '')) return numberCandle(item.text);
    if (item.kind !== 'text' || !item.text) return sweets[item.kind] || '';
    const fontSize = Math.min(20, 224 / Math.max(item.text.length, 4));
    return '<text x="0" y="6" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-weight="bold" font-size="' + fontSize + '" fill="#8b2752" stroke="#fff0e2" stroke-width="1.5" paint-order="stroke">' + escape(item.text) + '</text>';
  }

  const transform = (item) => 'translate(' + item.x + ' ' + item.y + ') rotate(' + item.rotation + ') scale(' + item.scale + ')';

  function decoration(item, editable, selected) {
    const metadata = decorations.find(({ id }) => id === item.kind);
    const label = metadata.name + (item.text ? ': ' + item.text : '');
    const interact = editable ? ' tabindex="0" role="button" aria-pressed="' + (item.id === selected) + '" aria-label="' + escape(label) + '"' : '';
    const halfWidth = item.kind === 'text' ? Math.max(24, Math.min(72, item.text.length * 4)) : 26;
    const upright = item.kind === 'candle' || item.kind === 'topper';
    const art = '<rect class="item-hit" x="' + -halfWidth + '" y="-29" width="' + halfWidth * 2 + '" height="58" rx="8"/><g class="item-art">' + decorationGraphic(item) + '</g>';
    return '<g class="cake-item' + (item.id === selected ? ' picked' : '') + '" data-item="' + item.id + '" transform="' + transform(item) + '"' + interact + '>' +
      (upright ? '<g class="upright-decoration">' + art + '</g>' : art) + '</g>';
  }

  const defaultCamera = { yaw: 25, pitch: 38 };
  const ring = (count, point) => Array.from({ length: count }, (_, index) => point(index * 2 * Math.PI / count));
  const outlines = {
    Round: ring(96, (a) => [112 * Math.cos(a), 112 * Math.sin(a)]),
    Heart: ring(96, (a) => {
      const x = 7 * Math.sin(a) ** 3 * 16;
      const z = -6.4 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) - 10;
      return [x, z];
    }),
    Square: ring(96, (a) => {
      const rounded = (value) => 93 * Math.sign(value) * Math.abs(value) ** 0.38;
      return [rounded(Math.cos(a)), rounded(Math.sin(a))];
    })
  };
  const board = ring(96, (a) => [146 * Math.cos(a), 146 * Math.sin(a)]);
  const topHeight = 87;
  const placement = { x: 210, y: 174, width: 0.62, depth: 0.82 };

  function onCake(draft, point) {
    const { x, y, width, depth } = placement;
    const dx = (point.x - x) * width;
    const dz = (point.y - y) * depth;
    // Intersect the ray from the center with the frosting rim and leave space for each piece.
    const outline = outlines[draft.shape];
    const limit = outline.reduce((nearest, [ax, az], index) => {
      const [bx, bz] = outline[(index + 1) % outline.length];
      const ex = bx - ax, ez = bz - az;
      const cross = dx * ez - dz * ex;
      if (Math.abs(cross) < 0.001) return nearest;
      const alongEdge = (ax * dz - az * dx) / cross;
      const alongRay = (ax * ez - az * ex) / cross;
      return alongEdge >= 0 && alongEdge <= 1 && alongRay >= 0 ? Math.min(nearest, alongRay) : nearest;
    }, Infinity);
    const distance = Math.min(1, limit * 0.87);
    return { x: x + dx * distance / width, y: y + dz * distance / depth };
  }

  function cake(draft, editable = false) {
    const frosting = frostingColor(draft);
    const top = draft.topFrosting ? mixColor(draft.topFrosting, '#fff5eb', .36) : frosting.light;
    const trim = draft.trimFrosting || (draft.border === 'drip' ? '#713b30' : frosting.light);
    const outline = outlines[draft.shape].map(([x, z], index) => {
      const variation = 1 + .004 * Math.sin(index * .52) + .003 * Math.cos(index * .91);
      return [x * variation, z * variation];
    });
    const prefix = editable ? 'live' : 'still';
    const { yaw, pitch } = draft.camera || defaultCamera;
    const azimuth = yaw * Math.PI / 180;
    const elevation = pitch * Math.PI / 180;
    const cos = Math.cos(azimuth), sin = Math.sin(azimuth);
    const tilt = Math.sin(elevation), rise = Math.cos(elevation);
    const scale = { 4: 0.77, 6: 0.9, 8: 1, 10: 1.07 }[draft.size];
    const project = ([x, z], height) => [
      210 + scale * (x * cos - z * sin),
      224 + scale * ((x * sin + z * cos) * tilt - height * rise)
    ];
    const svgPoint = (point) => point.map((value) => value.toFixed(2)).join(',');
    const polygon = (points, fill, seam = false) => '<polygon points="' + points.map(svgPoint).join(' ') + '" fill="' + fill + '"' +
      (seam ? ' stroke="' + fill + '" stroke-width=".55"' : '') + '/>';
    const ringPoints = (profile, height, inset = 1) => profile.map(([x, z]) => project([x * inset, z * inset], height));
    const depth = ([x, z]) => x * sin + z * cos;
    const shell = (profile, low, high, paint, detail = () => '') => profile.map((a, i) => {
      const b = profile[(i + 1) % profile.length];
      const dx = b[0] - a[0], dz = b[1] - a[1];
      const nx = dz / Math.hypot(dx, dz), nz = -dx / Math.hypot(dx, dz);
      const facing = nx * sin + nz * cos;
      if (facing <= 0) return null;
      const light = Math.max(0, Math.min(1, 0.55 + 0.36 * (nx * -cos + nz * sin) + 0.22 * facing));
      return {
        depth: depth(a) + depth(b),
        svg: polygon([project(a, high), project(b, high), project(b, low), project(a, low)], paint(Math.round(light * 24)), true) + detail(a, b, i)
      };
    }).filter(Boolean).sort((a, b) => a.depth - b.depth).map(({ svg }) => svg).join('');
    const icing = (level) => 'url(#' + prefix + '-side-' + level + ')';
    const sidePaints = Array.from({ length: 25 }, (_, level) =>
      '<linearGradient id="' + prefix + '-side-' + level + '" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="125" y2="295"><stop stop-color="' + mixColor(frosting.shade, frosting.light, .42 + level * .023) + '"/>' +
      '<stop offset=".63" stop-color="' + mixColor(frosting.shade, frosting.hex, .51 + level * .018) + '"/><stop offset="1" stop-color="' + mixColor(frosting.shade, frosting.hex, .26 + level * .025) + '"/></linearGradient>'
    ).join('');
    const rim = (profile, height, color, inset, width, dash = '') =>
      '<polygon points="' + ringPoints(profile, height, inset).map(svgPoint).join(' ') + '" fill="none" stroke="' + color + '" stroke-width="' + width * scale + '" stroke-linecap="round" stroke-linejoin="round"' + dash + '/>';
    const line = (start, end, color, width, opacity = 1) => '<path d="M' + svgPoint(start) + 'L' + svgPoint(end) + '" fill="none" stroke="' + color + '" stroke-width="' + width + '" stroke-opacity="' + opacity + '" stroke-linecap="round"/>';
    const sideDetail = (start, end, index) => {
      if (draft.finish === 'combed') {
        return [15, 27, 39, 51, 63, 75].map((height) =>
          line(project(start, height), project(end, height), frosting.shade, 1.25 * scale, .65) +
          line(project(start, height + 1.6), project(end, height + 1.6), frosting.light, .85 * scale, .64)
        ).join('');
      }
      if (draft.finish !== 'spatula') return '';
      return [19, 38, 57, 73].map((height, row) => {
        const wave = (step) => height + Math.sin(step * .27 + row * 1.6) * 5 + Math.sin(step * .68 + row) * 2;
        const opacity = .2 + (Math.sin(index * .19 + row) + 1) * .17;
        return line(project(start, wave(index)), project(end, wave(index + 1)), frosting.light, 1.9 * scale, opacity);
      }).join('');
    };
    const piping = () => {
      if (draft.border === 'none') return '';
      if (draft.border === 'drip') {
        const drops = outline.map((point, index) => {
          if (index % 6 !== 0 || depth(point) < 21) return '';
          const drop = 8 + 17 * (.5 + .5 * Math.sin(index * 1.34));
          return line(project(point, topHeight), project(point, topHeight - drop), trim, (4 + drop * .12) * scale);
        }).join('');
        return drops + rim(outline, topHeight, trim, .99, 6.5) + rim(outline, topHeight, mixColor(trim, '#ffffff', .19), .98, 1.4);
      }
      const shells = draft.border === 'shells';
      const dash = shells ? ' stroke-dasharray="4 5"' : ' stroke-dasharray=".6 7"';
      return rim(outline, topHeight - .7, mixColor(trim, '#4d2f28', .3), .965, shells ? 8.8 : 5.7, dash) +
        rim(outline, topHeight + 1, trim, .967, shells ? 7.9 : 5.2, dash) +
        rim(outline, topHeight + 2.2, mixColor(trim, '#ffffff', .52), .968, shells ? 2.1 : 1.5, dash);
    };
    const origin = project([0, 0], topHeight);
    const a = scale * placement.width * cos, b = scale * placement.width * sin * tilt;
    const c = -scale * placement.depth * sin, d = scale * placement.depth * cos * tilt;
    const matrix = [a, b, c, d, origin[0] - a * placement.x - c * placement.y, origin[1] - b * placement.x - d * placement.y];
    const cameraPlane = 'matrix(' + matrix.join(' ') + ')';
    // Cancel the top-plane foreshortening for pieces that stand vertically.
    const determinant = a * d - b * c;
    const across = scale * 0.72 / determinant, vertical = scale * rise * 0.94 / determinant;
    const uprightMatrix = [d * across, -b * across, -c * vertical, a * vertical, 0, 0];
    const caption = draft.shape + ' 3D cake with ' + frosting.name.toLowerCase() + ' frosting';
    return '<svg id="' + (editable ? 'cake-canvas' : 'cake-preview') + '" class="cake-art" viewBox="0 35 420 353" role="' + (editable ? 'group' : 'img') + '" aria-label="' + escape(caption) + '">' +
      '<defs>' + sidePaints + '<radialGradient id="' + prefix + '-top" cx="36%" cy="32%" r="72%"><stop stop-color="' + top + '"/><stop offset="1" stop-color="' + (draft.topFrosting || frosting.hex) + '"/></radialGradient>' +
      '<radialGradient id="' + prefix + '-shadow"><stop stop-color="#8c4c65" stop-opacity=".24"/><stop offset="1" stop-color="#8c4c65" stop-opacity="0"/></radialGradient></defs>' +
      '<g class="cake-foundation"><ellipse cx="211" cy="237" rx="' + 168 * scale + '" ry="' + (146 * tilt + 12) * scale + '" fill="url(#' + prefix + '-shadow)"/>' +
      shell(board, -5, 0, () => '#9f7547') + polygon(ringPoints(board, 0), '#e6ca97') + rim(board, 0, '#f6e3b9', .98, 1.5) +
      polygon(ringPoints(outline, 1, 1.035), '#aa805d') +
      shell(outline, 2, topHeight, icing, sideDetail) +
      polygon(ringPoints(outline, topHeight), 'url(#' + prefix + '-top)') +
      rim(outline, topHeight, mixColor(draft.topFrosting || frosting.hex, '#ffffff', .21), .997, 1.4) +
      piping() + '</g>' +
      '<g class="cake-scale" transform="' + cameraPlane + '" style="--upright: matrix(' + uprightMatrix.join(',') + ')"><g class="cake-items">' +
      draft.items.map((item) => decoration(item, editable, editable ? draft.selected : null)).join('') + '</g></g></svg>';
  }

  function miniCake(shape = 'Round', size = 6) {
    const silhouette = shape === 'Heart'
      ? '<path d="M20 12c-7-8-19-4-16 3 2 4 11 8 16 10 5-2 14-6 16-10 3-7-9-11-16-3Z" fill="#f7b4c9"/><path d="M4 15v8c2 5 11 9 16 11 6-2 14-6 16-11v-8c-2 4-11 8-16 10-5-2-14-6-16-10Z" fill="#e486a5"/>'
      : shape === 'Square'
        ? '<path d="m4 13 15-7 17 7-16 9Z" fill="#f7b4c9"/><path d="M4 13v13l16 8 16-8V13l-16 9Z" fill="#e486a5"/>'
        : '<path d="M5 14h30v12c0 10-30 10-30 0Z" fill="#e486a5"/><ellipse cx="20" cy="14" rx="15" ry="7" fill="#f6b5ca"/><path d="M7 25c6 5 20 5 26 0" fill="none" stroke="#ffcfde" stroke-width="2" stroke-dasharray="1 3" stroke-linecap="round"/>';
    return '<svg class="mini-cake" viewBox="0 0 40 40" style="--mini-scale:' + ({ 4: 0.73, 6: 0.84, 8: 0.94, 10: 1 }[size]) + '" aria-hidden="true">' + silhouette + '</svg>';
  }

  function mascot() {
    return '<svg class="mascot" viewBox="0 0 80 80" aria-hidden="true"><path d="m20 46 6 21q14 7 28 0l6-21Z" fill="#ae8ed3" stroke="#795790" stroke-width="1.6"/><path d="m30 51 4 16m7-16v18m10-18-4 16" stroke="#e3cff2" stroke-width="2" stroke-linecap="round"/><path d="M17 46c-5-6 0-12 5-13-2-7 4-12 10-12-2-7 6-9 7-15 6 1 11 5 9 12 9 1 13 5 10 12 10 2 13 11 4 17-10 5-39 5-45-1Z" fill="#f9c4d5" stroke="#bd718e" stroke-width="1.7"/><path d="M26 28c9 3 23 3 30-1m-36 9c11 3 24 3 39 0" fill="none" stroke="#ffedf1" stroke-width="2.4" stroke-linecap="round"/><g class="mascot-eyes" fill="#5b3743"><ellipse cx="33" cy="42" rx="1.8" ry="2.3"/><ellipse cx="47" cy="42" rx="1.8" ry="2.3"/></g><path d="M37 44q3 4 6 0" fill="none" stroke="#5b3743" stroke-width="1.4" stroke-linecap="round"/><circle cx="27" cy="44" r="2.7" fill="#ed8ca9"/><circle cx="53" cy="44" r="2.7" fill="#ed8ca9"/></svg>';
  }

  root.CakeArt = { icon, colors, frostingColor, frostingFinishes, frostingBorders, flavors, flavorMenu, flavorLabel, shapes, decorations, sweet, decoration, transform, cake, defaultCamera, onCake, miniCake, mascot, escape };
})(globalThis);
