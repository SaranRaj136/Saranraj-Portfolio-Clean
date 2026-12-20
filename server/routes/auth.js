const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

// Check if initial admin setup is needed
router.get('/status', (req, res) => {
  const adminCount = db.prepare('SELECT COUNT(*) AS count FROM admins').get().count;
  const token = req.cookies?.admin_token;
  let authenticated = false;
  let admin = null;

  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      authenticated = true;
      admin = { id: decoded.id, email: decoded.email, name: decoded.name };
    } catch {
      authenticated = false;
    }
  }

  res.json({
    needsSetup: adminCount === 0,
    authenticated,
    admin,
  });
});

// Initial admin setup (only allowed when 0 admins exist)
router.post('/setup', async (req, res) => {
  try {
    const adminCount = db.prepare('SELECT COUNT(*) AS count FROM admins').get().count;
    if (adminCount > 0) {
      return res.status(403).json({ error: 'Admin account already exists. Please log in.' });
    }

    const { email, password, name } = req.body;
    if (!email || !password || password.length < 6) {
      return res.status(400).json({ error: 'Valid email and password (min 6 chars) are required.' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const result = db
      .prepare('INSERT INTO admins (email, password_hash, name) VALUES (?, ?, ?)')
      .run(email.trim().toLowerCase(), passwordHash, (name || 'Saranraj S').trim());

    const token = jwt.sign(
      { id: result.lastInsertRowid, email: email.trim().toLowerCase(), name: (name || 'Saranraj S').trim() },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.cookie('admin_token', token, COOKIE_OPTIONS);
    res.status(201).json({
      message: 'Admin account created successfully',
      admin: { id: result.lastInsertRowid, email: email.trim().toLowerCase(), name: (name || 'Saranraj S').trim() },
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create admin account' });
  }
});

// Admin login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const admin = db.prepare('SELECT * FROM admins WHERE email = ?').get(email.trim().toLowerCase());
    if (!admin) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const valid = await bcrypt.compare(password, admin.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = jwt.sign(
      { id: admin.id, email: admin.email, name: admin.name },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.cookie('admin_token', token, COOKIE_OPTIONS);
    res.json({
      message: 'Logged in successfully',
      admin: { id: admin.id, email: admin.email, name: admin.name },
    });
  } catch (err) {
    res.status(500).json({ error: 'Login failed' });
  }
});

// Admin logout
router.post('/logout', (req, res) => {
  res.clearCookie('admin_token', { httpOnly: true, sameSite: 'lax' });
  res.json({ message: 'Logged out successfully' });
});

// Get current admin
router.get('/me', requireAuth, (req, res) => {
  res.json({ admin: req.admin });
});

module.exports = router;
