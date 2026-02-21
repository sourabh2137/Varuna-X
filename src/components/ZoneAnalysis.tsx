import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { databaseService } from '../services/databaseService';
import { ZoneData } from '../types';

export const ZoneAnalysis: React.FC = () => {
  const { t } = useTranslation();
  const [zones, setZones] = useState<ZoneData[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Fetch both zones and alerts from the database
        // Note: You may need to create additional database methods for zones
        const alertsData = await databaseService.getAlerts(20);
        setAlerts(alertsData || []);
        setError(null);
      } catch (err) {
        console.error('Error fetching data:', err);
        setError('Failed to load zone data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const getRiskColor = (risk: string) => {
    switch(risk) {
      case 'low': return 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30';
      case 'medium': return 'bg-amber-500/20 text-amber-400 border border-amber-500/30';
      case 'high': return 'bg-red-500/20 text-red-400 border border-red-500/30';
      default: return 'bg-slate-500/20 text-slate-400 border border-slate-500/30';
    }
  };

  const getHealthColor = (score: number) => {
    if (score >= 80) return 'text-emerald-400';
    if (score >= 60) return 'text-amber-400';
    return 'text-red-400';
  };

  const getProgressColor = (score: number) => {
    if (score >= 80) return 'bg-gradient-to-r from-emerald-500 to-emerald-400';
    if (score >= 60) return 'bg-gradient-to-r from-amber-500 to-amber-400';
    return 'bg-gradient-to-r from-red-500 to-red-400';
  };

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <span className="text-4xl">🗺️</span>
          <div>
            <h2 className="text-3xl font-bold bg-gradient-to-r from-indigo-400 to-blue-400 bg-clip-text text-transparent">
              {t('zoneAnalysis')}
            </h2>
          </div>
        </div>
        <div className="bg-red-500/20 border border-red-500/30 rounded-2xl p-4 text-red-400">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <span className="text-4xl">🗺️</span>
        <div>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-indigo-400 to-blue-400 bg-clip-text text-transparent">
            {t('zoneAnalysis')}
          </h2>
          <p className="text-slate-400 text-sm">Monitor water distribution and risk levels across zones</p>
        </div>
      </div>

      {/* Zones Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-8">
          <div className="inline-block animate-spin">
            <div className="w-8 h-8 border-4 border-slate-500 border-t-indigo-400 rounded-full"></div>
          </div>
          <p className="text-slate-400 ml-3">Loading zone data...</p>
        </div>
      ) : zones.length === 0 ? (
        <div className="bg-gradient-to-br from-slate-700 to-slate-800 rounded-2xl shadow-xl p-8 border border-slate-600 text-center">
          <p className="text-slate-400">📋 No zone data available. Please configure Supabase tables.</p>
          <p className="text-slate-500 text-sm mt-2">See src/data/mockData.ts for schema documentation</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {zones.map((zone) => (
            <div key={zone.id} className="bg-gradient-to-br from-slate-700 to-slate-800 rounded-2xl shadow-xl p-6 border border-slate-600 hover:border-indigo-500/50 transition-colors">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <span className="text-indigo-400">📍</span> {zone.name}
                </h3>
                <span className={`px-3 py-1 text-xs font-medium rounded-full ${getRiskColor(zone.riskLevel)}`}>
                  {zone.riskLevel} {t('riskLevel')}
                </span>
              </div>
              <div className="space-y-4">
                {/* Health Score */}
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-slate-400">{t('zoneHealth')}</span>
                    <span className={`font-semibold ${getHealthColor(zone.healthScore)}`}>
                      {zone.healthScore}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-600/30 rounded-full h-2 overflow-hidden">
                    <div 
                      className={`h-2 rounded-full shadow-lg ${getProgressColor(zone.healthScore)}`}
                      style={{ width: `${zone.healthScore}%` }}
                    />
                  </div>
                </div>
                {/* Stats Grid */}
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="bg-slate-600/30 rounded-lg p-3">
                    <p className="text-xs text-slate-400">{t('pressure')}</p>
                    <p className="text-lg font-semibold text-blue-400">{zone.pressure} bar</p>
                  </div>
                  <div className="bg-slate-600/30 rounded-lg p-3">
                    <p className="text-xs text-slate-400">{t('flowRate')}</p>
                    <p className="text-lg font-semibold text-green-400">{zone.flowRate} L/min</p>
                  </div>
                  <div className="bg-slate-600/30 rounded-lg p-3">
                    <p className="text-xs text-slate-400">{t('leaks')}</p>
                    <p className="text-lg font-semibold text-red-400">{zone.leakCount}</p>
                  </div>
                  <div className="bg-slate-600/30 rounded-lg p-3">
                    <p className="text-xs text-slate-400">Valves</p>
                    <p className="text-lg font-semibold text-purple-400">{zone.valveCount}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Alerts Section */}
      <div className="bg-gradient-to-br from-slate-700 to-slate-800 rounded-2xl shadow-xl border border-slate-600 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-600/50 bg-slate-800/50">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <span className="text-indigo-400">🔔</span> {t('leaks')} & {t('alerts')}
          </h3>
        </div>
        {alerts.length === 0 ? (
          <div className="px-6 py-8 text-center">
            <p className="text-slate-400">✨ No alerts at the moment. All zones look good!</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-600/30 max-h-96 overflow-y-auto custom-scrollbar">
            {alerts.map((alert) => (
              <div key={alert.id} className="p-6 hover:bg-slate-700/50 transition-colors">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex-1">
                    <h4 className="font-semibold text-white">
                      {alert.zone ? `Alert in ${alert.zone}` : 'System Alert'}
                    </h4>
                    <p className="text-slate-300 text-sm mt-1">{alert.message}</p>
                  </div>
                  <span className={`px-3 py-1 text-xs font-medium rounded-full flex-shrink-0 ml-3 ${
                    alert.severity === 'high' ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
                    alert.severity === 'medium' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                    'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                  }`}>
                    {alert.severity || 'info'}
                  </span>
                </div>
                <div className="flex flex-wrap gap-3 text-xs text-slate-400">
                  <span className="flex items-center gap-1">
                    <span className="text-indigo-400">•</span> 
                    Status: <span className="text-slate-300 font-medium">{alert.acknowledged ? '✓ Acknowledged' : '⏳ Active'}</span>
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="text-indigo-400">•</span> 
                    Detected: <span className="text-slate-300 font-medium">{new Date(alert.created_at).toLocaleString()}</span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};