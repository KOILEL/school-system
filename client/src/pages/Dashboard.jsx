import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function Dashboard() {
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.listClasses(), api.listStudents()])
      .then(([c, s]) => {
        setClasses(c);
        setStudents(s);
      })
      .catch((e) => setError(e.message));
  }, []);

  return (
    <div>
      <h2>Dashboard</h2>
      {error && <p className="error">{error}</p>}
      <div className="stats">
        <div className="stat-card">
          <div className="value">{students.length}</div>
          <div className="label">Students</div>
        </div>
        <div className="stat-card">
          <div className="value">{classes.length}</div>
          <div className="label">Classes</div>
        </div>
      </div>

      <div className="card">
        <h3>Classes overview</h3>
        <table>
          <thead>
            <tr>
              <th>Class</th>
              <th>Grade</th>
              <th>Students</th>
            </tr>
          </thead>
          <tbody>
            {classes.map((c) => (
              <tr key={c.id}>
                <td>{c.name}</td>
                <td>{c.grade_level || '—'}</td>
                <td>{c.student_count}</td>
              </tr>
            ))}
            {classes.length === 0 && (
              <tr>
                <td colSpan={3} className="muted">
                  No classes yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
