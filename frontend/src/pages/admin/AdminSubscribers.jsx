import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Download, Trash2 } from 'lucide-react';
import api, { apiErrorMessage } from '../../lib/api';
import { AdminHeader, DataTable, EmptyRow, Panel } from '../../components/admin/AdminUI';
import { formatDate } from '../../lib/format';

export default function AdminSubscribers() {
  const [subscribers, setSubscribers] = useState([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/subscribers');
      setSubscribers(data.subscribers);
    } catch (error) {
      toast.error(apiErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function remove(subscriber) {
    if (!window.confirm(`Remove ${subscriber.email} from the newsletter?`)) return;
    try {
      await api.delete(`/admin/subscribers/${subscriber._id}`);
      toast.success('Subscriber removed');
      setSubscribers((current) => current.filter((entry) => entry._id !== subscriber._id));
    } catch (error) {
      toast.error(apiErrorMessage(error));
    }
  }

  function exportCsv() {
    const rows = [['email', 'source', 'joined', 'status'], ...subscribers.map((subscriber) => [
      subscriber.email,
      subscriber.source || 'website',
      new Date(subscriber.createdAt).toISOString(),
      subscriber.isActive ? 'active' : 'inactive',
    ])];
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `generations-wear-subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <AdminHeader
        eyebrow="Audience"
        title="Subscribers"
        description="The family letter list. Export for campaigns outside the dashboard."
      >
        <button type="button" onClick={exportCsv} disabled={subscribers.length === 0} className="btn-outline py-2.5 text-[10px]">
          <Download size={13} /> Export CSV
        </button>
      </AdminHeader>

      <div className="mt-4">
        <Panel>
          <div className="flex items-center justify-between border-b border-ink/10 px-4 py-3">
            <p className="text-[10px] text-muted">{subscribers.length} subscribers</p>
          </div>
          {loading ? (
            <div className="space-y-2 p-4">
              {Array.from({ length: 6 }).map((_, index) => <div key={index} className="skeleton h-12 w-full" />)}
            </div>
          ) : (
            <DataTable columns={['Email', 'Source', 'Joined', 'Status', '']}>
              {subscribers.length === 0 ? (
                <EmptyRow colSpan={5}>No newsletter subscribers yet.</EmptyRow>
              ) : (
                subscribers.map((subscriber) => (
                  <tr key={subscriber._id} className="hover:bg-cream/60">
                    <td className="px-4 py-3 text-[11px] font-medium">{subscriber.email}</td>
                    <td className="px-4 py-3 text-[11px] capitalize text-muted">{subscriber.source || 'website'}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-[11px] text-muted">{formatDate(subscriber.createdAt)}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-block px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.1em] ${subscriber.isActive ? 'bg-[#E7EEE4] text-[#3F6440]' : 'bg-[#F4E3E2] text-[#8A3B36]'}`}>
                        {subscriber.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button type="button" onClick={() => remove(subscriber)} aria-label={`Remove ${subscriber.email}`} className="p-1.5 text-muted hover:text-[#8A3B36]">
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </DataTable>
          )}
        </Panel>
      </div>
    </div>
  );
}
