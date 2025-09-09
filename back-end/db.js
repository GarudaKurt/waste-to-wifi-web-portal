import Database from 'better-sqlite3';
const db = new Database('tokens.db');

// Tokens table
db.prepare(`
  CREATE TABLE IF NOT EXISTS tokens (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    token TEXT UNIQUE,
    expires INTEGER,
    usedBy TEXT
  )
`).run();

// Whitelist table
db.prepare(`
  CREATE TABLE IF NOT EXISTS whitelist (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    identifier TEXT UNIQUE,
    allowedAt INTEGER
  )
`).run();

export default db;
