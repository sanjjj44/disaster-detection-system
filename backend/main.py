import asyncio
import os
import shutil
import uuid
from datetime import datetime
from typing import List

from fastapi import FastAPI, Depends, HTTPException, UploadFile, File, Form, BackgroundTasks, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session

import database, models, schemas, seed_data

# Initialize database
database.init_db()
seed_data.seed()

app = FastAPI(title="Disaster Damage Detection API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, restrict this to frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = os.path.join(os.path.dirname(__file__), "uploads")
REPORTS_DIR = os.path.join(os.path.dirname(__file__), "reports")
os.makedirs(UPLOAD_DIR, exist_ok=True)
os.makedirs(REPORTS_DIR, exist_ok=True)

app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")
app.mount("/reports", StaticFiles(directory=REPORTS_DIR), name="reports")

analysis_tasks = set()

class ConnectionManager:
    def __init__(self):
        self.active_connections = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)

    async def broadcast(self, message: dict):
        for connection in list(self.active_connections):
            try:
                await connection.send_json(message)
            except Exception:
                self.disconnect(connection)

manager = ConnectionManager()

@app.websocket("/ws/notifications")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)


def get_disaster_or_404(disaster_id: int, db: Session) -> models.DisasterEvent:
    disaster = db.query(models.DisasterEvent).filter(models.DisasterEvent.disaster_id == disaster_id).first()
    if disaster is None:
        raise HTTPException(status_code=404, detail="Disaster event not found")
    return disaster


def create_activity_item(db: Session, disaster_id: int, activity_type: models.ActivityTypeEnum, summary: str, details: str):
    item = models.ActivityFeed(
        disaster_id=disaster_id,
        activity_type=activity_type,
        summary=summary,
        details=details,
    )
    db.add(item)
    db.commit()
    return item


def guess_disaster_type_from_filename(filename: str) -> models.DisasterTypeEnum:
    normalized = filename.lower()
    if 'flood' in normalized or 'river' in normalized or 'storm' in normalized:
        return models.DisasterTypeEnum.Flood
    if 'quake' in normalized or 'seismic' in normalized or 'earth' in normalized:
        return models.DisasterTypeEnum.Earthquake
    if 'fire' in normalized or 'wildfire' in normalized or 'burn' in normalized:
        return models.DisasterTypeEnum.Wildfire
    if 'cyc' in normalized or 'typhoon' in normalized or 'hurricane' in normalized:
        return models.DisasterTypeEnum.Cyclone
    if 'wave' in normalized or 'tsunami' in normalized:
        return models.DisasterTypeEnum.Tsunami
    if 'landslide' in normalized or 'slide' in normalized:
        return models.DisasterTypeEnum.Landslide
    return models.DisasterTypeEnum.Flood


def severity_from_score(score: float) -> models.SeverityEnum:
    if score >= 85:
        return models.SeverityEnum.Critical
    if score >= 65:
        return models.SeverityEnum.High
    if score >= 40:
        return models.SeverityEnum.Medium
    return models.SeverityEnum.Low


def recommendations_for_severity(severity: models.SeverityEnum) -> str:
    if severity == models.SeverityEnum.Critical:
        return "Activate emergency response, deploy search and rescue teams, secure critical infrastructure, and issue mass evac alerts."
    if severity == models.SeverityEnum.High:
        return "Deploy field teams and aerial reconnaissance. Prioritize hospital access and inspect bridges and power systems."
    if severity == models.SeverityEnum.Medium:
        return "Monitor evolving conditions, validate damage assessments, and prepare reinforcement resources."
    return "Continue monitoring and validate data quality for affected regions."


def broadcast_update(message: dict):
    try:
        loop = asyncio.get_event_loop()
        if loop.is_running():
            loop.create_task(manager.broadcast(message))
    except RuntimeError:
        pass


