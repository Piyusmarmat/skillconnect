import { useEffect, useState } from 'react';
import { call, COURSE, ENROLL } from '../api';

export default function MyEnrollments({ user }) {
  const [enrollments, setEnrollments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([call(`${ENROLL}/enrollments/student/${user.id}`), call(`${COURSE}/courses`)])
      .then(([e, c]) => { setEnrollments(e); setCourses(c); })
      .catch((err) => setError(err.message));
  }, []);

  const title = (courseId) => courses.find((c) => c.id === courseId)?.title || 'Course #' + courseId;

  return (
    <div>
      <h2>My Enrollments</h2>
      {error && <p className="error">{error}</p>}
      {!error && enrollments.length === 0 && <p>You have not enrolled in any course yet.</p>}
      {enrollments.length > 0 && (
        <table>
          <thead><tr><th>Course</th><th>Date</th><th>Status</th></tr></thead>
          <tbody>
            {enrollments.map((e) => (
              <tr key={e.id}><td>{title(e.courseId)}</td><td>{e.enrollmentDate}</td><td>{e.status}</td></tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
