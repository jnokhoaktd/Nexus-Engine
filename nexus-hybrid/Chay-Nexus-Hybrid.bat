@echo off
chcp 65001 >nul
title Nexus Hybrid Connector & Quant Engine v8.5
echo ========================================================================
echo   KHOI DONG NEXUS HYBRID CONNECTOR & QUANT ENGINE v8.5
echo   - Backend API + SQLite + Webhooks: http://127.0.0.1:8000
echo   - Hybrid Control Hub:              http://127.0.0.1:8000/hybrid
echo   - Nexus Quant Dashboard v8.0:      http://127.0.0.1:8000/nexus
echo   - Swagger API Docs:                http://127.0.0.1:8000/docs
echo ========================================================================
echo.

cd /d "D:\nghien-cuu-ck\nexus-hybrid\backend"

if exist "D:\nghien-cuu-ck\.venv\Scripts\python.exe" (
    set "PY_BIN=D:\nghien-cuu-ck\.venv\Scripts\python.exe"
) else if exist "D:\nghien-cuu-ck\ly-decision-brain\backend\.venv\Scripts\python.exe" (
    set "PY_BIN=D:\nghien-cuu-ck\ly-decision-brain\backend\.venv\Scripts\python.exe"
) else (
    set "PY_BIN=python"
)

echo [1/2] Dang khoi dong FastAPI Hybrid Server...
start /b "" "%PY_BIN%" -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
timeout /t 3 /nobreak >nul

echo [2/2] Dang mo Nexus Hybrid Hub & Dashboard tren trinh duyet...
start http://127.0.0.1:8000/hybrid
start http://127.0.0.1:8000/nexus

echo.
echo [SAN SANG] Ban hay mo Chrome -> Extensions -> Load Unpacked thu muc:
echo   D:\nghien-cuu-ck\nexus-hybrid\chrome-extension
echo de bat dau lay du lieu Shopee/TikTok 0d Proxy va Auto-Reply!
pause
