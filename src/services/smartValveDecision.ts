import { SensorReading, LeakAlert, Valve } from '../types';

export interface ValveDecision {
  action: 'close_immediately' | 'alert_only' | 'monitor' | 'no_action';
  reason: string;
  confidence: number; // 0-1
  recommendedAlertLevel: 'critical' | 'high' | 'medium' | 'low';
  explanation: string;
}

export interface TankDepletionPrediction {
  willDeplete: boolean;
  timeToDepletionMinutes: number;
  timeToDepletionFormatted: string;
  estimatedDepletionTime: string;
  depletionRate: number; // L/min
  confidence: number; // 0-1
  recommendation: string;
}

export interface ZoneCriticality {
  zone: string;
  criticality: 'critical' | 'high' | 'medium' | 'low';
  estimatedPopulation: number;
  factors: string[];
}

class SmartValveDecisionAI {
  private readingHistory: SensorReading[] = [];
  private complaintHistory: LeakAlert[] = [];
  private readonly MAX_HISTORY = 500;

  /**
   * 🧠 Smart Valve Decision AI
   * Intelligently decide valve action based on multiple factors
   */
  decideValveAction(
    anomalyScore: number, // 0-1 from anomaly detection
    reading: SensorReading,
    zone: string = 'main',
    hasOngoingComplaints: boolean = false,
    currentValveState: 'open' | 'closed' = 'open'
  ): ValveDecision {
    const date = new Date(reading.timestamp);
    const hour = date.getHours();
    const isNightTime = hour >= 22 || hour < 5;
    const isWeekend = date.getDay() === 0 || date.getDay() === 6;

    // 1. Assess leak severity
    const leakSeverity = this.assessLeakSeverity(
      reading.flowRate1 - reading.flowRate2,
      reading.tankLevel,
      anomalyScore
    );

    // 2. Assess zone criticality
    const zoneCriticality = this.assessZoneCriticality(zone);

    // 3. Calculate water urgency
    const waterUrgency = this.calculateWaterUrgency(reading.tankLevel);

    // 4. Consider time of day impact
    const timeImpact = this.calculateTimeOfDayImpact(isNightTime, isWeekend, hasOngoingComplaints);

    // 5. Weighted decision logic
    let decision = this.makeDecision(
      leakSeverity,
      zoneCriticality,
      waterUrgency,
      timeImpact,
      anomalyScore,
      hasOngoingComplaints,
      hour
    );

    return decision;
  }

  /**
   * Assess leak severity (0-1)
   */
  private assessLeakSeverity(flowDifference: number, tankLevel: number, anomalyScore: number): number {
    let severityScore = 0;

    // Flow difference component (0-0.4)
    if (flowDifference > 5) severityScore += 0.4;
    else if (flowDifference > 2) severityScore += 0.3;
    else if (flowDifference > 1) severityScore += 0.2;
    else if (flowDifference > 0.3) severityScore += 0.1;

    // Tank level component (0-0.3)
    if (tankLevel < 20) severityScore += 0.3;
    else if (tankLevel < 40) severityScore += 0.2;
    else if (tankLevel < 60) severityScore += 0.1;

    // Anomaly score component (0-0.3)
    severityScore += anomalyScore * 0.3;

    return Math.min(1, severityScore);
  }

  /**
   * Assess zone criticality (residential vs commercial, population, etc)
   */
  private assessZoneCriticality(zone: string): ZoneCriticality {
    const zonesMap: Record<string, ZoneCriticality> = {
      'hospital': { zone: 'hospital', criticality: 'critical', estimatedPopulation: 500, factors: ['Life-critical operations', 'Emergency services'] },
      'school': { zone: 'school', criticality: 'high', estimatedPopulation: 1000, factors: ['Many residents', 'Public facility'] },
      'residential_main': { zone: 'residential_main', criticality: 'high', estimatedPopulation: 5000, factors: ['High population', 'Essential service'] },
      'commercial': { zone: 'commercial', criticality: 'medium', estimatedPopulation: 1000, factors: ['Business operations', 'Peak hours'] },
      'industrial': { zone: 'industrial', criticality: 'medium', estimatedPopulation: 500, factors: ['Process water', 'Cooling systems'] },
      'residential_secondary': { zone: 'residential_secondary', criticality: 'low', estimatedPopulation: 500, factors: ['Lower population'] },
      'main': { zone: 'main', criticality: 'high', estimatedPopulation: 5000, factors: ['Main supply line'] }
    };

    return zonesMap[zone] || { zone, criticality: 'medium', estimatedPopulation: 1000, factors: ['Unknown zone'] };
  }

  /**
   * Calculate water urgency (0-1)
   * How critical is the water level?
   */
  private calculateWaterUrgency(tankLevel: number): number {
    if (tankLevel < 10) return 1.0; // Critical
    if (tankLevel < 20) return 0.8;
    if (tankLevel < 40) return 0.5;
    if (tankLevel < 60) return 0.3;
    return 0.1;
  }

