"""
MediSync AI Service - FastAPI Python Microservice
Handles: Medical NLP, Speech-to-Text, LLM Integration, Claims AI
"""
import os
import json
import logging
from contextlib import asynccontextmanager
from typing import AsyncIterator

from fastapi import FastAPI, HTTPException, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware

from app.routes import notes, transcription, claims, coding, predict
from app.services.ai_engine import AIEngine
from app.core.config import settings

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    """Application lifespan — startup and shutdown tasks."""
    logger.info("🚀 Starting MediSync AI Service...")
    app.state.ai_engine = AIEngine(
        anthropic_key=settings.ANTHROPIC_API_KEY,
        openai_key=settings.OPENAI_API_KEY,
    )
    logger.info("✅ AI Engine initialized")
    yield
    logger.info("🛑 Shutting down AI Service...")


app = FastAPI(
    title="MediSync AI Engine",
    description="Medical NLP, Speech-to-Text, and Clinical Intelligence APIs",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Restrict in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(notes.router, prefix="/api/ai", tags=["Clinical Notes"])
app.include_router(transcription.router, prefix="/api/ai", tags=["Transcription"])
app.include_router(claims.router, prefix="/api/ai", tags=["Claims AI"])
app.include_router(coding.router, prefix="/api/ai", tags=["Medical Coding"])
app.include_router(predict.router, prefix="/api/ai", tags=["Predictive Analytics"])


@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "medisync-ai", "version": "1.0.0"}


@app.get("/")
async def root():
    return {"message": "MediSync AI Engine - Healthcare Intelligence Platform"}
