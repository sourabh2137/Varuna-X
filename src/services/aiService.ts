import axios from 'axios';
import { SensorReading, LeakAlert } from '../types';

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

export interface AIAnalysisResult {
  leakProbability: number;
  suggestedAction?: string;
  alert?: LeakAlert;
}

class AIService {
  private history: SensorReading[] = [];
  private maxHistory = 100;

  addReading(reading: SensorReading) {
    this.history.push(reading);
    if (this.history.length > this.maxHistory) this.history.shift();
  }

  detectAnomalies(): LeakAlert | null {
    if (this.history.length < 10) return null;

    const diffs = this.history.map(r => r.flowRate1 - r.flowRate2);
    const meanDiff = diffs.reduce((a, b) => a + b, 0) / diffs.length;
    const stdDev = Math.sqrt(diffs.map(d => Math.pow(d - meanDiff, 2)).reduce((a, b) => a + b, 0) / diffs.length);

    const latest = this.history[this.history.length - 1];
    const currentDiff = latest.flowRate1 - latest.flowRate2;
    const zScore = Math.abs((currentDiff - meanDiff) / (stdDev || 1));

    if (zScore > 2 && currentDiff > 0.5) {
      const severity = zScore > 3 ? 'high' : 'medium';
      return {
        id: Date.now().toString(),
        severity,
        message: `Anomaly detected: Flow difference ${currentDiff.toFixed(2)} L/min (${zScore.toFixed(1)}σ)`,
        timestamp: new Date().toISOString(),
        acknowledged: false
      };
    }
    return null;
  }

  async analyzeWithGemini(readings: SensorReading[]): Promise<AIAnalysisResult> {
    if (!GEMINI_API_KEY) {
      console.warn('Gemini API key missing, using fallback');
      return { leakProbability: 0.1 };
    }

    try {
      const prompt = `Analyze these water flow sensor readings (last ${readings.length} points) for leaks. Readings: ${JSON.stringify(readings.slice(-10))}. Return JSON with leakProbability (0-1) and suggestedAction.`;
      const response = await axios.post(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${GEMINI_API_KEY}`,
        { contents: [{ parts: [{ text: prompt }] }] }
      );
      const text = response.data.candidates[0].content.parts[0].text;
      const jsonMatch = text.match(/\{.*\}/s);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
    } catch (error) {
      console.error('Gemini API error:', error);
    }
    return { leakProbability: 0.1 };
  }
}

export const aiService = new AIService();