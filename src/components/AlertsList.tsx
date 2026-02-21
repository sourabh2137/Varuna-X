import React from 'react';
import { useTranslation } from 'react-i18next';
import { LeakAlert } from '../types';
import { format } from 'date-fns';

interface Props {
  alerts: LeakAlert[];
  onAcknowledge: (id: string) => void;
}

export const AlertsList: React.FC<Props> = ({ alerts, onAcknowledge }) => {
  const { t } = useTranslation();

  const severityColor = (severity: string) => {
    switch(severity) {
      case 'low': return 'bg-cyan-500/20 text-cyan-400 border border-cyan-400/50';
      case 'medium': return 'bg-amber-500/20 text-amber-400 border border-amber-400/50';
      case 'high': return 'bg-orange-500/20 text-orange-400 border border-orange-400/50';
      case 'critical': return 'bg-red-500/20 text-red-400 border border-red-400/50';
      default: return 'bg-slate-500/20 text-slate-400 border border-slate-400/50';
    }
  };

  return (
    <div className="bg-gradient-to-br from-slate-700 to-slate-800 rounded-2xl shadow-xl p-6 border border-slate-600 hover:border-yellow-500/50 transition-all duration-300">
      <div className="flex items-center space-x-3 mb-6">
        <div className="h-10 w-10 bg-yellow-500/20 rounded-lg flex items-center justify-center">
          <span className="text-lg">🔔</span>
        </div>
        <h3 className="text-lg font-bold text-white">{t('recentAlerts')}</h3>
      </div>
      <div className="space-y-3 max-h-96 overflow-y-auto custom-scrollbar">
        {alerts.length === 0 && (
          <div className="text-center py-8">
            <p className="text-slate-400 text-sm">No recent alerts</p>
            <p className="text-slate-500 text-xs mt-1">All systems operating normally ✓</p>
          </div>
        )}
        {alerts.map((alert) => (
          <div 
            key={alert.id} 
            className={`bg-slate-600/50 border border-slate-500 rounded-xl p-4 transition-all duration-200 ${
              alert.acknowledged ? 'opacity-60' : 'hover:border-slate-400'
            }`}
          >
            <div className="flex justify-between items-start mb-2">
              <span className={`px-3 py-1 text-xs font-bold rounded-full ${severityColor(alert.severity)}`}>
                {alert.severity.toUpperCase()}
              </span>
              <span className="text-xs text-slate-400">
                {format(new Date(alert.timestamp), 'MMM dd, HH:mm')}
              </span>
            </div>
            <p className="text-sm text-slate-200 mb-3">{alert.message}</p>
            {!alert.acknowledged && (
              <button
                onClick={() => onAcknowledge(alert.id)}
                className="text-xs text-cyan-400 hover:text-cyan-300 font-semibold transition-colors duration-200"
              >
                ✓ Acknowledge
              </button>
            )}
            {alert.acknowledged && (
              <span className="text-xs text-slate-500">✓ Acknowledged</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};