 const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const dataDir = process.env.DATA_DIR || path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'portfolio.db');
const db = new Database(dbPath);
db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    name TEXT NOT NULL DEFAULT 'Saranraj S',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS profile (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    name TEXT NOT NULL,
    headline TEXT NOT NULL,
    career_objective TEXT NOT NULL,
    about_description TEXT NOT NULL,
    about_tags TEXT NOT NULL DEFAULT 'Problem Solver,Fast Learner,Team Player,Tech Enthusiast',
    profile_image TEXT DEFAULT '/uploads/profile.jpg',
    email TEXT NOT NULL,
    github_url TEXT DEFAULT '',
    linkedin_url TEXT DEFAULT '',
    twitter_url TEXT DEFAULT '',
    resume_pdf TEXT DEFAULT '',
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS skills (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'Frontend',
    proficiency INTEGER NOT NULL DEFAULT 80,
    description TEXT DEFAULT '',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    technologies TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'Full Stack',
    image_url TEXT DEFAULT '',
    github_url TEXT DEFAULT '',
    live_url TEXT DEFAULT '',
    start_date TEXT DEFAULT '',
    completion_date TEXT DEFAULT '',
    status TEXT NOT NULL DEFAULT 'Completed',
    featured INTEGER NOT NULL DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS experience (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    organization TEXT NOT NULL,
    period TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'Education',
    description TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS certifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    issuer TEXT NOT NULL,
    issue_date TEXT NOT NULL,
    verification_url TEXT DEFAULT '',
    file_url TEXT DEFAULT '',
    file_type TEXT DEFAULT 'image',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    subject TEXT NOT NULL,
    message TEXT NOT NULL,
    is_read INTEGER NOT NULL DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// Seed initial profile if empty
const profileCount = db.prepare('SELECT COUNT(*) AS count FROM profile').get().count;
if (profileCount === 0) {
  db.prepare(`
    INSERT INTO profile (id, name, headline, career_objective, about_description, about_tags, profile_image, email, github_url, linkedin_url)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    1,
    'Saranraj S',
    'Full Stack Developer | Software Developer | Web Developer',
    'To become a highly skilled Software Engineer and build impactful software solutions.',
    "I'm a Computer Science Engineering student at Erode Sengunthar Engineering College, currently focused on strengthening my development skills and preparing for the software industry. I enjoy turning ideas into practical projects using Java and modern web technologies, and I'm looking for opportunities to build products that solve real problems.",
    'Problem Solver,Fast Learner,Team Player,Tech Enthusiast',
    '/uploads/profile.jpg',
    'saranraj@example.com',
    'https://github.com/SaranRaj136/PROJECT-2',
    'https://www.linkedin.com/'
  );
}

// Seed initial skills if empty
const skillsCount = db.prepare('SELECT COUNT(*) AS count FROM skills').get().count;
if (skillsCount === 0) {
  const insertSkill = db.prepare('INSERT INTO skills (name, category, proficiency, description) VALUES (?, ?, ?, ?)');
  insertSkill.run('HTML', 'Frontend', 92, 'Semantic markup, accessibility, and modern web structure.');
  insertSkill.run('CSS', 'Frontend', 90, 'Responsive layouts, Flexbox, Grid, and modern UI styling.');
  insertSkill.run('Java', 'Backend', 82, 'Object-oriented programming, logic, and application development.');
  insertSkill.run('JavaScript', 'Frontend', 78, 'Interactive web experiences and dynamic front-end behavior.');
  insertSkill.run('MySQL', 'Database', 80, 'Database design, queries, and application data management.');
  insertSkill.run('Web Development', 'Full Stack', 85, 'End-to-end web application architecture and deployment.');
}

// Seed initial projects if empty
const projectsCount = db.prepare('SELECT COUNT(*) AS count FROM projects').get().count;
if (projectsCount === 0) {
  const insertProject = db.prepare(`
    INSERT INTO projects (title, description, technologies, category, image_url, github_url, live_url, start_date, completion_date, status, featured)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertProject.run(
    'Attendance Management System',
    'A web-based attendance system designed around a three-tier architecture with client, servlet, and database layers for efficient student attendance tracking.',
    'Java,Servlets,JDBC,MySQL',
    'Full Stack',
    '',
    'https://github.com/SaranRaj136/PROJECT-2',
    '',
    '2025-01',
    '2025-04',
    'Completed',
    1
  );
  insertProject.run(
    'Whisperwall',
    'An anonymous campus confession platform concept focused on creating a simple, clean space for students to share thoughts.',
    'HTML,CSS,JavaScript',
    'Web Development',
    '',
    'https://github.com/SaranRaj136/PROJECT-2',
    '',
    '2025-06',
    '2025-08',
    'Completed',
    1
  );
}

// Seed initial experience/education if empty
const expCount = db.prepare('SELECT COUNT(*) AS count FROM experience').get().count;
if (expCount === 0) {
  const insertExp = db.prepare('INSERT INTO experience (title, organization, period, type, description) VALUES (?, ?, ?, ?, ?)');
  insertExp.run(
    'B.E. Computer Science Engineering',
    'Erode Sengunthar Engineering College',
    '2024 - 2028',
    'Education',
    'Pursuing Bachelor of Engineering in Computer Science. Focusing on data structures, algorithms, Java, databases, and full-stack web development.'
  );
  insertExp.run(
    'Software Development & Web Development',
    'Independent & Academic Projects',
    'Present',
    'Experience',
    'Building full-stack web applications, strengthening problem-solving skills, and preparing for software engineering roles.'
  );
}

module.exports = db;
