import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';

const primaryNav = [
  { label: 'New In', to: '/shop?sort=newest' },
  { label: 'Women', to: '/shop?gender=women' },
  { label: 'Men', to: '/shop?gender=men' },
  { label: 'Kids', to: '/shop?ageGroup=kids' },
  { label: 'Teens', to: '/shop?ageGroup=teens' },
  { label: 'Seniors', to: '/shop?ageGroup=seniors' },
];

const generationLinks = [
  { label: 'Newborn & Infants', to: '/shop?ageGroup=newborn', note: '0–2 years' },
  { label: 'Kids', to: '/shop?ageGroup=kids', note: '2–12 years' },
  { label: 'Teenagers', to: '/shop?ageGroup=teens', note: '13–19 years' },
  { label: 'Young Adults', to: '/shop?ageGroup=young-adults', note: '20–35 years' },
  { label: 'Adults', to: '/shop?ageGroup=adults', note: '36–59 years' },
  { label: 'Senior Citizens', to: '/shop?ageGroup=seniors', note: '60+ years' },
];

const collectionLinks = [
  { label: 'Everyday Essentials', to: '/shop?collection=everyday-essentials' },
  { label: 'Office & Formal', to: '/shop?collection=office-formal' },
  { label: 'Traditional & Ethnic', to: '/shop?collection=traditional-ethnic' },
  { label: 'Wedding & Celebration', to: '/shop?collection=wedding-celebration' },
  { label: 'Family Matching', to: '/shop?collection=family-matching' },
  { label: 'Comfort Collection', to: '/shop?collection=comfort' },
];

