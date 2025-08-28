"""
Database Models - This file defines the structure of our database tables
Think of it as the blueprint for how we store information about speaking attempts
"""
from datetime import datetime
from typing import Dict, Any
from sqlalchemy import Column, String, DateTime, Integer, Float, Text, JSON
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.dialects.postgresql import UUID
import uuid

# This creates a base class that all our database models will inherit from
Base = declarative_base()


class Attempt(Base):
    """
    Attempt Model - Stores information about each speaking practice session
    
    This table keeps track of:
    - When someone practiced (created_at)
    - What topic they spoke about (cue_id)
    - Their audio recording (audio_path)
    - What they said (transcript)
    - Analysis of their speech (features)
    - Their IELTS scores (scores)
    - Overall performance (overall)
    - Feedback for improvement (feedback)
    - How long they spoke (duration_sec)
    - How fast they spoke (wpm = words per minute)
    """
    __tablename__ = "attempts"  # Name of the database table
    
    # Unique identifier for each attempt (like a serial number)
    # Using String for SQLite compatibility, but still generating UUID strings
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4))
    
    # When this attempt was created
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Which speaking topic they chose
    cue_id = Column(String, nullable=False)
    
    # Where their audio file is stored on the computer
    audio_path = Column(String, nullable=False)
    
    # What they actually said (converted from speech to text)
    transcript = Column(Text, nullable=False)
    
    # Detailed analysis of their speech (speed, pauses, vocabulary, etc.)
    features = Column(JSON, nullable=False)
    
    # Their IELTS scores in four areas: Fluency, Vocabulary, Grammar, Pronunciation
    scores = Column(JSON, nullable=False)
    
    # Overall IELTS band score (average of the four areas)
    overall = Column(Float, nullable=False)
    
    # Personalized feedback and practice suggestions
    feedback = Column(Text, nullable=False)
    
    # How long they spoke in seconds
    duration_sec = Column(Integer, nullable=False)
    
    # How fast they spoke (words per minute)
    wpm = Column(Float, nullable=False)
    
    # How long they prepared (usually 60 seconds)
    prep_seconds = Column(Integer, default=60)
    
    # How long they spoke (usually 120 seconds)
    speak_seconds = Column(Integer, default=120)


class Cue(Base):
    """
    Cue Model - Stores the speaking topics that students can practice
    
    Each cue card contains:
    - A main topic (like "Describe a memorable journey")
    - Bullet points to guide their response
    - This follows the IELTS Speaking Part 2 format
    """
    __tablename__ = "cues"  # Name of the database table
    
    # Unique identifier for the topic (like "travel-memorable-journey")
    id = Column(String, primary_key=True)
    
    # The main speaking topic (e.g., "Describe a memorable journey you took")
    title = Column(String, nullable=False)
    
    # Bullet points to guide the student's response (e.g., ["where you went", "who you traveled with"])
    bullets = Column(JSON, nullable=False)
