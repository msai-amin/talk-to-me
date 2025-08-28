from typing import List, Dict, Any
from .models import Cue
from .db import SessionLocal


# IELTS Part 2 cue cards (paraphrased for authenticity)
CUES = [
    {
        "id": "travel-memorable-journey",
        "title": "Describe a memorable journey you took",
        "bullets": ["where you went", "who you traveled with", "what you did", "why it was memorable"]
    },
    {
        "id": "person-admire",
        "title": "Talk about a person you admire",
        "bullets": ["who this person is", "how you know them", "what they do", "why you admire them"]
    },
    {
        "id": "place-visited",
        "title": "Describe a place you have visited",
        "bullets": ["where it is", "when you went there", "what you saw", "how you felt about it"]
    },
    {
        "id": "event-celebration",
        "title": "Talk about a celebration or event you attended",
        "bullets": ["what the event was", "when it happened", "who was there", "what made it special"]
    },
    {
        "id": "object-important",
        "title": "Describe an object that is important to you",
        "bullets": ["what it is", "how you got it", "how long you've had it", "why it's important"]
    },
    {
        "id": "activity-enjoy",
        "title": "Talk about an activity you enjoy doing",
        "bullets": ["what the activity is", "how often you do it", "where you do it", "why you enjoy it"]
    },
    {
        "id": "memory-childhood",
        "title": "Describe a memory from your childhood",
        "bullets": ["what happened", "how old you were", "where you were", "why you remember it"]
    },
    {
        "id": "food-favorite",
        "title": "Talk about your favorite food",
        "bullets": ["what it is", "how it's prepared", "when you eat it", "why you like it"]
    },
    {
        "id": "skill-learned",
        "title": "Describe a skill you have learned",
        "bullets": ["what the skill is", "how you learned it", "how long it took", "how useful it is"]
    },
    {
        "id": "book-movie",
        "title": "Talk about a book or movie you enjoyed",
        "bullets": ["what it was about", "when you experienced it", "who was in it", "why you liked it"]
    }
]


def get_all_cues() -> List[Dict[str, Any]]:
    """Get all available cue cards"""
    return CUES


def seed_cues_to_db():
    """Seed cue cards into database"""
    db = SessionLocal()
    try:
        for cue_data in CUES:
            existing = db.query(Cue).filter(Cue.id == cue_data["id"]).first()
            if not existing:
                cue = Cue(**cue_data)
                db.add(cue)
        db.commit()
    except Exception as e:
        db.rollback()
        raise e
    finally:
        db.close()
