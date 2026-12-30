# Parity notes (run 2026-12-30 ~09:20 EET)

Live build: index-CAJ6OeBu.js  (https://hiythamali.github.io/Ghilaf--/#/)
Verified vs anzrout mobile (393x780) this run: home header, home hero, cases page title/padding, product page structure, empty bag, search results.

## Confirmed matching
- Home: header right group Menu / Bag (0) / العربية, logo left; dark red hero "iPhone Cases / Stand Out More / Shop Cases" with 4 fanned cases clipped at band edge; light band "Ghilaf Patches / Stick your Story / Shop Patches".
- Cases: 52px title with 22px padding inside hero image, grey description, black FILTER & SORT bar, "N products" counter.
- Product: image with magnifier + arrows, breadcrumb, title, price, "Tax included. Delivery calculated at checkout", MODEL row, sticky bar "SELECT YOUR MODEL FIRST".
- Bag empty: "Your bag is currently empty" + RETURN TO SHOP.
- Search: white page, SEARCH RESULTS, round field with mic, black FILTER & SORT, "N results found for “x”", 2-column grid, per-patch art, cart button on each card.

## Known remaining differences (original -> ours)
- Announcement bar (anzrout rotating "Happy 55th UAE National Day" / "Free UAE delivery over ₪200") — parent decided: do NOT add.
- Ratings (5 stars on original product) — parent decided: do NOT add.
- Original product page has COLOR (Grey/Altrabl/Burgundy) and TYPE (Non-MagSafe/MagSafe) variant rows plus a "How it works" 4-bullet block + "BUY IT NOW"; ours uses the phone-colour popover instead (his rule: colour popover changes the phone colour) and no separate TYPE row.
- Original search counts whole catalog (244 for "patch"); ours counts our 80.

## Not yet compared to original screenshots
menu sheet, checkout, build screen, board, patch detail sheet, filter panel, light/dark, preview, full patch purchase flow.

## Added this run (product page, live index-Dypyxp2m.js)
- COLOR row (case colour swatches), TYPE row (Non-MagSafe / MagSafe, +₪10), visible "How it works" 4-point block, BUY IT NOW in the sticky bar.
- Cart merge key now includes the line name so MagSafe and non-MagSafe lines stay separate.
- Open decision for user: keep MagSafe +₪10 or make it the same price.

## Pass 2026-12-30 10:35–10:50 (measured from originals at 390)
- Announcement bar: BLACK #000, white 13px text, thin ‹ › chevrons at 10px inset, min-height 46px on every inner page (all four originals sampled: rgb(0,0,0) at y=20). Home has no bar.
- Patch shop (/collections/shop-patches) mobile, measured from cloud-browser-20261230-072227.png: title cap height 31px → font-size 43px, x starts 17px; title→grid gap ~85px; tiles 175x175 (aspect 1/1), gap 10px, side margin 15px; tile gradient #CCCCCC (top) → #B7B7B7 40% → #9C9C9C 62% → #737373 (bottom), 180deg; label white 15px at 12px/16px inset, uppercase.
- English default must contain zero Arabic except the «العربية» switch and the غ logo glyph. Audit script: scripts/langaudit.mjs (21 routes). Fixed leaks: cases intro, about paragraphs (3), filter button "تصفية", contact "غزة", product tax line.
- Store terms with no source (removed): cash-on-delivery-only, 1–2/1–4 day delivery, free over ₪150, 3-day exchange, 7-day patch returns, per-zone fees and times, "delivery to every area in Gaza" announcement line. Cart/checkout/footer/policies now say payment and delivery are confirmed on WhatsApp.
- Copy rule (user's standing constraint): no business claim without his own words. Reworded neutral 2026-12-30: about page "makes/cut and stitched here/arrives fitted/we get it on order" → "small shop selling", "sizes are chosen on the Which phone page", "we confirm the details on WhatsApp"; FAQ same for fit + patch fitting; search "we get it for you" → "message us on WhatsApp"; cases description "fitted to any model" → "you pick your model".
- Board (patch shop #/patches): title + hint now sit on a soft radial scrim (dark: black at 72% → transparent; light: white at 90% → transparent) plus a multi-layer text halo, so they read over the sticker wall in both themes. `.ps-mid` fades to opacity 0 on the first pan/zoom (`touched` state), staying visible at rest.
- Search deep links: `#/search?q=…` was ignored (page always started empty). SearchResultsPage now seeds from the router query and re-syncs on hash change; verified live "80 results found for “patch”".
- Tablet 768 / landscape 844×390 / desktop 1280: no horizontal overflow on cases, patch shop, cart, search. Landscape hero band and 4-across category tiles hold.
