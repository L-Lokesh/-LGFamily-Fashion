import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, ImagePlus, Plus, Save, Trash2, Upload } from 'lucide-react';
import api, { apiErrorMessage } from '../../lib/api';
import { AGE_GROUPS, GENDERS, labelize } from '../../lib/format';
import SmartImage from '../../components/SmartImage';

const blankVariant = () => ({
  size: '',
  color: '',
  colorHex: '#1C1C1C',
  sku: '',
  stock: 0,
  priceOverride: '',
  isActive: true,
});

const blankProduct = {
  name: '',
  brand: 'Generations Wear',
  description: '',
  category: '',
  ageGroup: 'adults',
  gender: 'unisex',
  fabric: '',
  fit: 'Regular',
  occasion: 'Everyday',
  season: 'All Season',
  careInstructions: 'Gentle machine wash. Do not bleach.',
  mrp: '',
  price: '',
  images: [],
  collections: [],
  tags: [],
  isNewArrival: false,
  isTrending: false,
  isBestSeller: false,
  variants: [blankVariant()],
};

const FITS = ['Regular', 'Relaxed', 'Slim', 'Oversized', 'Straight', 'A-Line', 'Free Size'];
const OCCASIONS = ['Everyday', 'Work', 'Festive', 'Wedding', 'Party', 'Lounge', 'School'];
const SEASONS = ['All Season', 'Summer', 'Winter', 'Monsoon'];
const COLLECTIONS = ['everyday-essentials', 'office-formal', 'traditional-ethnic', 'wedding-celebration', 'family-matching', 'comfort'];

