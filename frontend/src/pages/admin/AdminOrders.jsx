import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Eye, Search, Truck } from 'lucide-react';
import api, { apiErrorMessage } from '../../lib/api';
import { AdminHeader, DataTable, EmptyRow, Modal, Pagination, Panel, StatusPill } from '../../components/admin/AdminUI';
import SmartImage from '../../components/SmartImage';
import { ORDER_STATUSES, formatDate, formatDateTime } from '../../lib/format';

const TRANSITIONS = {
  Pending: ['Confirmed', 'Cancelled'],
  Confirmed: ['Processing', 'Cancelled'],
  Processing: ['Shipped', 'Cancelled'],
  Shipped: ['Delivered'],
  Delivered: [],
  Cancelled: [],
};

export default function AdminOrders() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [selected, setSelected] = useState(null);
  const [updating, setUpdating] = useState(false);

  const page = Number(searchParams.get('page') || 1);
  const status = searchParams.get('status') || '';
  const searchTerm = searchParams.get('search') || '';

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/orders', {
        params: { page, limit: 15, ...(status ? { status } : {}), ...(searchTerm ? { search: searchTerm } : {}) },
      });
      setOrders(data.orders);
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
  }, [page, status, searchTerm]);

  function updateParams(patch) {
    const next = new URLSearchParams(searchParams);
    Object.entries(patch).forEach(([key, value]) => {
      if (!value) next.delete(key);
      else next.set(key, value);
    });
    if (!('page' in patch)) next.delete('page');
    setSearchParams(next, { replace: true });
  }

  async function changeStatus(order, nextStatus) {
    if (nextStatus === 'Cancelled' && !window.confirm('Cancel this order and restore stock?')) return;
    setUpdating(true);
    try {
      const { data } = await api.patch(`/admin/orders/${order._id}/status`, { status: nextStatus });
      toast.success(data.message);
      setSelected(data.order);
      load();
    } catch (error) {
      toast.error(apiErrorMessage(error));
    } finally {
      setUpdating(false);
    }
  }

  return (
    <div>
      <AdminHeader
        eyebrow="Fulfilment"
        title="Orders"
        description="Move orders through the delivery flow. Cancelling returns stock to the catalogue automatically."
      />

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            updateParams({ search: search.trim() });
          }}
          className="flex items-center border border-ink/15 bg-paper"
        >
          <Search size={14} className="ml-3 text-muted" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Order number, customer or email"
            className="w-52 border-0 bg-transparent px-2.5 py-2 text-[12px] focus:outline-none sm:w-72"
            aria-label="Search orders"
          />
          <button type="submit" className="border-l border-ink/10 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.1em]">
            Search
          </button>
        </form>
        <select
          value={status}
          onChange={(event) => updateParams({ status: event.target.value })}
          className="border border-ink/15 bg-paper px-3 py-2 text-[11px] focus:border-gold focus:outline-none"
          aria-label="Filter by order status"
        >
          <option value="">All statuses</option>
          {ORDER_STATUSES.map((value) => (
            <option key={value} value={value}>{value}</option>
          ))}
        </select>
        {(status || searchTerm) && (
          <button type="button" onClick={() => setSearchParams({}, { replace: true })} className="text-[10px] text-gold underline">
            Clear
          </button>
        )}
        <span className="ml-auto text-[10px] text-muted">{pagination.total} orders</span>
      </div>

      <div className="mt-4">
        <Panel>
          {loading ? (
            <div className="space-y-2 p-4">
              {Array.from({ length: 8 }).map((_, index) => <div key={index} className="skeleton h-14 w-full" />)}
            </div>
          ) : (
            <>
              <DataTable columns={['Order', 'Customer', 'Placed', 'Items', 'Total', 'Payment', 'Status', '']}>
                {orders.length === 0 ? (
                  <EmptyRow colSpan={8}>No orders match these filters.</EmptyRow>
                ) : (
                  orders.map((order) => (
                    <tr key={order._id} className="hover:bg-cream/60">
                      <td className="whitespace-nowrap px-4 py-3">
                        <p className="text-[11px] font-semibold">{order.orderNumber}</p>
                        <p className="text-[9px] text-muted">{order.paymentMethod}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-[11px]">{order.user?.name || order.shippingAddress.fullName}</p>
                        <p className="text-[10px] text-muted">{order.user?.email || order.contactEmail}</p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-[11px] text-muted">{formatDate(order.createdAt)}</td>
                      <td className="px-4 py-3 text-[11px]">{order.items.reduce((sum, item) => sum + item.quantity, 0)}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-[11px] font-semibold">₹{order.totalPrice.toLocaleString('en-IN')}</td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <span className={`text-[9px] font-semibold uppercase tracking-[0.1em] ${order.paymentStatus === 'Paid' ? 'text-[#3F6440]' : 'text-[#8A6425]'}`}>
                          {order.paymentStatus}
                        </span>
                      </td>
                      <td className="px-4 py-3"><StatusPill status={order.status} /></td>
                      <td className="px-4 py-3 text-right">
                        <button type="button" onClick={() => setSelected(order)} className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wide text-gold hover:underline">
                          <Eye size={12} /> Open
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </DataTable>
              <Pagination pagination={pagination} onPage={(next) => updateParams({ page: next })} />
            </>
          )}
        </Panel>
      </div>

      <Modal open={Boolean(selected)} title={selected ? `Order ${selected.orderNumber}` : 'Order'} onClose={() => setSelected(null)}>
        {selected && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 pb-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.14em] text-muted">Placed</p>
                <p className="text-[12px]">{formatDateTime(selected.createdAt)}</p>
              </div>
              <StatusPill status={selected.status} />
              <div>
                <p className="text-[10px] uppercase tracking-[0.14em] text-muted">Payment</p>
                <p className="text-[12px]">{selected.paymentMethod} · {selected.paymentStatus}</p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">Ship to</p>
                <div className="mt-2 text-[12px] leading-6">
                  <p className="font-medium">{selected.shippingAddress.fullName}</p>
                  <p className="text-muted">{selected.shippingAddress.line1}{selected.shippingAddress.line2 ? `, ${selected.shippingAddress.line2}` : ''}</p>
                  <p className="text-muted">{selected.shippingAddress.city}, {selected.shippingAddress.state} — {selected.shippingAddress.pincode}</p>
                  <p className="text-muted">{selected.shippingAddress.phone}</p>
                  <p className="text-muted">{selected.contactEmail}</p>
                </div>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">Payment summary</p>
                <dl className="mt-2 space-y-1.5 text-[12px]">
                  <div className="flex justify-between"><dt className="text-muted">Items</dt><dd>₹{selected.itemsPrice.toLocaleString('en-IN')}</dd></div>
                  <div className="flex justify-between"><dt className="text-muted">Shipping</dt><dd>{selected.shippingPrice ? `₹${selected.shippingPrice}` : 'Free'}</dd></div>
                  <div className="flex justify-between border-t border-ink/10 pt-1.5 font-semibold"><dt>Total</dt><dd>₹{selected.totalPrice.toLocaleString('en-IN')}</dd></div>
                </dl>
              </div>
            </div>

            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">Items</p>
              <div className="mt-2 divide-y divide-ink/10 border border-ink/10">
                {selected.items.map((item, index) => (
                  <div key={`${item.variantId}-${index}`} className="flex items-center gap-3 p-3">
                    <SmartImage src={item.image} alt={item.name} className="h-14 w-11 shrink-0 object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11px] font-medium">{item.name}</p>
                      <p className="text-[10px] text-muted">{item.size} · {item.color} · SKU {item.sku}</p>
                    </div>
                    <p className="text-[10px] text-muted">×{item.quantity}</p>
                    <p className="text-[11px] font-semibold">₹{(item.price * item.quantity).toLocaleString('en-IN')}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                <Truck size={12} /> Update status
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {TRANSITIONS[selected.status]?.length === 0 && (
                  <p className="text-[11px] text-muted">This order has reached a final state.</p>
                )}
                {TRANSITIONS[selected.status]?.map((nextStatus) => (
                  <button
                    key={nextStatus}
                    type="button"
                    disabled={updating}
                    onClick={() => changeStatus(selected, nextStatus)}
                    className={`px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.1em] ${
                      nextStatus === 'Cancelled'
                        ? 'border border-[#8A3B36]/40 text-[#8A3B36] hover:bg-[#F4E3E2]'
                        : 'bg-ink text-white hover:bg-gold'
                    } disabled:opacity-40`}
                  >
                    Mark {nextStatus}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">Timeline</p>
              <ol className="mt-2 space-y-2 border-l border-ink/15 pl-4">
                {selected.statusHistory.map((entry, index) => (
                  <li key={index} className="text-[11px]">
                    <span className="font-medium">{entry.status}</span>
                    <span className="text-muted"> — {entry.note || 'Status updated'} · {formatDateTime(entry.at)}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
