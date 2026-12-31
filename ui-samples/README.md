# UI samples

One offline chat made four ways, to compare design systems. **This is not the app,** and the app shouldn't grow out of it. Jaiden chose Nuxt UI ([UI-28](../docs/decisions/interface.md#ui-28-nuxt-ui-made-to-feel-like-swiftui)). The comparison is in [Design system](../docs/interface/design-system.md).

| Name | Made with |
|---|---|
| `own` | Nothing ready-made |
| `shadcn` | shadcn-vue and AI Elements Vue |
| `nuxt` | Nuxt UI |
| `konsta` | Konsta UI |

Each has an ongoing chat with sources, quick replies, copy, play, Command K search, six themes and the simple look. The answers are scripted. There is no AI model behind them.

```sh
npm ci --ignore-scripts
SAMPLE=nuxt npm run dev        # then open /nuxt.html
npm run build                  # all four, each as one file in dist/
npm test                       # after a build
```

`src/shared` holds what all four use: the content, chat, search, speech and themes. Keep TypeScript on 5.x, because Vue's compiler can't use 7 yet.

## Third-party code

| What | Where | License |
|---|---|---|
| AI Elements Vue | `vendor/ai` | Apache 2.0, [notice](vendor/LICENSE-ai-elements-vue) and [full text](licenses/apache-2.0.txt) |
| shadcn-vue | `vendor/ui`, `vendor/lib` | [MIT](licenses/shadcn-vue-mit.txt) |
| Geist font | `src/shared/geist.woff2` | [SIL Open Font License 1.1](licenses/geist-font-ofl.txt) |
| Lucide icons | `src/nuxt/icons.json` | [ISC, partly MIT](licenses/lucide-icons-isc.txt) |
