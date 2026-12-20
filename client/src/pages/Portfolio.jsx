import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Award,
  Code2,
  Download,
  ExternalLink,
  FileText,
  Globe,
  Mail,
  Menu,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { api } from '../api';
import Hero3DCanvas from '../components/Hero3DCanvas';
import SplitHeading from '../components/SplitHeading';
import WelcomeIntro from '../components/WelcomeIntro';

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

export default function Portfolio() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [showIntro, setShowIntro] = useState(true);

  const [contact, setContact] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
    website: '',
  });
  const [sending, setSending] = useState(false);
  const [contactStatus, setContactStatus] = useState({ type: '', text: '' });

  useEffect(() => {
    api
      .getPortfolio()
      .then((res) => {
        setData(res);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    setContactStatus({ type: '', text: '' });
    try {
      const res = await api.sendContact(contact);
      setContactStatus({ type: 'success', text: res.message });
      setContact({ name: '', email: '', subject: '', message: '', website: '' });
    } catch (err) {
      setContactStatus({ type: 'error', text: err.message });
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', color: '#94a3b8' }}>
        Initializing 3D Portfolio...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24 }}>
        <div className="alert alert-error">Failed to load portfolio: {error}</div>
      </div>
    );
  }

  const { profile, skills, projects, experience, certifications } = data;
  const categories = ['All', ...new Set(projects.map((p) => p.category).filter(Boolean))];
  const filteredProjects =
    selectedCategory === 'All'
      ? projects
      : projects.filter((p) => p.category === selectedCategory);

  const aboutTags = (profile?.about_tags || '')
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);

  return (
    <div>
      {showIntro && <WelcomeIntro onComplete={() => setShowIntro(false)} />}
      {/* Navigation */}
      <header className="navbar">
        <div className="navbar-inner">
          <a href="#home" className="brand">
            SR<span className="brand-dot" />
          </a>

          <nav className={`nav-links ${menuOpen ? 'open' : ''}`} onClick={() => setMenuOpen(false)}>
            <a href="#home">Home</a>
            <a href="#about">About</a>
            <a href="#skills">Skills</a>
            <a href="#projects">Projects</a>
            <a href="#experience">Experience</a>
            <a href="#certifications">Certifications</a>
            <a href="#resume">Resume</a>
            <a href="#contact">Contact</a>
          </nav>

          <div className="nav-actions">
            <a href="#contact" className="btn btn-primary btn-sm">
              Let&apos;s Talk <ArrowUpRight size={15} />
            </a>
            <button
              className="menu-toggle"
              aria-label="Toggle menu"
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      {/* 1. 3D Hero Section */}
      <section className="hero" id="home">
        <Hero3DCanvas />
        <div className="container hero-grid">
          <motion.div
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="eyebrow">
              <span className="eyebrow-dot" /> Interactive 3D Developer Portfolio
            </div>
            <SplitHeading
              as="h1"
              text="Hi, I'm "
              highlight={profile?.name || 'Saranraj S'}
              immediate
            />
            <p className="hero-headline">{profile?.headline}</p>
            <p className="hero-objective">
              Building Digital Experiences Through Code and Creativity. {profile?.career_objective}
            </p>

            <div className="hero-cta">
              <a href="#projects" className="btn btn-primary">
                <Sparkles size={17} /> Explore My Work <ArrowUpRight size={17} />
              </a>
              <a href={profile?.resume_pdf || '#resume'} className="btn btn-outline" download={Boolean(profile?.resume_pdf)}>
                <Download size={17} /> Download Resume
              </a>
            </div>

            <div className="hero-stats">
              <div className="hero-stat">
                <strong>{projects.length}+</strong>
                <span>Projects Built</span>
              </div>
              <div className="hero-stat">
                <strong>{skills.length}+</strong>
                <span>Core Skills</span>
              </div>
              <div className="hero-stat">
                <strong>{certifications.length}</strong>
                <span>Certifications</span>
              </div>
            </div>
          </motion.div>

          <motion.div
            className="hero-image-wrap"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.15 }}
          >
            <div className="hero-image-glow" />
            <div className="hero-image-card">
              <img
                src={profile?.profile_image || '/uploads/profile.jpg'}
                alt={profile?.name || 'Saranraj S'}
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. About Me */}
      <section className="section" id="about">
        <motion.div
          className="container about-grid"
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
        >
          <div>
            <p className="section-kicker">01 / ABOUT ME</p>
            <SplitHeading as="h2" className="section-title" text="Curious mind. " highlight="Builder's heart." />
          </div>
          <div className="glass-card" style={{ padding: 30 }}>
            <div className="about-copy">
              <p>{profile?.about_description}</p>
              <div className="tag-list">
                {aboutTags.map((tag) => (
                  <span key={tag} className="tag">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* 3. Skills */}
      <section className="section" id="skills">
        <div className="container">
          <motion.div
            className="section-header"
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
          >
            <p className="section-kicker">02 / SKILLS</p>
            <SplitHeading as="h2" className="section-title" text="Tools & " highlight="Technologies" />
            <p className="section-subtitle">
              Core languages, frameworks, and databases I use to engineer modern software.
            </p>
          </motion.div>

          <div className="skills-grid">
            {skills.map((skill, idx) => (
              <motion.article
                key={skill.id}
                className="glass-card skill-card"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: idx * 0.06 }}
              >
                <div className="skill-top">
                  <span className="skill-category">{skill.category}</span>
                  <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#f8fafc' }}>
                    {skill.proficiency}%
                  </span>
                </div>
                <h3>{skill.name}</h3>
                {skill.description && <p>{skill.description}</p>}
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${skill.proficiency}%` }} />
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Projects */}
      <section className="section" id="projects">
        <div className="container">
          <motion.div
            className="section-header"
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
          >
            <p className="section-kicker">03 / PROJECTS</p>
            <SplitHeading as="h2" className="section-title" text="Selected " highlight="Work" />
            <p className="section-subtitle">
              Real-world applications where I applied programming, databases, and web architecture.
            </p>
          </motion.div>

          <div className="filter-bar">
            {categories.map((cat) => (
              <button
                key={cat}
                className={`filter-btn ${selectedCategory === cat ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="projects-grid">
            {filteredProjects.map((project, idx) => {
              const techs = (project.technologies || '')
                .split(',')
                .map((t) => t.trim())
                .filter(Boolean);
              const isFeatured = project.featured === 1 && idx === 0;
              return (
                <motion.article
                  key={project.id}
                  className={`glass-card project-card ${isFeatured ? 'featured-card' : ''}`}
                  initial={{ opacity: 0, y: 26 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.5, delay: idx * 0.08 }}
                >
                  <div className="project-thumb">
                    {project.image_url ? (
                      <img src={project.image_url} alt={project.title} loading="lazy" />
                    ) : (
                      <div className="project-placeholder">{project.title.slice(0, 2).toUpperCase()}</div>
                    )}
                    {project.featured === 1 && <span className="featured-badge">Featured</span>}
                  </div>
                  <div className="project-body">
                    <div className="project-meta">
                      <span>{project.category}</span>
                      <span>{project.status}</span>
                    </div>
                    <h3>{project.title}</h3>
                    <p>{project.description}</p>
                    <div className="tag-list">
                      {techs.map((t) => (
                        <span key={t} className="tag">
                          {t}
                        </span>
                      ))}
                    </div>
                    <div className="project-links">
                      {project.github_url && (
                        <a
                          href={project.github_url}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-outline btn-sm"
                        >
                          <Code2 size={14} /> GitHub
                        </a>
                      )}
                      {project.live_url && (
                        <a
                          href={project.live_url}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-primary btn-sm"
                        >
                          <ExternalLink size={14} /> Live Demo
                        </a>
                      )}
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Experience */}
      <section className="section" id="experience">
        <div className="container">
          <motion.div
            className="section-header"
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
          >
            <p className="section-kicker">04 / EXPERIENCE & EDUCATION</p>
            <SplitHeading as="h2" className="section-title" text="My " highlight="Journey" />
          </motion.div>

          <div className="timeline">
            {experience.map((item, idx) => (
              <motion.div
                key={item.id}
                className="glass-card timeline-card"
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
              >
                <div>
                  <div className="timeline-period">{item.period}</div>
                  <span className="timeline-type">{item.type}</span>
                </div>
                <div>
                  <h3>{item.title}</h3>
                  <div className="timeline-org">{item.organization}</div>
                  <p>{item.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Certifications */}
      <section className="section" id="certifications">
        <div className="container">
          <motion.div
            className="section-header"
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
          >
            <p className="section-kicker">05 / CERTIFICATIONS</p>
            <SplitHeading as="h2" className="section-title" text="Credentials & " highlight="Certificates" />
          </motion.div>

          {certifications.length === 0 ? (
            <div className="glass-card" style={{ padding: 24, color: '#94a3b8' }}>
              Certifications will appear here once added from the admin dashboard.
            </div>
          ) : (
            <div className="certs-grid">
              {certifications.map((cert, idx) => (
                <motion.article
                  key={cert.id}
                  className="glass-card cert-card"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.06 }}
                >
                  {cert.file_url && (
                    <div className="cert-preview">
                      {cert.file_type === 'pdf' ? (
                        <a href={cert.file_url} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">
                          <FileText size={16} /> View Certificate PDF
                        </a>
                      ) : (
                        <img src={cert.file_url} alt={cert.title} loading="lazy" />
                      )}
                    </div>
                  )}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                    <Award size={18} color="#ec4899" />
                    <h3 style={{ fontSize: '1.08rem' }}>{cert.title}</h3>
                  </div>
                  <p style={{ fontSize: '0.88rem', color: '#94a3b8' }}>
                    {cert.issuer} • {cert.issue_date}
                  </p>
                  {cert.verification_url && (
                    <a
                      href={cert.verification_url}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-outline btn-sm"
                      style={{ alignSelf: 'flex-start', marginTop: 6 }}
                    >
                      Verify Credential <ExternalLink size={13} />
                    </a>
                  )}
                </motion.article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 7. Resume */}
      <section className="section" id="resume">
        <motion.div
          className="container glass-card"
          style={{
            padding: 36,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 24,
          }}
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
        >
          <div>
            <p className="section-kicker">06 / RESUME</p>
            <SplitHeading as="h2" className="section-title" text="Download My " highlight="Resume" />
            <p className="section-subtitle">
              Get a complete overview of my education, technical skills, and projects.
            </p>
          </div>
          {profile?.resume_pdf ? (
            <a
              href={profile.resume_pdf}
              target="_blank"
              rel="noreferrer"
              download
              className="btn btn-primary"
            >
              <Download size={18} /> Download Resume PDF
            </a>
          ) : (
            <a href="#contact" className="btn btn-outline">
              Request Resume via Email
            </a>
          )}
        </motion.div>
      </section>

      {/* 8. Contact */}
      <section className="section" id="contact">
        <div className="container">
          <div className="contact-grid">
            <motion.div
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
            >
              <p className="section-kicker">07 / CONTACT</p>
              <SplitHeading as="h2" className="section-title" text="HAVE AN IDEA? " highlight="LET'S BUILD IT TOGETHER." />
              <p className="section-subtitle" style={{ marginBottom: 28 }}>
                Have a project in mind, an interesting idea, or just want to connect? Let&apos;s turn your ideas into something amazing.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {profile?.email && (
                  <a href={`mailto:${profile.email}`} className="glass-card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 14 }}>
                    <Mail size={20} color="#ff1744" />
                    <div>
                      <div style={{ fontSize: '0.75rem', color: '#b0b0b0', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Email</div>
                      <div style={{ fontWeight: 600 }}>{profile.email}</div>
                    </div>
                  </a>
                )}
                {profile?.github_url && (
                  <a href={profile.github_url} target="_blank" rel="noreferrer" className="glass-card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 14 }}>
                    <Code2 size={20} color="#ff1744" />
                    <div>
                      <div style={{ fontSize: '0.75rem', color: '#b0b0b0', textTransform: 'uppercase', letterSpacing: '0.08em' }}>GitHub</div>
                      <div style={{ fontWeight: 600 }}>View Repositories</div>
                    </div>
                  </a>
                )}
                {profile?.linkedin_url && (
                  <a href={profile.linkedin_url} target="_blank" rel="noreferrer" className="glass-card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 14 }}>
                    <Globe size={20} color="#ff1744" />
                    <div>
                      <div style={{ fontSize: '0.75rem', color: '#b0b0b0', textTransform: 'uppercase', letterSpacing: '0.08em' }}>LinkedIn</div>
                      <div style={{ fontWeight: 600 }}>Connect on LinkedIn</div>
                    </div>
                  </a>
                )}
              </div>
            </motion.div>

            <motion.form
              className="glass-card contact-form"
              onSubmit={handleContactSubmit}
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
            >
              {contactStatus.text && (
                <div className={`alert ${contactStatus.type === 'success' ? 'alert-success' : 'alert-error'}`}>
                  {contactStatus.text}
                </div>
              )}

              <input
                type="text"
                name="website"
                value={contact.website}
                onChange={(e) => setContact({ ...contact, website: e.target.value })}
                style={{ display: 'none' }}
                tabIndex={-1}
                autoComplete="off"
              />

              <div className="form-grid-2">
                <div className="form-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    value={contact.name}
                    onChange={(e) => setContact({ ...contact, name: e.target.value })}
                    placeholder="Your full name"
                  />
                </div>
                <div className="form-group">
                  <label>Email Address</label>
                  <input
                    type="email"
                    className="form-control"
                    required
                    value={contact.email}
                    onChange={(e) => setContact({ ...contact, email: e.target.value })}
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Subject</label>
                <input
                  type="text"
                  className="form-control"
                  required
                  value={contact.subject}
                  onChange={(e) => setContact({ ...contact, subject: e.target.value })}
                  placeholder="Project inquiry / Opportunity"
                />
              </div>

              <div className="form-group">
                <label>Your Message</label>
                <textarea
                  className="form-control"
                  required
                  value={contact.message}
                  onChange={(e) => setContact({ ...contact, message: e.target.value })}
                  placeholder="Tell me about your project..."
                />
              </div>

              <button type="submit" className="btn btn-primary" disabled={sending}>
                <Send size={16} /> {sending ? 'Sending...' : 'SEND MESSAGE'} <ArrowUpRight size={16} />
              </button>
            </motion.form>
          </div>

          <motion.div
            className="glass-card"
            style={{ marginTop: 48, padding: '36px 28px', textAlign: 'center' }}
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
          >
            <h3 style={{ fontSize: 'clamp(1.3rem, 2.8vw, 2rem)', marginBottom: 18, letterSpacing: '0.04em' }}>
              LET&apos;S CREATE SOMETHING <span className="gradient-text">EXTRAORDINARY.</span>
            </h3>
            <a href={`mailto:${profile?.email || 'saranraj@example.com'}`} className="btn btn-primary">
              GET IN TOUCH <ArrowUpRight size={17} />
            </a>
          </motion.div>
        </div>
      </section>

      <footer className="footer">
        <div className="container footer-inner">
          <div>
            <strong style={{ color: '#ffffff', letterSpacing: '0.04em' }}>SARANRAJ S</strong>
            <span style={{ marginLeft: 12 }}>© {new Date().getFullYear()} All rights reserved.</span>
          </div>
          <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', alignItems: 'center' }}>
            <a href="#home">Home</a>
            <a href="#projects">Projects</a>
            <a href="#contact">Contact</a>
            {profile?.github_url && (
              <a href={profile.github_url} target="_blank" rel="noreferrer">GitHub</a>
            )}
            {profile?.linkedin_url && (
              <a href={profile.linkedin_url} target="_blank" rel="noreferrer">LinkedIn</a>
            )}
            <Link to="/admin/login">Admin</Link>
            <a href="#home" className="btn btn-outline btn-sm">Back to Top ↑</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
