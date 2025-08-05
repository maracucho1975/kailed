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

# Include the router in the main app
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