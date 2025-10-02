const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs-extra');
const extractZip = require('extract-zip');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { Pool } = require('pg');

const app = express();
const PORT = 5000;
const JWT_SECRET = 'your-secret-key';

// Database setup
const db = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'hosting_platform',
  user: process.env.DB_USER || 'admin',
  password: process.env.DB_PASSWORD || 'password'
});

// Initialize tables
db.query(`
  CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )
`).catch(console.error);

db.query(`
  CREATE TABLE IF NOT EXISTS sites (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    site_name VARCHAR(100) NOT NULL,
    subdomain VARCHAR(50) UNIQUE NOT NULL,
    site_type VARCHAR(20) DEFAULT 'static',
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )
`).catch(console.error);

// Middleware
app.use(cors());
app.use(express.json());
app.use('/sites', express.static(path.join(__dirname, '../sites')));

// File upload configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, '../uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});
const upload = multer({ storage });

// Auth middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) return res.sendStatus(401);
  
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// Routes
app.post('/api/register', async (req, res) => {
  const { username, email, password } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);
  
  try {
    await db.query('INSERT INTO users (username, email, password) VALUES ($1, $2, $3)', 
      [username, email, hashedPassword]);
    res.json({ message: 'User created successfully' });
  } catch (err) {
    res.status(400).json({ error: 'User already exists' });
  }
});

app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  
  try {
    const result = await db.query('SELECT * FROM users WHERE email = $1', [email]);
    const user = result.rows[0];
    
    if (!user) return res.status(400).json({ error: 'User not found' });
    
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) return res.status(400).json({ error: 'Invalid password' });
    
    const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET);
    res.json({ token, username: user.username });
  } catch (err) {
    res.status(500).json({ error: 'Login failed' });
  }
});

app.post('/api/deploy', authenticateToken, upload.single('site'), async (req, res) => {
  try {
    const { siteName } = req.body;
    const subdomain = siteName.toLowerCase().replace(/[^a-z0-9]/g, '');
    const siteDir = path.join(__dirname, '../sites', subdomain);
    
    // Extract uploaded zip
    await extractZip(req.file.path, { dir: siteDir });
    
    // Save site info to database
    try {
      await db.query('INSERT INTO sites (user_id, site_name, subdomain) VALUES ($1, $2, $3)',
        [req.user.id, siteName, subdomain]);
      
      // Clean up uploaded file
      fs.remove(req.file.path);
      
      res.json({ 
        message: 'Site deployed successfully',
        url: `http://localhost:3001/${subdomain}`,
        subdomain 
      });
    } catch (err) {
      res.status(400).json({ error: 'Site already exists' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Deployment failed' });
  }
});

app.get('/api/sites', authenticateToken, async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM sites WHERE user_id = $1 ORDER BY created_at DESC', [req.user.id]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Database error' });
  }
});

app.listen(PORT, () => {
  console.log(`Backend server running on port ${PORT}`);
});