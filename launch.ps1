$ErrorActionPreference = "Stop"

$Host.UI.RawUI.WindowTitle = "FinGuard AI Launcher"

Write-Host ""
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "   FinGuard AI - Financial Risk Intelligence Platform      " -ForegroundColor Blue
Write-Host "   Powered by Nebius AI Studio and Grok (xAI) Engine       " -ForegroundColor DarkGray
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host ""

$Root = $PSScriptRoot
if (Test-Path (Join-Path $Root "Finguard-Ai-main\backend\main.py")) {
    $Root = Join-Path $Root "Finguard-Ai-main"
}
$Backend = Join-Path $Root "backend"
$Frontend = Join-Path $Root "frontend"

# -- Sanity checks ---------------------------------------------
Write-Host "[CHECK] Verifying project structure..." -ForegroundColor Yellow

if (-Not (Test-Path (Join-Path $Backend "main.py"))) {
    Write-Host "[ERROR] Cannot find backend\main.py in $Backend" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}

if (-Not (Test-Path (Join-Path $Frontend "package.json"))) {
    Write-Host "[ERROR] Cannot find frontend\package.json in $Frontend" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}

if (-Not (Test-Path (Join-Path $Backend ".env"))) {
    Write-Host "[ERROR] Missing backend\.env file!" -ForegroundColor Red
    Write-Host "        Please create backend\.env and set your API keys."
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host "[OK]    Project structure verified.`n" -ForegroundColor Green

# -- Check Python -----------------------------------------------
Write-Host "[CHECK] Checking Python runtime..." -ForegroundColor Yellow
$PyCmd = $null
$candidates = @(
    (Join-Path $Backend ".venv\Scripts\python.exe"),
    (Join-Path $Root ".venv\Scripts\python.exe"),
    (Join-Path $Root "venv\Scripts\python.exe"),
    "$env:USERPROFILE\AppData\Roaming\uv\python\cpython-3.13-windows-x86_64-none\python.exe",
    "$env:USERPROFILE\AppData\Roaming\uv\python\cpython-3.13.12-windows-x86_64-none\python.exe",
    "$env:USERPROFILE\.local\bin\python3.14.exe",
    "$env:USERPROFILE\AppData\Roaming\uv\python\cpython-3.14-windows-x86_64-none\python.exe",
    "python",
    "py",
    "python3"
)

foreach ($c in $candidates) {
    if (Test-Path $c) {
        try {
            $testOut = & $c -c "import sys; print(sys.version)" 2>$null
            if ($LASTEXITCODE -eq 0 -and $testOut) {
                $PyCmd = $c
                break
            }
        } catch {}
    } elseif ($c -in @("python", "py", "python3")) {
        try {
            $testOut = & $c -c "import sys; print(sys.version)" 2>$null
            if ($LASTEXITCODE -eq 0 -and $testOut) {
                $PyCmd = $c
                break
            }
        } catch {}
    }
}

if (-Not $PyCmd) {
    Write-Host "[ERROR] Python 3.10+ not found. Please install Python from python.org or via uv." -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}

$PyVersion = & $PyCmd --version 2>&1
Write-Host "[OK]    Python ($PyCmd): $PyVersion`n" -ForegroundColor Green

# -- Check Node.js ----------------------------------------------
Write-Host "[CHECK] Checking Node.js..." -ForegroundColor Yellow
try {
    $null = Get-Command node -ErrorAction Stop
    $NodeVersion = & node --version 2>&1
    Write-Host "[OK]    Node.js $NodeVersion found.`n" -ForegroundColor Green
} catch {
    Write-Host "[ERROR] Node.js not found. Please install from https://nodejs.org" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}

# -- Install Python deps if needed ------------------------------
Write-Host "[SETUP] Checking Python dependencies..." -ForegroundColor Yellow
$PyDepCheck = & $PyCmd -c "import fastapi, uvicorn, sqlalchemy" 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "[SETUP] Installing Python packages (first run)..." -ForegroundColor Yellow
    $uvExe = "$env:USERPROFILE\.local\bin\uv.exe"
    if (Test-Path $uvExe) {
        & $uvExe pip install -r "$Backend\requirements.txt" --python $PyCmd
    } else {
        & $PyCmd -m pip install -r "$Backend\requirements.txt"
    }
    if ($LASTEXITCODE -ne 0) {
        Write-Host "[ERROR] Failed to install Python dependencies." -ForegroundColor Red
        Read-Host "Press Enter to exit"
        exit 1
    }
    Write-Host "[OK]    Python packages installed.`n" -ForegroundColor Green
} else {
    Write-Host "[OK]    Python dependencies already installed.`n" -ForegroundColor Green
}

# -- Install Node deps if needed --------------------------------
Write-Host "[SETUP] Checking Node.js dependencies..." -ForegroundColor Yellow
if (-Not (Test-Path (Join-Path $Frontend "node_modules"))) {
    Write-Host "[SETUP] Installing npm packages (first run, may take 1-2 minutes)..." -ForegroundColor Yellow
    Push-Location $Frontend
    try {
        & npm install
        if ($LASTEXITCODE -ne 0) {
            Write-Host "[ERROR] Failed to install npm packages." -ForegroundColor Red
            Read-Host "Press Enter to exit"
            exit 1
        }
    } finally {
        Pop-Location
    }
    Write-Host "[OK]    Node packages installed.`n" -ForegroundColor Green
} else {
    Write-Host "[OK]    Node.js dependencies already installed.`n" -ForegroundColor Green
}

# -- Create runtime dirs ---------------------------------------
$dirs = @("uploads", "exports", "chroma_db")
foreach ($d in $dirs) {
    $p = Join-Path $Backend $d
    if (-Not (Test-Path $p)) { New-Item -ItemType Directory -Path $p -Force | Out-Null }
}

# -- Start Backend & Frontend ----------------------------------
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host " Starting FinGuard AI Services" -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan

Write-Host "[BACKEND]  Starting FastAPI on http://localhost:8000 ..." -ForegroundColor Blue
Start-Process cmd -ArgumentList "/k `"title FinGuard AI Backend && cd /d `"$Backend`" && `"$PyCmd`" -m uvicorn main:app --reload --port 8000 --host 127.0.0.1`""

Start-Sleep -Seconds 3

Write-Host "[FRONTEND] Starting Next.js on http://localhost:3000 ..." -ForegroundColor Green
Start-Process cmd -ArgumentList "/k `"title FinGuard AI Frontend && cd /d `"$Frontend`" && npm run dev`""

Start-Sleep -Seconds 5

Write-Host ""
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host " All services started!" -ForegroundColor Green
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "   Frontend : http://localhost:3000" -ForegroundColor Blue
Write-Host "   Backend  : http://localhost:8000" -ForegroundColor Blue
Write-Host "   API Docs : http://localhost:8000/api/docs" -ForegroundColor Blue
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host ""
Read-Host "Press Enter to open the app in your browser"

Start-Process "http://localhost:3000"
Write-Host "[DONE] Browser opened. Close the service windows to stop." -ForegroundColor Green
