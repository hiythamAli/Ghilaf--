# Changes — merchant/stores UX reorganization (2026-12-31)

- Profile (`#/account`): seller summary card — store photo/name,
  location, plan, counts (stickers/cases/phones/orders), wallet
  summary (available + pending), and nav links. Full wallet removed
  from profile; join-sellers card hidden once a seller.
- Dedicated seller pages, same design: `#/merchant` overview +
  store data, `#/merchant/products` products display/edit
  (stickers/cases/phones), `#/merchant/wallet` wallet,
  `#/merchant/orders` store orders. Tabs are route links with
  active state; non-sellers on sub-pages get a join prompt.
- Board free filter no longer lists all stores (scales to 100+
  stores): only two actions — «تصفح المتاجر» → `#/stores`, and
  «المتاجر المفضلة» → picker of favorite stores only, multi-select
  (e.g. pick 3) to show their stickers on the board. Same two
  actions in the collection sheet; selection pruned to favorites;
  empty-favorites state links to browse stores.

# Changes — store browsing + favorites (2026-12-31)

- Store cards now have a cover (merchant-uploaded photo/logo, or
  branded initial fallback), name, location, sticker/case counts;
  tapping cover/name/button opens that store's products. Search by
  store name + «♥ المفضلة» filter on the stores page.
- Favorite stores (heart) on store cards and store page, saved in
  the store (`favStores`, local per account/device).
- Board store filter includes «♥ المفضلة» (sheet + chips) showing
  favorite stores' stickers only; disabled with a note when empty.
- Account page: «متاجري المفضلة» section with photo, location,
  counts, link to store, and remove-heart.
- Seller page: upload store photo/logo (downscaled to 800px WebP)
  in store profile, with preview/remove; saved on the merchant.

# Changes — seller plans flow (2026-12-31)

- New welcome + plans page `#/plans` (premium, site style): Free
  (15 stickers, 8% commission), Pro ₪15/mo (unlimited, 4%, first
  month free), Business ₪39/mo (0% commission, gold «الأكثر طلبًا»
  ribbon). «انضم لقائمة البائعين» now opens plans first.
- Selecting a plan stores it as pending and proceeds to seller
  registration (login first if needed); plan is saved on the merchant.
  Existing sellers switch plans from the same page; seller page shows
  current plan/commission and an upgrade link. Registration without a
  chosen plan redirects to plans.
- Commission applied in wallet/order math: orders stamp plan/rate/
  amount; wallet gets sale credit minus a separate commission entry
  (pending until COD confirmation), split orders per merchant.
- Free-plan sticker limit (15) enforced in store + seller UI with
  upgrade prompt.

# Changes — wallet per account/merchant (2026-12-31)

- Wallet ledger in store: sale (pending) + buyer payment entries per
  order; split orders credit each merchant separately. Confirming/
  delivering an order (COD paid) confirms the sale credit.
- Seller page: «محفظتي» tab/section — available balance, pending,
  withdraw holds, transactions, withdraw-request button (recorded,
  held from available). Account page: wallet (if seller) + «مدفوعاتي».
- SUPABASE.md: wallets + wallet_transactions schema with RLS.

# Changes — tray stickers + seller wording + bigger placed stickers (2026-12-31)

- Builder tray: white tile backgrounds removed (transparent), clear
  22px/18px gaps, stickers at 74% of cell so nothing touches/overlaps;
  ×/✓/count badges sit inside each cell corner, never over neighbors.
  Add (+) tile is now a transparent dashed outline.
- Placed sticker on case is notably bigger: ~29% of case width
  (36% of the 80%-wide layer, was 20%); viewer/export/clamp/separation
  math updated to match; pinch cap lowered 1.6× → 1.35× for quality.
- One-account seller model wording: account entry is now
  «انضم لقائمة البائعين», page title «صفحة البائع», join form/button
  «انضم لقائمة البائعين» / «انضم كبائع». Same design otherwise.

# Changes — stores section + merchant location (هيثم voice notes, 2026-12-30 night)

