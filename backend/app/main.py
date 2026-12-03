import os
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, JSONResponse
from .database import engine, Base, SessionLocal
from .models import Workflow
from .templates_data import PRESET_TEMPLATES
from .routers import workflows, execution, templates

# Create database tables
Base.metadata.create_all(bind=engine)


def _seed_preset_templates():
    db = SessionLocal()
    try:
        existing_ids = {row[0] for row in db.query(Workflow.id).all()}
        added = False
        for t in PRESET_TEMPLATES:
            if t["id"] not in existing_ids:
                db.add(Workflow(
                    id=t["id"],
                    name=t["name"],
                    description=t["description"],
                    graph_data=t["graph_data"]
                ))
                added = True
        if added:
            db.commit()
    finally:
        db.close()


_seed_preset_templates()

app = FastAPI(
    title="AgentFlow - Multi-Agent Visual Platform API",
    description="Drag-and-Drop Multi-Agent System Engine with FastAPI & SQLAlchemy",
    version="1.0.0"
)

# CORS — allow any deployed frontend, embedded widget, or API client
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── API Routers (registered BEFORE static files so /api/* takes priority) ──
app.include_router(workflows.router)
app.include_router(execution.router)
app.include_router(templates.templates_router)
app.include_router(templates.tools_router)

@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "service": "AgentFlow Backend",
        "database": "connected (SQLite)",
        "features": ["multi_agent", "supervisor", "tool_calling", "sse_streaming"]
    }

# ── Serve built React frontend from /frontend/dist ──────────────────────────
# Resolve path relative to this file: backend/app/main.py → go up 2 levels
_BACKEND_DIR  = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_PROJECT_ROOT = os.path.dirname(_BACKEND_DIR)
_FRONTEND_DIST = os.path.join(_PROJECT_ROOT, "frontend", "dist")

if os.path.isdir(_FRONTEND_DIST):
    # Mount /assets directly so JS/CSS chunks load correctly
    _ASSETS_DIR = os.path.join(_FRONTEND_DIST, "assets")
    if os.path.isdir(_ASSETS_DIR):
        app.mount("/assets", StaticFiles(directory=_ASSETS_DIR), name="assets")

    @app.get("/")
    async def serve_root():
        return FileResponse(os.path.join(_FRONTEND_DIST, "index.html"))

    # Catch-all: for any non-API path, serve index.html (React Router support)
    @app.api_route("/{full_path:path}", methods=["GET"])
    async def serve_spa(full_path: str):
        # Let /api/* fall through to the real API routers above
        if full_path.startswith("api/"):
            return JSONResponse({"detail": "Not Found"}, status_code=404)
        file_path = os.path.join(_FRONTEND_DIST, full_path)
        if os.path.isfile(file_path):
            return FileResponse(file_path)
        return FileResponse(os.path.join(_FRONTEND_DIST, "index.html"))
else:
    @app.get("/")
    def root_no_dist():
        return {
            "message": "AgentFlow API is running. Frontend not yet built.",
            "api_docs": "http://127.0.0.1:8000/docs",
            "hint": "Run 'cd frontend && npm run build' to build the UI, then restart the backend."
        }
