import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';

const DB_PATH = process.env.DB_PATH || './data/meteo.db';
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

const db = new DatabaseSync(DB_PATH);

db.exec(`
  PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS measurements (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    created_at  INTEGER NOT NULL,  -- millisecondes depuis 1970 (UTC)
    temperature REAL    NOT NULL,
    humidity    REAL    NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_measurements_created_at
    ON measurements (created_at);
`);

const insertStmt = db.prepare(
  'INSERT INTO measurements (created_at, temperature, humidity) VALUES (?, ?, ?)'
);
const latestStmt = db.prepare(
  'SELECT created_at, temperature, humidity FROM measurements ORDER BY created_at DESC LIMIT 1'
);
const sinceStmt = db.prepare(
  'SELECT created_at, temperature, humidity FROM measurements WHERE created_at >= ? ORDER BY created_at ASC'
);
const purgeStmt = db.prepare('DELETE FROM measurements WHERE created_at < ?');

export function insertMeasurement(createdAt, temperature, humidity) {
  insertStmt.run(createdAt, temperature, humidity);
}
export function getLatest() {
  return latestStmt.get();
}
export function getSince(timestampMs) {
  return sinceStmt.all(timestampMs);
}
export function purgeOlderThan(timestampMs) {
  return purgeStmt.run(timestampMs).changes;
}
