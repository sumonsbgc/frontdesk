# Environment variables

All variables except `NEXT_PUBLIC_METRO_HOSPITALITY` are server-only. Never give those a `NEXT_PUBLIC_` prefix, which would expose them to the browser.

| Variable | Required | Secret | Description | Example |
|---|---|---|---|---|
| `METRO_API_BASE_URL` | Yes | No | Base URL of the PMS API. Also read at build time to allow add-on images from that host. | `https://pms.example.com/` |
| `METRO_GRANT_TYPE` | No | No | OAuth grant type for the PMS token request. Defaults to `client_credentials`. | `client_credentials` |
| `METRO_CLIENT_ID` | Yes | Treat as private | OAuth client ID issued by the PMS. | `<client-id>` |
| `METRO_CLIENT_SECRET` | Yes | Yes | OAuth client secret issued by the PMS. | `<client-secret>` |
| `SESSION_SECRET` | In production | Yes | Signs and encrypts session cookies. Development falls back to a built-in value, which production rejects. | `<64 hex characters>` |
| `NEXT_PUBLIC_METRO_HOSPITALITY` | No | No | Address of the Metro Hospitality site that the header logo opens. Read at build time. Defaults to `https://metrohospitality.com`. | `https://stage.metrohospitality.com` |

`NODE_ENV` is set by Next.js: `development` for `pnpm dev`, `production` for `pnpm build` and `pnpm start`. Do not set it manually.

## Template

```dotenv
METRO_API_BASE_URL=
METRO_GRANT_TYPE=client_credentials
METRO_CLIENT_ID=
METRO_CLIENT_SECRET=
SESSION_SECRET=
NEXT_PUBLIC_METRO_HOSPITALITY=
```

Generate a session secret with:

```bash
openssl rand -hex 32
```

## Files

| File | Purpose | Loaded by Next.js |
|---|---|---|
| `.env.local` | Local development values | Yes |
| `.deployment.env` | Deployment values, kept out of git | No, copy it to `.env.production` on the server |

`.env.local` overrides `.env.production`, so do not copy `.env.local` to the server.

## Deployment

1. Copy `.deployment.env` to the server as `.env.production`, or enter the values in the host's environment settings.
2. Make the variables available before the build as well as at runtime.
3. Run `pnpm install`, `pnpm build`, then `pnpm start`.
4. Serve the site over HTTPS. Production session cookies are secure-only, so sign-in fails without it.

Use the same `SESSION_SECRET` on every server and across deploys. Changing it signs out all guests.

Use separate PMS credentials and a separate `SESSION_SECRET` for staging and production.

## Not needed

- **Card payment keys:** the PMS API returns everything the card form needs. Live or Sandbox is chosen in the PMS under Settings > Payment methods. In Sandbox no card is needed and the payment is recorded as cash.
- **Other `NEXT_PUBLIC_*` variables:** only the unused code in `legacy-src` reads them.
