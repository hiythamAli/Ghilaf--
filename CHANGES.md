# Changes — parity pass 2026-12-30 (evening)

Compared against anzrout.com (reference) and the live Ghilaf site; kept Gaza
customization (Arabic RTL option, COD/WhatsApp confirmation, Gaza zones,
merchant admin, lightweight build).

## Gaps found
- Announcement bar showed on the home page (reference home has none; inner pages do).
- Product description paragraph + bullets leaked Arabic in English mode.
- Cart/checkout line names leaked the Arabic colour name (e.g. «خمري») in English mode.
- Footer newsletter form was dead (submit did nothing, no feedback).
- Instagram links pointed to instagram.com instead of @hithmstudio.
- Home splash blocked the hero for ~2s (bad on weak internet; reference has none).
- Route changes were instant cuts with no transition motion.
- No visible keyboard focus style.

## Fixes
- `src/App.tsx`: announcement bar only on inner pages; working newsletter form
  (validates email, saves to localStorage, shows «تمام، صرت معنا ✓» / "You're in ✓");
  Instagram link → instagram.com/hithmstudio; page-enter transition wrapper keyed by route.
- `src/pages/Shop.tsx` + `src/lib/dict.ts`: product description/bullets go through `t()`
  with English entries; removed 3 duplicate dict keys.
- `src/pages/Cart.tsx`: `lineName()` translates colour names in cart + checkout lines.
- `src/pages/Home.tsx` + `src/styles/home.css`: splash 2s → 0.95s, tap to dismiss,
  home sticker images lazy-loaded.
- `src/styles/global.css`: page-enter fade/rise animation (disabled with
  prefers-reduced-motion), footer-joined style, :focus-visible outline.
- `src/data/catalog.ts`: Instagram URL updated.
- `hithmstudio-motion-skill.zip` added to repo root for a direct download link.
- `docs/` refreshed from the new production build (GitHub Pages convention).

## Verified
- `npm run build` passes (tsc + vite).
- Headless-Chrome screenshots (390px + 1280px): home, cases, patches board,
  patch shop, product, filter sheet, menu sheet, models, search, cart (with item),
  checkout, build, about. Full flow: pick model → add to bag → cart → checkout.
- No console/page errors during the flow.

## Remaining
- Push to GitHub (auth pending password reset) — after push, Pages serves new docs/.
- Download link after push: https://github.com/hiythamali/Ghilaf--/raw/main/hithmstudio-motion-skill.zip
- Open decision from PARITY-NOTES: MagSafe +₪10 vs same price.

## Deep parity pass 2026-12-30 (evening, user: everything must match)
- Board was blank (fixed inset inside transformed page-enter wrapper) — bare routes skip the wrapper.
- Home: panels fit the viewport (no scroll/footer like reference); desktop side-by-side full width.
- Models: desktop 4 colour panels side by side like reference.
- Inner pages: theme header (hamburger left, logo centre, search/account/bag right)
  + nav row HOME/PATCHES/CASES/CONTACT US/ABOUT US with hand-drawn squiggle on active.
- Search icon opens predictive search overlay (popular chips + quick results).
- Bag icon opens cart drawer (qty steppers, total, checkout); add-to-cart toast with View bag.
- Announcement bar only on inner theme pages (not home/models/stage).
- Patches collection: 8 category tiles (added Travel + Cars), matching reference count.
- Product: 5-star row, Similar products section; cases hero word only (no extra mark).
- Footer: white text like reference (lime removed).
- Card hover zoom, button press motion, drawer/overlay/toast animations, reduced-motion safe.
- docs/ refreshed from production build.

## Live-render fixes 2026-12-30 (desktop 1920 verification)
- Root cause of 720px stacked home on live: contradictory legacy rules in
  `src/styles/home.css` (`@media ≥900px .fd{display:block;max-width:720px}`)
  fought the later parity block; whichever build uploaded won. Removed both
  720px column rules + the stale `100dvh-96px` grid rule. Desktop home is now
  unambiguously two boards side-by-side, full viewport width/height
  (`grid-template-columns:1fr 1fr`, `height:calc(100dvh-52px)`); mobile stacked
  full-screen, no scroll. Home header fixed at 52px so boards fill exactly.
- Patch stickers clipped at board bottom: spots were fixed px for a 390px
  canvas. Now positioned by container-relative units (`cqw/cqh` from the
  390×380 design canvas, width capped at 44cqh) in `src/pages/Home.tsx` +
  `home.css`, so the collage spreads across the full board at any size and
  never crosses the bottom edge.
- Bag on home opened the cart page (`#/cart` link in NavHome). Extracted
  `BagDrawer` + `AddedToast` from `Nav.tsx` and reused in `NavHome.tsx`:
  bag button now opens the drawer (empty state inside drawer, like reference),
  toast «انضاف للسلة» + View bag works from home too.
- docs/ refreshed from production build.

## Collage clipping fix 2026-12-30 (home patches board)
- Defect: patches-board sticker collage clipped at board edges on desktop
  (eagle wing, pigeon, headphones cut at left edge; also top/right) — old
  spots were design-canvas coordinates with negative offsets scaled by
  container width. Measured before fix: 8/16 stickers clipped at 1920,
  8/16 at 1280, 7/16 at 390.
- Fix (`src/pages/Home.tsx` SPOTS + `src/styles/home.css` `.fd-patch`):
  spots are now fractions (fx, fy in 0..1) of the space remaining after
  the sticker's own size, with per-sticker aspect ratio; width is
  `min(32cqw, 52cqh) * scale`. Every sticker is mathematically fully
  inside the board at any viewport, collage overlap preserved.
- Verified: `npm run build` passes; headless-Chrome screenshots +
  bounding-box measurement at 1920×1080, 1280×800, 390×844 —
  clipped = 0 at all three widths, no console/page errors.
- `docs/` refreshed from production build (new hashed assets
  `index-BbPEgjxa.js`, `index-D2MHgo8h.css`; previous
  `index-Cxbg4FSg.js` / `index-BWXXM4eV.css` removed).
