import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { resetPassword } from '../services/account.js';
import { useToast } from '../context/ToastContext.jsx';

export default function ResetPassword() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await resetPassword(params.get('token') || '', password);
      toast.success('Password updated. You are signed in.');
      navigate('/account', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="shell grid place-items-center py-20">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-ink-900 p-8">
        <h1 className="font-display text-3xl">Set a new password</h1>
        <form onSubmit={submit} className="mt-6 space-y-4">
          {error && <p className="rounded-xl border border-red-500/40 bg-red-950/40 px-4 py-3 text-sm text-red-200">{error}</p>}
          <div><label className="field-label" htmlFor="password">New password</label><input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="field-input" /></div>
          <button type="submit" disabled={busy} className="btn-primary w-full">{busy ? 'Saving…' : 'Save password'}</button>
        </form>
      </div>
    </div>
  );
}
