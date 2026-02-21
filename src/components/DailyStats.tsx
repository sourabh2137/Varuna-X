import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DailyStats as DailyStatsType } from '../types';
import { format } from 'date-fns';

interface Props {
  flowRate1: number;
  flowRate2: number;
  lossPercentage: number;
}

export const DailyStats: React.FC<Props> = ({ flowRate1, flowRate2 }) => {
  const { t } = useTranslation();
  const [stats, setStats] = useState<DailyStatsType>({
    date: format(new Date(), 'yyyy-MM-dd'),
    totalConsumption: 0,
    estimatedLoss: 0,
    costPerLiter: 0.05,
    totalCost: 0,
    lossPercentage: 0
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setStats(prev => {
        const minutesPassed = 1;
        const addedConsumption = flowRate2 * minutesPassed;
        const addedLoss = (flowRate1 - flowRate2) * minutesPassed;
        const newTotalConsumption = prev.totalConsumption + addedConsumption;
        const newEstimatedLoss = prev.estimatedLoss + (addedLoss > 0 ? addedLoss : 0);
        return {
          ...prev,
          totalConsumption: newTotalConsumption,
          estimatedLoss: newEstimatedLoss,
          totalCost: (newTotalConsumption + newEstimatedLoss) * prev.costPerLiter,
          lossPercentage: newTotalConsumption > 0 ? (newEstimatedLoss / (newTotalConsumption + newEstimatedLoss)) * 100 : 0
        };
      });
    }, 60000);

    return () => clearInterval(interval);
  }, [flowRate1, flowRate2]);

  return (
    <div className="bg-gradient-to-br from-slate-700 to-slate-800 rounded-2xl shadow-xl p-6 border border-slate-600 hover:border-purple-500/50 transition-all duration-300">
      <div className="flex items-center space-x-3 mb-6">
        <div className="h-10 w-10 bg-purple-500/20 rounded-lg flex items-center justify-center">
          <span className="text-lg">📊</span>
        </div>
        <h3 className="text-lg font-bold text-white">{t('dailyStats')}</h3>
      </div>
      <div className="space-y-3">
        <div className="bg-slate-600/50 rounded-xl p-4 border border-slate-500">
          <div className="flex justify-between items-center">
            <span className="text-slate-400">{t('totalConsumption')}:</span>
            <span className="text-2xl font-bold text-purple-400">{stats.totalConsumption.toFixed(2)} <span className="text-sm text-slate-400">L</span></span>
          </div>
        </div>
        <div className="bg-slate-600/50 rounded-xl p-4 border border-slate-500">
          <div className="flex justify-between items-center">
            <span className="text-slate-400">{t('estimatedLoss')}:</span>
            <span className="text-2xl font-bold text-orange-400">{stats.estimatedLoss.toFixed(2)} <span className="text-sm text-slate-400">L</span></span>
          </div>
        </div>
        <div className="bg-slate-600/50 rounded-xl p-4 border border-slate-500">
          <div className="flex justify-between items-center">
            <span className="text-slate-400"><span className="text-xs">${stats.costPerLiter.toFixed(2)}/L</span> {t('cost')}:</span>
            <span className="text-2xl font-bold text-pink-400">${stats.totalCost.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};