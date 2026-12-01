import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student' });
  const [error, setError] = useState('');

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await register(form);
      navigate('/login');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form className="panel narrow" onSubmit={onSubmit}>
      <h1>Create your account</h1>
      {error && <p className="error">{error}</p>}
      <label>Full name
        <input name="name" value={form.name} onChange={onChange} required />
      </label>
      <label>Email
        <input name="email" type="email" value={form.email} onChange={onChange} required />
      </label>
      <label>Password (at least 6 characters)
        <input name="password" type="password" value={form.password} onChange={onChange} minLength={6} required />
      </label>
      <label>I want to
        <select name="role" value={form.role} onChange={onChange}>
          <option value="student">Learn (student)</option>
          <option value="instructor">Teach (instructor)</option>
        </select>
      </label>
      <button className="btn">Create account</button>
      <p className="muted">Already registered? <Link to="/login">Log in</Link></p>
    </form>
  );
}
