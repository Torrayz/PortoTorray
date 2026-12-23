# Design system

The home page has one idea: a single application in 3D that comes apart into four layers as the visitor scrolls. Everything around it stays calm.

- **The object.** `lib/stack-scene.ts` builds it in code with three.js, so there is no model file to download. `POSES` holds the layer heights, camera and rotation for each stage; `StackCanvas` maps the scroll position to a stage and tints the page.
- **Text for the layers.** Edit `expertise` in `content/profile.ts`. The order is top to bottom: interface, AI, data, server.
- **Colour.** Three dark themes (`malam`, `hutan`, `anggur`) and one light (`terang`), chosen from the nav and remembered in the browser. Page colours are in `app/globals.css`; tints and lights for the 3D story are in `lib/themes.ts` under the same ids. Change `DEFAULT_THEME` there to pick what new visitors see. `?tema=hutan` opens a page in a given theme. Projects keep their own `field` colour from `looks`.
- **Type.** Funnel Display for headings, Funnel Sans for text, both through `next/font`.
- **Motion.** Movement follows scrolling or the pointer. The only automatic entrance is the hero: the layers land, the headline rises. Lenis eases wheel scrolling; touch scrolling stays native.
- **Reduced motion and fallback.** With reduced motion the object changes pose without easing or idle movement. If WebGL is missing, `public/stack.webp` is shown instead.
- **Copy.** Indonesian, written for clients first. No section numbers or small uppercase labels.

## Projects
No project is featured: the home list and `/projects` give each one the same space.

1. Edit `projects` in `lib/projects.ts` to add, remove or reorder.
2. Put a 1920px-wide capture in `public/work/<slug>.webp`.
3. Add its `field`, `ink` and image to `looks`. Check that text on the field has at least 4.5:1 contrast.

Keep user identities, certificates and performance metrics tied to verified records.
