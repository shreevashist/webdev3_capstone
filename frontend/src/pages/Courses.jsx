import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';

export default function Courses() {
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(async () => {
      try {
        const data = await api(`/courses?search=${encodeURIComponent(search)}`);
        setCourses(data.courses);
        setError('');
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }, 250);
    return () => clearTimeout(t);
  }, [search]);

  return (
    <>
      <div className="row between">
        <h1>Courses</h1>
        <input className="search" placeholder="Search by title" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      {error && <p className="error">{error}</p>}
      {loading && <p className="muted">Loading courses…</p>}
      {!loading && courses.length === 0 && <p className="muted">No approved courses match your search.</p>}
      <div className="grid">
        {courses.map((c) => (
          <Link to={`/courses/${c._id}`} key={c._id} className="card">
            <h3>{c.title}</h3>
            <p>{c.description.length > 110 ? c.description.slice(0, 110) + '…' : c.description}</p>
            <span className="muted">By {c.instructor?.name} · {c.modules.length} modules</span>
          </Link>
        ))}
      </div>
    </>
  );
}
