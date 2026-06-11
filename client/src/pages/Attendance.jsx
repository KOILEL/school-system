import { useEffect, useState } from 'react';
import { api } from '../api.js';

const STATUSES = ['present', 'absent', 'late'];
const today = () => new Date().toISOString().slice(0, 10);

export default function Attendance() {
  const [classes, setClasses] = useState([]);
  const [classId, setClassId] = useState('');
  const [date, setDate] = useState(today());
  const [roster, setRoster] = useState([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    api
      .listClasses()
      .then((c) => {
        setClasses(c);
        if (c.length > 0) setClassId(String(c[0].id));
      })
      .catch((e) => setError(e.message));
  }, []);

  const loadRoster = () => {
    if (!classId) return;
    setMessage('');
    api
      .roster(classId, date)
      .then(setRoster)
      .catch((e) => setError(e.message));
  };

  useEffect(() => {
    loadRoster();
  }, [classId, date]);

  const setStatus = (studentId, status) => {
    setRoster((prev) =>
      prev.map((r) => (r.student_id === studentId ? { ...r, status } : r))
    );
  };

  const save = async () => {
    setError('');
    setMessage('');
    const records = roster
      .filter((r) => r.status)
      .map((r) => ({ student_id: r.student_id, status: r.status }));
    try {
      const res = await api.saveAttendance(date, records);
      setMessage(`Saved attendance for ${res.saved} student(s).`);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h2>Attendance</h2>
      {error && <p className="error">{error}</p>}

      <div className="card toolbar">
        <label>
          Class
          <select value={classId} onChange={(e) => setClassId(e.target.value)}>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Date
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        <button onClick={save} disabled={roster.length === 0}>
          Save attendance
        </button>
        {message && <span className="muted">{message}</span>}
      </div>

      <table>
        <thead>
          <tr>
            <th>Student</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {roster.map((r) => (
            <tr key={r.student_id}>
              <td>
                {r.first_name} {r.last_name}
              </td>
              <td>
                <div className="status-toggle">
                  {STATUSES.map((s) => (
                    <button
                      key={s}
                      className={`${s} ${r.status === s ? 'selected' : ''}`}
                      onClick={() => setStatus(r.student_id, s)}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </td>
            </tr>
          ))}
          {roster.length === 0 && (
            <tr>
              <td colSpan={2} className="muted">
                No students in this class.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
