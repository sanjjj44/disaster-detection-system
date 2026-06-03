from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, Text, Float, Enum
from sqlalchemy.orm import declarative_base
from sqlalchemy.sql import func
import enum

Base = declarative_base()

class RoleEnum(enum.Enum):
    Admin = "Admin"
    Responder = "Responder"
    Analyst = "Analyst"
    Viewer = "Viewer"

class UploadStatusEnum(enum.Enum):
    PendingImages = "Pending Images"
    ImagesUploaded = "Images Uploaded"
    AnalysisPending = "Analysis Pending"
    AnalysisComplete = "Analysis Complete"
    ReportsGenerated = "Reports Generated"
    Uploading = "Uploading"
    Validating = "Validating"
    Ready = "Ready"
    Failed = "Failed"

class DisasterTypeEnum(enum.Enum):
    Earthquake = "Earthquake"
    Flood = "Flood"
    Cyclone = "Cyclone"
    Wildfire = "Wildfire"
    Tsunami = "Tsunami"
    Landslide = "Landslide"

class SeverityEnum(enum.Enum):
    Low = "Low"
    Medium = "Medium"
    High = "High"
    Critical = "Critical"

class StatusEnum(enum.Enum):
    Ongoing = "Ongoing"
    Resolved = "Resolved"
    Monitoring = "Monitoring"
    Pending = "Pending"
    Archived = "Archived"

class User(Base):
    __tablename__ = "users"

    user_id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    username = Column(String, unique=True, nullable=False, index=True)
    password = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=False, index=True)
    full_name = Column(String)
    role = Column(Enum(RoleEnum), default=RoleEnum.Viewer)
    department = Column(String)
    phone_number = Column(String)
    country = Column(String)
    timezone = Column(String)
    language_preference = Column(String)
    profile_picture_url = Column(String)
    last_login = Column(DateTime(timezone=True), nullable=True)
    notification_preferences = Column(Text)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

class DisasterEvent(Base):
    __tablename__ = "disaster_events"

    disaster_id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    event_name = Column(String, nullable=False)
    disaster_type = Column(Enum(DisasterTypeEnum))
    location = Column(String, nullable=False)
    country = Column(String)
    region = Column(String)
    city = Column(String)
    latitude = Column(Float)
    longitude = Column(Float)
    event_date = Column(DateTime, nullable=False)
    event_time = Column(String)
    severity_level = Column(Enum(SeverityEnum))
    description = Column(Text)
    estimated_affected_population = Column(Integer)
    status = Column(Enum(StatusEnum), default=StatusEnum.Ongoing)
    upload_status = Column(Enum(UploadStatusEnum), default=UploadStatusEnum.PendingImages)
    progress_percentage = Column(Integer, default=0)
    last_activity = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    estimated_affected_population = Column(Integer)
    timezone = Column(String)
    language_preference = Column(String)
    emergency_contact = Column(String)
    created_by_user_id = Column(Integer, ForeignKey("users.user_id"))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

class ImageTypeEnum(enum.Enum):
    Pre_Disaster = "Pre-Disaster"
    Post_Disaster = "Post-Disaster"

class ProcessingStatusEnum(enum.Enum):
    Pending = "Pending"
    Preprocessing = "Preprocessing"
    Segmentation = "Segmentation"
    Classification = "Classification"
    Refinement = "Refinement"
    Processing = "Processing"
    Completed = "Completed"
    Failed = "Failed"

class DisasterImage(Base):
    __tablename__ = "disaster_images"

    image_id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    disaster_id = Column(Integer, ForeignKey("disaster_events.disaster_id"), nullable=False)
    image_type = Column(Enum(ImageTypeEnum))
    image_url = Column(String)
    image_name = Column(String)
    image_date = Column(DateTime)
    resolution = Column(String)
    cloud_cover_percentage = Column(Float)
    image_quality = Column(String)
    upload_by_user_id = Column(Integer, ForeignKey("users.user_id"))
    uploaded_at = Column(DateTime(timezone=True), server_default=func.now())
    upload_status = Column(Enum(UploadStatusEnum), default=UploadStatusEnum.Uploading)
    processing_status = Column(Enum(ProcessingStatusEnum), default=ProcessingStatusEnum.Pending)
    upload_progress = Column(Integer, default=0)
    error_message = Column(Text)
    file_size_mb = Column(Float)
    storage_location = Column(String)

