# Design system

Researched 2026-12-31. **Jaiden chose Nuxt UI**, restyled to look and feel like SwiftUI ([UI-28](../decisions/interface.md#ui-28-nuxt-ui-made-to-feel-like-swiftui)).

The other glass kits found are mostly about bending light, or too small and new to rely on.

## The four samples

One chat made four ways, in [`ui-samples/`](../../ui-samples/README.md). All four are free to use and to sell with, and run with no internet.

| Sample | What it does well | What it costs |
|---|---|---|
| shadcn-vue, with AI Elements Vue | Easy to restyle. The parts we'd take from Pretty Wiki already use it. | Its search only matches plain text, so ours replaces the matching |
| From scratch | Cleanest and smallest | Every part is ours to maintain |
| Nuxt UI | Most complete chat and search parts | Largest file. The app has to show the answer buttons all the time, since Nuxt UI hides them until the mouse is over them, and pack the icons in, since it gets them from the internet. |
| Konsta UI | Closest to Apple's glass with no work | Made for phones, with no search palette. Its pop-up lacked keyboard and screen reader support, which had to be added. |

**What was checked:** all four pass 34 scripted checks, which press every part and scan for accessibility problems. The lowest text contrast is 5.95 to 1, and 7.42 to 1 in the high contrast themes.

**What wasn't:** the current version hasn't been seen in a real browser. No version has been seen in the darker themes, the simple look, 200% text or on a small screen, and Play hasn't been heard. An earlier version opened fine in a browser in the light theme.

## BuilderKit

The kit Jaiden likes is at builderkit.dev. It restyles Angular Material, has AI chat parts, and is sold with a license per developer. Fuse is its dashboard demo.

It is Angular only, so it is inspiration and nothing is copied from it. What stands out in the Fuse search: grouped results and category chips over a blurred page.

## Apple's guidelines used in the samples

- Glass is only for what floats over the content: the sidebar, header, ask box and search.
- It is used sparingly. Content sits plainly on the page.

None of Apple's artwork, icons or names are copied.
