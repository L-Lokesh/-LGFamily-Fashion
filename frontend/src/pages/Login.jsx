import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import SmartImage from '../components/SmartImage';
import { apiErrorMessage } from '../lib/api';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    try {
      const user = await login(form);
      const from = location.state?.from;
      if (from) navigate(from, { replace: true });
      else if (user.role === 'admin') navigate('/admin', { replace: true });
      else navigate('/account', { replace: true });
    } catch (error) {
      toast.error(apiErrorMessage(error, 'Email or password is incorrect'));
    } finally {
      setSubmitting(false);
    }
  }

  function fillDemo(kind) {
    if (kind === 'admin') setForm({ email: 'admin@generationswear.in', password: 'Admin@12345' });
    else setForm({ email: 'priya.sharma@example.com', password: 'Customer@123' });
  }

  return (
    <div className="grid min-h-[calc(100vh-7rem)] lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-cream lg:block">
        <SmartImage src="/seed/women-4.jpg" alt="Generations Wear editorial" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-12 text-white">
          <p className="eyebrow text-white/70">One family. Every generation.</p>
          <h2 className="mt-3 max-w-md font-serif text-4xl leading-tight">
            Welcome back to the family wardrobe.
          </h2>
          <p className="mt-4 max-w-sm text-sm leading-6 text-white/60">
            Save your addresses, track orders and keep the pieces you love in one place.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center px-5 py-14 sm:px-10">
        <div className="w-full max-w-md">
          <p className="eyebrow">Welcome back</p>
          <h1 className="mt-3 font-serif text-4xl sm:text-5xl">Sign in</h1>
          <p className="mt-3 text-sm text-muted">
            New here?{' '}
            <Link to="/register" className="text-ink underline decoration-gold underline-offset-4 hover:text-gold">
              Create an account
            </Link>
          </p>

          <form onSubmit={onSubmit} className="mt-8 space-y-5">
            <div>
              <label htmlFor="email" className="label">Email address</label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
                className="field"
                placeholder="you@example.com"
              />
            </div>
            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="label">Password</label>
                <Link to="/contact" className="mb-2 text-[10px] text-muted hover:text-gold">Forgot password?</Link>
              </div>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={form.password}
                  onChange={(event) => setForm({ ...form, password: event.target.value })}
                  className="field pr-11"
                  placeholder="Your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-muted"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={submitting} className="btn-primary w-full">
              <Lock size={13} /> {submitting ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <div className="mt-8 border border-ink/10 bg-cream/60 p-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">Demo accounts</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" onClick={() => fillDemo('customer')} className="border border-ink/20 bg-paper px-3 py-2 text-[10px] hover:border-ink">
                Fill customer login
              </button>
              <button type="button" onClick={() => fillDemo('admin')} className="border border-ink/20 bg-paper px-3 py-2 text-[10px] hover:border-ink">
                Fill admin login
              </button>
            </div>
            <p className="mt-3 text-[10px] leading-5 text-muted">
              Customer: priya.sharma@example.com / Customer@123
              <br />
              Admin: admin@generationswear.in / Admin@12345
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
