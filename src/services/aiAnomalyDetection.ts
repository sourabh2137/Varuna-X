import { SensorReading, LeakAlert } from '../types';

export interface AnomalyScore {
  componentScores: {
    zScore: number;
    isolationScore: number;
    timeOfDayAnomaly: number;
    baselineDeviation: number;
  };
  overallAnomalyProbability: number; // 0-1
  isAnomaly: boolean;
  severity: 'normal' | 'warning' | 'critical';
}

export interface HourlyBaseline {
  hour: number;
  meanFlow1: number;
  meanFlow2: number;
  stdFlow1: number;
  stdFlow2: number;
  dataPoints: number;
}

export interface SilentLeakIndicators {
  persistentMicroFlow: boolean;
  microFlowDuration: number; // minutes
  flowConsistency: number; // 0-1, how consistent the micro-flow is
  nightTimeAnomaly: boolean;
  leakScore: number; // 0-1
}

class AIAnomalyDetectionService {
  private readingHistory: SensorReading[] = [];
  private hourlyBaselines: Map<number, HourlyBaseline> = new Map();
  private microFlowStartTime: number | null = null;
  private microFlowBuffer: number[] = [];
  private readonly MAX_HISTORY = 1000;
  private readonly MICRO_FLOW_THRESHOLD = 0.3; // L/min
  private readonly MICRO_FLOW_DURATION_THRESHOLD = 30; // minutes

  /**
   * Add a new reading and update baselines
   */
  addReading(reading: SensorReading) {
    this.readingHistory.push(reading);
    if (this.readingHistory.length > this.MAX_HISTORY) {
      this.readingHistory.shift();
    }
    this.updateHourlyBaseline(reading);
  }

  /**
   * Update hourly baselines for adaptive detection
   */
  private updateHourlyBaseline(reading: SensorReading) {
    const date = new Date(reading.timestamp);
    const hour = date.getHours();

    const baseline = this.hourlyBaselines.get(hour) || {
      hour,
      meanFlow1: 0,
      meanFlow2: 0,
      stdFlow1: 0,
      stdFlow2: 0,
      dataPoints: 0
    };

    // Welford's online algorithm for computing mean and std
    baseline.dataPoints++;
    const n = baseline.dataPoints;

    const delta1 = reading.flowRate1 - baseline.meanFlow1;
    baseline.meanFlow1 += delta1 / n;
    const delta1_2 = reading.flowRate1 - baseline.meanFlow1;
    baseline.stdFlow1 = Math.sqrt(
      (baseline.stdFlow1 * baseline.stdFlow1 * (n - 1) + delta1 * delta1_2) / n
    );

    const delta2 = reading.flowRate2 - baseline.meanFlow2;
    baseline.meanFlow2 += delta2 / n;
    const delta2_2 = reading.flowRate2 - baseline.meanFlow2;
    baseline.stdFlow2 = Math.sqrt(
      (baseline.stdFlow2 * baseline.stdFlow2 * (n - 1) + delta2 * delta2_2) / n
    );

    this.hourlyBaselines.set(hour, baseline);
  }

  /**
   * 🔥 AI-Based Adaptive Leak Detection
   * Uses Z-score with hourly baselines and Isolation Forest principles
   */
  detectAdaptiveAnomaly(reading: SensorReading): AnomalyScore {
    if (this.readingHistory.length < 5) {
      return {
        componentScores: {
          zScore: 0,
          isolationScore: 0,
          timeOfDayAnomaly: 0,
          baselineDeviation: 0
        },
        overallAnomalyProbability: 0,
        isAnomaly: false,
        severity: 'normal'
      };
    }

    // 1. Z-Score Anomaly Detection
    const zScores = this.calculateZScores(reading);
    const zScore = Math.max(zScores.flowDiffZScore, Math.max(zScores.flow1ZScore, zScores.flow2ZScore));

    // 2. Isolation Forest-like Score (simplified)
    const isolationScore = this.calculateIsolationScore(reading);

    // 3. Time-of-Day Anomaly
    const timeOfDayAnomaly = this.calculateTimeOfDayAnomaly(reading);

    // 4. Baseline Deviation
    const baselineDeviation = this.calculateBaselineDeviation(reading);

    // Weighted ensemble of anomaly signals
    const overallAnomalyProbability =
      zScore * 0.35 + // Z-score: 35%
      isolationScore * 0.30 + // Isolation: 30%
      timeOfDayAnomaly * 0.20 + // Time anomaly: 20%
      baselineDeviation * 0.15; // Baseline: 15%

    // Normalize to 0-1
    const normalizedScore = Math.min(1, overallAnomalyProbability / 4);

    // Determine severity
    let severity: 'normal' | 'warning' | 'critical' = 'normal';
    if (normalizedScore > 0.7) severity = 'critical';
    else if (normalizedScore > 0.4) severity = 'warning';

    return {
      componentScores: {
        zScore: Math.min(1, zScore / 4),
        isolationScore,
        timeOfDayAnomaly,
        baselineDeviation
      },
      overallAnomalyProbability: normalizedScore,
      isAnomaly: normalizedScore > 0.5,
      severity
    };
  }

