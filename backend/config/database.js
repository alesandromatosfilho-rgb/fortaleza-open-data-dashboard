const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');

const defaultDatabasePath = path.join(__dirname, '..', 'data', 'fortaleza.db');
const configuredPath = process.env.DB_FILE
  ? path.resolve(process.cwd(), process.env.DB_FILE)
  : defaultDatabasePath;

fs.mkdirSync(path.dirname(configuredPath), { recursive: true });

const db = new DatabaseSync(configuredPath);
db.enableDefensive(true);

function initializeDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS data_points (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      year INTEGER NOT NULL,
      category TEXT NOT NULL,
      district TEXT NOT NULL,
      value REAL NOT NULL,
      description TEXT,
      lat REAL,
      lng REAL,
      source TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE INDEX IF NOT EXISTS idx_data_points_year ON data_points(year);
    CREATE INDEX IF NOT EXISTS idx_data_points_category ON data_points(category);
    CREATE INDEX IF NOT EXISTS idx_data_points_district ON data_points(district);
  `);
}

module.exports = {
  db,
  initializeDatabase,
  databasePath: configuredPath,
};
