import { Link } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, Truck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import SmartImage from '../components/SmartImage';
import { EmptyState } from '../components/States';

export default function Cart() {
  const { items, summary, count, loading, busy, updateQuantity, removeItem, warnings } = useCart();
  const remaining = Math.max(0, 999 - (summary.itemsPrice || 0));

  return (
    <div className="container-luxe py-10 lg:py-14">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-ink/10 pb-6">
        <div>
          <p className="eyebrow">Your bag</p>
          <h1 className="mt-2 font-serif text-4xl sm:text-5xl">
            Shopping bag <span className="text-xl font-normal text-muted">({count})</span>
          </h1>
        </div>
        <Link to="/shop" className="btn-ghost">
          Continue shopping <ArrowRight size={13} />
        </Link>
      </div>

      {loading ? (
        <div className="mt-10 grid gap-10 lg:grid-cols-[1.6fr_1fr]">
          <div className="space-y-4">
            {[0, 1, 2].map((index) => (
              <div key={index} className="skeleton h-36 w-full" />
            ))}
          </div>
          <div className="skeleton h-72 w-full" />
        </div>
      ) : items.length === 0 ? (
        <div className="mt-10">
          <EmptyState
            icon={ShoppingBag}
            title="Your bag is waiting"
            description="Explore considered pieces for every generation, from newborn essentials to everyday comfort for grandparents."
            actionLabel="Shop the collection"
            actionTo="/shop"
          />
        </div>
      ) : (
        <>
          {warnings?.length > 0 && (
            <div className="mt-6 border border-[#B58A5A]/40 bg-[#F8F2E8] px-4 py-3 text-[12px] leading-6 text-[#7A5A2E]">
              {warnings.map((warning) => (
                <p key={warning}>{warning}</p>
              ))}
            </div>
          )}

          <div className="mt-8 grid gap-10 lg:grid-cols-[1.6fr_1fr] lg:gap-14">
            <div>
              <div className="border border-ink/10">
                {items.map((item) => (
                  <div key={item.key || `${item.product._id}-${item.variant._id}`} className="flex gap-4 border-b border-ink/10 p-4 last:border-b-0 sm:p-5">
                    <Link to={`/product/${item.product.slug}`} className="w-24 shrink-0 overflow-hidden bg-cream sm:w-28">
                      <SmartImage src={item.product.image} alt={item.product.name} className="aspect-[3/4] w-full object-cover" />
                    </Link>
                    <div className="flex flex-1 flex-col">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-muted">{item.product.brand}</p>
                          <Link to={`/product/${item.product.slug}`} className="mt-1 block text-sm font-medium hover:text-gold">
                            {item.product.name}
                          </Link>
                          <p className="mt-1.5 flex items-center gap-2 text-[11px] text-muted">
                            <span>{item.variant.size}</span>
                            <span className="inline-flex items-center gap-1.5">
                              <span className="h-2.5 w-2.5 rounded-full border border-ink/15" style={{ backgroundColor: item.variant.colorHex }} />
                              {item.variant.color}
                            </span>
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.variant._id)}
                          disabled={busy}
                          aria-label={`Remove ${item.product.name}`}
                          className="p-1 text-muted transition hover:text-[#8A3B36]"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                      <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-4">
                        <div className="flex items-center border border-ink/20">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.variant._id, item.quantity - 1)}
                            disabled={busy}
                            className="grid h-9 w-9 place-items-center"
                            aria-label="Decrease quantity"
                          >
                            <Minus size={12} />
                          </button>
                          <span className="w-7 text-center text-xs">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.variant._id, item.quantity + 1)}
                            disabled={busy || item.quantity >= Math.min(item.variant.stock || 10, 10)}
                            className="grid h-9 w-9 place-items-center disabled:opacity-30"
                            aria-label="Increase quantity"
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-semibold">₹{(item.price * item.quantity).toLocaleString('en-IN')}</p>
                          {item.mrp > item.price && (
                            <p className="text-[10px] text-muted line-through">₹{(item.mrp * item.quantity).toLocaleString('en-IN')}</p>
                          )}
                          {item.variant.stock <= 5 && (
                            <p className="mt-1 text-[10px] text-[#8A3B36]">Only {item.variant.stock} left</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex items-center gap-3 bg-cream px-4 py-3">
                <Truck size={17} className="text-gold" />
                <p className="text-[11px] text-muted">
                  {remaining > 0 ? (
                    <>
                      You&apos;re <span className="font-semibold text-ink">₹{remaining.toLocaleString('en-IN')}</span> away from free
                      shipping.
                    </>
                  ) : (
                    <span className="font-medium text-ink">Your order qualifies for free shipping.</span>
                  )}
                </p>
              </div>
            </div>

            <aside>
              <div className="sticky top-28 border border-ink/10 bg-cream/60 p-6">
                <h2 className="font-serif text-2xl">Order summary</h2>
                <dl className="mt-5 space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <dt className="text-muted">Subtotal</dt>
                    <dd className="font-medium">₹{(summary.itemsPrice || 0).toLocaleString('en-IN')}</dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-muted">Shipping</dt>
                    <dd className="font-medium">{summary.shippingPrice ? `₹${summary.shippingPrice}` : 'Free'}</dd>
                  </div>
                  <div className="flex items-center justify-between border-t border-ink/10 pt-3 text-base">
                    <dt className="font-medium">Total</dt>
                    <dd className="font-semibold">₹{(summary.totalPrice || 0).toLocaleString('en-IN')}</dd>
                  </div>
                </dl>
                <p className="mt-2 text-[10px] text-muted">Inclusive of all taxes. Cash on delivery available.</p>
                <Link to="/checkout" className="btn-primary mt-6 w-full">
                  Proceed to checkout <ArrowRight size={14} />
                </Link>
                <div className="mt-4 space-y-2 text-[10px] text-muted">
                  <p className="flex items-center gap-2"><Truck size={13} className="text-gold" /> Free shipping over ₹999</p>
                  <p className="flex items-center gap-2"><ShoppingBag size={13} className="text-gold" /> Easy 7-day returns</p>
                </div>
              </div>
            </aside>
          </div>
        </>
      )}
    </div>
  );
}