  /**
   * Calculate Z-scores for flow metrics
   */
  private calculateZScores(reading: SensorReading) {
    const recent = this.readingHistory.slice(-50);

    const flow1Values = recent.map(r => r.flowRate1);
    const flow2Values = recent.map(r => r.flowRate2);
    const flowDiffs = recent.map(r => r.flowRate1 - r.flowRate2);

    const mean1 = flow1Values.reduce((a, b) => a + b, 0) / flow1Values.length;
    const mean2 = flow2Values.reduce((a, b) => a + b, 0) / flow2Values.length;
    const meanDiff = flowDiffs.reduce((a, b) => a + b, 0) / flowDiffs.length;

    const std1 = this.standardDeviation(flow1Values, mean1);
    const std2 = this.standardDeviation(flow2Values, mean2);
    const stdDiff = this.standardDeviation(flowDiffs, meanDiff);

    const flow1ZScore = Math.abs((reading.flowRate1 - mean1) / (std1 || 1));
    const flow2ZScore = Math.abs((reading.flowRate2 - mean2) / (std2 || 1));
    const flowDiffZScore = Math.abs((reading.flowRate1 - reading.flowRate2 - meanDiff) / (stdDiff || 1));

    return { flow1ZScore, flow2ZScore, flowDiffZScore };
  }

  /**
   * Isolation Forest-inspired anomaly scoring
   * Measures how "isolated" a point is from normal distribution
   */
  private calculateIsolationScore(reading: SensorReading): number {
    const recent = this.readingHistory.slice(-100);
    if (recent.length < 10) return 0;

    let distanceSum = 0;
    let count = 0;

    for (const r of recent) {
      const euclideanDistance = Math.sqrt(
        Math.pow(reading.flowRate1 - r.flowRate1, 2) +
        Math.pow(reading.flowRate2 - r.flowRate2, 2) +
        Math.pow((reading.tankLevel - r.tankLevel) / 100, 2)
      );
      distanceSum += euclideanDistance;
      count++;
    }

    const avgDistance = distanceSum / count;
    const maxDistance = 50; // Empirical max distance in normal operation

    // Invert: far from others = high isolation score
    return Math.min(1, avgDistance / maxDistance);
  }

  /**
   * Detect anomalies specific to time of day
   * E.g., high flow at 3 AM is more anomalous than at 3 PM
   */
  private calculateTimeOfDayAnomaly(reading: SensorReading): number {
    const date = new Date(reading.timestamp);
    const hour = date.getHours();
    const baseline = this.hourlyBaselines.get(hour);

    if (!baseline || baseline.dataPoints < 5) return 0;

    const expectedFlow1 = baseline.meanFlow1;
    const expectedFlow2 = baseline.meanFlow2;
    const stdFlow1 = baseline.stdFlow1 || 1;
    const stdFlow2 = baseline.stdFlow2 || 1;

    const deviation1 = Math.abs(reading.flowRate1 - expectedFlow1) / stdFlow1;
    const deviation2 = Math.abs(reading.flowRate2 - expectedFlow2) / stdFlow2;

    const maxDeviation = Math.max(deviation1, deviation2);
    return Math.min(1, maxDeviation / 4); // Z-score of 4 = very anomalous
  }

  /**
   * Compare against historical baseline
   */
  private calculateBaselineDeviation(reading: SensorReading): number {
    const allReadings = this.readingHistory;
    if (allReadings.length < 50) return 0;

    const flow1Mean = allReadings.reduce((sum, r) => sum + r.flowRate1, 0) / allReadings.length;
    const flow2Mean = allReadings.reduce((sum, r) => sum + r.flowRate2, 0) / allReadings.length;

    const deviation1 = Math.abs(reading.flowRate1 - flow1Mean);
    const deviation2 = Math.abs(reading.flowRate2 - flow2Mean);

    const maxDeviation = Math.max(deviation1, deviation2);
    const threshold = 10; // L/min

    return Math.min(1, maxDeviation / threshold);
  }

