import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}.`);
      navigate(location.state?.from || (user.role === 'admin' ? '/admin' : '/account'), { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="shell grid place-items-center py-20">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-ink-900 p-8">
        <p className="eyebrow">Welcome back</p>
        <h1 className="mt-2 font-display text-3xl">Sign in</h1>
        <form onSubmit={submit} className="mt-6 space-y-4">
          {error && <p className="rounded-xl border border-red-500/40 bg-red-950/40 px-4 py-3 text-sm text-red-200">{error}</p>}
          <div><label className="field-label" htmlFor="email">Email</label><input id="email" type="email" autoComplete="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="field-input" /></div>
          <div>
            <label className="field-label" htmlFor="password">Password</label>
            <input id="password" type="password" autoComplete="current-password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="field-input" />
            <Link to="/forgot-password" className="mt-2 inline-block text-xs text-accent">Forgot your password?</Link>
          </div>
          <button type="submit" disabled={busy} className="btn-primary w-full">{busy ? 'Signing in…' : 'Sign in'}</button>
        </form>
        <p className="mt-5 text-center text-sm text-white/50">New here? <Link to="/register" className="text-accent">Create an account</Link></p>
        <p className="mt-4 rounded-xl border border-white/10 p-3 text-center text-[11px] text-white/40">
          Demo customer: demo@runner.store / RunnerDemo2026
        </p>
      </div>
    </div>
  );
}