async def simulate_analysis_pipeline(disaster_id: int):
    db = database.SessionLocal()
    try:
        disaster = db.query(models.DisasterEvent).filter(models.DisasterEvent.disaster_id == disaster_id).first()
        if not disaster:
            return

        analysis = db.query(models.BuildingDamageAnalysis).filter(models.BuildingDamageAnalysis.disaster_id == disaster_id).first()
        if analysis is None:
            analysis = models.BuildingDamageAnalysis(
                disaster_id=disaster_id,
                analysis_status=models.ProcessingStatusEnum.Processing,
                analysis_status_message="Starting analysis",
                analysis_started_at=datetime.utcnow(),
            )
            db.add(analysis)
            db.commit()
            db.refresh(analysis)
        else:
            analysis.analysis_status = models.ProcessingStatusEnum.Processing
            analysis.analysis_status_message = "Starting analysis"
            analysis.analysis_started_at = datetime.utcnow()
            db.commit()

        broadcast_update({
            "type": "analysis_update",
            "disaster_id": disaster_id,
            "event_name": disaster.event_name,
            "message": "Analysis started",
            "analysis_status": analysis.analysis_status.value,
            "analysis_progress": analysis.analysis_progress or 0,
        })

        stages = [
            {"label": "Image Preprocessing", "target": 10, "duration": 2.0},
            {"label": "Feature Extraction", "target": 30, "duration": 2.5},
            {"label": "Segmentation", "target": 60, "duration": 3.0},
            {"label": "Damage Classification", "target": 85, "duration": 2.5},
            {"label": "RoI Prioritization", "target": 92, "duration": 1.5},
            {"label": "Entropy Refinement", "target": 97, "duration": 1.0},
            {"label": "Report Generation", "target": 100, "duration": 0.8},
        ]

        for stage in stages:
            analysis.analysis_status_message = stage["label"]
            db.commit()
            start_progress = analysis.analysis_progress or 0
            target = stage["target"]
            total_steps = max(6, int(stage["duration"] * 5))
            progress_step = max(1, (target - start_progress) // total_steps)

            while analysis.analysis_progress < target:
                await asyncio.sleep(stage["duration"] / total_steps)
                analysis.analysis_progress = min(analysis.analysis_progress + progress_step, target)
                db.commit()
                broadcast_update({
                    "type": "analysis_update",
                    "disaster_id": disaster_id,
                    "event_name": disaster.event_name,
                    "message": stage["label"],
                    "analysis_status": analysis.analysis_status.value,
                    "analysis_progress": analysis.analysis_progress,
                })

        analysis.analysis_status = models.ProcessingStatusEnum.Completed
        analysis.analysis_status_message = "Analysis complete"
        analysis.analysis_completed_at = datetime.utcnow()
        analysis.total_buildings_detected = 847
        analysis.no_damage_count = 45
        analysis.minor_damage_count = 123
        analysis.major_damage_count = 234
        analysis.destroyed_count = 445
        analysis.overall_accuracy = 92.4
        analysis.precision = 89.8
        analysis.recall = 91.2
        analysis.f1_score = 90.5
        analysis.estimated_impact_score = 78.3
        analysis.entropy_refinement_count = 18
        analysis.roi_prioritization_count = 12
        analysis.uncertainty_regions_count = 14
        analysis.processing_time_seconds = (datetime.utcnow() - analysis.analysis_started_at).total_seconds() if analysis.analysis_started_at else None
        db.commit()

        if not disaster.disaster_type:
            disaster.disaster_type = guess_disaster_type_from_filename(disaster.event_name or 'flood')
        disaster.severity_level = disaster.severity_level or severity_from_score(analysis.estimated_impact_score)
        disaster.status = models.StatusEnum.Monitoring
        disaster.upload_status = models.UploadStatusEnum.ReportsGenerated
        disaster.progress_percentage = 100
        disaster.last_activity = datetime.utcnow()
        db.commit()

        recommendation_text = recommendations_for_severity(disaster.severity_level)
        report_filename = f"{uuid.uuid4().hex}.pdf"
        report_path = os.path.join(REPORTS_DIR, report_filename)
        with open(report_path, "wb") as report_file:
            report_file.write(b"%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n4 0 obj\n<< /Length 55 >>\nstream\nBT /F1 24 Tf 72 720 Td (Report Placeholder) Tj ET\nendstream\nendobj\n5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\nxref\n0 6\n0000000000 65535 f \n0000000010 00000 n \n0000000064 00000 n \n0000000115 00000 n \n0000000217 00000 n \n0000000313 00000 n \ntrailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n389\n%%EOF")

        report = models.Report(
            disaster_id=disaster_id,
            analysis_id=analysis.analysis_id,
            report_type=models.ReportTypeEnum.Executive,
            report_title=f"{disaster.event_name} Executive Summary",
            report_content="Auto-generated executive report.",
            summary_section="Executive summary of damage assessment.",
            statistics_section='{"buildings_analyzed": 847, "accuracy": 92.4}',
            infrastructure_section='{"critical_alerts": 5}',
            recommendations_section="Auto-generated recommended actions.",
            shared_with_users=None,
            total_pages=14,
            generated_by_user_id=None,
            report_file_url=f"/reports/{report_filename}",
            is_auto_generated=True,
            download_count=0,
        )
        db.add(report)
        db.commit()
        db.refresh(report)

        analysis.generated_report_id = report.report_id
        disaster.upload_status = models.UploadStatusEnum.ReportsGenerated
        disaster.progress_percentage = 100
        disaster.last_activity = datetime.utcnow()
        db.commit()

        create_activity_item(
            db,
            disaster_id,
            models.ActivityTypeEnum.Analysis,
            "Analysis completed",
            f"{analysis.total_buildings_detected} buildings analyzed for {disaster.event_name}",
        )

        broadcast_update({
            "type": "analysis_complete",
            "disaster_id": disaster_id,
            "event_name": disaster.event_name,
            "message": "Analysis complete and report generated.",
            "severity": disaster.severity_level.value if disaster.severity_level else None,
            "confidence": analysis.overall_accuracy,
            "timestamp": datetime.utcnow().isoformat(),
        })
    finally:
        db.close()
        analysis_tasks.discard(disaster_id)


@app.get("/api/disasters", response_model=List[schemas.DisasterEvent])
def read_disasters(skip: int = 0, limit: int = 100, db: Session = Depends(database.get_db)):
    return db.query(models.DisasterEvent).order_by(models.DisasterEvent.created_at.desc()).offset(skip).limit(limit).all()


@app.post("/api/disasters", response_model=schemas.DisasterEvent)
def create_disaster(disaster: schemas.DisasterEventCreate, db: Session = Depends(database.get_db)):
    db_disaster = models.DisasterEvent(**disaster.model_dump())
    db.add(db_disaster)
    db.commit()
    db.refresh(db_disaster)
    create_activity_item(db, db_disaster.disaster_id, models.ActivityTypeEnum.Event, "Event created", f"Disaster event {db_disaster.event_name} created.")
    return db_disaster


@app.get("/api/disasters/{disaster_id}", response_model=schemas.DisasterEvent)
def read_disaster(disaster_id: int, db: Session = Depends(database.get_db)):
    return get_disaster_or_404(disaster_id, db)


@app.delete("/api/disasters/{disaster_id}")
def delete_disaster(disaster_id: int, db: Session = Depends(database.get_db)):
    db_disaster = get_disaster_or_404(disaster_id, db)
    db.delete(db_disaster)
    db.commit()
    return {"ok": True}


@app.post("/api/disasters/{disaster_id}/upload-analyze")
async def upload_and_analyze(
    disaster_id: int,
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    image_type: str = Form("Disaster-Image"),
    db: Session = Depends(database.get_db),
):
    disaster = get_disaster_or_404(disaster_id, db)
    normalized_type = image_type.lower()
    if normalized_type not in {"disaster-image", "metadata", "report"}:
        raise HTTPException(status_code=400, detail="Invalid image_type. Use Disaster-Image, Metadata, or Report.")

    if file.content_type is None:
        raise HTTPException(status_code=400, detail="Missing content type.")

    if file.filename is None or file.filename.strip() == "":
        raise HTTPException(status_code=400, detail="File name is required.")

    allowed_image_types = {"image/jpeg", "image/png", "image/tiff", "image/jpg"}
    allowed_metadata_types = {"application/json", "application/geo+json", "application/zip", "application/octet-stream", "text/csv"}
    allowed_report_types = {"application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"}
    filename = f"{uuid.uuid4().hex}_{file.filename}"

    if normalized_type == "report":
        if file.content_type not in allowed_report_types:
            raise HTTPException(status_code=400, detail="Unsupported report format.")
        filepath = os.path.join(REPORTS_DIR, filename)
        with open(filepath, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        report = models.Report(
            disaster_id=disaster_id,
            analysis_id=None,
            report_type=models.ReportTypeEnum.Executive,
            report_title=f"Uploaded report for {disaster.event_name}",
            report_content=f"Uploaded report file {file.filename}",
            summary_section="User-submitted report uploaded for review.",
            statistics_section="{}",
            infrastructure_section="{}",
            recommendations_section="Please review the uploaded file for further analysis.",
            shared_with_users=None,
            total_pages=1,
            generated_by_user_id=None,
            report_file_url=f"/reports/{filename}",
            report_file_size_mb=round(os.path.getsize(filepath) / (1024 * 1024), 2),
            is_auto_generated=False,
            is_published=False,
            download_count=0,
        )
        db.add(report)
        disaster.upload_status = models.UploadStatusEnum.ReportsGenerated
        disaster.progress_percentage = 100
        disaster.last_activity = datetime.utcnow()
        db.commit()
        db.refresh(report)

        create_activity_item(
            db,
            disaster_id,
            models.ActivityTypeEnum.Report,
            "Report uploaded",
            f"{file.filename} uploaded and stored as report for {disaster.event_name}.",
        )

        broadcast_update({
            "type": "report_uploaded",
            "disaster_id": disaster_id,
            "report_id": report.report_id,
            "event_name": disaster.event_name,
            "message": "Report uploaded and available for review.",
            "title": report.report_title,
            "timestamp": datetime.utcnow().isoformat(),
        })

        return {
            "status": "report_uploaded",
            "report_id": report.report_id,
            "report_url": report.report_file_url,
        }

    if normalized_type == "metadata":
        if file.content_type not in allowed_metadata_types:
            raise HTTPException(status_code=400, detail="Unsupported metadata format.")
    elif file.content_type not in allowed_image_types:
        raise HTTPException(status_code=400, detail="Unsupported image format.")

    filepath = os.path.join(UPLOAD_DIR, filename)
    with open(filepath, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    db_image = models.DisasterImage(
        disaster_id=disaster_id,
        image_type=models.ImageTypeEnum.Pre_Disaster,
        image_url=f"/uploads/{filename}",
        image_name=file.filename,
        image_date=datetime.utcnow(),
        image_quality="High",
        upload_by_user_id=None,
        upload_status=models.UploadStatusEnum.ImagesUploaded,
        processing_status=models.ProcessingStatusEnum.Ready,
        upload_progress=100,
        file_size_mb=round(os.path.getsize(filepath) / (1024 * 1024), 2),
        storage_location=filepath,
    )
    db.add(db_image)
    disaster.upload_status = models.UploadStatusEnum.AnalysisPending
    disaster.progress_percentage = 45
    disaster.last_activity = datetime.utcnow()
    db.commit()
    db.refresh(db_image)

    create_activity_item(
        db,
        disaster_id,
        models.ActivityTypeEnum.Upload,
        "Image uploaded",
        f"{file.filename} uploaded for event {disaster.event_name}.",
    )

    broadcast_update({
        "type": "upload_complete",
        "disaster_id": disaster_id,
        "event_name": disaster.event_name,
        "message": "Upload complete and analysis has started.",
        "upload_status": disaster.upload_status.value,
        "timestamp": datetime.utcnow().isoformat(),
    })

    background_tasks.add_task(simulate_analysis_pipeline, disaster_id)
    return {
        "status": "upload_complete",
        "image_id": db_image.image_id,
        "image_url": db_image.image_url,
        "progress": disaster.progress_percentage,
        "analysis_started": True,
    }


@app.websocket("/ws/notifications")
async def websocket_notifications(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)


@app.post("/api/disasters/{disaster_id}/analysis")
def start_analysis(disaster_id: int, background_tasks: BackgroundTasks, db: Session = Depends(database.get_db)):
    disaster = get_disaster_or_404(disaster_id, db)
    if disaster_id in analysis_tasks:
        raise HTTPException(status_code=409, detail="Analysis already running for this event.")

    analysis = db.query(models.BuildingDamageAnalysis).filter(models.BuildingDamageAnalysis.disaster_id == disaster_id).first()
    if analysis and analysis.analysis_status == models.ProcessingStatusEnum.Completed:
        return {"status": "already_completed"}

    analysis_tasks.add(disaster_id)
    background_tasks.add_task(simulate_analysis_pipeline, disaster_id)
    disaster.status = models.StatusEnum.Monitoring
    disaster.upload_status = models.UploadStatusEnum.AnalysisPending
    disaster.progress_percentage = max(disaster.progress_percentage, 45)
    disaster.last_activity = datetime.utcnow()
    db.commit()
    return {"status": "started"}


@app.get("/api/disasters/{disaster_id}/analysis-status", response_model=schemas.AnalysisStatus)
def get_analysis_status(disaster_id: int, db: Session = Depends(database.get_db)):
    analysis = db.query(models.BuildingDamageAnalysis).filter(models.BuildingDamageAnalysis.disaster_id == disaster_id).first()
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis not started for this event.")
    return analysis


@app.get("/api/reports", response_model=List[schemas.Report])
def list_reports(disaster_id: int | None = None, db: Session = Depends(database.get_db)):
    query = db.query(models.Report).order_by(models.Report.generated_at.desc())
    if disaster_id is not None:
        query = query.filter(models.Report.disaster_id == disaster_id)
    return query.all()


@app.get("/api/activity", response_model=List[schemas.ActivityFeedItem])
def get_activity(db: Session = Depends(database.get_db)):
    return db.query(models.ActivityFeed).order_by(models.ActivityFeed.created_at.desc()).limit(25).all()
