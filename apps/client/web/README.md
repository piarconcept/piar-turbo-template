# Web

The public Next.js app uses locale-specific routes and the
[Web BFF](../../api/web-bff/README.md) for backend operations.
Copy `.env.example` to `.env.local` here and set `NEXT_PUBLIC_API_URL` to the BFF URL.

From the repository root, run `pnpm dev:web` and open [localhost:3000](http://localhost:3000).
See the [UI guide](../../../docs/features/ui-components-atomic-design.md) and
[SEO guide](../../../docs/features/infra-client-seo.md) for shared packages.
