export function Panel({ title, action, children }) {
  return (
    <section className="rounded-2xl border border-white/10 bg-ink-900">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
        <h2 className="font-display text-base uppercase tracking-[0.12em]">{title}</h2>
        {action}
      </header>
      {children}
    </section>
  );
}

export function Table({ head, children }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-sm">
        <thead>
          <tr className="text-left text-[10px] uppercase tracking-[0.14em] text-white/40">
            {head.map((h) => <th key={h} className="whitespace-nowrap px-4 py-3 font-semibold">{h}</th>)}
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">{children}</tbody>
      </table>
    </div>
  );
}

export function Kpi({ label, value, hint }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-ink-900 p-5">
      <p className="text-[10px] uppercase tracking-[0.16em] text-white/40">{label}</p>
      <p className="mt-2 font-display text-2xl">{value}</p>
      {hint && <p className="mt-1 text-xs text-white/40">{hint}</p>}
    </div>
  );
}

export function StatusPill({ status, label }) {
  const tone = status === 'delivered' || status === 'approved' || status === 'paid'
    ? 'bg-emerald-500/15 text-emerald-400'
    : status === 'cancelled' || status === 'rejected' || status === 'failed'
      ? 'bg-red-500/15 text-red-400'
      : 'bg-accent/15 text-accent';
  return <span className={`rounded-full px-2.5 py-1 text-[10px] uppercase tracking-wider ${tone}`}>{label || status}</span>;
}

export function Empty({ children }) {
  return <p className="px-5 py-12 text-center text-sm text-white/40">{children}</p>;
}

export function Loading() {
  return <div className="grid place-items-center py-16"><span className="h-7 w-7 animate-spin rounded-full border-2 border-white/15 border-t-accent" /></div>;
}