  /**
   * Time of day impact on decision
   */
  private calculateTimeOfDayImpact(isNightTime: boolean, isWeekend: boolean, hasComplaints: boolean): number {
    let impact = 0;

    // Night time impacts decision more (people sleeping, less water demand)
    if (isNightTime) impact += 0.3;

    // Weekend impacts decision (less commercial usage)
    if (isWeekend) impact += 0.1;

    // Ongoing complaints increase alert level
    if (hasComplaints) impact += 0.2;

    return Math.min(1, impact);
  }

  /**
   * Make intelligent valve decision
   */
  private makeDecision(
    leakSeverity: number,
    zoneCriticality: ZoneCriticality,
    waterUrgency: number,
    timeImpact: number,
    anomalyScore: number,
    hasComplaints: boolean,
    currentHour: number
  ): ValveDecision {
    // Decision Matrix
    if (leakSeverity > 0.8) {
      // CRITICAL BURST OR MAJOR LEAK
      return {
        action: 'close_immediately',
        reason: 'Critical leak severity detected (>80%)',
        confidence: 0.95,
        recommendedAlertLevel: 'critical',
        explanation: `🔴 CRITICAL: Leak severity ${(leakSeverity * 100).toFixed(0)}% with anomaly score ${(anomalyScore * 100).toFixed(0)}%. Closing main valve immediately to prevent catastrophic water loss. Zone: ${zoneCriticality.zone}`
      };
    }

    if (leakSeverity > 0.6 && zoneCriticality.criticality === 'critical') {
      // HIGH SEVERITY IN CRITICAL ZONE
      return {
        action: 'close_immediately',
        reason: `High leak severity (${(leakSeverity * 100).toFixed(0)}%) in critical zone (${zoneCriticality.zone})`,
        confidence: 0.85,
        recommendedAlertLevel: 'critical',
        explanation: `Contains leak in critical zone. Population affected: ${zoneCriticality.estimatedPopulation}. Factors: ${zoneCriticality.factors.join(', ')}`
      };
    }

    if (leakSeverity > 0.5 && currentHour >= 0 && currentHour < 6) {
      // NIGHT-TIME MEDIUM-HIGH LEAK
      return {
        action: 'close_immediately',
        reason: `Medium-high leak severity (${(leakSeverity * 100).toFixed(0)}%) detected during night hours`,
        confidence: 0.80,
        recommendedAlertLevel: 'critical',
        explanation: `🌙 Night-time leak detected. Closing valve to minimize loss. Water demand is low at ${new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`
      };
    }

    if (leakSeverity > 0.5 && waterUrgency > 0.7) {
      // MEDIUM LEAK + CRITICAL WATER LEVEL
      return {
        action: 'close_immediately',
        reason: `Medium leak (${(leakSeverity * 100).toFixed(0)}%) at critically low water level (${waterUrgency * 100 > 70 ? '<20%' : '<40%'})`,
        confidence: 0.75,
        recommendedAlertLevel: 'critical',
        explanation: `Tank depletion risk. Closing valve to preserve remaining water for essential services.`
      };
    }

    if (leakSeverity > 0.5) {
      // MEDIUM LEAK DURING DAYTIME
      return {
        action: 'alert_only',
        reason: `Medium leak severity detected (${(leakSeverity * 100).toFixed(0)}%) during daytime`,
        confidence: 0.70,
        recommendedAlertLevel: 'high',
        explanation: `⚠️ Alert only: Leak detected but valve remains open. Water demand is high. Crew should investigate immediately. Zone: ${zoneCriticality.zone}. Monitor for escalation.`
      };
    }

    if (leakSeverity > 0.3 && hasComplaints) {
      // MINOR LEAK WITH COMPLAINTS
      return {
        action: 'monitor',
        reason: `Minor leak (${(leakSeverity * 100).toFixed(0)}%) with ongoing user complaints`,
        confidence: 0.65,
        recommendedAlertLevel: 'high',
        explanation: `Users have reported issues. Monitoring closely. Will escalate to closure if severity increases.`
      };
    }

    if (leakSeverity > 0.3) {
      // MINOR LEAK
      return {
        action: 'monitor',
        reason: `Minor leak detected (${(leakSeverity * 100).toFixed(0)}%) - monitoring`,
        confidence: 0.60,
        recommendedAlertLevel: 'medium',
        explanation: `📊 Monitoring mode: Minor flow discrepancy detected. AI is learning patterns. Will alert if severity increases.`
      };
    }

    if (anomalyScore > 0.7) {
      // ANOMALY BUT NO APPARENT LEAK
      return {
        action: 'monitor',
        reason: `Flow pattern anomaly detected (${(anomalyScore * 100).toFixed(0)}%)`,
        confidence: 0.50,
        recommendedAlertLevel: 'medium',
        explanation: `⚡ Unusual flow pattern detected but within safe parameters. Possible temporary demand spike.`
      };
    }

    // NORMAL OPERATION
    return {
      action: 'no_action',
      reason: 'System operating normally',
      confidence: 0.95,
      recommendedAlertLevel: 'low',
      explanation: `✅ All metrics normal. System healthy.`
    };
  }

