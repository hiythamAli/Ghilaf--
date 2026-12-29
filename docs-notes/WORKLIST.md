# WORKLIST — state after push 1a3ae87 (live verified)

DONE + live-verified (screenshots /downloads/L-*.png):
- home cases title block + case row at block bottom + patches block
- builder: full-width tinted section incl. header, rounded bottom, colour card w/ name,
  smaller case, single dashed Add case, two-line "Stick your / story", state-aware hints,
  back pill + model name, frosted Add Patches over sticker peek, carousel bleeding off-screen,
  centred bag icon, fly-to-bag, synthesized friction sound on patch drop
- Which iPhone frosted grid (nav "All iPhones" on build route -> window event gh-which)
- full-screen black case viewer (expand button)
- patches board: near-black dotted canvas, pan/zoom, round buttons, 271 badge, cat bar + Case only/Done
- collection sheet from ☰ (categories + counts + two-handle price range + Done)
- patch detail sheet (sh-*) with arrows/dots/Details/Add patch/thumb strip
- model list: 4 rows Duo/18/17/16, navy header

STILL OPEN:
1. Sound on drag + rotate (only drop has sound). Add soft ticks in Build.tsx move/rot handlers (throttled).
2. Cart: G Pay visual button (his cart has CHECK OUT + G Pay), cart title "CART", note field styling.
3. Transitions pass: page-level cross-fade/slide on route change; check reduced-motion.
4. Builder: his tray shows 3 patches with X badges under the stage when picking (bld2-trayover) — verify against image-42ea6594.
5. Verify hint lines/microcopy against his exact English.

Push recipe: docs-notes/NEXT.md. Always verify live CSS hash == dist/assets/index-*.css before screenshots.
