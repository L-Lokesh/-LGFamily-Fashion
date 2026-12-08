import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Package } from 'lucide-react';
import api from '../lib/api';
import SmartImage from '../components/SmartImage';
import { EmptyState, ErrorState } from '../components/States';
import { STATUS_STYLES, formatDate } from '../lib/format';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(false);
    api
      .get('/orders/my', { params: { page, limit: 8, ...(status ? { status } : {}) } })
      .then(({ data }) => {
        if (!active) return;
        setOrders(data.orders);
        setPagination(data.pagination);
      })
      .catch(() => active && setError(true))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [page, status, reloadKey]);

  return (
    <div className="container-luxe py-10 lg:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink/10 pb-6">
        <div>
          <p className="eyebrow">Order history</p>
          <h1 className="mt-2 font-serif text-4xl sm:text-5xl">My orders</h1>
        </div>
        <Link to="/shop" className="btn-ghost">Continue shopping <ChevronRight size={13} /></Link>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {['', 'Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map((value) => (
          <button
            key={value || 'all'}
            type="button"
            onClick={() => {
              setStatus(value);
              setPage(1);
            }}
            className={`border px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] transition ${
              status === value ? 'border-ink bg-ink text-white' : 'border-ink/15 hover:border-ink'
            }`}
          >
            {value || 'All'}
          </button>
        ))}
      </div>

      <div className="mt-8">
        {error ? (
          <ErrorState onRetry={() => setReloadKey((value) => value + 1)} />
        ) : loading ? (
          <div className="space-y-4">
            {[0, 1].map((index) => <div key={index} className="skeleton h-40 w-full" />)}
          </div>
        ) : orders.length === 0 ? (
          <EmptyState
            icon={Package}
            title="No orders yet"
            description={status ? `You have no ${status.toLowerCase()} orders.` : 'When you place an order, it will appear here with live tracking.'}
            actionLabel="Start shopping"
            actionTo="/shop"
          />
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <article key={order._id} className="border border-ink/10">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 bg-cream/60 px-4 py-3 sm:px-5">
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
                    <div>
                      <p className="text-[9px] uppercase tracking-[0.14em] text-muted">Order</p>
                      <p className="text-[12px] font-semibold">{order.orderNumber}</p>
                    </div>
                    <div>
                      <p className="text-[9px] uppercase tracking-[0.14em] text-muted">Placed</p>
                      <p className="text-[12px]">{formatDate(order.createdAt)}</p>
                    </div>
                    <div>
                      <p className="text-[9px] uppercase tracking-[0.14em] text-muted">Total</p>
                      <p className="text-[12px] font-semibold">₹{order.totalPrice.toLocaleString('en-IN')}</p>
                    </div>
                  </div>
                  <span className={`px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.12em] ${STATUS_STYLES[order.status] || 'bg-cream'}`}>
                    {order.status}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-4 p-4 sm:p-5">
                  <div className="flex -space-x-3">
                    {order.items.slice(0, 4).map((item) => (
                      <SmartImage
                        key={`${item.variantId}`}
                        src={item.image}
                        alt={item.name}
                        className="h-16 w-14 border-2 border-paper object-cover"
                      />
                    ))}
                    {order.items.length > 4 && (
                      <span className="grid h-16 w-14 place-items-center border-2 border-paper bg-cream text-[10px] text-muted">
                        +{order.items.length - 4}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12px] font-medium">
                      {order.items[0]?.name}
                      {order.items.length > 1 ? ` + ${order.items.length - 1} more` : ''}
                    </p>
                    <p className="mt-1 text-[10px] text-muted">
                      {order.items.reduce((sum, item) => sum + item.quantity, 0)} item(s) · {order.paymentMethod}
                    </p>
                  </div>
                  <Link to={`/orders/${order._id}`} className="btn-outline py-2.5 text-[10px]">
                    View order <ChevronRight size={12} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}

        {pagination.pages > 1 && (
          <div className="mt-8 flex items-center justify-center gap-2">
            <button type="button" disabled={page <= 1} onClick={() => setPage((value) => value - 1)} className="border border-ink/20 px-3 py-2 text-[10px] uppercase disabled:opacity-30">
              Previous
            </button>
            <span className="text-[10px] text-muted">Page {pagination.page} of {pagination.pages}</span>
            <button type="button" disabled={page >= pagination.pages} onClick={() => setPage((value) => value + 1)} className="border border-ink/20 px-3 py-2 text-[10px] uppercase disabled:opacity-30">
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
