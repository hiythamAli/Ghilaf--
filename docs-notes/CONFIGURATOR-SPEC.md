# Flow from the user's own recording (video-d96b629e.mp4, 430x960, 130s, 2fps frames in /tmp/vf)

Timeline (seconds ≈ frame/2):
0-4   home facade (two panels, case row peeking, blue pills)
5-7   brand splash: giant pink "A" centred on white, holds ~2s
7-9   home again; panel 1 colour cycles white -> grey -> navy -> red -> orange -> blush -> white (≈1.2s per state)
10-12 scrolls down: panel 2 is a real section (not fixed) with big die-cut stickers arranged around text
12-24 PATCHES page (#/patches): lavender bg, round buttons top-right (search, +, close),
      title "Patches" ~40px, sub "Pull to zoom around, pinch to zoom out. Tap a patch to see it.",
      promo sticker with a green count badge, sticky bottom bar: "All" pill + "No patches yet. AED 0" + "Done"
      grid of real sticker products, scrolls; category filter row (All, Football, ...)
24-30 tap sticker -> bottom sheet: big sticker image, "• Football" category, name, price "AED 33",
      description, Details, Delivery and returns, black "Add patch" button with price
30-58 repeat for other patches (heart, balloon, donut, clubs...), sheet closes with X
58-60 full-screen DARK SEARCH: black bg, "Search" heading, letter grid (Arabic alphabet),
      categorised patch grid, sticky category chips, results appear as you type
60-62 back to "Stick your story" configurator: single case on light bg, title "Stick your story",
      "Add Patches" pill, patches placed on the case; tap patch -> dark picker overlay; placed patches
      can be moved / scaled on the case; count and price update in the bottom bar
82-107 case colour carousel: horizontal swipe between colourways, big case render per slide
107-118 add to cart -> cream menu sheet; CART page; "YOU MAY ALSO LIKE" carousel; checkout
118-130 end

## Configurator behaviour to implement
- Tap a patch in the picker: it drops onto the case at the tapped position, selected state with a ring.
- Drag to move; pinch/two-finger or a corner handle to scale/rotate; X or trash to remove.
- Multiple patches per case, z-order by add order.
- Bottom bar shows live count and total price (case + patches).
- Case colour carousel: swipe left/right, snap per slide, dot/arrow affordance.
- Picker overlay: dark full screen, search field, category chips, thumbnail grid, tap = add.
