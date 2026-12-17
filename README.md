# Model Relay
Centralize model requests with provider fallback, response caching and usage tracking.

## Run locally
Requires Node.js 22.13+ (24 recommended). The standalone HTTP service uses Node's SQLite and does not require npm dependencies.
1. Copy `.env.example` to `.env`.
2. Run `npm start`, then open http://127.0.0.1:3000.
3. Run `npm test` to exercise the domain and HTTP routes.



Set `APP_API_KEY` for bearer authentication before sharing the service. It binds to localhost by default. Configure an OpenAI-compatible provider using the server-side AI variables only where applicable. No provider keys are embedded. Keep the SQLite file on a persistent volume; do not commit it.

## API
- `POST /api/complete` — Route completion. Example: `{"prompt": "Summarize the benefits of automated testing.", "system": "Be concise."}`
- `GET /api/providers` — Provider configuration. Example: `{}`
- `GET /api/usage` — Usage metrics. Example: `{}`
- `POST /api/clear-cache` — Clear cache. Example: `{}`

## Architecture
The domain module owns schema setup, input validation and workflows; the HTTP adapter handles JSON transport, authentication and safe errors. SQLite persists application state. The browser console exposes every documented workflow. Tests use isolated in-memory databases. Container configuration is included.

## Scope and deployment notes
Provider registry and request contract are typed in TypeScript; the SQLite domain and HTTP adapter use JavaScript. Provider fallback and cache tested with simulated provider responses. This implementation uses persistent SQLite rather than distributed Redis. Real API billing, models and latency require provider credentials.
The standalone service is intended for local development and demonstration; public deployment requires TLS, individual authentication and authorization, monitoring, backups, rate limiting and environment-specific security review. Optional React/NestJS builds require package installation.