## قسم المتاجر
- New `#/stores` section: merchant cards (incl. غلاف) with name,
  location (📍 country · city · area), sticker count (عارض N ستيكر)
  and case count. Filter chips by country, then city.
- «عرض الستيكرات» → `#/stores/<slug>`: board loads ONLY that store's
  stickers (chunked 48/batch, lazy images), search inside the store,
  buy from there; order lines auto-tag that merchant (WhatsApp split
  per merchant unchanged).
- Merchant profile now requires country + city (+ area) in account
  form; shown on store card, store board, and patch-card vendor label
  so the customer knows the merchant's location before buying.
  Old merchants default فلسطين · غزة.
- Entry points: nav row + menu + footer «المتاجر», and «قسم المتاجر»
  chip in patches-page store filter area.
- Patches page now opens on default (غلاف) stickers first/light;
  «كل المتاجر» marketplace all-view kept. Design unchanged.

# Changes — marketplace model (هيثم voice note, 2026-12-30 night)

## One site, all merchants together
- Main catalog/builder now show ALL merchants' stickers/cases together
  (scoped view only for the optional `#/s/<slug>` storefront link).
  Every item labeled with its store name (غلاف for defaults).
- Filter by store chips + search (name/store) in patches page, cases
  page, builder tray (unified entries: defaults + all merchants) and
  patch sheet/board. Chunked rendering/lazy images kept.
- Cart groups lines by merchant with per-store subtotals; checkout
  creates a separate order per merchant (delivery per order), order
  page shows a WhatsApp button per merchant with his own order text.
- Cart line owner auto-resolved from case/patch at add time.
- Merchant dashboard/account/storefront link unchanged as optional extra.

# Changes — merchant tool (هيثم voice note, 2026-12-30 night)

## Ghilaf as a tool sold to Gaza stores
- One account type, full powers: merchant = client. Onboarding in
  `#/account` (store name, slug, WhatsApp, zone), same design language.
- Merchant dashboard: add/remove own stickers (PNG upload + preview,
  resized 512px), case colors/prices, phone models. Items carry
  `merchantId` and appear in the builder board on his storefront.
- Storefront link `#/s/<slug>` (or `?store=<slug>`): catalog scoped to
  defaults + that merchant's items via scoped `useStore()` view; all
  existing screens/design unchanged.
- Checkout tags orders with merchant id/slug/name/WhatsApp; order page
  WhatsApp button goes to THAT merchant. Merchant sees his orders in
  account. Local-first; Supabase schema (merchants, merchant_items,
  orders.merchant_id, RLS) in SUPABASE.md; analysis in MERCHANT.md.

# Changes — parity pass 2026-12-30 (evening)


## Builder: color picker removed entirely (هيثم, 2026-12-30 night)
- Deleted the color popover/dots, phone-color tint layer (PhoneTint),
  PHONE_COLORS, phone/pick state and related CSS (.bld2-pop/.bld2-phone).
  Tapping the case no longer opens anything; it only deselects a patch.
- Case color changes ONLY by swiping/scrolling the carousel (6 case colors,
  shared stickers stay in place). Zoom preview and fixed top-right price
  unchanged and verified in code. Build passes; docs/ = dist/ byte-for-byte.

## Builder color + drag-drop + spacing (هيثم voice note, 2026-12-30 night)
- Color popover now lists the CASE colors (burgundy/charcoal/sand/olive/navy/
  cream) and picking one recolors the case itself everywhere (stage, carousel
  prev/next slides, viewer, bag line, tint). Removed phone-color plateau tint
  that only recolored the camera area.
- Drag-and-drop regression fixed: drop box was measured against the previous
  side-slide case (first .bld2-case in DOM), so drops landed wrong/were
  rejected. Now measured against the current slide; drop position honored.
  Tray drag uses pointer capture so the gesture is not stolen mid-drag.
  Tap-to-place unchanged.
- Balanced spacing: meta/add-case/actions symmetric 18px insets, stage
  padding 16/18, body/stacks/hint rhythm 20-22px, carousel centered.

