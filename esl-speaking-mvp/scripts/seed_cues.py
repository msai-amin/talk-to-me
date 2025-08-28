#!/usr/bin/env python3
"""
Seed script to populate the database with IELTS Part 2 cue cards
"""

import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'backend'))

from core.db import init_db, SessionLocal
from core.cues import seed_cues_to_db, CUES


def main():
    """Main seeding function"""
    print("Initializing database...")
    init_db()
    
    print("Seeding cue cards...")
    try:
        seed_cues_to_db()
        print(f"Successfully seeded {len(CUES)} cue cards")
        
        # Verify seeding
        db = SessionLocal()
        try:
            from core.models import Cue
            cue_count = db.query(Cue).count()
            print(f"Database now contains {cue_count} cue cards")
        finally:
            db.close()
            
    except Exception as e:
        print(f"Error seeding cues: {e}")
        sys.exit(1)
    
    print("Seeding completed successfully!")


if __name__ == "__main__":
    main()
