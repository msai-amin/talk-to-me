from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from core.schemas import CueRead
from core.db import get_db
from core.cues import get_all_cues

router = APIRouter()


@router.get("/cues", response_model=List[CueRead])
async def get_cues(db: Session = Depends(get_db)):
    """Get all available IELTS Part 2 cue cards"""
    return get_all_cues()
