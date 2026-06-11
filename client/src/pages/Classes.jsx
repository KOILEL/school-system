import { useEffect, useState } from 'react';
import { api } from '../api.js';

const empty = { name: '', grade_level: '' };

export default function Classes() {
  const [classes, setClasses] = useState([]);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  const load = () =>
    api
      .listClasses()
      .then(setClasses)
      .catch((e) => setError(e.message));

  useEffect(() => {
    load();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingId) {
        await api.updateClass(editingId, form);
      } else {
        await api.createClass(form);
      }
      setForm(empty);
      setEditingId(null);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const startEdit = (c) => {
    setEditingId(c.id);
    setForm({ name: c.name, grade_level: c.grade_level || '' });
  };

  const remove = async (id) => {
    if (!confirm('Delete this class?')) return;
    try {
      await api.deleteClass(id);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h2>Classes</h2>
      {error && <p className="error">{error}</p>}

      <form className="card toolbar" onSubmit={submit}>
        <label>
          Name
          <input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. Grade 4A"
            required
          />
        </label>
        <label>
          Grade level
          <input
            value={form.grade_level}
            onChange={(e) => setForm({ ...form, grade_level: e.target.value })}
            placeholder="e.g. Grade 4"
          />
        </label>
        <button type="submit">{editingId ? 'Update' : 'Add class'}</button>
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

      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Grade</th>
            <th>Students</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {classes.map((c) => (
            <tr key={c.id}>
              <td>{c.name}</td>
              <td>{c.grade_level || '—'}</td>
              <td>{c.student_count}</td>
              <td className="row-actions">
                <button className="link" onClick={() => startEdit(c)}>
                  Edit
                </button>
                <button className="link" onClick={() => remove(c.id)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
          {classes.length === 0 && (
            <tr>
              <td colSpan={4} className="muted">
                No classes yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
