# Varuna-X Web Dashboard

A standalone real-time water leak detection dashboard powered by Supabase and Chart.js.

## Features

✅ **Real-time Monitoring** - Live sensor data from Supabase  
✅ **Tank Level Visualization** - Interactive water tank display  
✅ **Flow Rate Analysis** - Inlet/outlet comparison with trends  
✅ **Leak Detection** - Water loss percentage with severity indicators  
✅ **MQTT Integration** - ESP32 valve control via MQTT  
✅ **Data Charts** - Flow, loss, and hourly usage analytics  
✅ **Dark/Light Theme** - Toggle between themes  
✅ **Data Export** - Download data as JSON or CSV  
✅ **Demo Mode** - Graceful fallback when Supabase tables empty  

## Files

- `index.html` - Main dashboard UI (complete styling included)
- `assets/script.js` - Dashboard logic and Supabase integration

## Supabase Configuration

Your credentials are pre-configured in `assets/script.js`:

```javascript
const SUPABASE_CONFIG = {
    url: 'https://dnbvhwqvgqxmbumbqpdj.supabase.co',
    key: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
};
```

## Required Database Schema

Create these tables in your Supabase dashboard:

### water_readings
```sql
CREATE TABLE water_readings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  water_level FLOAT NOT NULL,
  flow_rate_1 FLOAT NOT NULL,
  flow_rate_2 FLOAT NOT NULL,
  percentage_loss FLOAT NOT NULL,
  leak_status TEXT,
  valve_state INTEGER,
  daily_total_liters FLOAT,
  anomaly_status TEXT
);

CREATE INDEX idx_water_readings_timestamp ON water_readings(timestamp DESC);
```

### alerts
```sql
CREATE TABLE alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  alert_type TEXT NOT NULL,
  message TEXT NOT NULL,
  severity TEXT,
  acknowledged BOOLEAN DEFAULT FALSE
);

CREATE INDEX idx_alerts_timestamp ON alerts(timestamp DESC);
```

## Deployment Options

### Option 1: Deploy to Supabase Hosting (Recommended)

1. **Push to GitHub** (if not already):
   ```bash
   git add Web_Dashboard/
   git commit -m "Add standalone web dashboard"
   git push origin main
   ```

2. **Enable Supabase Hosting**:
   - Go to Supabase Dashboard → Project → Settings → Hosting
   - Connect your GitHub repository
   - Set build output to `Web_Dashboard`
   - Deploy

3. **Your dashboard will be at**: `https://<your-project>.supabase.app`

### Option 2: Deploy to Vercel (Free)

1. **Push to GitHub** (required)
2. Visit [vercel.com](https://vercel.com) and import your repository
3. Set root directory to `Web_Dashboard`
4. Click Deploy

### Option 3: Deploy to Netlify (Free)

1. **Push to GitHub** (required)
2. Visit [netlify.com](https://netlify.com) and connect your repository
3. Set publish directory to `Web_Dashboard`
4. Deploy

### Option 4: Local/Self-Hosted

Simply serve the `Web_Dashboard` folder with any HTTP server:

```bash
# Python
python -m http.server 8000

# Node.js (http-server)
npx http-server Web_Dashboard

# Or use VS Code Live Server extension
# Right-click index.html → Open with Live Server
```

Access at `http://localhost:8000`

## MQTT Configuration

The dashboard sends valve control commands via MQTT:

```javascript
const MQTT_CONFIG = {
    brokerHost: '192.168.137.1',     // Change to your MQTT broker IP
    brokerPort: 9001,                 // WebSocket port
    clientId: 'dashboard_...',
    topics: {
        valve_command: 'esp32/valve/command',
        valve_status: 'esp32/valve/status'
    }
};
```

### ESP32 Firmware Requirements

Your ESP32 should:
1. Send sensor data to Supabase via HTTP POST:
   ```
   POST https://dnbvhwqvgqxmbumbqpdj.supabase.co/rest/v1/water_readings
   Authorization: Bearer <ANON_KEY>
   Content-Type: application/json
   
   {
     "water_level": 75.5,
     "flow_rate_1": 12.3,
     "flow_rate_2": 10.1,
     "percentage_loss": 17.9,
     "leak_status": "Warning",
     "valve_state": 1,
     "daily_total_liters": 250.5,
     "anomaly_status": "Normal"
   }
   ```

2. Subscribe to MQTT topic `esp32/valve/command` for valve control messages:
   ```json
   {
     "action": "OPEN",
     "timestamp": "2026-02-21T15:30:00Z"
   }
   ```

## First Time Setup Checklist

- [ ] Create `water_readings` and `alerts` tables in Supabase
- [ ] Configure ESP32 firmware to send POST requests to Supabase
- [ ] Set up MQTT broker (Mosquitto) on your network
- [ ] Update MQTT broker IP in `assets/script.js` if using local MQTT
- [ ] Open `index.html` in browser to verify dashboard loads
- [ ] Check browser console for Supabase/MQTT connection status

## Features in Detail

### Real-time Updates
- Dashboard subscribes to Supabase table changes
- Charts update automatically on new sensor data
- Alerts trigger instantly

### Demo Mode
- Activates when Supabase tables are empty
- Shows realistic sample data with 60-point trend
- Explains in banner how to enable live data

### System Controls
- Open/Close main valve via MQTT
- Visual status indicator (green/red)
- MQTT connection status monitoring

### Data Export
- Export all readings as JSON
- Export as CSV for Excel
- Timestamps and all metrics included

### Configuration
- Change Supabase credentials from dashboard UI
- Adjust thresholds for normal/warning states
- Settings persisted in browser localStorage

## Troubleshooting

**"Supabase Not Configured"**
- Check browser console for error messages
- Verify credentials in `assets/script.js`
- Ensure Supabase project is accessible

**"No ESP32 data detected"**
- Check that `water_readings` table exists
- Verify ESP32 is sending data to Supabase
- Look at Supabase Dashboard → SQL Editor to debug

**MQTT Connection Failed**
- Verify MQTT broker is running on configured IP:port
- Update `MQTT_CONFIG.brokerHost` in script.js
- For Docker: `docker run -d -p 1883:1883 -p 9001:9001 eclipse-mosquitto`

**Charts Not Showing**
- Wait for demo data to load (visible as blue banner)
- Manually trigger data fetch: Open browser DevTools → Console → `fetchLatestData()`
- Check that Chart.js library loaded (look for errors in browser console)

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (responsive design)

## Security Notes

⚠️ **Warning**: Supabase anon key is visible in browser code. This is intentional (public key) but:

- Enable Row Level Security (RLS) in Supabase for production
- Restrict write access appropriately
- Consider API rate limiting
- Never expose service role key in frontend code

## Support & Documentation

- [Supabase SQL Editor](https://app.supabase.com/project/dnbvhwqvgqxmbumbqpdj/sql/new)
- [Supabase Docs](https://supabase.com/docs)
- [Chart.js Documentation](https://www.chartjs.org/)
- [MQTT Protocol Spec](http://mqtt.org/)
