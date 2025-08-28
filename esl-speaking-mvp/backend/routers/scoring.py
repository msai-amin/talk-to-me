from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Dict, Any
from core.db import get_db
from core.models import Attempt
from core.scoring import get_score_explanation

router = APIRouter()


@router.get("/scoring/explanation/{attempt_id}")
async def get_scoring_explanation(attempt_id: str, db: Session = Depends(get_db)):
    """Get detailed explanation of how scores were calculated"""
    
    attempt = db.query(Attempt).filter(Attempt.id == attempt_id).first()
    if not attempt:
        raise HTTPException(status_code=404, detail="Attempt not found")
    
    explanation = get_score_explanation(attempt.scores, attempt.features)
    
    return {
        "attempt_id": attempt_id,
        "explanation": explanation,
        "features": attempt.features,
        "scores": attempt.scores
    }


@router.get("/scoring/features/{attempt_id}")
async def get_attempt_features(attempt_id: str, db: Session = Depends(get_db)):
    """Get detailed features for an attempt"""
    
    attempt = db.query(Attempt).filter(Attempt.id == attempt_id).first()
    if not attempt:
        raise HTTPException(status_code=404, detail="Attempt not found")
    
    return {
        "attempt_id": attempt_id,
        "features": attempt.features,
        "feature_summary": {
            "wpm": attempt.features.get("wpm", 0),
            "fillers_per_min": attempt.features.get("fillers_per_min", 0),
            "ttr": attempt.features.get("ttr", 0),
            "grammar_errors": attempt.features.get("grammar_errors_per_100_tokens", 0),
            "mean_pause_ms": attempt.features.get("mean_pause_ms", 0)
        }
    }
