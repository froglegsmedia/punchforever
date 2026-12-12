# Punch Forever

Independent fan tribute page for Punch. Static HTML, served from this repo.

Edit prices, product links, and the sanctuary in `js/site-config.js`.

Live site: https://froglegsmedia.github.io/punchforever/

## Leave Punch a note (notes wall)

The wall in `js/notes.js` talks to a Cloudflare Worker with a D1 database (free tier). Source is in `worker/`.

- API: https://punchforever-notes.froglegsmedia.workers.dev/notes
- Worker: `punchforever-notes`
- D1 database: `punchforever-notes` (id `cef7aa00-39b8-4d78-9195-7748c6f5256e`), table `notes` with columns `id, name, body, created_at, hidden, ip_hash`
- `GET /notes?limit=30&before=<id>` returns the newest visible notes. `POST /notes` adds one.
- Limits: 200 characters, 30 for the name, 5 notes per IP per 10 minutes, no links, emails or handles, a word filter. Notes are HTML-escaped on render (`textContent`).
- Allowed origins: the `ALLOWED_ORIGINS` list at the top of `worker/worker.js`. When a custom domain goes live, add it there (or set a comma separated `EXTRA_ORIGINS` variable on the Worker) and redeploy.

### Hide a note

Find it, then hide it (the note disappears from the wall within about 10 seconds):

```
npx wrangler d1 execute punchforever-notes --remote --command "SELECT id, name, body FROM notes ORDER BY id DESC LIMIT 20"
npx wrangler d1 execute punchforever-notes --remote --command "UPDATE notes SET hidden = 1 WHERE id = 12"
```

To bring one back, set `hidden = 0`. To delete for good, `DELETE FROM notes WHERE id = 12`.
The same SQL also works in the Cloudflare dashboard under Storage and databases, D1, punchforever-notes, Console.

### Redeploy the Worker

```
cd worker
npx wrangler deploy
```

(`wrangler.toml` is included. Schema is in `schema.sql`.)
