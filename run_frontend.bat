@echo off
title FinGuard AI Frontend
set "ROOT=%~dp0"
if "%ROOT:~-1%"=="\" set "ROOT=%ROOT:~0,-1%"
if exist "%ROOT%\Finguard-Ai-main\backend\main.py" set "ROOT=%ROOT%\Finguard-Ai-main"
cd /d "%ROOT%\frontend"
echo.
echo ==========================================================
echo  FinGuard AI Frontend (Next.js)
echo ==========================================================
echo.
if exist "%ROOT%\frontend\.next" (
    call npm run start
) else (
    call npm run dev
)
if errorlevel 1 pause
