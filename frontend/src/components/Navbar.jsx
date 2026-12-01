import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="nav">
      <Link to="/" className="brand">LearnHub</Link>
      <nav>
        {user && <NavLink to="/courses">Courses</NavLink>}
        {user?.role === 'student' && <NavLink to="/my-learning">My learning</NavLink>}
        {user?.role === 'instructor' && <NavLink to="/instructor">Instructor</NavLink>}
        {user?.role === 'admin' && <NavLink to="/admin">Admin</NavLink>}
      </nav>
      <div className="nav-right">
        {user ? (
          <>
            <span className="who">{user.name} ({user.role})</span>
            <button className="btn ghost" onClick={handleLogout}>Log out</button>
          </>
        ) : (
          <>
            <NavLink to="/login">Log in</NavLink>
            <NavLink to="/register">Create account</NavLink>
          </>
        )}
      </div>
    </header>
  );
}
