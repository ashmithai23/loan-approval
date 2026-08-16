import sys
import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from backend.database.db import init_db
from backend.services.ml_service import ml_service
from backend.api.routes import router as api_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup actions
    init_db()
    if not ml_service.is_loaded:
        ml_service.load_artifacts()
    yield
    # Shutdown actions

app = FastAPI(
    title="AI Loan Approval Prediction & Risk Assessment API",
    description="Production-grade AI/ML REST backend for loan prediction, risk classification, What-If simulation, and XAI factors.",
    version="1.0.0",
    lifespan=lifespan
)

# Enable CORS for React frontend development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API Router
app.include_router(api_router, prefix="/api")

@app.get("/")
def root():
    return {
        "message": "AI Loan Approval Prediction API is active.",
        "documentation": "/docs",
        "health": "/api/health"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.main:app", host="127.0.0.1", port=8050, reload=True)
