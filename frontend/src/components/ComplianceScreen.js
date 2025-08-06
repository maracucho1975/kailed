import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ComplianceScreen = ({ onNavigate }) => {
  const { user } = useAuth();
  const [complianceReport, setComplianceReport] = useState(null);
  const [malfunctions, setMalfunctions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadComplianceData();
  }, []);

  const loadComplianceData = async () => {
    try {
      if (user && user.accessToken) {
        // Load compliance report
        const complianceResponse = await axios.get(
          `${API}/eld/compliance-report/${user.uid}`,
          {
            headers: { Authorization: `Bearer ${user.accessToken}` }
          }
        );
        setComplianceReport(complianceResponse.data);

        // Load malfunctions
        const malfunctionsResponse = await axios.get(
          `${API}/eld/malfunctions/${user.uid}`,
          {
            headers: { Authorization: `Bearer ${user.accessToken}` }
          }
        );
        setMalfunctions(malfunctionsResponse.data || []);
      }
    } catch (error) {
      console.error('Error loading compliance data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const resolveMalfunction = async (malfunctionId) => {
    try {
      await axios.post(
        `${API}/eld/resolve-malfunction`,
        {
          malfunction_id: malfunctionId,
          notes: 'Resolved by driver'
        },
        {
          headers: { Authorization: `Bearer ${user.accessToken}` }
        }
      );
      
      // Reload data
      loadComplianceData();
    } catch (error) {
      console.error('Error resolving malfunction:', error);
    }
  };

  const getComplianceColor = (score) => {
    if (score >= 95) return 'text-green-600';
    if (score >= 85) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getMalfunctionIcon = (type) => {
    switch (type) {
      case 'engine_sync':
        return (
          <svg className="w-5 h-5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
            <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z"/>
          </svg>
        );
      case 'data_diagnostic':
        return (
          <svg className="w-5 h-5 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd"/>
          </svg>
        );
      default:
        return (
          <svg className="w-5 h-5 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd"/>
          </svg>
        );
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <svg className="animate-spin h-12 w-12 text-blue-600 mx-auto mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <p className="text-gray-600">Cargando cumplimiento FMCSA...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-white shadow-sm px-4 py-3 flex items-center">
        <button 
          onClick={() => onNavigate('home')}
          className="mr-4 p-2 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div className="flex items-center">
          <img 
            src="https://customer-assets.emergentagent.com/job_better-apollo-eld/artifacts/y93w67nx_Screenshot%202025-07-18%20at%202.11.14%E2%80%AFPM.png" 
            alt="KAILED" 
            className="h-8 w-16 object-contain mr-3"
          />
          <h1 className="text-xl font-bold text-gray-800">Cumplimiento FMCSA</h1>
        </div>
      </div>

      <div className="p-4">
        {/* Compliance Score Card */}
        {complianceReport && (
          <div className="bg-white rounded-xl p-6 mb-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-800">Estado de Cumplimiento</h2>
              <div className="flex items-center">
                <div className={`text-3xl font-bold ${getComplianceColor(complianceReport.compliance_summary.compliance_score)}`}>
                  {complianceReport.compliance_summary.compliance_score}%
                </div>
                <div className="ml-2">
                  {complianceReport.certification.fmcsa_compliant ? (
                    <div className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
                      COMPLIANT
                    </div>
                  ) : (
                    <div className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded-full">
                      NON-COMPLIANT
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">
                  {complianceReport.compliance_summary.total_malfunctions}
                </div>
                <div className="text-sm text-gray-600">Total Malfuncionamientos</div>
              </div>
              <div className="text-center p-3 bg-red-50 rounded-lg">
                <div className="text-2xl font-bold text-red-600">
                  {complianceReport.compliance_summary.active_malfunctions}
                </div>
                <div className="text-sm text-gray-600">Activos</div>
              </div>
            </div>

            <div className="text-center">
              <div className="text-sm text-gray-500 mb-2">
                Período: {complianceReport.compliance_summary.report_period}
              </div>
              <div className="text-xs text-gray-400">
                Próxima revisión: {new Date(complianceReport.certification.next_review_date).toLocaleDateString()}
              </div>
            </div>
          </div>
        )}

        {/* FMCSA Requirements Status */}
        {complianceReport && (
          <div className="bg-white rounded-xl p-6 mb-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-800 mb-4">Requisitos FMCSA</h2>
            <div className="space-y-3">
              {Object.entries(complianceReport.fmcsa_requirements).map(([requirement, status]) => (
                <div key={requirement} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
                    <span className="text-sm font-medium text-gray-700 capitalize">
                      {requirement.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <div className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
                    {status}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Active Malfunctions */}
        {malfunctions.filter(m => m.status === 'active').length > 0 && (
          <div className="bg-white rounded-xl p-6 mb-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-800">Malfuncionamientos Activos</h2>
              <div className="bg-red-100 text-red-800 text-sm px-3 py-1 rounded-full">
                {malfunctions.filter(m => m.status === 'active').length} Activos
              </div>
            </div>

            <div className="space-y-3">
              {malfunctions.filter(m => m.status === 'active').map((malfunction) => (
                <div key={malfunction.id} className="border border-red-200 rounded-lg p-4 bg-red-50">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start">
                      {getMalfunctionIcon(malfunction.malfunction_type)}
                      <div className="ml-3">
                        <div className="font-medium text-gray-800 capitalize">
                          {malfunction.malfunction_type.replace(/_/g, ' ')}
                        </div>
                        <div className="text-sm text-gray-600 mt-1">
                          {malfunction.description}
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          Detectado: {new Date(malfunction.detected_at).toLocaleString()}
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => resolveMalfunction(malfunction.id)}
                      className="bg-blue-600 text-white text-sm px-3 py-1 rounded hover:bg-blue-700 transition-colors"
                    >
                      Resolver
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent Resolved Malfunctions */}
        {malfunctions.filter(m => m.status === 'resolved').length > 0 && (
          <div className="bg-white rounded-xl p-6 mb-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-800 mb-4">Recientemente Resueltos</h2>
            <div className="space-y-2">
              {malfunctions.filter(m => m.status === 'resolved').slice(0, 3).map((malfunction) => (
                <div key={malfunction.id} className="flex items-center p-3 bg-green-50 rounded-lg">
                  <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
                  <div className="flex-1">
                    <div className="text-sm font-medium text-gray-800 capitalize">
                      {malfunction.malfunction_type.replace(/_/g, ' ')}
                    </div>
                    <div className="text-xs text-gray-500">
                      Resuelto: {new Date(malfunction.resolved_at).toLocaleString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Certification Info */}
        {complianceReport && (
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6 border border-blue-200">
            <h2 className="text-lg font-bold text-gray-800 mb-4">Información de Certificación</h2>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Proveedor ELD:</span>
                <span className="text-sm font-medium text-gray-800">
                  {complianceReport.certification.eld_provider}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Fecha Certificación:</span>
                <span className="text-sm font-medium text-gray-800">
                  {new Date(complianceReport.certification.certification_date).toLocaleDateString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Estado FMCSA:</span>
                <span className={`text-sm font-medium ${complianceReport.certification.fmcsa_compliant ? 'text-green-600' : 'text-red-600'}`}>
                  {complianceReport.certification.fmcsa_compliant ? 'CERTIFICADO' : 'NO CERTIFICADO'}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-2 shadow-lg">
        <div className="flex justify-center">
          <button
            onClick={() => onNavigate('home')}
            className="flex flex-col items-center text-blue-600 hover:text-blue-700 transition-colors"
          >
            <svg className="w-6 h-6 mb-1" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z"/>
            </svg>
            <span className="text-xs font-medium">Inicio</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ComplianceScreen;