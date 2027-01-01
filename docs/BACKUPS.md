# 💾 Backup scripts

Two backup scripts live on the host (`L:\MC-backupscript\`), copied here **sanitized**
(the PowerShell script contained the RCON password in plaintext — replaced with
`<RCON_PASSWORD>`).

## `backup.bat` — quick folder backup

Simple `robocopy` + `Compress-Archive` snapshot:

- Source: `H:\MC-server` → `D:\MC-backups\backup_<YYYYMMDD_HHMM>.zip`
- Copies everything (`/E /Z /R:3 /W:5`), zips it, deletes the uncompressed folder.
- No server interaction — file-level copy only.

## `mc-backupscript.ps1` — proper in-game backup (recommended)

A consistent backup that talks to the running server over RCON (uses `mcrcon.exe`):

1. **Warnings** — Dutch in-game messages counting down 60s ("stop standing still or log out, progress is NOT saved").
2. **Save pause** — `save-off`, then `save-all flush`.
3. **Full backup** — 7-Zip (`-mx=3`, multithreaded) of the whole server dir, excluding `logs/`, `cache/`, `tmp/`.
4. **Verification** — `7z t` integrity test; aborts loudly if the zip is broken.
5. **Save resume** — `save-on` (also in the catch-block as a failsafe).
6. **Retention** — deletes zips older than **7 days**; logs every run to `D:\MC-backups\logs\`.

## ⚠️ Notes

- Both scripts point at **`H:\MC-server`** — the *previous* server location. MC server 3 now lives on
  `L:\MC server 3\MC server 3`, so update `$serverDir` / `SOURCE` before running them against season 3.
- Run manually or schedule via Windows Task Scheduler; the RCON password must be filled in
  (keep it out of git — see the repo secrets policy).
- Backups land on `D:\MC-backups\` on the same host — consider copying them off-box for real safety.
