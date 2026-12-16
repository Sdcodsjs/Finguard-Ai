@echo off

title FinGuard AI Launcher

echo.
echo ==========================================================
echo    FinGuard AI - Financial Risk Intelligence Platform
echo    Powered by Nebius AI Studio and Grok (xAI) Engine
echo ==========================================================
echo.

:: ------------------------------------------------------------
:: Resolve project root directory
:: ------------------------------------------------------------
set "ROOT=%~dp0"
if "%ROOT:~-1%"=="\" set "ROOT=%ROOT:~0,-1%"

:: Detect if we are in the outer repo folder
if exist "%ROOT%\Finguard-Ai-main\backend\main.py" (
    set "ROOT=%ROOT%\Finguard-Ai-main"
)

set "BACKEND=%ROOT%\backend"
set "FRONTEND=%ROOT%\frontend"

:: ------------------------------------------------------------
:: Sanity checks
:: ------------------------------------------------------------
echo [CHECK] Verifying project structure...

if not exist "%BACKEND%\main.py" goto :err_backend
if not exist "%FRONTEND%\package.json" goto :err_frontend
if not exist "%BACKEND%\.env" goto :err_env

echo [OK]    Project structure verified.
echo.

:: ------------------------------------------------------------
:: Locate Python runtime
:: ------------------------------------------------------------
echo [CHECK] Detecting Python runtime...
set "PY="

:: 1. Backend virtual environment
if exist "%BACKEND%\.venv\Scripts\python.exe" (
    set "PY=%BACKEND%\.venv\Scripts\python.exe"
    goto :python_found
)

:: 2. If uv is installed, auto-create backend venv
if exist "%USERPROFILE%\.local\bin\uv.exe" (
    echo [SETUP] Creating isolated backend virtual environment...
    "%USERPROFILE%\.local\bin\uv.exe" venv "%BACKEND%\.venv" --python 3.13
    if exist "%BACKEND%\.venv\Scripts\python.exe" (
        set "PY=%BACKEND%\.venv\Scripts\python.exe"
        goto :python_found
    )
)

:: 3. Project root virtual environment
if exist "%ROOT%\.venv\Scripts\python.exe" (
    set "PY=%ROOT%\.venv\Scripts\python.exe"
    goto :python_found
)
if exist "%ROOT%\venv\Scripts\python.exe" (
    set "PY=%ROOT%\venv\Scripts\python.exe"
    goto :python_found
)

:: 4. Python installed via uv / local bin
if exist "%USERPROFILE%\AppData\Roaming\uv\python\cpython-3.13-windows-x86_64-none\python.exe" (
    set "PY=%USERPROFILE%\AppData\Roaming\uv\python\cpython-3.13-windows-x86_64-none\python.exe"
    goto :python_found
)
if exist "%USERPROFILE%\AppData\Roaming\uv\python\cpython-3.13.12-windows-x86_64-none\python.exe" (
    set "PY=%USERPROFILE%\AppData\Roaming\uv\python\cpython-3.13.12-windows-x86_64-none\python.exe"
    goto :python_found
)
if exist "%USERPROFILE%\.local\bin\python3.14.exe" (
    set "PY=%USERPROFILE%\.local\bin\python3.14.exe"
    goto :python_found
)
if exist "%USERPROFILE%\AppData\Roaming\uv\python\cpython-3.14-windows-x86_64-none\python.exe" (
    set "PY=%USERPROFILE%\AppData\Roaming\uv\python\cpython-3.14-windows-x86_64-none\python.exe"
    goto :python_found
)

:: 5. System Python
python -c "import sys; print(sys.version)" >nul 2>&1
if not errorlevel 1 (
    set "PY=python"
    goto :python_found
)

:: 6. py launcher
py -3 -c "import sys; print(sys.version)" >nul 2>&1
if not errorlevel 1 (
    set "PY=py -3"
    goto :python_found
)

py -c "import sys; print(sys.version)" >nul 2>&1
if not errorlevel 1 (
    set "PY=py"
    goto :python_found
)

goto :err_python

:python_found
echo [OK]    Python located: %PY%
echo.

:: ------------------------------------------------------------
:: Locate Node.js
:: ------------------------------------------------------------
echo [CHECK] Detecting Node.js...
where node >nul 2>&1
if errorlevel 1 goto :err_node

for /f "tokens=*" %%v in ('node --version 2^>^&1') do echo [OK]    Node.js %%v detected.
echo.

