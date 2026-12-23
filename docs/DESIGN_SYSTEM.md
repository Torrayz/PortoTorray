# Design system

The site is a neutral studio. Colour only comes from the projects.

- **Colour.** White, ink `#111212` and studio grey `#b9bcbc`. Each project has one `field` colour and matching text colour in `looks` (`lib/projects.ts`), taken from its own product or interface. Do not add a site-wide accent.
- **Type.** Archivo, one variable file served locally. Hierarchy comes from size and weight. No italics, second typeface or coloured words in headings.
- **Layout.** Full-bleed fields that touch each other, with square corners and no cards, shadows or borders around content. Lists are ruled rows.
- **Images.** Real captures and photos only. A project without an interface shows how it works, as `RequestFlow` does for OpenCode + AgentRouter.
- **Motion.** One short entrance in the hero and a small lift on project hover. Both are off under reduced motion. Nothing waits for scrolling to appear.
- **Copy.** Indonesian throughout, except the professional role and technical terms. No section numbers or small uppercase labels.

## Adding a project
1. Add it to `projects` in `lib/projects.ts`.
2. Put a 1920px-wide capture in `public/work/<slug>.webp`.
3. Add its `field`, `ink` and image to `looks`. Check that text on the field has at least 4.5:1 contrast.
4. To feature it on the homepage, add it to `featured` in `app/page.tsx`.

Keep user identities, certificates and performance metrics tied to verified records.
