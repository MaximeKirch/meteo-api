import express from 'express';
import router from './routes/measure.js';
import { requireApiKey } from './middleware/auth.js';
import { purgeOlderThan } from './db.js';

const app = express();
const PORT = Number(process.env.PORT || 4321);
const RETENTION_DAYS = Number(process.env.RETENTION_DAYS || 30);

app.use(express.json({ limit: '1kb' }));

// Public : pour le healthcheck de Coolify et la page HTML (la page demande la cle)
app.get('/health', (req, res) => res.status(200).json({ status: 'ok' }));
app.use(express.static('public'));

// Tout le reste demande la cle
app.use('/measure', requireApiKey, router);

// Erreurs : toujours du JSON, jamais de stack trace
app.use((err, req, res, next) => {
  console.error(err.message);
  const status = err.status && err.status >= 400 && err.status < 500 ? err.status : 500;
  res.status(status).json({ error: status === 500 ? 'Internal error' : err.message });
});

function purge() {
  const limit = Date.now() - RETENTION_DAYS * 24 * 3600 * 1000;
  const deleted = purgeOlderThan(limit);
  if (deleted > 0) console.log(`Purge: ${deleted} lignes supprimees`);
}
purge();
setInterval(purge, 3600 * 1000);

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server is running on port ${PORT}`);
});
