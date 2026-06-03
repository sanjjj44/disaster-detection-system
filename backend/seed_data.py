import os
import sys

# Ensure the backend package is discoverable
sys.path.append(os.path.abspath(os.path.dirname(__file__)))

from database import init_db, get_db
from models import DisasterEvent, DisasterTypeEnum, SeverityEnum, StatusEnum
from sqlalchemy.orm import Session
from datetime import datetime


def seed():
    # Initialize tables
    init_db()
    db: Session = next(get_db())
    # Check if any events exist
    existing = db.query(DisasterEvent).first()
    if existing:
        print("Database already contains data; skipping seeding.")
        return
    sample = DisasterEvent(
        event_name="Sample Earthquake",
        disaster_type=DisasterTypeEnum.Earthquake,
        location="Fake City",
        latitude=12.34,
        longitude=56.78,
        event_date=datetime.utcnow(),
        severity_level=SeverityEnum.High,
        description="A sample earthquake for testing.",
        status=StatusEnum.Ongoing,
        created_by_user_id=None,
    )
    db.add(sample)
    db.commit()
    db.refresh(sample)
    print(f"Inserted sample DisasterEvent with id {sample.disaster_id}")

if __name__ == "__main__":
    seed()
