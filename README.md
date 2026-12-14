# TestPostgree

## Deploy on Render

The included `render.yaml` provisions a Node web service and PostgreSQL database. In Render, create a **Blueprint** from this repository and confirm the service/database plans. The web service is configured to build the Vite frontend, run the Drizzle schema sync before each deploy, and start the Express server with WebSocket support.

The app accepts Render's `PORT` automatically and uses the Blueprint-created `DATABASE_URL`. Render also generates a stable `SESSION_SECRET` for session signing. Keep the web service at one instance because the app's live state and schedulers are process-local.

After the first deploy, set `APP_URL` to the public Render URL in the service's environment settings. Add `GEMINI_API_KEY` if Gemini-powered features are needed. For automated email, configure either `RESEND_API_KEY` or the `SMTP_*` settings (including `EMAIL_FROM`). Optional `ETHERSCAN_API_KEY` and `BSCSCAN_API_KEY` improve on-chain verification.

> The configured plans are paid Render plans. Review their current pricing and PostgreSQL storage limits before creating the Blueprint. The database schema is synchronized from `src/db/schema.ts` during deployment; review schema changes carefully before deploying to a database with existing data.

For local PostgreSQL, set `DATABASE_URL` before running `npm run db:push`, then use `npm run dev`.