class BuildingDamageAnalysis(Base):
    __tablename__ = "building_damage_analysis"

    analysis_id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    disaster_id = Column(Integer, ForeignKey("disaster_events.disaster_id"), nullable=False)
    pre_disaster_image_id = Column(Integer, ForeignKey("disaster_images.image_id"))
    post_disaster_image_id = Column(Integer, ForeignKey("disaster_images.image_id"))
    total_buildings_detected = Column(Integer, default=0)
    no_damage_count = Column(Integer, default=0)
    minor_damage_count = Column(Integer, default=0)
    major_damage_count = Column(Integer, default=0)
    destroyed_count = Column(Integer, default=0)
    overall_accuracy = Column(Float)
    precision = Column(Float)
    recall = Column(Float)
    f1_score = Column(Float)
    analysis_progress = Column(Integer, default=0)
    analysis_status = Column(Enum(ProcessingStatusEnum), default=ProcessingStatusEnum.Pending)
    analysis_status_message = Column(String)
    total_processing_time_seconds = Column(Float)
    processing_time_seconds = Column(Float)
    analysis_started_at = Column(DateTime(timezone=True), nullable=True)
    analysis_completed_at = Column(DateTime(timezone=True), nullable=True)
    entropy_refinement_count = Column(Integer, default=0)
    roi_prioritization_count = Column(Integer, default=0)
    uncertainty_regions_count = Column(Integer, default=0)
    estimated_impact_score = Column(Float)
    damage_map_url = Column(String)
    damage_map_3d_url = Column(String)
    generated_report_id = Column(Integer, ForeignKey("reports.report_id"), nullable=True)
    visualization_data = Column(Text)
    analyzed_by_user_id = Column(Integer, ForeignKey("users.user_id"))
    analysis_date = Column(DateTime(timezone=True), server_default=func.now())
    entropy_refinement_applied = Column(Boolean, default=False)
    roi_prioritization_applied = Column(Boolean, default=False)

class InfrastructureTypeEnum(enum.Enum):
    Hospital = "Hospital"
    School = "School"
    Bridge = "Bridge"
    Power_Station = "Power Station"
    Fire_Station = "Fire Station"
    Police_Station = "Police Station"
    Water_Plant = "Water Plant"
    Emergency_Center = "Emergency Center"

class DamageStatusEnum(enum.Enum):
    No_Damage = "No Damage"
    Minor = "Minor"
    Major = "Major"
    Destroyed = "Destroyed"
    Not_Assessed = "Not Assessed"

