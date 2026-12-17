import { useEffect, useState } from 'react';
import { messages as fetchMessages } from '../../services/admin.js';
import { Loading, Panel, Table } from '../../components/admin/AdminUI.jsx';

export default function AdminMessages() {
  const [data, setData] = useState(null);
  useEffect(() => { fetchMessages().then((res) => setData(res.data)).catch(() => setData({ messages: [], subscribers: 0 })); }, []);
  if (!data) return <Loading />;

  return (
    <div className="space-y-5">
      <header>
        <p className="text-[11px] uppercase tracking-[0.18em] text-accent">Inbox</p>
        <h1 className="mt-1 font-display text-3xl">Messages</h1>
        <p className="mt-1 text-sm text-white/40">{data.subscribers} newsletter subscribers</p>
      </header>
      <Panel title={`Contact messages (${data.messages.length})`}>
        {data.messages.length === 0 ? <p className="px-5 py-12 text-center text-sm text-white/40">No messages yet.</p> : (
          <Table head={['From', 'Subject', 'Message', 'When']}>
            {data.messages.map((m) => (
              <tr key={m._id}>
                <td className="px-4 py-3"><span className="block">{m.name}</span><span className="text-[11px] text-white/40">{m.email}</span></td>
                <td className="px-4 py-3 text-xs">{m.subject || '—'}</td>
                <td className="max-w-md px-4 py-3 text-xs text-white/60">{m.body}</td>
                <td className="px-4 py-3 text-xs text-white/40">{new Date(m.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </Table>
        )}
      </Panel>
    </div>
  );
}
