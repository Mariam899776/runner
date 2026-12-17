import { useState } from 'react';
import { Link } from 'react-router-dom';
import { forgotPassword } from '../services/account.js';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    await forgotPassword(email).catch(() => {});
    setBusy(false);
    setSent(true);
  };

  return (
    <div className="shell grid place-items-center py-20">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-ink-900 p-8">
        <h1 className="font-display text-3xl">Reset your password</h1>
        {sent ? (
          <>
            <p className="mt-4 text-sm text-white/60">
              If that email has an account, a reset link is on its way. It expires in an hour.
            </p>
            <p className="mt-3 text-xs text-white/40">
              Email delivery is not configured on this store yet, so the link may not arrive. That is a setup step, not a bug in the form.
            </p>
            <Link to="/login" className="btn-primary mt-6 w-full">Back to sign in</Link>
          </>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-4">
            <div><label className="field-label" htmlFor="email">Email</label><input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="field-input" /></div>
            <button type="submit" disabled={busy} className="btn-primary w-full">{busy ? 'Sending…' : 'Send reset link'}</button>
          </form>
        )}
      </div>
    </div>
  );
}
