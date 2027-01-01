# ==== CONFIG ====
$mcrcon = "C:\tools\mcrcon.exe"
$rconPass = "<RCON_PASSWORD>"   # SANITIZED — real password lives only on the server

$serverDir = "H:\MC-server"
$backupDir = "D:\MC-backups"
$logDir = "$backupDir\logs"
$7zip = "C:\Program Files\7-Zip\7z.exe"

$retentionDays = 7

# ==== INIT ====
if (!(Test-Path $backupDir)) { New-Item -ItemType Directory -Path $backupDir | Out-Null }
if (!(Test-Path $logDir)) { New-Item -ItemType Directory -Path $logDir | Out-Null }

$time = Get-Date -Format "yyyy-MM-dd_HH-mm"
$zipPath = "$backupDir\mc-backup-$time.zip"
$logPath = "$logDir\backup-$time.log"

function Log {
    param($msg)
    $timestamp = Get-Date -Format "HH:mm:ss"
    "$timestamp - $msg" | Tee-Object -FilePath $logPath -Append
}

Log "=== BACKUP START ==="

try {

    # ==== WAARSCHUWINGEN ====
    & $mcrcon -p $rconPass "say A\u0015c[Backup] Backup start in 60 seconden! Blijf stil staan of log uit. Progress wordt NIET opgeslagen!"
    Start-Sleep 30

    & $mcrcon -p $rconPass "say A\u0015e[Backup] Nog 30 seconden..."
    Start-Sleep 20

    & $mcrcon -p $rconPass "say A\u00156[Backup] Nog 10 seconden..."
    Start-Sleep 5

    for ($i = 5; $i -ge 1; $i--) {
        & $mcrcon -p $rconPass "say A\u0015c[Backup] $i..."
        Start-Sleep 1
    }

    # ==== SAVE PAUSE ====
    Log "Saves pauzeren..."
    & $mcrcon -p $rconPass "save-off"
    & $mcrcon -p $rconPass "save-all flush"

    Start-Sleep 5

    # ==== START MELDING ====
    & $mcrcon -p $rconPass "say A\u00156[Backup] Volledige server backup gestart..."

    Log "7-Zip backup gestart..."

    # ==== FULL BACKUP ====
    & $7zip a -tzip $zipPath "$serverDir\*" `
        -mx=3 `
        -mmt=on `
        -xr!logs `
        -xr!cache `
        -xr!tmp `
        | Tee-Object -FilePath $logPath -Append

    # ==== VERIFY ZIP ====
    Log "Backup verifiëren..."
    $testResult = & $7zip t $zipPath

    if ($LASTEXITCODE -ne 0) {
        throw "ZIP verificatie gefaald!"
    }

    Log "ZIP verificatie OK"

    # ==== SAVE RESUME ====
    Log "Saves hervatten..."
    & $mcrcon -p $rconPass "save-on"

    # ==== CLEANUP ====
    Log "Oude backups verwijderen..."
    Get-ChildItem $backupDir -Filter *.zip | Where-Object {
        $_.LastWriteTime -lt (Get-Date).AddDays(-$retentionDays)
    } | Remove-Item

    # ==== DONE ====
    Log "Backup klaar: $zipPath"
    & $mcrcon -p $rconPass "say A\u0015a[Backup] Klaar!"

} catch {
    Log "FOUT: $_"

    # FAILSAFE saves terug aan
    & $mcrcon -p $rconPass "save-on"
    & $mcrcon -p $rconPass "say A\u0015c[Backup] ERROR! Check server logs!"

}

Log "=== BACKUP END ==="
