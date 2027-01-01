import { insertMeasurement, getLatest, getSince } from '../db.js';

const MAX_HOURS = 24 * 30;

const measureController = {
  createMeasurement(req, res) {
    const body = req.body;
    if (!body || typeof body !== 'object') {
      return res.status(400).json({ error: 'JSON body required (Content-Type: application/json)' });
    }
    const { temperature, humidity } = body;
    if (typeof temperature !== 'number' || typeof humidity !== 'number') {
      return res.status(400).json({ error: 'temperature and humidity must be numbers' });
    }
    if (!Number.isFinite(temperature) || !Number.isFinite(humidity)
        || temperature < -40 || temperature > 80 || humidity < 0 || humidity > 100) {
      return res.status(400).json({ error: 'Values out of range' });
    }
    insertMeasurement(Date.now(), temperature, humidity);
    res.status(200).json({ status: 'ok' });
  },

  getLatest(req, res) {
    const row = getLatest();
    if (!row) return res.status(404).json({ error: 'No measurement yet' });
    res.json(row);
  },

  getHistory(req, res) {
    const hours = Number(req.query.hours ?? 24);
    if (!Number.isFinite(hours) || hours <= 0 || hours > MAX_HOURS) {
      return res.status(400).json({ error: `hours must be between 0 and ${MAX_HOURS}` });
    }
    const since = Date.now() - hours * 3600 * 1000;
    res.json(getSince(since));
  },
};

export default measureController;
