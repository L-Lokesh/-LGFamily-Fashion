import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronDown, ChevronRight, SlidersHorizontal, X } from 'lucide-react';
import api from '../lib/api';
import ProductCard from '../components/ProductCard';
import { ProductGridSkeleton } from '../components/Skeletons';
import { ErrorState, NoResults } from '../components/States';
import { AGE_GROUPS, GENDERS, SORT_OPTIONS, labelize, sortSizes } from '../lib/format';

const MULTI_PARAMS = ['category', 'ageGroup', 'gender', 'brand', 'fabric', 'fit', 'occasion', 'season', 'size', 'color'];

function csv(value) {
  return value ? String(value).split(',').filter(Boolean) : [];
}

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0, limit: 12 });
  const [filters, setFilters] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [priceDraft, setPriceDraft] = useState({ min: searchParams.get('minPrice') || '', max: searchParams.get('maxPrice') || '' });

  const queryString = searchParams.toString();
  const activeCount = MULTI_PARAMS.reduce((sum, key) => sum + csv(searchParams.get(key)).length, 0) +
    ['minPrice', 'maxPrice', 'rating', 'inStock', 'minDiscount', 'search'].filter((key) => searchParams.get(key)).length;

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(false);
    const params = Object.fromEntries(searchParams.entries());
    params.limit = params.limit || '12';
    api
      .get('/products', { params })
      .then(({ data }) => {
        if (!active) return;
        setProducts(data.products);
        setPagination(data.pagination);
      })
      .catch(() => active && setError(true))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [queryString]);

  useEffect(() => {
    api
      .get('/products/filters')
      .then(({ data }) => {
        setFilters(data.filters);
        setCategories(data.categories || []);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [drawerOpen]);

  useEffect(() => {
    setPriceDraft({ min: searchParams.get('minPrice') || '', max: searchParams.get('maxPrice') || '' });
  }, [queryString]);

  const selectedCategory = searchParams.get('category')?.split(',')[0];
  const selectedAge = searchParams.get('ageGroup')?.split(',')[0];
  const categoryDoc = categories.find((category) => category.slug === selectedCategory);
  const heading = categoryDoc?.name || AGE_GROUPS.find((group) => group.value === selectedAge)?.full;
  const search = searchParams.get('search');

  function updateParam(key, value) {
    const next = new URLSearchParams(searchParams);
    if (value === null || value === undefined || value === '' || (Array.isArray(value) && !value.length)) next.delete(key);
    else next.set(key, Array.isArray(value) ? value.join(',') : String(value));
    if (key !== 'page') next.delete('page');
    setSearchParams(next, { replace: true });
  }

  function toggleMulti(key, value) {
    const current = csv(searchParams.get(key));
    const next = current.includes(value) ? current.filter((item) => item !== value) : [...current, value];
    updateParam(key, next);
  }

  function clearAll() {
    setSearchParams({}, { replace: true });
  }

  function applyPrice(event) {
    event.preventDefault();
    const next = new URLSearchParams(searchParams);
    if (priceDraft.min) next.set('minPrice', priceDraft.min);
    else next.delete('minPrice');
    if (priceDraft.max) next.set('maxPrice', priceDraft.max);
    else next.delete('maxPrice');
    next.delete('page');
    setSearchParams(next, { replace: true });
  }

  const pageNumbers = useMemo(() => {
    const pages = [];
    const start = Math.max(1, pagination.page - 2);
    const end = Math.min(pagination.pages, start + 4);
    for (let page = start; page <= end; page += 1) pages.push(page);
    return pages;
  }, [pagination]);

  const filterPanel = (
    <div className="space-y-7">
      <FilterGroup title="Category">
        {categories
          .filter((category) => ['main', 'collection'].includes(category.group))
          .slice(0, 16)
          .map((category) => (
            <CheckRow
              key={category._id}
              label={category.name}
              checked={csv(searchParams.get('category')).includes(category.slug)}
              onChange={() => toggleMulti('category', category.slug)}
            />
          ))}
      </FilterGroup>

      <FilterGroup title="Age group">
        {AGE_GROUPS.map((group) => (
          <CheckRow
            key={group.value}
            label={group.full}
            hint={group.range}
            checked={csv(searchParams.get('ageGroup')).includes(group.value)}
            onChange={() => toggleMulti('ageGroup', group.value)}
          />
        ))}
      </FilterGroup>

      <FilterGroup title="Wearer">
        {GENDERS.map((gender) => (
          <CheckRow
            key={gender.value}
            label={gender.label}
            checked={csv(searchParams.get('gender')).includes(gender.value)}
            onChange={() => toggleMulti('gender', gender.value)}
          />
        ))}
      </FilterGroup>

      <FilterGroup title="Price">
        <form onSubmit={applyPrice} className="flex items-center gap-2">
          <input
            type="number"
            min="0"
            placeholder="Min"
            value={priceDraft.min}
            onChange={(event) => setPriceDraft((draft) => ({ ...draft, min: event.target.value }))}
            className="field px-2 py-2 text-xs"
            aria-label="Minimum price"
          />
          <span className="text-muted">–</span>
          <input
            type="number"
            min="0"
            placeholder="Max"
            value={priceDraft.max}
            onChange={(event) => setPriceDraft((draft) => ({ ...draft, max: event.target.value }))}
            className="field px-2 py-2 text-xs"
            aria-label="Maximum price"
          />
          <button type="submit" className="border border-ink bg-ink px-3 py-2 text-[10px] font-semibold uppercase text-white">
            Go
          </button>
        </form>
        <p className="mt-2 text-[10px] text-muted">
          Catalogue range ₹{filters?.priceMin?.toLocaleString('en-IN') || 0}–₹
          {filters?.priceMax?.toLocaleString('en-IN') || '5,000'}
        </p>
      </FilterGroup>

      {filters?.sizes?.length > 0 && (
        <FilterGroup title="Size">
          <div className="flex flex-wrap gap-2">
            {sortSizes(filters.sizes).map((size) => {
              const active = csv(searchParams.get('size')).includes(size);
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => toggleMulti('size', size)}
                  aria-pressed={active}
                  className={`border px-2.5 py-1.5 text-[10px] uppercase tracking-wide transition ${
                    active ? 'border-ink bg-ink text-white' : 'border-ink/15 text-ink hover:border-ink'
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </FilterGroup>
      )}

      {filters?.colors?.length > 0 && (
        <FilterGroup title="Colour">
          <div className="flex flex-wrap gap-2">
            {filters.colors.map((color) => {
              const active = csv(searchParams.get('color')).includes(color);
              return (
                <button
                  key={color}
                  type="button"
                  onClick={() => toggleMulti('color', color)}
                  aria-pressed={active}
                  className={`border px-2.5 py-1.5 text-[10px] transition ${
                    active ? 'border-gold bg-gold/10 text-ink' : 'border-ink/15 text-muted hover:border-ink hover:text-ink'
                  }`}
                >
                  {color}
                </button>
              );
            })}
          </div>
        </FilterGroup>
      )}

      {filters?.brands?.length > 0 && (
        <FilterGroup title="Brand" collapsed>
          {filters.brands.map((brand) => (
            <CheckRow
              key={brand}
              label={brand}
              checked={csv(searchParams.get('brand')).includes(brand)}
              onChange={() => toggleMulti('brand', brand)}
            />
          ))}
        </FilterGroup>
      )}

      {filters?.occasions?.length > 0 && (
        <FilterGroup title="Occasion" collapsed>
          {filters.occasions.map((occasion) => (
            <CheckRow
              key={occasion}
              label={occasion}
              checked={csv(searchParams.get('occasion')).includes(occasion)}
              onChange={() => toggleMulti('occasion', occasion)}
            />
          ))}
        </FilterGroup>
      )}

      {filters?.fits?.length > 0 && (
        <FilterGroup title="Fit" collapsed>
          {filters.fits.map((fit) => (
            <CheckRow
              key={fit}
              label={fit}
              checked={csv(searchParams.get('fit')).includes(fit)}
              onChange={() => toggleMulti('fit', fit)}
            />
          ))}
        </FilterGroup>
      )}

      <FilterGroup title="Customer rating">
        {[4, 3].map((rating) => (
          <label key={rating} className="flex cursor-pointer items-center gap-2.5 py-1 text-[12px]">
            <input
              type="radio"
              name="rating"
              checked={searchParams.get('rating') === String(rating)}
              onChange={() => updateParam('rating', rating)}
              className="accent-ink"
            />
            {rating}★ & above
          </label>
        ))}
        {searchParams.get('rating') && (
          <button type="button" onClick={() => updateParam('rating', null)} className="mt-1 text-[10px] text-gold underline">
            Clear rating
          </button>
        )}
      </FilterGroup>

      <FilterGroup title="Availability">
        <CheckRow
          label="In stock only"
          checked={searchParams.get('inStock') === 'true'}
          onChange={() => updateParam('inStock', searchParams.get('inStock') === 'true' ? null : 'true')}
        />
        <CheckRow
          label="25% off or more"
          checked={searchParams.get('minDiscount') === '25'}
          onChange={() => updateParam('minDiscount', searchParams.get('minDiscount') === '25' ? null : '25')}
        />
      </FilterGroup>

      {activeCount > 0 && (
        <button type="button" onClick={clearAll} className="btn-outline w-full py-2.5 text-[10px]">
          Clear all filters
        </button>
      )}
    </div>
  );

  return (
    <div>
      <div className="border-b border-ink/10 bg-cream">
        <div className="container-luxe py-8 lg:py-12">
          <nav className="flex items-center gap-2 text-[10px] uppercase tracking-[0.14em] text-muted" aria-label="Breadcrumb">
            <Link to="/" className="hover:text-gold">
              Home
            </Link>
            <ChevronRight size={11} />
            <span className="text-ink">{heading || (search ? 'Search' : 'Shop all')}</span>
          </nav>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="font-serif text-4xl sm:text-5xl">
                {search ? `Results for “${search}”` : heading || 'Shop all clothing'}
              </h1>
              <p className="mt-2 text-xs text-muted">
                {loading ? 'Loading pieces…' : `${pagination.total} ${pagination.total === 1 ? 'piece' : 'pieces'}`}
                {activeCount > 0 ? ' · filters applied' : ''}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="inline-flex items-center gap-2 border border-ink/20 px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.14em] lg:hidden"
              >
                <SlidersHorizontal size={14} /> Filters {activeCount > 0 ? `(${activeCount})` : ''}
              </button>
              <label className="relative">
                <span className="sr-only">Sort products</span>
                <select
                  value={searchParams.get('sort') || 'featured'}
                  onChange={(event) => updateParam('sort', event.target.value === 'featured' ? null : event.target.value)}
                  className="appearance-none border border-ink/20 bg-paper py-3 pl-4 pr-10 text-[10px] font-semibold uppercase tracking-[0.12em] focus:border-gold focus:outline-none"
                >
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <ChevronDown size={13} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
              </label>
            </div>
          </div>

          {activeCount > 0 && (
            <div className="mt-5 flex flex-wrap items-center gap-2">
              {MULTI_PARAMS.flatMap((key) =>
                csv(searchParams.get(key)).map((value) => (
                  <button
                    key={`${key}-${value}`}
                    type="button"
                    onClick={() => toggleMulti(key, value)}
                    className="inline-flex items-center gap-1.5 border border-ink/20 bg-paper px-2.5 py-1 text-[10px] capitalize"
                  >
                    {labelize(value)} <X size={10} />
                  </button>
                ))
              )}
              {['minPrice', 'maxPrice'].filter((key) => searchParams.get(key)).length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    const next = new URLSearchParams(searchParams);
                    next.delete('minPrice');
                    next.delete('maxPrice');
                    setSearchParams(next, { replace: true });
                  }}
                  className="inline-flex items-center gap-1.5 border border-ink/20 bg-paper px-2.5 py-1 text-[10px]"
                >
                  ₹{searchParams.get('minPrice') || 0}–₹{searchParams.get('maxPrice') || '∞'} <X size={10} />
                </button>
              )}
              {searchParams.get('rating') && (
                <button
                  type="button"
                  onClick={() => updateParam('rating', null)}
                  className="inline-flex items-center gap-1.5 border border-ink/20 bg-paper px-2.5 py-1 text-[10px]"
                >
                  {searchParams.get('rating')}★ & up <X size={10} />
                </button>
              )}
              <button type="button" onClick={clearAll} className="text-[10px] text-gold underline">
                Clear all
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="container-luxe grid gap-10 py-10 lg:grid-cols-[240px_1fr] lg:gap-12">
        <aside className="hidden lg:block">
          <div className="sticky top-28 max-h-[calc(100vh-8rem)] overflow-y-auto pr-3">
            <div className="mb-6 flex items-center justify-between">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em]">Refine</p>
              <span className="text-[10px] text-muted">{activeCount} active</span>
            </div>
            {filterPanel}
          </div>
        </aside>

        <div>
          {error ? (
            <ErrorState onRetry={() => setSearchParams(new URLSearchParams(searchParams), { replace: true })} />
          ) : loading ? (
            <ProductGridSkeleton count={9} />
          ) : products.length === 0 ? (
            <NoResults query={search} onClear={clearAll} />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:gap-x-6">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>

              {pagination.pages > 1 && (
                <nav className="mt-14 flex items-center justify-center gap-2" aria-label="Pagination">
                  <button
                    type="button"
                    disabled={pagination.page <= 1}
                    onClick={() => updateParam('page', pagination.page - 1)}
                    className="border border-ink/20 px-3 py-2 text-[10px] uppercase tracking-[0.12em] disabled:opacity-30"
                  >
                    Prev
                  </button>
                  {pageNumbers.map((page) => (
                    <button
                      key={page}
                      type="button"
                      onClick={() => updateParam('page', page)}
                      aria-current={page === pagination.page ? 'page' : undefined}
                      className={`h-9 w-9 border text-xs ${
                        page === pagination.page ? 'border-ink bg-ink text-white' : 'border-ink/20 hover:border-ink'
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                  <button
                    type="button"
                    disabled={pagination.page >= pagination.pages}
                    onClick={() => updateParam('page', pagination.page + 1)}
                    className="border border-ink/20 px-3 py-2 text-[10px] uppercase tracking-[0.12em] disabled:opacity-30"
                  >
                    Next
                  </button>
                </nav>
              )}
            </>
          )}
        </div>
      </div>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close filters"
            className="absolute inset-0 bg-ink/40"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="absolute inset-y-0 right-0 flex w-[88%] max-w-sm flex-col bg-paper">
            <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em]">Filters</p>
              <button type="button" onClick={() => setDrawerOpen(false)} aria-label="Close filters">
                <X size={20} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-6">{filterPanel}</div>
            <div className="border-t border-ink/10 p-4">
              <button type="button" onClick={() => setDrawerOpen(false)} className="btn-primary w-full">
                Show {pagination.total} pieces
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function FilterGroup({ title, children, collapsed = false }) {
  const [open, setOpen] = useState(!collapsed);
  return (
    <div className="border-b border-ink/10 pb-5">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full items-center justify-between text-left text-[10px] font-semibold uppercase tracking-[0.16em]"
      >
        {title}
        <ChevronDown size={13} className={`transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <div className="mt-3 space-y-1">{children}</div>}
    </div>
  );
}

function CheckRow({ label, hint, checked, onChange }) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 py-1 text-[12px] text-ink/80 hover:text-ink">
      <input type="checkbox" checked={checked} onChange={onChange} className="h-3.5 w-3.5 accent-ink" />
      <span className="flex-1">{label}</span>
      {hint && <span className="text-[10px] text-muted">{hint}</span>}
    </label>
  );
}
