const express = require('express');
const path = require('path');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

// All routes in this file require authentication
router.use(requireAuth);

// Dashboard statistics
router.get('/stats', (req, res) => {
  try {
    const totalProjects = db.prepare('SELECT COUNT(*) AS count FROM projects').get().count;
    const totalSkills = db.prepare('SELECT COUNT(*) AS count FROM skills').get().count;
    const totalCertifications = db.prepare('SELECT COUNT(*) AS count FROM certifications').get().count;
    const totalMessages = db.prepare('SELECT COUNT(*) AS count FROM messages').get().count;
    const unreadMessages = db.prepare('SELECT COUNT(*) AS count FROM messages WHERE is_read = 0').get().count;

    res.json({
      totalProjects,
      totalSkills,
      totalCertifications,
      totalMessages,
      unreadMessages,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load dashboard stats' });
  }
});

// File upload (images & PDFs)
router.post('/upload', upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }
  const ext = path.extname(req.file.filename).toLowerCase();
  const fileType = ext === '.pdf' ? 'pdf' : 'image';
  res.json({
    url: `/uploads/${req.file.filename}`,
    fileType,
    filename: req.file.originalname,
  });
});

// Update profile
router.put('/profile', (req, res) => {
  try {
    const {
      name,
      headline,
      career_objective,
      about_description,
      about_tags,
      profile_image,
      email,
      github_url,
      linkedin_url,
      twitter_url,
      resume_pdf,
    } = req.body;

    if (!name || !headline || !email) {
      return res.status(400).json({ error: 'Name, headline, and email are required.' });
    }

    db.prepare(`
      UPDATE profile
      SET name = ?, headline = ?, career_objective = ?, about_description = ?,
          about_tags = ?, profile_image = ?, email = ?, github_url = ?,
          linkedin_url = ?, twitter_url = ?, resume_pdf = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = 1
    `).run(
      name.trim(),
      headline.trim(),
      (career_objective || '').trim(),
      (about_description || '').trim(),
      (about_tags || '').trim(),
      (profile_image || '/uploads/profile.jpg').trim(),
      email.trim(),
      (github_url || '').trim(),
      (linkedin_url || '').trim(),
      (twitter_url || '').trim(),
      (resume_pdf || '').trim()
    );

    const updated = db.prepare('SELECT * FROM profile WHERE id = 1').get();
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// --- PROJECTS ---
router.post('/projects', (req, res) => {
  try {
    const {
      title,
      description,
      technologies,
      category,
      image_url,
      github_url,
      live_url,
      start_date,
      completion_date,
      status,
      featured,
    } = req.body;

    if (!title || !description) {
      return res.status(400).json({ error: 'Project title and description are required.' });
    }

    const result = db
      .prepare(`
        INSERT INTO projects (title, description, technologies, category, image_url, github_url, live_url, start_date, completion_date, status, featured)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        title.trim(),
        description.trim(),
        (technologies || '').trim(),
        (category || 'Full Stack').trim(),
        (image_url || '').trim(),
        (github_url || '').trim(),
        (live_url || '').trim(),
        (start_date || '').trim(),
        (completion_date || '').trim(),
        (status || 'Completed').trim(),
        featured ? 1 : 0
      );

    const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(project);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create project' });
  }
});

router.put('/projects/:id', (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      description,
      technologies,
      category,
      image_url,
      github_url,
      live_url,
      start_date,
      completion_date,
      status,
      featured,
    } = req.body;

    if (!title || !description) {
      return res.status(400).json({ error: 'Project title and description are required.' });
    }

    const info = db
      .prepare(`
        UPDATE projects
        SET title = ?, description = ?, technologies = ?, category = ?, image_url = ?,
            github_url = ?, live_url = ?, start_date = ?, completion_date = ?, status = ?, featured = ?
        WHERE id = ?
      `)
      .run(
        title.trim(),
        description.trim(),
        (technologies || '').trim(),
        (category || 'Full Stack').trim(),
        (image_url || '').trim(),
        (github_url || '').trim(),
        (live_url || '').trim(),
        (start_date || '').trim(),
        (completion_date || '').trim(),
        (status || 'Completed').trim(),
        featured ? 1 : 0,
        id
      );

    if (info.changes === 0) {
      return res.status(404).json({ error: 'Project not found' });
    }

    const updated = db.prepare('SELECT * FROM projects WHERE id = ?').get(id);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update project' });
  }
});

router.delete('/projects/:id', (req, res) => {
  try {
    const info = db.prepare('DELETE FROM projects WHERE id = ?').run(req.params.id);
    if (info.changes === 0) {
      return res.status(404).json({ error: 'Project not found' });
    }
    res.json({ message: 'Project deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete project' });
  }
});

// --- SKILLS ---
router.post('/skills', (req, res) => {
  try {
    const { name, category, proficiency, description } = req.body;
    if (!name) {
      return res.status(400).json({ error: 'Skill name is required.' });
    }
    const level = Math.min(100, Math.max(1, Number(proficiency) || 80));
    const result = db
      .prepare('INSERT INTO skills (name, category, proficiency, description) VALUES (?, ?, ?, ?)')
      .run(name.trim(), (category || 'Frontend').trim(), level, (description || '').trim());

    const skill = db.prepare('SELECT * FROM skills WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(skill);
  } catch (err) {
    res.status(500).json({ error: 'Failed to add skill' });
  }
});

router.put('/skills/:id', (req, res) => {
  try {
    const { name, category, proficiency, description } = req.body;
    if (!name) {
      return res.status(400).json({ error: 'Skill name is required.' });
    }
    const level = Math.min(100, Math.max(1, Number(proficiency) || 80));
    const info = db
      .prepare('UPDATE skills SET name = ?, category = ?, proficiency = ?, description = ? WHERE id = ?')
      .run(name.trim(), (category || 'Frontend').trim(), level, (description || '').trim(), req.params.id);

    if (info.changes === 0) {
      return res.status(404).json({ error: 'Skill not found' });
    }
    const updated = db.prepare('SELECT * FROM skills WHERE id = ?').get(req.params.id);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update skill' });
  }
});

router.delete('/skills/:id', (req, res) => {
  try {
    const info = db.prepare('DELETE FROM skills WHERE id = ?').run(req.params.id);
    if (info.changes === 0) {
      return res.status(404).json({ error: 'Skill not found' });
    }
    res.json({ message: 'Skill deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete skill' });
  }
});

// --- CERTIFICATIONS ---
router.post('/certifications', (req, res) => {
  try {
    const { title, issuer, issue_date, verification_url, file_url, file_type } = req.body;
    if (!title || !issuer || !issue_date) {
      return res.status(400).json({ error: 'Title, issuing organization, and issue date are required.' });
    }
    const result = db
      .prepare(`
        INSERT INTO certifications (title, issuer, issue_date, verification_url, file_url, file_type)
        VALUES (?, ?, ?, ?, ?, ?)
      `)
      .run(
        title.trim(),
        issuer.trim(),
        issue_date.trim(),
        (verification_url || '').trim(),
        (file_url || '').trim(),
        (file_type || 'image').trim()
      );

    const cert = db.prepare('SELECT * FROM certifications WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(cert);
  } catch (err) {
    res.status(500).json({ error: 'Failed to add certification' });
  }
});

router.put('/certifications/:id', (req, res) => {
  try {
    const { title, issuer, issue_date, verification_url, file_url, file_type } = req.body;
    if (!title || !issuer || !issue_date) {
      return res.status(400).json({ error: 'Title, issuing organization, and issue date are required.' });
    }
    const info = db
      .prepare(`
        UPDATE certifications
        SET title = ?, issuer = ?, issue_date = ?, verification_url = ?, file_url = ?, file_type = ?
        WHERE id = ?
      `)
      .run(
        title.trim(),
        issuer.trim(),
        issue_date.trim(),
        (verification_url || '').trim(),
        (file_url || '').trim(),
        (file_type || 'image').trim(),
        req.params.id
      );

    if (info.changes === 0) {
      return res.status(404).json({ error: 'Certification not found' });
    }
    const updated = db.prepare('SELECT * FROM certifications WHERE id = ?').get(req.params.id);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update certification' });
  }
});

router.delete('/certifications/:id', (req, res) => {
  try {
    const info = db.prepare('DELETE FROM certifications WHERE id = ?').run(req.params.id);
    if (info.changes === 0) {
      return res.status(404).json({ error: 'Certification not found' });
    }
    res.json({ message: 'Certification deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete certification' });
  }
});

// --- EXPERIENCE ---
router.post('/experience', (req, res) => {
  try {
    const { title, organization, period, type, description } = req.body;
    if (!title || !organization || !period) {
      return res.status(400).json({ error: 'Title, organization, and period are required.' });
    }
    const result = db
      .prepare('INSERT INTO experience (title, organization, period, type, description) VALUES (?, ?, ?, ?, ?)')
      .run(title.trim(), organization.trim(), period.trim(), (type || 'Experience').trim(), (description || '').trim());

    const item = db.prepare('SELECT * FROM experience WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(item);
  } catch (err) {
    res.status(500).json({ error: 'Failed to add experience' });
  }
});

router.put('/experience/:id', (req, res) => {
  try {
    const { title, organization, period, type, description } = req.body;
    if (!title || !organization || !period) {
      return res.status(400).json({ error: 'Title, organization, and period are required.' });
    }
    const info = db
      .prepare('UPDATE experience SET title = ?, organization = ?, period = ?, type = ?, description = ? WHERE id = ?')
      .run(title.trim(), organization.trim(), period.trim(), (type || 'Experience').trim(), (description || '').trim(), req.params.id);

    if (info.changes === 0) {
      return res.status(404).json({ error: 'Experience item not found' });
    }
    const updated = db.prepare('SELECT * FROM experience WHERE id = ?').get(req.params.id);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update experience' });
  }
});

router.delete('/experience/:id', (req, res) => {
  try {
    const info = db.prepare('DELETE FROM experience WHERE id = ?').run(req.params.id);
    if (info.changes === 0) {
      return res.status(404).json({ error: 'Experience item not found' });
    }
    res.json({ message: 'Experience deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete experience' });
  }
});

// --- MESSAGES ---
router.get('/messages', (req, res) => {
  try {
    const messages = db.prepare('SELECT * FROM messages ORDER BY created_at DESC').all();
    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: 'Failed to load messages' });
  }
});

router.patch('/messages/:id/read', (req, res) => {
  try {
    db.prepare('UPDATE messages SET is_read = 1 WHERE id = ?').run(req.params.id);
    res.json({ message: 'Marked as read' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update message' });
  }
});

router.delete('/messages/:id', (req, res) => {
  try {
    const info = db.prepare('DELETE FROM messages WHERE id = ?').run(req.params.id);
    if (info.changes === 0) {
      return res.status(404).json({ error: 'Message not found' });
    }
    res.json({ message: 'Message deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete message' });
  }
});

module.exports = router;
