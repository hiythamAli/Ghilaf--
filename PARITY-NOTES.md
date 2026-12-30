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
