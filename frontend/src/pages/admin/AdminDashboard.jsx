import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  ArrowUpRight,
  Mail,
  Package,
  Send,
  ShoppingBag,
  Star,
  Tags,
  TrendingUp,
  Users,
} from 'lucide-react';
import api from '../../lib/api';
import { AdminHeader, DataTable, EmptyRow, Panel, StatCard, StatusPill } from '../../components/admin/AdminUI';
import SmartImage from '../../components/SmartImage';
import { formatDate } from '../../lib/format';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  async function load() {
    setLoading(true);
    setError(false);
    try {
      const response = await api.get('/admin/dashboard');
      setData(response.data);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  if (loading) {
    return (
      <div>
        <div className="skeleton h-16 w-72" />
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => <div key={index} className="skeleton h-28" />)}
        </div>
        <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
          <div className="skeleton h-80" />
          <div className="skeleton h-80" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div>
        <AdminHeader title="Dashboard" description="Live store performance." />
        <div className="mt-8 border border-ink/10 bg-paper p-10 text-center">
          <p className="font-serif text-2xl">Could not load the dashboard</p>
          <button type="button" onClick={load} className="btn-outline mt-5">Try again</button>
        </div>
      </div>
    );
  }

  const { stats, monthlySales, recentOrders, lowStock } = data;
  const chartData = (monthlySales || []).map((month) => ({ ...month, sales: Math.round(month.sales) }));
  const hasSales = chartData.some((month) => month.sales > 0);

  return (
    <div>
      <AdminHeader
        eyebrow="Overview"
        title="Dashboard"
        description="A live view of catalogue, orders and customer activity."
      >
        <Link to="/admin/products/new" className="btn-primary py-2.5 text-[10px]">
          <Package size={13} /> Add product
        </Link>
        <Link to="/admin/orders" className="btn-outline py-2.5 text-[10px]">
          Manage orders
        </Link>
      </AdminHeader>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Revenue (net)" value={`₹${Number(stats.revenue || 0).toLocaleString('en-IN')}`} icon={TrendingUp} hint="Excludes cancelled orders" />
        <StatCard label="Orders" value={Number(stats.orders || 0).toLocaleString('en-IN')} icon={ShoppingBag} hint="All time" />
        <StatCard label="Products live" value={Number(stats.products || 0).toLocaleString('en-IN')} icon={Package} hint={`${stats.categories} active categories`} />
        <StatCard label="Customers" value={Number(stats.customers || 0).toLocaleString('en-IN')} icon={Users} hint="Registered accounts" />
        <StatCard label="Reviews" value={Number(stats.reviews || 0).toLocaleString('en-IN')} icon={Star} hint="Published and hidden" />
        <StatCard label="Unread messages" value={Number(stats.unreadMessages || 0).toLocaleString('en-IN')} icon={Mail} hint="Awaiting a reply" />
        <StatCard label="Subscribers" value={Number(stats.subscribers || 0).toLocaleString('en-IN')} icon={Send} hint="Active newsletter list" />
        <StatCard label="Categories" value={Number(stats.categories || 0).toLocaleString('en-IN')} icon={Tags} hint="Age, main and collections" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Panel title="Revenue, last 12 months" description="Net of cancelled orders.">
          <div className="h-[320px] px-2 py-4">
            {hasSales ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#B58A5A" stopOpacity={0.32} />
                      <stop offset="100%" stopColor="#B58A5A" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#1C1C1C" strokeOpacity={0.06} vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#777777' }} axisLine={false} tickLine={false} />
                  <YAxis
                    tick={{ fontSize: 10, fill: '#777777' }}
                    axisLine={false}
                    tickLine={false}
                    width={52}
                    tickFormatter={(value) => `₹${value >= 1000 ? `${Math.round(value / 1000)}k` : value}`}
                  />
                  <Tooltip
                    formatter={(value, name) => [name === 'sales' ? `₹${Number(value).toLocaleString('en-IN')}` : value, name === 'sales' ? 'Sales' : 'Orders']}
                    contentStyle={{ border: '1px solid rgba(28,28,28,0.12)', borderRadius: 0, fontSize: 11 }}
                  />
                  <Area type="monotone" dataKey="sales" stroke="#B58A5A" strokeWidth={2} fill="url(#salesFill)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="grid h-full place-items-center text-center">
                <div>
                  <TrendingUp size={26} className="mx-auto text-gold" />
                  <p className="mt-3 font-serif text-xl">No sales in this window yet</p>
                  <p className="mt-1 text-[11px] text-muted">Orders placed through the store will appear here.</p>
                </div>
              </div>
            )}
          </div>
        </Panel>

        <Panel
          title="Low stock"
          description="Variants at or below the threshold."
          action={<Link to="/admin/products?lowStock=true" className="text-[10px] text-gold underline">View all</Link>}
        >
          <div className="max-h-[320px] divide-y divide-ink/10 overflow-y-auto">
            {lowStock.length === 0 ? (
              <p className="p-6 text-center text-[12px] text-muted">Every variant is well stocked.</p>
            ) : (
              lowStock.map((item) => (
                <Link
                  key={`${item._id}-${item.variantId}`}
                  to={`/admin/products/${item._id}`}
                  className="flex items-center gap-3 px-4 py-2.5 transition hover:bg-cream"
                >
                  <SmartImage src={item.image} alt={item.name} className="h-11 w-9 shrink-0 object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11px] font-medium">{item.name}</p>
                    <p className="text-[10px] text-muted">{item.size} · {item.color} · {item.sku}</p>
                  </div>
                  <span className={`inline-flex items-center gap-1 text-[10px] font-semibold ${item.stock === 0 ? 'text-[#8A3B36]' : 'text-[#8A6425]'}`}>
                    {item.stock === 0 && <AlertTriangle size={11} />} {item.stock}
                  </span>
                </Link>
              ))
            )}
          </div>
        </Panel>
      </div>

      <div className="mt-6">
        <Panel
          title="Recent orders"
          description="The last six orders across the store."
          action={<Link to="/admin/orders" className="btn-ghost text-[10px]">All orders <ArrowUpRight size={12} /></Link>}
        >
          <DataTable columns={['Order', 'Customer', 'Date', 'Total', 'Status', '']}>
            {recentOrders.length === 0 ? (
              <EmptyRow colSpan={6}>No orders yet.</EmptyRow>
            ) : (
              recentOrders.map((order) => (
                <tr key={order._id} className="hover:bg-cream/60">
                  <td className="whitespace-nowrap px-4 py-3 text-[11px] font-semibold">{order.orderNumber}</td>
                  <td className="px-4 py-3">
                    <p className="text-[11px]">{order.user?.name || order.shippingAddress.fullName}</p>
                    <p className="text-[10px] text-muted">{order.user?.email || order.contactEmail}</p>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-[11px] text-muted">{formatDate(order.createdAt)}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-[11px] font-semibold">₹{order.totalPrice.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3"><StatusPill status={order.status} /></td>
                  <td className="px-4 py-3 text-right">
                    <Link to={`/admin/orders?search=${order.orderNumber}`} className="text-[10px] uppercase tracking-wide text-gold hover:underline">
                      View
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </DataTable>
        </Panel>
      </div>
    </div>
  );
}
