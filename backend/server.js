const express = require('express');
const cors = require('cors');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const QRCode = require('qrcode');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');

const db = require('./database');
const Blockchain = require('./blockchain');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = 'mediledger_secret_key_2025';

// Initialize blockchain
const blockchain = new Blockchain();

// Middleware - CORS CONFIGURATION IS CRITICAL
app.use(cors({
  origin: ['http://localhost:3000', 'http://192.168.0.2:3000'], // ✅ Allow both localhost and network IP
  credentials: true
}));
app.use(express.json());
app.use('/qrcodes', express.static(path.join(__dirname, 'qrcodes')));

// Create QR codes directory
const qrCodesDir = path.join(__dirname, 'qrcodes');
if (!fs.existsSync(qrCodesDir)) {
  fs.mkdirSync(qrCodesDir, { recursive: true });
}

// Authentication middleware
const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid token' });
  }
};

// Helper function to generate QR code
const generateQRCode = async (batchId) => {
  const qrCodePath = path.join(qrCodesDir, `${batchId}.png`);
  const trackingUrl = `http://192.168.0.2:3000/track/${batchId}`;
  await QRCode.toFile(qrCodePath, trackingUrl);
  return `/qrcodes/${batchId}.png`;
};

// AUTHENTICATION ROUTES

// Register
app.post('/api/auth/register', async (req, res) => {
  const { username, email, password, role } = req.body;

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    db.run(
      'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)',
      [username, email, hashedPassword, role],
      function (err) {
        if (err) {
          return res.status(400).json({ error: 'User already exists' });
        }
        res.status(201).json({ message: 'User registered successfully' });
      }
    );
  } catch (error) {
    res.status(500).json({ error: 'Registration failed' });
  }
});

// Login
app.post('/api/auth/login', (req, res) => {
  const { email, password, role } = req.body;

  db.get(
    'SELECT * FROM users WHERE email = ? AND role = ?',
    [email, role],
    async (err, user) => {
      if (err || !user) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      const token = jwt.sign(
        { id: user.id, username: user.username, role: user.role },
        JWT_SECRET,
        { expiresIn: '24h' }
      );

      res.json({
        token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role
        }
      });
    }
  );
});

// MANUFACTURER ROUTES

// Add product
app.post('/api/manufacturer/products', authenticate, async (req, res) => {
  if (req.user.role !== 'manufacturer') {
    return res.status(403).json({ error: 'Unauthorized' });
  }

  const {
    name,
    product_id,
    description,
    medicine_type,
    medicine_form,
    expiration_date,
    manufacturing_date,
    dosage,
    side_effects
  } = req.body;

  const batch_id = uuidv4();

  try {
    const qr_code_path = await generateQRCode(batch_id);

    db.run(
      `INSERT INTO products (name, batch_id, product_id, description, medicine_type, 
       medicine_form, expiration_date, manufacturing_date, dosage, side_effects, 
       manufacturer_id, qr_code_path) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name,
        batch_id,
        product_id,
        description,
        medicine_type,
        medicine_form,
        expiration_date,
        manufacturing_date,
        dosage,
        side_effects,
        req.user.id,
        qr_code_path
      ],
      function (err) {
        if (err) {
          return res.status(400).json({ error: 'Failed to add product' });
        }

        // Add to blockchain
        blockchain.addTransaction({
          type: 'product_creation',
          batch_id,
          product_data: {
            name,
            product_id,
            manufacturer_id: req.user.id,
            description,
            medicine_type,
            medicine_form,
            expiration_date,
            manufacturing_date,
            dosage,
            side_effects
          }
        });

        blockchain.minePendingTransactions();

        res.status(201).json({
          message: 'Product added successfully',
          product: { id: this.lastID, batch_id, qr_code_path }
        });
      }
    );
  } catch (error) {
    res.status(500).json({ error: 'Failed to create product' });
  }
});

// Get manufacturer products
app.get('/api/manufacturer/products', authenticate, (req, res) => {
  if (req.user.role !== 'manufacturer') {
    return res.status(403).json({ error: 'Unauthorized' });
  }

  db.all(
    'SELECT * FROM products WHERE manufacturer_id = ? ORDER BY created_at DESC',
    [req.user.id],
    (err, products) => {
      if (err) {
        return res.status(500).json({ error: 'Failed to fetch products' });
      }
      res.json(products);
    }
  );
});

// DISTRIBUTOR ROUTES

// Get all products for distribution
app.get('/api/distributor/products', authenticate, (req, res) => {
  if (req.user.role !== 'distributor') {
    return res.status(403).json({ error: 'Unauthorized' });
  }

  db.all('SELECT * FROM products ORDER BY created_at DESC', [], (err, products) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch products' });
    }
    res.json(products);
  });
});

// Update tracking
app.post('/api/distributor/tracking', authenticate, (req, res) => {
  if (req.user.role !== 'distributor') {
    return res.status(403).json({ error: 'Unauthorized' });
  }

  const {
    product_id,
    tracking_status,
    current_location,
    temperature,
    humidity,
    transport_conditions,
    expected_delivery_date
  } = req.body;

  db.run(
    `INSERT INTO transport_tracking (product_id, tracking_status, current_location, 
     temperature, humidity, transport_conditions, expected_delivery_date, updated_by) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      product_id,
      tracking_status,
      current_location,
      temperature,
      humidity,
      transport_conditions,
      expected_delivery_date,
      req.user.id
    ],
    function (err) {
      if (err) {
        return res.status(500).json({ error: 'Failed to update tracking' });
      }

      // Get batch_id for blockchain
      db.get('SELECT batch_id FROM products WHERE id = ?', [product_id], (err, product) => {
        if (product) {
          blockchain.addTransaction({
            type: 'status_update',
            batch_id: product.batch_id,
            product_data: {
              product_id,
              status: tracking_status,
              current_location,
              temperature,
              humidity,
              transport_conditions,
              expected_delivery_date,
              updated_by: req.user.id
            }
          });

          blockchain.minePendingTransactions();
        }
      });

      res.json({ message: 'Tracking updated successfully' });
    }
  );
});

