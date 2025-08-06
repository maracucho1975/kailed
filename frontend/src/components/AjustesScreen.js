import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const AjustesScreen = ({ onNavigate }) => {
  const { user, logout } = useAuth();
  const [settings, setSettings] = useState({
    notifications: true,
    autoSync: true,
    darkMode: false,
    language: 'es',
    units: 'metric',
    alertSound: true
  });

  const handleSettingChange = (key, value) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const ToggleSwitch = ({ enabled, onChange, label, description }) => (
    <div className="flex items-center justify-between py-3">
      <div>
        <h3 className="font-medium text-gray-800">{label}</h3>
        {description && <p className="text-sm text-gray-600">{description}</p>}
      </div>
      <button
        onClick={() => onChange(!enabled)}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
          enabled ? 'bg-blue-600' : 'bg-gray-300'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
            enabled ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );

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
            <h1 className="text-xl font-bold text-gray-800">Ajustes</h1>
          </div>
          <img 
            src="https://customer-assets.emergentagent.com/job_better-apollo-eld/artifacts/y93w67nx_Screenshot%202025-07-18%20at%202.11.14%E2%80%AFPM.png" 
            alt="KAILED" 
            className="h-8 w-16 object-contain"
          />
        </div>
      </div>

      <div className="p-4">
        {/* User Profile */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Perfil del Usuario</h3>
          
          <div className="flex items-center space-x-4 mb-4">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd"/>
              </svg>
            </div>
            <div>
              <h4 className="font-semibold text-gray-800">{user?.email || 'Usuario KAILED'}</h4>
              <p className="text-sm text-gray-600">Conductor Profesional</p>
            </div>
          </div>
          
          <button className="w-full py-2 px-4 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors">
            Editar Perfil
          </button>
        </div>

        {/* App Settings */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Configuración de la App</h3>
          
          <div className="divide-y divide-gray-200">
            <ToggleSwitch
              enabled={settings.notifications}
              onChange={(value) => handleSettingChange('notifications', value)}
              label="Notificaciones"
              description="Recibir alertas y recordatorios"
            />
            
            <ToggleSwitch
              enabled={settings.autoSync}
              onChange={(value) => handleSettingChange('autoSync', value)}
              label="Sincronización Automática"
              description="Sincronizar datos automáticamente"
            />
            
            <ToggleSwitch
              enabled={settings.alertSound}
              onChange={(value) => handleSettingChange('alertSound', value)}
              label="Sonidos de Alerta"
              description="Reproducir sonidos para alertas importantes"
            />
            
            <div className="py-3">
              <label className="block font-medium text-gray-800 mb-2">Idioma</label>
              <select 
                value={settings.language}
                onChange={(e) => handleSettingChange('language', e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-lg"
              >
                <option value="es">Español</option>
                <option value="en">English</option>
                <option value="pt-br">Português (Brasil)</option>
                <option value="fr">Français</option>
              </select>
            </div>
            
            <div className="py-3">
              <label className="block font-medium text-gray-800 mb-2">Unidades</label>
              <select 
                value={settings.units}
                onChange={(e) => handleSettingChange('units', e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-lg"
              >
                <option value="metric">Métricas (km, L)</option>
                <option value="imperial">Imperiales (mi, gal)</option>
              </select>
            </div>
          </div>
        </div>

        {/* HOS Settings */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Configuración HOS</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block font-medium text-gray-800 mb-2">Regla HOS</label>
              <select className="w-full p-2 border border-gray-300 rounded-lg">
                <option value="60-7">60 horas / 7 días</option>
                <option value="70-8">70 horas / 8 días</option>
              </select>
            </div>
            
            <div>
              <label className="block font-medium text-gray-800 mb-2">Zona Horaria</label>
              <select className="w-full p-2 border border-gray-300 rounded-lg">
                <option value="est">Eastern (EST/EDT)</option>
                <option value="cst">Central (CST/CDT)</option>
                <option value="mst">Mountain (MST/MDT)</option>
                <option value="pst">Pacific (PST/PDT)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Data Management */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Gestión de Datos</h3>
          
          <div className="space-y-3">
            <button className="w-full py-3 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              Hacer Copia de Seguridad
            </button>
            
            <button className="w-full py-3 px-4 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
              Exportar Todos los Datos
            </button>
            
            <button className="w-full py-3 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
              Limpiar Caché
            </button>
          </div>
        </div>

        {/* Support */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Soporte y Ayuda</h3>
          
          <div className="space-y-3">
            <button className="w-full py-3 px-4 flex items-center justify-center border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
              Centro de Ayuda
            </button>
            
            <button className="w-full py-3 px-4 flex items-center justify-center border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
              </svg>
              Contactar Soporte
            </button>
          </div>
        </div>

        {/* App Info */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Información de la App</h3>
          
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Versión:</span>
              <span className="font-medium">KAILED v1.0.0</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Última Actualización:</span>
              <span className="font-medium">Agosto 2025</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Dispositivo ID:</span>
              <span className="font-medium">KLD-{user?.uid?.substring(0, 8) || '12345678'}</span>
            </div>
          </div>
        </div>

        {/* Logout */}
        <button 
          onClick={logout}
          className="w-full py-3 px-4 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
        >
          Cerrar Sesión
        </button>
      </div>
    </div>
  );
};

export default AjustesScreen;