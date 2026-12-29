# Next (after 03a9db8)

Live: https://hiythamali.github.io/Ghilaf--/?v=...#/board

## Done and pushed
- Board (table): all 80 patches spread, free pan, mobile zoom 0.62 (~14 visible), CTA `كمّل على الكفر (n)` -> #/build
- Builder: strip `باتشاتك المختارة — اسحبها على الكفر` (from localStorage picked), touch drag onto any case,
  patches persist in the strip after placing, per-case items (`ci` on Item), placed patch is itself draggable.
- Home: patch pile gap 88px under the button (matches his f23), overflow-x hidden.

## Next
1. Patch sheet -> product-detail form like his f178: hero patch, category label (e.g. Football), title,
   price, `Details` / `Delivery and returns` accordions, `Add patch` button, bottom thumbnail strip.
   Today it is only a grid.
2. Cases list rows: his are shorter with bigger photos (f240). Measure and match.
3. Cart header: `CART` + `Return to shop`.
4. Fonts/sizes parity pass + animation smoothness measured against /tmp/vf frames.
5. Then a full side-by-side walk again (SBS beats: splash, home, cases, builder, sheet, cart).

## Refs
- his recording: /downloads/video-d96b629e.mp4, frames /tmp/vf/001..261.png
- scripts: scripts/walk.mjs (full walk), scripts/second4.mjs (picked strip + second case proof), scripts/keys2.mjs (splash/home/board)
- push recipe: see top of this repo's notes / GIT_SSH_COMMAND with ~/.ssh/ghilaf_deploy, then subtree split docs -> gh-pages
