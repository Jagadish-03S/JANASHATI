import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Lock, Mail, AlertCircle, ArrowRight, ShieldCheck, User, Users, HeartHandshake, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = (location.state as any)?.from?.pathname || '/dashboard';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const user = await login(email, password);
      if (user.role === 'ADMIN') {
        navigate('/admin');
      } else {
        navigate(from, { replace: true });
      }
    } catch (err: any) {
      setError(err.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-10 px-4 sm:px-6 lg:px-8 pb-20 md:pb-10">
      <div className="max-w-md w-full space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-janasathi-navy flex items-center justify-center text-white font-extrabold text-2xl mx-auto shadow-md">
            ಜ
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-janasathi-navy tracking-tight">
            Sign in to JANASATHI
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Access citizen assistance, report issues, and view submitted requests.
          </p>
        </div>

        {/* Demo Accounts Card for Quick Testing */}
        <div className="bg-slate-100/90 p-4 rounded-2xl border border-slate-200/90 text-xs space-y-2 shadow-subtle">
          <div className="font-bold text-slate-700 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-janasathi-teal" />
            <span>Quick Demo Credentials (One-Click Fill):</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleQuickLogin('citizen@janasathi.in', 'Citizen@123')}
              className="py-2 px-2.5 bg-white rounded-xl border border-slate-200 text-left hover:border-janasathi-teal transition-all flex items-center gap-2 shadow-subtle hover:scale-[1.02]"
            >
              <User className="w-4 h-4 text-janasathi-navy shrink-0" />
              <div className="truncate">
                <div className="font-bold text-slate-800 text-[11px]">Citizen</div>
                <div className="text-[10px] text-slate-500 truncate">Ramesh Patil</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleQuickLogin('admin@janasathi.in', 'Admin@123')}
              className="py-2 px-2.5 bg-white rounded-xl border border-slate-200 text-left hover:border-janasathi-orange transition-all flex items-center gap-2 shadow-subtle hover:scale-[1.02]"
            >
              <ShieldCheck className="w-4 h-4 text-janasathi-orange shrink-0" />
              <div className="truncate">
                <div className="font-bold text-slate-800 text-[11px]">Administrator</div>
                <div className="text-[10px] text-slate-500 truncate">Dr. Anand Rao</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleQuickLogin('volunteer@janasathi.in', 'Volunteer@123')}
              className="py-2 px-2.5 bg-white rounded-xl border border-slate-200 text-left hover:border-purple-500 transition-all flex items-center gap-2 shadow-subtle hover:scale-[1.02]"
            >
              <HeartHandshake className="w-4 h-4 text-purple-600 shrink-0" />
              <div className="truncate">
                <div className="font-bold text-slate-800 text-[11px]">Volunteer</div>
                <div className="text-[10px] text-slate-500 truncate">Pooja Kulkarni</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleQuickLogin('ngo@janasathi.in', 'Ngo@123')}
              className="py-2 px-2.5 bg-white rounded-xl border border-slate-200 text-left hover:border-emerald-500 transition-all flex items-center gap-2 shadow-subtle hover:scale-[1.02]"
            >
              <Users className="w-4 h-4 text-emerald-600 shrink-0" />
              <div className="truncate">
                <div className="font-bold text-slate-800 text-[11px]">Verified NGO</div>
                <div className="text-[10px] text-slate-500 truncate">Hasiru Trust</div>
              </div>
            </button>
          </div>
        </div>

        {/* Login Form */}
        <div className="bg-white py-8 px-6 sm:px-8 rounded-3xl shadow-card border border-slate-200/90">
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl flex items-center space-x-2 text-xs text-red-700 animate-in fade-in duration-150">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-10 pr-3 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-janasathi-teal focus:bg-white transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label htmlFor="login-password" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs text-janasathi-teal hover:underline font-semibold"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-janasathi-teal focus:bg-white transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl font-bold text-white bg-janasathi-navy hover:bg-janasathi-navy-light shadow-md transition-all disabled:opacity-50 flex items-center justify-center space-x-2 focus-visible:ring-2 focus-visible:ring-janasathi-orange mt-2"
            >
              {loading ? (
                <span>Signing in...</span>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-slate-100 text-center text-xs text-slate-600">
            Don't have an account yet?{' '}
            <Link to="/register" className="font-bold text-janasathi-teal hover:underline">
              Create an account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
