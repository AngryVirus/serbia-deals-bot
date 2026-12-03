# Visual assets

- `serbia-market.png` is a copy of the repository's existing `assets/shopping-header.png`: the Serbian market and Belgrade watercolour used by the original product. Reused unchanged for continuity of visual identity.
- `food/sheet-0.webp` through `food/sheet-8.webp` contain 106 photorealistic AI-generated serving illustrations created for this app. They are not documentary photographs. Each sheet is a 4×3 grid at 1536×1024; the last two cells of sheet 8 are unused. `../food-photos.js` maps stable recipe IDs to unique cells, and `../visuals.js` clips each cell in an SVG viewport. Source PNGs were encoded as WebP at quality 86, without content edits. The recipe dialog discloses AI generation.
- Image brief: overhead editorial food photography, soft natural daylight, ivory ceramic dishes, warm beige tabletop, appetizing home-cooked servings. Each prompt included the corresponding recipe name, ingredients and preparation methods.
- Product and allergen icons live in `../pantry.js`, cooking illustrations in `../kitchen.js`. They are decorative inline SVG beside text labels.
- Golos Text and Manrope are loaded through Google Fonts with `display=swap` and system font fallbacks.

- `food-bowl.jpg`: editorial welcome photograph from [Unsplash](https://images.unsplash.com/photo-1512621776951-a57141f2eefd), downloaded at 900 px wide. [License](https://unsplash.com/license). Used for the welcome page, not presented as an exact catalogue recipe.
