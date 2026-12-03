import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { call, COURSE } from '../api';

export default function Courses() {
  const [courses, setCourses] = useState([]);
  const [q, setQ] = useState('');
  const [error, setError] = useState('');

  const load = (search = '') => {
    setError('');
    call(`${COURSE}/courses?search=${encodeURIComponent(search)}`).then(setCourses).catch((e) => setError(e.message));
  };

  useEffect(() => { load(); }, []);

  return (
    <div>
      <h2>Available Courses</h2>
      <form onSubmit={(e) => { e.preventDefault(); load(q); }}>
        <input placeholder="Search by name or category" value={q} onChange={(e) => setQ(e.target.value)} />
        <button type="submit">Search</button>
      </form>
      {error && <p className="error">{error}</p>}
      {!error && courses.length === 0 && <p>No courses found.</p>}
      <div className="grid">
        {courses.map((c) => (
          <div className="card" key={c.id}>
            <h3>{c.title}</h3>
            <p>{c.category} | {c.trainer}</p>
            <p>Rs. {c.fee} | {c.duration}</p>
            <Link to={`/courses/${c.id}`}>View details</Link>
          </div>
        ))}
      </div>
    </div>
  );
}
