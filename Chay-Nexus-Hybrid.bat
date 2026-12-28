@echo off
chcp 65001 >nul
title Nexus Engine Spatial OS v2.0 + Hybrid Connector
echo ========================================================================
echo   KHOI DONG NEXUS ENGINE SPATIAL OS v2.0 (UNIFIED ROOT)
echo   - Spatial OS + Math Lab 3B1B:  http://127.0.0.1:8000/
echo   - Hybrid Hub (API/Watchlist):  http://127.0.0.1:8000/#hybrid
echo   - Health Check:                http://127.0.0.1:8000/api/health
echo   - Huong dan A4 (2 trang):      http://127.0.0.1:8000/guide
echo   - Swagger API Docs:            http://127.0.0.1:8000/docs
echo ========================================================================
echo.

set "REPO_ROOT=%~dp0"
if exist "%REPO_ROOT%backend\app\main.py" (
    cd /d "%REPO_ROOT%backend"
) else (
    cd /d "%REPO_ROOT%..\backend"
    set "REPO_ROOT=%~dp0..\"
)

if exist "%REPO_ROOT%.venv\Scripts\python.exe" (
    set "PY_BIN=%REPO_ROOT%.venv\Scripts\python.exe"
) else (
    set "PY_BIN=python"
)

echo [1/2] Dang khoi dong FastAPI Unified Backend (Quant Core + Hybrid API)...
start /b "" "%PY_BIN%" -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
timeout /t 3 /nobreak >nul

echo [2/2] Dang mo Nexus Engine Spatial OS tai http://127.0.0.1:8000/ ...
start http://127.0.0.1:8000/

echo.
echo [SAN SANG] Chrome Extension (0d Proxy & Auto-Reply):
echo   Chrome -^> Extensions -^> Load Unpacked: %REPO_ROOT%nexus-hybrid\chrome-extension
pause
