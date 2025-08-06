import React, { useState, useEffect } from 'react';

const BluetoothSetup = ({ isOpen, onClose, onConnect }) => {
  const [scanning, setScanning] = useState(false);
  const [availableDevices, setAvailableDevices] = useState([
    { id: 'obd1', name: 'KAILED ELD-BT v2.1', rssi: -45, paired: false },
    { id: 'obd2', name: 'OBD-II Scanner Pro', rssi: -62, paired: false },
    { id: 'obd3', name: 'ELM327 Bluetooth', rssi: -78, paired: true },
  ]);
  const [connecting, setConnecting] = useState(null);

  if (!isOpen) return null;

  const startScan = () => {
    setScanning(true);
    // Simulate scanning for devices
    setTimeout(() => {
      setAvailableDevices(prev => [
        ...prev,
        { id: 'obd4', name: 'Vehicle ECU Direct', rssi: -35, paired: false }
      ]);
      setScanning(false);
    }, 3000);
  };

  const connectToDevice = async (device) => {
    setConnecting(device.id);
    // Simulate connection process
    setTimeout(() => {
      setConnecting(null);
      onConnect(device);
      onClose();
    }, 2000);
  };

  const getSignalStrength = (rssi) => {
    if (rssi > -50) return 'Excelente';
    if (rssi > -65) return 'Buena';
    if (rssi > -80) return 'Regular';
    return 'Débil';
  };

  const getSignalColor = (rssi) => {
    if (rssi > -50) return 'text-green-600';
    if (rssi > -65) return 'text-yellow-600';
    if (rssi > -80) return 'text-orange-600';
    return 'text-red-600';
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4 max-h-[80vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-800">Configurar Bluetooth OBD-II</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800">Dispositivos Disponibles</h3>
            <button
              onClick={startScan}
              disabled={scanning}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {scanning ? (
                <div className="flex items-center">
                  <svg className="animate-spin h-4 w-4 mr-2" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
                  </svg>
                  Escaneando...
                </div>
              ) : (
                'Escanear'
              )}
            </button>
          </div>

          <div className="space-y-3">
            {availableDevices.map((device) => (
              <div key={device.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                        <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0"/>
                        </svg>
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-800">{device.name}</h4>
                        <p className="text-sm text-gray-600">
                          Señal: <span className={getSignalColor(device.rssi)}>{getSignalStrength(device.rssi)}</span>
                          {device.paired && <span className="ml-2 text-green-600">(Vinculado)</span>}
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => connectToDevice(device)}
                    disabled={connecting === device.id}
                    className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {connecting === device.id ? (
                      <div className="flex items-center">
                        <svg className="animate-spin h-4 w-4 mr-2" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
                        </svg>
                        Conectando...
                      </div>
                    ) : (
                      'Conectar'
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t pt-4">
          <h4 className="font-medium text-gray-800 mb-2">Instrucciones de Conexión:</h4>
          <ol className="text-sm text-gray-600 space-y-1">
            <li>1. Conecta el dispositivo OBD-II al puerto del vehículo</li>
            <li>2. Enciende el vehículo o pon la llave en posición ACC</li>
            <li>3. Habilita Bluetooth en tu dispositivo móvil</li>
            <li>4. Selecciona el dispositivo OBD-II de la lista</li>
            <li>5. KAILED se conectará automáticamente</li>
          </ol>
        </div>

        <div className="mt-6 bg-blue-50 p-4 rounded-lg">
          <div className="flex items-start">
            <svg className="w-5 h-5 text-blue-600 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd"/>
            </svg>
            <div>
              <p className="text-sm font-medium text-blue-800">Recomendado: KAILED ELD-BT v2.1</p>
              <p className="text-xs text-blue-700 mt-1">
                Dispositivo certificado FMCSA con mejor compatibilidad y rendimiento.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BluetoothSetup;