# Measured spec of the reference site (mobile 390 + desktop 1440)

Taken from the live site with a headless browser on 2026-12-29. Measurements only; no reference code or assets.

## Global
- Body: `font-size 15px`, `line-height 27px` (1.8), `font-family "Inter Tight"`, colour `#14110F`, background `#FFFFFF`.
- Mobile page gutter: `15px` (content starts at x=15, width 360).
- Desktop gutter: content width 1356 in a 1440 viewport.

## Theme header (collections, product, cart, pages)
- Sticky bar height `62px`, `display:grid; grid-template-columns: 2fr 1fr 2fr`, `padding: 9px 15px`.
- Left: hamburger button 34x36. Centre: logo **image** 44x44 (not text). Right: search + account + cart icons.
- Below it a nav row (15px/400): HOME · PATCHES · CASES · CONTACT US · ABOUT US, active item underlined with a hand-drawn squiggle.
- Announcement bar above everything: black, 36px tall, 3 rotating lines, white 12–13px text.

## Home header (custom shell)
- No announcement bar. `padding: 24px`. Wordmark 22px/600 at x=24,y=24. Right group at x=230..366: Menu · Bag (0) · العربية, 14px/400, line-height 19.6.
- Centre prompt "Which iPhone do you have?" 16px/400, hidden on mobile.

## Home landing
- Body class `land`; background `#EFF1F4`; two stacked cards on mobile, side by side from 860px.
- Card: full-bleed width, padding `48px 16px 0`, no radius, pale grey `#F5F5F7` (second card) / accent fill for the active card.
- Headline: 54–68px/700, `letter-spacing -0.02em`, line-height 0.94, centred.
- Subhead: 24px/400 centred.
- CTA: blue pill `#0B5CFF`, white 19px text, radius 999px, padding ~14px 36px.
- Photographic collage bleeds off the card's bottom edge and is cropped by it.

## Collection page (cases)
- `h1` "Collection: cases" — 42.6px/700, line-height 55.38, at y=263.
- Product grid on mobile: 2 columns, card 175px wide, 15px gutters, card background `#F5F5F5`, **no radius**, image fills the card top, text below on white.
- Price line 14px/400.
- "Similar products" section heading 16px/700.
- Facets and sort live above the grid (Availability, Price, Product type; SORT BY dropdown; "N products").

## Product page
- Breadcrumb, then `h1` (title) 25.35px/700, line-height 32.955.
- Price 14px/400, "Tax included" note.
- MODEL chips, COLOUR swatches, TYPE (Non-MagSafe / MagSafe), big CTA "Select your model first", wallet button, 3 thumbnails, long description, specs list.
- "Customer reviews" heading 25.35px/700.

## Cart
- `h1` "Cart" 33.75px/700, line-height 43.875.
- Empty state: centred "Your cart is currently empty" + bordered RETURN TO SHOP button.

## Footer
- Black `#000000`, 448px tall on mobile, 18px/400 text, line-height 32.4. Columns of links (Shop, Help, About) and a newsletter field.

## Fonts
- Inter Tight everywhere. No serif in body copy; the site's display type is the same family at 700.
