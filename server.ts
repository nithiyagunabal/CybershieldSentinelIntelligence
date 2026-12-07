import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));

  // API Routes
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', engine: 'Hybrid Sentinel Python-Sim' });
  });

  // Mock Python Hybrid Decision Logic
  // In a real scenario, this would call a Python script via child_process
  app.post('/api/analyze-bulk', (req, res) => {
    const { data } = req.body;
    if (!data) return res.status(400).json({ error: 'No data provided' });

    const lines = data.trim().split('\n');
    if (lines.length < 2) return res.status(400).json({ error: 'Invalid CSV format' });

    const headers = lines[0].split(',').map((h: string) => h.trim().toLowerCase());
    const rows = lines.slice(1);

    const deviceIdIdx = headers.findIndex(h => h.includes('device') && h.includes('id'));
    const anomalyFlagIdx = headers.findIndex(h => h.includes('anomaly'));
    const trafficRateIdx = headers.findIndex(h => h.includes('traffic') || h.includes('rate'));
    const cpuUsageIdx = headers.findIndex(h => h.includes('cpu'));

    // Process each row to simulate Hybrid Decision Logic
    const predictions = rows.map((row: string, index: number) => {
      const cols = row.split(',').map(c => c.trim());
      const deviceId = cols[deviceIdIdx] || `Unknown-${index}`;
      const isAnomaly = parseInt(cols[anomalyFlagIdx]) === 1;
      const trafficRate = parseFloat(cols[trafficRateIdx]) || 0;
      const cpuUsage = parseFloat(cols[cpuUsageIdx]) || 0;

      let l2_status = 'Normal';
      let probability = (Math.random() * 0.2 + 0.05).toFixed(2);
      let description = 'L1 Isolation Forest classified as normal behavior.';

      if (isAnomaly) {
        // Layer 2: Random Forest Simulation
        if (trafficRate > 200 || cpuUsage > 90) {
          l2_status = 'Malicious';
          probability = (Math.random() * 0.15 + 0.85).toFixed(2);
          description = 'L1 detected outlier. L2 confirmed malicious pattern (High Traffic/CPU).';
        } else if (trafficRate > 50 || cpuUsage > 40) {
          l2_status = 'Suspicious';
          probability = (Math.random() * 0.3 + 0.5).toFixed(2);
          description = 'L1 detected outlier. L2 classified as suspicious behavior.';
        } else {
          l2_status = 'Normal';
          probability = (Math.random() * 0.2 + 0.3).toFixed(2);
          description = 'L1 detected outlier, but L2 re-classified as normal variation.';
        }
      }

      return {
        deviceId,
        type: isAnomaly ? (l2_status === 'Malicious' ? 'Volumetric Attack' : 'Anomalous Activity') : 'Baseline Traffic',
        l1_isolation_forest: isAnomaly ? 'Anomaly' : 'Normal',
        l2_random_forest: l2_status,
        probability,
        description,
        trafficRate,
        cpuUsage
      };
    });

    const maliciousCount = predictions.filter(p => p.l2_random_forest === 'Malicious').length;
    const suspiciousCount = predictions.filter(p => p.l2_random_forest === 'Suspicious').length;
    const riskScore = Math.min(100, Math.floor((maliciousCount * 20 + suspiciousCount * 5) / rows.length * 100) || 15);

    res.json({
      summary: `Hybrid Decision System has processed ${rows.length} nodes. Detected ${maliciousCount} malicious and ${suspiciousCount} suspicious activities.`,
      riskScore,
      batchCount: rows.length,
      predictedThreats: predictions, // Return all predictions
      recommendedActions: [
        maliciousCount > 0 ? "Isolate nodes flagged as Malicious immediately" : "Continue standard monitoring",
        suspiciousCount > 0 ? "Enable deep logging for Suspicious nodes" : "Perform routine audit",
        "Update Sentinel baseline with current normal patterns"
      ],
      rawDecisionJson: JSON.stringify({ predictions, stats: { maliciousCount, suspiciousCount, riskScore } }, null, 2)
    });
  });

  // Provide the Python code for the user to see
  app.get('/api/python-code', (req, res) => {
    try {
      const code = fs.readFileSync(path.join(__dirname, 'hybrid_model.py'), 'utf-8');
      res.json({ code });
    } catch (e) {
      res.status(500).json({ error: 'Python source not found' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
