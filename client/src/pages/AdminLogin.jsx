import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, ArrowLeft } from 'lucide-react';
import { api } from '../api';
import Hero3DCanvas from '../components/Hero3DCanvas';

export default function AdminLogin() {
  const navigate = useNavigate();
  const [needsSetup, setNeedsSetup] = useState(false);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('Saranraj S');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .getAuthStatus()
      .then((res) => {
        if (res.authenticated) {
          navigate('/admin', { replace: true });
          return;
        }
        setNeedsSetup(res.needsSetup);
        setChecking(false);
      })
      .catch(() => setChecking(false));
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (needsSetup) {
        await api.setupAdmin({ email, password, name });
      } else {
        await api.login({ email, password });
      }
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (checking) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', color: '#94a3b8' }}>
        Checking authentication...
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        position: 'relative',
        overflow: 'hidden',
        padding: 24,
      }}
    >
      <Hero3DCanvas compact />

      <motion.div
        className="glass-card"
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.55 }}
        style={{
          width: '100%',
          maxWidth: 430,
          padding: 34,
          position: 'relative',
          zIndex: 2,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 12,
              background: 'linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)',
              color: '#ffffff',
              display: 'grid',
              placeItems: 'center',
              boxShadow: '0 6px 20px rgba(236, 72, 153, 0.4)',
            }}
          >
            <Lock size={19} />
          </div>
          <h1 style={{ fontSize: '1.45rem' }}>
            {needsSetup ? 'Initial Admin Setup' : 'Admin Portal'}
          </h1>
        </div>

        <p style={{ fontSize: '0.88rem', color: '#94a3b8', marginBottom: 24 }}>
          {needsSetup
            ? 'Create your secure admin account to manage your 3D portfolio.'
            : 'Sign in to manage projects, skills, certifications, and messages.'}
        </p>

        {error && (
          <div className="alert alert-error" style={{ marginBottom: 16 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {needsSetup && (
            <div className="form-group">
              <label>Admin Name</label>
              <input
                type="text"
                className="form-control"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          )}

          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              className="form-control"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@example.com"
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              className="form-control"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting
              ? 'Authenticating...'
              : needsSetup
              ? 'Create Admin Account'
              : 'Sign In'}
          </button>
        </form>

        <div style={{ marginTop: 22, textAlign: 'center' }}>
          <Link
            to="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontSize: '0.85rem',
              color: '#94a3b8',
            }}
          >
            <ArrowLeft size={14} /> Back to Portfolio
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