export default function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { count: cartCount } = useCart();
  const { count: wishCount } = useWishlist();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [accountOpen, setAccountOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const searchRef = useRef(null);

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
    setAccountOpen(false);
    setShopOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  function submitSearch(event) {
    event.preventDefault();
    const term = search.trim();
    navigate(term ? `/shop?search=${encodeURIComponent(term)}` : '/shop');
    setSearchOpen(false);
  }

  const iconLink = 'relative grid h-10 w-10 place-items-center text-ink transition hover:text-gold';

  return (
    <header className="sticky top-0 z-40 bg-paper/95 backdrop-blur">
      <div className="bg-ink text-white">
        <div className="container-luxe flex h-8 items-center justify-center gap-6 text-[9px] font-medium uppercase tracking-[0.2em] sm:justify-between">
          <p className="hidden sm:block">Free shipping on orders over ₹999</p>
          <p className="text-center">One Family. Every Generation. Every Style.</p>
          <Link to="/contact" className="hidden hover:text-gold sm:block">
            Need help? Talk to us
          </Link>
        </div>
      </div>

      <div className="border-b border-ink/10">
        <div className="container-luxe flex h-16 items-center justify-between gap-4 lg:h-20">
          <div className="flex items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className={iconLink}
              aria-label="Open menu"
              aria-expanded={menuOpen}
            >
              <Menu size={20} strokeWidth={1.5} />
            </button>
          </div>

          <Link to="/" className="flex flex-col items-center lg:items-start" aria-label="Generations Wear home">
            <span className="font-serif text-[22px] font-semibold leading-none tracking-[0.02em] sm:text-2xl">
              Generations Wear
            </span>
            <span className="mt-1 hidden text-[8px] font-medium uppercase tracking-[0.3em] text-muted sm:block">
              Family Fashion · Est. 2024
            </span>
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex">
            <div
              className="relative"
              onMouseEnter={() => setShopOpen(true)}
              onMouseLeave={() => setShopOpen(false)}
            >
              <button
                type="button"
                className="flex items-center gap-1 py-6 text-[11px] font-semibold uppercase tracking-[0.16em] hover:text-gold"
                aria-expanded={shopOpen}
                onClick={() => setShopOpen((open) => !open)}
              >
                Shop <ChevronDown size={13} />
              </button>
              {shopOpen && (
                <div className="absolute left-1/2 top-full w-[640px] -translate-x-1/2 border border-ink/10 bg-paper p-7 shadow-soft">
                  <div className="grid grid-cols-2 gap-8">
                    <div>
                      <p className="eyebrow">Shop by generation</p>
                      <ul className="mt-4 space-y-2.5">
                        {generationLinks.map((link) => (
                          <li key={link.to}>
                            <Link to={link.to} className="group flex items-baseline justify-between gap-3 text-[13px]">
                              <span className="group-hover:text-gold">{link.label}</span>
                              <span className="text-[10px] text-muted">{link.note}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="eyebrow">Collections</p>
                      <ul className="mt-4 space-y-2.5">
                        {collectionLinks.map((link) => (
                          <li key={link.to}>
                            <Link to={link.to} className="text-[13px] hover:text-gold">
                              {link.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                      <Link to="/shop" className="btn-outline mt-6 w-full py-2.5 text-[10px]">
                        View all clothing
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>
            {primaryNav.map((item) => (
              <NavLink
                key={item.label}
                to={item.to}
                className="py-6 text-[11px] font-semibold uppercase tracking-[0.16em] transition hover:text-gold"
              >
                {item.label}
              </NavLink>
            ))}
            <Link to="/about" className="py-6 text-[11px] font-semibold uppercase tracking-[0.16em] hover:text-gold">
              Our Story
            </Link>
          </nav>

          <div className="flex items-center gap-0.5 sm:gap-1">
            <button
              type="button"
              onClick={() => setSearchOpen((open) => !open)}
              className={iconLink}
              aria-label="Search products"
              aria-expanded={searchOpen}
            >
              <Search size={19} strokeWidth={1.5} />
            </button>
            <Link to="/wishlist" className={`${iconLink} hidden sm:grid`} aria-label={`Wishlist, ${wishCount} items`}>
              <Heart size={19} strokeWidth={1.5} />
              {wishCount > 0 && <Badge>{wishCount}</Badge>}
            </Link>
            <div className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setAccountOpen((open) => !open)}
                className={iconLink}
                aria-label="Account menu"
                aria-expanded={accountOpen}
              >
                <User size={19} strokeWidth={1.5} />
              </button>
              {accountOpen && (
                <div className="absolute right-0 top-full w-56 border border-ink/10 bg-paper p-4 shadow-soft">
                  {user ? (
                    <div className="space-y-1">
                      <p className="px-2 pb-2 text-[10px] uppercase tracking-[0.16em] text-muted">
                        Hello, {user.name.split(' ')[0]}
                      </p>
                      <MenuLink to="/account">My account</MenuLink>
                      <MenuLink to="/orders">My orders</MenuLink>
                      <MenuLink to="/wishlist">Wishlist</MenuLink>
                      {user.role === 'admin' && <MenuLink to="/admin">Admin dashboard</MenuLink>}
                      <button
                        type="button"
                        onClick={logout}
                        className="mt-1 w-full border-t border-ink/10 px-2 pt-3 text-left text-xs text-muted hover:text-gold"
                      >
                        Sign out
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <MenuLink to="/login">Sign in</MenuLink>
                      <MenuLink to="/register">Create account</MenuLink>
                      <MenuLink to="/orders">Track an order</MenuLink>
                    </div>
                  )}
                </div>
              )}
            </div>
            <Link to="/cart" className={iconLink} aria-label={`Shopping bag, ${cartCount} items`}>
              <ShoppingBag size={19} strokeWidth={1.5} />
              {cartCount > 0 && <Badge>{cartCount}</Badge>}
            </Link>
          </div>
        </div>

        {searchOpen && (
          <div className="border-t border-ink/10 bg-cream">
            <form onSubmit={submitSearch} className="container-luxe flex items-center gap-3 py-4">
              <Search size={18} className="text-muted" />
              <input
                ref={searchRef}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search for shirts, sarees, family sets…"
                className="w-full border-0 bg-transparent py-1 text-sm placeholder:text-muted focus:outline-none"
                aria-label="Search"
              />
              <button type="submit" className="text-[10px] font-semibold uppercase tracking-[0.18em] hover:text-gold">
                Search
              </button>
              <button type="button" onClick={() => setSearchOpen(false)} aria-label="Close search" className="text-muted">
                <X size={18} />
              </button>
            </form>
          </div>
        )}
      </div>

      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            className="absolute inset-0 bg-ink/40"
            onClick={() => setMenuOpen(false)}
          />
          <div className="relative flex h-full w-[88%] max-w-sm flex-col bg-paper">
            <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
              <span className="font-serif text-xl font-semibold">Generations Wear</span>
              <button type="button" onClick={() => setMenuOpen(false)} aria-label="Close menu" className="p-1">
                <X size={20} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-6">
              <p className="eyebrow">Shop by generation</p>
              <ul className="mt-3 space-y-1">
                {generationLinks.map((link) => (
                  <li key={link.to}>
                    <Link to={link.to} className="flex items-baseline justify-between py-2 text-sm">
                      <span>{link.label}</span>
                      <span className="text-[10px] text-muted">{link.note}</span>
                    </Link>
                  </li>
                ))}
              </ul>

              <p className="eyebrow mt-8">Shop</p>
              <ul className="mt-3 space-y-1">
                {primaryNav.map((item) => (
                  <li key={item.label}>
                    <Link to={item.to} className="block py-2 text-sm">
                      {item.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link to="/shop" className="block py-2 text-sm">
                    All clothing
                  </Link>
                </li>
              </ul>

              <p className="eyebrow mt-8">Collections</p>
              <ul className="mt-3 space-y-1">
                {collectionLinks.map((link) => (
                  <li key={link.to}>
                    <Link to={link.to} className="block py-2 text-sm">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>

              <div className="mt-8 space-y-1 border-t border-ink/10 pt-5">
                {user ? (
                  <>
                    <Link to="/account" className="block py-2 text-sm">
                      My account
                    </Link>
                    <Link to="/orders" className="block py-2 text-sm">
                      My orders
                    </Link>
                    <Link to="/wishlist" className="block py-2 text-sm">
                      Wishlist
                    </Link>
                    {user.role === 'admin' && (
                      <Link to="/admin" className="block py-2 text-sm text-gold">
                        Admin dashboard
                      </Link>
                    )}
                    <button type="button" onClick={logout} className="block py-2 text-sm text-muted">
                      Sign out
                    </button>
                  </>
                ) : (
                  <>
                    <Link to="/login" className="btn-primary mt-2 w-full">
                      Sign in
                    </Link>
                    <Link to="/register" className="btn-outline mt-3 w-full">
                      Create account
                    </Link>
                  </>
                )}
                <Link to="/about" className="block py-2 pt-4 text-sm">
                  Our story
                </Link>
                <Link to="/contact" className="block py-2 text-sm">
                  Contact us
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

function Badge({ children }) {
  return (
    <span className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-gold px-1 text-[9px] font-semibold text-white">
      {children}
    </span>
  );
}

function MenuLink({ to, children }) {
  return (
    <Link to={to} className="block px-2 py-2 text-xs hover:text-gold">
      {children}
    </Link>
  );
}
