import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import { useToast } from '../components/Toast.jsx';

export default function Signup() {
  const { signup } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student', inviteCode: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const payload = { ...form };
      if (payload.role !== 'teacher') delete payload.inviteCode;
      await signup(payload);
      toast('Account created. Please log in.', 'success');
      navigate('/login');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="auth-card">
      <h1>Create account</h1>
      <form onSubmit={onSubmit}>
        <label>Name<input name="name" value={form.name} onChange={onChange} required minLength={2} maxLength={60} /></label>
        <label>Email<input name="email" type="email" value={form.email} onChange={onChange} required autoComplete="email" /></label>
        <label>Password (min 8 characters)<input name="password" type="password" value={form.password} onChange={onChange} required minLength={8} maxLength={72} autoComplete="new-password" /></label>
        <label>I am a
          <select name="role" value={form.role} onChange={onChange}>
            <option value="student">Student</option>
            <option value="teacher">Teacher</option>
          </select>
        </label>
        {form.role === 'teacher' && (
          <label>Teacher invite code<input name="inviteCode" value={form.inviteCode} onChange={onChange} required /></label>
        )}
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn" disabled={busy}>{busy ? 'Creating...' : 'Sign up'}</button>
      </form>
      <p className="muted">Already registered? <Link to="/login">Log in</Link></p>
    </main>
  );
}
