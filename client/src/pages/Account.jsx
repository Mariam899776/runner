import { LogOut, MapPin, Package, User } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { addAddress, changePassword, deleteAddress, myOrders, updateProfile } from '../services/account.js';
import { money } from '../services/api.js';

export default function Account() {
  const { user, logout, refresh } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [tab, setTab] = useState('profile');
  const [profile, setProfile] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [orders, setOrders] = useState([]);
  const [address, setAddress] = useState({ label: 'Home', fullName: user?.name || '', phone: '', country: 'Egypt', city: '', area: '', address: '', building: '', apartment: '' });
  const [busy, setBusy] = useState(false);

  useEffect(() => { myOrders().then((res) => setOrders(res.data.orders)).catch(() => {}); }, []);

  const saveProfile = async (e) => {
    e.preventDefault();
    setBusy(true);
    try { await updateProfile(profile); await refresh(); toast.success('Profile saved.'); } catch (err) { toast.error(err.message); } finally { setBusy(false); }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    setBusy(true);
    try { await changePassword(passwords); setPasswords({ currentPassword: '', newPassword: '' }); toast.success('Password changed.'); } catch (err) { toast.error(err.message); } finally { setBusy(false); }
  };

  const saveAddress = async (e) => {
    e.preventDefault();
    setBusy(true);
    try { await addAddress(address); await refresh(); setAddress({ ...address, address: '', city: '', area: '' }); toast.success('Address saved.'); } catch (err) { toast.error(err.message); } finally { setBusy(false); }
  };

  const removeAddress = async (id) => {
    try { await deleteAddress(id); await refresh(); toast.success('Address removed.'); } catch (err) { toast.error(err.message); }
  };

  const TABS = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'addresses', label: 'Addresses', icon: MapPin },
    { id: 'orders', label: 'Orders', icon: Package },
  ];

  return (
    <div className="shell py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Your account</p>
          <h1 className="mt-2 font-display text-4xl">Hello, {user?.name?.split(' ')[0]}.</h1>
          <p className="text-sm text-white/50">{user?.email}</p>
        </div>
        <button type="button" onClick={async () => { await logout(); navigate('/'); }} className="btn-ghost"><LogOut width={15} height={15} /> Sign out</button>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[220px_1fr]">
        <nav className="flex gap-2 lg:flex-col">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button key={id} type="button" onClick={() => setTab(id)} aria-pressed={tab === id}
              className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm ${tab === id ? 'bg-accent/10 text-accent' : 'text-white/60 hover:bg-white/5'}`}>
              <Icon width={16} height={16} /> {label}
            </button>
          ))}
        </nav>

        <div className="space-y-6">
          {tab === 'profile' && (
            <>
              <form onSubmit={saveProfile} className="space-y-4 rounded-2xl border border-white/10 bg-ink-900 p-6">
                <h2 className="font-display text-lg">Personal information</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div><label className="field-label" htmlFor="name">Name</label><input id="name" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} className="field-input" /></div>
                  <div><label className="field-label" htmlFor="phone">Phone</label><input id="phone" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} className="field-input" /></div>
                </div>
                <button type="submit" disabled={busy} className="btn-primary">Save changes</button>
              </form>

              <form onSubmit={savePassword} className="space-y-4 rounded-2xl border border-white/10 bg-ink-900 p-6">
                <h2 className="font-display text-lg">Change password</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div><label className="field-label" htmlFor="current">Current password</label><input id="current" type="password" value={passwords.currentPassword} onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })} className="field-input" /></div>
                  <div><label className="field-label" htmlFor="next">New password</label><input id="next" type="password" value={passwords.newPassword} onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} className="field-input" /></div>
                </div>
                <button type="submit" disabled={busy} className="btn-primary">Update password</button>
              </form>
            </>
          )}

          {tab === 'addresses' && (
            <>
              <div className="space-y-3">
                {(user?.addresses || []).map((a) => (
                  <div key={a._id} className="flex items-start justify-between rounded-2xl border border-white/10 bg-ink-900 p-5">
                    <div className="text-sm text-white/70">
                      <p className="font-medium text-white">{a.label} {a.isDefault && <span className="ml-2 rounded-full bg-accent/15 px-2 py-0.5 text-[10px] uppercase text-accent">Default</span>}</p>
                      <p>{a.fullName} · {a.phone}</p>
                      <p>{[a.address, a.building, a.apartment, a.area, a.city, a.country].filter(Boolean).join(', ')}</p>
                    </div>
                    <button type="button" onClick={() => removeAddress(a._id)} className="text-xs uppercase tracking-wider text-white/40 hover:text-red-400">Remove</button>
                  </div>
                ))}
                {(user?.addresses || []).length === 0 && <p className="text-sm text-white/40">No saved addresses yet.</p>}
              </div>

              <form onSubmit={saveAddress} className="space-y-4 rounded-2xl border border-white/10 bg-ink-900 p-6">
                <h2 className="font-display text-lg">Add an address</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div><label className="field-label">Label</label><input value={address.label} onChange={(e) => setAddress({ ...address, label: e.target.value })} className="field-input" /></div>
                  <div><label className="field-label">Full name</label><input value={address.fullName} onChange={(e) => setAddress({ ...address, fullName: e.target.value })} className="field-input" required /></div>
                  <div><label className="field-label">Phone</label><input value={address.phone} onChange={(e) => setAddress({ ...address, phone: e.target.value })} className="field-input" required /></div>
                  <div><label className="field-label">Country</label><input value={address.country} onChange={(e) => setAddress({ ...address, country: e.target.value })} className="field-input" required /></div>
                  <div><label className="field-label">City</label><input value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} className="field-input" required /></div>
                  <div><label className="field-label">Area</label><input value={address.area} onChange={(e) => setAddress({ ...address, area: e.target.value })} className="field-input" /></div>
                  <div className="sm:col-span-2"><label className="field-label">Street address</label><input value={address.address} onChange={(e) => setAddress({ ...address, address: e.target.value })} className="field-input" required /></div>
                </div>
                <button type="submit" disabled={busy} className="btn-primary">Save address</button>
              </form>
            </>
          )}

          {tab === 'orders' && (
            <div className="rounded-2xl border border-white/10 bg-ink-900">
              <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
                <h2 className="font-display text-lg">Order history</h2>
                <Link to="/account/orders" className="text-xs uppercase tracking-wider text-accent">Full history</Link>
              </div>
              <div className="divide-y divide-white/5">
                {orders.slice(0, 5).map((o) => (
                  <Link key={o._id} to={`/account/orders/${o._id}`} className="flex items-center justify-between px-6 py-4 hover:bg-white/5">
                    <span>
                      <span className="block text-sm font-medium">{o.orderNumber}</span>
                      <span className="text-xs text-white/40">{new Date(o.createdAt).toLocaleDateString()} · {o.items.length} item{o.items.length > 1 ? 's' : ''}</span>
                    </span>
                    <span className="flex items-center gap-3 text-sm">
                      <span className={`rounded-full px-2 py-1 text-[10px] uppercase tracking-wider ${o.status === 'delivered' ? 'bg-emerald-500/15 text-emerald-400' : o.status === 'cancelled' ? 'bg-red-500/15 text-red-400' : 'bg-accent/15 text-accent'}`}>{o.status}</span>
                      {money(o.total)}
                    </span>
                  </Link>
                ))}
                {orders.length === 0 && <p className="px-6 py-10 text-center text-sm text-white/40">No orders yet.</p>}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
