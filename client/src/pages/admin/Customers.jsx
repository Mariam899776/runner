import { useEffect, useState } from 'react';
import { customers as fetchCustomers, setCustomerRole } from '../../services/admin.js';
import { money } from '../../services/api.js';
import { Loading, Panel, StatusPill, Table } from '../../components/admin/AdminUI.jsx';
import { useToast } from '../../context/ToastContext.jsx';

export default function AdminCustomers() {
  const [rows, setRows] = useState(null);
  const toast = useToast();

  const load = () => fetchCustomers().then((res) => setRows(res.data.customers)).catch(() => setRows([]));
  useEffect(load, []);

  const changeRole = async (id, role) => {
    try { await setCustomerRole(id, role); toast.success('Role updated.'); load(); } catch (err) { toast.error(err.message); }
  };

  if (!rows) return <Loading />;

  return (
    <div className="space-y-5">
      <header>
        <p className="text-[11px] uppercase tracking-[0.18em] text-accent">Customers</p>
        <h1 className="mt-1 font-display text-3xl">{rows.length} accounts</h1>
      </header>
      <Panel title="Customers">
        <Table head={['Name', 'Email', 'Orders', 'Spent', 'Joined', 'Role']}>
          {rows.map((c) => (
            <tr key={c._id}>
              <td className="px-4 py-3">{c.name}</td>
              <td className="px-4 py-3 text-xs text-white/60">{c.email}</td>
              <td className="px-4 py-3">{c.orders}</td>
              <td className="px-4 py-3">{money(c.spent)}</td>
              <td className="px-4 py-3 text-xs text-white/40">{new Date(c.createdAt).toLocaleDateString()}</td>
              <td className="px-4 py-3">
                <select value={c.role || 'customer'} onChange={(e) => changeRole(c._id, e.target.value)} className="rounded-lg border border-white/15 bg-ink-800 px-2 py-1.5 text-xs">
                  <option value="customer">customer</option>
                  <option value="admin">admin</option>
                </select>
              </td>
            </tr>
          ))}
        </Table>
      </Panel>
    </div>
  );
}
