import React, { useState, useEffect } from 'react';

const UbicacionesScreen = ({ onNavigate }) => {
  const [currentLocation, setCurrentLocation] = useState({
    lat: 40.7128,
    lng: -74.0060,
    city: 'New York, NY',
    address: '123 Main St, New York, NY 10001'
  });
  const [locations, setLocations] = useState([
    { id: 1, time: '08:00 AM', location: 'Terminal de Carga - Miami, FL', type: 'pickup', status: 'completed' },
    { id: 2, time: '02:30 PM', location: 'Parada de Descanso - I-95 N', type: 'rest', status: 'completed' },
    { id: 3, time: '06:45 PM', location: 'Centro de Distribución - Atlanta, GA', type: 'delivery', status: 'completed' },
    { id: 4, time: 'Actual', location: 'New York, NY', type: 'current', status: 'active' }
  ]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'active': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'pickup':
        return (
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z"/>
          </svg>
        );
      case 'delivery':
        return (
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
          </svg>
        );
      case 'rest':
        return (
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 6.707a1 1 0 010-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 5.414V13a1 1 0 11-2 0V5.414L7.707 6.707a1 1 0 01-1.414 0z" clipRule="evenodd"/>
          </svg>
        );
      case 'current':
        return (
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd"/>
          </svg>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-white shadow-sm px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <button 
              onClick={() => onNavigate('home')}
              className="mr-3 text-blue-600 hover:text-blue-700"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <h1 className="text-xl font-bold text-gray-800">Ubicaciones</h1>
          </div>
          <img 
            src="https://customer-assets.emergentagent.com/job_better-apollo-eld/artifacts/y93w67nx_Screenshot%202025-07-18%20at%202.11.14%E2%80%AFPM.png" 
            alt="KAILED" 
            className="h-8 w-16 object-contain"
          />
        </div>
      </div>

      <div className="p-4">
        {/* Current Location Card */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <div className="flex items-center mb-3">
            <div className="w-3 h-3 bg-green-500 rounded-full mr-2 animate-pulse"></div>
            <h3 className="text-lg font-semibold text-gray-800">Ubicación Actual</h3>
          </div>
          
          {/* Map Placeholder */}
          <div className="bg-gray-200 rounded-lg h-48 mb-4 flex items-center justify-center">
            <div className="text-center">
              <svg className="w-16 h-16 mx-auto text-gray-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
              </svg>
              <p className="text-gray-500">Mapa de Ubicación</p>
              <p className="text-sm text-gray-400">GPS Activo</p>
            </div>
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Ciudad:</span>
              <span className="font-medium text-gray-800">{currentLocation.city}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Dirección:</span>
              <span className="font-medium text-gray-800 text-right">{currentLocation.address}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Coordenadas:</span>
              <span className="font-medium text-gray-800">{currentLocation.lat}, {currentLocation.lng}</span>
            </div>
          </div>
        </div>

        {/* Trip History */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Historial de Viaje - Hoy</h3>
          
          <div className="space-y-3">
            {locations.map((location, index) => (
              <div key={location.id} className="flex items-start space-x-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  location.status === 'active' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600'
                }`}>
                  {getTypeIcon(location.type)}
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="font-medium text-gray-800">{location.location}</h4>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(location.status)}`}>
                      {location.status === 'completed' ? 'Completado' : 'Actual'}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">{location.time}</p>
                </div>
                
                {index < locations.length - 1 && (
                  <div className="absolute left-9 mt-10 w-0.5 h-8 bg-gray-200"></div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* GPS Status */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Estado del GPS</h3>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
                <svg className="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
                </svg>
              </div>
              <p className="text-sm text-gray-600">Señal</p>
              <p className="font-semibold text-green-600">Excelente</p>
            </div>
            
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                <svg className="w-6 h-6 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd"/>
                </svg>
              </div>
              <p className="text-sm text-gray-600">Precisión</p>
              <p className="font-semibold text-blue-600">±3 metros</p>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button className="bg-white rounded-lg shadow-sm p-4 flex items-center justify-center hover:shadow-md transition-shadow">
            <svg className="w-8 h-8 text-blue-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z"/>
            </svg>
            <span className="font-medium text-gray-800">Compartir Ubicación</span>
          </button>
          
          <button className="bg-white rounded-lg shadow-sm p-4 flex items-center justify-center hover:shadow-md transition-shadow">
            <svg className="w-8 h-8 text-green-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
            </svg>
            <span className="font-medium text-gray-800">Exportar Ruta</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default UbicacionesScreen;