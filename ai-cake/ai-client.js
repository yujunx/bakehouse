// Turns a customer's words into a cake spec using an AI model (ILMU first, then free Gemini) through our own
// /api/design-cake proxy, so the API key never reaches the browser. Falls back to the offline parser when no AI answers.
import { TOPPINGS, PATTERNS, BORDERS, SHAPES, FINISHES, TEXT_PLACEMENTS, HEIGHTS, normalizeSpec, parsePrompt, resolveCharacter } from './cake-spec.js?v=20261207n';
import { CHARACTER_MODELS, CHARACTER_PARTS, asksForCharacter } from './characters.js?v=20261207n';

// GitHub Pages has no server, so the copy there asks the Vercel site's AI function (it allows other sites).
const endpoint = location.hostname.endsWith('github.io')
  ? 'https://iimoo-cakestudio.vercel.app/api/design-cake'
  : document.querySelector('meta[name="cake-ai-endpoint"]')?.content || '/api/design-cake';

const SYSTEM = `You are the cake designer for iimoo Bakehouse, a home bakery in Malaysia.
Customers describe the cake they want in English, Bahasa Malaysia, Manglish or Chinese, often casually and with typos ("strawbery", "thrid flor", "tpo one"). Work out what they mean. Turn the request into JSON for a 3D cake preview.

Reply with ONE JSON object only, no markdown, using exactly this shape:
{
  "name": "short cake name, max 5 words",
  "shape": ${SHAPES.map((s) => `"${s}"`).join(' | ')},
  "character": null or { "name": "the character name", "model": one of [${CHARACTER_MODELS.map((s) => `"${s}"`).join(', ')}], "color": null or "#hex", "parts": [] or [{ "shape": one of [${CHARACTER_PARTS.map((s) => `"${s}"`).join(', ')}], "center": [x,y,z], "size": [halfWidth,halfHeight,halfDepth], "rotation": degrees about z, "color": "#hex" }] },
  "tiers": [ { "size": inches 4-14, "height": ${Object.keys(HEIGHTS).map((s) => `"${s}"`).join(' | ')}, "color": "#hex frosting colour",
               "pattern": { "type": ${PATTERNS.map((s) => `"${s}"`).join(' | ')}, "color": "#hex" },
               "border": { "type": ${BORDERS.map((s) => `"${s}"`).join(' | ')}, "color": "#hex" },
               "finish": ${FINISHES.map((s) => `"${s}"`).join(" | ")},
               "drip": null or "#hex", "ombre": null or "#hex (colour the tier fades to at the top)", "ribbon": null or "#hex (ribbon band round the tier)", "wall": null or "kitkat" } ],
  "toppings": [ { "type": one of [${Object.keys(TOPPINGS).map((s) => `"${s}"`).join(', ')}], "count": number, "color": null or "#hex", "tier": tier index, "size": "small" | "regular" | "big", "position": null or "center", "label": "digits, only for number-candle" } ],
  "text": null or { "content": "exact words, max 40 characters", "placement": ${TEXT_PLACEMENTS.map((s) => `"${s}"`).join(' | ')}, "color": "#hex", "tier": tier index },
  "notes": [ "requests the preview cannot show, written for the baker" ]
}

Rules:
- A request for a cake of or shaped like a cartoon, fictional character, or mascot is a sculpted cake. Set character instead of just giving a round cake its palette or putting the request in notes. Use a single tier only to record its size. Use character: null for standard cake shapes or for an explicitly requested character topper, figurine, or edible print on a tiered cake.
- For Doraemon, Pikachu, Kirby, Hello Kitty, SpongeBob, and Minions, use their model identifier, default color null, and empty parts. Example: "a Doraemon cake" -> character {"name":"Doraemon","model":"doraemon","color":null,"parts":[]}. For any other character use model "custom" and build recognizable 3D geometry from 8–20 overlapping parts, including a body or large head as well as signature features, silhouette, and colors.
- Custom sculpture coordinates: board at y=0; x left/right, y up, positive z forward. A typical body is an oval centered at [0,65,0] with size [43,65,32]; a head or ears may reach y=200. Keep most x and z between -70 and 70. Place facial details on the forward surface, draw limbs or ears as real volumes, and assign distinct colors to the recognizable features. Use blocks for boxy bodies and cones for spikes or horns. Render requested toppings and lettering as their separate fields.
- For changes to a current character cake, preserve its parts and identity unless asked to change them. If the customer asks for a different character, model the new character from scratch. If a flavour is specified, record the exact flavour in notes.
- tiers[0] is the BOTTOM tier. "floor", "layer", "level", "storey", "tingkat" and "lapis" all mean tier. "Second floor" means there are at least 2 tiers.
- Default sizes: 1 tier [8]; 2 tiers [10, 7]; 3 tiers [11, 8, 5]; 4 tiers [12, 10, 8, 6]. Each tier must be at least 2 inches smaller than the one below.
- "tier" in toppings and text is the index counted from the bottom (0 = bottom). Toppings go on the top tier unless the customer says otherwise.
- "In the middle", "in the centre", "di tengah" (without the word tier/layer/floor) means position "center" on the top tier. "Middle tier", "middle one" or "middle floor" means the tier in the middle. "Top one", "bottom one" mean that tier.
- "big", "large", "besar" means size "big"; "small", "mini", "kecil" means "small". "A", "one" or "satu" means count 1.
- When the customer names one tier ("top one blue only", "make the bottom tier pink"), change ONLY that tier and leave every other tier as it is.
- "dots", "polka dots", "red dot on it" and "bintik" mean pattern.type "dots" on the side of the tier(s), NOT the frosting colour. Stripes are a pattern too.
- Use the "banana" topping for a whole banana and "banana-slice" for sliced banana. Pick a sensible count when no number is given (fruit 5-8, banana 1).
- Age candles: "candle for 18", "candle 1 and candle 8", "18th birthday number candle", "lilin nombor 21" all mean ONE topping { "type": "number-candle", "label": "18" } (digits in order). Plain "3 candles" means type "candle" with count 3. An age said anywhere with ONE candle ("turning 18, add a candle", "make the candle ages 18", "candle that says 18") is a number candle, and it REPLACES a single plain candle already on the cake. If they want a number candle but give no age, add a note instead.
- Popular Malaysian add-ons: Ferrero Rocher → "ferrero", Oreo → "oreo", Kinder/chocolate bars → "chocolate", Lotus Biscoff → "cookie", KitKat round the side → tier "wall": "kitkat", coquette bow → "bow", "gold leaf" → "gold-leaf". Korean / vintage / Lambeth piping → border "shells". Ombré or gradient → tier "ombre". Figurines, fondant characters, edible photo prints, flavours, fillings and allergies go in notes.
- More add-ons: sparkler / sparkling candles → "sparkler"; balloons on the cake → "balloon"; gems, jewels, crystals, "bejewelled" → "gem"; meringue kisses → "meringue"; gold or chocolate coins → "coin"; money cake, money fan, cash, "duit" → "money" (a money PULL cake also gets a note); teddy bear → "bear"; unicorn theme → "unicorn" (horn and ears) plus pastel colours; marshmallows → "marshmallow"; mint leaves → "mint-leaf"; Pocky sticks → "pocky"; grapes → "grape"; mango → "mango". "Mixed berries" means strawberries, blueberries and raspberries; "mixed fruit" means strawberries, kiwi slices, grapes, mango and blueberries.
- Tier finish: semi-naked / naked / rustic → "naked"; pearl shimmer, metallic, pearlescent → "shimmer"; mirror glaze → "mirror"; marble → "marble"; otherwise "buttercream". Vintage swags, garlands or drapes on the side → pattern "swags"; confetti or funfetti on the side → pattern "confetti".
- Shapes: sheet cake, rectangular or long cake → "rectangle". A bento (lunchbox) cake is ONE tier of size 4, height "short", plus a note.
- Words to write ("write", "words", "tulis", text in quotes) go in text.content exactly as the customer typed them. Placement "front" means on the side of the cake, "topper" means a card on sticks, "top" means on the top surface. If the customer does not say where: use "front" on tier 0 for cakes with 2+ tiers (easier to read), otherwise "top".
- Leave a topping's "color" null unless the customer names a colour for it (null balloons come in mixed party colours).
- Default frosting is cream white "#fbf1e1"; default border is white pearls. Use real food-like hex colours (e.g. red "#d7263d", pink "#f4a7bb", pandan green "#8cc46c", chocolate "#5b3428", gold "#d4a73c").
- Anything you cannot represent with the fields above (a figurine, a photo print, a flavour, an allergy, a delivery date) goes in "notes"; never invent a topping type.
- When a CURRENT DESIGN is given, the customer is asking for a change: start from it, apply only what they ask, and return the full updated JSON.`;

