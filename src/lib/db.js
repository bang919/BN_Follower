const Database = require('better-sqlite3');
const path = require('path');

// Initialize database
const dbPath = path.join(process.cwd(), 'kol_monitor.db');
const db = new Database(dbPath, { verbose: console.log });

// Create tables if they don't exist
const initDb = () => {
    // Table: kol_monitor_list
    db.exec(`
    CREATE TABLE IF NOT EXISTS kol_monitor_list (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      kol_id TEXT UNIQUE NOT NULL,
      kol_name TEXT,
      kol_avatar TEXT,
      portfolio_id TEXT,
      is_active INTEGER DEFAULT 1,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

    // Table: kol_orders_history
    db.exec(`
    CREATE TABLE IF NOT EXISTS kol_orders_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      kol_id TEXT,
      order_id TEXT UNIQUE,
      symbol TEXT,
      side TEXT,
      position_side TEXT,
      order_type TEXT,
      price DECIMAL(20,8),
      quantity DECIMAL(20,8),
      status TEXT,
      order_time INTEGER,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

    // Table: system_config
    db.exec(`
    CREATE TABLE IF NOT EXISTS system_config (
      key TEXT PRIMARY KEY,
      value TEXT,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

    console.log('Database initialized');
};

initDb();

module.exports = db;
