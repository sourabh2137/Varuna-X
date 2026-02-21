import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Valve } from '../types';
import { databaseService } from '../services/databaseService';

// Default mock valves for demonstration
const DEFAULT_VALVES: Valve[] = [
  {
    id: '1',
    name: 'Main Supply Valve',
    status: 'open',
    location: 'Tank Outlet',
    lastUpdated: new Date().toISOString()
  },
  {
    id: '2',
    name: 'Zone A Valve',
    status: 'open',
    location: 'Zone A Distribution',
    lastUpdated: new Date().toISOString()
  },
  {
    id: '3',
    name: 'Zone B Valve',
    status: 'closed',
    location: 'Zone B Distribution',
    lastUpdated: new Date().toISOString()
  },
  {
    id: '4',
    name: 'Emergency Shut-off',
    status: 'open',
    location: 'Main Line',
    lastUpdated: new Date().toISOString()
  }
];

export const SmartValves: React.FC = () => {
  const { t } = useTranslation();
  const [valves, setValves] = useState<Valve[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isUsingMockData, setIsUsingMockData] = useState(false);

  useEffect(() => {
    const fetchValves = async () => {
      try {
        setLoading(true);
        const data = await databaseService.getValveStatuses();
        if (data && data.length > 0) {
          setValves(data);
          setIsUsingMockData(false);
          setError(null);
        } else {
          // Use default mock data if table is empty
          setValves(DEFAULT_VALVES);
          setIsUsingMockData(true);
          setError(null);
        }
      } catch (err) {
        console.error('Error fetching valves:', err);
        // Fallback to mock data if table doesn't exist
        setValves(DEFAULT_VALVES);
        setIsUsingMockData(true);
        setError('Using demo data. Create "valves" table in Supabase to enable control.');
      } finally {
        setLoading(false);
      }
    };

    // Subscribe to real-time updates
    const subscription = databaseService.subscribeSensorReadings((data: any) => {
      // Update valves with new data if available
      if (!isUsingMockData) {
        fetchValves();
      }
    });

    fetchValves();

    return () => {
      subscription?.unsubscribe();
    };
  }, [isUsingMockData]);

  const toggleValve = async (id: string) => {
    const valve = valves.find(v => v.id === id);
    if (!valve) return;

    const newState = valve.status === 'open' ? 'closed' : 'open';
    try {
      if (!isUsingMockData) {
        await databaseService.updateValveStatus(id, newState);
      }
      setValves(valves.map(v => 
        v.id === id 
          ? { ...v, status: newState, lastUpdated: new Date().toISOString() }
          : v
      ));
    } catch (err) {
      console.error('Error updating valve:', err);
      setError(isUsingMockData ? 'Demo mode: Changes not saved' : 'Failed to update valve');
    }
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'open': return 'text-green-600';
      case 'closed': return 'text-red-600';
      case 'maintenance': return 'text-yellow-600';
      default: return 'text-gray-600';
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <span className="text-4xl">🚰</span>
          <div>
            <h2 className="text-3xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
              {t('smartValves')}
            </h2>
          </div>
        </div>
        <div className="flex items-center justify-center py-8">
          <div className="inline-block animate-spin">
            <div className="w-8 h-8 border-4 border-slate-500 border-t-indigo-400 rounded-full"></div>
          </div>
          <p className="text-slate-400 ml-3">Loading valve data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <span className="text-4xl">🚰</span>
        <div>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
            {t('smartValves')}
          </h2>
          <p className="text-slate-400 text-sm">Monitor and control all system valves</p>
        </div>
      </div>

      {/* Demo Mode Warning */}
      {isUsingMockData && (
        <div className="bg-amber-500/20 border border-amber-500/30 rounded-2xl p-4 flex items-start gap-3">
          <span className="text-amber-400 text-xl mt-0.5">⚠️</span>
          <div>
            <p className="text-amber-400 font-semibold">Demo Mode Active</p>
            <p className="text-amber-400/80 text-sm mt-1">
              Create a "valves" table in Supabase to enable live control. For now, viewing sample data.
            </p>
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && !isUsingMockData && (
        <div className="bg-red-500/20 border border-red-500/30 rounded-2xl p-4 text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* Valves Grid */}
      {valves.length === 0 ? (
        <div className="bg-gradient-to-br from-slate-700 to-slate-800 rounded-2xl shadow-xl p-12 border border-slate-600 text-center">
          <p className="text-slate-400">📋 No valve data available.</p>
          <p className="text-slate-500 text-sm mt-2">Please configure your Supabase valves table.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {valves.map((valve) => (
            <div key={valve.id} className="bg-gradient-to-br from-slate-700 to-slate-800 rounded-2xl shadow-xl p-6 border border-slate-600 hover:border-indigo-500/50 transition-all duration-300">
              <div className="flex justify-between items-start mb-5">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <span className="text-indigo-400">•</span> {valve.name}
                  </h3>
                  <p className="text-slate-400 text-sm mt-1">📍 {valve.location || valve.zone}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-bold whitespace-nowrap ${
                  valve.status === 'open' 
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-400/50' 
                    : valve.status === 'closed'
                    ? 'bg-red-500/20 text-red-400 border border-red-400/50'
                    : 'bg-amber-500/20 text-amber-400 border border-amber-400/50'
                }`}>
                  {valve.status === 'open' ? '✓ Open' : valve.status === 'closed' ? '✕ Closed' : '⚙️ Maintenance'}
                </span>
              </div>
              <div className="space-y-3 mb-5 pb-5 border-b border-slate-600">
                <div className="flex justify-between items-center">
                  <span className="text-slate-400 text-sm">{t('flowRate')}:</span>
                  <span className="text-lg font-bold text-cyan-400">{valve.flowRate || '--'} <span className="text-xs text-slate-400">L/min</span></span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400 text-sm">{t('pressure')}:</span>
                  <span className="text-lg font-bold text-blue-400">{valve.pressure || '--'} <span className="text-xs text-slate-400">bar</span></span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500">Last Updated:</span>
                  <span className="text-slate-400">{new Date(valve.lastUpdated).toLocaleTimeString()}</span>
                </div>
              </div>
              <button
                onClick={() => toggleValve(valve.id)}
                disabled={valve.status === 'maintenance' || isUsingMockData}
                className={`w-full px-4 py-3 rounded-lg font-semibold transition-all duration-200 ${
                  valve.status === 'open' 
                    ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white hover:from-red-500 hover:to-rose-500' 
                    : 'bg-gradient-to-r from-emerald-600 to-green-600 text-white hover:from-emerald-500 hover:to-green-500'
                } ${(valve.status === 'maintenance' || isUsingMockData) ? 'opacity-50 cursor-not-allowed' : ''}`}
                title={isUsingMockData ? 'Demo mode: Configure Supabase to enable control' : ''}
              >
                {valve.status === 'open' ? t('closeValve') : t('openValve')}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};