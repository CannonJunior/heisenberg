"""
Heisenberg Backend API
FastAPI server for earnings data and predictions
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routes.earnings import router as earnings_router
from routes.stock import router as stock_router
from routes.earnings_snapshot import router as snapshot_router
from services.database import init_database

app = FastAPI(
    title="Heisenberg API",
    description="API for earnings predictions and uncertainty modeling",
    version="0.1.0"
)

# CORS configuration for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3556", "http://127.0.0.1:3556", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(earnings_router, prefix="/api/earnings", tags=["earnings"])
app.include_router(stock_router, prefix="/api/stock", tags=["stock"])
app.include_router(snapshot_router, prefix="/api/snapshots", tags=["snapshots"])


@app.on_event("startup")
async def startup_event():
    """Initialize database on startup."""
    init_database()


@app.get("/")
async def root():
    """Health check endpoint."""
    return {"status": "ok", "service": "heisenberg-api", "version": "0.1.0"}


@app.get("/api/health")
async def health():
    """Health check endpoint."""
    return {"status": "healthy"}