const EXAMPLE_USER = 'I want 2 floor cake, banana on it, red dot on it, write "Happy Birthday Mum"';
const EXAMPLE_REPLY = JSON.stringify({
  name: 'Banana birthday cake', shape: 'round',
  character: null,
  tiers: [
    { size: 10, height: 'regular', color: '#fbf1e1', pattern: { type: 'dots', color: '#d7263d' }, border: { type: 'pearls', color: '#ffffff' }, drip: null },
    { size: 7, height: 'regular', color: '#fbf1e1', pattern: { type: 'dots', color: '#d7263d' }, border: { type: 'pearls', color: '#ffffff' }, drip: null }
  ],
  toppings: [{ type: 'banana', count: 1, color: null, tier: 1 }],
  text: { content: 'Happy Birthday Mum', placement: 'front', color: '#8b2143', tier: 0 },
  notes: []
});

function extractJson(content) {
  const cleaned = String(content || '').replace(/<think>[\s\S]*?<\/think>/g, '').replace(/```(?:json)?/g, '');
  const start = cleaned.indexOf('{'), end = cleaned.lastIndexOf('}');
  if (start < 0 || end <= start) throw new Error('The AI reply had no JSON');
  return JSON.parse(cleaned.slice(start, end + 1));
}

export async function designCake(prompt, current) {
  // The worked example lives in the system message, marked as format-only: small models copied its banana and
  // "Happy Birthday Mum" into other cakes when it was sent as a real earlier conversation.
  const example = '\n\nFORMAT EXAMPLE ONLY. This is a different customer. Never copy its toppings, colours, pattern or words.\nCustomer: ' + EXAMPLE_USER + '\nYour JSON: ' + EXAMPLE_REPLY;
  const request = current
    ? 'CURRENT DESIGN:\n' + JSON.stringify(current) + '\n\nCustomer change request: ' + prompt
    : 'NEW CAKE. Use ONLY what this customer asks for:\n' + prompt;
  const messages = [
    { role: 'system', content: SYSTEM + example },
    { role: 'user', content: request }
  ];
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 40000);
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages }),
      signal: controller.signal
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || 'AI service returned ' + response.status);
    const raw = extractJson(data.content);
    const character = resolveCharacter(prompt, current?.character, raw.character);
    const spec = normalizeSpec({ ...raw, character });
    if (!character && asksForCharacter(prompt, current?.character?.name)) throw new Error('The AI did not return a character sculpture');
    return { spec, source: 'ai', provider: data.provider || 'ILMU', model: data.model };
  } catch (error) {
    console.warn('[cake-ai] Using the offline helper:', error.message);
    const spec = parsePrompt(prompt, current);
    return { spec, source: 'offline', needsCharacterDetails: !spec.character && asksForCharacter(prompt, current?.character?.name),
      reason: error.name === 'AbortError' ? 'The AI took too long' : error.message };
  } finally {
    clearTimeout(timer);
  }
}
