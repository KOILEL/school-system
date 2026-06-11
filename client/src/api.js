const BASE = import.meta.env.VITE_API_BASE || '/api';

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      if (body.error) message = body.error;
    } catch {
      // ignore non-JSON error bodies
    }
    throw new Error(message);
  }
  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  // Classes
  listClasses: () => request('/classes'),
  createClass: (data) => request('/classes', { method: 'POST', body: JSON.stringify(data) }),
  updateClass: (id, data) =>
    request(`/classes/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteClass: (id) => request(`/classes/${id}`, { method: 'DELETE' }),

  // Students
  listStudents: (classId) =>
    request(`/students${classId ? `?class_id=${classId}` : ''}`),
  createStudent: (data) =>
    request('/students', { method: 'POST', body: JSON.stringify(data) }),
  updateStudent: (id, data) =>
    request(`/students/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteStudent: (id) => request(`/students/${id}`, { method: 'DELETE' }),

  // Attendance
  roster: (classId, date) =>
    request(`/attendance/roster?class_id=${classId}&date=${date}`),
  saveAttendance: (date, records) =>
    request('/attendance/bulk', {
      method: 'POST',
      body: JSON.stringify({ date, records }),
    }),
};
