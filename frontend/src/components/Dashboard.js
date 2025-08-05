import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Dashboard = () => {
  const { user, logout } = useAuth();
  const [currentStatus, setCurrentStatus] = useState('off_duty');
  const [statusData, setStatusData] = useState({
    driving_time_today: 0,
    on_duty_time_today: 0,
    remaining_drive_time: 11,
    remaining_on_duty_time: 14,
    compliance_status: 'compliant'
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchCurrentStatus();
  }, []);

  const fetchCurrentStatus = async () => {
    try {
      const token = await user.getIdToken();
      const response = await axios.get(`${API}/hos/${user.uid}/current-status`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      setStatusData(response.data);
      setCurrentStatus(response.data.current_status);
    } catch (error) {
      console.error('Error fetching status:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const updateStatus = async (newStatus) => {
    try {
      const token = await user.getIdToken();
      await axios.post(`${API}/hos`, {
        status: newStatus,
        timestamp: new Date().toISOString(),
        location: 'Current Location' // Aquí puedes agregar geolocalización
      }, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      setCurrentStatus(newStatus);
      // Refetch status after update
      setTimeout(fetchCurrentStatus, 1000);
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'driving': return 'bg-green-500';
      case 'on_duty': return 'bg-yellow-500';
      case 'sleeper_berth': return 'bg-blue-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'driving': return 'Conduciendo';
      case 'on_duty': return 'En Servicio';
      case 'sleeper_berth': return 'Descanso';
      case 'off_duty': return 'Fuera de Servicio';
      default: return status;
    }
  };

  const formatTime = (hours) => {
    const h = Math.floor(hours);
    const m = Math.floor((hours - h) * 60);
    return `${h}h ${m}m`;
  };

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

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <img 
                src="https://customer-assets.emergentagent.com/job_better-apollo-eld/artifacts/y93w67nx_Screenshot%202025-07-18%20at%202.11.14%E2%80%AFPM.png" 
                alt="KAILED" 
                className="h-12 w-24 object-contain"
              />
              <div className="ml-4">
                <h1 className="text-xl font-semibold text-gray-900">Dashboard ELD</h1>
                <p className="text-sm text-gray-600">Bienvenido, {user?.email}</p>
              </div>
            </div>
            <button
              onClick={logout}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors"
            >
              Cerrar Sesión
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Current Status Card */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Estado Actual</h2>
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className={`w-6 h-6 rounded-full ${getStatusColor(currentStatus)} mr-3`}></div>
              <span className="text-3xl font-bold text-gray-900">
                {getStatusText(currentStatus)}
              </span>
            </div>
            <div className={`px-6 py-2 rounded-full text-white font-semibold ${
              statusData.compliance_status === 'compliant' ? 'bg-green-500' : 'bg-red-500'
            }`}>
              {statusData.compliance_status === 'compliant' ? 'Cumpliendo' : 'Violación'}
            </div>
          </div>
        </div>

        {/* HOS Status Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-700 mb-2">Tiempo Conduciendo</h3>
            <p className="text-3xl font-bold text-blue-600">{formatTime(statusData.driving_time_today)}</p>
            <p className="text-sm text-gray-500">de 11h permitidas</p>
          </div>
          
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-700 mb-2">Tiempo en Servicio</h3>
            <p className="text-3xl font-bold text-yellow-600">{formatTime(statusData.on_duty_time_today)}</p>
            <p className="text-sm text-gray-500">de 14h permitidas</p>
          </div>
          
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-700 mb-2">Conducción Restante</h3>
            <p className="text-3xl font-bold text-green-600">{formatTime(statusData.remaining_drive_time)}</p>
            <p className="text-sm text-gray-500">tiempo disponible</p>
          </div>
          
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-700 mb-2">Servicio Restante</h3>
            <p className="text-3xl font-bold text-purple-600">{formatTime(statusData.remaining_on_duty_time)}</p>
            <p className="text-sm text-gray-500">tiempo disponible</p>
          </div>
        </div>

        {/* Status Change Buttons */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-6">Cambiar Estado</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { key: 'off_duty', label: 'Fuera de Servicio', color: 'bg-gray-600 hover:bg-gray-700' },
              { key: 'sleeper_berth', label: 'Descanso', color: 'bg-blue-600 hover:bg-blue-700' },
              { key: 'on_duty', label: 'En Servicio', color: 'bg-yellow-600 hover:bg-yellow-700' },
              { key: 'driving', label: 'Conduciendo', color: 'bg-green-600 hover:bg-green-700' }
            ].map((status) => (
              <button
                key={status.key}
                onClick={() => updateStatus(status.key)}
                className={`${status.color} text-white py-4 px-6 rounded-xl font-semibold transition-all duration-200 transform hover:scale-105 ${
                  currentStatus === status.key ? 'ring-4 ring-blue-300' : ''
                }`}
              >
                {status.label}
              </button>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          <div className="bg-white rounded-xl shadow-lg p-6 text-center hover:shadow-xl transition-shadow cursor-pointer">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h4 className="text-lg font-semibold text-gray-900 mb-2">DVIR</h4>
            <p className="text-gray-600">Inspección Diaria del Vehículo</p>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 text-center hover:shadow-xl transition-shadow cursor-pointer">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h4 className="text-lg font-semibold text-gray-900 mb-2">IFTA</h4>
            <p className="text-gray-600">Reporte de Combustible</p>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 text-center hover:shadow-xl transition-shadow cursor-pointer">
            <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <h4 className="text-lg font-semibold text-gray-900 mb-2">Reportes</h4>
            <p className="text-gray-600">Historial y Análisis</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;