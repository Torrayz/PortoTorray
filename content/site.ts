const production = process.env.VERCEL_PROJECT_PRODUCTION_URL;

/** Public address of the site, used for canonical links, the sitemap and share images. Vercel fills in the domain of the project it builds. */
export const site = { origin: production ? `https://${production}` : 'https://torrayz-editorial.vercel.app' } as const;
