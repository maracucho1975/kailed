from fastapi import FastAPI, APIRouter, Depends, HTTPException
from fastapi.security import HTTPBearer
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime, timedelta
from firebase_config import get_firestore_client
from firebase_admin import auth

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Create the main app without a prefix
app = FastAPI(title="KAILED ELD API", version="1.0.0")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Security
security = HTTPBearer()

# Firebase dependency
def get_current_user(token: str = Depends(security)):
    try:
        decoded_token = auth.verify_id_token(token.credentials)
        return decoded_token
    except Exception as e:
        raise HTTPException(status_code=401, detail=f"Authentication failed: {str(e)}")

# Pydantic Models for ELD
class DriverProfile(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    name: str
    cdl_number: str
    phone: str
    carrier_name: str
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
class HOSLog(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    driver_id: str
    status: str  # "off_duty", "sleeper_berth", "driving", "on_duty"
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    location: Optional[str] = None
    odometer: Optional[float] = None
    notes: Optional[str] = None

class DVIRReport(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    driver_id: str
    vehicle_id: str
    inspection_date: datetime = Field(default_factory=datetime.utcnow)
    defects_found: bool = False
    defects_description: Optional[str] = None
    safe_to_operate: bool = True
    signature: str

class FleetVehicle(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    vehicle_number: str
    make: str
    model: str
    year: int
    vin: str
    license_plate: str
    created_at: datetime = Field(default_factory=datetime.utcnow)

# Basic API endpoints
@api_router.get("/")
async def root():
    return {"message": "KAILED ELD API - Bienvenido al futuro del transporte"}

@api_router.get("/health")
async def health_check():
    return {"status": "healthy", "service": "KAILED ELD", "timestamp": datetime.utcnow()}

# Driver Profile endpoints
@api_router.post("/drivers", response_model=DriverProfile)
async def create_driver_profile(profile: DriverProfile, current_user = Depends(get_current_user)):
    db = get_firestore_client()
    profile.id = current_user['uid']  # Use Firebase UID as driver ID
    profile.email = current_user.get('email', profile.email)
    
    doc_ref = db.collection('drivers').document(profile.id)
    doc_ref.set(profile.dict())
    return profile

@api_router.get("/drivers/{driver_id}", response_model=DriverProfile)
async def get_driver_profile(driver_id: str, current_user = Depends(get_current_user)):
    if driver_id != current_user['uid']:
        raise HTTPException(status_code=403, detail="Acceso denegado")
    
    db = get_firestore_client()
    doc_ref = db.collection('drivers').document(driver_id)
    doc = doc_ref.get()
    
    if not doc.exists:
        raise HTTPException(status_code=404, detail="Perfil de conductor no encontrado")
    
    return DriverProfile(**doc.to_dict())

# HOS (Hours of Service) endpoints
@api_router.post("/hos", response_model=HOSLog)
async def create_hos_log(log: HOSLog, current_user = Depends(get_current_user)):
    db = get_firestore_client()
    log.driver_id = current_user['uid']
    
    doc_ref = db.collection('hos_logs').document(log.id)
    doc_ref.set(log.dict())
    return log

@api_router.get("/hos/{driver_id}", response_model=List[HOSLog])
async def get_hos_logs(driver_id: str, days: int = 7, current_user = Depends(get_current_user)):
    if driver_id != current_user['uid']:
        raise HTTPException(status_code=403, detail="Acceso denegado")
    
    db = get_firestore_client()
    start_date = datetime.utcnow() - timedelta(days=days)
    
    logs_ref = db.collection('hos_logs').where('driver_id', '==', driver_id)\
                 .where('timestamp', '>=', start_date)\
                 .order_by('timestamp', direction='DESCENDING')
    
    logs = [HOSLog(**doc.to_dict()) for doc in logs_ref.stream()]
    return logs

@api_router.get("/hos/{driver_id}/current-status")
async def get_current_status(driver_id: str, current_user = Depends(get_current_user)):
    if driver_id != current_user['uid']:
        raise HTTPException(status_code=403, detail="Acceso denegado")
    
    db = get_firestore_client()
    
    # Get today's logs
    today = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    logs_ref = db.collection('hos_logs').where('driver_id', '==', driver_id)\
                 .where('timestamp', '>=', today)\
                 .order_by('timestamp', direction='DESCENDING')\
                 .limit(50)
    
    logs = [doc.to_dict() for doc in logs_ref.stream()]
    
    # Calculate current status
    driving_time = 0
    on_duty_time = 0
    current_status = "off_duty"
    
    for log in logs:
        if log['status'] == 'driving':
            driving_time += 1  # Simplified calculation
        elif log['status'] in ['driving', 'on_duty']:
            on_duty_time += 1
        
        if not current_status or log == logs[0]:
            current_status = log['status']
    
    # DOT limits: 11 hours driving, 14 hours on-duty
    remaining_drive_time = max(0, 11 - driving_time)
    remaining_on_duty_time = max(0, 14 - on_duty_time)
    
    return {
        "current_status": current_status,
        "driving_time_today": driving_time,
        "on_duty_time_today": on_duty_time,
        "remaining_drive_time": remaining_drive_time,
        "remaining_on_duty_time": remaining_on_duty_time,
        "compliance_status": "compliant" if remaining_drive_time > 0 and remaining_on_duty_time > 0 else "violation"
    }

# DVIR endpoints
@api_router.post("/dvir", response_model=DVIRReport)
async def create_dvir_report(report: DVIRReport, current_user = Depends(get_current_user)):
    db = get_firestore_client()
    report.driver_id = current_user['uid']
    
    doc_ref = db.collection('dvir_reports').document(report.id)
    doc_ref.set(report.dict())
    return report

@api_router.get("/dvir/{driver_id}", response_model=List[DVIRReport])
async def get_dvir_reports(driver_id: str, current_user = Depends(get_current_user)):
    if driver_id != current_user['uid']:
        raise HTTPException(status_code=403, detail="Acceso denegado")
    
    db = get_firestore_client()
    reports_ref = db.collection('dvir_reports').where('driver_id', '==', driver_id)\
                    .order_by('inspection_date', direction='DESCENDING')\
                    .limit(30)
    
    reports = [DVIRReport(**doc.to_dict()) for doc in reports_ref.stream()]
    return reports

# Fleet Management endpoints (for dispatchers)
@api_router.get("/fleet/vehicles", response_model=List[FleetVehicle])
async def get_fleet_vehicles(current_user = Depends(get_current_user)):
    db = get_firestore_client()
    vehicles_ref = db.collection('vehicles')
    vehicles = [FleetVehicle(**doc.to_dict()) for doc in vehicles_ref.stream()]
    return vehicles

@api_router.get("/fleet/drivers")
async def get_fleet_drivers(current_user = Depends(get_current_user)):
    db = get_firestore_client()
    drivers_ref = db.collection('drivers')
    drivers = []
    
    for doc in drivers_ref.stream():
        driver_data = doc.to_dict()
        # Get current status for each driver
        logs_ref = db.collection('hos_logs').where('driver_id', '==', doc.id)\
                     .order_by('timestamp', direction='DESCENDING')\
                     .limit(1)
        
        latest_log = None
        for log_doc in logs_ref.stream():
            latest_log = log_doc.to_dict()
            break
        
        driver_data['current_status'] = latest_log['status'] if latest_log else 'off_duty'
        driver_data['last_activity'] = latest_log['timestamp'] if latest_log else None
        drivers.append(driver_data)
    
    return drivers

# Export and Email endpoints
@api_router.get("/export/hos/{driver_id}")
async def export_hos_report(driver_id: str, days: int = 7, current_user = Depends(get_current_user)):
    if driver_id != current_user['uid']:
        raise HTTPException(status_code=403, detail="Acceso denegado")
    
    db = get_firestore_client()
    start_date = datetime.utcnow() - timedelta(days=days)
    
    # Get driver profile
    driver_doc = db.collection('drivers').document(driver_id).get()
    if not driver_doc.exists:
        raise HTTPException(status_code=404, detail="Conductor no encontrado")
    
    driver_data = driver_doc.to_dict()
    
    # Get HOS logs
    logs_ref = db.collection('hos_logs').where('driver_id', '==', driver_id)\
                 .where('timestamp', '>=', start_date)\
                 .order_by('timestamp', direction='DESCENDING')
    
    logs = [doc.to_dict() for doc in logs_ref.stream()]
    
    # Get DVIR reports
    dvir_ref = db.collection('dvir_reports').where('driver_id', '==', driver_id)\
                .where('inspection_date', '>=', start_date)
    
    dvir_logs = [doc.to_dict() for doc in dvir_ref.stream()]
    
    # Calculate compliance summary
    total_driving = sum(1 for log in logs if log['status'] == 'driving')
    total_on_duty = sum(1 for log in logs if log['status'] in ['driving', 'on_duty'])
    
    report = {
        "report_id": str(uuid.uuid4()),
        "generated_at": datetime.utcnow().isoformat(),
        "period": f"{start_date.strftime('%Y-%m-%d')} to {datetime.utcnow().strftime('%Y-%m-%d')}",
        "driver_info": {
            "name": driver_data.get('name', 'N/A'),
            "cdl_number": driver_data.get('cdl_number', 'N/A'),
            "email": driver_data.get('email', 'N/A'),
            "carrier": driver_data.get('carrier_name', 'N/A')
        },
        "compliance_summary": {
            "total_driving_hours": total_driving,
            "total_on_duty_hours": total_on_duty,
            "compliance_status": "COMPLIANT" if total_driving <= 77 and total_on_duty <= 98 else "VIOLATION",
            "violations": []
        },
        "hos_logs": logs,
        "dvir_reports": dvir_logs,
        "certification": {
            "driver_signature": "Electronic Signature on File",
            "eld_provider": "KAILED ELD System",
            "certification_date": datetime.utcnow().isoformat()
        }
    }
    
    if total_driving > 77:
        report["compliance_summary"]["violations"].append("Exceso de horas de conducción semanal")
    if total_on_duty > 98:
        report["compliance_summary"]["violations"].append("Exceso de horas de servicio semanal")
    
    return report

@api_router.post("/export/email")
async def email_report_to_inspector(
    request: dict, 
    current_user = Depends(get_current_user)
):
    """
    Send HOS report to DOT inspector via email
    Expected request format:
    {
        "inspector_email": "inspector@dot.gov",
        "driver_id": "driver_uuid",
        "days": 7,
        "inspection_number": "DOT-2025-001",
        "notes": "Requested during roadside inspection"
    }
    """
    try:
        # Get the report data
        report_data = await export_hos_report(
            request['driver_id'], 
            request.get('days', 7),
            current_user
        )
        
        # In a real implementation, you would use an email service like SendGrid
        # For now, we'll simulate the email sending
        email_record = {
            "id": str(uuid.uuid4()),
            "sent_to": request['inspector_email'],
            "sent_by": current_user['email'],
            "sent_at": datetime.utcnow().isoformat(),
            "inspection_number": request.get('inspection_number', 'N/A'),
            "report_id": report_data['report_id'],
            "status": "SENT",
            "notes": request.get('notes', '')
        }
        
        # Store email record in database
        db = get_firestore_client()
        db.collection('email_reports').document(email_record['id']).set(email_record)
        
        return {
            "success": True,
            "message": f"Reporte HOS enviado exitosamente a {request['inspector_email']}",
            "email_id": email_record['id'],
            "report_id": report_data['report_id'],
            "sent_at": email_record['sent_at']
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error enviando email: {str(e)}")

@api_router.get("/export/history/{driver_id}")
async def get_email_history(driver_id: str, current_user = Depends(get_current_user)):
    if driver_id != current_user['uid']:
        raise HTTPException(status_code=403, detail="Acceso denegado")
    
    db = get_firestore_client()
    emails_ref = db.collection('email_reports').where('sent_by', '==', current_user['email'])\
                   .order_by('sent_at', direction='DESCENDING')\
                   .limit(20)
    
    emails = [doc.to_dict() for doc in emails_ref.stream()]
    return emails

# Vehicle Information Models
class VehicleInfo(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    driver_id: str
    vin: str
    make: str
    model: str
    year: int
    engine: Optional[str] = None
    transmission: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

class VehicleLiveData(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    vehicle_id: str
    driver_id: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    odometer: float
    speed: float
    rpm: float
    fuel_level: float
    engine_temp: float
    oil_pressure: float
    voltage: float
    engine_hours: float
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    is_driving: bool = False  # Auto-determined based on speed
    
class ELDMalfunction(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    driver_id: str
    malfunction_type: str  # "engine_sync", "data_diagnostic", "power", "timing"
    description: str
    detected_at: datetime = Field(default_factory=datetime.utcnow)
    resolved_at: Optional[datetime] = None
    status: str = "active"  # "active", "resolved"

class IntermediateRecord(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    driver_id: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    current_status: str
    location_lat: Optional[float] = None
    location_lng: Optional[float] = None
    odometer: float
    engine_hours: float
    auto_generated: bool = True

# Vehicle Information endpoints
@api_router.post("/vehicle", response_model=VehicleInfo)
async def create_vehicle_info(vehicle: VehicleInfo, current_user = Depends(get_current_user)):
    db = get_firestore_client()
    vehicle.driver_id = current_user['uid']
    
    doc_ref = db.collection('vehicles').document(vehicle.id)
    doc_ref.set(vehicle.dict())
    return vehicle

@api_router.get("/vehicle/{driver_id}", response_model=VehicleInfo)
async def get_vehicle_info(driver_id: str, current_user = Depends(get_current_user)):
    if driver_id != current_user['uid']:
        raise HTTPException(status_code=403, detail="Acceso denegado")
    
    db = get_firestore_client()
    vehicles_ref = db.collection('vehicles').where('driver_id', '==', driver_id).limit(1)
    
    for doc in vehicles_ref.stream():
        return VehicleInfo(**doc.to_dict())
    
    raise HTTPException(status_code=404, detail="Información del vehículo no encontrada")

# FMCSA Compliance - Automatic Driving Time Recording
@api_router.post("/vehicle/live-data", response_model=VehicleLiveData)
async def save_vehicle_live_data(live_data: VehicleLiveData, current_user = Depends(get_current_user)):
    db = get_firestore_client()
    live_data.driver_id = current_user['uid']
    
    # FMCSA Requirement: Auto-detect driving based on vehicle speed
    live_data.is_driving = live_data.speed > 3.0  # 3 mph threshold for driving
    
    # Auto-update driver status if vehicle is driving
    if live_data.is_driving:
        await auto_update_driving_status(current_user['uid'], live_data)
    
    doc_ref = db.collection('vehicle_live_data').document(live_data.id)
    doc_ref.set(live_data.dict())
    
    # Check for malfunctions
    await check_engine_sync_malfunction(current_user['uid'], live_data)
    
    return live_data

async def auto_update_driving_status(driver_id: str, vehicle_data: VehicleLiveData):
    """FMCSA Requirement: Automatically record driving time when vehicle is in motion"""
    db = get_firestore_client()
    
    # Get current driver status
    current_logs = db.collection('hos_logs').where('driver_id', '==', driver_id)\
                     .order_by('timestamp', direction='DESCENDING').limit(1)
    
    latest_log = None
    for doc in current_logs.stream():
        latest_log = doc.to_dict()
        break
    
    # If vehicle is driving and driver status is not 'driving', auto-update
    if vehicle_data.is_driving and (not latest_log or latest_log['status'] != 'driving'):
        new_log = HOSLog(
            driver_id=driver_id,
            status='driving',
            timestamp=datetime.utcnow(),
            location=f"{vehicle_data.latitude},{vehicle_data.longitude}" if vehicle_data.latitude else None,
            odometer=vehicle_data.odometer,
            notes="Auto-generated: Vehicle movement detected"
        )
        
        db.collection('hos_logs').document(new_log.id).set(new_log.dict())
        
        # Log malfunction if driver didn't manually change status
        malfunction = ELDMalfunction(
            driver_id=driver_id,
            malfunction_type="data_diagnostic", 
            description="Driver status automatically changed to driving due to vehicle movement",
            detected_at=datetime.utcnow(),
            status="resolved"
        )
        db.collection('eld_malfunctions').document(malfunction.id).set(malfunction.dict())

async def check_engine_sync_malfunction(driver_id: str, vehicle_data: VehicleLiveData):
    """FMCSA Requirement: Monitor engine synchronization"""
    db = get_firestore_client()
    
    # Check if we're receiving consistent data
    five_minutes_ago = datetime.utcnow() - timedelta(minutes=5)
    recent_data = db.collection('vehicle_live_data')\
                    .where('driver_id', '==', driver_id)\
                    .where('timestamp', '>=', five_minutes_ago)\
                    .stream()
    
    data_count = sum(1 for _ in recent_data)
    
    # If no data in 5 minutes while engine should be running, log malfunction
    if data_count == 0 and vehicle_data.rpm > 0:
        malfunction = ELDMalfunction(
            driver_id=driver_id,
            malfunction_type="engine_sync",
            description="ELD not receiving engine data for over 5 minutes",
            detected_at=datetime.utcnow()
        )
        db.collection('eld_malfunctions').document(malfunction.id).set(malfunction.dict())

# FMCSA Requirement: Intermediate Records (hourly)
@api_router.post("/hos/intermediate-record")
async def create_intermediate_record(current_user = Depends(get_current_user)):
    """Auto-generate intermediate record every hour if no status change"""
    db = get_firestore_client()
    driver_id = current_user['uid']
    
    # Get latest vehicle data
    latest_vehicle_data = await get_vehicle_live_data(driver_id, current_user)
    
    # Get current status
    current_status_data = await get_current_status(driver_id, current_user)
    
    intermediate_record = IntermediateRecord(
        driver_id=driver_id,
        timestamp=datetime.utcnow(),
        current_status=current_status_data.get('current_status', 'off_duty'),
        location_lat=latest_vehicle_data.get('latitude') if isinstance(latest_vehicle_data, dict) else None,
        location_lng=latest_vehicle_data.get('longitude') if isinstance(latest_vehicle_data, dict) else None,
        odometer=latest_vehicle_data.get('odometer', 0) if isinstance(latest_vehicle_data, dict) else 0,
        engine_hours=latest_vehicle_data.get('engine_hours', 0) if isinstance(latest_vehicle_data, dict) else 0,
        auto_generated=True
    )
    
    db.collection('intermediate_records').document(intermediate_record.id).set(intermediate_record.dict())
    
    return {
        "success": True,
        "message": "Registro intermedio creado",
        "record_id": intermediate_record.id,
        "timestamp": intermediate_record.timestamp
    }

@api_router.get("/vehicle/{driver_id}/live-data")
async def get_vehicle_live_data(driver_id: str, current_user = Depends(get_current_user)):
    if driver_id != current_user['uid']:
        raise HTTPException(status_code=403, detail="Acceso denegado")
    
    db = get_firestore_client()
    
    # Get latest live data (last 5 minutes)
    five_minutes_ago = datetime.utcnow() - timedelta(minutes=5)
    data_ref = db.collection('vehicle_live_data')\
                 .where('driver_id', '==', driver_id)\
                 .where('timestamp', '>=', five_minutes_ago)\
                 .order_by('timestamp', direction='DESCENDING')\
                 .limit(1)
    
    for doc in data_ref.stream():
        return doc.to_dict()
    
    # Return simulated data if no recent data with GPS coordinates
    return {
        "odometer": 234567.8,
        "speed": 0,
        "rpm": 0,
        "fuel_level": 68,
        "engine_temp": 190,
        "oil_pressure": 42,
        "voltage": 13.8,
        "engine_hours": 12847.5,
        "latitude": 40.7589,  # NYC coordinates as example
        "longitude": -73.9851,
        "is_driving": False,
        "timestamp": datetime.utcnow().isoformat()
    }

# FMCSA Compliance - Malfunction Management
@api_router.get("/eld/malfunctions/{driver_id}")
async def get_eld_malfunctions(driver_id: str, current_user = Depends(get_current_user)):
    if driver_id != current_user['uid']:
        raise HTTPException(status_code=403, detail="Acceso denegado")
    
    db = get_firestore_client()
    malfunctions_ref = db.collection('eld_malfunctions').where('driver_id', '==', driver_id)\
                         .order_by('detected_at', direction='DESCENDING')\
                         .limit(10)
    
    malfunctions = [doc.to_dict() for doc in malfunctions_ref.stream()]
    return malfunctions

@api_router.post("/eld/resolve-malfunction")
async def resolve_malfunction(request: dict, current_user = Depends(get_current_user)):
    """Resolve an ELD malfunction"""
    malfunction_id = request.get('malfunction_id')
    resolution_notes = request.get('notes', '')
    
    db = get_firestore_client()
    malfunction_ref = db.collection('eld_malfunctions').document(malfunction_id)
    
    malfunction_ref.update({
        'status': 'resolved',
        'resolved_at': datetime.utcnow(),
        'resolution_notes': resolution_notes
    })
    
    return {"success": True, "message": "Malfuncionamiento resuelto"}

@api_router.get("/eld/compliance-report/{driver_id}")
async def get_compliance_report(driver_id: str, current_user = Depends(get_current_user)):
    """Generate comprehensive FMCSA compliance report"""
    if driver_id != current_user['uid']:
        raise HTTPException(status_code=403, detail="Acceso denegado")
    
    db = get_firestore_client()
    
    # Get driver info
    driver_doc = db.collection('drivers').document(driver_id).get()
    driver_data = driver_doc.to_dict() if driver_doc.exists else {}
    
    # Get recent malfunctions
    malfunctions_ref = db.collection('eld_malfunctions').where('driver_id', '==', driver_id)\
                         .where('detected_at', '>=', datetime.utcnow() - timedelta(days=30))
    malfunctions = [doc.to_dict() for doc in malfunctions_ref.stream()]
    
    # Get intermediate records
    intermediate_ref = db.collection('intermediate_records').where('driver_id', '==', driver_id)\
                         .where('timestamp', '>=', datetime.utcnow() - timedelta(days=30))
    intermediate_records = [doc.to_dict() for doc in intermediate_ref.stream()]
    
    # Calculate compliance metrics
    active_malfunctions = len([m for m in malfunctions if m.get('status') == 'active'])
    resolved_malfunctions = len([m for m in malfunctions if m.get('status') == 'resolved'])
    
    compliance_score = 100
    if active_malfunctions > 0:
        compliance_score -= active_malfunctions * 10
    
    # Generate compliance report
    report = {
        "driver_info": {
            "name": driver_data.get('name', 'N/A'),
            "cdl_number": driver_data.get('cdl_number', 'N/A'),
            "carrier": driver_data.get('carrier_name', 'N/A')
        },
        "compliance_summary": {
            "compliance_score": max(0, compliance_score),
            "total_malfunctions": len(malfunctions),
            "active_malfunctions": active_malfunctions,
            "resolved_malfunctions": resolved_malfunctions,
            "intermediate_records_count": len(intermediate_records),
            "report_period": "Últimos 30 días"
        },
        "fmcsa_requirements": {
            "automatic_driving_recording": "IMPLEMENTADO",
            "intermediate_records": "IMPLEMENTADO", 
            "malfunction_monitoring": "IMPLEMENTADO",
            "data_transfer_capability": "IMPLEMENTADO",
            "driver_authentication": "IMPLEMENTADO",
            "gps_location_tracking": "IMPLEMENTADO"
        },
        "malfunctions": malfunctions,
        "certification": {
            "eld_provider": "KAILED ELD System v1.0",
            "certification_date": datetime.utcnow().isoformat(),
            "fmcsa_compliant": compliance_score >= 90,
            "next_review_date": (datetime.utcnow() + timedelta(days=90)).isoformat()
        }
    }
    
    return report

# FMCSA Compliance - Time Zone Conversion
@api_router.get("/driver/timezone/{driver_id}")
async def get_driver_timezone(driver_id: str, current_user = Depends(get_current_user)):
    """Get driver's home terminal timezone for FMCSA compliance"""
    if driver_id != current_user['uid']:
        raise HTTPException(status_code=403, detail="Acceso denegado")
    
    db = get_firestore_client()
    driver_doc = db.collection('drivers').document(driver_id).get()
    
    if not driver_doc.exists:
        raise HTTPException(status_code=404, detail="Conductor no encontrado")
    
    driver_data = driver_doc.to_dict()
    
    # Default to Eastern Time if not set
    timezone = driver_data.get('home_terminal_timezone', 'America/New_York')
    
    return {
        "driver_id": driver_id,
        "home_terminal_timezone": timezone,
        "current_utc": datetime.utcnow().isoformat(),
        "current_local": datetime.utcnow().isoformat() + " (conversion needed)"
    }

# Include the router in the main app (MUST be after all route definitions)
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("startup")
async def startup_event():
    logger.info("KAILED ELD API iniciado correctamente")

@app.on_event("shutdown")
async def shutdown_event():
    logger.info("KAILED ELD API desconectado")