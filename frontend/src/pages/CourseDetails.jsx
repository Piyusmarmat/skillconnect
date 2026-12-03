import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { call, COURSE, ENROLL } from '../api';

export default function CourseDetails({ user }) {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [enrolled, setEnrolled] = useState(false);
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    call(`${COURSE}/courses/${id}`).then(setCourse).catch((e) => setMsg({ type: 'error', text: e.message }));
    if (user.role === 'STUDENT') {
      call(`${ENROLL}/enrollments/student/${user.id}/course/${id}`).then((r) => setEnrolled(r.enrolled)).catch(() => {});
    }
  }, [id]);

  const enroll = async () => {
    try {
      await call(`${ENROLL}/enrollments`, 'POST', { studentId: user.id, courseId: Number(id) });
      setEnrolled(true);
      setMsg({ type: 'success', text: 'Enrolled successfully!' });
    } catch (e) {
      setMsg({ type: 'error', text: e.message });
    }
  };

  return (
    <div className="card">
      {msg && <p className={msg.type}>{msg.text}</p>}
      {course && (
        <>
          <h2>{course.title}</h2>
          <p><b>Category:</b> {course.category}</p>
          <p><b>Trainer:</b> {course.trainer}</p>
          <p><b>Duration:</b> {course.duration}</p>
          <p><b>Fee:</b> Rs. {course.fee}</p>
          <p>{course.description}</p>
          {user.role === 'STUDENT' && (
            <button onClick={enroll} disabled={enrolled}>{enrolled ? 'Already enrolled' : 'Enroll'}</button>
          )}
        </>
      )}
    </div>
  );
}
