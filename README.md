# Kingdom Transfer Honolulu booking app

One Cloudflare Worker (`booking`) and one D1 database (`kingdom-transfer`).

- `/` customer booking, `/driver` driver app, `/admin` office
- `node scripts/build.mjs` builds `dist/worker.js` and `seed.sql`
- `bash scripts/reset.sh && node --test test/api.test.mjs` runs the server tests against a fresh local database (needs a local `.dev.vars`)
- `python3 test/ui.py` runs the browser test on a fresh local database

Secrets are set on the Worker and never stored here: `PEPPER`, `SETUP_CODE`, `VAPID_PUBLIC`, `VAPID_PRIVATE`. Changing `PEPPER` invalidates every PIN and the office password.
