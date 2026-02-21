import React from 'react';
import { useAI } from '../hooks/useAI';
import { useTranslation } from 'react-i18next';
import { TankLevel } from './TankLevel';
import { FlowRates } from './FlowRates';
import { LeakStatus } from './LeakStatus';
import { DailyStats } from './DailyStats';
import { SystemControls } from './SystemControls';
import { AlertsList } from './AlertsList';
import { AnalyticsTrends } from './AnalyticsTrends';
import { ExportData } from './ExportData';
import { AIInsightsPanel } from './AIInsightsPanel';

export const Dashboard: React.FC = () => {
  const { t } = useTranslation();
  const { currentReading, alerts, lossPercentage, acknowledgeAlert, readingsHistory, isUsingMockData, aiMetrics } = useAI();

  if (!currentReading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500 mx-auto mb-4"></div>
          <p className="text-slate-400">Loading sensor data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Demo Mode Warning */}
      {isUsingMockData && (
        <div className="bg-blue-500/20 border border-blue-500/30 rounded-2xl p-4 flex items-start gap-3">
          <span className="text-blue-400 text-xl mt-0.5">ℹ️</span>
          <div>
            <p className="text-blue-400 font-semibold">Demo Mode Active</p>
            <p className="text-blue-400/80 text-sm mt-1">
              No ESP32 data detected. Create the "sensor_readings" table in Supabase to see real sensor readings. Currently showing sample data.
            </p>
          </div>
        </div>
      )}

      <div className="flex items-center gap-3 mb-6">
        <span className="text-4xl">💧</span>
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
            {t('waterLeakDetectionSystem')}
          </h1>
          <p className="text-slate-400 text-sm mt-1">Real-time monitoring and control</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <TankLevel level={currentReading.tankLevel} capacity={currentReading.tankCapacity} />
        <FlowRates flowRate1={currentReading.flowRate1} flowRate2={currentReading.flowRate2} />
        <LeakStatus lossPercentage={lossPercentage} />
        <DailyStats
          flowRate1={currentReading.flowRate1}
          flowRate2={currentReading.flowRate2}
          lossPercentage={lossPercentage}
        />
        <SystemControls />
        <AlertsList alerts={alerts} onAcknowledge={acknowledgeAlert} />
      </div>

      {/* 🧠 AI Insights Section */}
      <AIInsightsPanel aiMetrics={aiMetrics} />
      
      <div className="grid grid-cols-1 gap-6">
        <AnalyticsTrends history={readingsHistory} />
        <ExportData readings={readingsHistory} alerts={alerts} />
      </div>
    </div>
  );
};