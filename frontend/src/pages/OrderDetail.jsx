import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CheckCircle2, ChevronLeft, MapPin, Package, Truck, XCircle } from 'lucide-react';
import api, { apiErrorMessage } from '../lib/api';
import SmartImage from '../components/SmartImage';
import { ErrorState } from '../components/States';
import { STATUS_STYLES, formatDate, formatDateTime } from '../lib/format';

const CANCELLABLE = ['Pending', 'Confirmed', 'Processing'];
const TRACK = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered'];

export default function OrderDetail() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  async function load() {
    setLoading(true);
    setError(false);
    try {
      const { data } = await api.get(`/orders/${id}`);
      setOrder(data.order);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function cancelOrder() {
    const reason = window.prompt('Tell us why you are cancelling (optional):', 'Changed my mind');
    if (reason === null) return;
    setCancelling(true);
    try {
      const { data } = await api.post(`/orders/${id}/cancel`, { reason });
      setOrder(data.order);
      toast.success('Order cancelled — stock restored');
    } catch (err) {
      toast.error(apiErrorMessage(err));
    } finally {
      setCancelling(false);
    }
  }

  if (loading) {
    return (
      <div className="container-luxe py-14">
        <div className="skeleton h-8 w-56" />
        <div className="skeleton mt-6 h-56 w-full" />
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <div className="skeleton h-72 w-full" />
          <div className="skeleton h-72 w-full" />
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="container-luxe py-20">
        <ErrorState
          title="Order not found"
          description="This order does not exist or you do not have access to it."
          onRetry={load}
        />
        <div className="mt-8 text-center">
          <Link to="/orders" className="btn-primary">
            Back to orders
          </Link>
        </div>
      </div>
    );
  }

  const placed = searchParams.get('placed') === '1';
  const canCancel = CANCELLABLE.includes(order.status);
  const activeStep = order.status === 'Cancelled' ? -1 : TRACK.indexOf(order.status);

  return (
    <div className="container-luxe py-10 lg:py-14">
      <Link to="/orders" className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-muted hover:text-gold">
        <ChevronLeft size={12} /> All orders
      </Link>

      {placed && (
        <div className="mt-5 flex items-start gap-3 border border-[#3F6440]/30 bg-[#E7EEE4] px-4 py-4 sm:px-5">
          <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-[#3F6440]" />
          <div>
            <p className="text-sm font-semibold text-[#2F5B3A]">Thank you — your order is confirmed.</p>
            <p className="mt-1 text-[12px] leading-5 text-[#3F6440]">
              We have emailed your receipt to {order.contactEmail}. Cash is collected on delivery.
            </p>
          </div>
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-end justify-between gap-3 border-b border-ink/10 pb-6">
        <div>
          <p className="eyebrow">Order {order.orderNumber}</p>
          <h1 className="mt-2 font-serif text-4xl sm:text-5xl">Order details</h1>
          <p className="mt-2 text-xs text-muted">Placed {formatDateTime(order.createdAt)}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className={`px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] ${STATUS_STYLES[order.status] || 'bg-cream'}`}>
            {order.status}
          </span>
          {canCancel && (
            <button type="button" onClick={cancelOrder} disabled={cancelling} className="btn-outline py-2.5 text-[10px]">
              <XCircle size={13} /> {cancelling ? 'Cancelling…' : 'Cancel order'}
            </button>
          )}
        </div>
      </div>

      {order.status === 'Cancelled' ? (
        <div className="mt-6 flex items-start gap-3 border border-[#8A3B36]/25 bg-[#F4E3E2] px-4 py-3 text-[12px] leading-6 text-[#8A3B36]">
          <XCircle size={17} className="mt-0.5 shrink-0" />
          <p>
            This order was cancelled{order.cancelReason ? `: ${order.cancelReason}` : '.'} Any charged amount would be
            refunded to the original payment method. Stock has been returned to the collection.
          </p>
        </div>
      ) : (
        <div className="mt-8 border border-ink/10 bg-cream/60 p-5 sm:p-6">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">Delivery progress</p>
          <ol className="mt-5 grid grid-cols-5 gap-2">
            {TRACK.map((step, index) => {
              const done = index <= activeStep;
              return (
                <li key={step} className="relative flex flex-col items-center text-center">
                  {index < TRACK.length - 1 && (
                    <span
                      className={`absolute left-1/2 top-3 h-px w-full ${index < activeStep ? 'bg-gold' : 'bg-ink/15'}`}
                      aria-hidden="true"
                    />
                  )}
                  <span
                    className={`relative z-10 grid h-6 w-6 place-items-center rounded-full border text-[9px] font-semibold ${
                      done ? 'border-gold bg-gold text-white' : 'border-ink/20 bg-paper text-muted'
                    }`}
                  >
                    {done ? <CheckCircle2 size={12} /> : index + 1}
                  </span>
                  <span className={`mt-2 text-[9px] font-medium uppercase tracking-[0.06em] sm:text-[10px] ${done ? 'text-ink' : 'text-muted'}`}>
                    {step}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.6fr_1fr] lg:gap-12">
        <div className="space-y-8">
          <section>
            <h2 className="font-serif text-2xl">Items ({order.items.length})</h2>
            <div className="mt-4 divide-y divide-ink/10 border border-ink/10">
              {order.items.map((item, index) => (
                <div key={`${item.variantId}-${index}`} className="flex gap-4 p-4">
                  <Link to={`/product/${(item.product?.slug) || ''}`} className="w-20 shrink-0 overflow-hidden bg-cream">
                    <SmartImage src={item.image} alt={item.name} className="aspect-[3/4] w-full object-cover" />
                  </Link>
                  <div className="flex flex-1 flex-col">
                    <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-muted">{item.brand}</p>
                    <p className="mt-1 text-sm font-medium">{item.name}</p>
                    <p className="mt-1.5 text-[11px] text-muted">
                      {item.size} · {item.color} · SKU {item.sku}
                    </p>
                    <div className="mt-auto flex items-end justify-between gap-3 pt-3">
                      <span className="text-[11px] text-muted">Qty {item.quantity}</span>
                      <div className="text-right">
                        <p className="text-sm font-semibold">₹{(item.price * item.quantity).toLocaleString('en-IN')}</p>
                        {item.mrp > item.price && (
                          <p className="text-[10px] text-muted line-through">₹{(item.mrp * item.quantity).toLocaleString('en-IN')}</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="font-serif text-2xl">Order timeline</h2>
            <ol className="mt-4 space-y-4 border-l border-ink/15 pl-5">
              {(order.statusHistory || []).map((entry, index) => (
                <li key={`${entry.status}-${index}`} className="relative">
                  <span className="absolute -left-[26px] top-1.5 grid h-3 w-3 place-items-center rounded-full border border-gold bg-paper">
                    <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                  </span>
                  <p className="text-[12px] font-semibold">{entry.status}</p>
                  <p className="text-[11px] text-muted">{entry.note || '—'}</p>
                  <p className="text-[10px] text-muted">{formatDateTime(entry.at)}</p>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <aside className="space-y-6">
          <section className="border border-ink/10 p-5">
            <h2 className="flex items-center gap-2 font-serif text-xl">
              <Truck size={16} className="text-gold" /> Shipping address
            </h2>
            <div className="mt-3 text-[13px] leading-6 text-muted">
              <p className="font-medium text-ink">{order.shippingAddress.fullName}</p>
              <p>
                {order.shippingAddress.line1}
                {order.shippingAddress.line2 ? `, ${order.shippingAddress.line2}` : ''}
              </p>
              <p>
                {order.shippingAddress.city}, {order.shippingAddress.state} — {order.shippingAddress.pincode}
              </p>
              <p>{order.shippingAddress.country}</p>
              <p className="mt-1 flex items-center gap-1.5">
                <MapPin size={12} className="text-gold" /> {order.shippingAddress.phone}
              </p>
            </div>
          </section>

          <section className="border border-ink/10 p-5">
            <h2 className="font-serif text-xl">Payment summary</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted">Items</dt>
                <dd>₹{order.itemsPrice.toLocaleString('en-IN')}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Shipping</dt>
                <dd>{order.shippingPrice ? `₹${order.shippingPrice}` : 'Free'}</dd>
              </div>
              <div className="flex justify-between border-t border-ink/10 pt-3 text-base">
                <dt className="font-medium">Total</dt>
                <dd className="font-semibold">₹{order.totalPrice.toLocaleString('en-IN')}</dd>
              </div>
            </dl>
            <p className="mt-3 flex items-center gap-2 text-[10px] uppercase tracking-[0.12em] text-muted">
              <Package size={13} className="text-gold" /> {order.paymentMethod} · {order.paymentStatus}
            </p>
          </section>

          <section className="border border-ink/10 bg-cream/60 p-5 text-[12px] leading-6 text-muted">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink">Need help?</p>
            <p className="mt-2">
              Quote order {order.orderNumber} when contacting us. Our team replies within one business day.
            </p>
            <Link to="/contact" className="btn-outline mt-4 w-full py-2.5 text-[10px]">
              Contact support
            </Link>
            <button type="button" onClick={() => navigate('/shop')} className="btn-ghost mt-4">
              Continue shopping
            </button>
          </section>
        </aside>
      </div>
    </div>
  );
}
