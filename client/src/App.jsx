import { NavLink, Route, Routes } from 'react-router-dom';
import Dashboard from './pages/Dashboard.jsx';
import Students from './pages/Students.jsx';
import Classes from './pages/Classes.jsx';
import Attendance from './pages/Attendance.jsx';

export default function App() {
  return (
    <div className="app">
      <aside className="sidebar">
        <h1 className="brand">School MS</h1>
        <nav>
          <NavLink to="/" end>
            Dashboard
          </NavLink>
          <NavLink to="/students">Students</NavLink>
          <NavLink to="/classes">Classes</NavLink>
          <NavLink to="/attendance">Attendance</NavLink>
        </nav>
      </aside>
      <main className="content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/students" element={<Students />} />
          <Route path="/classes" element={<Classes />} />
          <Route path="/attendance" element={<Attendance />} />
        </Routes>
      </main>
    </div>
  );
}
