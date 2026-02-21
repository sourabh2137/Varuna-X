import React from 'react';
import { useTranslation } from 'react-i18next';
import { SensorReading, LeakAlert } from '../types';

interface Props {
  readings: SensorReading[];
  alerts: LeakAlert[];
}

export const ExportData: React.FC<Props> = ({ readings, alerts }) => {
  const { t } = useTranslation();

  const exportCSV = () => {
    const headers = ['timestamp', 'tankLevel', 'flowRate1', 'flowRate2', 'pressure', 'quality'];
    const rows = readings.map(r => [
      r.timestamp,
      r.tankLevel,
      r.flowRate1,
      r.flowRate2,
      r.pressure,
      r.quality
    ]);
    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    download(csvContent, 'water_readings.csv', 'text/csv');
  };

  const exportJSON = () => {
    const data = { readings, alerts };
    download(JSON.stringify(data, null, 2), 'export.json', 'application/json');
  };

  const download = (content: string, fileName: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-gradient-to-br from-slate-700 to-slate-800 rounded-2xl shadow-xl p-6 border border-slate-600">
      <div className="flex items-center gap-3 mb-6">
        <span className="text-3xl">📥</span>
        <div>
          <h3 className="text-lg font-semibold text-white">{t('exportData')}</h3>
          <p className="text-xs text-slate-400">Download your monitoring data in preferred format</p>
        </div>
      </div>

      <div className="space-y-4">
        {/* Stats */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-slate-600/30 rounded-lg p-3">
            <p className="text-xs text-slate-400">Records</p>
            <p className="text-2xl font-bold text-cyan-400">{readings.length}</p>
          </div>
          <div className="bg-slate-600/30 rounded-lg p-3">
            <p className="text-xs text-slate-400">Alerts</p>
            <p className="text-2xl font-bold text-red-400">{alerts.length}</p>
          </div>
        </div>

        {/* Export Buttons */}
        <div className="flex gap-3 pt-2">
          <button
            onClick={exportCSV}
            className="flex-1 px-4 py-3 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white font-semibold rounded-lg transition-all duration-200 transform hover:shadow-lg hover:shadow-cyan-500/50 flex items-center justify-center gap-2"
          >
            <span>📊</span> {t('csv')}
          </button>
          <button
            onClick={exportJSON}
            className="flex-1 px-4 py-3 bg-gradient-to-r from-emerald-500 to-green-500 hover:from-emerald-600 hover:to-green-600 text-white font-semibold rounded-lg transition-all duration-200 transform hover:shadow-lg hover:shadow-emerald-500/50 flex items-center justify-center gap-2"
          >
            <span>📄</span> {t('json')}
          </button>
        </div>
      </div>
    </div>
  );
};