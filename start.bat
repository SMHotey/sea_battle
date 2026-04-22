@echo off
echo ========================================
echo    Sea Battle PWA - Quick Start
echo ========================================
echo.

echo [1/2] Checking for processes on port 3001...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":3001" ^| findstr "LISTENING"') do (
    echo Found process %%a on port 3001, killing...
    taskkill //F //PID %%a >nul 2>&1
)

echo.
echo [2/2] Starting servers...
echo    - Server: http://localhost:3001
echo    - Client: http://localhost:5173
echo.
echo Starting server in background...
start "SeaBattle-Server" cmd /c "npm run dev:server"
timeout /t 2 /nobreak >nul
echo Starting client...
start "SeaBattle-Client" cmd /c "npm run dev:client"

echo.
echo ========================================
echo Done! Open in browser:
echo   http://localhost:5173
echo.
echo Press any key to exit...
pause >nul