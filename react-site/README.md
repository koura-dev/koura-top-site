# KOURA React Migration

This directory contains the locally implemented React migration. The original static website remains outside this directory and remains the rollback reference.

## Development

```powershell
npm install
npm run dev
```

## Production-style build

```powershell
npm run build
npm run preview -- --host 127.0.0.1 --port 4174
```

The build:

- compiles React and TypeScript;
- prerenders all 16 Arabic public routes;
- creates the `dist` Pages output;
- copies the existing Cloudflare Worker and headers into `dist`;
- preserves `/admin/` as a React route.

## Tests

```powershell
npm test
npm run lint
```

Tests cover all public routes, RTL, responsive overflow, mobile navigation, inquiry validation, PWA assets and mocked admin API flows.

## Backend protection

This migration does not change:

- `_worker.js`;
- Cloudflare D1 binding;
- database schema;
- API contracts;
- authentication or PBKDF2 behavior.

No production deployment or production database operation is included.
