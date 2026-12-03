import { useState } from 'react';
import { BrowserRouter, Routes, Route, Link, Navigate } from 'react-router-dom';
import Auth from './pages/Auth';
import Courses from './pages/Courses';
import CourseDetails from './pages/CourseDetails';
import MyEnrollments from './pages/MyEnrollments';
import Admin from './pages/Admin';

export default function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'));

  const login = (u) => {
    localStorage.setItem('user', JSON.stringify(u));
    setUser(u);
  };
  const logout = () => {
    localStorage.removeItem('user');
    setUser(null);
  };

  const guard = (page) => (user ? page : <Navigate to="/login" />);

  return (
    <BrowserRouter>
      <nav>
        <b>SkillConnect</b>
        {user && <Link to="/">Courses</Link>}
        {user?.role === 'STUDENT' && <Link to="/enrollments">My Enrollments</Link>}
        {user?.role === 'ADMIN' && <Link to="/admin">Manage Courses</Link>}
        {user && (
          <span className="right">
            {user.name} ({user.role}) <button onClick={logout}>Logout</button>
          </span>
        )}
      </nav>
      <main>
        <Routes>
          <Route path="/login" element={<Auth onLogin={login} />} />
          <Route path="/" element={guard(<Courses />)} />
          <Route path="/courses/:id" element={guard(<CourseDetails user={user} />)} />
          <Route path="/enrollments" element={guard(<MyEnrollments user={user} />)} />
          <Route path="/admin" element={user?.role === 'ADMIN' ? <Admin user={user} /> : <Navigate to="/" />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}