  /**
   * 🔮 Predictive Tank Depletion
   * Uses Linear Regression to predict when tank will be empty
   */
  predictTankDepletion(readings: SensorReading[], targetLevel: number = 20): TankDepletionPrediction {
    if (readings.length < 5) {
      return {
        willDeplete: false,
        timeToDepletionMinutes: 0,
        timeToDepletionFormatted: '--',
        estimatedDepletionTime: '--',
        depletionRate: 0,
        confidence: 0,
        recommendation: 'Insufficient data for prediction'
      };
    }

    // Prepare data for linear regression
    const recentReadings = readings.slice(-50); // Last 50 readings
    const timeAxis = recentReadings.map((_, i) => i); // 0, 1, 2, ..., n
    const levelAxis = recentReadings.map(r => r.tankLevel);

    // Calculate linear regression
    const { slope, intercept, r_squared } = this.linearRegression(timeAxis, levelAxis);

    const currentLevel = recentReadings[recentReadings.length - 1].tankLevel;
    const currentTime = recentReadings[recentReadings.length - 1].timestamp;

    // If slope is positive or near zero, tank is not depleting
    if (slope >= -0.1) {
      return {
        willDeplete: false,
        timeToDepletionMinutes: 0,
        timeToDepletionFormatted: '∞',
        estimatedDepletionTime: '--',
        depletionRate: -slope,
        confidence: Math.abs(r_squared),
        recommendation: `✅ Tank level stable or recovering. Current: ${currentLevel.toFixed(1)}%`
      };
    }

    // Calculate time to depletion
    const levelDifference = currentLevel - targetLevel;
    const minutesToDeplete = Math.abs(levelDifference / slope);
    const confidence = Math.min(1, Math.abs(r_squared)); // R² indicates how good the fit is

    // Create estimated depletion time
    const now = new Date(currentTime);
    const depletionTime = new Date(now.getTime() + minutesToDeplete * 60000);

    const hours = Math.floor(minutesToDeplete / 60);
    const minutes = Math.floor(minutesToDeplete % 60);
    const timeFormatted = hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;

    let recommendation = '';
    if (minutesToDeplete < 15) {
      recommendation = '🔴 CRITICAL: Tank will be empty in 15 minutes! Emergency response needed.';
    } else if (minutesToDeplete < 30) {
      recommendation = '🟠 WARNING: Tank will be empty in 30 minutes. Implement conservation measures.';
    } else if (minutesToDeplete < 60) {
      recommendation = '🟡 CAUTION: Tank will be empty in 1 hour. Prepare contingency plan.';
    } else {
      recommendation = `📊 Tank depletion predicted in ${timeFormatted}. Monitor consumption.`;
    }

    return {
      willDeplete: true,
      timeToDepletionMinutes: minutesToDeplete,
      timeToDepletionFormatted: timeFormatted,
      estimatedDepletionTime: depletionTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      depletionRate: -slope, // Positive number for depletion
      confidence,
      recommendation
    };
  }

  /**
   * Linear Regression Implementation
   * Returns slope, intercept, and R² confidence
   */
  private linearRegression(x: number[], y: number[]): { slope: number; intercept: number; r_squared: number } {
    const n = x.length;
    if (n === 0) return { slope: 0, intercept: 0, r_squared: 0 };

    const sumX = x.reduce((a, b) => a + b, 0);
    const sumY = y.reduce((a, b) => a + b, 0);
    const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0);
    const sumX2 = x.reduce((sum, xi) => sum + xi * xi, 0);
    const sumY2 = y.reduce((sum, yi) => sum + yi * yi, 0);

    const meanX = sumX / n;
    const meanY = sumY / n;

    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX) || 0;
    const intercept = meanY - slope * meanX;

    // Calculate R²
    const ssTotal = sumY2 - (sumY * sumY) / n;
    const yPredicted = x.map(xi => slope * xi + intercept);
    const ssRes = y.reduce((sum, yi, i) => sum + Math.pow(yi - yPredicted[i], 2), 0);
    const r_squared = ssTotal === 0 ? 1 : 1 - ssRes / ssTotal;

    return { slope, intercept, r_squared };
  }

  /**
   * Add reading to history
   */
  addReading(reading: SensorReading) {
    this.readingHistory.push(reading);
    if (this.readingHistory.length > this.MAX_HISTORY) {
      this.readingHistory.shift();
    }
  }

  /**
   * Add complaint to history
   */
  addComplaint(alert: LeakAlert) {
    this.complaintHistory.push(alert);
  }

  /**
   * Get recent complaints
   */
  getRecentComplaints(minutesBack: number = 120): LeakAlert[] {
    const cutoffTime = Date.now() - minutesBack * 60000;
    return this.complaintHistory.filter(
      c => new Date(c.timestamp).getTime() > cutoffTime
    );
  }
}

export const smartValveDecision = new SmartValveDecisionAI();
