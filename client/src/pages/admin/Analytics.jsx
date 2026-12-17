import { useEffect, useState } from 'react';
import { analytics } from '../../services/admin.js';
import { money } from '../../services/api.js';
import { Loading, Panel, Table } from '../../components/admin/AdminUI.jsx';

export default function AdminAnalytics() {
  const [data, setData] = useState(null);
  const [days, setDays] = useState(30);

  useEffect(() => { analytics(days).then((res) => setData(res.data)).catch(() => setData(null)); }, [days]);

  if (!data) return <Loading />;
  const max = Math.max(1, ...data.salesByDay.map((d) => d.total));

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-accent">Analytics</p>
          <h1 className="mt-1 font-display text-3xl">Last {data.days} days</h1>
        </div>
        <select value={days} onChange={(e) => setDays(Number(e.target.value))} className="rounded-xl border border-white/15 bg-ink-800 px-3 py-2 text-sm">
          {[7, 30, 90, 180].map((d) => <option key={d} value={d}>Last {d} days</option>)}
        </select>
      </header>

      <Panel title="Revenue by day">
        <div className="flex h-56 items-end gap-1 overflow-x-auto px-5 py-4">
          {data.salesByDay.length === 0 && <p className="text-sm text-white/40">No sales in this window yet.</p>}
          {data.salesByDay.map((d) => (
            <div key={d._id} className="group relative flex-1" style={{ minWidth: 8 }}>
              <div className="rounded-t bg-accent/70 transition-colors group-hover:bg-accent" style={{ height: `${Math.max(4, (d.total / max) * 190)}px` }} />
              <span className="pointer-events-none absolute -top-8 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded bg-ink-700 px-2 py-1 text-[10px] group-hover:block">
                {d._id} · {money(d.total)}
              </span>
            </div>
          ))}
        </div>
      </Panel>

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Revenue by category">
          <Table head={['Category', 'Units', 'Revenue']}>
            {data.byCategory.map((c) => (
              <tr key={c._id || 'none'}><td className="px-4 py-3">{c._id || 'Uncategorised'}</td><td className="px-4 py-3">{c.units}</td><td className="px-4 py-3">{money(c.revenue)}</td></tr>
            ))}
          </Table>
        </Panel>
        <Panel title="Top products">
          <Table head={['Product', 'Units', 'Revenue']}>
            {data.topProducts.map((p) => (
              <tr key={p._id}><td className="px-4 py-3">{p._id}</td><td className="px-4 py-3">{p.units}</td><td className="px-4 py-3">{money(p.revenue)}</td></tr>
            ))}
          </Table>
        </Panel>
      </div>

      <Panel title="Order status mix">
        <div className="flex flex-wrap gap-3 p-5">
          {data.statusMix.map((s) => (
            <span key={s._id} className="rounded-full border border-white/10 px-3 py-1.5 text-xs capitalize">{s._id}: {s.count}</span>
          ))}
        </div>
      </Panel>
    </div>
  );
}
