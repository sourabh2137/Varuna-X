export interface SensorReading {
  id: string;
  timestamp: string;
  tankLevel: number;
  tankCapacity: number;
  flowRate1: number;
  flowRate2: number;
  pressure: number;
  quality: number;
}

export interface LeakAlert {
  id: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  timestamp: string;
  acknowledged: boolean;
  zone?: string;
}

export interface Valve {
  id: string;
  name: string;
  zone?: string;
  location?: string;
  status: 'open' | 'closed' | 'maintenance';
  flowRate?: number;
  pressure?: number;
  lastUpdated: string;
  autoControlled?: boolean;
}

export interface ZoneData {
  id: string;
  name: string;
  riskLevel: 'low' | 'medium' | 'high';
  pressure: number;
  flowRate: number;
  leakCount: number;
  valveCount: number;
  healthScore: number;
  predictedLeakProbability: number;
}

export interface DailyStats {
  date: string;
  totalConsumption: number;
  estimatedLoss: number;
  costPerLiter: number;
  totalCost: number;
  lossPercentage: number;
}

export interface Complaint {
  id: string;
  residentName: string;
  type: 'leak' | 'pressure' | 'quality' | 'other';
  location: string;
  description: string;
  status: 'pending' | 'in-progress' | 'resolved';
  date: string;
  zone: string;
}