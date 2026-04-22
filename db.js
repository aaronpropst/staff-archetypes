const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const db = new Database(path.join(dataDir, 'archetypes.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    name       TEXT PRIMARY KEY,
    tech_lead  INTEGER NOT NULL DEFAULT 1,
    architect  INTEGER NOT NULL DEFAULT 1,
    solver     INTEGER NOT NULL DEFAULT 1,
    right_hand INTEGER NOT NULL DEFAULT 1,
    updated_at TEXT    NOT NULL DEFAULT (datetime('now'))
  )
`);

const _getAll = db.prepare('SELECT * FROM users ORDER BY name COLLATE NOCASE');
const _upsert = db.prepare(`
  INSERT INTO users (name, tech_lead, architect, solver, right_hand, updated_at)
  VALUES (@name, @techLead, @architect, @solver, @rightHand, datetime('now'))
  ON CONFLICT(name) DO UPDATE SET
    tech_lead  = excluded.tech_lead,
    architect  = excluded.architect,
    solver     = excluded.solver,
    right_hand = excluded.right_hand,
    updated_at = excluded.updated_at
`);
const _remove = db.prepare('DELETE FROM users WHERE name = ?');

module.exports = {
  getAll: () => _getAll.all(),
  upsert: (data) => _upsert.run(data),
  remove: (name) => _remove.run(name),
};
