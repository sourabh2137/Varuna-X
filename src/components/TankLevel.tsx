import React from 'react';
import { useTranslation } from 'react-i18next';

interface Props {
  level: number;
  capacity: number;
}

export const TankLevel: React.FC<Props> = ({ level, capacity }) => {
  const { t } = useTranslation();
  const percentage = (level / capacity) * 100;

  return (
    <div className="bg-gradient-to-br from-slate-700 to-slate-800 rounded-2xl shadow-xl p-6 border border-slate-600 hover:border-cyan-500/50 transition-all duration-300">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="h-10 w-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
            <span className="text-lg">💧</span>
          </div>
          <h3 className="text-lg font-bold text-white">{t('tankLevel')}</h3>
        </div>
      </div>
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <span className="text-slate-400">{t('level')}:</span>
          <span className="text-2xl font-bold text-cyan-400">{level.toFixed(1)} <span className="text-sm text-slate-400">cm</span></span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-slate-400">{t('capacity')}:</span>
          <span className="text-lg font-semibold text-slate-300">{capacity.toFixed(1)} cm</span>
        </div>
        <div className="pt-2">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-slate-400">Fill Level</span>
            <span className="text-cyan-400 font-semibold">{percentage.toFixed(0)}%</span>
          </div>
          <div className="w-full bg-slate-600 rounded-full h-3 overflow-hidden">
            <div
              className="bg-gradient-to-r from-blue-500 to-cyan-400 h-3 rounded-full transition-all duration-500 shadow-lg shadow-cyan-500/50"
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};