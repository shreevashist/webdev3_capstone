import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';

const emptyQuestion = () => ({ text: '', options: ['', '', '', ''], correctIndex: 0 });

export default function Instructor() {
  const [courses, setCourses] = useState([]);
  const [analytics, setAnalytics] = useState({ enrollmentsPerCourse: [], averageQuizScores: [] });
  const [selected, setSelected] = useState(null);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const [courseForm, setCourseForm] = useState({ title: '', description: '', modules: '' });
  const [lessonForm, setLessonForm] = useState({ title: '', content: '', videoUrl: '', moduleId: '' });
  const [quizTitle, setQuizTitle] = useState('');
  const [questions, setQuestions] = useState([emptyQuestion()]);

  const load = async () => {
    try {
      const [c, a] = await Promise.all([api('/courses/mine'), api('/analytics/instructor')]);
      setCourses(c.courses);
      setAnalytics(a);
    } catch (err) {
      setError(err.message);
    }
  };
  useEffect(() => { load(); }, []);

  const notify = (m) => { setMsg(m); setError(''); };
  const fail = (err) => { setError(err.message); setMsg(''); };

  const createCourse = async (e) => {
    e.preventDefault();
    try {
      const modules = courseForm.modules.split(',').map((m) => m.trim()).filter(Boolean);
      await api('/courses', { method: 'POST', body: { ...courseForm, modules } });
      setCourseForm({ title: '', description: '', modules: '' });
      notify('Course created. It will appear to students after an admin approves it.');
      load();
    } catch (err) { fail(err); }
  };

  const addLesson = async (e) => {
    e.preventDefault();
    try {
      await api(`/courses/${selected._id}/lessons`, { method: 'POST', body: lessonForm });
      setLessonForm({ title: '', content: '', videoUrl: '', moduleId: '' });
      notify('Lesson added.');
    } catch (err) { fail(err); }
  };

  const updateQuestion = (qi, patch) => setQuestions(questions.map((q, i) => (i === qi ? { ...q, ...patch } : q)));
  const updateOption = (qi, oi, value) =>
    updateQuestion(qi, { options: questions[qi].options.map((o, i) => (i === oi ? value : o)) });

  const addQuiz = async (e) => {
    e.preventDefault();
    try {
      const cleaned = questions.map((q) => ({ ...q, options: q.options.filter((o) => o.trim()) }));
      await api(`/courses/${selected._id}/quizzes`, { method: 'POST', body: { title: quizTitle, questions: cleaned } });
      setQuizTitle('');
      setQuestions([emptyQuestion()]);
      notify('Quiz created.');
    } catch (err) { fail(err); }
  };

  return (
    <>
      <h1>Instructor dashboard</h1>
      {msg && <p className="ok">{msg}</p>}
      {error && <p className="error">{error}</p>}

      <div className="panel">
        <h2>Analytics</h2>
        <h3>Enrolments per course</h3>
        {analytics.enrollmentsPerCourse.length === 0 ? <p className="muted">No courses yet.</p> : (
          <table>
            <thead><tr><th>Course</th><th>Status</th><th>Enrolments</th></tr></thead>
            <tbody>
              {analytics.enrollmentsPerCourse.map((c) => (
                <tr key={c._id}><td>{c.title}</td><td><span className={`badge ${c.status}`}>{c.status}</span></td><td>{c.totalEnrollments}</td></tr>
              ))}
            </tbody>
          </table>
        )}
        <h3>Average quiz score</h3>
        {analytics.averageQuizScores.length === 0 ? <p className="muted">No quiz attempts yet.</p> : (
          <table>
            <thead><tr><th>Quiz</th><th>Course</th><th>Attempts</th><th>Average</th></tr></thead>
            <tbody>
              {analytics.averageQuizScores.map((q) => (
                <tr key={q._id}><td>{q.quizTitle}</td><td>{q.courseTitle}</td><td>{q.attempts}</td><td>{q.averageScore} ({q.averagePercentage}%)</td></tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <form className="panel" onSubmit={createCourse}>
        <h2>Create a course</h2>
        <label>Title
          <input value={courseForm.title} onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })} required />
        </label>
        <label>Description
          <textarea rows="3" value={courseForm.description} onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })} required />
        </label>
        <label>Modules (comma separated)
          <input placeholder="Basics, Routing, Deployment" value={courseForm.modules} onChange={(e) => setCourseForm({ ...courseForm, modules: e.target.value })} />
        </label>
        <button className="btn">Create course</button>
      </form>

      <div className="panel">
        <h2>My courses</h2>
        {courses.length === 0 && <p className="muted">You have not created a course yet.</p>}
        <ul className="list">
          {courses.map((c) => (
            <li key={c._id} className="row between">
              <span>{c.title} <span className={`badge ${c.status}`}>{c.status}</span></span>
              <span className="row">
                <Link to={`/learn/${c._id}`}>Preview</Link>
                <button className="btn small" onClick={() => setSelected(c)}>Manage content</button>
              </span>
            </li>
          ))}
        </ul>
      </div>

      {selected && (
        <>
          <form className="panel" onSubmit={addLesson}>
            <h2>Add a lesson to “{selected.title}”</h2>
            <label>Lesson title
              <input value={lessonForm.title} onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })} required />
            </label>
            <label>Module
              <select value={lessonForm.moduleId} onChange={(e) => setLessonForm({ ...lessonForm, moduleId: e.target.value })}>
                <option value="">No module</option>
                {selected.modules.map((m) => <option key={m._id} value={m._id}>{m.title}</option>)}
              </select>
            </label>
            <label>Content
              <textarea rows="4" value={lessonForm.content} onChange={(e) => setLessonForm({ ...lessonForm, content: e.target.value })} required />
            </label>
            <label>Video link (optional)
              <input value={lessonForm.videoUrl} onChange={(e) => setLessonForm({ ...lessonForm, videoUrl: e.target.value })} />
            </label>
            <button className="btn">Add lesson</button>
          </form>

          <form className="panel" onSubmit={addQuiz}>
            <h2>Add a quiz to “{selected.title}”</h2>
            <label>Quiz title
              <input value={quizTitle} onChange={(e) => setQuizTitle(e.target.value)} required />
            </label>
            {questions.map((q, qi) => (
              <fieldset key={qi}>
                <legend>Question {qi + 1}</legend>
                <input placeholder="Question text" value={q.text} onChange={(e) => updateQuestion(qi, { text: e.target.value })} required />
                {q.options.map((o, oi) => (
                  <label key={oi} className="option">
                    <input type="radio" name={`correct${qi}`} checked={q.correctIndex === oi} onChange={() => updateQuestion(qi, { correctIndex: oi })} />
                    <input placeholder={`Option ${oi + 1}${q.correctIndex === oi ? ' (correct answer)' : ''}`} value={o} onChange={(e) => updateOption(qi, oi, e.target.value)} />
                  </label>
                ))}
              </fieldset>
            ))}
            <div className="row">
              <button type="button" className="btn ghost" onClick={() => setQuestions([...questions, emptyQuestion()])}>Add question</button>
              <button className="btn">Save quiz</button>
            </div>
          </form>
        </>
      )}
    </>
  );
}
