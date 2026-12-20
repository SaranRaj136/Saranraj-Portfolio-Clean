const express = require('express');
const db = require('../db');

const router = express.Router();

// Get all public portfolio data in one call
router.get('/portfolio', (req, res) => {
  try {
    const profile = db.prepare('SELECT * FROM profile WHERE id = 1').get();
    const skills = db.prepare('SELECT * FROM skills ORDER BY id ASC').all();
    const projects = db.prepare('SELECT * FROM projects ORDER BY featured DESC, id DESC').all();
    const experience = db.prepare('SELECT * FROM experience ORDER BY id ASC').all();
    const certifications = db.prepare('SELECT * FROM certifications ORDER BY id DESC').all();

    res.json({
      profile,
      skills,
      projects,
      experience,
      certifications,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load portfolio data' });
  }
});

// Submit contact message with validation and honeypot spam protection
router.post('/contact', (req, res) => {
  try {
    const { name, email, subject, message, website } = req.body;

    // Honeypot field: bots often fill hidden 'website' field
    if (website && website.trim() !== '') {
      return res.status(200).json({ message: 'Message received.' });
    }

    if (!name || !email || !subject || !message) {
      return res.status(400).json({ error: 'All fields (name, email, subject, message) are required.' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }

    if (message.trim().length < 5) {
      return res.status(400).json({ error: 'Message must be at least 5 characters long.' });
    }

    const result = db
      .prepare('INSERT INTO messages (name, email, subject, message) VALUES (?, ?, ?, ?)')
      .run(name.trim(), email.trim(), subject.trim(), message.trim());

    res.status(201).json({
      message: 'Thank you! Your message has been sent.',
      id: result.lastInsertRowid,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to send message' });
  }
});

module.exports = router;
