import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { dashboard } from '../../services/admin.js';
import { money } from '../../services/api.js';
import { Kpi, Loading, Panel, StatusPill, Table } from '../../components/admin/AdminUI.jsx';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => { dashboard().then((res) => setData(res.data)).catch((err) => setError(err.message)); }, []);

  if (error) return <p className="rounded-xl border border-red-500/40 bg-red-950/30 p-4 text-sm text-red-200">{error}</p>;
  if (!data) return <Loading />;

  return (
    <div className="space-y-6">
      <header>
        <p className="text-[11px] uppercase tracking-[0.18em] text-accent">Overview</p>
        <h1 className="mt-1 font-display text-3xl">Store control</h1>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label="Revenue" value={money(data.revenue)} hint={`${data.paidOrders} paid orders`} />
        <Kpi label="Orders" value={data.orders} hint={`${data.pendingOrders} pending`} />
        <Kpi label="Products" value={data.products} />
        <Kpi label="Customers" value={data.customers} />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Recent orders" action={<Link to="/admin/orders" className="text-xs uppercase tracking-wider text-accent">All orders</Link>}>
          <Table head={['Order', 'Customer', 'Total', 'Status']}>
            {data.recentOrders.map((o) => (
              <tr key={o._id}>
                <td className="px-4 py-3 font-mono text-xs">{o.orderNumber}</td>
                <td className="px-4 py-3">{o.customer?.name}</td>
                <td className="px-4 py-3">{money(o.total)}</td>
                <td className="px-4 py-3"><StatusPill status={o.status} /></td>
              </tr>
            ))}
          </Table>
        </Panel>

        <Panel title="Low stock" action={<Link to="/admin/inventory" className="text-xs uppercase tracking-wider text-accent">Inventory</Link>}>
          {data.lowStock.length === 0 ? <p className="px-5 py-10 text-center text-sm text-white/40">Everything is stocked.</p> : (
            <Table head={['Product', 'Sizes at 2 or fewer']}>
              {data.lowStock.map((p) => (
                <tr key={p._id}>
                  <td className="px-4 py-3">{p.name}</td>
                  <td className="px-4 py-3 text-xs text-white/60">{p.variants.filter((v) => v.stock <= 2).map((v) => `${v.color} ${v.size} (${v.stock})`).join(', ')}</td>
                </tr>
              ))}
            </Table>
          )}
        </Panel>
      </div>

      <Panel title="Best sellers">
        <Table head={['Product', 'Sold', 'Price']}>
          {data.bestSelling.map((p) => (
            <tr key={p._id}>
              <td className="px-4 py-3">{p.name}</td>
              <td className="px-4 py-3">{p.soldCount}</td>
              <td className="px-4 py-3">{money(p.price)}</td>
            </tr>
          ))}
        </Table>
      </Panel>
    </div>
  );
}