// PHARMACY ROUTES

// Get all products
app.get('/api/pharmacy/products', authenticate, (req, res) => {
  if (req.user.role !== 'pharmacy') {
    return res.status(403).json({ error: 'Unauthorized' });
  }

  db.all('SELECT * FROM products ORDER BY created_at DESC', [], (err, products) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch products' });
    }
    res.json(products);
  });
});

// Add to inventory
app.post('/api/pharmacy/inventory', authenticate, (req, res) => {
  if (req.user.role !== 'pharmacy') {
    return res.status(403).json({ error: 'Unauthorized' });
  }

  const { product_id, batch_id, status, quantity } = req.body;

  db.run(
    `INSERT INTO pharmacy_inventory (product_id, batch_id, status, quantity, updated_by) 
     VALUES (?, ?, ?, ?, ?)`,
    [product_id, batch_id, status, quantity || 0, req.user.id],
    function (err) {
      if (err) {
        return res.status(500).json({ error: 'Failed to add to inventory' });
      }

      // Add to blockchain
      blockchain.addTransaction({
        type: 'pharmacy_receipt',
        batch_id,
        product_data: {
          product_id,
          status,
          quantity,
          pharmacy_id: req.user.id
        }
      });

      blockchain.minePendingTransactions();

      res.json({ message: 'Added to inventory successfully' });
    }
  );
});

// Get expired/expiring products
app.get('/api/pharmacy/alerts', authenticate, (req, res) => {
  if (req.user.role !== 'pharmacy') {
    return res.status(403).json({ error: 'Unauthorized' });
  }

  const today = new Date().toISOString().split('T')[0];
  const thirtyDaysLater = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  db.all(
    `SELECT p.* FROM products p 
     INNER JOIN pharmacy_inventory pi ON p.id = pi.product_id 
     WHERE pi.updated_by = ? AND p.expiration_date BETWEEN ? AND ?`,
    [req.user.id, today, thirtyDaysLater],
    (err, products) => {
      if (err) {
        return res.status(500).json({ error: 'Failed to fetch alerts' });
      }
      res.json(products);
    }
  );
});

// CONSUMER ROUTES

// Get all products for consumers
app.get('/api/consumer/products', authenticate, (req, res) => {
  if (req.user.role !== 'consumer') {
    return res.status(403).json({ error: 'Unauthorized' });
  }

  db.all('SELECT * FROM products ORDER BY created_at DESC', [], (err, products) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch products' });
    }
    res.json(products);
  });
});

// CONSUMER/PUBLIC ROUTES

// Track product by batch_id
app.get('/api/track/:batch_id', (req, res) => {
  const { batch_id } = req.params;

  db.get('SELECT * FROM products WHERE batch_id = ?', [batch_id], (err, product) => {
    if (err || !product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Get manufacturer details
    db.get('SELECT id, username, email FROM users WHERE id = ?', [product.manufacturer_id], (err, manufacturer) => {
      // Get tracking history
      db.all(
        `SELECT tt.*, u.username as updated_by_name FROM transport_tracking tt 
         LEFT JOIN users u ON tt.updated_by = u.id 
         WHERE tt.product_id = ? ORDER BY tt.updated_at DESC`,
        [product.id],
        (err, tracking) => {
          // Get blockchain history
          const history = blockchain.getProductHistory(batch_id);

          res.json({
            product,
            manufacturer,
            tracking: tracking || [],
            blockchainHistory: history
          });
        }
      );
    });
  });
});

// BLOCKCHAIN ROUTES

// Get blockchain data
app.get('/api/blockchain/chain', (req, res) => {
  res.json({
    chain: blockchain.getChainData(),
    length: blockchain.chain.length,
    isValid: blockchain.isChainValid()
  });
});

// Verify product authenticity
app.get('/api/blockchain/verify/:batch_id', (req, res) => {
  const { batch_id } = req.params;
  const history = blockchain.getProductHistory(batch_id);

  res.json({
    isAuthentic: history.length > 0,
    transactionCount: history.length,
    history
  });
});

// UTILITY ROUTES

// Get medicine types and forms
app.get('/api/config/medicine-options', (req, res) => {
  res.json({
    types: [
      'Analgesics',
      'Antibiotics',
      'Anticonvulsants',
      'Antidepressants',
      'Antihistamines',
      'Antihypertensives',
      'Anti-inflammatories',
      'Antipyretics',
      'Antifungals',
      'Antiemetics',
      'Antacids'
    ],
    forms: [
      'Tablets',
      'Capsules',
      'Topical medicines',
      'Suppositories',
      'Inhalers',
      'Transdermal patches',
      'Sublingual medicines',
      'Injections'
    ]
  });
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'MediLedger API is running' });
});

// Start server - CRITICAL: Must bind to 0.0.0.0 for network access
app.listen(PORT, '0.0.0.0', () => {
  console.log(`✅ Backend running`);
  console.log(`➡ Local:   http://localhost:${PORT}`);
  console.log(`➡ Network: http://192.168.0.2:${PORT}`);
});
