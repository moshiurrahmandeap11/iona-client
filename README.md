# Iona Client

Monorepo for **Iona (আয়না)** — modest fashion, bangles & craft boutique (Netrokona, Bangladesh).

## Apps

| App | Directory | Dev Port | Purpose |
| --- | --- | --- | --- |
| Store | `apps/store` | `4050` | Public storefront, checkout, tracking, AI chatbot, support |
| Admin | `apps/admin` | `4051` | Staff RBAC panel (orders, bKash verification, catalog, reports, AI) |
| Dashboard | `apps/dashboard` | `4052` | Customer account (orders, wishlist, reviews, addresses, chats) |

## Shared Packages

| Package | Description |
| --- | --- |
| `@iona/config` | Shared TypeScript configs |
| `@iona/utils` | Money (poisha / ৳), BD phone, Asia/Dhaka date, BN/EN i18n, idempotency, `cn` |
| `@iona/api-client` | OpenAPI-generated types & SDK, Axios client (CSRF + single-flight refresh), SSE client, TanStack Query provider |
| `@iona/ui` | Design tokens (`globals.css`) and shared accessible UI components |
| `@iona/auth` | Session context, RBAC helpers, permission/auth guards, cross-app URLs |

## Commands

```bash
pnpm install
pnpm --filter @iona/api-client generate   # Regenerate OpenAPI types & SDK
pnpm dev                                   # Run all 3 apps (4050, 4051, 4052)
pnpm typecheck                             # Type-check all packages & apps
pnpm build                                 # Build all apps
```

## Notes

- Default language is **Bengali (`bn`)** with an `EN` toggle.
- Backend API defaults to `http://localhost:8000` in dev (`https://iona-api.moshiur.pro` in prod).
- Authentication uses shared `httpOnly` cookies (`iona_at`, `iona_rt`, `iona_csrf`) with `withCredentials: true` and `X-CSRF-Token` double-submit protection.
