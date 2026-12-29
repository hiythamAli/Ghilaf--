# Home facade — measured reference + state (Dec 29)

## Confirmed front (anzrout.com at 390x844)
Two stacked panels filling the viewport, no scroll (sh=844). Header 76px, minimal:
logo `anzrout` 22px/600 ls -0.44 at (24,24); right: Menu x230, Bag (0) x277, العربية x333, all 14px/20.
Panel 1: y76 h439, full-width button (`button.hcard`), bg cycles. Panel 2: y515 → 844, bg always #F5F5F7.
Panel 1 content: h1 44px/700 ls -1 (approx from pixels), sub 20px, blue pill (bg #0B57D0) 132x42 r21 15px.
Panel 2: same, pill "Shop patches".

## Panel-1 colour states (sampled pixels from /tmp/L-0*.png, copies in docs-notes/refs/)
0: #F5F5F7  (no cases visible)
1: #32445F  (navy)   — 1 case risen
2: #9F2C19  (red)    — 3 cases risen
3: #ECDED7  (blush)  — 4 cases risen
Transition .7s cubic-bezier(.45,0,.2,1); pill inverts to white bg / #14110F text on coloured states.
Panel 2 stays #F5F5F7 always (parent: must not be white).

## Case arrangement (measured rects, LTR original; bottoms aligned ≈621, clipped by card at 515)
x3 w156 h286 | x93 w131 h247 | x174 w127 h245 (+ cam overlay 122x84) | x248 w139 h250
No rotation (transform:none). "Fan" = overlapping widths, not tilt. Reveal progressively with state.

## Stickers panel (panel 2), measured rects, LTR
x-47 w187 | x27 w203 | x71 w146 | x133 w194 | x193 w161 | x237 w220 | x265 w188 | x-72 w182
tops 790..934, i.e. they hang below the fold; transparent PNG stickers, no cards/frames.

## Real stickers ready in repo
`src/assets/stickers/*.svg` — 30 Twemoji 15.0.3 SVGs (CC-BY 4.0, attribution required in footer/README).
Downloaded from cdn.jsdelivr.net/gh/jdecked/twemoji@15.0.3/assets/svg/<codepoint>.svg

## Phone picker (after "Shop Cases") — measured
Full-screen coloured bands stacked, each `div.lcol` 390x844 (a stacked full-screen section):
#1F3350 iPhone Duo / "Foldable, AED 218"; #8E1226 iPhone 18 / "Pro and Pro Max";
#B54D08 iPhone 17 / "Pro Max, Pro, 1..."; one more below.
Name block `div.lname` 27.3px/600 white at x20 (y143, y354 …), case image `div.lcase` 304x253 at x141,
plus 3 sticker imgs 70x72 / 63x69 / 43x51 scattered over it. Tap advances.

## Menu overlay (C-02, copy in docs-notes/refs/C-02.png)
Cream bg (#FDF3DF-ish), circular X button 48px top-right (x=331,y=24),
Search row: label "Search" 15px grey left, "Search" 15px bold right, 1px rule under (x24..366, y~127),
then big links 30px/600: Patches, Cases, Contact Us, About Us (line-height ~50),
then small links 15px/27: Shipping & Delivery, Returns & Refunds, FAQs, Contact Us, Privacy Policy,
Refund Policy, Shipping Policy, Terms of Service, My account. Left aligned, padding 24px.

## What is already built and pushed (289ed21)
Home = `.fd` grid (439fr/329fr), `.fd-card`, `.fd-pill`, rise animation `fd-rise`,
mood cycling every 2.4s in `src/pages/Home.tsx` (MOODS array — replace hexes with the sampled ones above),
`src/styles/home.css` (also holds `.nav-min` minimal header), NavHome rewritten to logo + القائمة/السلة/العربية.
Live: https://hiythamali.github.io/Ghilaf--/ (cache-bust `?v=<epoch>` before the hash).

## Next actions
1. MOODS hexes → #F5F5F7 / #32445F / #9F2C19 / #ECDED7; panel 2 → #F5F5F7 (CSS `--bg` on `.fd-card--patches`).
2. Cases: absolute positions per measured rects (mirror for RTL), progressive reveal per state.
3. Panel 2: replace PatchSVG with the 30 real sticker SVGs, scattered per measured rects; add CC-BY credit.
4. Rebuild ModelsPage as the phone picker (full-screen coloured bands + case photo + stickers + 27.3px name).
5. Rebuild the menu overlay to the C-02 spec.
6. Capture ours in the same 4 states, composite vs docs-notes/refs/L-0*.png, inspect, push, report.
