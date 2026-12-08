import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import SmartImage from '../components/SmartImage';
import { useAuth } from '../context/AuthContext';
import { apiErrorMessage } from '../lib/api';

export default function Register() {
  const navigate = useNavigate();
  const location = useLocation();
  const { register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event) {
    event.preventDefault();
    if (form.password !== form.confirm) {
      toast.error('Passwords do not match');
      return;
    }
    setSubmitting(true);
    try {
      await register({ name: form.name, email: form.email, phone: form.phone || undefined, password: form.password });
      navigate(location.state?.from || '/account', { replace: true });
    } catch (error) {
      toast.error(apiErrorMessage(error, 'Could not create your account'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid min-h-[calc(100vh-7rem)] lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-cream lg:block">
        <SmartImage src="/seed/family-4.jpg" alt="A family together" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-12 text-white">
          <p className="eyebrow text-white/70">Join the family</p>
          <h2 className="mt-3 max-w-md font-serif text-4xl leading-tight">
            One account for the whole household.
          </h2>
          <p className="mt-4 max-w-sm text-sm leading-6 text-white/60">
            Faster checkout, saved addresses, order tracking and a wishlist that stays with you.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center px-5 py-14 sm:px-10">
        <div className="w-full max-w-md">
          <p className="eyebrow">Create your account</p>
          <h1 className="mt-3 font-serif text-4xl sm:text-5xl">Join Generations Wear</h1>
          <p className="mt-3 text-sm text-muted">
            Already have an account?{' '}
            <Link to="/login" className="text-ink underline decoration-gold underline-offset-4 hover:text-gold">
              Sign in
            </Link>
          </p>

          <form onSubmit={onSubmit} className="mt-8 space-y-4">
            <div>
              <label htmlFor="name" className="label">Full name</label>
              <input id="name" required minLength={2} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="field" placeholder="Your name" />
            </div>
            <div>
              <label htmlFor="email" className="label">Email address</label>
              <input id="email" type="email" autoComplete="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className="field" placeholder="you@example.com" />
            </div>
            <div>
              <label htmlFor="phone" className="label">Mobile number (optional)</label>
              <input id="phone" inputMode="numeric" pattern="[6-9][0-9]{9}" title="10-digit Indian mobile number" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} className="field" placeholder="98765 43210" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="password" className="label">Password</label>
                <input id="password" type="password" autoComplete="new-password" required minLength={8} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} className="field" placeholder="At least 8 characters" />
              </div>
              <div>
                <label htmlFor="confirm" className="label">Confirm password</label>
                <input id="confirm" type="password" autoComplete="new-password" required minLength={8} value={form.confirm} onChange={(event) => setForm({ ...form, confirm: event.target.value })} className="field" placeholder="Repeat password" />
              </div>
            </div>
            <button type="submit" disabled={submitting} className="btn-primary mt-2 w-full">
              {submitting ? 'Creating account…' : 'Create account'}
            </button>
            <p className="text-center text-[10px] leading-5 text-muted">
              By creating an account you agree to our terms of service and privacy policy.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
