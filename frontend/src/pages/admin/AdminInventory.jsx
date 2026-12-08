import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { AlertTriangle, Check, PackageSearch, Save } from 'lucide-react';
import api, { apiErrorMessage } from '../../lib/api';
import { AdminHeader, Pagination, Panel } from '../../components/admin/AdminUI';
import SmartImage from '../../components/SmartImage';

export default function AdminInventory() {
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [term, setTerm] = useState('');
  const [page, setPage] = useState(1);
  const [lowStockOnly, setLowStockOnly] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/products', {
        params: { page, limit: 10, sort: 'newest', ...(term ? { search: term } : {}), ...(lowStockOnly ? { lowStock: 'true' } : {}) },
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
  }, [page, term, lowStockOnly]);

  return (
    <div>
      <AdminHeader
        eyebrow="Inventory"
        title="Stock control"
        description="Adjust stock per size and colour. Values save straight to the live catalogue."
      />

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setPage(1);
            setTerm(search.trim());
          }}
          className="flex items-center border border-ink/15 bg-paper"
        >
          <PackageSearch size={14} className="ml-3 text-muted" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search product or brand"
            className="w-52 border-0 bg-transparent px-2.5 py-2 text-[12px] focus:outline-none sm:w-72"
            aria-label="Search inventory"
          />
          <button type="submit" className="border-l border-ink/10 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.1em]">
            Search
          </button>
        </form>
        <button
          type="button"
          onClick={() => { setLowStockOnly((value) => !value); setPage(1); }}
          className={`inline-flex items-center gap-1.5 border px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.1em] ${
            lowStockOnly ? 'border-ink bg-ink text-white' : 'border-ink/15 bg-paper hover:border-ink'
          }`}
        >
          <AlertTriangle size={12} /> Low stock only
        </button>
        {(term || lowStockOnly) && (
          <button type="button" onClick={() => { setSearch(''); setTerm(''); setLowStockOnly(false); setPage(1); }} className="text-[10px] text-gold underline">
            Clear
          </button>
        )}
      </div>

      <div className="mt-4">
        <Panel>
          {loading ? (
            <div className="space-y-3 p-4">
              {Array.from({ length: 5 }).map((_, index) => <div key={index} className="skeleton h-32 w-full" />)}
            </div>
          ) : products.length === 0 ? (
            <p className="p-10 text-center text-[12px] text-muted">
              {lowStockOnly ? 'Every product is above the low-stock threshold.' : 'No products match this search.'}
            </p>
          ) : (
            <div className="divide-y divide-ink/10">
              {products.map((product) => (
                <div key={product._id} className="p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <SmartImage src={product.images?.[0]} alt={product.name} className="h-14 w-11 shrink-0 object-cover" />
                      <div>
                        <Link to={`/admin/products/${product._id}`} className="text-[12px] font-medium hover:text-gold">
                          {product.name}
                        </Link>
                        <p className="text-[10px] text-muted">
                          {product.brand} · {product.ageGroup} · {product.variants.length} variants
                        </p>
                      </div>
                    </div>
                    <p className="text-[10px] uppercase tracking-[0.1em] text-muted">
                      Total stock: <span className="font-semibold text-ink">{product.variants.reduce((sum, variant) => sum + variant.stock, 0)}</span>
                    </p>
                  </div>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                    {product.variants.map((variant) => (
                      <VariantRow key={variant._id} productId={product._id} variant={variant} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
          <Pagination pagination={pagination} onPage={setPage} />
        </Panel>
      </div>
    </div>
  );
}

function VariantRow({ productId, variant }) {
  const [stock, setStock] = useState(variant.stock);
  const [baseline, setBaseline] = useState(variant.stock);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function save() {
    const value = Number(stock);
    if (!Number.isInteger(value) || value < 0) {
      toast.error('Stock must be 0 or more');
      return;
    }
    setSaving(true);
    setSaved(false);
    try {
      await api.patch(`/admin/products/${productId}/variants/${variant._id}/stock`, { stock: value });
      setBaseline(value);
      setSaved(true);
      toast.success(`Stock updated for ${variant.sku}`);
      window.setTimeout(() => setSaved(false), 1600);
    } catch (error) {
      toast.error(apiErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className={`flex items-center gap-2 border p-2 ${stock === 0 ? 'border-[#8A3B36]/30 bg-[#F4E3E2]/40' : 'border-ink/10'}`}>
      <span className="h-4 w-4 shrink-0 rounded-full border border-ink/15" style={{ backgroundColor: variant.colorHex }} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[10px] font-medium">{variant.size} · {variant.color}</p>
        <p className="truncate font-mono text-[9px] text-muted">{variant.sku}</p>
      </div>
      <input
        type="number"
        min="0"
        value={stock}
        onChange={(event) => setStock(event.target.value)}
        className="w-16 border border-ink/15 px-1.5 py-1 text-center text-[11px] focus:border-gold focus:outline-none"
        aria-label={`Stock for ${variant.sku}`}
      />
      <button
        type="button"
        onClick={save}
        disabled={saving || Number(stock) === baseline}
        className="grid h-7 w-7 place-items-center border border-ink/15 text-muted hover:border-gold hover:text-gold disabled:opacity-30"
        aria-label={`Save stock for ${variant.sku}`}
      >
        {saved ? <Check size={12} /> : <Save size={12} />}
      </button>
    </div>
  );
}
