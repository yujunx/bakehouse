/* Browser-only adapters. A future integration can replace these methods without changing the UI. */
(function (root) {
  'use strict';

  const directions = {
    gallery: 'Adapt a studio design',
    upload: 'Use a reference photo',
    build: 'Design from scratch'
  };

  const photoChangeColour = 'Change the frosting colours';
  const photoChangeDecoration = 'Remove or swap a decoration';
  const photoSimplify = 'Simplify the design';
  const photoKeepMood = 'Use the overall mood';
  const photoNoMessage = 'No message';
  const photoMessageLater = 'Decide with the baker';
  const photoPlacement = /\b(?:on|along|around|across|near|at|down|over)\s+(?:(?:the|one|both)\s+)?(?:top|sides?|base|edges?|front|centre|center|border|bottom|rim|back|corners?|tiers?)\b/;
  const photoRemoval = /\b(?:no|without|skip|omit|remove|leave off|avoid)\b/;
  const photoClauseBoundary = /[.;\n]+|\b(?:but|and)\s+(?=(?:keep|add|make|use|change|remove|skip|omit|write)\b)/i;
  const photoDetails = [
    {
      id: 'piping', match: /\b(?:piping|borders?|rosettes?|swags?)\b/,
      title: 'Which piping pattern should the baker use, and where should it go?',
      choices: ['Match the piping in the photo', 'Shell border along the base', 'Scalloped swags around the sides'],
      example: 'Ivory shell piping on the top edge and around the base'
    },
    {
      id: 'pearls', match: /\bpearls?\b/,
      title: 'How should the pearls be arranged, and how many would you like?',
      choices: ['Match the pearl layout in the photo', 'A few pearls on top', 'An even row around the base'],
      example: 'Three tiny pearls between each bow'
    },
    {
      id: 'bows', match: /\b(?:bows?|ribbons?)\b/,
      title: 'What size and colour should the bows be, and where should they go?',
      choices: ['Match the bows in the photo', 'One large bow at the front', 'Small bows spaced around the sides'],
      example: 'Four small ivory bows spaced evenly around the sides'
    },
    {
      id: 'flowers', match: /\b(?:roses?|flowers?|tulips?|daisies|orchids?)\b/,
      title: 'What kind of flowers should the baker use, and how should they be arranged?',
      choices: ['Match the flowers in the photo', 'A buttercream bouquet on top', 'A few flowers around the edge'],
      example: 'Three pastel pink buttercream roses grouped on top'
    },
    {
      id: 'toppings', match: /\b(?:topper|candles?|sprinkles|fruit|strawberr(?:y|ies)|cherr(?:y|ies)|berries)\b/,
      title: 'Which toppings should stand out, and how should they be arranged?',
      choices: ['Match the toppings in the photo', 'Cluster them in the centre', 'Space them around the top edge'],
      example: 'Five cherries around the top edge with space for a message'
    }
  ];

  const photoQuestion = (key, title, choices, example) => ({ id: 'photo-' + key, title, choices, example });

  function photoClarifications(original, answers = {}) {
    const notes = [original, answers['photo-keep'], answers['photo-change']].filter(Boolean).join('\n').toLowerCase();
    const clauses = notes.replace(/[“"][^”"]+[”"]/g, '').split(photoClauseBoundary).flatMap((clause) => clause.split(/[!?]+/));
    const result = [];
    for (const { id, match, title, choices, example } of photoDetails) {
      const hasUnplacedDetail = clauses.some((clause) => {
        const mention = clause.match(match);
        return mention && !photoRemoval.test(clause.slice(0, mention.index)) &&
          !photoPlacement.test(clause) && !/\bas (?:shown|pictured)\b/.test(clause);
      });
      if (hasUnplacedDetail) result.push(photoQuestion(id, title, choices, example));
    }

    const colourNames = /\b(?:pink|blue|green|purple|yellow|red|orange)\b/;
    const colourMention = clauses.map((clause) => clause
      .replace(/\b(?:swap|replace|change)\b.*?\b(?:for|with|to)\s+/, '')
      .replace(/\b(?:instead of|rather than)\b.*$/, ''))
      .find((clause) => colourNames.test(clause) && !photoRemoval.test(clause));
    const colour = colourMention?.match(colourNames)?.[0];
    const shade = colour && new RegExp('\\b(?:pastel|bright|light|dark|dusty|deep|soft|baby|hot|pale|muted)\\s+' + colour + '\\b');
    if (colour && !shade.test(colourMention)) {
      result.push(photoQuestion('palette', 'What shade of ' + colour + ' should the baker use, and on which parts of the cake?',
        ['Pastel ' + colour + ' for the base', 'Bright ' + colour + ' for the piping', 'Match the ' + colour + ' in the photo'],
        'Pale ' + colour + ' base with ivory piping and a darker border'));
    } else if (/\bchang(?:e|ing) the (?:frosting )?colou?rs\b/.test(notes)) {
      result.push(photoQuestion('palette', 'Which colours should go on the base, piping and accents?',
        ['Change the base colour only', 'Keep the base and change the piping', 'Use a new palette throughout'],
        'Lilac base with ivory piping and pale pink bows'));
    }

    const messageClause = original.split(photoClauseBoundary).find((clause) =>
      /\b(?:happy birthday|happy anniversary|congratulations|write|writing|say|saying|reads?|reading|lettering|message|inscription|text)\b/i.test(clause));
    const noMessage = messageClause && photoRemoval.test(messageClause.replace(/[“"][^”"]+[”"]/g, '').toLowerCase());
    const exactMessage = messageClause && !noMessage &&
      /[“"][^”"]+[”"]|\b(?:happy birthday|happy anniversary|congratulations)\b/i.test(messageClause);
    const messageAnswer = answers['photo-message'];
    if (!noMessage && !exactMessage && !messageAnswer) {
      result.push(photoQuestion('message', 'What should the cake say? Include the exact spelling and punctuation.',
        [photoNoMessage, photoMessageLater], 'Happy 21st Birthday, Mia!'));
    } else if ((exactMessage || (messageAnswer && ![photoNoMessage, photoMessageLater].includes(messageAnswer))) &&
        !photoPlacement.test(messageClause?.toLowerCase() || '')) {
      result.push(photoQuestion('message-placement', 'Where should the message go, and how should it look?',
        ['Centred on top in piped lettering', 'On the cake board', 'On a small plaque at the front'],
        'Small ivory lettering on top, with room for the candles'));
    }
    return result;
  }

  function photoQuestions(original) {
    const result = [];
    if (!/\b(?:keep|retain|preserve)\b\s+\S/i.test(original)) {
      result.push(photoQuestion('keep', 'Which parts of the design from the photo should the baker keep?',
        ['Keep the piping and border', 'Keep the decoration layout', photoKeepMood],
        'Keep the scalloped border and the spacing of the pearls'));
    }
    if (!/\b(?:change|swap|replace|omit|remove|leave off|without|instead of|make it|no)\b/i.test(original)) {
      result.push(photoQuestion('change', 'What should the baker change or leave off?',
        [photoChangeColour, photoChangeDecoration, photoSimplify, 'Keep the design as shown'],
        'Swap the red bows for ivory and leave off the topper'));
    }
    return result.concat(photoClarifications(original));
  }

  function photoFollowUps(original, answers) {
    const alreadyAsked = new Set(photoQuestions(original).map(({ id }) => id));
    const result = photoClarifications(original, answers).filter(({ id }) => !alreadyAsked.has(id));
    if ([photoChangeDecoration, photoSimplify].includes(answers['photo-change'])) {
      result.push(photoQuestion('swap', 'Which decoration should the baker remove, reduce or replace?',
        ['Leave off the topper', 'Use fewer decorations', 'Decide with the baker'],
        'Leave off the cherries and keep just two bows at the front'));
    }
    if ([photoKeepMood, 'Keep the decoration layout'].includes(answers['photo-keep'])) {
      result.push(photoQuestion('priority', 'Which detail matters most if the baker needs to adapt the design?',
        ['The overall style', 'The placement of the main decoration', 'The colour palette'],
        'Keep the bow placement even if the frosting finish changes'));
    }
    return result;
  }

  function refinePhoto(original, answers) {
    const fields = [
      ['keep', 'Keep from the photo'], ['priority', 'Most important detail'], ['change', 'Changes'],
      ['swap', 'Decorations to remove or replace'], ['palette', 'Frosting and accent colours'],
      ['piping', 'Piping'], ['pearls', 'Pearl arrangement'], ['bows', 'Bows and ribbons'],
      ['flowers', 'Flowers'], ['toppings', 'Toppings'], ['message', 'Cake message'], ['message-placement', 'Message placement']
    ];
    const clarifications = fields.flatMap(([key, label]) => {
      const answer = answers['photo-' + key]?.trim();
      return answer ? [label + ' — ' + answer] : [];
    });
    return ['Please use my reference photo as inspiration.', original.trim(), ...clarifications].filter(Boolean).join('\n\n');
  }

  function questions(instructions, context) {
    if (context.path === 'upload') return photoQuestions(instructions);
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
    if (context.path === 'upload') return refinePhoto(original, answers);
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
    // Age candles: "number candle 18", "candle ages 18", "18 candle", "turning 18 with a candle". The candle carries the
    // digits and is drawn as a gold number candle. A counted "3 candles" stays a plain candle.
    const candle = decorations.find(({ kind }) => kind === 'candle');
    if (candle) {
      const notCount = '(?!\\s*(?!years?\\b|yo\\b|tahun\\b|birthday\\b|bday\\b|age\\b|old\\b)[a-z]{2,})';
      const after = text.match(new RegExp('\\b(?:candles?|lilin)\\b[^,.;!?\\d]{0,25}?\\b(\\d{1,3})(?:st|nd|rd|th)?\\b' + notCount))?.[1];
      const before = text.match(/\b(\d{1,3})(?:st|nd|rd|th)?\s*(?:years?\s*old\s*)?(number\s+|digit\s+|age\s+)?(?:candles?|lilin)\b/);
      const counted = /\b(?:\d+|two|three|four|five|some|few)\s+candles\b/.test(text) && !/\b(?:number|digit|age)\s+candles?\b/.test(text);
      const spoken = text.match(/\b(?:age|aged|umur|turning|turns)\s+(\d{1,3})\b|\b(\d{1,3})(?:st|nd|rd|th)?\s*(?:birthday|bday|years?\s*old)\b/);
      const age = after || (before && (before[2] || Number(before[1]) > 12) ? before[1] : '') || (!counted && spoken ? spoken[1] || spoken[2] : '');
      if (age) candle.text = age;
    }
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
    // An age candle was asked for by name, so it stays even on a plain cake and comes first.
    const ageCandle = available.find(({ kind, text }) => kind === 'candle' && text);
    const others = available.filter((item) => item !== ageCandle);
    const pieces = others.length ? others : ageCandle ? [] : [{ kind: 'rosette', text: '' }, { kind: 'pearls', text: '' }, { kind: 'heart', text: '' }];
    const count = { 'Lots of detail': pieces.length, 'A few accents': 2, 'Keep it plain': 0 }[answers.detail];
    const decorations = [...(ageCandle ? [ageCandle] : []), ...pieces.slice(0, count)];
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
    async suggest({ original, context, answers, finish = false }) {
      await pause(460);
      if (!answers) return { questions: questions(original, context) };
      if (context.path === 'upload' && !finish) {
        const followUps = photoFollowUps(original, answers);
        if (followUps.length) return { questions: followUps, followUp: true };
      }
      return { suggestion: refine(original, context, answers) };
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
