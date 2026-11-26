@echo off
rem Double-click to start GEO Manager: the website (5174), the office app (5173) and its API (4000).
rem The website's dev script starts all three. Close the black window to stop it.
cd /d "%~dp0"
start "GEO Manager" cmd /k "cd site && npm run dev"
timeout /t 8 /nobreak >nul
start "" http://localhost:5174
