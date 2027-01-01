@echo off
setlocal

:: === CONFIG ===
set "SOURCE=H:\MC-server"
set "DEST=D:\MC-backups"
set "DATE=%date:~-4%%date:~3,2%%date:~0,2%_%time:~0,2%%time:~3,2%"
set "DATE=%DATE: =0%"

:: === BACKUP FOLDER ===
set "BACKUP_FOLDER=%DEST%\backup_%DATE%"

echo Backup starten...
echo Van: %SOURCE%
echo Naar: %BACKUP_FOLDER%

mkdir "%BACKUP_FOLDER%"

:: === COPY FILES ===
robocopy "%SOURCE%" "%BACKUP_FOLDER%" /E /Z /R:3 /W:5

:: === OPTIONAL: COMPRESS TO ZIP ===
powershell -Command "Compress-Archive -Path '%BACKUP_FOLDER%\*' -DestinationPath '%BACKUP_FOLDER%.zip'"

:: === OPTIONAL: DELETE UNCOMPRESSED FOLDER ===
rmdir /S /Q "%BACKUP_FOLDER%"

echo Backup klaar: %BACKUP_FOLDER%.zip

endlocal
pause
