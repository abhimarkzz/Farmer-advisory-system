import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Eye, EyeOff, Leaf } from 'lucide-react';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: '', password: '' });
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);

  const handle = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen auth-bg flex">
      {/* Left decorative panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-forest-800 relative overflow-hidden flex-col justify-between p-12">
        {/* Background circles */}
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-forest-700/40 rounded-full" />
        <div className="absolute -bottom-24 -right-16 w-80 h-80 bg-amber-500/10 rounded-full" />
        <div className="absolute top-1/2 left-1/3 w-48 h-48 bg-forest-600/30 rounded-full" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 bg-amber-400 rounded-xl flex items-center justify-center">
            <Leaf size={20} className="text-forest-900" />
          </div>
          <span className="font-display text-white text-xl font-semibold">KisanSathi</span>
        </div>

        <div className="relative z-10">
          <h2 className="font-display text-4xl text-white leading-tight mb-4">
            Empowering farmers
            <br />
            with smart insights
          </h2>
          <p className="font-body text-forest-200 text-base leading-relaxed max-w-sm">
            Get real-time weather alerts, crop advisories, and mandi prices — all in one place.
          </p>

          <div className="mt-10 grid grid-cols-3 gap-4">
            {[
              { label: 'Crops', value: '200+' },
              { label: 'Advisories', value: '5K+' },
              { label: 'Mandis', value: '50+' },
            ].map(({ label, value }) => (
              <div
                key={label}
                className="bg-forest-700/50 rounded-2xl p-4 border border-forest-600/30"
              >
                <p className="font-display text-2xl text-amber-400 font-semibold">{value}</p>
                <p className="font-body text-forest-300 text-xs mt-1">{label}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 font-body text-forest-400 text-xs">
          © 2025 KisanSathi. Built for Indian farmers.
        </p>
      </div>

      {/* Right: Login form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm animate-fade-in">
          {/* Mobile brand */}
          <div className="flex items-center gap-3 mb-8 lg:hidden">
            <div className="w-9 h-9 bg-forest-600 rounded-xl flex items-center justify-center">
              <Leaf size={18} className="text-white" />
            </div>
            <span className="font-display text-earth-900 text-xl font-semibold">KisanSathi</span>
          </div>

          <h1 className="font-display text-3xl text-earth-900 mb-1">Welcome back</h1>
          <p className="font-body text-earth-400 text-sm mb-8">Sign in to your account</p>

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="block font-body text-xs font-medium text-earth-600 mb-1.5">
                Email address
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handle}
                required
                placeholder="ravi@example.com"
                className="input-field"
              />
            </div>

            <div>
              <label className="block font-body text-xs font-medium text-earth-600 mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={show ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handle}
                  required
                  placeholder="••••••••"
                  className="input-field pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-earth-400 hover:text-earth-600 transition-colors"
                >
                  {show ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary mt-2">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in…
                </span>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <p className="mt-6 text-center font-body text-sm text-earth-500">
            Don't have an account?{' '}
            <Link
              to="/register"
              className="text-forest-600 font-medium hover:text-forest-700 transition-colors"
            >
              Create one
            </Link>
          </p>

          {/* Demo hint */}
          <div className="mt-8 p-3 rounded-xl bg-amber-50 border border-amber-200">
            <p className="font-body text-xs text-amber-700 font-medium mb-1">Demo credentials</p>
            <p className="font-mono text-xs text-amber-600">farmer@demo.com / Demo1234</p>
          </div>
        </div>
      </div>
    </div>
  );
}
