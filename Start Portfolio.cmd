@echo off
setlocal
title Ateeb Portfolio - Local Server
cd /d "%~dp0frontend"

powershell -NoProfile -Command "try { $response = Invoke-WebRequest -Uri 'http://127.0.0.1:8000' -UseBasicParsing -TimeoutSec 2; if ($response.StatusCode -eq 200) { Start-Process 'http://127.0.0.1:8000'; exit 0 } } catch {}; exit 1"

if errorlevel 1 (
    echo Starting your portfolio server...
    start "Ateeb Portfolio Server" cmd /c "npm run preview -- --host 127.0.0.1 --port 8000 --strictPort"
    powershell -NoProfile -Command "$opened = $false; for ($i = 0; $i -lt 40; $i++) { Start-Sleep -Milliseconds 500; try { $response = Invoke-WebRequest -Uri 'http://127.0.0.1:8000' -UseBasicParsing -TimeoutSec 1; if ($response.StatusCode -eq 200) { Start-Process 'http://127.0.0.1:8000'; $opened = $true; break } } catch {} }; if (-not $opened) { Write-Host 'Server could not start. Check that port 8000 is free.' -ForegroundColor Red }"
) else (
    echo Portfolio is already running. Opening it in your browser...
)

echo.
echo Keep the server window open while you use the website.
echo You can close this window after you are done.
pause
endlocal
