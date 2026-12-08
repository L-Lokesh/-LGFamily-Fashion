import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Check,
  ChevronDown,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import api, { apiErrorMessage } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import SmartImage from '../components/SmartImage';
import RatingStars from '../components/RatingStars';
import ProductCard from '../components/ProductCard';
import { PageSkeleton } from '../components/Skeletons';
import { ErrorState } from '../components/States';
import { formatDate, labelize, sortSizes } from '../lib/format';

export default function ProductDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart, busy } = useCart();
  const { ids, toggle } = useWishlist();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [reviews, setReviews] = useState([]);
  const [reviewPage, setReviewPage] = useState(1);
  const [reviewPages, setReviewPages] = useState(1);
  const [reviewTotal, setReviewTotal] = useState(0);
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });
  const [submitting, setSubmitting] = useState(false);

  async function load() {
    setLoading(true);
    setError(false);
    try {
      const { data } = await api.get(`/products/${slug}`);
      setProduct(data.product);
      setRelated(data.related || []);
      const available = data.product.variants.find((variant) => variant.isActive && variant.stock > 0);
      const first = available || data.product.variants[0];
      setSelectedColor(first?.color || '');
      setSelectedSize(first?.size || '');
      setActiveImage(0);
      setQuantity(1);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    setReviewPage(1);
  }, [slug]);

  useEffect(() => {
    if (!product) return;
    api
      .get(`/products/${product.slug}/reviews`, { params: { page: reviewPage, limit: 6 } })
      .then(({ data }) => {
        setReviews(data.reviews);
        setReviewPages(data.pagination.pages);
        setReviewTotal(data.pagination.total);
      })
      .catch(() => {});
  }, [product, reviewPage]);

  const variants = product?.variants?.filter((variant) => variant.isActive) || [];
  const sizes = useMemo(() => sortSizes([...new Set(variants.map((variant) => variant.size))]), [variants]);
  const colors = useMemo(() => {
    const map = new Map();
    variants.forEach((variant) => map.set(variant.color, variant.colorHex));
    return [...map.entries()].map(([name, hex]) => ({ name, hex }));
  }, [variants]);

  const selectedVariant = variants.find(
    (variant) => variant.size === selectedSize && variant.color === selectedColor
  );

  function isSizeAvailable(size) {
    return variants.some((variant) => variant.size === size && variant.color === selectedColor && variant.stock > 0);
  }

  function isColorAvailable(color) {
    return variants.some((variant) => variant.color === color && variant.size === selectedSize && variant.stock > 0);
  }

  function chooseColor(color) {
    setSelectedColor(color);
    const match = variants.find((variant) => variant.color === color && variant.size === selectedSize && variant.stock > 0);
    if (!match) {
      const fallback = variants.find((variant) => variant.color === color && variant.stock > 0);
      if (fallback) setSelectedSize(fallback.size);
    }
    setQuantity(1);
  }

  function chooseSize(size) {
    setSelectedSize(size);
    if (!variants.some((variant) => variant.size === size && variant.color === selectedColor && variant.stock > 0)) {
      const fallback = variants.find((variant) => variant.size === size && variant.stock > 0);
      if (fallback) setSelectedColor(fallback.color);
    }
    setQuantity(1);
  }

  async function handleAdd() {
    if (!selectedVariant || selectedVariant.stock < 1) {
      toast.error('Choose an in-stock size and colour');
      return;
    }
    await addToCart(product, selectedVariant, quantity);
  }

  async function buyNow() {
    if (!selectedVariant || selectedVariant.stock < 1) {
      toast.error('Choose an in-stock size and colour');
      return;
    }
    await addToCart(product, selectedVariant, quantity);
    navigate('/checkout');
  }

  async function submitReview(event) {
    event.preventDefault();
    if (!user) {
      navigate('/login', { state: { from: `/product/${slug}` } });
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/reviews', { productId: product._id, ...reviewForm });
      toast.success('Thank you — your review is live');
      setReviewForm({ rating: 5, title: '', comment: '' });
      setReviewPage(1);
      const { data } = await api.get(`/products/${slug}`);
      setProduct(data.product);
      const reviewResponse = await api.get(`/products/${slug}/reviews`, { params: { page: 1, limit: 6 } });
      setReviews(reviewResponse.data.reviews);
      setReviewPages(reviewResponse.data.pagination.pages);
      setReviewTotal(reviewResponse.data.pagination.total);
    } catch (error) {
      toast.error(apiErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <PageSkeleton />;
  if (error || !product) {
    return (
      <div className="container-luxe py-20">
        <ErrorState
          title="We could not find that piece"
          description="It may have sold out or moved. Explore the rest of the collection instead."
          onRetry={load}
        />
        <div className="mt-8 text-center">
          <Link to="/shop" className="btn-primary">
            Back to shop
          </Link>
        </div>
      </div>
    );
  }

  const saved = ids.has(product._id);
  const stock = selectedVariant?.stock || 0;
  const lowStock = stock > 0 && stock <= 5;

  return (
    <div>
      <div className="container-luxe py-5">
        <nav className="flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-[0.14em] text-muted" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-gold">Home</Link>
          <ChevronRight size={11} />
          <Link to="/shop" className="hover:text-gold">Shop</Link>
          <ChevronRight size={11} />
          <Link to={`/shop?category=${product.categorySlug}`} className="hover:text-gold">
            {labelize(product.categorySlug)}
          </Link>
          <ChevronRight size={11} />
          <span className="text-ink">{product.name}</span>
        </nav>
      </div>

      <div className="container-luxe grid gap-10 pb-16 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
        <div className="grid gap-3 sm:grid-cols-[84px_1fr]">
          <div className="order-2 flex gap-3 overflow-x-auto sm:order-1 sm:flex-col sm:overflow-visible">
            {product.images.map((image, index) => (
              <button
                key={`${image}-${index}`}
                type="button"
                onClick={() => setActiveImage(index)}
                className={`w-20 shrink-0 border transition sm:w-full ${
                  activeImage === index ? 'border-ink' : 'border-transparent hover:border-ink/30'
                }`}
                aria-label={`View image ${index + 1}`}
              >
                <SmartImage src={image} alt="" className="aspect-[3/4] w-full object-cover" />
              </button>
            ))}
          </div>
          <div className="order-1 relative overflow-hidden bg-cream sm:order-2">
            <SmartImage
              src={product.images[activeImage]}
              alt={`${product.name} — view ${activeImage + 1}`}
              className="aspect-[3/4] w-full object-cover"
              loading="eager"
            />
            <div className="absolute left-3 top-3 flex flex-col gap-1.5">
              {product.isNewArrival && <span className="bg-paper px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.14em]">New</span>}
              {product.discountPercent > 0 && (
                <span className="bg-[#8A3B36] px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-white">
                  {product.discountPercent}% off
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="lg:py-2">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">{product.brand}</p>
            <p className="text-[10px] uppercase tracking-[0.14em] text-muted">{labelize(product.ageGroup)}</p>
          </div>
          <h1 className="mt-2 font-serif text-4xl leading-tight sm:text-5xl">{product.name}</h1>
          {product.ratingCount > 0 && (
            <div className="mt-3">
              <RatingStars rating={product.ratingAvg} count={product.ratingCount} showValue />
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-baseline gap-3">
            <span className="text-2xl font-semibold">₹{product.price.toLocaleString('en-IN')}</span>
            {product.mrp > product.price && (
              <span className="text-sm text-muted line-through">₹{product.mrp.toLocaleString('en-IN')}</span>
            )}
            {product.discountPercent > 0 && (
              <span className="text-[11px] font-semibold uppercase tracking-wide text-[#8A3B36]">
                Save {product.discountPercent}%
              </span>
            )}
          </div>
          <p className="mt-1 text-[10px] text-muted">Inclusive of all taxes. Free shipping over ₹999.</p>

          <p className="mt-6 text-sm leading-7 text-muted">{product.description}</p>

          <div className="mt-7 border-t border-ink/10 pt-6">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em]">
                Colour: <span className="font-normal normal-case tracking-normal text-muted">{selectedColor}</span>
              </p>
            </div>
            <div className="mt-3 flex flex-wrap gap-2.5">
              {colors.map((color) => {
                const available = isColorAvailable(color.name);
                return (
                  <button
                    key={color.name}
                    type="button"
                    onClick={() => chooseColor(color.name)}
                    aria-label={color.name}
                    aria-pressed={selectedColor === color.name}
                    title={available ? color.name : `${color.name} — unavailable in this size`}
                    className={`grid h-9 w-9 place-items-center rounded-full border-2 transition ${
                      selectedColor === color.name ? 'border-ink' : 'border-transparent hover:border-ink/30'
                    } ${available ? '' : 'opacity-40'}`}
                  >
                    <span className="h-6 w-6 rounded-full border border-ink/15" style={{ backgroundColor: color.hex }} />
                  </button>
                );
              })}
            </div>

            <div className="mt-6 flex items-center justify-between">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em]">Size</p>
              <Link to="/contact" className="text-[10px] text-muted underline underline-offset-4 hover:text-gold">
                Size guide
              </Link>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {sizes.map((size) => {
                const available = isSizeAvailable(size);
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => chooseSize(size)}
                    aria-pressed={selectedSize === size}
                    disabled={!available}
                    className={`min-w-[46px] border px-3 py-2 text-[11px] transition ${
                      selectedSize === size
                        ? 'border-ink bg-ink text-white'
                        : available
                          ? 'border-ink/20 hover:border-ink'
                          : 'cursor-not-allowed border-ink/10 text-muted/50 line-through'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <div className="flex items-center border border-ink/20">
                <button
                  type="button"
                  onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                  className="grid h-11 w-10 place-items-center disabled:opacity-30"
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                >
                  <Minus size={13} />
                </button>
                <span className="w-8 text-center text-sm">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((value) => Math.min(stock || 1, value + 1, 10))}
                  className="grid h-11 w-10 place-items-center disabled:opacity-30"
                  disabled={quantity >= Math.min(stock || 1, 10)}
                  aria-label="Increase quantity"
                >
                  <Plus size={13} />
                </button>
              </div>
              <p className={`text-[11px] ${lowStock ? 'text-[#8A3B36]' : 'text-muted'}`}>
                {stock === 0 ? 'Out of stock in this combination' : lowStock ? `Only ${stock} left` : 'In stock, ready to ship'}
              </p>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button type="button" onClick={handleAdd} disabled={busy || stock === 0} className="btn-primary flex-1">
                <ShoppingBag size={15} /> {busy ? 'Adding…' : 'Add to bag'}
              </button>
              <button type="button" onClick={buyNow} disabled={busy || stock === 0} className="btn-outline flex-1">
                Buy now
              </button>
              <button
                type="button"
                onClick={() => toggle(product)}
                aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
                aria-pressed={saved}
                className="grid h-[50px] w-[50px] shrink-0 place-items-center border border-ink/20 transition hover:border-ink"
              >
                <Heart size={18} className={saved ? 'fill-[#8A3B36] text-[#8A3B36]' : ''} />
              </button>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-2 border-y border-ink/10 py-4 text-center">
              <div>
                <Truck size={16} className="mx-auto text-gold" />
                <p className="mt-1.5 text-[9px] uppercase tracking-[0.1em] text-muted">Free over ₹999</p>
              </div>
              <div>
                <RotateCcw size={16} className="mx-auto text-gold" />
                <p className="mt-1.5 text-[9px] uppercase tracking-[0.1em] text-muted">7-day returns</p>
              </div>
              <div>
                <ShieldCheck size={16} className="mx-auto text-gold" />
                <p className="mt-1.5 text-[9px] uppercase tracking-[0.1em] text-muted">Secure checkout</p>
              </div>
            </div>

            <div className="mt-2 divide-y divide-ink/10">
              <Accordion title="Product details" defaultOpen>
                <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-[12px]">
                  <Detail label="Fabric" value={product.fabric} />
                  <Detail label="Fit" value={product.fit} />
                  <Detail label="Occasion" value={product.occasion} />
                  <Detail label="Season" value={product.season} />
                  <Detail label="Wearer" value={labelize(product.gender)} />
                  <Detail label="Age group" value={labelize(product.ageGroup)} />
                  <Detail label="SKU" value={selectedVariant?.sku || '—'} />
                  <Detail label="Categories" value={labelize(product.categorySlug)} />
                </dl>
                <p className="mt-4 text-[11px] leading-6 text-muted">{product.careInstructions}</p>
              </Accordion>
              <Accordion title="Shipping & returns">
                <p className="text-[12px] leading-6 text-muted">
                  Orders are dispatched within 1–2 working days and delivered in 3–6 working days across India. Cash on
                  delivery is available. Returns and exchanges are accepted within 7 days of delivery in unworn condition
                  with tags attached.
                </p>
              </Accordion>
              <Accordion title="Need help choosing a size?">
                <p className="text-[12px] leading-6 text-muted">
                  Message our team with the wearer&apos;s usual size and we will recommend the best fit. Sizes run from
                  0–3 months through 5XL, and every product page lists available measurements on request.
                </p>
              </Accordion>
            </div>
          </div>
        </div>
      </div>

      <section className="border-t border-ink/10 bg-cream/60">
        <div className="container-luxe py-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Reviews</p>
              <h2 className="mt-2 font-serif text-3xl sm:text-4xl">
                What families are saying
                {reviewTotal > 0 && <span className="ml-2 text-base font-normal text-muted">({reviewTotal})</span>}
              </h2>
            </div>
            {product.ratingCount > 0 && <RatingStars rating={product.ratingAvg} count={product.ratingCount} size={16} showValue />}
          </div>

          <div className="mt-8 grid gap-10 lg:grid-cols-[1.35fr_1fr]">
            <div>
              {reviews.length === 0 ? (
                <p className="border border-dashed border-ink/15 bg-paper p-8 text-sm text-muted">
                  No reviews yet. Be the first to share how this piece fits and feels.
                </p>
              ) : (
                <div className="space-y-6">
                  {reviews.map((review) => (
                    <article key={review._id} className="border-b border-ink/10 pb-6">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <RatingStars rating={review.rating} size={12} />
                        {review.isVerifiedPurchase && (
                          <span className="inline-flex items-center gap-1 text-[9px] font-semibold uppercase tracking-[0.1em] text-[#3F6440]">
                            <Check size={10} /> Verified purchase
                          </span>
                        )}
                        <span className="ml-auto text-[10px] text-muted">{formatDate(review.createdAt)}</span>
                      </div>
                      <h3 className="mt-2 text-sm font-semibold">{review.title}</h3>
                      <p className="mt-1.5 text-[13px] leading-6 text-muted">{review.comment}</p>
                      <p className="mt-2 text-[10px] uppercase tracking-[0.12em] text-muted">— {review.user?.name}</p>
                    </article>
                  ))}
                  {reviewPages > 1 && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={reviewPage <= 1}
                        onClick={() => setReviewPage((page) => page - 1)}
                        className="border border-ink/20 px-3 py-2 text-[10px] uppercase tracking-wide disabled:opacity-30"
                      >
                        Previous
                      </button>
                      <span className="text-[10px] text-muted">Page {reviewPage} of {reviewPages}</span>
                      <button
                        type="button"
                        disabled={reviewPage >= reviewPages}
                        onClick={() => setReviewPage((page) => page + 1)}
                        className="border border-ink/20 px-3 py-2 text-[10px] uppercase tracking-wide disabled:opacity-30"
                      >
                        Next
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="bg-paper p-6 shadow-soft">
              <h3 className="font-serif text-2xl">Write a review</h3>
              {user ? (
                <form onSubmit={submitReview} className="mt-4 space-y-4">
                  <div>
                    <label htmlFor="review-rating" className="label">Rating</label>
                    <select
                      id="review-rating"
                      value={reviewForm.rating}
                      onChange={(event) => setReviewForm((form) => ({ ...form, rating: Number(event.target.value) }))}
                      className="field"
                    >
                      {[5, 4, 3, 2, 1].map((rating) => (
                        <option key={rating} value={rating}>{rating} star{rating > 1 ? 's' : ''}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="review-title" className="label">Title</label>
                    <input
                      id="review-title"
                      required
                      minLength={3}
                      maxLength={120}
                      value={reviewForm.title}
                      onChange={(event) => setReviewForm((form) => ({ ...form, title: event.target.value }))}
                      className="field"
                      placeholder="Sum it up in a few words"
                    />
                  </div>
                  <div>
                    <label htmlFor="review-comment" className="label">Your review</label>
                    <textarea
                      id="review-comment"
                      required
                      minLength={10}
                      maxLength={1200}
                      rows={4}
                      value={reviewForm.comment}
                      onChange={(event) => setReviewForm((form) => ({ ...form, comment: event.target.value }))}
                      className="field resize-none"
                      placeholder="How is the fabric, fit and finish?"
                    />
                  </div>
                  <button type="submit" disabled={submitting} className="btn-primary w-full">
                    {submitting ? 'Posting…' : 'Post review'}
                  </button>
                </form>
              ) : (
                <div className="mt-3">
                  <p className="text-sm leading-6 text-muted">
                    Sign in to share a review and help other families choose well.
                  </p>
                  <Link to="/login" state={{ from: `/product/${slug}` }} className="btn-primary mt-4 w-full">
                    Sign in to review
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="container-luxe py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-serif text-3xl sm:text-4xl">You may also like</h2>
            <Link to="/shop" className="btn-ghost">Shop all <ChevronRight size={13} /></Link>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 lg:gap-x-6">
            {related.slice(0, 4).map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div>
      <dt className="text-[9px] uppercase tracking-[0.14em] text-muted">{label}</dt>
      <dd className="mt-0.5 font-medium">{value || '—'}</dd>
    </div>
  );
}

function Accordion({ title, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="py-4">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full items-center justify-between text-left text-[11px] font-semibold uppercase tracking-[0.14em]"
      >
        {title}
        <ChevronDown size={14} className={`transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <div className="mt-3">{children}</div>}
    </div>
  );
}
