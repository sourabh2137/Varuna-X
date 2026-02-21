import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { sensorService } from '../services/sensorService';

export const SystemControls: React.FC = () => {
  const { t } = useTranslation();
  const [valveState, setValveState] = useState<'open' | 'closed'>('open');
  const [loading, setLoading] = useState(false);

  const handleOpen = async () => {
    setLoading(true);
    const success = await sensorService.setValveState('solenoid1', 'open');
    if (success) setValveState('open');
    setLoading(false);
  };

  const handleClose = async () => {
    setLoading(true);
    const success = await sensorService.setValveState('solenoid1', 'closed');
    if (success) setValveState('closed');
    setLoading(false);
  };

  return (
    <div className="bg-gradient-to-br from-slate-700 to-slate-800 rounded-2xl shadow-xl p-6 border border-slate-600 hover:border-red-500/50 transition-all duration-300">
      <div className="flex items-center space-x-3 mb-6">
        <div className="h-10 w-10 bg-red-500/20 rounded-lg flex items-center justify-center">
          <span className="text-lg">🔌</span>
        </div>
        <h3 className="text-lg font-bold text-white">{t('systemControls')}</h3>
      </div>
      <div className="space-y-5">
        <div className="bg-slate-600/50 rounded-xl p-4 border border-slate-500">
          <div className="flex items-center justify-between">
            <span className="text-slate-400 font-medium">{t('solenoidValve')}:</span>
            <span className={`text-lg font-bold px-3 py-1 rounded-lg ${
              valveState === 'open' 
                ? 'text-emerald-400 bg-emerald-500/20 border border-emerald-400/50' 
                : 'text-red-400 bg-red-500/20 border border-red-400/50'
            }`}>
              {valveState.toUpperCase()}
            </span>
          </div>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={handleOpen}
            disabled={loading || valveState === 'open'}
            className="flex-1 px-4 py-3 bg-gradient-to-r from-emerald-600 to-green-600 text-white font-semibold rounded-lg hover:from-emerald-500 hover:to-green-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg"
          >
            {loading ? '...' : t('open')}
          </button>
          <button
            onClick={handleClose}
            disabled={loading || valveState === 'closed'}
            className="flex-1 px-4 py-3 bg-gradient-to-r from-red-600 to-rose-600 text-white font-semibold rounded-lg hover:from-red-500 hover:to-rose-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg"
          >
            {loading ? '...' : t('close')}
          </button>
        </div>
      </div>
    </div>
  );
};