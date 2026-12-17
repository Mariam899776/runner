import { useEffect, useState } from 'react';
import { settings as fetchSettings } from '../../services/admin.js';
import { Loading, Panel, StatusPill } from '../../components/admin/AdminUI.jsx';

export default function AdminSettings() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => { fetchSettings().then((res) => setData(res.data)).catch((err) => setError(err.message)); }, []);

  if (error) return <p className="rounded-xl border border-red-500/40 bg-red-950/30 p-4 text-sm text-red-200">{error}</p>;
  if (!data) return <Loading />;

  return (
    <div className="space-y-6">
      <header>
        <p className="text-[11px] uppercase tracking-[0.18em] text-accent">Store</p>
        <h1 className="mt-1 font-display text-3xl">Settings</h1>
        <p className="mt-1 text-sm text-white/40">What this deployment has configured, read live from the server.</p>
      </header>
      <Panel title="Integrations">
        <div className="divide-y divide-white/5">
          {Object.entries(data.integrations).map(([key, value]) => (
            <div key={key} className="flex items-center justify-between px-5 py-3 text-sm">
              <span className="capitalize">{key}</span>
              <StatusPill status={value.configured ? 'approved' : 'pending'} label={value.configured ? 'configured' : 'not configured'} />
            </div>
          ))}
        </div>
      </Panel>
      <Panel title="Store data">
        <div className="grid grid-cols-2 gap-3 p-5 sm:grid-cols-3 lg:grid-cols-5">
          {Object.entries(data.counts).map(([key, value]) => (
            <div key={key} className="rounded-xl border border-white/10 p-3">
              <p className="text-[11px] uppercase tracking-wider text-white/40">{key}</p>
              <p className="mt-1 font-display text-xl">{value}</p>
            </div>
          ))}
        </div>
      </Panel>
      <Panel title="Environment">
        <div className="space-y-2 p-5 text-sm text-white/60">
          <p>Runtime: <span className="text-white">{data.environment}</span></p>
          <p>Currency: <span className="text-white">{data.currency}</span> (prices stored in cents)</p>
          <p>Store name: <span className="text-white">{data.storeName}</span></p>
        </div>
      </Panel>
    </div>
  );
}
