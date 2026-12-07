/*
 * MOCK BUSINESS DATA: PROTOTYPE ONLY.
 *
 * None of the sizes, flavours, colours, prices or lead times below come from iimoo Bakehouse.
 * They exist so the Make It Mine workflow can be built and tested before the owner answers the
 * questionnaire (docs/BAKERY_OWNER_QUESTIONNAIRE.md). They are NOT stored in, and must never be
 * copied into, data/bakery/business_rules.json (the verified knowledge base).
 *
 * To use real data later: edit this file (or replace it with a file that assigns the same
 * window.iimooBusinessRules shape) and set meta.isMock to false. The frontend reads only this
 * object, so no HTML or JavaScript needs rewriting. See docs/MAKE_IT_MINE_PROTOTYPE.md.
 */
window.iimooBusinessRules = {
  meta: {
    isMock: true,
    ownerConfirmed: false,
    label: 'Prototype data',
    notice: 'Sizes, flavours, prices and dates here are illustrative placeholders for testing. The baker confirms everything before anything is made.',
    currency: 'MYR',
    currencyLabel: 'RM'
  },

  // Cake sizes. `inches` feeds the shared draft (draft.size); `price` is an illustrative base price.
  sizes: [
    { id: 'in4', label: '4 inch', inches: 4, serves: '2–4 slices', price: 68 },
    { id: 'in6', label: '6 inch', inches: 6, serves: '6–8 slices', price: 98, popular: true },
    { id: 'in8', label: '8 inch', inches: 8, serves: '10–14 slices', price: 138 }
  ],

  flavours: [
    { id: 'vanilla', label: 'Vanilla', dot: '#f3dc9f', extra: 0 },
    { id: 'chocolate', label: 'Chocolate', dot: '#7a4a3a', extra: 0 },
    { id: 'strawberry', label: 'Strawberry', dot: '#f0a3b4', extra: 0 },
    { id: 'matcha', label: 'Matcha', dot: '#a9c47f', extra: 6 },
    { id: 'red_velvet', label: 'Red Velvet', dot: '#b73849', extra: 6 },
    { id: 'earl_grey', label: 'Earl Grey', dot: '#b9a89a', extra: 4 }
  ],

  // Base (frosting) colours. `custom: true` opens a free-text/colour-picker field.
  baseColours: [
    { id: 'white', label: 'White', hex: '#fffaf1' },
    { id: 'cream', label: 'Cream', hex: '#f6e3b9' },
    { id: 'pastel_pink', label: 'Pastel Pink', hex: '#f4bccb' },
    { id: 'baby_blue', label: 'Baby Blue', hex: '#aed3e6' },
    { id: 'lavender', label: 'Lavender', hex: '#cdb7e8' },
    { id: 'sage_green', label: 'Sage Green', hex: '#b2c49c' },
    { id: 'butter_yellow', label: 'Butter Yellow', hex: '#f7dc8b' },
    { id: 'custom', label: 'Custom Colour', custom: true, extra: 10 }
  ],

  // Shapes the baker could cut a base cake into. Sculpted, mini and roll designs keep the photo's shape.
  shapes: [
    { id: 'Round', label: 'Round' },
    { id: 'Heart', label: 'Heart' },
    { id: 'Square', label: 'Square' }
  ],

  wording: { maxLength: 40, hint: 'Short and sweet works best. The baker confirms spelling and placement.' },

  collection: {
    leadTimeDays: 4,          // earliest collection = today + this many days
    maxAdvanceDays: 90,
    closedWeekdays: []        // 0 = Sunday … 6 = Saturday, e.g. [1] to close on Mondays
  },

  // Optional illustrative price estimate shown in the customise step and the review. Set enabled:false to hide it.
  pricing: { enabled: true, label: 'Illustrative estimate', note: 'Not the bakery’s real price. The baker quotes after reviewing your request.' },

  // What a customer may ask to change. Used by the "keep or change?" step.
  changeAreas: [
    { id: 'colours', label: 'Colours' },
    { id: 'remove', label: 'Remove something' },
    { id: 'add', label: 'Add something' },
    { id: 'wording', label: 'Wording' },
    { id: 'size_shape', label: 'Size or shape' },
    { id: 'other', label: 'Something else' }
  ],

  // Starter sentences that fill the requirements box. Pure prototype convenience.
  noteStarters: [
    'Keep this design but change the colour to ',
    'Please remove the ',
    'Please add a '
  ],

  // Shown to the baker; every one of these is still open in the prototype.
  alwaysUnconfirmed: ['Price', 'Availability on the chosen date', 'Whether every requested change can be made', 'Final design and flavour pairing']
};
