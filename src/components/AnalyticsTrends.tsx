import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { SensorReading } from '../types';

interface Props {
  history: SensorReading[];
}

export const AnalyticsTrends: React.FC<Props> = ({ history }) => {
  const { t } = useTranslation();
  const [flowData, setFlowData] = useState<any[]>([]);
  const [lossData, setLossData] = useState<any[]>([]);

  useEffect(() => {
    const recent = history.slice(-60);
    setFlowData(recent.map(r => ({
      time: new Date(r.timestamp).toLocaleTimeString(),
      flow1: r.flowRate1,
      flow2: r.flowRate2
    })));
    setLossData(recent.map(r => ({
      time: new Date(r.timestamp).toLocaleTimeString(),
      loss: r.flowRate1 > 0 ? ((r.flowRate1 - r.flowRate2) / r.flowRate1) * 100 : 0
    })));
  }, [history]);

  return (
    <div className="bg-gradient-to-br from-slate-700 to-slate-800 rounded-2xl shadow-xl p-6 border border-slate-600">
      <div className="flex items-center gap-3 mb-6">
        <span className="text-3xl">📈</span>
        <div>
          <h3 className="text-lg font-semibold text-white">{t('analytics')}</h3>
          <p className="text-xs text-slate-400">Historical trends and patterns</p>
        </div>
      </div>
      
      <div className="space-y-8">
        {/* Flow Rate Trend */}
        <div>
          <h4 className="text-md font-semibold text-white mb-3 flex items-center gap-2">
            <span className="text-green-400">⚙️</span> {t('flowRateTrend')}
          </h4>
          <div className="bg-slate-600/30 rounded-lg p-4 overflow-x-auto">
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={flowData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(100, 116, 139, 0.2)" />
                <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#94a3b8' }} interval="preserveStartEnd" />
                <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }}
                  labelStyle={{ color: '#f1f5f9' }}
                />
                <Legend />
                <Line type="monotone" dataKey="flow1" stroke="#06b6d4" name="Flow 1 (L/min)" dot={false} strokeWidth={2} />
                <Line type="monotone" dataKey="flow2" stroke="#10b981" name="Flow 2 (L/min)" dot={false} strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Loss Percentage Trend */}
        <div>
          <h4 className="text-md font-semibold text-white mb-3 flex items-center gap-2">
            <span className="text-red-400">📉</span> {t('lossPercentageTrend')}
          </h4>
          <div className="bg-slate-600/30 rounded-lg p-4 overflow-x-auto">
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={lossData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(100, 116, 139, 0.2)" />
                <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#94a3b8' }} interval="preserveStartEnd" />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }}
                  labelStyle={{ color: '#f1f5f9' }}
                />
                <Legend />
                <Line type="monotone" dataKey="loss" stroke="#f97316" name="Loss %" dot={false} strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};