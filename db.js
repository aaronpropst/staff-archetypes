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

// V2 migration: add _want columns if they don't exist yet
for (const col of ['tech_lead_want', 'architect_want', 'solver_want', 'right_hand_want']) {
  const exists = db.prepare(`PRAGMA table_info(users)`).all().some(r => r.name === col);
  if (!exists) db.exec(`ALTER TABLE users ADD COLUMN ${col} INTEGER NOT NULL DEFAULT 0`);
}

const _getAll = db.prepare('SELECT * FROM users ORDER BY name COLLATE NOCASE');
const _upsert = db.prepare(`
  INSERT INTO users (name, tech_lead, architect, solver, right_hand, tech_lead_want, architect_want, solver_want, right_hand_want, updated_at)
  VALUES (@name, @techLead, @architect, @solver, @rightHand, @techLeadWant, @architectWant, @solverWant, @rightHandWant, datetime('now'))
  ON CONFLICT(name) DO UPDATE SET
    tech_lead       = excluded.tech_lead,
    architect       = excluded.architect,
    solver          = excluded.solver,
    right_hand      = excluded.right_hand,
    tech_lead_want  = excluded.tech_lead_want,
    architect_want  = excluded.architect_want,
    solver_want     = excluded.solver_want,
    right_hand_want = excluded.right_hand_want,
    updated_at      = excluded.updated_at
`);
const _remove = db.prepare('DELETE FROM users WHERE name = ?');

module.exports = {
  getAll: () => _getAll.all(),
  upsert: (data) => _upsert.run(data),
  remove: (name) => _remove.run(name),
};
