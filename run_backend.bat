@echo off
title FinGuard AI Backend
cd /d "%~dp0backend"
echo.
echo ==========================================================
echo  FinGuard AI Backend (FastAPI + Uvicorn)
echo ==========================================================
echo.
"%~dp0backend\.venv\Scripts\python.exe" -m uvicorn main:app --reload --port 8000 --host 127.0.0.1
if errorlevel 1 pause
