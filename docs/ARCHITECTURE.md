# Architecture

Vite serves the root HTML entry during development. The browser loads the stylesheet and JavaScript module referenced by the page. The HTML owns the canvas element. Browser-side JavaScript will draw into it as the study grows.

The first study will keep exposure math independent of Canvas and interface code. Incident intensity is nonnegative. Each material transmits a fraction between zero and one, and overlapping fractions multiply. Exposure is transmitted intensity times duration. Future passes will add their linear exposure before development.

The planned first response curve is `B = 255 × exp(-k × E)`, where `E` is exposure and `k` is sensitivity. Larger exposure produces darker paper for positive sensitivity. Clamp brightness for display. This curve is an artistic approximation of photographic development. Future optical softness should operate on transmission or irradiance before this curve is applied.

Even illumination gives every pixel the same incident intensity. Point illumination uses normalized inverse-square distance falloff from a fixed height of 240 canvas units. The intensity control sets the peak on the paper directly beneath the source. This approximation models distance falloff before material transmission and development.

For a point light, raise a material by elevation `e` and project its footprint away from the point directly beneath the source by the scale factor `height / (height - e)`. Projected geometry drives transmission. Pointer selection uses the material footprint. Even illumination retains contact geometry.

A nonzero source radius approximates a disk using nine equally weighted samples in Standard mode or 32 in Fine mode. Fine distributes opposite sample pairs across equal-area bands for more levels of partial exposure. Each sample projects the materials separately. The renderer sums their linear exposures before applying the paper response. The finite sample count can produce bands at wide, high-contrast shadow edges.

The current composition preview and accumulated sheet use separate floating-point exposure buffers. Adding a pass adds each preview pixel's exposure to its counterpart on the sheet. Developing reads the accumulated buffer. Clearing the sheet zeros that buffer while preserving the current composition.

Undo restores a snapshot of the accumulated buffer from before the last pass. Each snapshot uses 3 MiB at the current canvas size. In the developed view, sensitivity scales exposure before the exponential paper response. Contrast adjusts the resulting brightness around mid-gray while preserving black and white. Both controls redraw from the stored exposure buffer.

Each recorded pass also stores its source settings, material geometry, and duration. Rendering prepares the light samples, projected materials, and rotation constants before the pixel loop. The 2× PNG export evaluates exposure at half-unit intervals in the same scene coordinates, applies the current development settings, and encodes the offscreen canvas as a PNG.

IndexedDB stores a single versioned study per browser origin. It records editable material and light settings, the recorded pass descriptions, development settings, and the active view. Loading replays the recorded passes to rebuild cumulative exposure and undo snapshots.
