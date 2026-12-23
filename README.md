# PortoTorray / TORRAYZ

Portfolio of **Tri Puji Antoro (Torrayz)**, Full-Stack & AI Application Engineer. The site is built around light: it passes through glass letters, falls from project screens onto a floor, and adds up to white at the end of every page. The visitor's pointer is the lamp. See [Design system](docs/DESIGN_SYSTEM.md).

![The word TORRAYZ in glass; seven beams pass through it and the letter A splits one into a spectrum](app/opengraph-image.jpg)

## Stack
Next.js 16 App Router, React 19 with view transitions, TypeScript, CSS Modules, WebGL2 without a 3D library, Lenis for eased scrolling, Supabase PostgreSQL/Auth/Storage, GitHub public REST API.

## Local
Requires Node 22.

```bash
npm install
cp .env.example .env.local # Set ONLY publishable project values
npm run dev
npm run test
npm run typecheck
npm run build
```

## Supabase
Existing project: `torray-workspace` (`ndusjwlcvdovdjmivxkj`). The existing `portfolio_inquiries` contact table and `app_memberships` role `TORRAYZ_STUDIO` are reused. The new SQL migration in `supabase/credentials.sql` adds `portfolio_credentials` and a **private** Storage bucket `torrayz-private-credentials` with owner-only upload/view/delete policies. Never place secret/service-role keys in a `NEXT_PUBLIC_` variable.

Owner dashboard: `/admin` (no registration button), login with a Supabase account already assigned the `TORRAYZ_STUDIO` owner/admin role. Upload a JPG/PNG/WEBP/PDF up to 6MB, fill in title/issuer, and choose draft/published. Publishing requires either an uploaded proof file or an HTTPS verification URL, enforced by database constraint. Original proof documents remain private even when metadata is published. The public credentials page never automatically exposes an uploaded file.

Contact sends messages to `/api/contact`, which validates payload, origin, honeypot and elapsed time; the database also applies per-email rate limits. There is no automatic mail notification.

## GitHub
`/api/github` returns up to 100 public repositories owned by `Torrayz` via GitHub's unauthenticated API. Private repos are not included.

## Deployment
New standalone Vercel project, root directory `/`. Existing `Torrayz/pemprogtugastri` repo and `torrayz-studio.vercel.app` are untouched. Dedicated source repository: `Torrayz/PortoTorray` (branch `main`). This was created by the user. The existing `torrayz-editorial.vercel.app` project may be linked to this repository without modifying any prior portfolio repository.

## Content & accuracy
- The portfolio role matches the [GitHub profile](https://github.com/Torrayz). The OpenCode + AgentRouter case study describes the [local proxy](https://github.com/Torrayz/opencode-agentrouter/blob/HEAD/proxy.mjs) and follows the project's [verification notes](https://github.com/Torrayz/opencode-agentrouter/blob/HEAD/VERIFICATION.md) for pending Windows checks.
- The portrait is the owner's real photo, not a synthetic one.
- Education, location and professional role are user-supplied; degree/tenure/cert dates are not invented.
- TOEFL/BNSP/programming are **categories only** until the owner uploads and publishes evidence.
- Omit unverified project metrics, awards, certificate IDs, and private repo implementation details.
- Architectural Luxury is intentionally NOT part of this implementation; it is reserved for a separate repo.

## Visual assets
The technology list uses locally served original-colour SVG Devicon brand marks in `public/skill-logos/` (Devicon project; trademarks belong to their owners).

`public/cahaya/`, `app/opengraph-image.jpg` and the glass letters on `/about` are stills from the site's own light renderer.

`public/portrait.webp` is a black-and-white cut-out of the owner's GitHub photo. To replace it, use a transparent 2:3 image, ideally 1200 x 1800 or larger.

Project images in `public/work/` are captures of the real projects:
- `stryde`, `madura-store`, `newshub`, `mister-komputer`, `torray-student` and `blooming-garden` were captured from local runs of their public repositories with example data and no real accounts. Placeholder statistics and bank details in those apps are cropped out, and the student number is not shown.
- `idx-screener*` are screenshots from the [project repository](https://github.com/Torrayz/screnidx), not a live market feed.
- OpenCode + AgentRouter has no interface, so its spectrum stands in for a screenshot.
