# Client SEO

[@piar/infra-client-seo](../../packages/infra/client/seo/src) provides metadata helpers,
structured data, sitemap and robots rendering, and validators. App routes own the canonical
origin, locale handling, and the decision about which pages are indexable.

- Use the Next.js Metadata API at the route or layout. Set unique titles and descriptions,
  canonical URLs, and language alternates for localized public pages.
- Add structured data for facts the page actually shows. Validate generated fields against the
  public page rather than assuming a helper decides eligibility.
- Generate sitemap entries from public canonical pages and keep paths and locales in sync when
  adding or removing a route. Use absolute URLs from the configured public origin.
- Use robots directives for crawler guidance. Enforce private content with the app's access
  controls and avoid indexing backoffice pages.

Verify generated metadata and crawler routes in a production build, and run
`pnpm turbo test --filter=@piar/infra-client-seo` when changing the shared package.