## Builder carousel + shared stickers (هيثم voice note, 2026-12-30 night)
- Top stage is a real 3-slide swipe carousel (prev/current/next case colors,
  side cases peeking blurred, finger-follow drag, velocity momentum, snap
  settle .38s cubic). Vertical scroll still works (pan-y, horizontal lock).
- Placed stickers are one shared design layer: same stickers, same positions
  render on every carousel case (including incoming side slides during swipe)
  and survive removing a case chip.
- Single «Add patches» affordance: empty state = one wide glass pill button;
  with stickers = tray tiles + one + tile. No duplicate button.
- Placed sticker 25% of layer = ~20% of case width (reference size, crisp);
  pinch zoom capped 1.6x to protect quality.
- Verified: build passes; swipe-decision unit check (distance/velocity/dir).
  Headless Chrome screenshots blocked in VM; verify live after upload.

## Builder mobile layout fixes (هيثم screenshot, 2026-12-30 night)
- Meta «With N patch / price» no longer clipped at right edge (inset 32px inside over-wide stagewrap, nowrap).
- Case enlarged on stage (56vw, max 220px mobile vs 40vw before); placed patch 27% of layer ≈20% of case width.
- Patch tray: removed duplicate shelf row; single clean 4-across grid, uniform square tiles, × top-right, count/✓ badge bottom-left, + add tile same size; no scatter rotation. Tray always visible (empty = + tile).
- Hint text fully visible with safe-area bottom padding.
- Note: headless Chrome screenshot verification blocked in VM (Hatch WebGL policy); build passes, verify live after upload.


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

## Mobile bug fixes 2026-12-30 (toast / language / admin / sheets / bars / builder)
- Toast: `left:50%` capped width at half the viewport, wrapping text into a
  huge oval. Now a compact bottom pill (inset-inline 16px, width fit-content,
  max 92vw, 14px, 2-line clamp, safe-area aware, raised above product/builder
  bars). Verified 390px: 358×60px.
- Language: new `translateName()` in `src/lib/i18n.ts` decomposes compound
  Arabic product names («كفر زيتي — iPhone 17 Pro Max» → "Case Olive — …",
  «باتش X» → "Patch X"); used by toast, bag drawer, cart/checkout lines,
  product title/colour legend/similar/search names. EN legend now
  "Colour: Olive".
- Admin gate: PIN input `min-width:0` + fixed 52px heights; submit button
  fully inside viewport (verified right edge 374/390).
- Patch detail sheets (`.sh-big`, `.pd-big`): image constrained to hero area
  (max-height, object-fit contain, hero overflow hidden, card z-index above);
  title/price/description fully readable, no overlap.
- Patches page: route is bare (no announce/nav/footer), bars fixed above
  safe-area stacked with 8px gap (All bar bottom 84px, count/Done bottom
  12px), page exactly 100dvh, no scroll/gaps.
- Builder vs reference recording: swipe carousel with peeking side cases +
  dashed Add-case slot, live top-right "With N patches / price", tap-case
  colour popover (4 dots + name), tray ×/✓ badges + add tile, drag-or-tap
  patch sticks with count/price update, hint + WhatsApp delivery line.
  Fixed gaps: tap-to-place (was drag-only), touch swipe (`touch-action:
  pan-y` on tray), multi-case total. Verified at 390px incl. touch swipe
  Burgundy→Charcoal, drag (₪57) and tap (₪60) placement, ✓ badge, no
  console errors. Screenshots in `~/workspace/ghilaf-fix-shots/fix-*.png`.
- `docs/` refreshed from production build (new hashed assets
  `index-CMH8K1Ij.js`, `index-DwzEI9mY.css`; previous
  `index-BbPEgjxa.js` / `index-D2MHgo8h.css` removed).

