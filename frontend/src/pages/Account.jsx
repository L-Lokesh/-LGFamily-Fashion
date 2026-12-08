import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Heart, LogOut, MapPin, Package, Pencil, Plus, Trash2, User } from 'lucide-react';
import api, { apiErrorMessage } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { formatDate } from '../lib/format';

const blankAddress = {
  fullName: '',
  phone: '',
  line1: '',
  line2: '',
  city: '',
  state: '',
  pincode: '',
  country: 'India',
  isDefault: false,
};

export default function Account() {
  const { user, updateProfile, logout } = useAuth();
  const { count } = useWishlist();
  const [profile, setProfile] = useState({ name: user?.name || '', email: user?.email || '', phone: user?.phone || '' });
  const [savingProfile, setSavingProfile] = useState(false);
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [savingPassword, setSavingPassword] = useState(false);
  const [addresses, setAddresses] = useState([]);
  const [addressForm, setAddressForm] = useState(blankAddress);
  const [editingId, setEditingId] = useState(null);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [savingAddress, setSavingAddress] = useState(false);

  function loadAddresses() {
    api
      .get('/auth/addresses')
      .then(({ data }) => setAddresses(data.addresses))
      .catch(() => {});
  }

  useEffect(() => {
    loadAddresses();
  }, []);

  async function saveProfile(event) {
    event.preventDefault();
    setSavingProfile(true);
    try {
      await updateProfile(profile);
    } finally {
      setSavingProfile(false);
    }
  }

  async function changePassword(event) {
    event.preventDefault();
    setSavingPassword(true);
    try {
      await api.patch('/auth/password', passwords);
      toast.success('Password changed successfully');
      setPasswords({ currentPassword: '', newPassword: '' });
    } catch (error) {
      toast.error(apiErrorMessage(error));
    } finally {
      setSavingPassword(false);
    }
  }

  function startEdit(address) {
    setEditingId(address._id);
    setAddressForm({ ...blankAddress, ...address });
    setShowAddressForm(true);
  }

  function startNew() {
    setEditingId(null);
    setAddressForm({ ...blankAddress, fullName: user?.name || '', isDefault: addresses.length === 0 });
    setShowAddressForm(true);
  }

  async function saveAddress(event) {
    event.preventDefault();
    setSavingAddress(true);
    try {
      if (editingId) await api.patch(`/auth/addresses/${editingId}`, addressForm);
      else await api.post('/auth/addresses', addressForm);
      toast.success(editingId ? 'Address updated' : 'Address added');
      setShowAddressForm(false);
      setEditingId(null);
      setAddressForm(blankAddress);
      loadAddresses();
    } catch (error) {
      toast.error(apiErrorMessage(error));
    } finally {
      setSavingAddress(false);
    }
  }

  async function removeAddress(id) {
    if (!window.confirm('Remove this address?')) return;
    try {
      await api.delete(`/auth/addresses/${id}`);
      toast.success('Address removed');
      loadAddresses();
    } catch (error) {
      toast.error(apiErrorMessage(error));
    }
  }

  return (
    <div className="container-luxe py-10 lg:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink/10 pb-6">
        <div>
          <p className="eyebrow">My account</p>
          <h1 className="mt-2 font-serif text-4xl sm:text-5xl">Hello, {user?.name?.split(' ')[0]}</h1>
          <p className="mt-2 text-xs text-muted">Member since {formatDate(user?.createdAt)}</p>
        </div>
        <button type="button" onClick={logout} className="btn-outline py-2.5 text-[10px]">
          <LogOut size={13} /> Sign out
        </button>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <Link to="/orders" className="group border border-ink/10 bg-cream/60 p-5 transition hover:border-ink/30">
          <Package size={20} className="text-gold" />
          <p className="mt-4 font-serif text-xl">My orders</p>
          <p className="mt-1 text-[11px] text-muted">Track deliveries and reorder favourites</p>
        </Link>
        <Link to="/wishlist" className="group border border-ink/10 bg-cream/60 p-5 transition hover:border-ink/30">
          <Heart size={20} className="text-gold" />
          <p className="mt-4 font-serif text-xl">Wishlist</p>
          <p className="mt-1 text-[11px] text-muted">{count} saved {count === 1 ? 'piece' : 'pieces'}</p>
        </Link>
        <Link to="/contact" className="group border border-ink/10 bg-cream/60 p-5 transition hover:border-ink/30">
          <MapPin size={20} className="text-gold" />
          <p className="mt-4 font-serif text-xl">Need help?</p>
          <p className="mt-1 text-[11px] text-muted">Sizing, delivery or a return</p>
        </Link>
      </div>

      <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_1.2fr]">
        <div className="space-y-10">
          <section>
            <div className="flex items-center gap-2">
              <User size={17} className="text-gold" />
              <h2 className="font-serif text-2xl">Personal details</h2>
            </div>
            <form onSubmit={saveProfile} className="mt-5 space-y-4">
              <div>
                <label htmlFor="account-name" className="label">Full name</label>
                <input id="account-name" value={profile.name} onChange={(event) => setProfile({ ...profile, name: event.target.value })} className="field" required />
              </div>
              <div>
                <label htmlFor="account-email" className="label">Email address</label>
                <input id="account-email" type="email" value={profile.email} onChange={(event) => setProfile({ ...profile, email: event.target.value })} className="field" required />
              </div>
              <div>
                <label htmlFor="account-phone" className="label">Mobile number</label>
                <input id="account-phone" value={profile.phone} onChange={(event) => setProfile({ ...profile, phone: event.target.value })} className="field" placeholder="10-digit mobile" />
              </div>
              <button type="submit" disabled={savingProfile} className="btn-primary">
                {savingProfile ? 'Saving…' : 'Save changes'}
              </button>
            </form>
          </section>

          <section>
            <h2 className="font-serif text-2xl">Change password</h2>
            <form onSubmit={changePassword} className="mt-5 space-y-4">
              <div>
                <label htmlFor="current-password" className="label">Current password</label>
                <input id="current-password" type="password" required value={passwords.currentPassword} onChange={(event) => setPasswords({ ...passwords, currentPassword: event.target.value })} className="field" />
              </div>
              <div>
                <label htmlFor="new-password" className="label">New password</label>
                <input id="new-password" type="password" required minLength={8} value={passwords.newPassword} onChange={(event) => setPasswords({ ...passwords, newPassword: event.target.value })} className="field" />
              </div>
              <button type="submit" disabled={savingPassword} className="btn-outline">
                {savingPassword ? 'Updating…' : 'Update password'}
              </button>
            </form>
          </section>
        </div>

        <section>
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-serif text-2xl">Saved addresses</h2>
            {!showAddressForm && (
              <button type="button" onClick={startNew} className="btn-ghost text-[10px]">
                <Plus size={12} /> Add address
              </button>
            )}
          </div>

          <div className="mt-5 space-y-3">
            {addresses.length === 0 && !showAddressForm && (
              <p className="border border-dashed border-ink/15 p-6 text-sm text-muted">
                No saved addresses yet. Add one to make checkout faster.
              </p>
            )}
            {addresses.map((address) => (
              <div key={address._id} className="flex items-start gap-3 border border-ink/10 p-4">
                <div className="flex-1 text-[13px] leading-6">
                  <p className="font-medium">
                    {address.fullName}
                    {address.isDefault && <span className="ml-2 text-[9px] uppercase tracking-wide text-gold">Default</span>}
                  </p>
                  <p className="text-muted">
                    {address.line1}{address.line2 ? `, ${address.line2}` : ''}, {address.city}, {address.state} — {address.pincode}
                  </p>
                  <p className="text-muted">Phone: {address.phone}</p>
                </div>
                <div className="flex gap-1">
                  <button type="button" onClick={() => startEdit(address)} aria-label="Edit address" className="p-1.5 text-muted hover:text-ink">
                    <Pencil size={14} />
                  </button>
                  <button type="button" onClick={() => removeAddress(address._id)} aria-label="Delete address" className="p-1.5 text-muted hover:text-[#8A3B36]">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {showAddressForm && (
            <form onSubmit={saveAddress} className="mt-5 border border-ink/15 bg-cream/50 p-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em]">{editingId ? 'Edit address' : 'New address'}</p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="addr-name" className="label">Recipient name</label>
                  <input id="addr-name" required value={addressForm.fullName} onChange={(event) => setAddressForm({ ...addressForm, fullName: event.target.value })} className="field" />
                </div>
                <div>
                  <label htmlFor="addr-phone" className="label">Mobile</label>
                  <input id="addr-phone" required pattern="[6-9][0-9]{9}" title="10-digit Indian mobile number" value={addressForm.phone} onChange={(event) => setAddressForm({ ...addressForm, phone: event.target.value })} className="field" />
                </div>
                <div>
                  <label htmlFor="addr-pin" className="label">PIN code</label>
                  <input id="addr-pin" required pattern="[0-9]{6}" value={addressForm.pincode} onChange={(event) => setAddressForm({ ...addressForm, pincode: event.target.value })} className="field" />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="addr-line1" className="label">Address line 1</label>
                  <input id="addr-line1" required value={addressForm.line1} onChange={(event) => setAddressForm({ ...addressForm, line1: event.target.value })} className="field" />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="addr-line2" className="label">Address line 2</label>
                  <input id="addr-line2" value={addressForm.line2} onChange={(event) => setAddressForm({ ...addressForm, line2: event.target.value })} className="field" />
                </div>
                <div>
                  <label htmlFor="addr-city" className="label">City</label>
                  <input id="addr-city" required value={addressForm.city} onChange={(event) => setAddressForm({ ...addressForm, city: event.target.value })} className="field" />
                </div>
                <div>
                  <label htmlFor="addr-state" className="label">State</label>
                  <input id="addr-state" required value={addressForm.state} onChange={(event) => setAddressForm({ ...addressForm, state: event.target.value })} className="field" />
                </div>
                <label className="flex items-center gap-2 text-[12px] sm:col-span-2">
                  <input type="checkbox" checked={addressForm.isDefault} onChange={(event) => setAddressForm({ ...addressForm, isDefault: event.target.checked })} className="accent-ink" />
                  Make this my default address
                </label>
              </div>
              <div className="mt-5 flex gap-3">
                <button type="submit" disabled={savingAddress} className="btn-primary py-2.5">
                  {savingAddress ? 'Saving…' : 'Save address'}
                </button>
                <button type="button" onClick={() => { setShowAddressForm(false); setEditingId(null); }} className="btn-outline py-2.5">
                  Cancel
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
