# AGENTS.md

## Cursor Cloud specific instructions

### Overview

This is a serverless admin API (`gaby-website-admin`) for managing videos on a memorial website. It provides JWT-authenticated REST endpoints deployed as Vercel serverless functions. All video data is persisted as `videos.json` in a separate GitHub repository via the GitHub API (no database).

### Running locally

The project is designed for Vercel serverless functions (`vercel dev`), but the Vercel CLI requires interactive authentication. A `dev-server.js` file is provided as a lightweight local HTTP server that routes requests to the Vercel handlers without needing Vercel CLI auth.

```bash
# Load env vars and start the dev server
export $(cat .env | xargs) && node dev-server.js
```

The server listens on port 3000 by default (override with `PORT` env var).

### Environment variables

Create a `.env` file in the project root (already in `.gitignore`). Required variables:

| Variable | Required | Notes |
|---|---|---|
| `ADMIN_PASSWORD` | Yes | Password for the login endpoint |
| `GITHUB_TOKEN` | Yes | GitHub PAT with `repo` scope; `github.js` throws at module load if missing |
| `GITHUB_REPO_OWNER` | No | Defaults to `rdebiasec` |
| `GITHUB_REPO_NAME` | No | Defaults to `gabriellas-website` |
| `JWT_SECRET` | No | Defaults to `change-me-in-production` |
| `YOUTUBE_API_KEY` | No | Only needed for YouTube video add feature |
| `ALLOWED_ORIGINS` | No | CORS origins, defaults to `*` |

### Key gotchas

- **`github.js` throws at module-level** if `GITHUB_TOKEN` is unset. This crashes any handler that imports `github.js` (i.e., `videos.js`). The login endpoint does not import `github.js`, so it works without a real token.
- **Rate limiting is in-memory** (10 req/min per IP). During rapid testing, you may hit the limit. Restarting the server clears the rate-limit state.
- **No test suite exists** (`npm test` exits with code 1). There are no linting tools configured. Validation relies on manual API testing via curl or similar.
- **No build step** — raw `.js` files are served directly by Vercel.
- **`mongodb` dependency is listed but unused** — it is never imported in any source file.

### Testing the API

```bash
# Login
curl -s -X POST http://localhost:3000/api/admin/login \
  -H "Content-Type: application/json" \
  -d '{"password":"<ADMIN_PASSWORD>"}'

# Use the returned token for authenticated endpoints
curl -s http://localhost:3000/api/admin/videos \
  -H "Authorization: Bearer <token>"
```

See `README.md` and `API_REFERENCE.md` for full endpoint documentation.
