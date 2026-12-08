import { ChevronLeft, ChevronRight } from 'lucide-react';

export function AdminHeader({ eyebrow, title, description, children }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink/10 pb-5">
      <div>
        {eyebrow && <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-gold">{eyebrow}</p>}
        <h1 className="mt-1.5 font-serif text-3xl sm:text-4xl">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-[12px] leading-5 text-muted">{description}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

export function StatCard({ label, value, icon: Icon, hint }) {
  return (
    <div className="border border-ink/10 bg-paper p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-muted">{label}</p>
        {Icon && <Icon size={17} strokeWidth={1.4} className="text-gold" />}
      </div>
      <p className="mt-3 font-serif text-3xl leading-none">{value}</p>
      {hint && <p className="mt-1.5 text-[10px] text-muted">{hint}</p>}
    </div>
  );
}

export function Panel({ title, description, children, action }) {
  return (
    <section className="border border-ink/10 bg-paper">
      {(title || action) && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/10 px-4 py-3.5">
          <div>
            {title && <h2 className="text-[12px] font-semibold uppercase tracking-[0.12em]">{title}</h2>}
            {description && <p className="mt-0.5 text-[10px] text-muted">{description}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function DataTable({ columns, children }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[680px] border-collapse text-left">
        <thead>
          <tr className="border-b border-ink/10 bg-cream/70">
            {columns.map((column) => (
              <th key={column} className="whitespace-nowrap px-4 py-2.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-muted">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-ink/10">{children}</tbody>
      </table>
    </div>
  );
}

export function Pagination({ pagination, onPage }) {
  if (!pagination || pagination.pages <= 1) return null;
  const { page, pages, total } = pagination;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 px-4 py-3">
      <p className="text-[10px] text-muted">
        Page {page} of {pages} · {total} records
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPage(page - 1)}
          className="inline-flex items-center gap-1 border border-ink/15 px-2.5 py-1.5 text-[10px] disabled:opacity-30"
        >
          <ChevronLeft size={12} /> Prev
        </button>
        <button
          type="button"
          disabled={page >= pages}
          onClick={() => onPage(page + 1)}
          className="inline-flex items-center gap-1 border border-ink/15 px-2.5 py-1.5 text-[10px] disabled:opacity-30"
        >
          Next <ChevronRight size={12} />
        </button>
      </div>
    </div>
  );
}

export function StatusPill({ status }) {
  const styles = {
    Pending: 'bg-[#F4EAD8] text-[#8A6425]',
    Confirmed: 'bg-[#E7EEE4] text-[#3F6440]',
    Processing: 'bg-[#E9E6F3] text-[#544A78]',
    Shipped: 'bg-[#E3EDF3] text-[#2F5A72]',
    Delivered: 'bg-[#E4EEE6] text-[#2F5B3A]',
    Cancelled: 'bg-[#F4E3E2] text-[#8A3B36]',
  };
  return (
    <span className={`inline-block px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.1em] ${styles[status] || 'bg-cream text-muted'}`}>
      {status}
    </span>
  );
}

export function Modal({ open, title, onClose, children, size = 'max-w-2xl' }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/45 p-0 sm:items-center sm:p-6">
      <button type="button" aria-label="Close dialog" className="absolute inset-0" onClick={onClose} />
      <div className={`relative max-h-[92vh] w-full ${size} overflow-y-auto bg-paper shadow-soft`}>
        <div className="sticky top-0 flex items-center justify-between border-b border-ink/10 bg-paper px-5 py-4">
          <h2 className="font-serif text-xl">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close dialog" className="text-muted hover:text-ink">
            ✕
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

export function EmptyRow({ colSpan, children }) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-4 py-10 text-center text-[12px] text-muted">
        {children}
      </td>
    </tr>
  );
}
