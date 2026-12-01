import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function CourseDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [enrolled, setEnrolled] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const data = await api(`/courses/${id}`);
        setCourse(data.course);
        if (user.role === 'student') {
          const e = await api(`/enrollments/course/${id}`);
          setEnrolled(!!e.enrollment);
        }
      } catch (err) {
        setError(err.message);
      }
    })();
  }, [id, user.role]);

  const enroll = async () => {
    setError('');
    try {
      await api(`/courses/${id}/enroll`, { method: 'POST' });
      navigate(`/learn/${id}`);
    } catch (err) {
      setError(err.message);
    }
  };

  if (error && !course) return <p className="error">{error}</p>;
  if (!course) return <p className="muted">Loading…</p>;

  return (
    <div className="panel">
      <h1>{course.title}</h1>
      <p className="muted">By {course.instructor?.name}</p>
      <p>{course.description}</p>

      <h3>What you will cover</h3>
      {course.modules.length === 0 ? (
        <p className="muted">The instructor has not added modules yet.</p>
      ) : (
        <ol>{course.modules.map((m) => <li key={m._id}>{m.title}</li>)}</ol>
      )}

      {error && <p className="error">{error}</p>}
      {user.role === 'student' &&
        (enrolled ? (
          <Link className="btn" to={`/learn/${id}`}>Continue learning</Link>
        ) : (
          <button className="btn" onClick={enroll}>Enrol in this course</button>
        ))}
      {user.role !== 'student' && <Link className="btn ghost" to={`/learn/${id}`}>Preview lessons</Link>}
    </div>
  );
}
