const API_BASE = import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL.replace(/\/$/, '')}/api` : '/api';

async function request(path, options = {}) {
  const userId = localStorage.getItem('studyplan_user_id') || '1';
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', 'x-user-id': userId },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export const api = {
  dashboard: (params) => request(`/dashboard?${new URLSearchParams(params)}`),
  tasks: (q = '') => request(`/tasks${q ? `?q=${encodeURIComponent(q)}` : ''}`),
  taskDetail: (id) => request(`/tasks/${id}`),
  saveNotes: (id, notes) => request(`/tasks/${id}/notes`, { method: 'PATCH', body: { notes } }),
  addChecklist: (id, title) => request(`/tasks/${id}/checklist`, { method: 'POST', body: { title } }),
  toggleChecklist: (itemId, is_done) => request(`/checklist/${itemId}`, { method: 'PATCH', body: { is_done } }),
  deleteChecklist: (itemId) => request(`/checklist/${itemId}`, { method: 'DELETE' }),
  subjects: () => request('/subjects'),
  createSubject: (body) => request('/subjects', { method: 'POST', body }),
  updateSubject: (id, body) => request(`/subjects/${id}`, { method: 'PUT', body }),
  deleteSubject: (id) => request(`/subjects/${id}`, { method: 'DELETE' }),
  settings: () => request('/settings'),
  updateProfile: (body) => request('/settings/profile', { method: 'PUT', body }),
  updatePreferences: (body) => request('/settings/preferences', { method: 'PUT', body }),
  changePassword: (body) => request('/settings/password', { method: 'POST', body }),
  login: (body) => request('/auth/login', { method: 'POST', body }),
  register: (body) => request('/auth/register', { method: 'POST', body }),
  verifyOtp: (body) => request('/auth/verify-otp', { method: 'POST', body }),
  createTask: (body) => request('/tasks', { method: 'POST', body }),
  updateTask: (id, body) => request(`/tasks/${id}`, { method: 'PUT', body }),
  setStatus: (id, status) => request(`/tasks/${id}/status`, { method: 'PATCH', body: { status } }),
  deleteTask: (id) => request(`/tasks/${id}`, { method: 'DELETE' }),
};
