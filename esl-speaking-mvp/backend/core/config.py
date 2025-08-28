"""
Configuration Module - Manages all the settings for our application

This module handles:
- Database connection settings
- File storage locations
- API keys and external service URLs
- Audio recording settings

Think of it as the "control panel" for our application.
"""
import os
from pathlib import Path
from typing import Optional
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """
    Settings class - Defines all configuration options for our application
    
    Each setting has a default value and can be overridden by environment variables
    or a .env file. This makes it easy to configure the app for different environments
    (development, testing, production).
    """
    
    # Database Configuration
    # Where to store our data (SQLite for development, PostgreSQL for production)
    # Use absolute path to avoid working directory issues
    # Go up 3 levels: core -> backend -> esl-speaking-mvp -> esl_speaking.db
    DATABASE_URL: str = f"sqlite:///{Path(__file__).parent.parent.parent / 'esl_speaking.db'}"
    
    # Speech Recognition (ASR) Configuration
    # Path to custom Whisper model (optional - uses default if not specified)
    ASR_MODEL_PATH: Optional[str] = None
    
    # Language Model Configuration
    # URL for local LLM service (optional - uses template feedback if not specified)
    LLM_BASE_URL: Optional[str] = None
    
    # File Storage Configuration
    # Where to save audio recordings and other files
    # Use absolute path to avoid working directory issues
    # Go up 3 levels: core -> backend -> esl-speaking-mvp -> storage
    STORAGE_DIR: str = str(Path(__file__).parent.parent.parent / "storage")
    
    # Audio Recording Configuration
    # Sample rate: How many times per second we capture sound (16kHz is standard for speech)
    AUDIO_SAMPLE_RATE: int = 16000
    # Channels: Mono (1) or Stereo (2) - Mono is better for speech analysis
    AUDIO_CHANNELS: int = 1
    
    class Config:
        env_file = ".env"


settings = Settings()

# Ensure storage directory exists
storage_path = Path(settings.STORAGE_DIR)
storage_path.mkdir(exist_ok=True)
(storage_path / "audio").mkdir(exist_ok=True)
