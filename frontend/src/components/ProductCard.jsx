import { Link } from 'react-router-dom';
import { Heart, ShoppingBag } from 'lucide-react';
import SmartImage from './SmartImage';
import Price from './Price';
import RatingStars from './RatingStars';
import { useWishlist } from '../context/WishlistContext';
import { labelize } from '../lib/format';

export default function ProductCard({ product }) {
  const { ids, toggle } = useWishlist();
  const saved = ids.has(product._id);
  const secondImage = product.images?.find((image) => image !== product.image);
  const badge = product.isNewArrival ? 'New' : product.isBestSeller ? 'Bestseller' : product.isTrending ? 'Trending' : null;

  return (
    <article className="group relative flex flex-col">
      <div className="relative overflow-hidden bg-cream">
        <Link to={`/product/${product.slug}`} aria-label={product.name} className="block">
          <SmartImage
            src={product.image}
            alt={product.name}
            className="aspect-[3/4] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
          {secondImage && (
            <SmartImage
              src={secondImage}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 aspect-[3/4] w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            />
          )}
        </Link>

        {badge && (
          <span className="absolute left-3 top-3 bg-paper px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-ink">
            {badge}
          </span>
        )}
        {product.discountPercent >= 25 && (
          <span className="absolute right-3 top-3 bg-[#8A3B36] px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-white">
            −{product.discountPercent}%
          </span>
        )}

        <button
          type="button"
          onClick={() => toggle(product)}
          aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
          aria-pressed={saved}
          className="absolute bottom-3 right-3 grid h-9 w-9 place-items-center rounded-full bg-paper/95 text-ink shadow-sm transition hover:bg-ink hover:text-white"
        >
          <Heart size={15} strokeWidth={1.6} className={saved ? 'fill-[#8A3B36] text-[#8A3B36]' : ''} />
        </button>
      </div>

      <div className="flex flex-1 flex-col pt-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">{product.brand}</p>
          <span className="text-[10px] uppercase tracking-[0.12em] text-muted">{labelize(product.ageGroup)}</span>
        </div>
        <h3 className="mt-1.5 font-sans text-sm font-medium leading-snug text-ink">
          <Link to={`/product/${product.slug}`} className="link-underline">
            {product.name}
          </Link>
        </h3>
        <div className="mt-1.5">
          {product.ratingCount > 0 ? (
            <RatingStars rating={product.ratingAvg} count={product.ratingCount} size={11} />
          ) : (
            <span className="text-[11px] text-muted">New arrival</span>
          )}
        </div>
        <div className="mt-2 flex items-end justify-between gap-2">
          <Price price={product.price} mrp={product.mrp} discount={product.discountPercent} />
          {!product.inStock && <span className="text-[10px] uppercase tracking-wide text-[#8A3B36]">Sold out</span>}
        </div>
        {product.colors?.length > 0 && (
          <div className="mt-2.5 flex items-center gap-1.5">
            {product.colors.slice(0, 4).map((color) => (
              <span
                key={color.name}
                title={color.name}
                className="h-3 w-3 rounded-full border border-ink/15"
                style={{ backgroundColor: color.hex }}
              />
            ))}
            {product.sizes?.length > 0 && (
              <span className="ml-auto inline-flex items-center gap-1 text-[10px] text-muted">
                <ShoppingBag size={11} strokeWidth={1.5} /> {product.sizes.length} sizes
              </span>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
