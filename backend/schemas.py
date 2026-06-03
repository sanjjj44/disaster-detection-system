from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from models import (
    DisasterTypeEnum,
    SeverityEnum,
    StatusEnum,
    UploadStatusEnum,
    ImageTypeEnum,
    ProcessingStatusEnum,
    ReportTypeEnum,
    ActivityTypeEnum,
)

# Disaster Event Schemas
class DisasterEventBase(BaseModel):
    event_name: str
    disaster_type: DisasterTypeEnum
    location: str
    latitude: float
    longitude: float
    event_date: datetime
    event_time: Optional[str] = None
    severity_level: SeverityEnum
    description: Optional[str] = None
    status: Optional[StatusEnum] = StatusEnum.Ongoing
    country: Optional[str] = None
    region: Optional[str] = None
    city: Optional[str] = None
    estimated_affected_population: Optional[int] = None
    upload_status: Optional[UploadStatusEnum] = UploadStatusEnum.PendingImages
    progress_percentage: Optional[int] = 0
    last_activity: Optional[datetime] = None
    timezone: Optional[str] = None
    language_preference: Optional[str] = None
    emergency_contact: Optional[str] = None

class DisasterEventCreate(DisasterEventBase):
    pass

class DisasterEvent(DisasterEventBase):
    disaster_id: int
    created_at: datetime
    updated_at: Optional[datetime]

    class Config:
        from_attributes = True


class DisasterImage(BaseModel):
    image_id: int
    disaster_id: int
    image_type: ImageTypeEnum
    image_url: str
    image_name: str
    image_date: Optional[datetime]
    resolution: Optional[str]
    cloud_cover_percentage: Optional[float]
    image_quality: Optional[str]
    upload_progress: Optional[int]
    upload_status: Optional[UploadStatusEnum]
    processing_status: Optional[ProcessingStatusEnum]
    file_size_mb: Optional[float]
    storage_location: Optional[str]
    uploaded_at: datetime

    class Config:
        from_attributes = True


class AnalysisStatus(BaseModel):
    analysis_id: int
    disaster_id: int
    analysis_progress: int
    analysis_status: ProcessingStatusEnum
    analysis_status_message: Optional[str]
    analysis_started_at: Optional[datetime]
    analysis_completed_at: Optional[datetime]
    total_processing_time_seconds: Optional[float] = None
    total_buildings_detected: Optional[int] = 0
    no_damage_count: Optional[int] = 0
    minor_damage_count: Optional[int] = 0
    major_damage_count: Optional[int] = 0
    destroyed_count: Optional[int] = 0
    overall_accuracy: Optional[float] = None
    precision: Optional[float] = None
    recall: Optional[float] = None
    f1_score: Optional[float] = None
    estimated_impact_score: Optional[float] = None
    entropy_refinement_count: Optional[int] = 0
    roi_prioritization_count: Optional[int] = 0
    uncertainty_regions_count: Optional[int] = 0
    damage_map_url: Optional[str] = None
    damage_map_3d_url: Optional[str] = None

    class Config:
        from_attributes = True


class Report(BaseModel):
    report_id: int
    disaster_id: int
    analysis_id: int
    report_type: ReportTypeEnum
    report_title: str
    report_content: Optional[str]
    summary_section: Optional[str]
    statistics_section: Optional[str]
    infrastructure_section: Optional[str]
    recommendations_section: Optional[str]
    shared_with_users: Optional[str]
    total_pages: Optional[int]
    generated_by_user_id: Optional[int]
    report_file_url: Optional[str]
    report_file_size_mb: Optional[float]
    generated_at: datetime
    is_auto_generated: bool
    download_count: int
    last_downloaded_at: Optional[datetime]

    class Config:
        from_attributes = True


class ActivityFeedItem(BaseModel):
    activity_id: int
    disaster_id: Optional[int]
    related_disaster_id: Optional[int]
    related_analysis_id: Optional[int]
    user_id: Optional[int]
    activity_type: ActivityTypeEnum
    activity_title: Optional[str]
    activity_icon: Optional[str]
    summary: str
    details: Optional[str]
    is_visible_to_all: bool
    created_at: datetime

    class Config:
        from_attributes = True
