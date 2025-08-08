import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import EmailReportModal from './EmailReportModal';
import ResumenScreen from './ResumenScreen';
import UbicacionesScreen from './UbicacionesScreen';
import AjustesScreen from './AjustesScreen';
import VehicleScreen from './VehicleScreen';
import BluetoothSetup from './BluetoothSetup';
import ComplianceScreen from './ComplianceScreen';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const CircularProgress = ({ percentage, size = 180, strokeWidth = 10, children, color = "green" }) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDasharray = circumference;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  // Color logic based on percentage and type
  const getProgressColor = () => {
    if (color === "blue") return "#3B82F6"; // Blue - like login button
    if (color === "orange") return "#F97316"; // Orange - like KAILED logo
    if (color === "purple") return "#8B5CF6"; // Purple - professional
    
    // Default dynamic colors based on percentage
    if (percentage < 70) return "#3B82F6"; // Blue
    if (percentage >= 70 && percentage < 90) return "#F97316"; // Orange
    if (percentage >= 90) return "#EF4444"; // Red for critical
    
    return "#3B82F6"; // Default blue
  };

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke="#374151"
          strokeWidth={strokeWidth}
        />
        {/* Progress circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke={getProgressColor()}
          strokeWidth={strokeWidth}
          strokeDasharray={strokeDasharray}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="transition-all duration-500 ease-in-out"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        {children}
      </div>
    </div>
  );
};

const Dashboard = () => {
  const { user, logout } = useAuth();
  const [currentStatus, setCurrentStatus] = useState('off_duty');
  const [statusData, setStatusData] = useState({
    driving_time_today: 3.75, // 3h 45m
    on_duty_time_today: 8.45, // 8h 27m
    remaining_drive_time: 7.23, // 7h 14m
    remaining_on_duty_time: 5.53, // 5h 32m
    compliance_status: 'compliant',
    total_week_hours: 56.93, // 56h 56m
    remaining_week_hours: 13.05 // 13h 03m
  });
  const [isLoading, setIsLoading] = useState(false);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [currentScreen, setCurrentScreen] = useState('home');
  const [showBluetoothSetup, setShowBluetoothSetup] = useState(false);
  const [vehicleConnected, setVehicleConnected] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [malfunctions, setMalfunctions] = useState([]);
  const [complianceScore, setComplianceScore] = useState(100);
  
  // Pre Trip states
  const [pretripInProgress, setPretripInProgress] = useState(false);
  const [pretripCompleted, setPretripCompleted] = useState(false);
  const [pretripTimeLeft, setPretripTimeLeft] = useState(900); // 15 minutes
  const [pretripChecklist, setPretripChecklist] = useState([
    { id: 1, text: '🚗 Frenos y sistema de frenado', checked: false },
    { id: 2, text: '🛞 Neumáticos y presión', checked: false },
    { id: 3, text: '💡 Luces y señales', checked: false },
    { id: 4, text: '🪟 Espejos y parabrisas', checked: false },
    { id: 5, text: '🛢️ Fluidos (aceite, agua, combustible)', checked: false },
    { id: 6, text: '📋 Documentos y permisos', checked: false },
    { id: 7, text: '🔒 Cinturones y sistemas de seguridad', checked: false },
    { id: 8, text: '📦 Carga asegurada', checked: false }
  ]);

  useEffect(() => {
    // Update time every minute
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);

    // Load FMCSA compliance data
    loadComplianceData();

    // Set up intermediate record timer (every hour)
    const intermediateTimer = setInterval(() => {
      createIntermediateRecord();
    }, 3600000); // 1 hour

    return () => {
      clearInterval(timer);
      clearInterval(intermediateTimer);
    };
  }, []);

  const loadComplianceData = async () => {
    try {
      if (user && user.accessToken) {
        // Load malfunctions
        const malfunctionsResponse = await axios.get(
          `${API}/eld/malfunctions/${user.uid}`,
          {
            headers: { Authorization: `Bearer ${user.accessToken}` }
          }
        );
        setMalfunctions(malfunctionsResponse.data || []);

        // Load compliance report
        const complianceResponse = await axios.get(
          `${API}/eld/compliance-report/${user.uid}`,
          {
            headers: { Authorization: `Bearer ${user.accessToken}` }
          }
        );
        setComplianceScore(complianceResponse.data?.compliance_summary?.compliance_score || 100);
      }
    } catch (error) {
      console.error('Error loading compliance data:', error);
    }
  };

  const createIntermediateRecord = async () => {
    try {
      if (user && user.accessToken) {
        await axios.post(
          `${API}/hos/intermediate-record`,
          {},
          {
            headers: { Authorization: `Bearer ${user.accessToken}` }
          }
        );
        console.log('Intermediate record created automatically');
      }
    } catch (error) {
      console.error('Error creating intermediate record:', error);
    }
  };

  // Get current GPS position
  const getCurrentPosition = () => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        resolve({ latitude: 0, longitude: 0 });
        return;
      }
      
      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          });
        },
        (error) => {
          console.error('Error getting location:', error);
          resolve({ latitude: 0, longitude: 0 });
        },
        { timeout: 10000, enableHighAccuracy: true }
      );
    });
  };

  // Pre Trip Functions
  const startPreTrip = () => {
    if (pretripInProgress) return;
    
    setPretripInProgress(true);
    setPretripTimeLeft(900); // Reset to 15 minutes
    setCurrentStatus('on_duty'); // Automatically set to on duty
    
    // Start timer
    const timer = setInterval(() => {
      setPretripTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    
    console.log('🔧 Pre Trip Inspection iniciado');
  };

  const toggleChecklistItem = (itemId) => {
    setPretripChecklist(prev => 
      prev.map(item => 
        item.id === itemId 
          ? { ...item, checked: !item.checked }
          : item
      )
    );
  };

  const completePreTrip = async () => {
    if (!pretripInProgress) return;
    
    setPretripInProgress(false);
    setPretripCompleted(true);
    
    // Reset checklist
    setPretripChecklist(prev => 
      prev.map(item => ({ ...item, checked: false }))
    );
    
    // Log completion
    const pretripLog = {
      timestamp: new Date().toISOString(),
      type: 'pretrip_completed',
      duration_minutes: Math.ceil((900 - pretripTimeLeft) / 60),
      driver_id: user.uid,
      location: await getCurrentPosition()
    };
    
    try {
      await axios.post(`${API}/hos/log`, pretripLog);
      console.log('✅ Pre Trip Inspection completado:', pretripLog);
    } catch (error) {
      console.error('Error logging Pre Trip:', error);
    }
    
    // Add 15 minutes to on-duty time
    setStatusData(prev => ({
      ...prev,
      on_duty_time_today: prev.on_duty_time_today + 0.25
    }));
  };

  const resetPreTrip = () => {
    setPretripCompleted(false);
    setPretripInProgress(false);
    setPretripTimeLeft(900);
  };

  const updateStatus = async (newStatus) => {
    // Check if trying to drive without Pre Trip
    if (newStatus === 'driving' && !pretripCompleted) {
      alert('❌ Debe completar Pre Trip Inspection antes de conducir');
      return;
    }

    try {
      setCurrentStatus(newStatus);
      
      // Reset pretrip when going off duty
      if (newStatus === 'off_duty' && pretripCompleted) {
        resetPreTrip();
      }
      
      // Here you would make API call to update status
      console.log('Status updated to:', newStatus);
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const formatTime = (hours) => {
    const h = Math.floor(hours);
    const m = Math.floor((hours - h) * 60);
    return `${h}h ${m.toString().padStart(2, '0')}m`;
  };

  const formatDateTime = (date) => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 
                   'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const month = months[date.getMonth()];
    const day = date.getDate();
    const year = date.getFullYear();
    
    return `${month} ${day}, ${year}`;
  };

  const formatTime12Hour = (date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    });
  };

  const getStatusButtonClass = (status) => {
    if (currentStatus === status) {
      return 'bg-green-600 text-white font-bold';
    }
    return 'bg-gray-600 text-gray-300 hover:bg-gray-500';
  };

  const drivenPercentage = (statusData.driving_time_today / 11) * 100;
  const onDutyPercentage = (statusData.on_duty_time_today / 14) * 100;
  const weeklyPercentage = (statusData.total_week_hours / 70) * 100;

  // Handle screen navigation with loading states
  const handleNavigate = (screen) => {
    console.log(`Navigating to: ${screen}`);
    setCurrentScreen(screen);
  };

  // Improved loading state handling
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <svg className="animate-spin h-12 w-12 text-blue-600 mx-auto mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <p className="text-gray-600">Cargando dashboard...</p>
        </div>
      </div>
    );
  }

  // Render different screens with improved navigation
  if (currentScreen === 'resumen') {
    return <ResumenScreen onNavigate={handleNavigate} />;
  }
  
  if (currentScreen === 'ubicaciones') {
    return <UbicacionesScreen onNavigate={handleNavigate} />;
  }
  
  if (currentScreen === 'ajustes') {
    return <AjustesScreen onNavigate={handleNavigate} />;
  }

  if (currentScreen === 'vehicle') {
    return <VehicleScreen onNavigate={handleNavigate} />;
  }

  if (currentScreen === 'compliance') {
    return <ComplianceScreen onNavigate={handleNavigate} />;
  }

  // Default to home screen
  return (
    <div className="min-h-screen bg-gray-100 text-gray-800">
      {/* Header */}
      <div className="bg-white shadow-sm px-4 py-3">
        <div className="flex justify-between items-center">
          <div className="flex items-center">
            <img 
              src="https://customer-assets.emergentagent.com/job_better-apollo-eld/artifacts/y93w67nx_Screenshot%202025-07-18%20at%202.11.14%E2%80%AFPM.png" 
              alt="KAILED" 
              className="h-8 w-16 object-contain"
            />
          </div>
          <div className="flex items-center text-green-600">
            <button 
              onClick={() => setShowBluetoothSetup(true)}
              className="mr-4 p-2 rounded-lg hover:bg-gray-100 transition-colors"
              title="Configurar Bluetooth OBD-II"
            >
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0"/>
              </svg>
            </button>
            <button 
              onClick={() => handleNavigate('vehicle')}
              className="mr-4 p-2 rounded-lg hover:bg-gray-100 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
              title="Información del Vehículo"
            >
              <svg className="w-5 h-5 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                <path d="M8 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM15 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z"/>
                <path d="M3 4a1 1 0 00-1 1v10a1 1 0 001 1h1.05a2.5 2.5 0 014.9 0H10a1 1 0 001-1V5a1 1 0 00-1-1H3z"/>
              </svg>
            </button>
            <div className="flex items-center">
              <div className={`w-3 h-3 rounded mr-2 ${vehicleConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
              <span className="text-sm font-medium">
                {vehicleConnected ? 'OBD-II' : 'Desconectado'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Date and Time */}
      <div className="flex justify-between items-center px-4 py-2 bg-white border-b border-gray-200">
        <div className="flex items-center">
          <div className="w-3 h-3 bg-green-500 rounded mr-2"></div>
          <span className="text-sm text-gray-600">{formatDateTime(currentTime)}</span>
        </div>
        <div className="text-lg font-bold text-gray-800">
          {formatTime12Hour(currentTime)}
        </div>
      </div>

      {/* Main Content */}
      <div className="px-4 py-6">
        
        {/* FMCSA Compliance Status Bar */}
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-3 mb-4 border border-blue-200">
          <div className="flex justify-between items-center">
            <div className="flex items-center">
              <div className="flex items-center mr-4">
                <div className={`w-3 h-3 rounded-full mr-2 ${complianceScore >= 90 ? 'bg-green-500' : complianceScore >= 70 ? 'bg-yellow-500' : 'bg-red-500'}`}></div>
                <span className="text-sm font-medium text-gray-700">
                  FMCSA Compliance: {complianceScore}%
                </span>
              </div>
              {malfunctions.filter(m => m.status === 'active').length > 0 && (
                <div className="flex items-center text-red-600">
                  <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd"/>
                  </svg>
                  <span className="text-xs">{malfunctions.filter(m => m.status === 'active').length} Alertas</span>
                </div>
              )}
            </div>
            <button
              onClick={() => handleNavigate('compliance')}
              className="text-xs text-blue-600 hover:text-blue-700 transition-colors font-medium"
            >
              Ver Detalles →
            </button>
          </div>
        </div>
        
        {/* Circular Progress Indicators - Horizontally aligned */}
        <div className="flex justify-center items-center gap-8 mb-6 overflow-x-auto px-4">
          
          {/* Driven */}
          <div className="text-center flex-shrink-0">
            <div className="mb-2">
              <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-2">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M8 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM15 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z"/>
                  <path d="M3 4a1 1 0 00-1 1v10a1 1 0 001 1h1.05a2.5 2.5 0 014.9 0H10a1 1 0 001-1V5a1 1 0 00-1-1H3zM14 7a1 1 0 00-1 1v6.05A2.5 2.5 0 0115.95 16H17a1 1 0 001-1V8a1 1 0 00-1-1h-3z"/>
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-700">Driven</h3>
            </div>
            
            <CircularProgress percentage={drivenPercentage} size={160} color="blue">
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-800">11 h</div>
              </div>
            </CircularProgress>
            
            <div className="mt-3 space-y-1">
              <div className="flex items-center justify-center">
                <div className="w-2 h-2 bg-blue-400 rounded-full mr-2"></div>
                <span className="text-blue-600 text-sm font-medium">{formatTime(statusData.remaining_drive_time)}</span>
              </div>
              <div className="flex items-center justify-center">
                <div className="w-2 h-2 bg-blue-600 rounded-full mr-2"></div>
                <span className="text-blue-600 text-sm font-medium">{formatTime(statusData.driving_time_today)}</span>
              </div>
            </div>
          </div>

          {/* On-Duty */}
          <div className="text-center flex-shrink-0">
            <div className="mb-2">
              <div className="w-8 h-8 bg-orange-600 rounded-full flex items-center justify-center mx-auto mb-2">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd"/>
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-700">On-Duty</h3>
            </div>
            
            <CircularProgress percentage={onDutyPercentage} size={160} color="orange">
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-800">14 h</div>
              </div>
            </CircularProgress>
            
            <div className="mt-3 space-y-1">
              <div className="flex items-center justify-center">
                <div className="w-2 h-2 bg-orange-400 rounded-full mr-2"></div>
                <span className="text-orange-600 text-sm font-medium">{formatTime(statusData.on_duty_time_today)}</span>
              </div>
              <div className="flex items-center justify-center">
                <div className="w-2 h-2 bg-orange-600 rounded-full mr-2"></div>
                <span className="text-orange-600 text-sm font-medium">{formatTime(statusData.remaining_on_duty_time)}</span>
              </div>
            </div>
          </div>

          {/* 70 Hour/8 */}
          <div className="text-center flex-shrink-0">
            <div className="mb-2">
              <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center mx-auto mb-2">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd"/>
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-700">70 hora/8</h3>
            </div>
            
            <CircularProgress percentage={weeklyPercentage} size={160} color="purple">
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-800">70 h</div>
              </div>
            </CircularProgress>
            
            <div className="mt-3 space-y-1">
              <div className="flex items-center justify-center">
                <div className="w-2 h-2 bg-purple-400 rounded-full mr-2"></div>
                <span className="text-purple-600 text-sm font-medium">{formatTime(statusData.total_week_hours)}</span>
              </div>
              <div className="flex items-center justify-center">
                <div className="w-2 h-2 bg-purple-600 rounded-full mr-2"></div>
                <span className="text-purple-600 text-sm font-medium">{formatTime(statusData.remaining_week_hours)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Alerts */}
        <div className="bg-white rounded-lg p-4 mb-6 shadow-sm border border-gray-200">
          <div className="flex items-center mb-2">
            <svg className="w-5 h-5 text-yellow-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd"/>
            </svg>
            <span className="text-gray-800">Rest obligatori en:</span>
            <span className="text-gray-800 font-bold ml-2">00 h 30m</span>
          </div>
          <div className="flex items-center">
            <svg className="w-5 h-5 text-red-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd"/>
            </svg>
            <span className="text-gray-800">Possible infracció en:</span>
            <span className="text-red-500 font-bold ml-2">00 h 30m</span>
          </div>
        </div>

        {/* Pre Trip Inspection Section */}
        <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg p-4 mb-6 text-white shadow-lg">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-lg font-bold flex items-center">
                🔧 Pre Trip Inspection
              </h3>
              <p className="text-green-100 text-sm">
                Inspección obligatoria de 15 min antes de conducir
              </p>
            </div>
            {pretripCompleted && (
              <div className="text-right">
                <div className="text-green-200 text-xs">✅ Completado</div>
              </div>
            )}
          </div>
          
          {/* Timer (only show when in progress) */}
          {pretripInProgress && (
            <div className="bg-white bg-opacity-20 rounded-lg p-3 mb-3">
              <div className="text-center">
                <div className="text-xl font-bold">
                  ⏱️ Tiempo restante: {Math.floor(pretripTimeLeft / 60)}:{(pretripTimeLeft % 60).toString().padStart(2, '0')}
                </div>
              </div>
            </div>
          )}
          
          {/* Checklist (only show when in progress) */}
          {pretripInProgress && (
            <div className="space-y-2 mb-4">
              {pretripChecklist.map(item => (
                <div
                  key={item.id}
                  onClick={() => toggleChecklistItem(item.id)}
                  className={`flex items-center p-2 rounded-lg cursor-pointer transition-all ${
                    item.checked 
                      ? 'bg-white bg-opacity-30 line-through' 
                      : 'bg-white bg-opacity-10 hover:bg-opacity-20'
                  }`}
                >
                  <span className="text-sm">{item.text}</span>
                </div>
              ))}
            </div>
          )}
          
          {/* Action Buttons */}
          {!pretripInProgress && !pretripCompleted && (
            <button
              onClick={startPreTrip}
              className="w-full bg-white text-green-600 py-3 px-4 rounded-lg font-bold hover:bg-green-50 transition-all"
            >
              🚀 INICIAR PRE TRIP
            </button>
          )}
          
          {pretripInProgress && (
            <button
              onClick={completePreTrip}
              disabled={pretripTimeLeft > 0 && pretripChecklist.filter(item => item.checked).length < pretripChecklist.length}
              className="w-full bg-white text-green-600 py-3 px-4 rounded-lg font-bold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-green-50 transition-all"
            >
              ✅ COMPLETAR INSPECCIÓN
            </button>
          )}
          
          {pretripCompleted && (
            <button
              onClick={resetPreTrip}
              className="w-full bg-white bg-opacity-20 text-white py-3 px-4 rounded-lg font-bold hover:bg-opacity-30 transition-all"
            >
              ✅ PRE TRIP COMPLETADO
            </button>
          )}
        </div>

        {/* Status Buttons */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <button
            onClick={() => updateStatus('off_duty')}
            className={`py-4 px-6 rounded-full text-lg font-bold transition-all ${getStatusButtonClass('off_duty')}`}
          >
            OFF DUTY
          </button>
          <button
            onClick={() => updateStatus('on_duty')}
            className={`py-4 px-6 rounded-full text-lg font-bold transition-all ${getStatusButtonClass('on_duty')}`}
          >
            ON DUTY
          </button>
        </div>

        <div className="grid grid-cols-3 gap-3 mb-8">
          <button
            onClick={() => updateStatus('sleeper_berth')}
            className={`py-3 px-4 rounded-lg text-sm font-bold transition-all ${getStatusButtonClass('sleeper_berth')}`}
          >
            SLEEPER
          </button>
          <button
            onClick={() => updateStatus('driving')}
            className={`py-3 px-4 rounded-lg text-sm font-bold transition-all ${getStatusButtonClass('driving')}`}
          >
            DRIVING
          </button>
          <button
            onClick={() => updateStatus('personal_use')}
            className={`py-3 px-4 rounded-lg text-sm font-bold transition-all ${getStatusButtonClass('personal_use')}`}
          >
            PERSONAL USE
          </button>
        </div>

        {/* Bottom Navigation */}
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-2 shadow-lg">
          <div className="flex justify-around items-center">
            <div className="text-center" onClick={() => handleNavigate('home')}>
              <svg className="w-6 h-6 mx-auto mb-1 text-blue-600 cursor-pointer transition-colors hover:text-blue-700" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z"/>
              </svg>
              <span className="text-xs text-blue-600 font-medium cursor-pointer transition-colors hover:text-blue-700">Inicio</span>
            </div>
            <div className="text-center" onClick={() => handleNavigate('resumen')}>
              <svg className="w-6 h-6 mx-auto mb-1 text-gray-400 cursor-pointer hover:text-blue-600 transition-colors" fill="currentColor" viewBox="0 0 20 20">
                <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z"/>
              </svg>
              <span className="text-xs text-gray-500 cursor-pointer hover:text-blue-600 transition-colors">Resumen</span>
            </div>
            <div className="text-center" onClick={() => handleNavigate('ubicaciones')}>
              <svg className="w-6 h-6 mx-auto mb-1 text-gray-400 cursor-pointer hover:text-blue-600 transition-colors" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd"/>
              </svg>
              <span className="text-xs text-gray-500 cursor-pointer hover:text-blue-600 transition-colors">Ubicaciones</span>
            </div>
            <div className="text-center" onClick={() => setShowEmailModal(true)}>
              <svg className="w-6 h-6 mx-auto mb-1 text-blue-600 cursor-pointer hover:text-blue-700 transition-colors" fill="currentColor" viewBox="0 0 20 20">
                <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z"/>
                <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z"/>
              </svg>
              <span className="text-xs text-blue-600 font-medium cursor-pointer hover:text-blue-700 transition-colors">Email DOT</span>
            </div>
            <div className="text-center" onClick={() => handleNavigate('ajustes')}>
              <svg className="w-6 h-6 mx-auto mb-1 text-gray-400 cursor-pointer hover:text-blue-600 transition-colors" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd"/>
              </svg>
              <span className="text-xs text-gray-500 cursor-pointer hover:text-blue-600 transition-colors">Ajustes</span>
            </div>
          </div>
        </div>
      </div>

      {/* Email Report Modal */}
      <EmailReportModal 
        isOpen={showEmailModal}
        onClose={() => setShowEmailModal(false)}
        user={user}
      />

      {/* Bluetooth Setup Modal */}
      <BluetoothSetup 
        isOpen={showBluetoothSetup}
        onClose={() => setShowBluetoothSetup(false)}
        onConnect={(device) => {
          console.log('Connected to:', device.name);
          setVehicleConnected(true);
        }}
      />
    </div>
  );
};

export default Dashboard;