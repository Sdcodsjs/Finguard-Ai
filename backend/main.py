"""
FinGuard AI — FastAPI Application Entry Point
"""
import os
import structlog
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.responses import JSONResponse, HTMLResponse, RedirectResponse

from config import get_settings
from db.database import create_tables
from api.auth import router as auth_router
from api.reports import router as reports_router
from api.analysis import router as analysis_router
from api.chat import router as chat_router
from api.features import (
    portfolio_router, watchlist_router, alerts_router,
    earnings_router, annotations_router, export_router,
    compare_router, admin_router,
)
from api.extra_routes import (
    diff_router, benchmark_router, news_router, insider_router,
)
from api.institutional import router as institutional_router
from api.institutional_v2 import router as institutional_v2_router
from api.institutional_v3 import router as institutional_v3_router
from api.institutional_v4 import router as institutional_v4_router
from api.institutional_v5 import router as institutional_v5_router
from api.institutional_v6 import router as institutional_v6_router
from api.institutional_v2 import router as institutional_v2_router
from api.institutional_v3 import router as institutional_v3_router
from api.institutional_v4 import router as institutional_v4_router
from api.institutional_v5 import router as institutional_v5_router
from api.institutional_v6 import router as institutional_v6_router
from api.institutional_v2 import router as institutional_v2_router
from api.institutional_v3 import router as institutional_v3_router
from api.institutional_v4 import router as institutional_v4_router
from api.institutional_v5 import router as institutional_v5_router
from api.institutional_v6 import router as institutional_v6_router

log = structlog.get_logger()
settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup: create DB tables and required directories."""
    log.info("finguard_starting", environment=settings.environment)
    await create_tables()
    os.makedirs(settings.upload_dir, exist_ok=True)
    os.makedirs(settings.export_dir, exist_ok=True)
    os.makedirs(settings.chroma_persist_dir, exist_ok=True)

    # Validate Nebius config on startup
    missing_models = []
    for tier in ["reasoning", "long_context", "extraction", "chat", "embedding"]:
        try:
            settings.get_model(tier)
        except ValueError:
            missing_models.append(f"NEBIUS_{tier.upper()}_MODEL")

    if missing_models:
        log.warning(
            "nebius_models_not_configured",
            missing=missing_models,
            note="Set these env vars before running analysis. See .env.example.",
        )

    log.info("finguard_ready")
    yield
    log.info("finguard_shutdown")


app = FastAPI(
    title="FinGuard AI",
    description=(
        "Enterprise Financial Risk Intelligence Platform. "
        "Powered by Open Models on Nebius Token Factory."
    ),
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
)

@app.get("/", response_class=HTMLResponse)
async def root(request: Request):
    accept = request.headers.get("accept", "")
    if "text/html" in accept:
        return HTMLResponse(content="""<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>FinGuard AI — Backend Active</title>
    <style>
        body { background: #080d1a; color: #f1f5f9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; }
        .card { background: #0f172a; border: 1px solid #1e293b; border-radius: 16px; padding: 40px; max-width: 520px; text-align: center; box-shadow: 0 20px 40px rgba(0,0,0,0.5); }
        h1 { font-size: 26px; margin: 12px 0 8px; color: #38bdf8; font-weight: 700; }
        p { color: #94a3b8; font-size: 14px; line-height: 1.6; margin-bottom: 28px; }
        .btn-group { display: flex; flex-direction: column; gap: 12px; }
        .btn { display: block; padding: 12px 20px; border-radius: 8px; font-weight: 600; font-size: 14px; text-decoration: none; transition: 0.2s; }
        .btn-primary { background: #2563eb; color: #fff; box-shadow: 0 4px 14px rgba(37,99,235,0.4); }
        .btn-primary:hover { background: #1d4ed8; }
        .btn-secondary { background: #1e293b; color: #38bdf8; border: 1px solid #334155; }
        .btn-secondary:hover { background: #334155; }
        .status { display: inline-flex; align-items: center; gap: 8px; font-size: 12px; color: #34d399; background: rgba(52,211,153,0.1); padding: 5px 14px; border-radius: 9999px; font-weight: 500; border: 1px solid rgba(52,211,153,0.2); }
        .dot { width: 8px; height: 8px; border-radius: 50%; background: #34d399; animation: pulse 2s infinite; }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
    </style>
</head>
<body>
    <div class="card">
        <div class="status"><span class="dot"></span> FinGuard FastAPI Backend Active</div>
        <h1>FinGuard AI Platform</h1>
        <p>The backend API server and multi-agent neural engines are running. To access the user dashboard and web interface, open the Next.js frontend below.</p>
        <div class="btn-group">
            <a href="http://localhost:3000" class="btn btn-primary">Open Web Application UI (http://localhost:3000) &rarr;</a>
            <a href="/docs" class="btn btn-secondary">Explore Interactive Swagger API Docs (/docs)</a>
        </div>
    </div>
</body>
</html>""")
    return JSONResponse(
        content={
            "service": "FinGuard AI Backend API",
            "status": "running",
            "documentation": "/docs",
            "frontend_url": "http://localhost:3000",
        }
    )

# ── Middleware ─────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routes ─────────────────────────────────────────────────────
app.include_router(auth_router)
app.include_router(reports_router)
app.include_router(analysis_router)
app.include_router(chat_router)
app.include_router(portfolio_router)
app.include_router(watchlist_router)
app.include_router(alerts_router)
app.include_router(earnings_router)
app.include_router(annotations_router)
app.include_router(export_router)
app.include_router(compare_router)
app.include_router(admin_router)
app.include_router(diff_router)
app.include_router(benchmark_router)
app.include_router(news_router)
app.include_router(insider_router)
app.include_router(institutional_router)
app.include_router(institutional_v2_router)
app.include_router(institutional_v3_router)
app.include_router(institutional_v4_router)
app.include_router(institutional_v5_router)
app.include_router(institutional_v6_router)
app.include_router(institutional_v2_router)
app.include_router(institutional_v3_router)
app.include_router(institutional_v4_router)
app.include_router(institutional_v5_router)
app.include_router(institutional_v6_router)
app.include_router(institutional_v2_router)
app.include_router(institutional_v3_router)
app.include_router(institutional_v4_router)
app.include_router(institutional_v5_router)
app.include_router(institutional_v6_router)


@app.get("/api/health")
async def health():
    return {
        "status": "ok",
        "service": "FinGuard AI",
        "nebius_base_url": settings.nebius_base_url,
        "models_configured": {
            "reasoning": bool(settings.nebius_reasoning_model),
            "long_context": bool(settings.nebius_long_context_model),
            "extraction": bool(settings.nebius_extraction_model),
            "chat": bool(settings.nebius_chat_model),
            "embedding": bool(settings.nebius_embedding_model),
        },
    }


@app.get("/{frontend_path:path}")
async def redirect_browser_to_frontend(request: Request, frontend_path: str):
    # Only redirect browser requests that are NOT API endpoints or docs
    if frontend_path.startswith(("api", "docs", "redoc", "openapi.json")):
        return JSONResponse(status_code=404, content={"detail": f"Route /{frontend_path} not found"})
    if "text/html" in request.headers.get("accept", ""):
        return RedirectResponse(url=f"http://localhost:3000/{frontend_path}")
    return JSONResponse(status_code=404, content={"detail": f"Not found. Access web UI at http://localhost:3000/{frontend_path}"})


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    log.error("unhandled_exception", path=str(request.url), error=str(exc))
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error. Please try again."},
    )
