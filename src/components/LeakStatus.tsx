import React from 'react';
import { useTranslation } from 'react-i18next';

interface Props {
  lossPercentage: number;
}

export const LeakStatus: React.FC<Props> = ({ lossPercentage }) => {
  const { t } = useTranslation();
  let statusText = t('normal');
  let statusColor = 'text-emerald-400';
  let bgColor = 'bg-emerald-500/20';
  let borderColor = 'border-emerald-500/50';
  let category = '<5% Normal';
  let icon = '✓';

  if (lossPercentage >= 15) {
    statusText = t('critical');
    statusColor = 'text-red-400';
    bgColor = 'bg-red-500/20';
    borderColor = 'border-red-500/50';
    category = '>15% Critical';
    icon = '⚠️';
  } else if (lossPercentage >= 5) {
    statusText = t('warning');
    statusColor = 'text-amber-400';
    bgColor = 'bg-amber-500/20';
    borderColor = 'border-amber-500/50';
    category = '5-15% Warning';
    icon = '⚡';
  }

  return (
    <div className="bg-gradient-to-br from-slate-700 to-slate-800 rounded-2xl shadow-xl p-6 border border-slate-600 transition-all duration-300">
      <div className="flex items-center space-x-3 mb-6">
        <div className={`h-10 w-10 ${bgColor} rounded-lg flex items-center justify-center border ${borderColor}`}>
          <span className={`text-lg ${statusColor}`}>{icon}</span>
        </div>
        <h3 className="text-lg font-bold text-white">{t('leakDetection')}</h3>
      </div>
      <div className={`${bgColor} border ${borderColor} rounded-xl p-4 mb-4`}>
        <div className="flex justify-between items-baseline">
          <span className="text-slate-300 font-medium">{t('status')}:</span>
          <div>
            <span className={`text-3xl font-bold ${statusColor}`}>{lossPercentage.toFixed(2)}%</span>
            <span className={`ml-2 text-sm ${statusColor}`}>{statusText}</span>
          </div>
        </div>
      </div>
      <div className="pt-2 border-t border-slate-600">
        <div className="flex justify-between items-center mt-3">
          <span className="text-slate-400 text-sm">Category:</span>
          <span className={`text-sm font-semibold ${statusColor}`}>{category}</span>
        </div>
      </div>
    </div>
  );
};