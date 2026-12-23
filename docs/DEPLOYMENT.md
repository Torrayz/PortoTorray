# Deployment and repository handoff

## Current release
- Project: `torrayz-editorial` (standalone Vercel project)
- Production alias: `https://torrayz-editorial.vercel.app`
- Project root: `/`
- Platform: Vercel / Next.js 16 / Node 22
- Source provided as a ZIP package; deployed directly from files, **not yet Git-connected**.
- The old `torrayz-studio.vercel.app` and `Torrayz/pemprogtugastri` remain unchanged.

## GitHub next step
The available GitHub integration in this ChatGPT environment cannot create repositories. Create a new **empty** GitHub repository `Torrayz/torrayz-editorial` (prefer public if this code is intended to serve as a portfolio), do not initialize with a README, then push the contents of this package to the `main` branch. Finally, connect that repository to the existing Vercel project and confirm the root directory `/`.

No destructive migration of the existing portfolio repository is necessary.

## Vercel env (publishable, safe for the browser)
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

Use Vercel Project Settings to configure those two values. Never use or expose a Supabase secret/service-role key.

Canonical links, the sitemap and share images use the production domain of the Vercel project that builds the site (`VERCEL_PROJECT_PRODUCTION_URL`, provided by Vercel). Outside Vercel they fall back to the address in `content/site.ts`.

## Content release checklist
1. Preview desktop & mobile on a real browser; confirm no unexpected horizontal scrolling.
2. Test all navigation links and project detail pages.
3. Test Contact submission once with a real inbox; keep test messages out of production records unless cleaned up intentionally.
4. Test admin login using an owner account; verify upload remains private.
5. Upload genuine certificates and publish only after reviewing titles/issuers/dates and any external verification URL.
6. Respect reduced motion; avoid unnecessary animations on low-power devices.
7. Open the home page on a real phone and a real laptop and check that the light moves smoothly; the preview environment used during development has no graphics card.

## Dedicated GitHub source
Source: https://github.com/Torrayz/PortoTorray (main). Root folder contains the Next.js App Router application. Use Git-integrated deployment or a reviewed source deployment. Never publish private Supabase keys.