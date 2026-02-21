import { SensorReading } from '../types';
import { databaseService } from './databaseService';

class SensorService {
  private listeners: ((data: SensorReading) => void)[] = [];
  private subscriptionChannel: any = null;

  /**
   * Subscribe to real-time sensor readings from ESP32 via Supabase
   */
  subscribe(callback: (data: SensorReading) => void) {
    this.listeners.push(callback);
    
    // Subscribe to real-time updates from Supabase
    this.subscriptionChannel = databaseService.subscribeSensorReadings((data) => {
      callback(data as SensorReading);
    });

    return () => {
      this.listeners = this.listeners.filter(cb => cb !== callback);
    };
  }

  /**
   * Fetch latest sensor reading from Supabase
   */
  async getLatestReading(): Promise<SensorReading | null> {
    const readings = await databaseService.getSensorReadings(1);
    return readings?.[0] || null;
  }

  /**
   * Update valve state via Supabase
   */
  async setValveState(valveId: string, state: 'open' | 'closed'): Promise<boolean> {
    try {
      await databaseService.updateValveStatus(valveId, state);
      return true;
    } catch (error) {
      console.error(`Error setting valve ${valveId} to ${state}:`, error);
      return false;
    }
  }

  /**
   * Cleanup subscription
   */
  unsubscribe() {
    if (this.subscriptionChannel) {
      this.subscriptionChannel.unsubscribe();
      this.subscriptionChannel = null;
    }
    this.listeners = [];
  }
}

export const sensorService = new SensorService();