  /**
   * 🧠 Smart Silent Leak Detection
   * Detects creeping leaks like dripping taps and small cracks
   */
  detectSilentLeak(reading: SensorReading): SilentLeakIndicators {
    const isNightTime = this.isNightTime(reading.timestamp);
    const flowDifference = Math.abs(reading.flowRate1 - reading.flowRate2);

    // Detect persistent micro-flow
    if (flowDifference > this.MICRO_FLOW_THRESHOLD && flowDifference < 2.0) {
      if (!this.microFlowStartTime) {
        this.microFlowStartTime = Date.now();
        this.microFlowBuffer = [flowDifference];
      } else {
        this.microFlowBuffer.push(flowDifference);
        if (this.microFlowBuffer.length > 100) {
          this.microFlowBuffer.shift();
        }
      }
    } else {
      // Flow returned to normal
      this.microFlowStartTime = null;
      this.microFlowBuffer = [];
    }

    const microFlowDuration = this.microFlowStartTime
      ? Math.floor((Date.now() - this.microFlowStartTime) / 60000)
      : 0;

    // Check for persistent micro-flow
    const persistentMicroFlow =
      this.microFlowStartTime !== null &&
      microFlowDuration > this.MICRO_FLOW_DURATION_THRESHOLD;

    // Measure flow consistency (low variance = suspicious)
    const flowConsistency = this.microFlowBuffer.length > 10
      ? 1 - (this.standardDeviation(this.microFlowBuffer) / (this.average(this.microFlowBuffer) || 1))
      : 0;

    // Night-time anomaly flag
    const nightTimeAnomaly = isNightTime && flowDifference > 0.5;

    // Calculate leak score
    let leakScore = 0;
    if (persistentMicroFlow) leakScore += 0.5;
    if (flowConsistency > 0.7) leakScore += 0.3; // Very consistent micro-flow is suspicious
    if (nightTimeAnomaly) leakScore += 0.2;

    return {
      persistentMicroFlow,
      microFlowDuration,
      flowConsistency: Math.max(0, Math.min(1, flowConsistency)),
      nightTimeAnomaly,
      leakScore: Math.min(1, leakScore)
    };
  }

  /**
   * Create alert from anomaly detection
   */
  createAnomalyAlert(anomalyScore: AnomalyScore, reading: SensorReading): LeakAlert | null {
    if (!anomalyScore.isAnomaly) return null;

    const flowDifference = Math.abs(reading.flowRate1 - reading.flowRate2);

    let message = '';
    if (anomalyScore.severity === 'critical') {
      message = `🔴 CRITICAL LEAK DETECTED: Flow difference ${flowDifference.toFixed(2)} L/min anomaly score ${(anomalyScore.overallAnomalyProbability * 100).toFixed(0)}%`;
    } else {
      message = `🟠 Warning: Unusual flow pattern detected - ${(anomalyScore.overallAnomalyProbability * 100).toFixed(0)}% anomaly probability`;
    }

    return {
      id: `anomaly-${Date.now()}`,
      severity: anomalyScore.severity === 'critical' ? 'critical' : anomalyScore.severity === 'warning' ? 'high' : 'medium',
      message,
      timestamp: reading.timestamp,
      acknowledged: false
    };
  }

  /**
   * Create silent leak alert
   */
  createSilentLeakAlert(silentLeak: SilentLeakIndicators, reading: SensorReading): LeakAlert | null {
    if (!silentLeak.persistentMicroFlow && !silentLeak.nightTimeAnomaly) return null;

    let message = '';
    if (silentLeak.persistentMicroFlow) {
      message = `💧 Silent leak detected: Continuous micro-flow for ${silentLeak.microFlowDuration} minutes. Check for dripping taps or small cracks.`;
    } else if (silentLeak.nightTimeAnomaly) {
      message = `🌙 Night-time leak indicator: Unusual flow pattern detected at ${new Date(reading.timestamp).toLocaleTimeString()}`;
    }

    return {
      id: `silent-leak-${Date.now()}`,
      severity: silentLeak.leakScore > 0.7 ? 'critical' : 'high',
      message,
      timestamp: reading.timestamp,
      acknowledged: false
    };
  }

  /**
   * Utility: Check if time is night (10 PM - 5 AM)
   */
  private isNightTime(timestamp: string): boolean {
    const date = new Date(timestamp);
    const hour = date.getHours();
    return hour >= 22 || hour < 5;
  }

  /**
   * Helper: Calculate standard deviation
   */
  private standardDeviation(values: number[], mean?: number): number {
    if (values.length === 0) return 0;
    const avg = mean ?? values.reduce((a, b) => a + b, 0) / values.length;
    const squareDiffs = values.map(v => Math.pow(v - avg, 2));
    return Math.sqrt(squareDiffs.reduce((a, b) => a + b, 0) / values.length);
  }

  /**
   * Helper: Calculate average
   */
  private average(values: number[]): number {
    if (values.length === 0) return 0;
    return values.reduce((a, b) => a + b, 0) / values.length;
  }

  /**
   * Get reading history for analysis
   */
  getHistory(limit: number = 100): SensorReading[] {
    return this.readingHistory.slice(-limit);
  }

  /**
   * Get hourly baselines
   */
  getBaselines(): HourlyBaseline[] {
    return Array.from(this.hourlyBaselines.values()).sort((a, b) => a.hour - b.hour);
  }
}

export const aiAnomalyDetection = new AIAnomalyDetectionService();
