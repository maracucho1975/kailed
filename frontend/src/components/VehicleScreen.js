import React, { useState, useEffect } from 'react';

const VehicleScreen = ({ onNavigate }) => {
  const [vehicleConnected, setVehicleConnected] = useState(true);
  const [bluetoothStatus, setBluetoothStatus] = useState('connected');
  const [vehicleInfo, setVehicleInfo] = useState({
    vin: 'WME4533561K123456',
    make: 'Freightliner',
    model: 'Cascadia',
    year: 2023,
    engine: 'Detroit Diesel DD15',
    transmission: 'Automated Manual'
  });
  const [liveData, setLiveData] = useState({
    odometer: 234567.8,
    speed: 0,
    rpm: 0,
    fuelLevel: 68,
    engineTemp: 190,
    oilPressure: 42,
    voltage: 13.8,
    engineHours: 12847.5
  });
  const [diagnostics, setDiagnostics] = useState([
    { code: 'P0000', description: 'No codes detected', severity: 'info' },
    { code: 'SPN 110', description: 'Engine Coolant Temperature', severity: 'warning' },
  ]);

  useEffect(() => {
    // Simulate live data updates
    const interval = setInterval(() => {
      if (vehicleConnected) {
        setLiveData(prev => ({
          ...prev,
          speed: Math.max(0, prev.speed + (Math.random() - 0.5) * 5),
          rpm: Math.max(600, prev.rpm + (Math.random() - 0.5) * 100),
          fuelLevel: Math.max(0, prev.fuelLevel + (Math.random() - 0.51) * 0.1),
          engineTemp: 190 + (Math.random() - 0.5) * 10,
          odometer: prev.odometer + 0.1
        }));
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [vehicleConnected]);

  const toggleConnection = () => {
    setVehicleConnected(!vehicleConnected);
    setBluetoothStatus(vehicleConnected ? 'disconnected' : 'connected');
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'connected': return 'text-green-600 bg-green-100';
      case 'connecting': return 'text-yellow-600 bg-yellow-100';
      case 'disconnected': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'info': return 'text-green-600 bg-green-100';
      case 'warning': return 'text-yellow-600 bg-yellow-100';
      case 'error': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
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
            <h1 className="text-xl font-bold text-gray-800">Información del Vehículo</h1>
          </div>
          <img 
            src="https://customer-assets.emergentagent.com/job_better-apollo-eld/artifacts/y93w67nx_Screenshot%202025-07-18%20at%202.11.14%E2%80%AFPM.png" 
            alt="KAILED" 
            className="h-8 w-16 object-contain"
          />
        </div>
      </div>

      <div className="p-4">
        {/* Bluetooth Connection Status */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800">Conexión OBD-II</h3>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(bluetoothStatus)}`}>
              {bluetoothStatus === 'connected' ? 'Conectado' : 
               bluetoothStatus === 'connecting' ? 'Conectando...' : 'Desconectado'}
            </span>
          </div>
          
          <div className="flex items-center space-x-4 mb-4">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0"/>
              </svg>
            </div>
            <div>
              <h4 className="font-semibold text-gray-800">Puerto OBD-II</h4>
              <p className="text-sm text-gray-600">Protocolo: ISO 15765-4 (CAN)</p>
              <p className="text-sm text-gray-600">Dispositivo: KAILED ELD-BT v2.1</p>
            </div>
          </div>
          
          <button
            onClick={toggleConnection}
            className={`w-full py-3 px-4 rounded-lg font-medium transition-colors ${
              vehicleConnected 
                ? 'bg-red-600 text-white hover:bg-red-700' 
                : 'bg-green-600 text-white hover:bg-green-700'
            }`}
          >
            {vehicleConnected ? 'Desconectar OBD-II' : 'Conectar OBD-II'}
          </button>
        </div>

        {/* Vehicle Information */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Información del Vehículo</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">VIN:</span>
                <span className="font-mono text-sm font-medium text-gray-800">{vehicleInfo.vin}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Marca:</span>
                <span className="font-medium text-gray-800">{vehicleInfo.make}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Modelo:</span>
                <span className="font-medium text-gray-800">{vehicleInfo.model}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Año:</span>
                <span className="font-medium text-gray-800">{vehicleInfo.year}</span>
              </div>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Motor:</span>
                <span className="font-medium text-gray-800">{vehicleInfo.engine}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Transmisión:</span>
                <span className="font-medium text-gray-800">{vehicleInfo.transmission}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Odómetro:</span>
                <span className="font-medium text-gray-800">{liveData.odometer.toLocaleString()} mi</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Horas del Motor:</span>
                <span className="font-medium text-gray-800">{liveData.engineHours.toLocaleString()} hrs</span>
              </div>
            </div>
          </div>
        </div>

        {/* Live Vehicle Data */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800">Datos en Tiempo Real</h3>
            <div className="flex items-center">
              <div className={`w-2 h-2 rounded-full mr-2 ${vehicleConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
              <span className="text-sm text-gray-600">{vehicleConnected ? 'Actualizando' : 'Desconectado'}</span>
            </div>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-3 bg-blue-50 rounded-lg">
              <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-2">
                <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M10 12a2 2 0 100-4 2 2 0 000 4z"/>
                  <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd"/>
                </svg>
              </div>
              <p className="text-xs text-gray-600">Velocidad</p>
              <p className="text-lg font-bold text-blue-600">{Math.round(liveData.speed)} mph</p>
            </div>
            
            <div className="text-center p-3 bg-orange-50 rounded-lg">
              <div className="w-8 h-8 bg-orange-600 rounded-full flex items-center justify-center mx-auto mb-2">
                <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd"/>
                </svg>
              </div>
              <p className="text-xs text-gray-600">RPM</p>
              <p className="text-lg font-bold text-orange-600">{Math.round(liveData.rpm)}</p>
            </div>
            
            <div className="text-center p-3 bg-green-50 rounded-lg">
              <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-2">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z"/>
                </svg>
              </div>
              <p className="text-xs text-gray-600">Combustible</p>
              <p className="text-lg font-bold text-green-600">{Math.round(liveData.fuelLevel)}%</p>
            </div>
            
            <div className="text-center p-3 bg-purple-50 rounded-lg">
              <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center mx-auto mb-2">
                <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M12.395 2.553a1 1 0 00-1.45-.385c-.345.23-.614.558-.822.88-.214.33-.403.713-.57 1.116-.334.804-.614 1.768-.84 2.734a31.365 31.365 0 00-.613 3.58 2.64 2.64 0 01-.945-1.067c-.328-.68-.398-1.534-.398-2.654A1 1 0 005.05 6.05 6.981 6.981 0 003 11a7 7 0 1011.95-4.95c-.592-.591-.98-.985-1.348-1.467-.363-.476-.724-1.063-1.207-2.03zM12.12 15.12A3 3 0 017 13s.879.5 2.5.5c0-1 .5-4 1.25-4.5.5 1 .786 1.293 1.371 1.879A2.99 2.99 0 0113 13a2.99 2.99 0 01-.879 2.121z" clipRule="evenodd"/>
                </svg>
              </div>
              <p className="text-xs text-gray-600">Temp. Motor</p>
              <p className="text-lg font-bold text-purple-600">{Math.round(liveData.engineTemp)}°F</p>
            </div>
            
            <div className="text-center p-3 bg-red-50 rounded-lg">
              <div className="w-8 h-8 bg-red-600 rounded-full flex items-center justify-center mx-auto mb-2">
                <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M2 10a8 8 0 018-8v8h8a8 8 0 11-16 0z" clipRule="evenodd"/>
                </svg>
              </div>
              <p className="text-xs text-gray-600">Presión Aceite</p>
              <p className="text-lg font-bold text-red-600">{Math.round(liveData.oilPressure)} PSI</p>
            </div>
            
            <div className="text-center p-3 bg-yellow-50 rounded-lg">
              <div className="w-8 h-8 bg-yellow-600 rounded-full flex items-center justify-center mx-auto mb-2">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z"/>
                </svg>
              </div>
              <p className="text-xs text-gray-600">Voltaje</p>
              <p className="text-lg font-bold text-yellow-600">{liveData.voltage.toFixed(1)}V</p>
            </div>
          </div>
        </div>

        {/* Diagnostic Codes */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Códigos de Diagnóstico</h3>
          
          <div className="space-y-3">
            {diagnostics.map((diagnostic, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <span className="font-mono text-sm font-medium text-gray-800">{diagnostic.code}</span>
                  <p className="text-sm text-gray-600">{diagnostic.description}</p>
                </div>
                <span className={`px-2 py-1 rounded text-xs font-medium ${getSeverityColor(diagnostic.severity)}`}>
                  {diagnostic.severity === 'info' ? 'Info' :
                   diagnostic.severity === 'warning' ? 'Advertencia' : 'Error'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button className="bg-white rounded-lg shadow-sm p-4 flex items-center justify-center hover:shadow-md transition-shadow">
            <svg className="w-8 h-8 text-blue-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"/>
            </svg>
            <span className="font-medium text-gray-800">Exportar Datos</span>
          </button>
          
          <button className="bg-white rounded-lg shadow-sm p-4 flex items-center justify-center hover:shadow-md transition-shadow">
            <svg className="w-8 h-8 text-green-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
            <span className="font-medium text-gray-800">Diagnóstico Completo</span>
          </button>
          
          <button className="bg-white rounded-lg shadow-sm p-4 flex items-center justify-center hover:shadow-md transition-shadow">
            <svg className="w-8 h-8 text-purple-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
            </svg>
            <span className="font-medium text-gray-800">Configurar ECU</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default VehicleScreen;