# Learning log

## v02 · Swing Exposure

Each material can sweep about its local left edge during a pass. The renderer shares the exposure interval among sampled poses. Verified pivot geometry, partial exposure within the path, full dose outside it, and a 90° loop sweep in Chrome whose developed print matched its settled preview.

## v02 · Contact / Lift

Scatter proofs now pairs a torn translucent fragment with six seeded arrangements. The fragment's contour and fiber density travel with it. In Chrome, six distinct proofs rendered, a pinned proof survived regeneration, and loading the saved study reproduced the proof sheet pixel for pixel.

The material tray starts with a raised open loop and a perforated contact sheet. Seeded scatter rearranges their positions and angles. Warm fiber paper uses a warm highlight base, a lifted black floor, fine grain, and directional tooth fixed to sheet coordinates. These are visual approximations. Neutral smooth reproduces the original grayscale response for older studies.

## Week 1, Session 1

- Verified Node.js, npm, and Git in PowerShell.
- Introduced the roles of HTML, CSS, browser JavaScript, Canvas, and the Vite development server.
- Confirmed that the author could open the blank First Light canvas through Vite using the PowerShell `npm.cmd` launcher.
- Drew the first rectangle with Canvas 2D. The first attempt had an unquoted hex color, which caused a JavaScript syntax error. After the code was corrected, the old local address was unreachable. A fresh Vite server returned the corrected code, and the author confirmed the rectangle appeared.
- Confirmed both rectangles were visible and predicted the correct brightness order for the four transmission regions. Implemented the first paper response curve and verified its outputs with Vitest.
- Wired the response curve into Canvas. Verified the four drawing commands against their expected coordinates and grayscale values.
- Replaced fixed region drawing with per-pixel exposure and ImageData. Verified all 393,216 pixels against the original four-region composition.
- Added live exposure-time previews. Verified the starting tones, white paper at zero time, and darker tones at double the initial time.

## V.002 · The Optical Playground

- Added selection and dragging through Pointer Events. Verified scaled-canvas coordinates, overlap selection, exposure updates, edge limits, and deselection with simulated pointer events.
- Added scaling and rotation for the selected material. Verified that the selection outline and exposure use the transformed shape and that rotated materials stay within the paper during a drag.
- Added per-material transmission controls. Verified that opaque material blocks all exposure under it, fully transparent material passes the light through, and switching selection restores each material's value.
- Added even and point illumination with adjustable intensity and point-source position. Verified the original tones in even mode, radial falloff, movement of peak exposure, and white paper at zero intensity.
- Added per-material elevation. Verified that the point light shifts and enlarges raised shadows while selection stays on the material footprint, and that even illumination retains contact geometry.
- Added adjustable source radius and sampled soft shadows. Verified partial exposure at raised shadow edges and a crisp edge for contact materials.

## V.003 · The Digital Darkroom

- Added cumulative exposure passes and a separate developed view. Verified two passes with a material moved between them, the resulting linear exposure sums, and clearing the sheet.
- Added per-pass undo and live sensitivity and contrast controls. Verified undo with unequal passes and restyling the developed sheet from its stored exposure.

## V.004 · The Creative Instrument

- Added keyboard selection and movement. Verified one-unit nudges, ten-unit Shift nudges, and deselection with simulated keys.
- Added 2× PNG export by replaying the stored exposure passes at double resolution. Verified output dimensions, grayscale samples, and export after undo with a simulated Canvas download.
- Added one IndexedDB save slot for First Light. A simulated save/load restored a two-pass developed sheet pixel for pixel and preserved undo.
- Prepared projected material geometry outside the pixel loop. Checked that prepared and direct hit tests agree on a rotated rectangle.
- Added Standard and Fine shadow sampling. Verified that the 32-sample pattern preserves total source intensity and produces more partial-light levels across a raised shadow edge.

## V.005 · Public Release

- Verified a two-pass study in Chrome with a temporary profile. Closed and reopened Chrome, compared grayscale samples from the restored study, undid a pass, and checked the downloaded PNG signature and 1536 × 1024 dimensions.
- Checked the layout at 320 CSS pixels in Chrome. Verified that a burst of ten light-position changes produced one preview draw and that adding a pass captured pending input immediately. One headless Fine-mode check took about 122 ms from the input burst to the next frame.
- Reduced interactive Fine previews to one exposure sample per 2 × 2 pixel block and restored full detail after input settled. A headless Chrome check produced the first preview in about 40 ms and verified that a pass added during the preview matched the full-resolution frame pixel for pixel.
- Exercise for review: run the local server, inspect the canvas in browser developer tools, and change its HTML width. Compare how changing the HTML width and changing its CSS width affect the canvas.
- Open question: how do canvas pixel dimensions differ from its size on the page?

## Curling a perforated sheet

The left edge stays at the selected elevation. Height rises with the square of the distance across the sheet, so at its midpoint the sheet has gained one quarter of the requested lift. Each source sample projects the holes from its own angle. With a broad source those projections separate at the raised edge and the holes soften. This models a chosen curve in the sheet and omits stretching and material stiffness.

## Generating a finished print

Each click draws a fresh browser-generated seed. A seeded sequence chooses the sheet and exposure recipe. One larger piece starts near the middle so sparse compositions still leave a mark. Smaller pieces can cross the paper edge. The generator uses the same exposure and development routines as the manual darkroom.

## Object edges and contact

The new specimens carry a grayscale map of intercepted light. For example, light passes between a feather's barbs and through its thinner vane, while its shaft blocks more light. The renderer interpolates neighboring mask samples before exposure. With a broad lamp, lifting the object widens its penumbra. A key against the paper retains a much tighter outline.
