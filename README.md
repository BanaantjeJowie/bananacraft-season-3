<div align="center">

![BananaCraft Season 3](assets/banner.png)

# 🍌 BananaCraft — Season 3

**Private whitelist survival SMP · Minecraft 26.3 · Fabric · self-hosted in the homelab**

[![Minecraft](https://img.shields.io/badge/Minecraft-26.3-brightgreen?style=flat-square)](https://www.minecraft.net)
[![Loader](https://img.shields.io/badge/Fabric_Loader-0.19.5-orange?style=flat-square)](https://fabricmc.net)
[![Java](https://img.shields.io/badge/Java-27-red?style=flat-square)](https://adoptium.net)
[![Game mode](https://img.shields.io/badge/Survival-Normal-yellow?style=flat-square)]()
[![Whitelist](https://img.shields.io/badge/Access-Whitelist-blue?style=flat-square)]()

</div>

Season 3 of **BananaCraft**, the private survival multiplayer server run by [BanaantjeJowie](https://github.com/BanaantjeJowie) on a Windows homelab server. Vanilla-plus-Fabric survival with performance mods, a live 3D web map, proximity voice chat, a Discord bridge and an in-browser server admin panel.

---

## 🔗 Links

| Service | Address | Notes |
|---|---|---|
| 🗺️ **BlueMap (live 3D web map)** | `http://192.168.0.225:8100` | BlueMap 5.29, renders the whole world in 3D |
| 🎮 **Minecraft server** | `192.168.0.225:25565` | Whitelist required, online-mode |
| 🛠️ **OPanel (server admin panel)** | `http://192.168.0.225:7070` | Web UI + in-game panel — see [`docs/OPANEL.md`](docs/OPANEL.md); login key kept out of this repo |
| 🎙️ **Voice chat** | UDP `24454` | Simple Voice Chat — clients need the mod |

BlueMap project: [bluemap.dev](https://bluemap.dev) · [Modrinth](https://modrinth.com/mod/bluemap) · [GitHub](https://github.com/BlueMap-Minecraft/BlueMap)

> The addresses above are LAN addresses of a homelab box. If a public URL/tunnel is added later, it will be listed here.

---

## 🖥️ Server facts

| | |
|---|---|
| Server name | BananaCraft season 3 (folder: `MC server 3`) |
| MOTD | `BananaCraft season 3!` |
| Game version | Minecraft **26.3** |
| Mod loader | Fabric Loader **0.19.5** |
| Runtime | Java **27**, `-Xmx16G`, [Aikar's G1GC flags](https://mcutils.com) (see [`server/start.bat`](server/start.bat)) |
| Host | `Server-joe` — Windows Server 2025 Standard, Intel Core i7-4790 @ 3.60 GHz (4C/8T), 32 GB RAM |
| Game mode | Survival · Normal difficulty · max 20 players |
| Distances | View 32 chunks · simulation 16 chunks |
| Access | Whitelist **on**, online-mode, secure profiles enforced |
| World | `world` — pregenerated with Chunky: square radius 1000 (16,079 chunks) |
| Backups | [`docs/BACKUPS.md`](docs/BACKUPS.md) — RCON-aware 7-Zip snapshots, 7-day retention (scripts in `scripts/`, sanitized) |

### Ports

| Port | Protocol | Service |
|---|---|---|
| 25565 | TCP/UDP | Minecraft + query |
| 25575 | TCP | RCON (enabled — password **not** in this repo) |
| 25576 | TCP | OPanel MCDR socket |
| 7070 | TCP | OPanel web UI |
| 8100 | TCP | BlueMap web map |
| 24454 | UDP | Simple Voice Chat |

---

## 🧩 Mods (21)

Installed in `mods/`. Links verified on Modrinth.

| Mod | Version | What it does | Link |
|---|---|---|---|
| BlueMap | 5.29 | Live 3D web map of the world | [modrinth.com/mod/bluemap](https://modrinth.com/mod/bluemap) |
| C2ME | 0.4.2-alpha.0.103 | Multithreaded chunk loading & worldgen | [modrinth.com/mod/c2me-fabric](https://modrinth.com/mod/c2me-fabric) |
| Chunky | 1.5.3 | Chunk pregeneration (world border tasks) | [modrinth.com/mod/chunky](https://modrinth.com/mod/chunky) |
| Craft Config Lib | 1.1.13 | Config library (dependency) | [modrinth.com/mod/craft-config](https://modrinth.com/mod/craft-config) |
| Disable Dimensions | 0.11.0 | Disables unused dimensions | [modrinth.com/mod/disable-dimensions](https://modrinth.com/mod/disable-dimensions) |
| Discord MC Chat | 2.7.1 | Discord ↔ Minecraft chat/console bridge | [modrinth.com/mod/discord-mc-chat](https://modrinth.com/mod/discord-mc-chat) |
| Fabric API | 0.163.0 | Modding API (foundation) | [modrinth.com/mod/fabric-api](https://modrinth.com/mod/fabric-api) |
| FerriteCore | 9.0.0 | Memory usage optimizer | [modrinth.com/mod/ferrite-core](https://modrinth.com/mod/ferrite-core) |
| Krypton | 0.3.2 | Network stack optimizer | [modrinth.com/mod/krypton](https://modrinth.com/mod/krypton) |
| Lithium | 0.26.2 | Server-side game-mechanic optimizer | [modrinth.com/mod/lithium](https://modrinth.com/mod/lithium) |
| LuckPerms | 5.5.85 | Permissions & ranks | [modrinth.com/mod/luckperms](https://modrinth.com/mod/luckperms) |
| Moog's End Structures | 2.1.1 | The End structure overhaul | [modrinth.com/mod/mes-moogs-end-structures](https://modrinth.com/mod/mes-moogs-end-structures) |
| Moog's Structure Lib | 3.4.2 | Structure library (dependency) | [modrinth.com/mod/moogs-structure-lib](https://modrinth.com/mod/moogs-structure-lib) |
| Moog's Voyager Structures | 5.1.3 | Overworld village/structure overhaul | [modrinth.com/mod/moogs-voyager-structures](https://modrinth.com/mod/moogs-voyager-structures) |
| MTS Anticheat | 0.1.0 | Lightweight anticheat | — (no public page found) |
| OPanel | 2.2.6 (build 26.1) | Server management: web UI, monitoring, in-game controls | [modrinth.com/mod/opanel](https://modrinth.com/mod/opanel) |
| ScalableLux | 0.3.0-alpha | Lighting engine optimizer | [modrinth.com/mod/scalablelux](https://modrinth.com/mod/scalablelux) |
| Styled Nicknames | 1.14.0 | Player-set nicknames with formatting | [modrinth.com/mod/styled-nicknames](https://modrinth.com/mod/styled-nicknames) |
| Tidal Towns | 2.0 | Coastal town/village structures | [modrinth.com/mod/tidal-towns](https://modrinth.com/mod/tidal-towns) |
| Simple Voice Chat | 2.6.24 | Proximity voice chat (UDP) | [modrinth.com/mod/simple-voice-chat](https://modrinth.com/mod/simple-voice-chat) |
| WorldEdit | 7.4.6-beta-02 | In-game world editing (ops/admins) | [modrinth.com/mod/worldedit](https://modrinth.com/mod/worldedit) |

---

## 📦 Datapacks (11)

Installed in `world/datapacks/`. Mostly from [vanillatweaks.net](https://vanillatweaks.net).

| Datapack | Version | Source |
|---|---|---|
| AFK Display | 1.1.18 | [VanillaTweaks](https://vanillatweaks.net) |
| Armored Elytra | 2.0.12 | [VanillaTweaks](https://vanillatweaks.net) |
| Coordinates HUD | 1.2.19 | [VanillaTweaks](https://vanillatweaks.net) |
| DeathCounter | 1.0 | Vanilama |
| Fast Leaf Decay | 2.0.23 | [VanillaTweaks](https://vanillatweaks.net) |
| Graves | 4.1.2 | [VanillaTweaks](https://vanillatweaks.net) |
| More Effective Tools | 1.0.12 | [VanillaTweaks](https://vanillatweaks.net) |
| More Mob Heads | 2.20.1 | [VanillaTweaks](https://vanillatweaks.net) |
| Multiplayer Sleep | 2.6.18 | [VanillaTweaks](https://vanillatweaks.net) |
| No More Mace | 1.0.0 | Toggleable mace disable |
| Player Head Drops | 1.1.18 | [VanillaTweaks](https://vanillatweaks.net) |

---

## 🔐 Secrets policy

**No credentials are stored in this repository.** Everything sensitive is gitignored and replaced with `<PLACEHOLDER>` values in the committed templates:

| Secret | Where it lives on the server | Placeholder in repo |
|---|---|---|
| RCON password | `server.properties` | `<RCON_PASSWORD>` in `server/server.properties.example` |
| Management-server secret | `server.properties` | `<MANAGEMENT_SERVER_SECRET>` |
| Discord bot token | `config/discord-mc-chat.json` | `<DISCORD_BOT_TOKEN>` in `config/discord-mc-chat.json.example` |
| Discord channel IDs | `config/discord-mc-chat.json` | `<DISCORD_*_CHANNEL_ID>` |
| OPanel access key + salt | `config/opanel.json` | `<OPANEL_ACCESS_KEY>` / `<OPANEL_SALT>` in `config/opanel.json.example` |

Also gitignored (private player/runtime data): `world/`, `logs/`, `libraries/`, `versions/`, `opanel/`, `ops.json`, `whitelist.json`, `usercache.json`, `banned-*.json`, LuckPerms data, `*.zip` archives.

To reproduce a server from this repo: copy each `*.example` file to its real name and fill in the placeholders from your secret store — never from this repo.

---

## 📁 Repository layout

```
├── README.md                              ← you are here
├── .gitignore                             ← keeps secrets & runtime data out
├── assets/
│   ├── banner.png                         ← this banner
│   └── server-icon.png                    ← server-icon.png from the live server
├── docs/
│   ├── BACKUPS.md                         ← backup script documentation
│   └── OPANEL.md                          ← OPanel setup & security notes
├── scripts/
│   ├── backup.bat                         ← quick robocopy snapshot (sanitized)
│   └── mc-backupscript.ps1                ← RCON-aware 7z backup, 7-day retention (sanitized)
├── server/
│   ├── server.properties.example          ← sanitized server config (placeholders)
│   └── start.bat                          ← JVM launch command (Aikar's flags, 16G heap)
└── config/
    ├── bluemap/
    │   ├── core.conf                      ← BlueMap render settings
    │   └── webserver.conf                 ← BlueMap web server (port 8100)
    ├── chunky/config.json                 ← pregeneration settings
    ├── discord-mc-chat.json.example       ← sanitized Discord bridge config
    ├── moogs_structures.json              ← Moog's structures config (defaults)
    ├── opanel.json.example                ← sanitized OPanel config
    ├── styled-nicknames.json              ← nickname rules
    └── voicechat/voicechat-server.properties ← voice chat server settings (UDP 24454)
```

---

<div align="center">

<sub>🍌 BananaCraft Season 3 · self-hosted with ❤️ and too much banana · no credentials included, on purpose</sub>

</div>
