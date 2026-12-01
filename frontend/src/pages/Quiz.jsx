import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Quiz() {
  const { id } = useParams();
  const { user } = useAuth();
  const isStudent = user.role === 'student';

  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [result, setResult] = useState(null);
  const [attempts, setAttempts] = useState([]);
  const [error, setError] = useState('');

  const loadAttempts = () => isStudent && api(`/quizzes/${id}/attempts/my`).then((d) => setAttempts(d.attempts));

  useEffect(() => {
    (async () => {
      try {
        const d = await api(`/quizzes/${id}`);
        setQuiz(d.quiz);
        setAnswers(Array(d.quiz.questions.length).fill(null));
        await loadAttempts();
      } catch (err) {
        setError(err.message);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const submit = async (e) => {
    e.preventDefault();
    if (answers.includes(null)) return setError('Answer every question before submitting.');
    setError('');
    try {
      const d = await api(`/quizzes/${id}/attempt`, { method: 'POST', body: { answers } });
      setResult(d);
      loadAttempts();
    } catch (err) {
      setError(err.message);
    }
  };

  const retry = () => {
    setResult(null);
    setAnswers(Array(quiz.questions.length).fill(null));
  };

  if (error && !quiz) return <p className="error">{error}</p>;
  if (!quiz) return <p className="muted">Loading…</p>;

  return (
    <div className="panel">
      <h1>{quiz.title}</h1>

      {result ? (
        <>
          <h2>Your score: {result.score} / {result.total} ({result.percentage}%)</h2>
          <ol>
            {quiz.questions.map((q, i) => (
              <li key={q._id} className={result.results[i] ? 'ok' : 'error'}>
                {q.text} — {result.results[i] ? 'Correct' : 'Incorrect'}
              </li>
            ))}
          </ol>
          <button className="btn" onClick={retry}>Try again</button>
        </>
      ) : isStudent ? (
        <form onSubmit={submit}>
          {quiz.questions.map((q, qi) => (
            <fieldset key={q._id}>
              <legend>{qi + 1}. {q.text}</legend>
              {q.options.map((opt, oi) => (
                <label key={oi} className="option">
                  <input type="radio" name={`q${qi}`} checked={answers[qi] === oi}
                    onChange={() => setAnswers(answers.map((a, i) => (i === qi ? oi : a)))} />
                  {opt}
                </label>
              ))}
            </fieldset>
          ))}
          {error && <p className="error">{error}</p>}
          <button className="btn">Submit answers</button>
        </form>
      ) : (
        <p className="muted">Only students can take quizzes. This quiz has {quiz.questions.length} questions.</p>
      )}

      {isStudent && attempts.length > 0 && (
        <>
          <h3>Previous attempts</h3>
          <table>
            <thead><tr><th>Date</th><th>Score</th></tr></thead>
            <tbody>
              {attempts.map((a) => (
                <tr key={a._id}><td>{new Date(a.submittedAt).toLocaleString()}</td><td>{a.score} / {a.total}</td></tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}
