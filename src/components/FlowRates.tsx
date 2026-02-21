import React from 'react';
import { useTranslation } from 'react-i18next';

interface Props {
  flowRate1: number;
  flowRate2: number;
}

export const FlowRates: React.FC<Props> = ({ flowRate1, flowRate2 }) => {
  const { t } = useTranslation();

  return (
    <div className="bg-gradient-to-br from-slate-700 to-slate-800 rounded-2xl shadow-xl p-6 border border-slate-600 hover:border-green-500/50 transition-all duration-300">
      <div className="flex items-center space-x-3 mb-6">
        <div className="h-10 w-10 bg-green-500/20 rounded-lg flex items-center justify-center">
          <span className="text-lg">⚙️</span>
        </div>
        <h3 className="text-lg font-bold text-white">{t('flowRates')}</h3>
      </div>
      <div className="space-y-5">
        <div className="bg-slate-600/50 rounded-xl p-4 border border-slate-500">
          <div className="flex justify-between items-center">
            <span className="text-slate-400 font-medium">{t('tankOutlet')}</span>
            <span className="text-2xl font-bold text-green-400">{flowRate1.toFixed(2)} <span className="text-sm text-slate-400">L/min</span></span>
          </div>
        </div>
        <div className="bg-slate-600/50 rounded-xl p-4 border border-slate-500">
          <div className="flex justify-between items-center">
            <span className="text-slate-400 font-medium">{t('outputTap')}</span>
            <span className="text-2xl font-bold text-emerald-400">{flowRate2.toFixed(2)} <span className="text-sm text-slate-400">L/min</span></span>
          </div>
        </div>
      </div>
    </div>
  );
};