:: ------------------------------------------------------------
:: Check backend dependencies
:: ------------------------------------------------------------
echo [SETUP] Verifying Python backend dependencies...
"%PY%" -c "import fastapi, uvicorn, sqlalchemy" >nul 2>&1
if not errorlevel 1 (
    echo [OK]    Python dependencies are ready.
    goto :node_setup
)

echo [SETUP] Installing Python dependencies (first-time setup)...
if exist "%USERPROFILE%\.local\bin\uv.exe" (
    "%USERPROFILE%\.local\bin\uv.exe" pip install -r "%BACKEND%\requirements.txt" --python "%PY%"
) else (
    "%PY%" -m pip install -r "%BACKEND%\requirements.txt"
)
if errorlevel 1 goto :err_py_deps
echo [OK]    Python dependencies installed successfully.

:node_setup
echo.

:: ------------------------------------------------------------
:: Check frontend dependencies
:: ------------------------------------------------------------
echo [SETUP] Verifying Next.js frontend dependencies...
if exist "%FRONTEND%\node_modules" (
    echo [OK]    Frontend node_modules present.
    goto :create_dirs
)

echo [SETUP] Installing frontend npm packages (this may take 1-2 minutes)...
cd /d "%FRONTEND%"
call npm install
if errorlevel 1 goto :err_npm_deps
echo [OK]    Frontend npm packages installed successfully.

:create_dirs
echo.

:: ------------------------------------------------------------
:: Ensure runtime data directories
:: ------------------------------------------------------------
if not exist "%BACKEND%\uploads" mkdir "%BACKEND%\uploads"
if not exist "%BACKEND%\exports" mkdir "%BACKEND%\exports"
if not exist "%BACKEND%\chroma_db" mkdir "%BACKEND%\chroma_db"

:: ------------------------------------------------------------
:: Launch Services
:: ------------------------------------------------------------
echo ==========================================================
echo  Launching FinGuard AI Services
echo ==========================================================
echo.
echo [BACKEND]  Starting FastAPI on http://localhost:8000 ...
start "FinGuard Backend" "%ROOT%\run_backend.bat"

echo          Waiting for Backend to initialize...
ping -n 4 127.0.0.1 >nul

echo [FRONTEND] Starting Next.js on http://localhost:3000 ...
start "FinGuard Frontend" "%ROOT%\run_frontend.bat"

echo          Waiting for Frontend to initialize...
ping -n 5 127.0.0.1 >nul

echo.
echo ==========================================================
echo  All FinGuard AI services are running!
echo ==========================================================
echo.
echo   Frontend : http://localhost:3000
echo   Backend  : http://localhost:8000
echo   API Docs : http://localhost:8000/api/docs
echo.
echo   Active AI Models:
echo   - DeepSeek-V3.2  : Fraud Detection and Risk Consensus
echo   - Qwen3-235B     : Long-Context 10-K Processing
echo   - Llama-3.3-70B  : Extraction and Document Chat
echo   - Grok-2 (xAI)   : Dual Quantitative Calculation Auditor
echo   - BGE / Qwen     : Vector RAG Embeddings
echo.
echo ==========================================================
echo Opening FinGuard AI in your default browser...
start "" "http://localhost:3000"

echo.
echo [DONE] Browser opened. Backend and Frontend terminals are active.
echo        Close their individual command windows to stop them.
echo.
exit /b 0

:: ------------------------------------------------------------
:: Error Handlers
:: ------------------------------------------------------------
:err_backend
echo [ERROR] Cannot find backend\main.py
echo         Project root detected as: %ROOT%
pause & exit /b 1

:err_frontend
echo [ERROR] Cannot find frontend\package.json
echo         Project root detected as: %ROOT%
pause & exit /b 1

:err_env
echo [ERROR] Missing backend\.env file!
echo         Please create backend\.env with your API keys.
pause & exit /b 1

:err_python
echo [ERROR] No working Python installation was found.
echo         Please install Python 3.10+ from python.org or via uv.
pause & exit /b 1

:err_node
echo [ERROR] Node.js was not found in your PATH.
echo         Please install Node.js (v18+) from https://nodejs.org
pause & exit /b 1

:err_py_deps
echo [ERROR] Failed to install Python dependencies from backend\requirements.txt.
pause & exit /b 1

:err_npm_deps
echo [ERROR] Failed to install frontend npm dependencies.
pause & exit /b 1
