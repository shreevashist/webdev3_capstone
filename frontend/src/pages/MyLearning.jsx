import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';

export default function MyLearning() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api('/enrollments/my')
      .then((d) => setItems(d.enrollments))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <h1>My learning</h1>
      {error && <p className="error">{error}</p>}
      {loading && <p className="muted">Loading…</p>}
      {!loading && items.length === 0 && (
        <p className="muted">You have not enrolled in any course yet. <Link to="/courses">Browse courses</Link></p>
      )}
      <div className="grid">
        {items.map((e) => (
          <Link key={e._id} to={`/learn/${e.course._id}`} className="card">
            <h3>{e.course.title}</h3>
            <div className="bar"><div style={{ width: `${e.progress}%` }} /></div>
            <span className="muted">{e.completedCount} of {e.totalLessons} lessons · {e.progress}%</span>
          </Link>
        ))}
      </div>
    </>
  );
}
