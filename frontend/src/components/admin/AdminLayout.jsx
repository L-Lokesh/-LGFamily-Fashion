import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  PackageSearch,
  ShoppingBag,
  Tags,
  Users,
  Star,
  Mail,
  Send,
  Store,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const nav = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/inventory', label: 'Inventory', icon: PackageSearch },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { to: '/admin/categories', label: 'Categories', icon: Tags },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/reviews', label: 'Reviews', icon: Star },
  { to: '/admin/messages', label: 'Messages', icon: Mail },
  { to: '/admin/subscribers', label: 'Subscribers', icon: Send },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  async function handleLogout() {
    await logout();
    navigate('/');
  }

  const sidebar = (
    <div className="flex h-full flex-col bg-ink text-white">
      <div className="border-b border-white/10 px-6 py-6">
        <NavLink to="/" className="block">
          <p className="font-serif text-xl font-semibold leading-none">Generations Wear</p>
          <p className="mt-1.5 text-[8px] font-medium uppercase tracking-[0.28em] text-gold">Admin studio</p>
        </NavLink>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-5" aria-label="Admin">
        {nav.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 text-[12px] transition ${
                isActive ? 'bg-white/10 text-gold' : 'text-white/65 hover:bg-white/5 hover:text-white'
              }`
            }
          >
            <Icon size={16} strokeWidth={1.6} /> {label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-white/10 px-4 py-4">
        <div className="flex items-center gap-3 px-1">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-white/10 font-serif text-sm">
            {user?.name?.charAt(0) || 'A'}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[12px] font-medium">{user?.name}</p>
            <p className="truncate text-[10px] text-white/45">{user?.email}</p>
          </div>
        </div>
        <div className="mt-3 flex gap-2">
          <NavLink to="/" className="flex flex-1 items-center justify-center gap-1.5 border border-white/15 px-2 py-2 text-[9px] uppercase tracking-[0.12em] text-white/70 transition hover:border-gold hover:text-gold">
            <Store size={12} /> Storefront
          </NavLink>
          <button type="button" onClick={handleLogout} className="flex flex-1 items-center justify-center gap-1.5 border border-white/15 px-2 py-2 text-[9px] uppercase tracking-[0.12em] text-white/70 transition hover:border-gold hover:text-gold">
            <LogOut size={12} /> Sign out
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-cream">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 lg:block">{sidebar}</aside>

      <div className="lg:pl-60">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-ink/10 bg-paper px-4 lg:hidden">
          <button type="button" onClick={() => setOpen(true)} aria-label="Open admin menu" className="p-1">
            <Menu size={20} />
          </button>
          <span className="font-serif text-lg font-semibold">Admin studio</span>
          <NavLink to="/" className="text-[9px] uppercase tracking-[0.14em] text-muted">
            Storefront
          </NavLink>
        </header>

        {open && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <button type="button" aria-label="Close admin menu" onClick={() => setOpen(false)} className="absolute inset-0 bg-ink/40" />
            <div className="relative h-full w-64 max-w-[82%]">
              {sidebar}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close admin menu"
                className="absolute right-3 top-5 grid h-8 w-8 place-items-center text-white/70"
              >
                <X size={18} />
              </button>
            </div>
          </div>
        )}

        <main className="min-h-screen px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
