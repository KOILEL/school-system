import { useEffect, useState } from 'react';
import { api } from '../api.js';

const empty = {
  first_name: '',
  last_name: '',
  email: '',
  date_of_birth: '',
  class_id: '',
};

export default function Students() {
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [filterClass, setFilterClass] = useState('');
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  const loadStudents = (classId) =>
    api
      .listStudents(classId || undefined)
      .then(setStudents)
      .catch((e) => setError(e.message));

  useEffect(() => {
    api.listClasses().then(setClasses).catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    loadStudents(filterClass);
  }, [filterClass]);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    const payload = {
      ...form,
      class_id: form.class_id ? Number(form.class_id) : null,
      email: form.email || null,
      date_of_birth: form.date_of_birth || null,
    };
    try {
      if (editingId) {
        await api.updateStudent(editingId, payload);
      } else {
        await api.createStudent(payload);
      }
      setForm(empty);
      setEditingId(null);
      loadStudents(filterClass);
    } catch (err) {
      setError(err.message);
    }
  };

  const startEdit = (s) => {
    setEditingId(s.id);
    setForm({
      first_name: s.first_name,
      last_name: s.last_name,
      email: s.email || '',
      date_of_birth: s.date_of_birth ? s.date_of_birth.slice(0, 10) : '',
      class_id: s.class_id ? String(s.class_id) : '',
    });
  };

  const remove = async (id) => {
    if (!confirm('Delete this student?')) return;
    try {
      await api.deleteStudent(id);
      loadStudents(filterClass);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h2>Students</h2>
      {error && <p className="error">{error}</p>}

      <form className="card toolbar" onSubmit={submit}>
        <label>
          First name
          <input
            value={form.first_name}
            onChange={(e) => setForm({ ...form, first_name: e.target.value })}
            required
          />
        </label>
        <label>
          Last name
          <input
            value={form.last_name}
            onChange={(e) => setForm({ ...form, last_name: e.target.value })}
            required
          />
        </label>
        <label>
          Email
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </label>
        <label>
          Date of birth
          <input
            type="date"
            value={form.date_of_birth}
            onChange={(e) => setForm({ ...form, date_of_birth: e.target.value })}
          />
        </label>
        <label>
          Class
          <select
            value={form.class_id}
            onChange={(e) => setForm({ ...form, class_id: e.target.value })}
          >
            <option value="">Unassigned</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <button type="submit">{editingId ? 'Update' : 'Add student'}</button>
        {editingId && (
          <button
            type="button"
            className="secondary"
            onClick={() => {
              setEditingId(null);
              setForm(empty);
            }}
          >
            Cancel
          </button>
        )}
      </form>

      <div className="toolbar">
        <label>
          Filter by class
          <select value={filterClass} onChange={(e) => setFilterClass(e.target.value)}>
            <option value="">All classes</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Class</th>
            <th>DOB</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {students.map((s) => (
            <tr key={s.id}>
              <td>
                {s.first_name} {s.last_name}
              </td>
              <td>{s.email || '—'}</td>
              <td>{s.class_name || '—'}</td>
              <td>{s.date_of_birth ? s.date_of_birth.slice(0, 10) : '—'}</td>
              <td className="row-actions">
                <button className="link" onClick={() => startEdit(s)}>
                  Edit
                </button>
                <button className="link" onClick={() => remove(s.id)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
          {students.length === 0 && (
            <tr>
              <td colSpan={5} className="muted">
                No students found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
