# The look, and where its numbers come from

The app's glass, light and movement follow iOS. Jaiden asked for it to match real samples, and to be told where a source couldn't be found. Measured 2026-12-31.

The values are in [`app/src/styles/depth.css`](../../app/src/styles/depth.css), each marked `[A]`, `[M]` or `[?]`, and in [`app/src/press.ts`](../../app/src/press.ts).

| Mark | Where it's from |
|---|---|
| `[A]` | Measured by pixel from Apple's own screenshots: the Color, Materials and Sidebars pages of the Human Interface Guidelines, and "Adopting Liquid Glass". A 44-point button was the ruler, so the scale is inferred. |
| `[M]` | Measured on iOS by other people: pull request 1822 of the `haze` project, from an iOS 27 simulator |
| `[?]` | Not found anywhere, so chosen here |

## What was measured

- **Light glass on white:** the outline is 27% dark at the sides and 6% at the top and bottom. A bright band about 2.5 points wide runs along the top and bottom edges. The fill is slightly gray, and clears to white at the bottom.
- **Dark glass on black:** the fill is about 10% white, with a brighter line at the top and bottom and darker sides.
- **Header:** the tint, blur and single bottom line match two Messages screenshots from Jaiden.
- **Sidebar:** edge to edge, with a soft shadow, as on iPad.

## What was chosen here

- **The press.** Real iOS glass swells when touched. Jaiden wants it to sink instead ([UI-29](../decisions/interface.md#ui-29-everything-you-can-press-glows-and-sinks)), so its depth, tilt and spring are our own. The spring uses Apple's published formulas.
- **The glow.** It has the shape of the one in Konsta UI, and is fainter.
- **The light on a tilted button.** The face brightens or dims as it turns, and the shadow under it tightens as it sinks.
- **Shadows in the dark.** They can't be seen in Apple's pictures.

Apple's design kit for Figma and Sketch holds exact numbers. Its license is reported to allow only mock-ups for Apple's platforms, so it wasn't opened. None of Apple's artwork, icons or names are copied.
