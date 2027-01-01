# 🌐 Server control gateways (`C:\MinecraftAPI` + `C:\MinecraftPublic`)

Two small Node.js apps on **Server-joe** that wrap the Minecraft server in a
web control layer: a private management API on loopback, and a public-facing
status page that can start the server after a human check.

```
                        ┌────────────────────────────────────────────┐
  browser (LAN) ───────▶│ C:\MinecraftPublic   0.0.0.0→192.168.0.225 │
  "BANANACRAFT"         │ :59600  public status gateway              │
  status page           │  · helmet CSP · rate limits                │
                        │  · Cloudflare Turnstile on /api/start      │
                        └──────────────────┬─────────────────────────┘
                                           │ http://127.0.0.1:59594
                                           │ Authorization: Bearer ***
                        ┌──────────────────▼─────────────────────────┐
                        │ C:\MinecraftAPI     127.0.0.1:59594        │
                        │ private management API (loopback only)     │
                        │  · timing-safe bearer check                │
                        │  · spawn start.bat  /  RCON stop+restart   │
                        └──────────────────┬─────────────────────────┘
                                           │ RCON 127.0.0.1:25575
                        ┌──────────────────▼─────────────────────────┐
                        │ Minecraft server (L:\MC server 3\…)        │
                        └────────────────────────────────────────────┘
```

The private API is **not reachable from the LAN** — it binds to `127.0.0.1`.
Everything external goes through the public gateway, which never forwards the
bearer token to browsers and adds a Turnstile captcha + rate limits on top.

---

## 1. `C:\MinecraftAPI` — private management API

**Stack:** Node.js · Express 5.3 · `rcon-client` · `dotenv` (68 packages in `node_modules/`)

| Endpoint | Auth | What it does |
|---|---|---|
| `GET /status` | Bearer | Runs RCON `list`; returns `online/offline`, `playersOnline`, `maxPlayers`, `checkedAt` |
| `POST /start` | Bearer | If offline: spawns `cmd.exe /d /c start "" /d <MC_DIR> start.bat` (detached, hidden), waits up to 120 s for RCON to answer. 15 s anti-double-start guard |
| `POST /stop` | Bearer | RCON `stop`, waits up to 120 s to confirm offline |
| `POST /restart` | Bearer | stop → 3 s pause → start; refuses to restart if stop didn't confirm |

**Security model**

- Single bearer token from `.env` (`API_TOKEN`), compared with
  `crypto.timingSafeEqual` on equal-length buffers (length mismatch → instant 401).
- Binds `127.0.0.1` only — no LAN exposure.
- One operation at a time (`operationInProgress` mutex), 10 KB JSON body limit.
- Serves a small Dutch admin panel (`public/index.html`) **before** the auth
  middleware — i.e. the panel HTML itself is unauthenticated, but it's only
  reachable on loopback, and every API call still needs the token (stored in
  the browser's `sessionStorage`, per the panel's own wording).

**Config — `.env` (gitignored; template: [`.env.example`](../gateway/minecraft-api/.env.example))**

| Key | Value on server | Secret? |
|---|---|---|
| `API_TOKEN` | `<API_TOKEN>` | ✅ |
| `API_HOST` / `API_PORT` | `127.0.0.1` / `59594` | — |
| `MC_DIR` | `L:\MC server 3\MC server 3` | — |
| `MC_START_BAT` | `L:\MC server 3\MC server 3\start.bat` | — |
| `RCON_HOST` / `RCON_PORT` | `127.0.0.1` / `25575` | — |
| `RCON_PASSWORD` | `<RCON_PASSWORD>` (same as `rcon.password` in `server.properties`) | ✅ |

---

## 2. `C:\MinecraftPublic` — public status gateway

**Stack:** Node.js · Express 5.3 · `helmet` · `express-rate-limit` · `dotenv` (69 packages)

