const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'mediledger.db');
const db = new sqlite3.Database(dbPath);

// Initialize database tables
db.serialize(() => {
  // Users table
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('manufacturer', 'distributor', 'pharmacy', 'consumer')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Products table
  db.run(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      batch_id TEXT UNIQUE NOT NULL,
      product_id TEXT UNIQUE NOT NULL,
      description TEXT,
      medicine_type TEXT NOT NULL,
      medicine_form TEXT NOT NULL,
      expiration_date DATE NOT NULL,
      manufacturing_date DATE NOT NULL,
      dosage TEXT,
      side_effects TEXT,
      manufacturer_id INTEGER NOT NULL,
      qr_code_path TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (manufacturer_id) REFERENCES users(id)
    )
  `);

  // Transport tracking table
  db.run(`
    CREATE TABLE IF NOT EXISTS transport_tracking (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      tracking_status TEXT NOT NULL,
      current_location TEXT,
      temperature REAL,
      humidity REAL,
      transport_conditions TEXT,
      expected_delivery_date DATE,
      updated_by INTEGER NOT NULL,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (product_id) REFERENCES products(id),
      FOREIGN KEY (updated_by) REFERENCES users(id)
    )
  `);

  // Pharmacy inventory table
  db.run(`
    CREATE TABLE IF NOT EXISTS pharmacy_inventory (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      batch_id TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Received',
      quantity INTEGER DEFAULT 0,
      received_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_by INTEGER NOT NULL,
      FOREIGN KEY (product_id) REFERENCES products(id),
      FOREIGN KEY (batch_id) REFERENCES products(batch_id),
      FOREIGN KEY (updated_by) REFERENCES users(id)
    )
  `);

  console.log('✅ Database tables initialized successfully');
});

module.exports = db;