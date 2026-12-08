import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import api, { apiErrorMessage } from '../../lib/api';
import { AdminHeader, DataTable, EmptyRow, Modal, Panel } from '../../components/admin/AdminUI';
import SmartImage from '../../components/SmartImage';
import { groupLabel } from '../../lib/adminFormat';

const blank = { name: '', group: 'main', description: '', image: '', sortOrder: 0, isActive: true };

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(blank);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/categories');
      setCategories(data.categories);
    } catch (error) {
      toast.error(apiErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function startCreate() {
    setEditing(null);
    setForm(blank);
    setOpen(true);
  }

  function startEdit(category) {
    setEditing(category);
    setForm({
      name: category.name,
      group: category.group,
      description: category.description || '',
      image: category.image || '',
      sortOrder: category.sortOrder || 0,
      isActive: category.isActive !== false,
    });
    setOpen(true);
  }

  async function save(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, sortOrder: Number(form.sortOrder) || 0 };
      if (editing) {
        await api.patch(`/admin/categories/${editing._id}`, payload);
        toast.success('Category updated');
      } else {
        await api.post('/admin/categories', payload);
        toast.success('Category created');
      }
      setOpen(false);
      load();
    } catch (error) {
      toast.error(apiErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  async function remove(category) {
    if (!window.confirm(`Delete or hide “${category.name}”? Categories with live products are hidden instead of deleted.`)) return;
    try {
      const { data } = await api.delete(`/admin/categories/${category._id}`);
      toast.success(data.message);
      load();
    } catch (error) {
      toast.error(apiErrorMessage(error));
    }
  }

  const grouped = ['age', 'main', 'collection'];

  return (
    <div>
      <AdminHeader
        eyebrow="Taxonomy"
        title="Categories"
        description="Age groups, main categories and special collections used across navigation and filters."
      >
        <button type="button" onClick={startCreate} className="btn-primary py-2.5 text-[10px]">
          <Plus size={13} /> New category
        </button>
      </AdminHeader>

      <div className="mt-4 space-y-6">
        {grouped.map((group) => {
          const rows = categories.filter((category) => category.group === group);
          if (rows.length === 0 && loading) return null;
          return (
            <Panel key={group} title={groupLabel(group)} description={`${rows.length} categories`}>
              {loading ? (
                <div className="space-y-2 p-4">
                  {Array.from({ length: 3 }).map((_, index) => <div key={index} className="skeleton h-12" />)}
                </div>
              ) : (
                <DataTable columns={['Category', 'Slug', 'Sort', 'Status', '']}>
                  {rows.length === 0 ? (
                    <EmptyRow colSpan={5}>No categories in this group.</EmptyRow>
                  ) : (
                    rows.map((category) => (
                      <tr key={category._id} className="hover:bg-cream/60">
                        <td className="px-4 py-2.5">
                          <div className="flex items-center gap-3">
                            {category.image ? (
                              <SmartImage src={category.image} alt={category.name} className="h-10 w-10 shrink-0 object-cover" />
                            ) : (
                              <span className="grid h-10 w-10 shrink-0 place-items-center bg-cream text-[10px] text-muted">—</span>
                            )}
                            <div>
                              <p className="text-[11px] font-medium">{category.name}</p>
                              {category.description && <p className="max-w-xs truncate text-[10px] text-muted">{category.description}</p>}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-2.5 font-mono text-[10px] text-muted">{category.slug}</td>
                        <td className="px-4 py-2.5 text-[11px]">{category.sortOrder}</td>
                        <td className="px-4 py-2.5">
                          <span className={`inline-block px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.1em] ${category.isActive ? 'bg-[#E7EEE4] text-[#3F6440]' : 'bg-[#F4E3E2] text-[#8A3B36]'}`}>
                            {category.isActive ? 'Active' : 'Hidden'}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-2.5 text-right">
                          <div className="flex justify-end gap-1">
                            <button type="button" onClick={() => startEdit(category)} aria-label={`Edit ${category.name}`} className="p-1.5 text-muted hover:text-ink">
                              <Pencil size={14} />
                            </button>
                            <button type="button" onClick={() => remove(category)} aria-label={`Delete ${category.name}`} className="p-1.5 text-muted hover:text-[#8A3B36]">
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </DataTable>
              )}
            </Panel>
          );
        })}
      </div>

      <Modal open={open} title={editing ? 'Edit category' : 'New category'} onClose={() => setOpen(false)} size="max-w-lg">
        <form onSubmit={save} className="space-y-4">
          <div>
            <label htmlFor="c-name" className="label">Name</label>
            <input id="c-name" required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="field" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="c-group" className="label">Group</label>
              <select id="c-group" value={form.group} onChange={(event) => setForm({ ...form, group: event.target.value })} className="field">
                {grouped.map((group) => <option key={group} value={group}>{groupLabel(group)}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="c-sort" className="label">Sort order</label>
              <input id="c-sort" type="number" min="0" value={form.sortOrder} onChange={(event) => setForm({ ...form, sortOrder: event.target.value })} className="field" />
            </div>
          </div>
          <div>
            <label htmlFor="c-image" className="label">Image URL</label>
            <input id="c-image" value={form.image} onChange={(event) => setForm({ ...form, image: event.target.value })} className="field" placeholder="/seed/women-1.jpg" />
          </div>
          <div>
            <label htmlFor="c-description" className="label">Description</label>
            <textarea id="c-description" rows={3} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} className="field resize-none" />
          </div>
          <label className="flex items-center gap-2 text-[12px]">
            <input type="checkbox" checked={form.isActive} onChange={(event) => setForm({ ...form, isActive: event.target.checked })} className="accent-ink" />
            Visible on the storefront
          </label>
          <div className="flex gap-2 pt-1">
            <button type="submit" disabled={saving} className="btn-primary flex-1 py-2.5 text-[10px]">
              {saving ? 'Saving…' : editing ? 'Save changes' : 'Create category'}
            </button>
            <button type="button" onClick={() => setOpen(false)} className="btn-outline py-2.5 text-[10px]">Cancel</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
