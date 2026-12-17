import { useEffect, useState } from 'react';
import { moderateReview, reviews as fetchReviews } from '../../services/admin.js';
import { Loading, Panel, StatusPill, Table } from '../../components/admin/AdminUI.jsx';
import { useToast } from '../../context/ToastContext.jsx';

export default function AdminReviews() {
  const [rows, setRows] = useState(null);
  const toast = useToast();

  const load = () => fetchReviews().then((res) => setRows(res.data.reviews)).catch(() => setRows([]));
  useEffect(load, []);

  const moderate = async (id, status) => {
    try { await moderateReview(id, status); toast.success('Review updated.'); load(); } catch (err) { toast.error(err.message); }
  };

  if (!rows) return <Loading />;

  return (
    <div className="space-y-5">
      <header>
        <p className="text-[11px] uppercase tracking-[0.18em] text-accent">Reviews</p>
        <h1 className="mt-1 font-display text-3xl">{rows.length} reviews</h1>
      </header>
      <Panel title="Moderation">
        <Table head={['Product', 'Customer', 'Rating', 'Review', 'Status', '']}>
          {rows.map((r) => (
            <tr key={r._id}>
              <td className="px-4 py-3 text-xs">{r.product?.name}</td>
              <td className="px-4 py-3 text-xs">{r.name}{r.verifiedPurchase && <span className="ml-1 text-[10px] text-emerald-400">verified</span>}</td>
              <td className="px-4 py-3">{r.rating}★</td>
              <td className="max-w-xs px-4 py-3 text-xs text-white/60">{r.title ? <b>{r.title}: </b> : null}{r.body.slice(0, 120)}</td>
              <td className="px-4 py-3"><StatusPill status={r.status} /></td>
              <td className="px-4 py-3 text-right">
                <button type="button" onClick={() => moderate(r._id, 'approved')} className="text-xs uppercase tracking-wider text-emerald-400">Approve</button>
                <button type="button" onClick={() => moderate(r._id, 'rejected')} className="ml-3 text-xs uppercase tracking-wider text-red-400">Reject</button>
              </td>
            </tr>
          ))}
        </Table>
      </Panel>
    </div>
  );
}
