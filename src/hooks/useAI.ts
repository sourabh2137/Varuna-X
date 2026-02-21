import { useState, useEffect, useCallback } from 'react';
import { sensorService } from '../services/sensorService';
import { aiService } from '../services/aiService';
import { aiAnomalyDetection, type AnomalyScore, type SilentLeakIndicators } from '../services/aiAnomalyDetection';
import { smartValveDecision, type ValveDecision, type TankDepletionPrediction } from '../services/smartValveDecision';
import { SensorReading, LeakAlert } from '../types';

// Default mock sensor reading for demo mode
const DEFAULT_SENSOR_READING: SensorReading = {
  id: 'demo-1',
  timestamp: new Date().toISOString(),
  tankLevel: 75,
  tankCapacity: 100,
  flowRate1: 12.5,
  flowRate2: 10.2,
  pressure: 2.8,
  quality: 95
};

export interface AIMetrics {
  anomalyScore: AnomalyScore | null;
  silentLeakIndicators: SilentLeakIndicators | null;
  valveDecision: ValveDecision | null;
  tankDepletionPrediction: TankDepletionPrediction | null;
  recommendedAction: string;
}

export function useAI() {
  const [currentReading, setCurrentReading] = useState<SensorReading | null>(null);
  const [alerts, setAlerts] = useState<LeakAlert[]>([]);
  const [lossPercentage, setLossPercentage] = useState(0);
  const [readingsHistory, setReadingsHistory] = useState<SensorReading[]>([]);
  const [isUsingMockData, setIsUsingMockData] = useState(false);
  const [aiMetrics, setAIMetrics] = useState<AIMetrics>({
    anomalyScore: null,
    silentLeakIndicators: null,
    valveDecision: null,
    tankDepletionPrediction: null,
    recommendedAction: 'System initializing...'
  });

  useEffect(() => {
    let isMounted = true;

    const initializeSensorData = async () => {
      try {
        // Try to fetch the latest reading from Supabase
        const latestReading = await sensorService.getLatestReading();
        if (latestReading && isMounted) {
          setCurrentReading(latestReading);
          setReadingsHistory([latestReading]);
          setIsUsingMockData(false);
        } else {
          // No data in Supabase, use demo data
          if (isMounted) {
            setCurrentReading(DEFAULT_SENSOR_READING);
            setReadingsHistory([DEFAULT_SENSOR_READING]);
            setIsUsingMockData(true);
          }
        }
      } catch (error) {
        console.error('Error fetching sensor data:', error);
        // Fallback to demo data if table doesn't exist
        if (isMounted) {
          setCurrentReading(DEFAULT_SENSOR_READING);
          setReadingsHistory([DEFAULT_SENSOR_READING]);
          setIsUsingMockData(true);
        }
      }
    };

    initializeSensorData();

    // Subscribe to real-time updates
    const unsubscribe = sensorService.subscribe((reading) => {
      if (isMounted) {
        setCurrentReading(reading);
        setIsUsingMockData(false);
        aiService.addReading(reading);
        
        // Feed to AI anomaly detection
        aiAnomalyDetection.addReading(reading);
        smartValveDecision.addReading(reading);

        setReadingsHistory((prev) => {
          const newHistory = [...prev, reading].slice(-100);
          return newHistory;
        });

        if (reading.flowRate1 > 0) {
          const loss = ((reading.flowRate1 - reading.flowRate2) / reading.flowRate1) * 100;
          setLossPercentage(Math.max(0, loss));
        } else {
          setLossPercentage(0);
        }

        // 🧠 Run AI Analysis Pipeline
        runAIAnalysisPipeline(reading, readingsHistory);

        // Legacy anomaly detection
        const anomaly = aiService.detectAnomalies();
        if (anomaly) {
          setAlerts((prev) => [anomaly, ...prev].slice(0, 20));
        }
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
      sensorService.unsubscribe();
    };
  }, []);

  /**
   * 🧠 AI Analysis Pipeline
   * Runs all AI features and decides on recommended action
   */
  const runAIAnalysisPipeline = (reading: SensorReading, history: SensorReading[]) => {
    // 1. Adaptive Anomaly Detection
    const anomalyScore = aiAnomalyDetection.detectAdaptiveAnomaly(reading);

    // 2. Silent Leak Detection
    const silentLeakIndicators = aiAnomalyDetection.detectSilentLeak(reading);

    // 3. Smart Valve Decision
    const valveDecision = smartValveDecision.decideValveAction(
      anomalyScore.overallAnomalyProbability,
      reading,
      'zone_main',
      alerts.length > 0,
      'open'
    );

    // 4. Predictive Tank Depletion
    const tankDepletionPrediction = smartValveDecision.predictTankDepletion(
      [...history, reading],
      20 // Target 20%
    );

    // Generate AI alerts if needed
    const newAlerts: LeakAlert[] = [];

    // Check for anomalies
    if (anomalyScore.isAnomaly) {
      const anomalyAlert = aiAnomalyDetection.createAnomalyAlert(anomalyScore, reading);
      if (anomalyAlert) newAlerts.push(anomalyAlert);
    }

    // Check for silent leaks
    if (silentLeakIndicators.persistentMicroFlow) {
      const silentLeakAlert = aiAnomalyDetection.createSilentLeakAlert(silentLeakIndicators, reading);
      if (silentLeakAlert) newAlerts.push(silentLeakAlert);
    }

    // Add critical valve decision alerts
    if (valveDecision.action === 'close_immediately') {
      newAlerts.push({
        id: `valve-decision-${Date.now()}`,
        severity: valveDecision.recommendedAlertLevel,
        message: valveDecision.explanation,
        timestamp: reading.timestamp,
        acknowledged: false
      });
    }

    // Add tank depletion alert
    if (tankDepletionPrediction.willDeplete && tankDepletionPrediction.timeToDepletionMinutes < 60) {
      newAlerts.push({
        id: `depletion-${Date.now()}`,
        severity: tankDepletionPrediction.timeToDepletionMinutes < 15 ? 'critical' : 'high',
        message: tankDepletionPrediction.recommendation,
        timestamp: reading.timestamp,
        acknowledged: false
      });
    }

    // Update alerts
    if (newAlerts.length > 0) {
      setAlerts((prev) => [...newAlerts, ...prev].slice(0, 30));
    }

    // Build recommended action string
    let recommendedAction = '';
    if (valveDecision.action === 'close_immediately') {
      recommendedAction = `🔴 ACTION REQUIRED: ${valveDecision.reason}`;
    } else if (valveDecision.action === 'alert_only') {
      recommendedAction = `🟠 USER ALERT: ${valveDecision.reason}`;
    } else if (valveDecision.action === 'monitor') {
      recommendedAction = `🟡 MONITORING: ${valveDecision.reason}`;
    } else {
      recommendedAction = `✅ OK: System operating normally`;
    }

    // Update AI metrics
    setAIMetrics({
      anomalyScore,
      silentLeakIndicators,
      valveDecision,
      tankDepletionPrediction,
      recommendedAction
    });
  };

  const acknowledgeAlert = useCallback((alertId: string) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === alertId ? { ...a, acknowledged: true } : a))
    );
  }, []);

  return {
    currentReading,
    alerts,
    lossPercentage,
    acknowledgeAlert,
    readingsHistory,
    isUsingMockData,
    aiMetrics // 🧠 NEW: AI-powered metrics
  };
}