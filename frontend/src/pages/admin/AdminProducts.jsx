import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArchiveRestore, Eye, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import api, { apiErrorMessage } from '../../lib/api';
import { AdminHeader, DataTable, EmptyRow, Pagination, Panel } from '../../components/admin/AdminUI';
import SmartImage from '../../components/SmartImage';

export default function AdminProducts() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [busyId, setBusyId] = useState('');

  const page = Number(searchParams.get('page') || 1);
  const active = searchParams.get('active') || '';
  const lowStock = searchParams.get('lowStock') === 'true';
  const searchTerm = searchParams.get('search') || '';

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/products', {
        params: {
          page,
          limit: 15,
          sort: 'newest',
          ...(active ? { active } : {}),
          ...(lowStock ? { lowStock: 'true' } : {}),
          ...(searchTerm ? { search: searchTerm } : {}),
        },
      });
      setProducts(data.products);
      setPagination(data.pagination);
    } catch (error) {
      toast.error(apiErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, active, lowStock, searchTerm]);

  function updateParams(patch) {
    const next = new URLSearchParams(searchParams);
    Object.entries(patch).forEach(([key, value]) => {
      if (!value) next.delete(key);
      else next.set(key, value);
    });
    if (!('page' in patch)) next.delete('page');
    setSearchParams(next, { replace: true });
  }

  async function toggleArchive(product) {
    if (product.isActive) {
      if (!window.confirm(`Archive “${product.name}”? It will be hidden from the storefront.`)) return;
    }
    setBusyId(product._id);
    try {
      if (product.isActive) await api.delete(`/admin/products/${product._id}`);
      else await api.post(`/admin/products/${product._id}/restore`);
      toast.success(product.isActive ? 'Product archived' : 'Product restored');
      load();
    } catch (error) {
      toast.error(apiErrorMessage(error));
    } finally {
      setBusyId('');
    }
  }

  return (
    <div>
      <AdminHeader
        eyebrow="Catalogue"
        title="Products"
        description="Create pieces, manage variants, images and stock, and archive products without losing order history."
      >
        <Link to="/admin/products/new" className="btn-primary py-2.5 text-[10px]">
          <Plus size={13} /> New product
        </Link>
      </AdminHeader>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            updateParams({ search: search.trim() });
          }}
          className="flex items-center border border-ink/15 bg-paper"
        >
          <Search size={14} className="ml-3 text-muted" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search name or brand"
            className="w-48 border-0 bg-transparent px-2.5 py-2 text-[12px] focus:outline-none sm:w-64"
            aria-label="Search products"
          />
          <button type="submit" className="border-l border-ink/10 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.1em]">
            Search
          </button>
        </form>

        <select
          value={active}
          onChange={(event) => updateParams({ active: event.target.value })}
          className="border border-ink/15 bg-paper px-3 py-2 text-[11px] focus:border-gold focus:outline-none"
          aria-label="Filter by status"
        >
          <option value="">All statuses</option>
          <option value="true">Active only</option>
          <option value="false">Archived only</option>
        </select>

        <button
          type="button"
          onClick={() => updateParams({ lowStock: lowStock ? '' : 'true' })}
          className={`border px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.1em] ${
            lowStock ? 'border-ink bg-ink text-white' : 'border-ink/15 bg-paper hover:border-ink'
          }`}
        >
          Low stock
        </button>
        {(searchTerm || active || lowStock) && (
          <button type="button" onClick={() => setSearchParams({}, { replace: true })} className="text-[10px] text-gold underline">
            Clear
          </button>
        )}
        <span className="ml-auto text-[10px] text-muted">{pagination.total} products</span>
      </div>

      <div className="mt-4">
        <Panel>
          {loading ? (
            <div className="space-y-2 p-4">
              {Array.from({ length: 8 }).map((_, index) => <div key={index} className="skeleton h-14 w-full" />)}
            </div>
          ) : (
            <>
              <DataTable columns={['Product', 'Category', 'Price', 'Stock', 'Flags', 'Status', '']}>
                {products.length === 0 ? (
                  <EmptyRow colSpan={7}>No products match these filters.</EmptyRow>
                ) : (
                  products.map((product) => {
                    const stock = product.variants.reduce((sum, variant) => sum + variant.stock, 0);
                    return (
                      <tr key={product._id} className="align-middle hover:bg-cream/60">
                        <td className="px-4 py-2.5">
                          <div className="flex items-center gap-3">
                            <SmartImage src={product.images?.[0]} alt={product.name} className="h-12 w-10 shrink-0 object-cover" />
                            <div className="min-w-0">
                              <p className="max-w-[220px] truncate text-[11px] font-medium">{product.name}</p>
                              <p className="text-[10px] text-muted">{product.brand} · {product.ageGroup}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-2.5 text-[11px] text-muted">{product.category?.name || product.categorySlug}</td>
                        <td className="whitespace-nowrap px-4 py-2.5 text-[11px]">
                          ₹{product.price.toLocaleString('en-IN')}
                          <span className="ml-1 text-[9px] text-muted line-through">₹{product.mrp.toLocaleString('en-IN')}</span>
                        </td>
                        <td className="px-4 py-2.5 text-[11px] font-medium">
                          <span className={stock === 0 ? 'text-[#8A3B36]' : stock <= 10 ? 'text-[#8A6425]' : ''}>{stock}</span>
                          <span className="ml-1 text-[9px] text-muted">/ {product.variants.length} SKUs</span>
                        </td>
                        <td className="px-4 py-2.5">
                          <div className="flex flex-wrap gap-1">
                            {product.isNewArrival && <span className="bg-cream px-1.5 py-0.5 text-[8px] uppercase tracking-wide text-muted">New</span>}
                            {product.isBestSeller && <span className="bg-cream px-1.5 py-0.5 text-[8px] uppercase tracking-wide text-muted">Best</span>}
                            {product.isTrending && <span className="bg-cream px-1.5 py-0.5 text-[8px] uppercase tracking-wide text-muted">Trend</span>}
                          </div>
                        </td>
                        <td className="px-4 py-2.5">
                          <span className={`inline-block px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.1em] ${product.isActive ? 'bg-[#E7EEE4] text-[#3F6440]' : 'bg-[#F4E3E2] text-[#8A3B36]'}`}>
                            {product.isActive ? 'Active' : 'Archived'}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-2.5 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Link to={`/product/${product.slug}`} target="_blank" title="View on store" className="p-1.5 text-muted hover:text-gold">
                              <Eye size={14} />
                            </Link>
                            <Link to={`/admin/products/${product._id}`} title="Edit product" className="p-1.5 text-muted hover:text-ink">
                              <Pencil size={14} />
                            </Link>
                            <button
                              type="button"
                              onClick={() => toggleArchive(product)}
                              disabled={busyId === product._id}
                              title={product.isActive ? 'Archive product' : 'Restore product'}
                              className="p-1.5 text-muted hover:text-[#8A3B36] disabled:opacity-30"
                            >
                              {product.isActive ? <Trash2 size={14} /> : <ArchiveRestore size={14} />}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </DataTable>
              <Pagination pagination={pagination} onPage={(next) => updateParams({ page: next })} />
            </>
          )}
        </Panel>
      </div>
    </div>
  );
}
