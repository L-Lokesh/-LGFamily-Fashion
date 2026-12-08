import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Search, UserCheck, UserX } from 'lucide-react';
import api, { apiErrorMessage } from '../../lib/api';
import { AdminHeader, DataTable, EmptyRow, Pagination, Panel } from '../../components/admin/AdminUI';
import { formatDate } from '../../lib/format';

export default function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [term, setTerm] = useState('');
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState('');

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/customers', { params: { page, limit: 15, ...(term ? { search: term } : {}) } });
      setCustomers(data.customers);
      setPagination(data.pagination);
    } catch (error) {
      toast.error(apiErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, term]);

  async function toggle(customer) {
    if (customer.isActive && !window.confirm(`Disable ${customer.name}'s account? They will not be able to sign in.`)) return;
    setBusyId(customer._id);
    try {
      const { data } = await api.patch(`/admin/customers/${customer._id}`, { isActive: !customer.isActive });
      toast.success(data.message);
      setCustomers((current) =>
        current.map((entry) => (entry._id === customer._id ? { ...entry, isActive: data.user ? !customer.isActive : entry.isActive } : entry))
      );
    } catch (error) {
      toast.error(apiErrorMessage(error));
    } finally {
      setBusyId('');
    }
  }

  return (
    <div>
      <AdminHeader
        eyebrow="Community"
        title="Customers"
        description="Registered accounts, their order history and account status."
      />

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setPage(1);
            setTerm(search.trim());
          }}
          className="flex items-center border border-ink/15 bg-paper"
        >
          <Search size={14} className="ml-3 text-muted" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search name or email"
            className="w-56 border-0 bg-transparent px-2.5 py-2 text-[12px] focus:outline-none sm:w-72"
            aria-label="Search customers"
          />
          <button type="submit" className="border-l border-ink/10 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.1em]">
            Search
          </button>
        </form>
        {term && (
          <button type="button" onClick={() => { setSearch(''); setTerm(''); setPage(1); }} className="text-[10px] text-gold underline">
            Clear
          </button>
        )}
        <span className="ml-auto text-[10px] text-muted">{pagination.total} customers</span>
      </div>

      <div className="mt-4">
        <Panel>
          {loading ? (
            <div className="space-y-2 p-4">
              {Array.from({ length: 8 }).map((_, index) => <div key={index} className="skeleton h-14 w-full" />)}
            </div>
          ) : (
            <>
              <DataTable columns={['Customer', 'Phone', 'Joined', 'Orders', 'Spent', 'Status', '']}>
                {customers.length === 0 ? (
                  <EmptyRow colSpan={7}>No customers match this search.</EmptyRow>
                ) : (
                  customers.map((customer) => (
                    <tr key={customer._id} className="hover:bg-cream/60">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-cream font-serif text-sm text-gold">
                            {customer.name?.charAt(0) || '?'}
                          </span>
                          <div>
                            <p className="text-[11px] font-medium">{customer.name}</p>
                            <p className="text-[10px] text-muted">{customer.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-[11px] text-muted">{customer.phone || '—'}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-[11px] text-muted">{formatDate(customer.createdAt)}</td>
                      <td className="px-4 py-3 text-[11px]">{customer.orderCount}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-[11px] font-semibold">₹{Number(customer.totalSpent || 0).toLocaleString('en-IN')}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-block px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.1em] ${customer.isActive ? 'bg-[#E7EEE4] text-[#3F6440]' : 'bg-[#F4E3E2] text-[#8A3B36]'}`}>
                          {customer.isActive ? 'Active' : 'Disabled'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => toggle(customer)}
                          disabled={busyId === customer._id}
                          className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wide text-muted hover:text-ink disabled:opacity-30"
                        >
                          {customer.isActive ? <UserX size={12} /> : <UserCheck size={12} />}
                          {customer.isActive ? 'Disable' : 'Enable'}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </DataTable>
              <Pagination pagination={pagination} onPage={setPage} />
            </>
          )}
        </Panel>
      </div>
    </div>
  );
}
