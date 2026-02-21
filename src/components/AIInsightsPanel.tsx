import React from 'react';
import { AIMetrics } from '../hooks/useAI';

interface AIInsightsPanelProps {
  aiMetrics: AIMetrics;
}

export function AIInsightsPanel({ aiMetrics }: AIInsightsPanelProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Recommended Action - Prominent Display */}
      <div className="lg:col-span-2">
        <div className="bg-gradient-to-r from-slate-700 to-slate-800 border border-cyan-500 rounded-2xl p-6 shadow-xl">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl">🤖</span>
            <h3 className="text-xl font-bold text-cyan-400">AI Recommendation</h3>
          </div>
          <p className="text-lg text-white font-semibold">{aiMetrics.recommendedAction}</p>
        </div>
      </div>

      {/* Anomaly Detection Score */}
      {aiMetrics.anomalyScore && (
        <div className="bg-gradient-to-br from-slate-700 to-slate-800 border border-purple-500 rounded-2xl p-6 shadow-xl">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-2xl">🔍</span>
            <h3 className="text-lg font-bold text-purple-400">Anomaly Detection</h3>
          </div>
          
          <div className="space-y-4">
            {/* Overall Score */}
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-slate-400 text-sm">Overall Anomaly Probability</span>
                <span className="text-purple-400 font-bold">
                  {(aiMetrics.anomalyScore.overallAnomalyProbability * 100).toFixed(0)}%
                </span>
              </div>
              <div className="w-full bg-slate-600 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all ${
                    aiMetrics.anomalyScore.overallAnomalyProbability > 0.7
                      ? 'bg-red-500'
                      : aiMetrics.anomalyScore.overallAnomalyProbability > 0.4
                      ? 'bg-orange-500'
                      : 'bg-emerald-500'
                  }`}
                  style={{ width: `${aiMetrics.anomalyScore.overallAnomalyProbability * 100}%` }}
                />
              </div>
            </div>

            {/* Component Scores */}
            <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-slate-600">
              <div className="text-xs">
                <span className="text-slate-500">Z-Score: </span>
                <span className="text-cyan-400 font-mono font-bold">
                  {aiMetrics.anomalyScore.componentScores.zScore.toFixed(2)}
                </span>
              </div>
              <div className="text-xs">
                <span className="text-slate-500">Isolation: </span>
                <span className="text-cyan-400 font-mono font-bold">
                  {aiMetrics.anomalyScore.componentScores.isolationScore.toFixed(2)}
                </span>
              </div>
              <div className="text-xs">
                <span className="text-slate-500">Time Anomaly: </span>
                <span className="text-cyan-400 font-mono font-bold">
                  {aiMetrics.anomalyScore.componentScores.timeOfDayAnomaly.toFixed(2)}
                </span>
              </div>
              <div className="text-xs">
                <span className="text-slate-500">Baseline Dev: </span>
                <span className="text-cyan-400 font-mono font-bold">
                  {aiMetrics.anomalyScore.componentScores.baselineDeviation.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Severity Badge */}
            <div className="mt-2">
              <span
                className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                  aiMetrics.anomalyScore.severity === 'critical'
                    ? 'bg-red-500 text-white'
                    : aiMetrics.anomalyScore.severity === 'warning'
                    ? 'bg-orange-500 text-white'
                    : 'bg-emerald-500 text-white'
                }`}
              >
                {aiMetrics.anomalyScore.severity.toUpperCase()}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Silent Leak Detection */}
      {aiMetrics.silentLeakIndicators && (
        <div className="bg-gradient-to-br from-slate-700 to-slate-800 border border-orange-500 rounded-2xl p-6 shadow-xl">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-2xl">💧</span>
            <h3 className="text-lg font-bold text-orange-400">Silent Leak Detector</h3>
          </div>

          <div className="space-y-3">
            {/* Persistent Micro-Flow */}
            <div className="flex items-center justify-between">
              <span className="text-slate-400 text-sm">Persistent Micro-Flow</span>
              <span
                className={`text-sm font-bold ${
                  aiMetrics.silentLeakIndicators.persistentMicroFlow ? 'text-red-400' : 'text-emerald-400'
                }`}
              >
                {aiMetrics.silentLeakIndicators.persistentMicroFlow ? '🔴 DETECTED' : '✓ Clear'}
              </span>
            </div>

            {/* Duration */}
            {aiMetrics.silentLeakIndicators.microFlowDuration > 0 && (
              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-sm">Duration</span>
                <span className="text-orange-400 font-mono font-bold">
                  {aiMetrics.silentLeakIndicators.microFlowDuration} min
                </span>
              </div>
            )}

            {/* Flow Consistency */}
            <div className="flex items-center justify-between">
              <span className="text-slate-400 text-sm">Flow Consistency</span>
              <span className="text-cyan-400 font-mono font-bold">
                {(aiMetrics.silentLeakIndicators.flowConsistency * 100).toFixed(0)}%
              </span>
            </div>

            {/* Night-Time Anomaly */}
            <div className="flex items-center justify-between">
              <span className="text-slate-400 text-sm">Night-Time Anomaly</span>
              <span
                className={`text-sm font-bold ${
                  aiMetrics.silentLeakIndicators.nightTimeAnomaly ? 'text-orange-400' : 'text-slate-500'
                }`}
              >
                {aiMetrics.silentLeakIndicators.nightTimeAnomaly ? '🌙 YES' : '-'}
              </span>
            </div>

            {/* Leak Score */}
            <div className="mt-3 pt-3 border-t border-slate-600">
              <div className="flex justify-between mb-2">
                <span className="text-slate-400 text-xs">Leak Risk Score</span>
                <span className="text-orange-400 font-bold">
                  {(aiMetrics.silentLeakIndicators.leakScore * 100).toFixed(0)}%
                </span>
              </div>
              <div className="w-full bg-slate-600 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all ${
                    aiMetrics.silentLeakIndicators.leakScore > 0.7
                      ? 'bg-red-500'
                      : aiMetrics.silentLeakIndicators.leakScore > 0.3
                      ? 'bg-orange-500'
                      : 'bg-emerald-500'
                  }`}
                  style={{ width: `${aiMetrics.silentLeakIndicators.leakScore * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Smart Valve Decision */}
      {aiMetrics.valveDecision && (
        <div className="bg-gradient-to-br from-slate-700 to-slate-800 border border-emerald-500 rounded-2xl p-6 shadow-xl">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-2xl">🚰</span>
            <h3 className="text-lg font-bold text-emerald-400">Valve Decision AI</h3>
          </div>

          <div className="space-y-3">
            {/* Action */}
            <div className="flex items-center justify-between">
              <span className="text-slate-400 text-sm">Recommended Action</span>
              <span
                className={`text-sm font-bold px-2 py-1 rounded ${
                  aiMetrics.valveDecision.action === 'close_immediately'
                    ? 'bg-red-500 text-white'
                    : aiMetrics.valveDecision.action === 'alert_only'
                    ? 'bg-orange-500 text-white'
                    : aiMetrics.valveDecision.action === 'monitor'
                    ? 'bg-yellow-500 text-white'
                    : 'bg-emerald-500 text-white'
                }`}
              >
                {aiMetrics.valveDecision.action.replace(/_/g, ' ').toUpperCase()}
              </span>
            </div>

            {/* Confidence */}
            <div className="flex items-center justify-between">
              <span className="text-slate-400 text-sm">Confidence</span>
              <span className="text-cyan-400 font-mono font-bold">
                {(aiMetrics.valveDecision.confidence * 100).toFixed(0)}%
              </span>
            </div>

            {/* Reason */}
            <div className="mt-3 pt-3 border-t border-slate-600">
              <span className="text-xs text-slate-500 block mb-1">Reason</span>
              <p className="text-sm text-slate-300">{aiMetrics.valveDecision.reason}</p>
            </div>

            {/* Alert Level */}
            <div className="flex items-center justify-between mt-2">
              <span className="text-xs text-slate-500">Alert Level</span>
              <span
                className={`text-xs font-bold px-2 py-1 rounded ${
                  aiMetrics.valveDecision.recommendedAlertLevel === 'critical'
                    ? 'bg-red-500 text-white'
                    : aiMetrics.valveDecision.recommendedAlertLevel === 'high'
                    ? 'bg-orange-500 text-white'
                    : 'bg-yellow-500 text-white'
                }`}
              >
                {aiMetrics.valveDecision.recommendedAlertLevel.toUpperCase()}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Tank Depletion Prediction */}
      {aiMetrics.tankDepletionPrediction && (
        <div className="bg-gradient-to-br from-slate-700 to-slate-800 border border-cyan-500 rounded-2xl p-6 shadow-xl">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-2xl">🔮</span>
            <h3 className="text-lg font-bold text-cyan-400">Tank Depletion Forecast</h3>
          </div>

          <div className="space-y-3">
            {/* Status */}
            <div className="flex items-center justify-between">
              <span className="text-slate-400 text-sm">Tank Status</span>
              <span
                className={`text-sm font-bold ${
                  aiMetrics.tankDepletionPrediction.willDeplete ? 'text-red-400' : 'text-emerald-400'
                }`}
              >
                {aiMetrics.tankDepletionPrediction.willDeplete ? '⚠️ Depleting' : '✓ Stable'}
              </span>
            </div>

            {/* Time to Depletion */}
            {aiMetrics.tankDepletionPrediction.willDeplete && (
              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-sm">Time to 20%</span>
                <span className="text-cyan-400 font-mono font-bold">
                  {aiMetrics.tankDepletionPrediction.timeToDepletionFormatted}
                </span>
              </div>
            )}

            {/* Depletion Rate */}
            <div className="flex items-center justify-between">
              <span className="text-slate-400 text-sm">Depletion Rate</span>
              <span className="text-cyan-400 font-mono font-bold">
                {aiMetrics.tankDepletionPrediction.depletionRate.toFixed(2)} L/min
              </span>
            </div>

            {/* Confidence */}
            <div className="flex items-center justify-between">
              <span className="text-slate-400 text-sm">Prediction Confidence</span>
              <span className="text-cyan-400 font-mono font-bold">
                {(aiMetrics.tankDepletionPrediction.confidence * 100).toFixed(0)}%
              </span>
            </div>

            {/* Recommendation */}
            <div className="mt-3 pt-3 border-t border-slate-600">
              <p className="text-sm text-slate-300">{aiMetrics.tankDepletionPrediction.recommendation}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
