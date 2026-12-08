import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ChevronRight, Lock, MapPin, Plus, Truck } from 'lucide-react';
import api, { apiErrorMessage } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import SmartImage from '../components/SmartImage';
import { EmptyState } from '../components/States';

const emptyAddress = {
  fullName: '',
  phone: '',
  line1: '',
  line2: '',
  city: '',
  state: '',
  pincode: '',
  country: 'India',
};

function makeKey() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `order-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export default function Checkout() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { items, summary, count, loading: cartLoading, refreshCart } = useCart();
  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState('');
  const [form, setForm] = useState({ ...emptyAddress, fullName: user?.name || '' });
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);
  const idempotencyKey = useRef(makeKey());

  useEffect(() => {
    let active = true;
    api
      .get('/auth/addresses')
      .then(({ data }) => {
        if (!active) return;
        setAddresses(data.addresses);
        const preferred = data.addresses.find((address) => address.isDefault) || data.addresses[0];
        if (preferred) {
          setSelectedAddress(preferred._id);
          setForm((current) => ({ ...current, ...preferred }));
        } else {
          setShowForm(true);
        }
      })
      .catch(() => setShowForm(true))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const chosen = useMemo(() => addresses.find((address) => address._id === selectedAddress), [addresses, selectedAddress]);

  function chooseAddress(id) {
    setSelectedAddress(id);
    const address = addresses.find((entry) => entry._id === id);
    if (address) setForm({ ...emptyAddress, ...address });
    setShowForm(false);
  }

  async function placeOrder(event) {
    event.preventDefault();
    if (count === 0) {
      toast.error('Your bag is empty');
      return;
    }
    if (!form.fullName || !form.phone || !form.line1 || !form.city || !form.state || !form.pincode) {
      toast.error('Please complete the delivery address');
      return;
    }
    setPlacing(true);
    try {
      const { data } = await api.post('/orders', {
        shippingAddress: form,
        idempotencyKey: idempotencyKey.current,
      });
      toast.success(data.duplicate ? 'Order already placed' : 'Order placed — thank you!');
      await refreshCart();
      navigate(`/orders/${data.order._id}?placed=1`, { replace: true });
    } catch (error) {
      toast.error(apiErrorMessage(error));
    } finally {
      setPlacing(false);
    }
  }

  if (!cartLoading && count === 0) {
    return (
      <div className="container-luxe py-20">
        <EmptyState
          title="Your bag is empty"
          description="Add a few pieces before checking out — there is something for every generation."
          actionLabel="Shop the collection"
          actionTo="/shop"
        />
      </div>
    );
  }

  return (
    <div className="container-luxe py-10 lg:py-14">
      <nav className="flex items-center gap-2 text-[10px] uppercase tracking-[0.14em] text-muted" aria-label="Breadcrumb">
        <Link to="/cart" className="hover:text-gold">Bag</Link>
        <ChevronRight size={11} />
        <span className="text-ink">Checkout</span>
      </nav>
      <h1 className="mt-3 font-serif text-4xl sm:text-5xl">Checkout</h1>

      <form onSubmit={placeOrder} className="mt-8 grid gap-10 lg:grid-cols-[1.5fr_1fr] lg:gap-14">
        <div className="space-y-8">
          <section>
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl">Delivery address</h2>
              {addresses.length > 0 && !showForm && (
                <button type="button" onClick={() => setShowForm(true)} className="btn-ghost text-[10px]">
                  <Plus size={12} /> New address
                </button>
              )}
            </div>

            {loading ? (
              <div className="skeleton mt-4 h-32 w-full" />
            ) : addresses.length > 0 && !showForm ? (
              <div className="mt-4 space-y-3">
                {addresses.map((address) => (
                  <label
                    key={address._id}
                    className={`flex cursor-pointer gap-3 border p-4 transition ${
                      selectedAddress === address._id ? 'border-ink bg-cream/60' : 'border-ink/15 hover:border-ink/40'
                    }`}
                  >
                    <input
                      type="radio"
                      name="address"
                      checked={selectedAddress === address._id}
                      onChange={() => chooseAddress(address._id)}
                      className="mt-1 accent-ink"
                    />
                    <div className="flex-1 text-[13px] leading-6">
                      <p className="font-medium">
                        {address.fullName}
                        {address.isDefault && <span className="ml-2 text-[9px] uppercase tracking-wide text-gold">Default</span>}
                      </p>
                      <p className="text-muted">
                        {address.line1}
                        {address.line2 ? `, ${address.line2}` : ''}, {address.city}, {address.state} — {address.pincode}
                      </p>
                      <p className="text-muted">Phone: {address.phone}</p>
                    </div>
                  </label>
                ))}
              </div>
            ) : (
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="fullName" className="label">Full name</label>
                  <input id="fullName" required value={form.fullName} onChange={(event) => setForm({ ...form, fullName: event.target.value })} className="field" />
                </div>
                <div>
                  <label htmlFor="phone" className="label">Mobile number</label>
                  <input id="phone" required inputMode="numeric" pattern="[6-9][0-9]{9}" title="10-digit Indian mobile number" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} className="field" placeholder="98765 43210" />
                </div>
                <div>
                  <label htmlFor="pincode" className="label">PIN code</label>
                  <input id="pincode" required inputMode="numeric" pattern="[0-9]{6}" value={form.pincode} onChange={(event) => setForm({ ...form, pincode: event.target.value })} className="field" placeholder="560038" />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="line1" className="label">Address line 1</label>
                  <input id="line1" required value={form.line1} onChange={(event) => setForm({ ...form, line1: event.target.value })} className="field" placeholder="House / flat, street" />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="line2" className="label">Address line 2 (optional)</label>
                  <input id="line2" value={form.line2} onChange={(event) => setForm({ ...form, line2: event.target.value })} className="field" placeholder="Area, landmark" />
                </div>
                <div>
                  <label htmlFor="city" className="label">City</label>
                  <input id="city" required value={form.city} onChange={(event) => setForm({ ...form, city: event.target.value })} className="field" />
                </div>
                <div>
                  <label htmlFor="state" className="label">State</label>
                  <input id="state" required value={form.state} onChange={(event) => setForm({ ...form, state: event.target.value })} className="field" />
                </div>
                {addresses.length > 0 && (
                  <button type="button" onClick={() => setShowForm(false)} className="text-left text-[11px] text-gold underline sm:col-span-2">
                    Use a saved address instead
                  </button>
                )}
              </div>
            )}
          </section>

          <section>
            <h2 className="font-serif text-2xl">Payment method</h2>
            <div className="mt-4 border border-ink bg-cream/60 p-4">
              <div className="flex items-start gap-3">
                <input type="radio" checked readOnly className="mt-1 accent-ink" aria-label="Cash on delivery" />
                <div>
                  <p className="text-sm font-medium">Cash on delivery</p>
                  <p className="mt-1 text-[12px] leading-5 text-muted">
                    Pay in cash when your order arrives. Our delivery partner will call before delivery. Card and UPI
                    payments are coming soon.
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section>
            <h2 className="font-serif text-2xl">Review your bag</h2>
            <div className="mt-4 divide-y divide-ink/10 border border-ink/10">
              {items.map((item) => (
                <div key={item.key || `${item.product._id}-${item.variant._id}`} className="flex items-center gap-4 p-4">
                  <SmartImage src={item.product.image} alt={item.product.name} className="h-20 w-16 shrink-0 object-cover" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">{item.product.name}</p>
                    <p className="mt-1 text-[11px] text-muted">{item.variant.size} · {item.variant.color} · Qty {item.quantity}</p>
                  </div>
                  <p className="text-sm font-semibold">₹{(item.price * item.quantity).toLocaleString('en-IN')}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside>
          <div className="sticky top-28 border border-ink/10 bg-cream/60 p-6">
            <h2 className="font-serif text-2xl">Order summary</h2>
            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between"><dt className="text-muted">Items ({count})</dt><dd>₹{(summary.itemsPrice || 0).toLocaleString('en-IN')}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Shipping</dt><dd>{summary.shippingPrice ? `₹${summary.shippingPrice}` : 'Free'}</dd></div>
              <div className="flex justify-between border-t border-ink/10 pt-3 text-base"><dt className="font-medium">Total</dt><dd className="font-semibold">₹{(summary.totalPrice || 0).toLocaleString('en-IN')}</dd></div>
            </dl>
            <div className="mt-4 flex items-start gap-2 bg-paper px-3 py-2.5 text-[10px] leading-5 text-muted">
              <MapPin size={13} className="mt-0.5 shrink-0 text-gold" />
              {chosen ? (
                <span>Delivering to {chosen.city}, {chosen.state} — {chosen.pincode}</span>
              ) : (
                <span>Enter a delivery address to continue.</span>
              )}
            </div>
            <button type="submit" disabled={placing} className="btn-primary mt-5 w-full">
              <Lock size={13} /> {placing ? 'Placing order…' : 'Place order · COD'}
            </button>
            <p className="mt-3 text-center text-[10px] leading-5 text-muted">
              By placing this order you agree to our terms and return policy. Prices are verified on our server at
              checkout.
            </p>
            <div className="mt-4 flex items-center justify-center gap-2 text-[10px] text-muted">
              <Truck size={13} className="text-gold" /> Delivery in 3–6 working days
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
}
