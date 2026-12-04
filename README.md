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

## Design and implementation

The prototype uses a cake-box arch, illustrated scrapbook cards and a raspberry-and-vanilla palette. Fraunces gives headlines the character of bakery lettering, with Nunito Sans for comfortable reading. The cake editor projects 3D cake geometry and illustrated decorations into SVG, so it runs offline without a graphics library. Motion follows visible actions such as dropping a decoration, uploading a photo or opening the final cake box. The site respects reduced-motion preferences.

The homepage slideshow features six cakes from iimoo’s Instagram posts. The three spot illustrations and ten fictional gallery cake photographs were made with built-in ImageGen. Fraunces and Nunito Sans are bundled with their SIL Open Font Licenses in `assets`.

`studio.js` manages the interface and drafts. `cake-art.js` draws the live cake and decorations. `mock-services.js` contains the keyword-based helper and demo submission so those interfaces can be wired to real services later. The demo does not send requests or place orders. A baker still needs to confirm the concept and availability.

### Image generation briefs

- Hero photograph requested a full pink Lambeth-piped round cake topped with maraschino cherries, a scalloped ceramic stand, a blush gingham tabletop and warm cookbook lighting.
- Transparent entry illustrations requested three isolated hand-painted spots with matched gouache and coloured-pencil treatment. The objects were a cherry-topped vintage cake, a clipped instant photo and a lilac piping bag.
- The first photo sheet requested a strawberry shortcake, a vintage lavender ribbon cake, a chocolate ganache cake, a floral birthday cake, a minimalist Korean cake and a pink heart cake.
- The second photo sheet requested a pastel rainbow cake, a buttercream bunny cake, a ribbon-topped bento cake and an elegant ivory pearl cake.
