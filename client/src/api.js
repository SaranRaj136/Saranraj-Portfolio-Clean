const API_BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    headers: {
      ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...options.headers,
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  // Public
  getPortfolio: () => request('/public/portfolio'),
  sendContact: (payload) =>
    request('/public/contact', { method: 'POST', body: JSON.stringify(payload) }),

  // Auth
  getAuthStatus: () => request('/auth/status'),
  setupAdmin: (payload) =>
    request('/auth/setup', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  logout: () => request('/auth/logout', { method: 'POST' }),

  // Admin
  getStats: () => request('/admin/stats'),
  uploadFile: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return request('/admin/upload', { method: 'POST', body: formData });
  },
  updateProfile: (payload) =>
    request('/admin/profile', { method: 'PUT', body: JSON.stringify(payload) }),

  // Projects
  createProject: (payload) =>
    request('/admin/projects', { method: 'POST', body: JSON.stringify(payload) }),
  updateProject: (id, payload) =>
    request(`/admin/projects/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteProject: (id) =>
    request(`/admin/projects/${id}`, { method: 'DELETE' }),

  // Skills
  createSkill: (payload) =>
    request('/admin/skills', { method: 'POST', body: JSON.stringify(payload) }),
  updateSkill: (id, payload) =>
    request(`/admin/skills/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteSkill: (id) =>
    request(`/admin/skills/${id}`, { method: 'DELETE' }),

  // Certifications
  createCertification: (payload) =>
    request('/admin/certifications', { method: 'POST', body: JSON.stringify(payload) }),
  updateCertification: (id, payload) =>
    request(`/admin/certifications/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteCertification: (id) =>
    request(`/admin/certifications/${id}`, { method: 'DELETE' }),

  // Experience
  createExperience: (payload) =>
    request('/admin/experience', { method: 'POST', body: JSON.stringify(payload) }),
  updateExperience: (id, payload) =>
    request(`/admin/experience/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteExperience: (id) =>
    request(`/admin/experience/${id}`, { method: 'DELETE' }),

  // Messages
  getMessages: () => request('/admin/messages'),
  markMessageRead: (id) =>
    request(`/admin/messages/${id}/read`, { method: 'PATCH' }),
  deleteMessage: (id) =>
    request(`/admin/messages/${id}`, { method: 'DELETE' }),
};
