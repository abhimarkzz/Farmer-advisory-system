import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Eye, EyeOff, Leaf, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';

const ROLES = [
  { value: 'FARMER', label: '🌾 Farmer', desc: 'Get crop advice & market prices' },
  { value: 'EXPERT', label: '🔬 Expert', desc: 'Post advisories for farmers' },
];

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    phone: '',
    role: 'FARMER',
  });
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);

  const handle = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(form);
      toast.success('Account created! Welcome to KisanSathi 🌱');
      navigate('/dashboard');
    } catch (err) {
      const errs = err.response?.data?.validationErrors;
      if (errs) {
        Object.values(errs).forEach((msg) => toast.error(msg));
      } else {
        toast.error(err.response?.data?.message || 'Registration failed');
      }
    } finally {
      setLoading(false);
    }
  };

  const pwdChecks = {
    length: form.password.length >= 8,
    uppercase: /[A-Z]/.test(form.password),
    digit: /[0-9]/.test(form.password),
  };
  const pwdValid = Object.values(pwdChecks).every(Boolean);

  return (
    <div className="min-h-screen auth-bg flex">
      {/* Left decorative panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-forest-800 relative overflow-hidden flex-col justify-between p-12">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-forest-700/40 rounded-full" />
        <div className="absolute -bottom-12 -left-16 w-72 h-72 bg-amber-500/10 rounded-full" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 bg-amber-400 rounded-xl flex items-center justify-center">
            <Leaf size={20} className="text-forest-900" />
          </div>
          <span className="font-display text-white text-xl font-semibold">KisanSathi</span>
        </div>

        <div className="relative z-10 space-y-6">
          <h2 className="font-display text-4xl text-white leading-tight">
            Join thousands of
            <br />
            smart farmers
          </h2>

          {[
            { icon: '🌦️', text: 'Real-time weather & crop alerts' },
            { icon: '📊', text: 'Live mandi prices from 50+ markets' },
            { icon: '🤝', text: 'Expert advice for your crops' },
            { icon: '🗺️', text: 'Region-specific recommendations' },
          ].map(({ icon, text }) => (
            <div key={text} className="flex items-center gap-3">
              <span className="text-xl">{icon}</span>
              <p className="font-body text-forest-200 text-sm">{text}</p>
            </div>
          ))}
        </div>

        <p className="relative z-10 font-body text-forest-400 text-xs">
          © 2025 KisanSathi · Free for farmers
        </p>
      </div>

      {/* Right: Form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 overflow-y-auto">
        <div className="w-full max-w-sm animate-fade-in">
          <div className="flex items-center gap-3 mb-8 lg:hidden">
            <div className="w-9 h-9 bg-forest-600 rounded-xl flex items-center justify-center">
              <Leaf size={18} className="text-white" />
            </div>
            <span className="font-display text-earth-900 text-xl font-semibold">KisanSathi</span>
          </div>

          <h1 className="font-display text-3xl text-earth-900 mb-1">Create account</h1>
          <p className="font-body text-earth-400 text-sm mb-6">
            Join the farmer advisory community
          </p>

          <form onSubmit={submit} className="space-y-4">
            {/* Role selector */}
            <div className="grid grid-cols-2 gap-3 mb-2">
              {ROLES.map((r) => (
                <button
                  key={r.value}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, role: r.value }))}
                  className={`p-3 rounded-xl border text-left transition-all duration-150 ${
                    form.role === r.value
                      ? 'border-forest-500 bg-forest-50 ring-1 ring-forest-400'
                      : 'border-earth-200 bg-white hover:border-earth-300'
                  }`}
                >
                  <p className="font-body text-sm font-medium text-earth-800">{r.label}</p>
                  <p className="font-body text-xs text-earth-400 mt-0.5 leading-tight">{r.desc}</p>
                </button>
              ))}
            </div>

            <div>
              <label className="block font-body text-xs font-medium text-earth-600 mb-1.5">
                Full Name
              </label>
              <input
                name="fullName"
                value={form.fullName}
                onChange={handle}
                required
                placeholder="Ravi Kumar"
                className="input-field"
              />
            </div>

            <div>
              <label className="block font-body text-xs font-medium text-earth-600 mb-1.5">
                Email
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
                Mobile Number
              </label>
              <input
                name="phone"
                value={form.phone}
                onChange={handle}
                placeholder="9876543210"
                pattern="[6-9]\d{9}"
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
                  placeholder="Min. 8 characters"
                  className="input-field pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-earth-400 hover:text-earth-600"
                >
                  {show ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {/* Password strength */}
              {form.password && (
                <div className="mt-2 space-y-1">
                  {[
                    { key: 'length', label: 'At least 8 characters' },
                    { key: 'uppercase', label: 'One uppercase letter' },
                    { key: 'digit', label: 'One number' },
                  ].map(({ key, label }) => (
                    <div key={key} className="flex items-center gap-2">
                      <CheckCircle2
                        size={12}
                        className={pwdChecks[key] ? 'text-forest-500' : 'text-earth-300'}
                      />
                      <span
                        className={`font-body text-xs ${pwdChecks[key] ? 'text-forest-600' : 'text-earth-400'}`}
                      >
                        {label}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button type="submit" disabled={loading || !pwdValid} className="btn-primary mt-2">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Creating account…
                </span>
              ) : (
                'Create Account'
              )}
            </button>
          </form>

          <p className="mt-6 text-center font-body text-sm text-earth-500">
            Already have an account?{' '}
            <Link to="/login" className="text-forest-600 font-medium hover:text-forest-700">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
