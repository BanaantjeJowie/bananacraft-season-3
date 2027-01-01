# 🛠️ OPanel — server management panel

[OPanel](https://github.com/opanel-mc/opanel) ([Modrinth](https://modrinth.com/mod/opanel)) is a Fabric
server-management mod: an in-game panel plus a small web UI for monitoring and controlling the server.
Installed version: **2.2.6** (build for MC 26.1).

## How it's set up on this server

| Setting | Value |
|---|---|
| Web UI | `http://192.168.0.225:7070` (binds `0.0.0.0`) |
| Login | `accessKey` + `salt` from `config/opanel.json` — **kept out of this repo** (`<OPANEL_ACCESS_KEY>` / `<OPANEL_SALT>` placeholders) |
| MCDR socket | TCP `25576` (integration socket for the panel) |
| Server restart delay | 10 seconds |
| Monitor history | snapshots every 1s; retained 7 days (minute), 90 days (quarter-hour), 365 days (hourly) |
| Cookie security | `cookieSecure: false`, `proxyHeaders: false` (plain-HTTP LAN use) |
| OIDC login | disabled |

## What you can do with it

- Watch TPS/MSPT, memory and player activity in the browser (history graphs above).
- Start/stop/restart the server, broadcast messages, manage players — from the web UI or in-game.
- prerender/map tooling hooks (see `opanel/map-config.json` on the host).

## Security notes

- The web UI listens on **all interfaces** of the host — fine on a trusted LAN, but don't port-forward it
  without TLS (put it behind a reverse proxy with HTTPS and keep `cookieSecure: true` + `proxyHeaders: true`).
- The access key is the only login factor — rotate it if the network is ever exposed.
- Runtime data (`opanel/` folder: monitor DB, activity logs, launch commands) is gitignored.
