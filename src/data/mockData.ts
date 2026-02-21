// This file has been deprecated. All data is now fetched from Supabase.
// Please configure your Supabase tables with the following structure:
//
// Table: sensor_readings
// - id (UUID)
// - timestamp (timestamp)
// - tankLevel (float)
// - tankCapacity (float)
// - flowRate1 (float)
// - flowRate2 (float)
// - pressure (float)
// - quality (float)
//
// Table: valves
// - id (UUID)
// - name (string)
// - zone (string)
// - status (string: 'open' | 'closed' | 'maintenance')
// - flowRate (float)
// - pressure (float)
// - lastUpdated (timestamp)
// - autoControlled (boolean)
//
// Table: alerts
// - id (UUID)
// - message (string)
// - severity (string)
// - zone (string)
// - created_at (timestamp)
// - acknowledged (boolean)

// Legacy exports - DO NOT USE
export const mockZones: any[] = [];
export const mockValves: any[] = [];
export const mockComplaints: any[] = [];
export const mockLeakAlerts: any[] = [];