## Motion polish (reference videos)
- Home mobile: vertical scroll-snap, each board full-screen (100dvh-52px), snap-stop always; desktop side-by-side unchanged.
- Toast moved to top pill under header, slides down (reference style).
- Bag + menu drawers slide fully from edge (.44s ease-out cubic .32,.72,0,1); menu links stagger, serif-italic big links.
- Bottom sheets rise .44s; search panel .38s; page-enter .38s/10px.
- Press states scale .96–.985, hover lift on cards (hover-capable only), card stagger-in on grids, image fade-in.
- Horizontal strips: momentum + scroll-snap proximity.
- All transform/opacity; prefers-reduced-motion disables.

## Builder zoom preview fix
- Expand (تكبير) button now reliably opens a full-screen preview (portal above all layers, actions raised above carousel with pointer-events restored).
- Preview shows current case color with placed stickers mapped to their exact positions; backdrop tap / × / Escape closes; +/− buttons and double-tap zoom.
- Color semantics corrected to reference: carousel swipe changes the case color (shared stickers stay), color-dot popover changes the iPhone body/camera-plateau color (Silver/Black/Deep Blue/Cosmic Orange) across all cases and in preview; persisted.
- Builder price/meta pinned fixed top-right (physical right in both languages), stable during carousel swipe, fully inside viewport.

## Stickers diversified + accounts (Supabase-ready) — 2026-12-30 night
- Catalog: 80 image stickers re-categorized (animals/food/nature/music/gaming
  split out of "life") + 66 new SVG die-cut patches (quotes, gaming, music,
  food, nature, animals, plus top-ups for palestine/arabic/coffee/sport/gym/
  travel/cars). 14 categories total, same price bands (12/15/18).
  New patches are data-URI SVGs so builder/shop/board/cart all render them.
- Store load merges new seed patches into existing localStorage (admin edits kept).
- Accounts: #/account page (sign up/in/out, my design, my orders, merchant
  note). @supabase/supabase-js via src/lib/supabase.ts reading
  VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY; without keys it falls back to
  local-only accounts and the site keeps working on GitHub Pages.
- SUPABASE.md: full setup (profiles/designs/orders tables, RLS SQL, auth
  settings, merchant role). Nav account icon/menu now point to #/account
  (admin stays at #/admin).

## Performance: many stickers (هيثم, 2026-12-30 night)
- Lazy sticker images everywhere (loading="lazy" + decoding="async"):
  PatchSVG, patches board/search/strip, builder tray/strip, home, models,
  merchant items.
- Chunked rendering (src/lib/useChunked.ts, IntersectionObserver sentinel,
  600px rootMargin): patches grid + builder PatchSheet render 48 at a time,
  search grid 60, detail strips 40; builder tray board starts at 60 and
  grows by 60 while panning/zooming. Filters/search reset to first chunk.
  Thousands of merchant stickers no longer bloat DOM or initial downloads.
- Merchant uploads: resized to max 512px and encoded WebP q0.85 (keeps
  transparency, much lighter than PNG), PNG fallback if unsupported.
- Cache: public/_headers added (immutable hashed assets). Note GitHub
  Pages ignores _headers (10-min default cache; hashed filenames mean
  updates still land immediately) — rules ready if hosting moves.
- Design unchanged.

## Demo stores + board store filter
- Seeded 5 demo stores (لمار غزة، كفرات الجنوب خان يونس، ستيكر هاوس رام الله،
  عمّان كيسز الأردن، رياض ستور السعودية) with clearly-demo WhatsApp placeholders
  and 100 stickers (20 each) reusing existing art, varied categories/prices.
  Merged into existing visitors' storage without touching their own merchants.
- Board: filter icon in top circles beside search/theme opens multi-select
  store picker (name + location + count); board shows selected stores'
  stickers to drag freely. Collection sheet chips and patches page filter
  are the same multi-select. Design unchanged.

## لوحة التاجر + دخول اجتماعي
- صفحة تاجر مستقلة #/merchant (نظرة عامة/بيانات/منتجات/طلبات)، والحساب صار للدخول والتصميم والطلبات بس.
- أزرار Google/Apple بـ Supabase OAuth جاهزة + مزامنة تاجر/منتجات/طلبات، والمحلي fallback.
- إصلاح فلتر اللوحة: نص الشريحة المختارة/البيضاء صار واضح.
