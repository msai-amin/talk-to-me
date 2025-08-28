from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List
from core.schemas import AttemptCreate, AttemptRead, AttemptListResponse
from core.db import get_db
from core.models import Attempt
from core.asr import asr_service
from core.features import extract_features
from core.scoring import score_attempt
from core.feedback import generate_feedback
from core.storage import audio_storage
from core.utils import calculate_wpm

router = APIRouter()


@router.post("/attempts", response_model=AttemptRead)
async def create_attempt(
    audio_file: UploadFile = File(...),
    cue_id: str = Form(...),
    db: Session = Depends(get_db)
):
    """Create a new speaking attempt"""
    
    # Validate file type
    if not audio_file.content_type or not audio_file.content_type.startswith('audio/'):
        raise HTTPException(status_code=400, detail="File must be an audio file")
    
    try:
        # Read and save audio
        audio_data = await audio_file.read()
        file_extension = audio_file.filename.split('.')[-1] if audio_file.filename else 'wav'
        
        audio_path = audio_storage.save_audio(audio_data, file_extension)
        
        # Get full path for processing
        full_audio_path = audio_storage.get_audio_path(audio_path)
        
        if not full_audio_path:
            raise HTTPException(status_code=500, detail="Failed to save audio file")
        
        # Transcribe audio
        transcript, duration_sec = asr_service.transcribe(str(full_audio_path))
        
        # Extract features
        features = extract_features(transcript, duration_sec, str(full_audio_path))
        
        # Calculate WPM
        word_count = len(transcript.split())
        wpm = calculate_wpm(word_count, duration_sec)
        
        # Score the attempt
        scores = score_attempt(features)
        
        # Generate feedback
        feedback = generate_feedback(transcript, features, scores)
        
        # Create attempt record
        attempt = Attempt(
            cue_id=cue_id,
            audio_path=audio_path,
            transcript=transcript,
            features=features,
            scores=scores,
            overall=scores["overall"],
            feedback=feedback,
            duration_sec=int(duration_sec),
            wpm=wpm,
            prep_seconds=60,
            speak_seconds=120
        )
        
        db.add(attempt)
        db.commit()
        db.refresh(attempt)
        
        # Convert SQLAlchemy model to Pydantic response object
        return AttemptRead(
            id=attempt.id,
            created_at=attempt.created_at,
            cue_id=attempt.cue_id,
            audio_path=attempt.audio_path,
            transcript=attempt.transcript,
            features=attempt.features,
            scores=attempt.scores,
            overall=attempt.overall,
            feedback=attempt.feedback,
            duration_sec=attempt.duration_sec,
            wpm=attempt.wpm,
            prep_seconds=attempt.prep_seconds,
            speak_seconds=attempt.speak_seconds
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to create attempt: {str(e)}")


@router.get("/attempts", response_model=AttemptListResponse)
async def get_attempts(
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db)
):
    """Get paginated list of attempts"""
    
    # Get total count
    total = db.query(Attempt).count()
    
    # Get paginated results
    attempts = db.query(Attempt).order_by(Attempt.created_at.desc()).offset((page - 1) * size).limit(size).all()
    
    # Convert SQLAlchemy models to Pydantic response objects
    attempt_responses = []
    for attempt in attempts:
        attempt_responses.append(AttemptRead(
            id=attempt.id,
            created_at=attempt.created_at,
            cue_id=attempt.cue_id,
            audio_path=attempt.audio_path,
            transcript=attempt.transcript,
            features=attempt.features,
            scores=attempt.scores,
            overall=attempt.overall,
            feedback=attempt.feedback,
            duration_sec=attempt.duration_sec,
            wpm=attempt.wpm,
            prep_seconds=attempt.prep_seconds,
            speak_seconds=attempt.speak_seconds
        ))
    
    return AttemptListResponse(
        attempts=attempt_responses,
        total=total,
        page=page,
        size=size
    )


@router.get("/attempts/{attempt_id}", response_model=AttemptRead)
async def get_attempt(attempt_id: str, db: Session = Depends(get_db)):
    """Get specific attempt by ID"""
    
    attempt = db.query(Attempt).filter(Attempt.id == attempt_id).first()
    if not attempt:
        raise HTTPException(status_code=404, detail="Attempt not found")
    
    # Convert SQLAlchemy model to Pydantic response object
    return AttemptRead(
        id=attempt.id,
        created_at=attempt.created_at,
        cue_id=attempt.cue_id,
        audio_path=attempt.audio_path,
        transcript=attempt.transcript,
        features=attempt.features,
        scores=attempt.scores,
        overall=attempt.overall,
        feedback=attempt.feedback,
        duration_sec=attempt.duration_sec,
        wpm=attempt.wpm,
        prep_seconds=attempt.prep_seconds,
        speak_seconds=attempt.speak_seconds
    )
