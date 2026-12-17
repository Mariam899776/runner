import { Mail, MapPin, MessageSquare } from 'lucide-react';
import { useState } from 'react';
import { sendContact } from '../services/catalog.js';
import { useToast } from '../context/ToastContext.jsx';

export default function Contact() {
  const toast = useToast();
  const [form, setForm] = useState({ name: '', email: '', subject: '', body: '' });
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await sendContact(form);
      setSent(true);
      toast.success('Message sent. We reply within one working day.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="shell grid gap-10 py-16 lg:grid-cols-2">
      <div>
        <p className="eyebrow">Contact</p>
        <h1 className="mt-2 font-display text-4xl">Talk to a human.</h1>
        <p className="mt-3 max-w-md text-sm text-white/60">
          Sizing questions, an order that needs a hand, or a wholesale enquiry. We answer every message,
          usually within a working day.
        </p>
        <div className="mt-8 space-y-4 text-sm text-white/60">
          <p className="flex items-center gap-3"><Mail width={16} height={16} className="text-accent" /> hello@runner.store</p>
          <p className="flex items-center gap-3"><MessageSquare width={16} height={16} className="text-accent" /> Support hours 9:00–18:00, Sunday to Thursday</p>
          <p className="flex items-center gap-3"><MapPin width={16} height={16} className="text-accent" /> Cairo, Egypt</p>
        </div>
      </div>

      {sent ? (
        <div className="grid h-fit place-items-center gap-3 rounded-2xl border border-white/10 bg-ink-900 p-10 text-center">
          <p className="font-display text-2xl">Message sent.</p>
          <p className="text-sm text-white/50">We have it, and we will reply by email.</p>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4 rounded-2xl border border-white/10 bg-ink-900 p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="field-label" htmlFor="name">Name</label><input id="name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="field-input" /></div>
            <div><label className="field-label" htmlFor="email">Email</label><input id="email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="field-input" /></div>
          </div>
          <div><label className="field-label" htmlFor="subject">Subject</label><input id="subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="field-input" /></div>
          <div><label className="field-label" htmlFor="body">Message</label><textarea id="body" rows={5} required value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} className="field-input" /></div>
          <button type="submit" disabled={busy} className="btn-primary w-full">{busy ? 'Sending…' : 'Send message'}</button>
        </form>
      )}
    </div>
  );
}
