import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import SmartImage from '../components/SmartImage';
import Price from '../components/Price';
import RatingStars from '../components/RatingStars';
import { EmptyState } from '../components/States';
import { useAuth } from '../context/AuthContext';

export default function Wishlist() {
  const { user } = useAuth();
  const { products, loading, remove, moveToCart } = useWishlist();
  const navigate = useNavigate();

  if (!user) {
    return (
      <div className="container-luxe py-20">
        <EmptyState
          icon={Heart}
          title="Your wishlist lives in your account"
          description="Sign in to save the pieces you love and keep them across devices."
          actionLabel="Sign in"
          actionTo="/login"
        />
      </div>
    );
  }

  return (
    <div className="container-luxe py-10 lg:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink/10 pb-6">
        <div>
          <p className="eyebrow">Saved for later</p>
          <h1 className="mt-2 font-serif text-4xl sm:text-5xl">
            My wishlist <span className="text-xl font-normal text-muted">({products.length})</span>
          </h1>
        </div>
        <Link to="/shop" className="btn-ghost">
          Continue shopping
        </Link>
      </div>

      <div className="mt-8">
        {loading ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {[0, 1, 2, 3].map((index) => (
              <div key={index} className="skeleton aspect-[3/4] w-full" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <EmptyState
            icon={Heart}
            title="Nothing saved yet"
            description="Tap the heart on any piece to keep it here while you decide."
            actionLabel="Discover the collection"
            actionTo="/shop"
          />
        ) : (
          <div className="grid gap-x-4 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-6">
            {products.map((product) => (
              <article key={product._id} className="flex gap-4 border border-ink/10 p-3">
                <Link to={`/product/${product.slug}`} className="w-28 shrink-0 overflow-hidden bg-cream">
                  <SmartImage src={product.image} alt={product.name} className="aspect-[3/4] w-full object-cover" />
                </Link>
                <div className="flex flex-1 flex-col">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-muted">{product.brand}</p>
                  <Link to={`/product/${product.slug}`} className="mt-1 text-sm font-medium hover:text-gold">
                    {product.name}
                  </Link>
                  <div className="mt-1">
                    {product.ratingCount > 0 ? (
                      <RatingStars rating={product.ratingAvg} count={product.ratingCount} size={10} />
                    ) : (
                      <span className="text-[10px] text-muted">No reviews yet</span>
                    )}
                  </div>
                  <div className="mt-2">
                    <Price price={product.price} mrp={product.mrp} discount={product.discountPercent} size="sm" />
                  </div>
                  <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
                    <button
                      type="button"
                      onClick={async () => {
                        const moved = await moveToCart(product._id);
                        if (moved) navigate('/cart');
                      }}
                      className="btn-primary px-4 py-2.5 text-[9px]"
                    >
                      <ShoppingBag size={12} /> Move to bag
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(product._id)}
                      aria-label={`Remove ${product.name} from wishlist`}
                      className="grid h-9 w-9 place-items-center border border-ink/15 text-muted hover:border-[#8A3B36] hover:text-[#8A3B36]"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  {!product.inStock && (
                    <button
                      type="button"
                      onClick={() => navigate(`/product/${product.slug}`)}
                      className="mt-2 text-left text-[10px] uppercase tracking-wide text-[#8A3B36]"
                    >
                      Currently sold out — choose another size
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
