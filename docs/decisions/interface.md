# Interface decisions

What Claude added on top of these is in [proposals.md](../proposals.md#interface).

## UI-1 Anybody can use it

From Jaiden, who knows how it works, to someone who has never seen it and needs help.

- **Basis:** Jaiden's idea

> "Maybe it's going to be some random old lady who finds it in a post-apocalyptic scenario and realizes that she can use it to answer questions that'll help keep her alive. It just needs to be something that a person can use."

## UI-2 A web app on the deck's own screen

It runs in a browser on the built-in screen, with the built-in keyboard, full screen all the time.

- **Basis:** Jaiden's idea

## UI-3 Vue, not Angular

Jaiden is most comfortable debugging Vue.

- **Basis:** Jaiden's idea

## UI-4 A sidebar, and an ask box that is ready

A useful sidebar like the ones in Jaiden's other apps, plus a box to ask the AI something right away.

- **Basis:** Jaiden's idea

> "it should be easy to just jump right in and ask the LLM something."

## UI-5 Automatic model choosing

Some form of automatic model choosing. The details weren't discussed.

- **Basis:** Jaiden's idea, put loosely

> "perhaps we should build in some like automatic model choosing as well"

## UI-6 It can make diagrams

Jaiden leaned toward drawing them as web graphics instead of using an image model. That is a leaning, not a firm choice.

- **Basis:** Jaiden's idea

> "diagrams and stuff like that would be useful. Although those can also be generated in a web format, which may actually be more predictable than an image model."

## UI-7 Answers show their sources

- **Basis:** a yes to a suggestion

> "it should definitely show sources."

## UI-8 As few words as possible

No explainer text and no filler copy.

- **Basis:** Jaiden's idea

> "I want the UI to be not super wordy because [...] UIs made by LLMs tend to be like full of explainer text and all kinds of other copy. [...] So I want to keep it minimal."

## UI-9 Apple's way of designing, not its special effects

Simplicity and cleanliness come first, following the ideas behind SwiftUI and Liquid Glass. Refined semi-opaque glass on parts such as headers is welcome. Bending light is not the point. The ChatGPT and Claude iPhone apps are the examples Jaiden named.

- **Basis:** Jaiden's idea

> "what I'm most focused on is really just the entire design philosophy [...] It really encourages simplicity, and cleanliness, and that's what I'm after more specifically."

## UI-10 A simple look that turns itself on

Without gradients or see-through parts, used automatically when the computer can't spare the graphics power.

- **Basis:** a yes to a suggestion, made automatic by Jaiden

> "let's support both and automatically apply the simplified version"

## UI-11 A dashboard mixed with a modern wiki

The whole app should look modern and nice.

- **Basis:** Jaiden's idea

> "this dashboard mixed with a like a modern wiki [...] is the style that I'm going for here."

## UI-12 A dynamic search

Varied, modern looking and opened with Command K. It takes inspiration from the search in the Fuse demo of BuilderKit, and from BuilderKit's AI chat parts, without copying them. See [Design system](../interface/design-system.md#builderkit).

- **Basis:** Jaiden's idea

> "well, not completely rip off the styles, but like be inspired by them. [...] Such as the dynamicness of the search."

## UI-13 People can read the whole library themselves

Everything in it can be browsed without asking the AI.

- **Basis:** a yes to a suggestion ("100%")

## UI-14 A graph of linked pages

In the style of Obsidian, showing what's around the open article, one or two steps out. Not the whole library at once.

- **Basis:** Jaiden's idea

## UI-15 One search, and shelves

Search everything at once, or pick a shelf.

- **Basis:** Jaiden's choice when asked which

> "both."

## UI-16 Favorites with folders, and past chats

- **Basis:** a yes to a suggestion. Folders were Jaiden's idea.

> "we don't want to get in the user's way by not letting them do stuff like that."

## UI-17 Several people can share it

A dropdown in the sidebar or header switches between people, the way team apps switch between workspaces.

- **Basis:** a yes to a suggestion. The dropdown was Jaiden's idea.

## UI-18 A profile can be open or use a PIN

- **Basis:** Jaiden's choice when asked which

> "Both configurable."

## UI-19 Device health in a footer

Battery and storage, in a bar along the bottom like the one in VS Code.

- **Basis:** Jaiden's idea, in place of a suggested header

## UI-20 Six themes

Light ("really bright"), sepia, dark, OLED ("really dark"), high contrast light and high contrast dark.

The contrast each one should meet is [a proposal](../proposals.md#p-12-accessibility-rules).

- **Basis:** Jaiden's idea

## UI-21 A terminal for advanced users

Someone advanced can find and open a terminal on the computer.

- **Basis:** Jaiden's idea

## UI-22 Quick starts on the home screen

Under the ask box, for things like water, first aid and food.

- **Basis:** a yes to a suggestion

> "Yes. Definitely. All of those things."

## UI-23 Accessibility is a main focus

Color use in particular needs care.

- **Basis:** Jaiden's idea

> "we have no idea what abilities or inabilities the person who finds this device and needs it in order to help them stay alive or keep their loved ones alive will have."

## UI-24 First aid is a white cross on green

Always with the words "First aid" beside it, so it doesn't depend on color. Jaiden first asked for a red cross. Its use is legally restricted, so it isn't used anywhere.

- **Basis:** a yes to a suggestion ("Yeah, that works.")

## UI-25 Voice input is shelved

It comes back when Jaiden says so. It isn't tied to a first version or any other milestone, so don't raise it. Reading an answer aloud is separate, see UI-26.

- **Basis:** Jaiden's idea

> "we'll revisit it once I feel like I found my footing a little bit more."

## UI-26 Quick replies, copy and play under the newest answer

Asked for as part of the working samples: answers to tap, a copy button, and a play button that reads the answer aloud.

- **Basis:** Jaiden's idea

## UI-27 If we make a design system, it is its own project

Jaiden is open to making one and hasn't decided to.

- **Basis:** Jaiden's words

> "if we do make one, [...] I would probably commit to that as its own project too."

## UI-28 Nuxt UI, made to feel like SwiftUI

The app is built on Nuxt UI. A very detailed pass then makes all of it look and feel like a modern SwiftUI interface: light and shadow next to borders for depth, gradients, transparency, and a subtle dip when something is touched.

**Our reading, not Jaiden's words:** the screen [has no touch](hardware.md#hw-10-a-matte-screen-in-the-lid-without-touch), so the dip also answers a click or a key press. The [simple look](#ui-10-a-simple-look-that-turns-itself-on) and reduced motion still apply.

- **Basis:** Jaiden's choice among four samples. Claude had suggested shadcn-vue.

> "NuxtUI is def the strongest starting point here. We'll integrate a very detailed pass to get the entire thing looking and feeling just like modern SwiftUI interfaces. They do some cool things with border-adjacent light and shadow that give elements a lot of depth, especially when paired with gradients, transparencies, and effects on the elements when they're touched like a subtle dip as if they go inside the screen from the impact of the touch"

## UI-29 Everything you can press glows and sinks

Every interactive item gets both by default, menu items included, so nobody has to ask for it part by part.

- **Glow:** a soft light under the pointer or finger. It stays on that item and off the rest of the menu, and clears when the finger lifts.
- **Sink:** a press pushes the item into the screen, away from the person, and never out toward them. The bounce is a real spring, so pressing the left edge feels different from pressing the right.

**Links made of words are the exception.** Breadcrumbs and links in an article change to the link color with an underline and sink a little. They get no glow and no gray behind them.

How strong each one is was settled with the rest of the look ([UI-30](#ui-30-the-look-is-approved)).

**Our reading, not Jaiden's words:** text boxes glow but don't sink, so the cursor stays still. The [simple look](#ui-10-a-simple-look-that-turns-itself-on) and reduced motion still apply.

- **Basis:** Jaiden's idea

> "The glow and bounce should apply to menu items since they're interactive. Let's make this a quality of interactive items going forward so I don't have to keep specifying in the future"

> "If it were real, it wouldn't push back against the force of my finger, it would sink into the screen"

> "LEt's take that hover gray off of it but leave what you did for the colors otherwise. Same for any link"

## UI-30 The look is approved

The app is built with the look of the last samples page. Its parts are UI-31 to UI-35, and where the numbers come from is in [The look](../interface/look.md).

- **Basis:** a yes to a suggestion. Asked "Should I build the app with the look on Chat samples?", Jaiden answered "Build it".

## UI-31 Light behaves as it would on a real surface

Nothing pressed looks dented. Light and shadow fit the angle a part is tilted to. A place to type inside a floating panel is flat and muted, while the panel keeps its depth.

- **Basis:** Jaiden's idea

> "we need to mimic the true behavior of light more convincingly"

> "fields within a 3D container should not also be 3D. Instead they should receive a muted sort of color treatment so that they're still recognizeable as input fields."

## UI-32 One padding everywhere

The gap between the ask box's edge and its send button sets the gap in menus, search, the footer and the home buttons. Buttons with words get more room. An icon on a color sits in a circle.

- **Basis:** Jaiden's idea

> "Paddings used need to match the padding between the Ask anything field's outer edge and send button."

## UI-33 The header

Half see-through like the header in iOS Messages. The way here as breadcrumbs, ending in the page's title in bold. Search in the middle, and wide. A sun or moon for the themes. The search shortcut fits the computer's own keyboard.

- **Basis:** Jaiden's idea

> "we should have breadcrumbs inside the global header leading up to the page title, emboldened"

## UI-34 Library cards catch light softly

Much less than buttons do. They sit in the middle of the Library page, top to bottom.

- **Basis:** Jaiden's idea, toned down after seeing it

> "Let's make the 3d effects we added to the cards more subtle. It's too strong and is just jarring."

## UI-35 Each shelf's page fits what is on it

A page that is only a list of links isn't enough. What fits has to come from the real files.

- **Basis:** Jaiden's idea

> "I would expect it to be more dynamic based on what we have in the library, but I understand you can't do that too well without actually having said library to dissect"