| Endpoint | Limits | What it does |
|---|---|---|
| `GET /api/status` | 60 req/min/IP | Proxies `/status` to the private API; returns sanitized `online/offline/unknown` + player counts. Never leaks the token or internal errors |
| `POST /api/start` | 3 req/15 min/IP **+** 2 min global cooldown **+** Turnstile | Verifies the Cloudflare Turnstile token server-side (`siteverify`), double-checks the server is really offline, then triggers the private API `/start`. Failed attempts still count toward the cooldown |

**Security model**

- `helmet` with a strict CSP: scripts/styles/connect only from `'self'` +
  `challenges.cloudflare.com`; `object-src 'none'`; `x-powered-by` disabled.
- Turnstile (Cloudflare captcha) is verified **server-side** — the secret lives
  only in `.env`; the site key is public by design (embedded in the page).
- Layered abuse protection: per-IP rate limits, global start cooldown,
  single-flight `startInProgress` flag, 130 s upstream timeout.
- Dutch-language UI throughout (error messages included).

**Frontend (`public/`)**

- `index.html` — "BANANACRAFT / SERVERSTATUS" card: status dot, player count,
  and a **SERVER STARTEN** button that only appears while offline and only
  enables after the Turnstile check passes. "PANEEL VERBERGEN" toggle hides
  the card to enjoy the full background.
- `app.js` — polls `/api/status` every 15 s; cinematic background: pans
  screenshots right→left (24 s per image) with 1.8 s crossfades, random order.
- `style.css` — dark theme, Minecraftia pixel font (fontlibrary.org).
- `backgrounds/minecraft-1..21.png` — **21 server screenshots (~75 MB), not
  committed** (they're the crew's photos; `app.js` currently uses the first 17).
  They live on the server only.

**Config — `.env` (gitignored; template: [`.env.example`](../gateway/minecraft-public/.env.example))**

| Key | Value on server | Secret? |
|---|---|---|
| `PUBLIC_HOST` / `PUBLIC_PORT` | `192.168.0.225` / `59600` | — |
| `PRIVATE_API_URL` | `http://127.0.0.1:59594` | — |
| `API_TOKEN` | `<API_TOKEN>` — **must equal** the API's token | ✅ |
| `TURNSTILE_SITE_KEY` | `<TURNSTILE_SITE_KEY>` (public; also in `index.html`) | — |
| `TURNSTILE_SECRET` | `<TURNSTILE_SECRET>` (server-side only) | ✅ |

---

## Runtime state (checked 2027-01-01)

- **Neither app is running** — no `node.exe` process, nothing listening on
  59594/59600 at inspection time.
- **No autostart** — no Windows service or scheduled task references them;
  they're started manually (`node index.js` / `node server.js`).
- **No tunnel/reverse proxy found** (no cloudflared/nginx/caddy) — the public
  gateway is currently LAN-only at `http://192.168.0.225:59600` despite its name.

## Reproducing

```bat
:: 1. private API
cd C:\MinecraftAPI
copy .env.example .env   &  notepad .env   &  npm install
node index.js

:: 2. public gateway (separate shell)
cd C:\MinecraftPublic
copy .env.example .env   &  notepad .env   &  npm install
node server.js
```

Order matters: the API must be up before the gateway starts (the gateway only
fails per-request, not at boot, but keep it tidy).

## Notes & observations

- The RCON password appears in **three** plaintext places on the server:
  `server.properties`, `C:\MinecraftAPI\.env`, and the backup script (see
  [`BACKUPS.md`](BACKUPS.md)). Rotating it means updating all three.
- Stop/restart disconnect active players (the admin panel warns about this).
- The gateway's `/api/start` is intentionally the *only* remote-controllable
  action — stop/restart remain loopback+token only. Good design; keep it.
- If these are ever exposed beyond the LAN (port forward/tunnel), the Turnstile
  + rate limits already in place are the minimum required protection — the
  private API must stay on loopback regardless.
