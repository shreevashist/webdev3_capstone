import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Learn() {
  const { id } = useParams();
  const { user } = useAuth();
  const isStudent = user.role === 'student';

  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [enrollment, setEnrollment] = useState(null);
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const [c, l, q] = await Promise.all([
          api(`/courses/${id}`),
          api(`/courses/${id}/lessons`),
          api(`/courses/${id}/quizzes`),
        ]);
        setCourse(c.course);
        setLessons(l.lessons);
        setQuizzes(q.quizzes);
        setActive(l.lessons[0] || null);
        if (isStudent) {
          const e = await api(`/enrollments/course/${id}`);
          setEnrollment(e.enrollment);
          setProgress(e.progress);
        }
      } catch (err) {
        setError(err.message);
      }
    })();
  }, [id, isStudent]);

  const done = new Set((enrollment?.completedLessons || []).map(String));

  const markComplete = async () => {
    try {
      const d = await api(`/enrollments/${enrollment._id}/complete/${active._id}`, { method: 'PATCH' });
      setEnrollment(d.enrollment);
      setProgress(d.progress);
    } catch (err) {
      setError(err.message);
    }
  };

  if (error && !course) {
    return (
      <div className="panel">
        <p className="error">{error}</p>
        <Link to={`/courses/${id}`}>Back to course page</Link>
      </div>
    );
  }
  if (!course) return <p className="muted">Loading…</p>;

  const moduleTitle = (mid) => course.modules.find((m) => m._id === mid)?.title;

  return (
    <>
      <h1>{course.title}</h1>
      {isStudent && (
        <div className="progress-line">
          <div className="bar"><div style={{ width: `${progress}%` }} /></div>
          <span className="muted">{progress}% complete</span>
        </div>
      )}
      {error && <p className="error">{error}</p>}

      <div className="split">
        <aside className="panel side">
          <h3>Lessons</h3>
          {lessons.length === 0 && <p className="muted">No lessons yet.</p>}
          <ul className="list">
            {lessons.map((l) => (
              <li key={l._id}>
                <button className={`link-btn ${active?._id === l._id ? 'on' : ''}`} onClick={() => setActive(l)}>
                  {done.has(String(l._id)) ? '✓ ' : ''}{l.title}
                </button>
                {l.moduleId && <small className="muted">{moduleTitle(l.moduleId)}</small>}
              </li>
            ))}
          </ul>
          <h3>Quizzes</h3>
          {quizzes.length === 0 && <p className="muted">No quizzes yet.</p>}
          <ul className="list">
            {quizzes.map((q) => (
              <li key={q._id}>
                <Link to={`/quiz/${q._id}`}>{q.title}</Link> <small className="muted">{q.questionCount} questions</small>
              </li>
            ))}
          </ul>
        </aside>

        <section className="panel grow">
          {active ? (
            <>
              <h2>{active.title}</h2>
              {active.videoUrl && <p><a href={active.videoUrl} target="_blank" rel="noreferrer">Watch the video</a></p>}
              <div className="lesson-body">{active.content}</div>
              {isStudent && (
                done.has(String(active._id))
                  ? <p className="ok">Lesson completed</p>
                  : <button className="btn" onClick={markComplete}>Mark as complete</button>
              )}
            </>
          ) : (
            <p className="muted">Select a lesson to begin.</p>
          )}
        </section>
      </div>
    </>
  );
}
