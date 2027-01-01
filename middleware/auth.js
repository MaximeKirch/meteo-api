import crypto from 'node:crypto';

const API_KEY = process.env.API_KEY;
if (!API_KEY || API_KEY.length < 16) {
  console.error('API_KEY manquante ou trop courte (16 caracteres minimum). Arret.');
  process.exit(1);
}

const expected = crypto.createHash('sha256').update(API_KEY).digest();

export function requireApiKey(req, res, next) {
  const provided = req.get('x-api-key') ?? '';
  const providedHash = crypto.createHash('sha256').update(provided).digest();
  // timingSafeEqual exige deux buffers de meme taille : on compare les hash
  if (!crypto.timingSafeEqual(providedHash, expected)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
}
