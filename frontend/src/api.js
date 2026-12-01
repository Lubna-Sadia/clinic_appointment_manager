// All HTTP calls go through one request helper, so error handling lives in one place.
// '/api' is forwarded to the backend (http://localhost:3000) by the Vite proxy.
const BASE = '/api';

async function request(path, { method = 'GET', body, token } = {}) {
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  let data = null;
  try {
    data = await response.json();
  } catch (err) {
    data = null;
  }

  if (!response.ok) {
    throw new Error((data && data.error) || `Request failed (${response.status})`);
  }
  return data;
}

export const api = {
  register: (details) => request('/auth/register', { method: 'POST', body: details }),
  login: (email, password) =>
    request('/auth/login', { method: 'POST', body: { email, password } }),

  listDoctors: () => request('/doctors'),
  addDoctor: (token, details) => request('/doctors', { method: 'POST', body: details, token }),
  listSlots: (doctorId) => request(`/doctors/${doctorId}/slots`),
  addSlot: (token, doctorId, startTime) =>
    request(`/doctors/${doctorId}/slots`, { method: 'POST', body: { startTime }, token }),

  book: (token, slotId) => request('/appointments', { method: 'POST', body: { slotId }, token }),
  myAppointments: (token) => request('/appointments/mine', { token }),
  cancel: (token, appointmentId) =>
    request(`/appointments/${appointmentId}`, { method: 'DELETE', token }),

  pay: (token, details) => request('/payments', { method: 'POST', body: details, token }),
  myNotifications: (token) => request('/notifications/mine', { token }),
};