export default function AdminProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const editing = Boolean(id);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(blankProduct);
  const [tagsText, setTagsText] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(editing);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [stockModal, setStockModal] = useState(false);

  useEffect(() => {
    api
      .get('/admin/categories')
      .then(({ data }) => {
        setCategories(data.categories);
        setForm((current) =>
          current.category
            ? current
            : { ...current, category: data.categories.find((category) => category.group === 'main')?._id || '' }
        );
      })
      .catch((error) => toast.error(apiErrorMessage(error)));
  }, []);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    api
      .get(`/admin/products/${id}`)
      .then(({ data }) => {
        const product = data.product;
        setForm({
          ...blankProduct,
          ...product,
          category: product.category?._id || product.category || '',
          collections: product.collections || [],
          tags: product.tags || [],
          variants: product.variants?.length ? product.variants : [blankVariant()],
        });
        setTagsText((product.tags || []).join(', '));
      })
      .catch((error) => {
        toast.error(apiErrorMessage(error));
        navigate('/admin/products');
      })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const mainCategories = useMemo(
    () => categories.filter((category) => ['main', 'collection'].includes(category.group)),
    [categories]
  );

  function setField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function setVariant(index, field, value) {
    setForm((current) => ({
      ...current,
      variants: current.variants.map((variant, variantIndex) =>
        variantIndex === index ? { ...variant, [field]: value } : variant
      ),
    }));
  }

  function addVariant() {
    setForm((current) => ({ ...current, variants: [...current.variants, blankVariant()] }));
  }

  function removeVariant(index) {
    setForm((current) => ({
      ...current,
      variants: current.variants.filter((_, variantIndex) => variantIndex !== index),
    }));
  }

  function addImage(url) {
    const trimmed = String(url || '').trim();
    if (!trimmed) return;
    setForm((current) =>
      current.images.includes(trimmed) ? current : { ...current, images: [...current.images, trimmed] }
    );
    setImageUrl('');
  }

  function removeImage(url) {
    setForm((current) => ({ ...current, images: current.images.filter((image) => image !== url) }));
  }

  async function uploadFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const data = new FormData();
    data.append('image', file);
    setUploading(true);
    try {
      const response = await api.post('/admin/upload', data, { headers: { 'Content-Type': 'multipart/form-data' } });
      addImage(response.data.url);
      toast.success('Image uploaded');
    } catch (error) {
      toast.error(apiErrorMessage(error));
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  }

  async function onSubmit(event) {
    event.preventDefault();
    if (form.images.length === 0) {
      toast.error('Add at least one product image');
      return;
    }
    if (Number(form.price) > Number(form.mrp)) {
      toast.error('Selling price cannot be greater than MRP');
      return;
    }
    if (form.variants.some((variant) => !variant.size || !variant.color || !variant.sku)) {
      toast.error('Every variant needs a size, colour and SKU');
      return;
    }

    const payload = {
      ...form,
      mrp: Number(form.mrp),
      price: Number(form.price),
      tags: tagsText.split(',').map((tag) => tag.trim()).filter(Boolean),
      variants: form.variants.map((variant) => ({
        ...variant,
        stock: Number(variant.stock) || 0,
        priceOverride: variant.priceOverride === '' ? null : Number(variant.priceOverride),
      })),
    };

    setSaving(true);
    try {
      if (editing) {
        await api.patch(`/admin/products/${id}`, payload);
        toast.success('Product updated');
      } else {
        await api.post('/admin/products', payload);
        toast.success('Product created');
      }
      navigate('/admin/products');
    } catch (error) {
      toast.error(apiErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div>
        <div className="skeleton h-12 w-64" />
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <div className="skeleton h-[520px]" />
          <div className="skeleton h-[420px]" />
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 pb-5">
        <div>
          <Link to="/admin/products" className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-muted hover:text-gold">
            <ArrowLeft size={12} /> Products
          </Link>
          <h1 className="mt-1.5 font-serif text-3xl sm:text-4xl">{editing ? 'Edit product' : 'New product'}</h1>
        </div>
        <div className="flex gap-2">
          {editing && (
            <Link to={`/product/${form.slug}`} target="_blank" className="btn-outline py-2.5 text-[10px]">
              View on store
            </Link>
          )}
          <button type="button" onClick={() => setStockModal((value) => !value)} className="btn-outline py-2.5 text-[10px] lg:hidden">
            Variants
          </button>
        </div>
      </div>

      <form onSubmit={onSubmit} className="mt-6 grid gap-6 lg:grid-cols-[1.55fr_1fr]">
        <div className="space-y-6">
          <section className="border border-ink/10 bg-paper p-5">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em]">Basics</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="p-name" className="label">Product name</label>
                <input id="p-name" required value={form.name} onChange={(event) => setField('name', event.target.value)} className="field" />
              </div>
              <div>
                <label htmlFor="p-brand" className="label">Brand</label>
                <input id="p-brand" required value={form.brand} onChange={(event) => setField('brand', event.target.value)} className="field" />
              </div>
              <div>
                <label htmlFor="p-category" className="label">Category</label>
                <select id="p-category" required value={form.category} onChange={(event) => setField('category', event.target.value)} className="field">
                  <option value="">Choose a category</option>
                  {mainCategories.map((category) => (
                    <option key={category._id} value={category._id}>{category.name} ({category.group})</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="p-age" className="label">Age group</label>
                <select id="p-age" value={form.ageGroup} onChange={(event) => setField('ageGroup', event.target.value)} className="field">
                  {AGE_GROUPS.map((group) => (
                    <option key={group.value} value={group.value}>{group.full}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="p-gender" className="label">Wearer</label>
                <select id="p-gender" value={form.gender} onChange={(event) => setField('gender', event.target.value)} className="field">
                  {GENDERS.map((gender) => (
                    <option key={gender.value} value={gender.value}>{gender.label}</option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="p-description" className="label">Description</label>
                <textarea
                  id="p-description"
                  required
                  rows={5}
                  value={form.description}
                  onChange={(event) => setField('description', event.target.value)}
                  className="field resize-none"
                  placeholder="Fabric, fit, feel and styling notes."
                />
              </div>
            </div>
          </section>

          <section className="border border-ink/10 bg-paper p-5">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em]">Fabric & details</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="p-fabric" className="label">Fabric</label>
                <input id="p-fabric" required value={form.fabric} onChange={(event) => setField('fabric', event.target.value)} className="field" placeholder="100% Cotton" />
              </div>
              <div>
                <label htmlFor="p-fit" className="label">Fit</label>
                <select id="p-fit" value={form.fit} onChange={(event) => setField('fit', event.target.value)} className="field">
                  {FITS.map((fit) => <option key={fit} value={fit}>{fit}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="p-occasion" className="label">Occasion</label>
                <select id="p-occasion" value={form.occasion} onChange={(event) => setField('occasion', event.target.value)} className="field">
                  {OCCASIONS.map((occasion) => <option key={occasion} value={occasion}>{occasion}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="p-season" className="label">Season</label>
                <select id="p-season" value={form.season} onChange={(event) => setField('season', event.target.value)} className="field">
                  {SEASONS.map((season) => <option key={season} value={season}>{season}</option>)}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="p-care" className="label">Care instructions</label>
                <input id="p-care" value={form.careInstructions} onChange={(event) => setField('careInstructions', event.target.value)} className="field" />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="p-tags" className="label">Tags (comma separated)</label>
                <input id="p-tags" value={tagsText} onChange={(event) => setTagsText(event.target.value)} className="field" placeholder="cotton, breathable, everyday" />
              </div>
            </div>
          </section>

          <section className="border border-ink/10 bg-paper p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em]">Pricing</h2>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="p-mrp" className="label">MRP (₹)</label>
                <input id="p-mrp" type="number" min="1" required value={form.mrp} onChange={(event) => setField('mrp', event.target.value)} className="field" />
              </div>
              <div>
                <label htmlFor="p-price" className="label">Selling price (₹)</label>
                <input id="p-price" type="number" min="1" required value={form.price} onChange={(event) => setField('price', event.target.value)} className="field" />
              </div>
              <div>
                <p className="label">Discount</p>
                <div className="flex h-[46px] items-center border border-ink/10 bg-cream px-4 text-sm">
                  {Number(form.mrp) > 0 && Number(form.price) > 0
                    ? `${Math.max(0, Math.round(((Number(form.mrp) - Number(form.price)) / Number(form.mrp)) * 100))}% off`
                    : '—'}
                </div>
              </div>
            </div>
          </section>

          <section className="border border-ink/10 bg-paper p-5">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em]">Images</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {form.images.map((image) => (
                <div key={image} className="relative w-24">
                  <SmartImage src={image} alt="" className="aspect-[3/4] w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeImage(image)}
                    aria-label="Remove image"
                    className="absolute -right-1.5 -top-1.5 grid h-6 w-6 place-items-center rounded-full bg-ink text-white"
                  >
                    <Trash2 size={11} />
                  </button>
                </div>
              ))}
              <label className="grid aspect-[3/4] w-24 cursor-pointer place-items-center border border-dashed border-ink/25 bg-cream text-center text-[9px] uppercase tracking-wide text-muted hover:border-gold">
                <span>
                  <Upload size={16} className="mx-auto text-gold" />
                  <span className="mt-1 block">{uploading ? 'Uploading…' : 'Upload'}</span>
                </span>
                <input type="file" accept="image/*" onChange={uploadFile} className="hidden" disabled={uploading} />
              </label>
            </div>
            <div className="mt-4 flex gap-2">
              <input
                value={imageUrl}
                onChange={(event) => setImageUrl(event.target.value)}
                placeholder="/seed/women-1.jpg or https://…"
                className="field flex-1"
                aria-label="Image URL"
              />
              <button type="button" onClick={() => addImage(imageUrl)} className="btn-outline px-4 py-2.5 text-[10px]">
                <ImagePlus size={13} /> Add
              </button>
            </div>
            <p className="mt-2 text-[10px] text-muted">Uploads are stored locally under /uploads. The first image is used on cards.</p>
          </section>

          <section className="border border-ink/10 bg-paper p-5">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em]">Collections & flags</h2>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {COLLECTIONS.map((collection) => (
                <label key={collection} className="flex items-center gap-2 text-[12px]">
                  <input
                    type="checkbox"
                    checked={form.collections.includes(collection)}
                    onChange={(event) =>
                      setField(
                        'collections',
                        event.target.checked
                          ? [...form.collections, collection]
                          : form.collections.filter((item) => item !== collection)
                      )
                    }
                    className="accent-ink"
                  />
                  {labelize(collection)}
                </label>
              ))}
            </div>
            <div className="mt-5 flex flex-wrap gap-5 border-t border-ink/10 pt-4">
              {[
                ['isNewArrival', 'New arrival'],
                ['isTrending', 'Trending'],
                ['isBestSeller', 'Best seller'],
              ].map(([field, label]) => (
                <label key={field} className="flex items-center gap-2 text-[12px]">
                  <input type="checkbox" checked={form[field]} onChange={(event) => setField(field, event.target.checked)} className="accent-ink" />
                  {label}
                </label>
              ))}
            </div>
          </section>
        </div>

        <div className={`space-y-6 ${stockModal ? '' : 'hidden lg:block'}`}>
          <section className="border border-ink/10 bg-paper p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em]">Variants & stock</h2>
              <button type="button" onClick={addVariant} className="btn-ghost text-[10px]">
                <Plus size={12} /> Add
              </button>
            </div>
            <p className="mt-1 text-[10px] leading-4 text-muted">
              Every size and colour combination needs a unique SKU. Stock is checked again at checkout.
            </p>
            <div className="mt-4 space-y-4">
              {form.variants.map((variant, index) => (
                <div key={variant._id || index} className="border border-ink/10 p-3">
                  <div className="flex items-center justify-between">
                    <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-muted">Variant {index + 1}</p>
                    {form.variants.length > 1 && (
                      <button type="button" onClick={() => removeVariant(index)} className="p-1 text-muted hover:text-[#8A3B36]" aria-label="Remove variant">
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <input
                      value={variant.size}
                      onChange={(event) => setVariant(index, 'size', event.target.value)}
                      placeholder="Size e.g. M"
                      className="field px-2 py-2 text-[12px]"
                      aria-label={`Variant ${index + 1} size`}
                      required
                    />
                    <input
                      value={variant.color}
                      onChange={(event) => setVariant(index, 'color', event.target.value)}
                      placeholder="Colour e.g. Navy"
                      className="field px-2 py-2 text-[12px]"
                      aria-label={`Variant ${index + 1} colour`}
                      required
                    />
                    <input
                      value={variant.sku}
                      onChange={(event) => setVariant(index, 'sku', event.target.value.toUpperCase())}
                      placeholder="SKU"
                      className="field col-span-2 px-2 py-2 font-mono text-[11px]"
                      aria-label={`Variant ${index + 1} SKU`}
                      required
                    />
                    <input
                      type="number"
                      min="0"
                      value={variant.stock}
                      onChange={(event) => setVariant(index, 'stock', event.target.value)}
                      placeholder="Stock"
                      className="field px-2 py-2 text-[12px]"
                      aria-label={`Variant ${index + 1} stock`}
                    />
                    <input
                      type="number"
                      min="0"
                      value={variant.priceOverride ?? ''}
                      onChange={(event) => setVariant(index, 'priceOverride', event.target.value)}
                      placeholder="Price override"
                      className="field px-2 py-2 text-[12px]"
                      aria-label={`Variant ${index + 1} price override`}
                    />
                    <div className="col-span-2 flex items-center gap-2">
                      <input
                        type="color"
                        value={variant.colorHex || '#1C1C1C'}
                        onChange={(event) => setVariant(index, 'colorHex', event.target.value)}
                        className="h-8 w-8 border border-ink/10 bg-paper"
                        aria-label={`Variant ${index + 1} colour swatch`}
                      />
                      <label className="flex items-center gap-1.5 text-[10px] text-muted">
                        <input
                          type="checkbox"
                          checked={variant.isActive !== false}
                          onChange={(event) => setVariant(index, 'isActive', event.target.checked)}
                          className="accent-ink"
                        />
                        Active
                      </label>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="border border-ink/10 bg-cream p-5">
            <div className="flex flex-wrap gap-2">
              <button type="submit" disabled={saving} className="btn-primary flex-1 py-3 text-[10px]">
                <Save size={13} /> {saving ? 'Saving…' : editing ? 'Save changes' : 'Create product'}
              </button>
              <Link to="/admin/products" className="btn-outline py-3 text-[10px]">Cancel</Link>
            </div>
            <p className="mt-3 text-[10px] leading-5 text-muted">
              Creating or editing a product updates the storefront immediately. Archiving keeps order history intact.
            </p>
          </section>
        </div>
      </form>
    </div>
  );
}
