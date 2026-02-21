import { supabase } from './supabaseClient';

class DatabaseService {
  /**
   * Fetch sensor readings from Supabase
   */
  async getSensorReadings(limit = 100) {
    const { data, error } = await supabase
      .from('sensor_readings')
      .select('*')
      .order('timestamp', { ascending: false })
      .limit(limit);

    if (error) {
      console.error('Error fetching sensor readings:', error);
      throw error;
    }

    return data;
  }

  /**
   * Insert a new sensor reading
   */
  async insertSensorReading(reading: Record<string, any>) {
    const { data, error } = await supabase
      .from('sensor_readings')
      .insert([reading]);

    if (error) {
      console.error('Error inserting sensor reading:', error);
      throw error;
    }

    return data;
  }

  /**
   * Real-time subscription to sensor readings
   */
  subscribeSensorReadings(callback: (data: any) => void) {
    const channel = supabase
      .channel('sensor_readings')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'sensor_readings'
        },
        (payload: any) => {
          callback(payload.new);
        }
      )
      .subscribe();

    return channel;
  }

  /**
   * Fetch valve statuses
   */
  async getValveStatuses() {
    const { data, error } = await supabase
      .from('valves')
      .select('*');

    if (error) {
      console.error('Error fetching valve statuses:', error);
      throw error;
    }

    return data;
  }

  /**
   * Update valve status
   */
  async updateValveStatus(valveId: string, status: 'open' | 'closed') {
    const { data, error } = await supabase
      .from('valves')
      .update({ state: status, updated_at: new Date().toISOString() })
      .eq('id', valveId);

    if (error) {
      console.error('Error updating valve status:', error);
      throw error;
    }

    return data;
  }

  /**
   * Fetch alerts
   */
  async getAlerts(limit = 50) {
    const { data, error } = await supabase
      .from('alerts')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      console.error('Error fetching alerts:', error);
      throw error;
    }

    return data;
  }

  /**
   * Create a new alert
   */
  async createAlert(alert: Record<string, any>) {
    const { data, error } = await supabase
      .from('alerts')
      .insert([{ ...alert, created_at: new Date().toISOString() }]);

    if (error) {
      console.error('Error creating alert:', error);
      throw error;
    }

    return data;
  }
}

export const databaseService = new DatabaseService();
