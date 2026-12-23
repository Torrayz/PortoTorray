const production = process.env.VERCEL_PROJECT_PRODUCTION_URL;

/** Public address of the site, used for canonical links, the sitemap and share images. Vercel fills in the domain of the project it builds. */
export const site = { origin: production ? `https://${production}` : 'https://torrayz-editorial.vercel.app' } as const;
/** Goes with every shared link. A page that sets its own `openGraph` replaces the one of the layout, so it repeats this. */
export const share = { siteName: 'Torrayz', locale: 'id_ID' } as const;
