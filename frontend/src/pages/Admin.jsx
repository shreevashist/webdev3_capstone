import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function Admin() {
  const [courses, setCourses] = useState([]);
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const [c, u] = await Promise.all([api('/courses/all'), api('/admin/users')]);
      setCourses(c.courses);
      setUsers(u.users);
    } catch (err) {
      setError(err.message);
    }
  };
  useEffect(() => { load(); }, []);

  const setStatus = async (id, status) => {
    try { await api(`/courses/${id}/status`, { method: 'PATCH', body: { status } }); load(); }
    catch (err) { setError(err.message); }
  };

  const setBlocked = async (id, isBlocked) => {
    try { await api(`/admin/users/${id}/block`, { method: 'PATCH', body: { isBlocked } }); load(); }
    catch (err) { setError(err.message); }
  };

  return (
    <>
      <h1>Admin panel</h1>
      {error && <p className="error">{error}</p>}

      <div className="panel">
        <h2>Courses</h2>
        {courses.length === 0 && <p className="muted">No courses have been submitted.</p>}
        <table>
          <thead><tr><th>Title</th><th>Instructor</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            {courses.map((c) => (
              <tr key={c._id}>
                <td>{c.title}</td>
                <td>{c.instructor?.name}</td>
                <td><span className={`badge ${c.status}`}>{c.status}</span></td>
                <td className="row">
                  {c.status !== 'approved' && <button className="btn small" onClick={() => setStatus(c._id, 'approved')}>Approve</button>}
                  {c.status !== 'blocked' && <button className="btn small danger" onClick={() => setStatus(c._id, 'blocked')}>Block</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="panel">
        <h2>Users</h2>
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Account</th></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>{u.role}</td>
                <td>
                  {u.role === 'admin' ? <span className="muted">Admin</span> : u.isBlocked
                    ? <button className="btn small" onClick={() => setBlocked(u._id, false)}>Unblock</button>
                    : <button className="btn small danger" onClick={() => setBlocked(u._id, true)}>Block</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
