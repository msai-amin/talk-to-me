from datetime import datetime
from typing import Dict, List, Any, Optional
from pydantic import BaseModel, UUID4


class CueBase(BaseModel):
    id: str
    title: str
    bullets: List[str]


class CueRead(CueBase):
    pass


class AttemptCreate(BaseModel):
    cue_id: str


class AttemptRead(BaseModel):
    id: str
    created_at: datetime
    cue_id: str
    audio_path: str
    transcript: str
    features: Dict[str, Any]
    scores: Dict[str, float]
    overall: float
    feedback: str
    duration_sec: int
    wpm: float
    prep_seconds: int
    speak_seconds: int


class ASRResponse(BaseModel):
    transcript: str
    duration_sec: int


class HealthResponse(BaseModel):
    status: str


class AttemptListResponse(BaseModel):
    attempts: List[AttemptRead]
    total: int
    page: int
    size: int
