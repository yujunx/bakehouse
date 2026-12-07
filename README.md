# iimoo Bakehouse

An interactive custom cake studio prototype. It turns a studio design, a photo or a cake built from scratch into a request a home baker can review.

## Work on this project

Open the [bakehouse repository](https://github.com/yujunx/bakehouse) to browse the files or clone the project. Push changes to your branch and open a pull request for team review.

## Open a local copy

1. If you received the ZIP, extract it into a folder.
2. Open `index.html` in a modern desktop or mobile browser. Keep `assets`, the JavaScript files and `styles.css` beside it.
3. Choose one of the three starting points. Review your cake and use **Copy Cake Request** to share its written specifications.

The site runs offline with no installation. If you prefer a local URL, open a terminal in the extracted folder, run `python3 -m http.server 8000 --bind 127.0.0.1` and visit [the local studio](http://127.0.0.1:8000/). If the browser blocks direct clipboard writes, the copy button opens the request as selectable text.

## Try the decorating studio

Drag decorations from the drawer or tap a decoration to add it. Select any placed piece to resize, rotate, duplicate or remove it. Use arrow keys to move a focused piece and Delete to remove it. Reset returns the cake to its original foundation and clears the canvas. Undo restores the previous design.

Drag an empty area of the preview or use the Rotate view and Tilt view sliders to inspect the cake in 3D. The request summary shows the finished cake and keeps the same viewing angle, with controls to turn it again.

Use the frosting controls to mix separate colours for the base, top, and piping, then pick a buttercream finish and border. You can still change these while decorating. The request summary includes the finish and colours, and you can download its current view as a PNG to share with the baker.

In Decorate, open **Design with a prompt** to preview and apply an editable concept. The assistant matches prompts to the studio’s existing decorations and colour rules. For example, ask for a yellow electric cartoon cake with lightning bolts and a quoted birthday message. Applying a suggestion can be undone.

Drafts, including uploaded photos, stay in the open tab as you move between screens. If you share a photo-based request, include the original image alongside the copied text.

### Make It Mine gallery

The **Make It Mine** pathway browses 463 of iimoo's own cake photos, sorted by hand into categories, with category chips and search, then walks through customising and reviewing a request. The gallery reads `data/bakery/cake_catalog.js`, an export of the team's manual classifications; the classification tool and raw data are kept off this repository. The flavour choices are iimoo's custom cake menu (「 客制蛋糕口味限定 」), defined once in `cake-art.js` and shared by every flow. Sizes, prices and dates come from the clearly labelled mock file `data/mock/mock_business_rules.js`, not from the bakery. Nothing is sent or charged.

## Describe a cake, see it in 3D (`ai-cake.html`)

**Dream It, Build It** opens this same builder. Finish the guided questions to fill in an editable prompt, or choose **Skip to 3D builder** to start with a blank prompt.

Customers type the cake they want in English, Bahasa Malaysia or Manglish. For example: *3 tier cake, banana on it, red dots on the second floor, write "Happy Birthday Mum"*. The page builds the cake in 3D so they can turn it all the way round, zoom in, save a picture and send it to the baker on WhatsApp. They can keep changing it in plain words ("make the top tier blue", "add 3 candles", "remove the dots") and undo any change.

Try *a sculpted Doraemon birthday cake*. Doraemon, Pikachu, Kirby, Hello Kitty, SpongeBob and Minions have built-in sculpted models. The AI can describe other characters as custom 3D shapes. When the service is unavailable, you can still describe features, such as *a purple cartoon monster with one eye and horns*.

The whole design is stored in the page link (`#design=…`). When a customer shares the link, the baker opens the same 3D cake instead of guessing from a chat message.

How it works:

1. `ai-cake/ai-client.js` sends the prompt to **ILMU** (YTL AI Labs, model `ilmu-glm-5.3`) through our own `/api/design-cake` endpoint, so the API key never reaches the browser. If ILMU has no key or fails, the endpoint asks **Google Gemini** instead. On the free tier it tries `gemini-4-hydrogen`, then `gemini-3.8-flash` (about 20 requests a day each), then `gemini-3.5-flash-lite` (about 500 a day, fastest). The AI replies with a small JSON cake description: tiers, colours, finish, side pattern, border, drip, toppings and writing.
2. `ai-cake/cake-spec.js` checks and cleans that JSON. If no AI can be reached, a built-in reader handles common English and Malay requests instead (typos included), so the page always works.
3. `ai-cake/cake-3d.js` builds the cake with Three.js from simple shapes:
   - **Characters:** recognizable sculpted bodies and features built from 3D volumes. The cake board holds optional toppings and writing.
   - **Tiers:** 1–4, in round, square, heart or rectangle (sheet cake) shapes. "Bento" gives one 4" lunchbox cake.
   - **Finishes and side patterns:** buttercream, semi-naked, pearl shimmer, mirror glaze or marble; dots, stripes, stars, hearts, vintage swags or confetti
   - **Borders, glaze and wraps:** pearl or vintage shell piping, drip glaze, ombré fade, ribbon band with a bow, and a KitKat wall
   - **Toppings:** 39 kinds. They include number candles ("candle for 18" shows a gold 1 and 8), sparklers, balloons, a money fan, gold coins, a unicorn horn and a teddy bear. There are also Ferrero Rocher, Oreo, Pocky, gems, meringue kisses, marshmallows, bows, butterflies, a crown, gold leaf, mint leaves and fresh fruit. "Mixed berries" and "mixed fruit" add several fruits at once. Toppings can be big or small and can sit in the centre.
   - **Writing:** on the top, the front, or a topper card

   Requests it can't draw go to a "For the baker" note: a figurine, an edible photo, a piñata, a flavour, a dietary need or a pickup date.

### Run it locally (Windows, nothing to install)

```powershell
powershell -ExecutionPolicy Bypass -File tools\dev-server.ps1
```

Open http://127.0.0.1:8765/ai-cake.html. To use an AI, copy `.env.example` to `.env.local` and paste at least one key: `ILMU_API_KEY` from [console.ilmu.ai](https://console.ilmu.ai) › API Keys (claim the free credit on the Dashboard first), or the free `GEMINI_API_KEY` from [Google AI Studio](https://aistudio.google.com/apikey). Restart the server after changing keys. Git never commits `.env.local`. Without a key, the page uses the built-in reader and shows "Quick helper (AI offline)".

### Deploy (live link)

Import the GitHub repo into [Vercel](https://vercel.com/new) with no framework. `vercel.json` already sets the build: `python3 tools/build_public.py` copies only the customer-facing pages, scripts, fonts and the gallery photos listed in `data/bakery/cake_catalog.js` into `public/`, and Vercel serves that folder (run `python3 tools/build_public.py --verify` to check it locally). Other repository files, such as the unused Instagram covers, tests and tools, are not served. Under Settings › Environment Variables, add `ILMU_API_KEY` and/or `GEMINI_API_KEY` (optionally `ILMU_MODEL` and `GEMINI_MODEL`), then redeploy. Vercel serves the static site and runs `api/design-cake.js` as the AI proxy. GitHub Pages also works, but only with the offline reader. To use the AI from there, point the `cake-ai-endpoint` meta tag in `ai-cake.html` at the Vercel URL.

### Sending to iimoo on WhatsApp

Every cake send button (the 3D page, Bring a photo and Make It Mine) first asks how the cake gets to the customer: self pickup or delivery, the date, an optional time, the delivery address, a phone number and a name (the browser remembers the address, phone and name for next time). It then sends iimoo (+60 11-5841 9886) a two-line WhatsApp message: a greeting and one short link. The link opens `order.html`, where the owner sees the pickup or delivery details, the cake photo, the 3D cake spinning (with a link to open it in the 3D editor) and every detail with colour chips. The whole order travels inside the link (compressed, after `#o=`), so no database is needed; `whatsapp.js` packs it and `order.js` shows it. The link is shortened with spoo.me (v.gd as a backup), so the order, including any delivery address, passes through that service. A customer's own inspiration photo cannot travel in a link: if the Vercel project has a Blob store (Storage > Blob), `api/cake-photo.js` stores it and the order page shows it; otherwise it goes in the chat with the link (phones: share sheet; computers: copied, then Ctrl+V). The crepe roll button still opens a plain WhatsApp message. The GitHub Pages copy uses the AI and photo functions of https://iimoo-cakestudio.vercel.app.

## Design and implementation

The prototype uses a cake-box arch, illustrated scrapbook cards and a raspberry-and-vanilla palette. Fraunces gives headlines the character of bakery lettering, with Nunito Sans for comfortable reading. The cake editor projects 3D cake geometry and illustrated decorations into SVG, so it runs offline without a graphics library. Motion follows visible actions such as dropping a decoration, uploading a photo or opening the final cake box. The site respects reduced-motion preferences.

The homepage slideshow features six cakes from iimoo’s Instagram posts. The three spot illustrations and ten fictional gallery cake photographs were made with built-in ImageGen. Fraunces and Nunito Sans are bundled with their SIL Open Font Licenses in `assets`.

`studio.js` manages the interface and drafts. `cake-art.js` draws the live cake and decorations. `mock-services.js` contains the keyword-based helper and demo submission so those interfaces can be wired to real services later. The demo does not send requests or place orders. A baker still needs to confirm the concept and availability.

### Image generation briefs

- Hero photograph requested a full pink Lambeth-piped round cake topped with maraschino cherries, a scalloped ceramic stand, a blush gingham tabletop and warm cookbook lighting.
- Transparent entry illustrations requested three isolated hand-painted spots with matched gouache and coloured-pencil treatment. The objects were a cherry-topped vintage cake, a clipped instant photo and a lilac piping bag.
- The first photo sheet requested a strawberry shortcake, a vintage lavender ribbon cake, a chocolate ganache cake, a floral birthday cake, a minimalist Korean cake and a pink heart cake.
- The second photo sheet requested a pastel rainbow cake, a buttercream bunny cake, a ribbon-topped bento cake and an elegant ivory pearl cake.
