"""
Main FastAPI Application - The heart of our backend server

This file:
1. Creates the web server that handles requests
2. Sets up database connections
3. Loads initial data (cue cards)
4. Configures security (CORS)
5. Connects all the different parts (routers)

Think of it as the "main office" that coordinates all the different departments.
"""
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from core.db import init_db          # Database setup
from core.cues import seed_cues_to_db # Load speaking topics
from routers import health, cues, asr, attempts, scoring  # Different API endpoints

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifespan events for FastAPI app"""
    # Startup
    init_db()
    try:
        seed_cues_to_db()
        print("Database initialized and seeded successfully")
    except Exception as e:
        print(f"Warning: Could not seed database: {e}")
    
    yield
    
    # Shutdown (if needed)
    pass

# Create FastAPI app
app = FastAPI(
    title="ESL Speaking Test Coach",
    description="IELTS Speaking Part 2 practice and assessment platform",
    version="1.0.0",
    lifespan=lifespan
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],  # React dev servers
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(health.router, tags=["health"])
app.include_router(cues.router, prefix="/api", tags=["cues"])
app.include_router(asr.router, prefix="/api", tags=["asr"])
app.include_router(attempts.router, prefix="/api", tags=["attempts"])
app.include_router(scoring.router, prefix="/api", tags=["scoring"])





@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "message": "ESL Speaking Test Coach API",
        "version": "1.0.0",
        "docs": "/docs"
    }
