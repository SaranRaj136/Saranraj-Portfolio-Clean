import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Award,
  Briefcase,
  Code2,
  ExternalLink,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Mail,
  Pencil,
  Plus,
  Trash2,
  User,
} from 'lucide-react';
import { api } from '../api';

const EMPTY_PROJECT = {
  title: '',
  description: '',
  technologies: '',
  category: 'Full Stack',
  image_url: '',
  github_url: '',
  live_url: '',
  start_date: '',
  completion_date: '',
  status: 'Completed',
  featured: false,
};

const EMPTY_SKILL = {
  name: '',
  category: 'Frontend',
  proficiency: 80,
  description: '',
};

const EMPTY_CERT = {
  title: '',
  issuer: '',
  issue_date: '',
  verification_url: '',
  file_url: '',
  file_type: 'image',
};

const EMPTY_EXP = {
  title: '',
  organization: '',
  period: '',
  type: 'Experience',
  description: '',
};

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [authChecked, setAuthChecked] = useState(false);
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState({
    totalProjects: 0,
    totalSkills: 0,
    totalCertifications: 0,
    totalMessages: 0,
  });

  const [portfolio, setPortfolio] = useState({
    profile: {},
    projects: [],
    skills: [],
    certifications: [],
    experience: [],
  });
  const [messages, setMessages] = useState([]);
  const [notice, setNotice] = useState({ type: '', text: '' });
  const [uploading, setUploading] = useState(false);

  // Forms & editing state
  const [projectForm, setProjectForm] = useState(EMPTY_PROJECT);
  const [editingProjectId, setEditingProjectId] = useState(null);

  const [skillForm, setSkillForm] = useState(EMPTY_SKILL);
  const [editingSkillId, setEditingSkillId] = useState(null);

  const [certForm, setCertForm] = useState(EMPTY_CERT);
  const [editingCertId, setEditingCertId] = useState(null);

  const [expForm, setExpForm] = useState(EMPTY_EXP);
  const [editingExpId, setEditingExpId] = useState(null);

  const [profileForm, setProfileForm] = useState({});

  const showNotice = (type, text) => {
    setNotice({ type, text });
    setTimeout(() => setNotice({ type: '', text: '' }), 4000);
  };

  const loadAll = async () => {
    try {
      const [s, p, m] = await Promise.all([
        api.getStats(),
        api.getPortfolio(),
        api.getMessages(),
      ]);
      setStats(s);
      setPortfolio(p);
      setProfileForm(p.profile || {});
      setMessages(m);
    } catch (err) {
      showNotice('error', err.message);
    }
  };

  useEffect(() => {
    api
      .getAuthStatus()
      .then((res) => {
        if (!res.authenticated) {
          navigate('/admin/login', { replace: true });
          return;
        }
        setAuthChecked(true);
        loadAll();
      })
      .catch(() => navigate('/admin/login', { replace: true }));
  }, [navigate]);

  const handleLogout = async () => {
    await api.logout();
    navigate('/admin/login', { replace: true });
  };

  const handleFileUpload = async (file, onSuccess) => {
    if (!file) return;
    setUploading(true);
    try {
      const res = await api.uploadFile(file);
      onSuccess(res);
      showNotice('success', 'File uploaded successfully');
    } catch (err) {
      showNotice('error', err.message);
    } finally {
      setUploading(false);
    }
  };

  // --- PROJECT HANDLERS ---
  const saveProject = async (e) => {
    e.preventDefault();
    try {
      if (editingProjectId) {
        await api.updateProject(editingProjectId, projectForm);
        showNotice('success', 'Project updated');
      } else {
        await api.createProject(projectForm);
        showNotice('success', 'Project added');
      }
      setProjectForm(EMPTY_PROJECT);
      setEditingProjectId(null);
      loadAll();
    } catch (err) {
      showNotice('error', err.message);
    }
  };

  const deleteProject = async (id) => {
    if (!confirm('Delete this project?')) return;
    try {
      await api.deleteProject(id);
      showNotice('success', 'Project deleted');
      loadAll();
    } catch (err) {
      showNotice('error', err.message);
    }
  };

  // --- SKILL HANDLERS ---
  const saveSkill = async (e) => {
    e.preventDefault();
    try {
      if (editingSkillId) {
        await api.updateSkill(editingSkillId, skillForm);
        showNotice('success', 'Skill updated');
      } else {
        await api.createSkill(skillForm);
        showNotice('success', 'Skill added');
      }
      setSkillForm(EMPTY_SKILL);
      setEditingSkillId(null);
      loadAll();
    } catch (err) {
      showNotice('error', err.message);
    }
  };

  const deleteSkill = async (id) => {
    if (!confirm('Delete this skill?')) return;
    try {
      await api.deleteSkill(id);
      showNotice('success', 'Skill deleted');
      loadAll();
    } catch (err) {
      showNotice('error', err.message);
    }
  };

  // --- CERTIFICATION HANDLERS ---
  const saveCert = async (e) => {
    e.preventDefault();
    try {
      if (editingCertId) {
        await api.updateCertification(editingCertId, certForm);
        showNotice('success', 'Certification updated');
      } else {
        await api.createCertification(certForm);
        showNotice('success', 'Certification added');
      }
      setCertForm(EMPTY_CERT);
      setEditingCertId(null);
      loadAll();
    } catch (err) {
      showNotice('error', err.message);
    }
  };

  const deleteCert = async (id) => {
    if (!confirm('Delete this certification?')) return;
    try {
      await api.deleteCertification(id);
      showNotice('success', 'Certification deleted');
      loadAll();
    } catch (err) {
      showNotice('error', err.message);
    }
  };

  // --- EXPERIENCE HANDLERS ---
  const saveExp = async (e) => {
    e.preventDefault();
    try {
      if (editingExpId) {
        await api.updateExperience(editingExpId, expForm);
        showNotice('success', 'Experience updated');
      } else {
        await api.createExperience(expForm);
        showNotice('success', 'Experience added');
      }
      setExpForm(EMPTY_EXP);
      setEditingExpId(null);
      loadAll();
    } catch (err) {
      showNotice('error', err.message);
    }
  };

  const deleteExp = async (id) => {
    if (!confirm('Delete this experience entry?')) return;
    try {
      await api.deleteExperience(id);
      showNotice('success', 'Experience deleted');
      loadAll();
    } catch (err) {
      showNotice('error', err.message);
    }
  };

  // --- PROFILE HANDLER ---
  const saveProfile = async (e) => {
    e.preventDefault();
    try {
      await api.updateProfile(profileForm);
      showNotice('success', 'Profile updated');
      loadAll();
    } catch (err) {
      showNotice('error', err.message);
    }
  };

  // --- MESSAGE HANDLERS ---
  const deleteMessage = async (id) => {
    if (!confirm('Delete this message?')) return;
    try {
      await api.deleteMessage(id);
      showNotice('success', 'Message deleted');
      loadAll();
    } catch (err) {
      showNotice('error', err.message);
    }
  };

  if (!authChecked) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', color: '#71717a' }}>
        Verifying session...
      </div>
    );
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div style={{ padding: '0 10px 16px', borderBottom: '1px solid #e4e4e7', marginBottom: 8 }}>
          <div className="brand">
            SR<span className="brand-dot" />
          </div>
          <span style={{ fontSize: '0.76rem', color: '#71717a' }}>Admin Dashboard</span>
        </div>

        <button className={`admin-nav-btn ${tab === 'overview' ? 'active' : ''}`} onClick={() => setTab('overview')}>
          <LayoutDashboard size={17} /> Overview
        </button>
        <button className={`admin-nav-btn ${tab === 'projects' ? 'active' : ''}`} onClick={() => setTab('projects')}>
          <FolderKanban size={17} /> Manage Projects
        </button>
        <button className={`admin-nav-btn ${tab === 'skills' ? 'active' : ''}`} onClick={() => setTab('skills')}>
          <Code2 size={17} /> Manage Skills
        </button>
        <button className={`admin-nav-btn ${tab === 'certs' ? 'active' : ''}`} onClick={() => setTab('certs')}>
          <Award size={17} /> Certifications
        </button>
        <button className={`admin-nav-btn ${tab === 'experience' ? 'active' : ''}`} onClick={() => setTab('experience')}>
          <Briefcase size={17} /> Experience
        </button>
        <button className={`admin-nav-btn ${tab === 'profile' ? 'active' : ''}`} onClick={() => setTab('profile')}>
          <User size={17} /> Manage Profile
        </button>
        <button className={`admin-nav-btn ${tab === 'messages' ? 'active' : ''}`} onClick={() => setTab('messages')}>
          <Mail size={17} /> Messages ({stats.totalMessages})
        </button>

        <div style={{ marginTop: 'auto', paddingTop: 16, borderTop: '1px solid #e4e4e7', display: 'flex', flexDirection: 'column', gap: 6 }}>
          <Link to="/" className="admin-nav-btn">
            <ExternalLink size={17} /> View Portfolio
          </Link>
          <button className="admin-nav-btn" onClick={handleLogout} style={{ color: '#dc2626' }}>
            <LogOut size={17} /> Logout
          </button>
        </div>
      </aside>

      <main className="admin-main">
        {notice.text && (
          <div className={`alert ${notice.type === 'success' ? 'alert-success' : 'alert-error'}`} style={{ marginBottom: 20 }}>
            {notice.text}
          </div>
        )}

        {/* OVERVIEW */}
        {tab === 'overview' && (
          <div>
            <h1 style={{ fontSize: '1.8rem', marginBottom: 20 }}>Dashboard Overview</h1>
            <div className="stats-grid">
              <div className="glass-card stat-card">
                <span>Total Projects</span>
                <strong>{stats.totalProjects}</strong>
              </div>
              <div className="glass-card stat-card">
                <span>Total Skills</span>
                <strong>{stats.totalSkills}</strong>
              </div>
              <div className="glass-card stat-card">
                <span>Total Certifications</span>
                <strong>{stats.totalCertifications}</strong>
              </div>
              <div className="glass-card stat-card">
                <span>Total Messages</span>
                <strong>{stats.totalMessages}</strong>
              </div>
            </div>

            <div className="glass-card admin-card">
              <h2 style={{ fontSize: '1.15rem', marginBottom: 14 }}>Portfolio Distribution</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {[
                  { label: 'Projects', count: stats.totalProjects, color: 'linear-gradient(90deg, #8b5cf6, #ec4899)' },
                  { label: 'Skills', count: stats.totalSkills, color: 'linear-gradient(90deg, #3b82f6, #8b5cf6)' },
                  { label: 'Certifications', count: stats.totalCertifications, color: 'linear-gradient(90deg, #ec4899, #f97316)' },
                  { label: 'Messages', count: stats.totalMessages, color: 'linear-gradient(90deg, #f97316, #eab308)' },
                ].map((item) => {
                  const maxVal = Math.max(stats.totalProjects, stats.totalSkills, stats.totalCertifications, stats.totalMessages, 1);
                  const pct = Math.max(8, Math.round((item.count / maxVal) * 100));
                  return (
                    <div key={item.label}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: 4 }}>
                        <span style={{ color: '#cbd5e1' }}>{item.label}</span>
                        <span style={{ fontWeight: 700 }}>{item.count}</span>
                      </div>
                      <div className="progress-track">
                        <div style={{ width: `${pct}%`, height: '100%', background: item.color, borderRadius: 999, transition: 'width 0.6s ease' }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="glass-card admin-card">
              <h2 style={{ fontSize: '1.15rem', marginBottom: 8 }}>Quick Actions</h2>
              <p style={{ color: '#71717a', fontSize: '0.9rem', marginBottom: 16 }}>
                Changes made here are saved to the database and appear immediately on your public portfolio.
              </p>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button className="btn btn-primary btn-sm" onClick={() => setTab('projects')}>
                  <Plus size={15} /> Add Project
                </button>
                <button className="btn btn-outline btn-sm" onClick={() => setTab('skills')}>
                  <Plus size={15} /> Add Skill
                </button>
                <button className="btn btn-outline btn-sm" onClick={() => setTab('certs')}>
                  <Plus size={15} /> Add Certification
                </button>
              </div>
            </div>
          </div>
        )}

        {/* PROJECTS */}
        {tab === 'projects' && (
          <div>
            <h1 style={{ fontSize: '1.8rem', marginBottom: 20 }}>Manage Projects</h1>
            <form className="admin-card" onSubmit={saveProject} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <h2 style={{ fontSize: '1.1rem' }}>{editingProjectId ? 'Edit Project' : 'Add New Project'}</h2>
              <div className="form-grid-2">
                <div className="form-group">
                  <label>Project Title *</label>
                  <input
                    className="form-control"
                    required
                    value={projectForm.title}
                    onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Category</label>
                  <input
                    className="form-control"
                    value={projectForm.category}
                    onChange={(e) => setProjectForm({ ...projectForm, category: e.target.value })}
                    placeholder="Full Stack, Web Development, etc."
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Description *</label>
                <textarea
                  className="form-control"
                  required
                  value={projectForm.description}
                  onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
                />
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label>Technologies Used (comma-separated)</label>
                  <input
                    className="form-control"
                    value={projectForm.technologies}
                    onChange={(e) => setProjectForm({ ...projectForm, technologies: e.target.value })}
                    placeholder="React, Node.js, MySQL"
                  />
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select
                    className="form-control"
                    value={projectForm.status}
                    onChange={(e) => setProjectForm({ ...projectForm, status: e.target.value })}
                  >
                    <option value="Completed">Completed</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Planned">Planned</option>
                  </select>
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label>GitHub Repository URL</label>
                  <input
                    className="form-control"
                    value={projectForm.github_url}
                    onChange={(e) => setProjectForm({ ...projectForm, github_url: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Live Demo URL</label>
                  <input
                    className="form-control"
                    value={projectForm.live_url}
                    onChange={(e) => setProjectForm({ ...projectForm, live_url: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label>Start Date</label>
                  <input
                    type="month"
                    className="form-control"
                    value={projectForm.start_date}
                    onChange={(e) => setProjectForm({ ...projectForm, start_date: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Completion Date</label>
                  <input
                    type="month"
                    className="form-control"
                    value={projectForm.completion_date}
                    onChange={(e) => setProjectForm({ ...projectForm, completion_date: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label>Project Thumbnail / Image Upload</label>
                  <input
                    type="file"
                    accept="image/*"
                    className="form-control"
                    onChange={(e) =>
                      handleFileUpload(e.target.files[0], (res) =>
                        setProjectForm((prev) => ({ ...prev, image_url: res.url }))
                      )
                    }
                  />
                  {projectForm.image_url && (
                    <span style={{ fontSize: '0.8rem', color: '#16a34a' }}>Uploaded: {projectForm.image_url}</span>
                  )}
                </div>
                <div className="form-group" style={{ justifyContent: 'center' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={Boolean(projectForm.featured)}
                      onChange={(e) => setProjectForm({ ...projectForm, featured: e.target.checked })}
                    />
                    Featured Project
                  </label>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10 }}>
                <button type="submit" className="btn btn-primary" disabled={uploading}>
                  {editingProjectId ? 'Update Project' : 'Add Project'}
                </button>
                {editingProjectId && (
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => {
                      setEditingProjectId(null);
                      setProjectForm(EMPTY_PROJECT);
                    }}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>

            <div>
              {portfolio.projects.map((p) => (
                <div key={p.id} className="admin-list-item">
                  <div>
                    <strong>{p.title}</strong>{' '}
                    <span className="tag" style={{ marginLeft: 8 }}>{p.category}</span>
                    <p style={{ fontSize: '0.85rem', color: '#71717a', marginTop: 4 }}>{p.technologies}</p>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      className="btn btn-outline btn-sm"
                      onClick={() => {
                        setEditingProjectId(p.id);
                        setProjectForm({ ...p, featured: p.featured === 1 });
                      }}
                    >
                      <Pencil size={14} /> Edit
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => deleteProject(p.id)}>
                      <Trash2 size={14} /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SKILLS */}
        {tab === 'skills' && (
          <div>
            <h1 style={{ fontSize: '1.8rem', marginBottom: 20 }}>Manage Skills</h1>
            <form className="admin-card" onSubmit={saveSkill} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="form-grid-2">
                <div className="form-group">
                  <label>Skill Name *</label>
                  <input
                    className="form-control"
                    required
                    value={skillForm.name}
                    onChange={(e) => setSkillForm({ ...skillForm, name: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Category</label>
                  <input
                    className="form-control"
                    value={skillForm.category}
                    onChange={(e) => setSkillForm({ ...skillForm, category: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-grid-2">
                <div className="form-group">
                  <label>Proficiency ({skillForm.proficiency}%)</label>
                  <input
                    type="range"
                    min="1"
                    max="100"
                    value={skillForm.proficiency}
                    onChange={(e) => setSkillForm({ ...skillForm, proficiency: Number(e.target.value) })}
                  />
                </div>
                <div className="form-group">
                  <label>Short Description</label>
                  <input
                    className="form-control"
                    value={skillForm.description}
                    onChange={(e) => setSkillForm({ ...skillForm, description: e.target.value })}
                  />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="submit" className="btn btn-primary">
                  {editingSkillId ? 'Update Skill' : 'Add Skill'}
                </button>
                {editingSkillId && (
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => {
                      setEditingSkillId(null);
                      setSkillForm(EMPTY_SKILL);
                    }}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>

            {portfolio.skills.map((s) => (
              <div key={s.id} className="admin-list-item">
                <div>
                  <strong>{s.name}</strong> <span className="tag">{s.category}</span>{' '}
                  <span style={{ fontSize: '0.85rem', color: '#71717a', marginLeft: 8 }}>{s.proficiency}%</span>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    className="btn btn-outline btn-sm"
                    onClick={() => {
                      setEditingSkillId(s.id);
                      setSkillForm(s);
                    }}
                  >
                    <Pencil size={14} /> Edit
                  </button>
                  <button className="btn btn-danger btn-sm" onClick={() => deleteSkill(s.id)}>
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* CERTIFICATIONS */}
        {tab === 'certs' && (
          <div>
            <h1 style={{ fontSize: '1.8rem', marginBottom: 20 }}>Manage Certifications</h1>
            <form className="admin-card" onSubmit={saveCert} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="form-grid-2">
                <div className="form-group">
                  <label>Certificate Title *</label>
                  <input
                    className="form-control"
                    required
                    value={certForm.title}
                    onChange={(e) => setCertForm({ ...certForm, title: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Issuing Organization *</label>
                  <input
                    className="form-control"
                    required
                    value={certForm.issuer}
                    onChange={(e) => setCertForm({ ...certForm, issuer: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-grid-2">
                <div className="form-group">
                  <label>Issue Date *</label>
                  <input
                    type="month"
                    className="form-control"
                    required
                    value={certForm.issue_date}
                    onChange={(e) => setCertForm({ ...certForm, issue_date: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Verification URL</label>
                  <input
                    className="form-control"
                    value={certForm.verification_url}
                    onChange={(e) => setCertForm({ ...certForm, verification_url: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Upload Certificate (Image or PDF)</label>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  className="form-control"
                  onChange={(e) =>
                    handleFileUpload(e.target.files[0], (res) =>
                      setCertForm((prev) => ({ ...prev, file_url: res.url, file_type: res.fileType }))
                    )
                  }
                />
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="submit" className="btn btn-primary" disabled={uploading}>
                  {editingCertId ? 'Update Certification' : 'Add Certification'}
                </button>
                {editingCertId && (
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => {
                      setEditingCertId(null);
                      setCertForm(EMPTY_CERT);
                    }}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>

            {portfolio.certifications.map((c) => (
              <div key={c.id} className="admin-list-item">
                <div>
                  <strong>{c.title}</strong>
                  <p style={{ fontSize: '0.85rem', color: '#71717a' }}>
                    {c.issuer} • {c.issue_date}
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    className="btn btn-outline btn-sm"
                    onClick={() => {
                      setEditingCertId(c.id);
                      setCertForm(c);
                    }}
                  >
                    <Pencil size={14} /> Edit
                  </button>
                  <button className="btn btn-danger btn-sm" onClick={() => deleteCert(c.id)}>
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* EXPERIENCE */}
        {tab === 'experience' && (
          <div>
            <h1 style={{ fontSize: '1.8rem', marginBottom: 20 }}>Manage Experience & Education</h1>
            <form className="admin-card" onSubmit={saveExp} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="form-grid-2">
                <div className="form-group">
                  <label>Title / Role *</label>
                  <input
                    className="form-control"
                    required
                    value={expForm.title}
                    onChange={(e) => setExpForm({ ...expForm, title: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Organization / College *</label>
                  <input
                    className="form-control"
                    required
                    value={expForm.organization}
                    onChange={(e) => setExpForm({ ...expForm, organization: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-grid-2">
                <div className="form-group">
                  <label>Period *</label>
                  <input
                    className="form-control"
                    required
                    placeholder="2024 - 2028"
                    value={expForm.period}
                    onChange={(e) => setExpForm({ ...expForm, period: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Type</label>
                  <select
                    className="form-control"
                    value={expForm.type}
                    onChange={(e) => setExpForm({ ...expForm, type: e.target.value })}
                  >
                    <option value="Experience">Experience</option>
                    <option value="Education">Education</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  className="form-control"
                  value={expForm.description}
                  onChange={(e) => setExpForm({ ...expForm, description: e.target.value })}
                />
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="submit" className="btn btn-primary">
                  {editingExpId ? 'Update Entry' : 'Add Entry'}
                </button>
                {editingExpId && (
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => {
                      setEditingExpId(null);
                      setExpForm(EMPTY_EXP);
                    }}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>

            {portfolio.experience.map((item) => (
              <div key={item.id} className="admin-list-item">
                <div>
                  <strong>{item.title}</strong> <span className="tag">{item.type}</span>
                  <p style={{ fontSize: '0.85rem', color: '#71717a' }}>
                    {item.organization} • {item.period}
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    className="btn btn-outline btn-sm"
                    onClick={() => {
                      setEditingExpId(item.id);
                      setExpForm(item);
                    }}
                  >
                    <Pencil size={14} /> Edit
                  </button>
                  <button className="btn btn-danger btn-sm" onClick={() => deleteExp(item.id)}>
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* PROFILE */}
        {tab === 'profile' && (
          <div>
            <h1 style={{ fontSize: '1.8rem', marginBottom: 20 }}>Manage Profile</h1>
            <form className="admin-card" onSubmit={saveProfile} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="form-grid-2">
                <div className="form-group">
                  <label>Full Name *</label>
                  <input
                    className="form-control"
                    required
                    value={profileForm.name || ''}
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Email *</label>
                  <input
                    type="email"
                    className="form-control"
                    required
                    value={profileForm.email || ''}
                    onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Professional Headline *</label>
                <input
                  className="form-control"
                  required
                  value={profileForm.headline || ''}
                  onChange={(e) => setProfileForm({ ...profileForm, headline: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Career Objective</label>
                <textarea
                  className="form-control"
                  value={profileForm.career_objective || ''}
                  onChange={(e) => setProfileForm({ ...profileForm, career_objective: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>About Description</label>
                <textarea
                  className="form-control"
                  value={profileForm.about_description || ''}
                  onChange={(e) => setProfileForm({ ...profileForm, about_description: e.target.value })}
                />
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label>GitHub URL</label>
                  <input
                    className="form-control"
                    value={profileForm.github_url || ''}
                    onChange={(e) => setProfileForm({ ...profileForm, github_url: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>LinkedIn URL</label>
                  <input
                    className="form-control"
                    value={profileForm.linkedin_url || ''}
                    onChange={(e) => setProfileForm({ ...profileForm, linkedin_url: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label>Profile Image Upload</label>
                  <input
                    type="file"
                    accept="image/*"
                    className="form-control"
                    onChange={(e) =>
                      handleFileUpload(e.target.files[0], (res) =>
                        setProfileForm((prev) => ({ ...prev, profile_image: res.url }))
                      )
                    }
                  />
                </div>
                <div className="form-group">
                  <label>Resume PDF Upload</label>
                  <input
                    type="file"
                    accept=".pdf"
                    className="form-control"
                    onChange={(e) =>
                      handleFileUpload(e.target.files[0], (res) =>
                        setProfileForm((prev) => ({ ...prev, resume_pdf: res.url }))
                      )
                    }
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary" disabled={uploading}>
                Save Profile
              </button>
            </form>
          </div>
        )}

        {/* MESSAGES */}
        {tab === 'messages' && (
          <div>
            <h1 style={{ fontSize: '1.8rem', marginBottom: 20 }}>Contact Messages</h1>
            {messages.length === 0 ? (
              <div className="admin-card" style={{ color: '#71717a' }}>
                No contact messages yet.
              </div>
            ) : (
              messages.map((m) => (
                <div key={m.id} className="admin-card" style={{ marginBottom: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                    <div>
                      <h3 style={{ fontSize: '1.05rem' }}>{m.subject}</h3>
                      <p style={{ fontSize: '0.84rem', color: '#71717a', marginTop: 2 }}>
                        From: <strong>{m.name}</strong> ({m.email}) • {new Date(m.created_at).toLocaleString()}
                      </p>
                    </div>
                    <button className="btn btn-danger btn-sm" onClick={() => deleteMessage(m.id)}>
                      <Trash2 size={14} /> Delete
                    </button>
                  </div>
                  <p style={{ marginTop: 12, fontSize: '0.92rem', lineHeight: 1.6 }}>{m.message}</p>
                </div>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
}
