/* Browser-only adapters. A future integration can replace these methods without changing the UI. */
(function (root) {
  'use strict';

  const directions = {
    gallery: 'Adapt a studio design',
    upload: 'Use a reference photo',
    build: 'Design from scratch'
  };

  function questions(instructions, context) {
    const text = instructions.trim().toLowerCase();
    if (!text) return [];
    const result = [];
    const vague = /\b(something|somehow|maybe|cute|pretty|simple|elegant|nice|fun)\b/.test(text) || text.length < 30;
    const color = text.match(/\b(pink|blue|green|purple|yellow|red)\b/)?.[0];
    if (color && !new RegExp('(?:pastel|bright|light|dark|dusty|deep|soft|baby|hot|pale|muted) ' + color).test(text) && vague) {
      result.push({ id: 'color', title: 'What shade of ' + color + ' feels right?', choices: ['Pastel ' + color, 'Bright ' + color, context.frosting] });
    }
    if (context.path !== 'build' && /\b(like this|love this|like the photo|same design|exactly like|match the photo)\b/.test(text) &&
        !/\b(keep|change|remove|replace|add|swap)\b/.test(text)) {
      result.push({ id: 'reference', title: 'What should the baker carry over from the reference?', choices: ['Keep the piping style', 'Keep the decoration layout', 'Use the overall mood'] });
    }
    if (vague && !/\b(fruit|berr\w*|cherr\w*|ribbons?|bows?|pearls?|roses?|flowers?|piping|sprinkles|candles?|stars?|hearts?|topper|swirls?|rosettes)\b/.test(text)) {
      result.push({ id: 'details', title: context.decorations?.length ? 'Anything to add to the decorations you placed?' : 'What little details would you like?', choices: context.decorations?.length ? ['Use the decorations I placed', 'Add tiny frosting flowers', 'Leave some space for the baker'] : ['Tiny frosting flowers', 'Ribbons and bows', 'Fresh strawberries', 'Leave it to the baker'] });
    }
    if (/\b(birthday|celebration|anniversary|party|graduation|wedding|baby shower|bestie|friend|kid|daughter|son)\b/.test(text) &&
        !/\b(\w+ message|no (text|message|writing)|reading|saying|pipe [“"']|happy birthday [\w]+)\b|[“"].+[”"]/.test(text)) {
      const greeting = /anniversary/.test(text) ? 'Happy Anniversary' : /graduation/.test(text) ? 'Congratulations!' : 'Happy Birthday!';
      result.push({ id: 'message', title: 'What should the cake say?', choices: [greeting, 'No message', 'Choose a message with the baker'] });
    }
    if (vague && !/\b(minimal(ist)?|understated|ornate|maximal(ist)?|decorate[d]? all over|lots of|nothing else|simple)\b/.test(text)) {
      result.push({ id: 'style', title: 'How dressed up should it feel?', choices: ['Soft and minimalist', 'Playful and decorative', 'Match my reference or preview'] });
    }
    return result;
  }

  function refine(original, context, answers) {
    const opening = context.path === 'build'
      ? 'Please make a ' + context.size + '-inch ' + context.shape.toLowerCase() + ' cake in ' + context.flavour.toLowerCase() + '.'
      : context.path === 'gallery'
        ? 'Please use “' + context.reference + '” as the starting design.'
        : 'Please use my reference photo as inspiration.';
    const cleanOriginal = original.trim().replace(/\s+/g, ' ');
    const originalSentence = /[.!?]$/.test(cleanOriginal) ? cleanOriginal : cleanOriginal + '.';
    const details = [
      opening,
      'Here’s what I have in mind. ' + originalSentence,
      answers.color && 'For the frosting shade, I’d prefer ' + answers.color.toLowerCase() + '.',
      answers.reference && 'For the reference, I’d choose “' + answers.reference.replace(/[.!?]$/, '') + '”.',
      answers.details && 'For decorations, I’d prefer “' + answers.details.replace(/[.!?]$/, '') + '”.',
      answers.message && (answers.message === 'No message' ? 'Please leave the cake without a message.' :
        answers.message === 'Choose a message with the baker' ? 'I’d like to confirm the message with the baker.' : 'The cake should read “' + answers.message + '”.'),
      answers.style && 'For the overall style, I’d choose “' + answers.style.toLowerCase().replace(/[.!?]$/, '') + '”.'
    ];
    return details.filter(Boolean).join(' ');
  }

  const pause = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));
  const cakeThemes = [
    { name: 'Electric adventure', match: /pok[eé]mon|pikachu|electric|lightning|thunder/, base: '#f6ca56', top: '#ffe697', trim: '#9f6736', items: ['smile', 'bolt', 'bolt', 'comic-cloud'] },
    { name: 'Underwater cartoon', match: /ocean|sea creature|mermaid|underwater|spongebob/, base: '#76c4d2', top: '#bfe9e2', trim: '#477b9d', items: ['bubble', 'bubble', 'star', 'smile'] },
    { name: 'Space adventure', match: /space|galaxy|astronaut|alien/, base: '#5e568b', top: '#9889c7', trim: '#e4c278', items: ['star', 'star', 'gold', 'comic-cloud'] },
    { name: 'Woodland cartoon', match: /forest|woodland|animal|bulbasaur|puppy|bear|cat\b/, base: '#96ac76', top: '#d8e5a9', trim: '#93674d', items: ['smile', 'paw', 'flower', 'paw'] },
    { name: 'Vintage bakery', match: /vintage|coquette|retro|romantic/, base: '#e7a8b3', top: '#f9dbe0', trim: '#fff1d9', items: ['bow', 'cherry', 'rosette', 'pearls'] },
    { name: 'Cartoon birthday', match: /cartoon|comic|mascot|character|birthday/, base: '#b5a1df', top: '#eeddf7', trim: '#e3799c', items: ['smile', 'comic-cloud', 'star', 'sprinkles'] }
  ];
  const colourWords = {
    pink: '#eaa4b8', blue: '#8ab9d9', green: '#a4c18e', purple: '#aa92cd', lavender: '#b59bd0',
    yellow: '#f1cf6b', red: '#cd626e', white: '#fff5e5', chocolate: '#875644',
    orange: '#e79862', black: '#56494f', gold: '#d2a04d', cream: '#f5e2bb'
  };
  const promptDecoration = [
    ['bolt', /lightning(?: bolts?)?|thunderbolts?/], ['comic-cloud', /(?:comic )?clouds?/],
    ['smile', /(?:cartoon |smiley )?face|smiles?/], ['paw', /paws?(?: prints?)?/], ['bubble', /bubbles?/],
    ['strawberry', /strawberr(?:y|ies)/], ['cherry', /cherr(?:y|ies)/], ['raspberry', /raspberr(?:y|ies)/],
    ['macaron', /macarons?/], ['bow', /bows?/], ['flower', /flowers?|dais(?:y|ies)/],
    ['star', /stars?/], ['heart', /heart decorations?|fondant hearts/], ['candle', /candles?/], ['sprinkles', /sprinkles/]
  ];

  function suggestDesign(prompt) {
    const lettering = prompt.match(/[“"]([^”"]{1,34})[”"]/)?.[1].trim();
    const text = prompt.toLowerCase().replace(/[“"][^”"]*[”"]/g, '');
    const theme = cakeThemes.find(({ match }) => match.test(text));
    const colorPattern = '#[a-f0-9]{6}\\b|\\b(?:' + Object.keys(colourWords).join('|') + ')\\b';
    const getColor = (value) => value && (colourWords[value] || value);
    const top = getColor(text.match(new RegExp('(' + colorPattern + ')\\s+(?:frosting\\s+)?top\\b'))?.[1]);
    const trim = getColor(text.match(new RegExp('(' + colorPattern + ')\\s+(?:piping|border|trim)\\b'))?.[1]);
    const baseText = text.replace(new RegExp('(?:' + colorPattern + ')\\s+(?:frosting\\s+)?(?:top|piping|border|trim)\\b', 'g'), '');
    const base = getColor(baseText.match(new RegExp(colorPattern))?.[0]);
    const shape = text.match(/\b(round|heart(?:-shaped)?|square)(?=\s+cake\b|-shaped\b|\s+shape\b)/)?.[1].split('-')[0];
    const border = /\b(?:no border|no piping)\b/.test(text) ? 'none' : /\b(?:ganache|drip)\b/.test(text) ? 'drip' :
      /\bpearl piping\b/.test(text) ? 'pearls' : /\bshell piping\b/.test(text) || theme ? 'shells' : '';
    const finish = /\b(?:combed|ridged|ridges)\b/.test(text) ? 'combed' : /\bspatula\b/.test(text) ? 'spatula' :
      /\bsmooth\b/.test(text) || theme ? 'smooth' : '';
    const items = (theme?.items || []).filter((kind) => {
      const pattern = promptDecoration.find(([id]) => id === kind)?.[1];
      return !pattern || !new RegExp('\\b(?:no|without)\\s+(?:any\\s+)?(?:' + pattern.source + ')\\b').test(text);
    });
    for (const [kind, pattern] of promptDecoration) {
      if (items.includes(kind)) continue;
      if (new RegExp('\\b(?:no|without)\\s+(?:any\\s+)?(?:' + pattern.source + ')\\b').test(text)) continue;
      if (new RegExp('\\b(?:' + pattern.source + ')\\b').test(text)) items.push(kind);
    }
    const decorations = items.slice(0, 8).map((kind) => ({ kind, text: '' }));
    if (lettering) decorations.push({ kind: 'text', text: lettering });
    return {
      name: theme?.name || 'Custom cake concept',
      changes: {
        ...(base || theme ? { color: 'custom', customFrosting: base || theme.base } : {}),
        ...(top || theme ? { topFrosting: top || theme.top } : {}),
        ...(trim || theme ? { trimFrosting: trim || theme.trim } : {}),
        ...(border ? { border } : {}), ...(finish ? { finish } : {}),
        ...(shape ? { shape: shape[0].toUpperCase() + shape.slice(1) } : {}) },
      decorations,
      recognized: Boolean(theme || base || top || trim || shape || decorations.length || border || finish)
    };
  }

  function guidedQuestions(answers) {
    const theme = answers.idea ? suggestDesign(answers.idea) : null;
    return [
      { key: 'idea', title: 'What are we celebrating, or what should the cake look like?', label: 'Your occasion or theme', placeholder: 'A Pokémon-inspired birthday, a vintage anniversary cake…', maxLength: 120, options: ['Cartoon birthday', 'Vintage celebration', 'Space adventure'] },
      { key: 'shape', title: 'What shape feels right for your cake?', options: ['Round', 'Heart', 'Square'] },
      { key: 'size', title: 'What size would you like?', options: ['4 inches', '6 inches', '8 inches', '10 inches'] },
      { key: 'flavour', title: 'Which flavour should the baker use?', options: ['Vanilla', 'Chocolate', 'Strawberry', 'Matcha', 'Red velvet', 'Cookies and cream'] },
      { key: 'colour', title: theme?.changes.customFrosting ? 'Should I use the colours from your theme?' : 'What frosting colour should I start with?', options: ['Choose for me', 'Pink', 'Blue', 'Green', 'Lavender', 'Yellow', 'Cream'] },
      { key: 'detail', title: theme?.decorations.length ? 'How much of the theme should I add to the top?' : 'How decorated would you like the cake?', options: ['Lots of detail', 'A few accents', 'Keep it plain'] },
      { key: 'message', title: 'Would you like something written on the cake?', label: 'Cake message (optional)', placeholder: 'Happy Birthday Alex', maxLength: 34 }
    ];
  }

  function guidedDesign(answers) {
    const plan = suggestDesign(answers.idea);
    const customColour = colourWords[answers.colour.toLowerCase()];
    const available = plan.decorations.filter(({ kind }) => kind !== 'text');
    const pieces = available.length ? available : [{ kind: 'rosette', text: '' }, { kind: 'pearls', text: '' }, { kind: 'heart', text: '' }];
    const count = { 'Lots of detail': pieces.length, 'A few accents': 2, 'Keep it plain': 0 }[answers.detail];
    const decorations = pieces.slice(0, count);
    if (answers.message) decorations.push({ kind: 'text', text: answers.message });
    return {
      name: plan.name,
      changes: {
        ...plan.changes,
        ...(customColour ? { color: 'custom', customFrosting: customColour, topFrosting: '', trimFrosting: '' } : {}),
        shape: answers.shape, size: Number.parseInt(answers.size, 10), flavour: answers.flavour
      },
      decorations
    };
  }

  const CakeServices = Object.freeze({
    questions,
    refine,
    suggestDesign,
    guidedQuestions,
    guidedDesign,
    async suggest({ original, context, answers }) {
      await pause(460);
      return answers ? { suggestion: refine(original, context, answers) } : { questions: questions(original, context) };
    },
    async submit() {
      await pause(470);
      return { simulated: true };
    }
  });

  function formatCakeRequest(request) {
    const lines = [
      'iimoo Bakehouse · CUSTOM CAKE REQUEST',
      '',
      'Starting point: ' + directions[request.path],
      request.reference && 'Reference: ' + request.reference,
      request.path === 'upload' && 'Reference photo: Please attach the image when sharing this request.',
      request.shape && 'Shape: ' + request.shape,
      'Size: ' + request.size + ' inches',
      'Flavour: ' + request.flavour,
      request.designIdea && 'Design idea: ' + request.designIdea,
      'Main frosting colour: ' + request.frosting,
      request.frostingTop && 'Top frosting colour: ' + request.frostingTop,
      request.frostingFinish && 'Frosting finish: ' + request.frostingFinish,
      request.frostingBorder && 'Border: ' + request.frostingBorder,
      request.frostingTrim && 'Border colour: ' + request.frostingTrim,
      request.path === 'build' && 'Decorations: ' + (request.decorations.join(', ') || 'None selected'),
      '', 'Original instructions:', request.original || 'No additional instructions.',
      ...(request.refined ? ['', 'Accepted helper version:', request.refined] : []),
      '', 'Customer concept · Design and availability are subject to the baker’s confirmation.'
    ];
    return lines.filter((line) => typeof line === 'string').join('\n');
  }

  const exports = { CakeServices, formatCakeRequest };
  if (typeof module !== 'undefined') module.exports = exports;
  else Object.assign(root, exports);
})(globalThis);
