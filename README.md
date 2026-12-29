# Chitwan-National-Park-Wild-Animals

An independent, unofficial website about Chitwan National Park with a map of elephant reports by area, aimed at reducing human–wildlife conflict.

React (Vite) frontend, Vercel serverless functions in `api/`, PostgreSQL database.

## Run locally

Needs [Node.js](https://nodejs.org) (LTS).

    npm install
    npm run dev      # http://localhost:5173
    npm test

With no settings it shows made-up reports on an OpenStreetMap map. To change that, copy `.env.example` to `.env.local` and fill it in.

## Deploy to Vercel

1. Push this repository to GitHub and import it in Vercel. The Vite preset is detected automatically.
2. Add a PostgreSQL database (in Vercel: Storage, then a Postgres provider such as Neon) and make sure `DATABASE_URL` is set. Use the pooled connection string.
3. Run `db/schema.sql` once in the database's SQL editor.
4. Add `ADMIN_TOKEN` (a long random password) and, for Google Maps, `VITE_GOOGLE_MAPS_API_KEY`.
5. Redeploy.

For the Google key: enable billing and the **Maps JavaScript API** in Google Cloud, then restrict the key to your domain and that API.

Once `DATABASE_URL` is set the map shows only real reports, so it is empty until you add some.

## Add a report

Open `/report` on your site (for example on a phone), log in with the `ADMIN_TOKEN` value, tap the map where the elephant was seen, and save. Recent entries can be deleted there too.

Everyone who reports shares that one password, so give it only to people you trust, make it a long phrase, and change it if it leaks.

Or use a request:

    curl -X POST https://YOUR-SITE.vercel.app/api/admin/reports \
      -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
      -H "Content-Type: application/json" \
      -d '{"date":"2026-12-20","lat":27.462,"lng":84.335,"group":"herd"}'

`group` is `herd` or `lone elephant`.

## Privacy of animal locations

Exact positions are stored in the database but never returned by the public API, which gives only a broad area, date and group type, at least 2 days late. Keep it that way: precise or live positions can help poachers and draw crowds.

## Still to do

- Verify area locations and animal lists with park staff or buffer zone committees
- A separate login for each reporter, and a limit on password attempts
- Wildlife crossing points once there is reliable data for them
- Reports from residents, checked by a moderator
- Nepali language version
- Private alerts for affected communities
