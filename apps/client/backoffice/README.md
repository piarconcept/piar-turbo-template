# Backoffice

This Next.js app serves localized admin routes. Copy `.env.example` to `.env.local` here.
Set `NEXT_PUBLIC_BACKOFFICE_BFF_URL` to the [Backoffice BFF](../../api/backoffice-bff/README.md)
URL and generate a separate `NEXTAUTH_SECRET` with `openssl rand -base64 48`.
Set `NEXTAUTH_URL` to this app's origin.

From the repository root:

```bash
PORT=3001 pnpm dev:backoffice
```

Visit `/en/login`. Only explicit local development permits first-registration admin access. Follow the
[provisioning instructions](../../../docs/features/auth-feature.md) elsewhere. The main dashboard routes include `/accounts`, `/accounts/[id]`, `/search`,
`/contact-submissions`, `/dynamic-pages`, and `/profile`, all under the selected locale.

See the [authentication guide](../../../docs/features/auth-feature.md) and the
[Account example](../../../docs/features/creating-features-guide.md).