class CriticalInfrastructure(Base):
    __tablename__ = "critical_infrastructure"

    infrastructure_id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    disaster_id = Column(Integer, ForeignKey("disaster_events.disaster_id"))
    infrastructure_type = Column(Enum(InfrastructureTypeEnum))
    facility_name = Column(String, nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    priority_level = Column(String)
    damage_status = Column(Enum(DamageStatusEnum), default=DamageStatusEnum.Not_Assessed)
    population_served = Column(Integer)
    is_operational = Column(Boolean)
    notes = Column(Text)
    identified_date = Column(DateTime(timezone=True), server_default=func.now())

class DamagePrediction(Base):
    __tablename__ = "damage_predictions"

    prediction_id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    analysis_id = Column(Integer, ForeignKey("building_damage_analysis.analysis_id"))
    building_id = Column(String)
    latitude = Column(Float)
    longitude = Column(Float)
    predicted_damage_level = Column(String)
    confidence_score = Column(Float)
    entropy_value = Column(Float)
    requires_refinement = Column(Boolean, default=False)
    refined_damage_level = Column(String)
    refinement_confidence = Column(Float)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class EmergencyAlert(Base):
    __tablename__ = "emergency_alerts"

    alert_id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    disaster_id = Column(Integer, ForeignKey("disaster_events.disaster_id"))
    infrastructure_id = Column(Integer, ForeignKey("critical_infrastructure.infrastructure_id"), nullable=True)
    alert_type = Column(String)
    severity = Column(Enum(SeverityEnum))
    message = Column(Text, nullable=False)
    status = Column(String)
    recipient_user_id = Column(Integer, ForeignKey("users.user_id"))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    acknowledged_at = Column(DateTime(timezone=True), nullable=True)
    resolved_at = Column(DateTime(timezone=True), nullable=True)

class ReportTypeEnum(enum.Enum):
    Executive = "Executive"
    Detailed = "Detailed"
    Infrastructure = "Infrastructure"

class Report(Base):
    __tablename__ = "reports"

    report_id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    disaster_id = Column(Integer, ForeignKey("disaster_events.disaster_id"))
    analysis_id = Column(Integer, ForeignKey("building_damage_analysis.analysis_id"))
    report_type = Column(Enum(ReportTypeEnum))
    report_title = Column(String, nullable=False)
    report_content = Column(Text)
    summary_section = Column(Text)
    statistics_section = Column(Text)
    infrastructure_section = Column(Text)
    recommendations_section = Column(Text)
    shared_with_users = Column(Text)
    total_pages = Column(Integer)
    generated_by_user_id = Column(Integer, ForeignKey("users.user_id"))
    report_file_url = Column(String)
    report_file_size_mb = Column(Float)
    generated_at = Column(DateTime(timezone=True), server_default=func.now())
    is_auto_generated = Column(Boolean, default=True)
    is_published = Column(Boolean, default=False)
    download_count = Column(Integer, default=0)
    last_downloaded_at = Column(DateTime(timezone=True), nullable=True)
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

class ActivityTypeEnum(enum.Enum):
    Upload = "Upload"
    Analysis = "Analysis"
    Alert = "Alert"
    Event = "Event"
    Report = "Report"

class ActivityFeed(Base):
    __tablename__ = "activity_feed"

    activity_id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    disaster_id = Column(Integer, ForeignKey("disaster_events.disaster_id"), nullable=True)
    related_disaster_id = Column(Integer, ForeignKey("disaster_events.disaster_id"), nullable=True)
    related_analysis_id = Column(Integer, ForeignKey("building_damage_analysis.analysis_id"), nullable=True)
    user_id = Column(Integer, ForeignKey("users.user_id"), nullable=True)
    activity_type = Column(Enum(ActivityTypeEnum))
    activity_title = Column(String)
    activity_icon = Column(String)
    summary = Column(String)
    details = Column(Text)
    is_visible_to_all = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class GeopoliticalSettings(Base):
    __tablename__ = "geopolitical_settings"

    geo_id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    country_code = Column(String, unique=True)
    country_name = Column(String)
    region_name = Column(String)
    latitude = Column(Float)
    longitude = Column(Float)
    is_disaster_prone = Column(Boolean, default=False)
    disaster_types_likely = Column(String)
    local_language = Column(String)
    timezone_offset = Column(String)
    contact_authority = Column(String)
    is_active = Column(Boolean, default=True)
    country = Column(String, nullable=False)
    region = Column(String)
    local_languages = Column(String)
    emergency_contacts = Column(Text)
    disaster_prone_regions = Column(Text)
    timezone = Column(String)
    country_code = Column(String)
    notes = Column(Text)

class ProcessingLog(Base):
    __tablename__ = "processing_logs"

    log_id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    analysis_id = Column(Integer, ForeignKey("building_damage_analysis.analysis_id"), nullable=True)
    log_type = Column(String)
    log_message = Column(Text)
    processing_stage = Column(String)
    execution_time_ms = Column(Float)
    memory_used_mb = Column(Float)
    gpu_used = Column(Boolean)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
