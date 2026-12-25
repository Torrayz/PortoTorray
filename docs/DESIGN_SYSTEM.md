# Design system: Berkas

The site has one idea: **light passes through the things Torrayz builds.** A beam goes through glass letters, screens throw their colours on a floor, requests travel as rays, and every page ends where red, green and blue light add up to white. Everything else (type, layout, colour) stays quiet so the light can speak.

The signature interaction: **the visitor's pointer is the lamp.** Moving it turns the light in the opening, in the project hall and on every case page.

## Where the light lives

| Part | Files | What it does |
| --- | --- | --- |
| Glass word and four skills | `components/Film`, `lib/light/{stage,scenes,renderer,transport,camera,glyphs,gl}.ts` | Traces light through the letters of TORRAYZ in WebGL2, with a different refraction for every wavelength. `scenes.ts` holds the camera and lamp for the word and for O, A, Y and Z. The text of a skill appears as the camera arrives: what it is, three things it means in practice, the tools, and the projects that share those tools (`lib/skills.ts`). |
| Portrait | `components/Portrait`, `lib/light/caustic.ts` | Scattered light gathers into the real photograph while the page scrolls, between who this is and what they do. The last state is the untouched photo. |
| Project hall | `components/Hall`, `lib/light/{room,wall}.ts` | A dark room. Children are ordinary HTML in a 3D scene; WebGL works out the light they throw through haze onto the floor. Used by `Gallery`, `Opening` and `NextProject`. On the project wall the label hangs above its pane, so three screens are in sight at once (`lib/gallery.ts`). |
| Ray diagrams | `components/Path` | Steps as sheets of glass. What a step turns away leaves the beam as an orange ray. CSS only. |
| Spectra | `components/{Spectrum,Strip,Index,Pane}`, `lib/spectrum.ts` | Every technology is one line. Red is what visitors see, violet is AI. On the home page the band can be played: the line nearest to the pointer or finger lights up and names itself. |
| Closing | `components/{Closing,Sheets}` | Three sheets of light slide together into white paper with the contact form. The edge keeps the red, orange and yellow a prism shows between dark and light. |
| Navigation | `components/{Nav,NavSheets}`, `lib/light/lens.ts` | A sheet of glass that stays on screen. Its rim shines where the lamp is, and in Chromium it really bends the page underneath, blue more than red; other browsers blur it. The spectrum on the lower edge marks the current page, or the current part of the home page. Every link unfolds a second sheet with what is behind it: four skills, all projects, the facts about the owner. On phones one menu holds the whole site, and the bar leaves while the visitor reads down. |

Rendering stops as soon as nothing moves, so a page at rest costs nothing. While things move, every frame builds on the one before. How long old light stays is set in seconds, not in frames, and light that has moved on is replaced at once, so slow devices show no trails (`stage.ts`, `moved` in `renderer.ts`).

Text over the light stays readable because every scene has a `shade` in `scenes.ts`: past a soft edge the light drops to a few percent. Where a strong beam heads for the text (`over`), the shade follows the paragraph, which `Film` measures on the page. The gap between the letters grows with the width of the screen, so neighbours never look in from the side.

## Tokens
All in `app/globals.css`.

- **Colour.** `--black` and `--text` carry the site, `--soft` and `--faint` are for secondary text, `--paper` and `--ink` only appear in the closing. There is no accent colour: every other colour is light, computed from a wavelength or taken from a screenshot. Buttons show the spectrum on hover.
- **Type.** One variable family, TikTok Sans. The wide light cut (`.giant`, `.t1`, `.t2`) is the voice; running text stays at normal width. `lib/type.ts` knows the letter widths, so a project name fills its line without running over.
- **Space.** `--edge`, `--gap` and `--section` scale with the screen. Pages are dense on purpose: a screen should answer a question (who, what, with which tools, where to see it), not only announce one. A scene that holds still takes little more than one screen of scrolling.
- **Clicks.** Decoration drawn with `::before` or `::after` never takes a click, because it often reaches over its neighbours. A link that covers a whole entry switches this back on, as in `Archive.module.css`.
- **Motion.** `--out` for things that arrive, `--in-out` for things that travel. Movement follows the scroll or the pointer; nothing loops.

Rules that keep it from looking like a template: no cards, no rounded boxes, no labels above headings, no section numbers, no gradient text. Text always has at least 4.5:1 contrast; a line's colour is lightened before it is used for words.

## Projects
All project content is in `lib/projects.ts`. No project is featured; the order in the file is the order on the site.

1. Copy an entry, change the text. `stack` draws the spectrum, `path` draws the diagram, `stops` marks what a step refuses.
2. Save a capture about 1920 px wide as `public/work/<slug>.webp` and put its real size in `shot(...)`. Without an image the spectrum takes its place.
3. A technology that is not in `lib/spectrum.ts` still gets a line. Add it there to choose its region or a logo.
4. Run `npm test`.

Text about the owner is in `content/profile.ts`: the four skills with `does` and `tools`, the experience, and the `facts` that the navigation and /about show. Keep identities, certificates and numbers tied to verified records.

## Fallbacks
- **Reduced motion:** no camera walk, no page transition, no moving light. The opening shows still images and every section is in its final state. The opening and the hall follow the setting while the page is open.
- **No WebGL2 or a slow device:** `Film` lowers its resolution three times, then switches to the stills in `public/cahaya/`. The hall keeps working in CSS 3D with a blurred copy of each screenshot as light. A device that was too slow once is remembered for the rest of the visit, so it does not have to try again on every page (`Strain` and `visit` in `lib/light/motion.ts`).
- **Small and touch screens:** the hall becomes a row to swipe, diagrams run downwards, and the word breaks into TOR and RAYZ.
- **No JavaScript:** all text, images and links are there; the contact form needs JavaScript.

The navigation gets its transition name only while pages change (`globals.css`). A permanent `view-transition-name` would keep `backdrop-filter` from seeing the page.

Checked in Chromium, Firefox and WebKit. Nothing depends on blending moving elements, which WebKit does not do everywhere: colours that must add up are added in a canvas or in one background.

`?cahaya=paksa` keeps the live light on without a graphics card. It is meant for tests and for making new stills.

The media query for the hall is written in `Hall.tsx`, `Hall.module.css`, `Gallery.module.css` and `Opening.module.css`. `npm test` checks that they match.

## Copy
Indonesian, written for clients first. Plain verbs, sentence case. Say what something does, and say so when it is unfinished.
