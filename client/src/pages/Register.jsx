import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function Register() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setErrors({});
    try {
      await register(form);
      toast.success('Account created. Welcome to RUNNER.');
      navigate('/account', { replace: true });
    } catch (err) {
      setError(err.message);
      if (err.errors?.length) setErrors(Object.fromEntries(err.errors.map((e) => [e.field, e.message])));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="shell grid place-items-center py-20">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-ink-900 p-8">
        <p className="eyebrow">Join RUNNER</p>
        <h1 className="mt-2 font-display text-3xl">Create an account</h1>
        <form onSubmit={submit} className="mt-6 space-y-4">
          {error && <p className="rounded-xl border border-red-500/40 bg-red-950/40 px-4 py-3 text-sm text-red-200">{error}</p>}
          <div><label className="field-label" htmlFor="name">Full name</label><input id="name" autoComplete="name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="field-input" />{errors.name && <p className="mt-1 text-xs text-red-400">{errors.name}</p>}</div>
          <div><label className="field-label" htmlFor="email">Email</label><input id="email" type="email" autoComplete="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="field-input" />{errors.email && <p className="mt-1 text-xs text-red-400">{errors.email}</p>}</div>
          <div><label className="field-label" htmlFor="phone">Phone (optional)</label><input id="phone" autoComplete="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="field-input" /></div>
          <div>
            <label className="field-label" htmlFor="password">Password</label>
            <input id="password" type="password" autoComplete="new-password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="field-input" />
            <p className="mt-1 text-[11px] text-white/40">At least 8 characters, with a letter and a number.</p>
            {errors.password && <p className="mt-1 text-xs text-red-400">{errors.password}</p>}
          </div>
          <button type="submit" disabled={busy} className="btn-primary w-full">{busy ? 'Creating…' : 'Create account'}</button>
        </form>
        <p className="mt-5 text-center text-sm text-white/50">Already have an account? <Link to="/login" className="text-accent">Sign in</Link></p>
      </div>
    </div>
  );
}
