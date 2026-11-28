import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Menu,
  X,
  LogOut,
  MapPin,
  HeartHandshake,
  FileText,
  AlertTriangle,
  Sparkles,
  LayoutDashboard,
  ShieldCheck,
  ChevronDown,
  Bell,
  Sun,
  Eye,
  Type,
  Phone,
  User as UserIcon,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useAccessibility } from '../contexts/AccessibilityContext';
import api from '../services/api';

export const Navbar: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);

  const { user, isAuthenticated, logout, isAdmin } = useAuth();
  const { highContrast, toggleHighContrast, fontSize, cycleFontSize } = useAccessibility();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (isAuthenticated) {
      api.get('/notifications').then((res) => {
        if (res.success) {
          setNotifications(res.notifications || []);
          setUnreadCount(res.unreadCount || 0);
        }
      }).catch(() => {});
    }
  }, [isAuthenticated, location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/');
    setProfileDropdownOpen(false);
    setMobileMenuOpen(false);
  };

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Services', path: '/services' },
    { name: 'Government Schemes', path: '/schemes' },
    { name: 'Report Issue', path: '/complaints' },
    { name: 'Community Help', path: '/community' },
    { name: 'AI Assistant', path: '/ai-chat' },
  ];

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-sm transition-colors">
      {/* Top Civic & Emergency Banner */}
      <div className="bg-janasathi-navy text-white text-xs py-1.5 px-4 select-none">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          {/* Left: Region & Official status */}
          <div className="flex items-center space-x-2.5 font-medium">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="tracking-wide">Civic Portal: Davanagere District & Karnataka</span>
          </div>

          {/* Right: Helplines & Accessibility Tools */}
          <div className="flex items-center space-x-4">
            {/* Quick dial numbers */}
            <div className="hidden md:flex items-center space-x-3 text-[11px]">
              <a
                href="tel:112"
                className="font-semibold text-janasathi-orange hover:underline flex items-center gap-1"
                title="National Emergency Helpline"
              >
                Police: 112
              </a>
              <span>•</span>
              <a
                href="tel:108"
                className="font-semibold text-emerald-300 hover:underline flex items-center gap-1"
                title="Ambulance Service"
              >
                Ambulance: 108
              </a>
              <span>•</span>
              <a
                href="tel:101"
                className="font-semibold text-red-300 hover:underline flex items-center gap-1"
                title="Fire & Rescue"
              >
                Fire: 101
              </a>
            </div>

            {/* Accessibility Controls */}
            <div className="flex items-center space-x-1.5 pl-2 border-l border-white/20">
              <button
                onClick={toggleHighContrast}
                className={`p-1 rounded-md text-[10px] font-bold flex items-center gap-1 transition-colors ${
                  highContrast ? 'bg-janasathi-orange text-slate-900' : 'bg-white/10 text-white hover:bg-white/20'
                }`}
                title="Toggle High Contrast Mode for Visually Impaired"
                aria-label="High contrast mode"
              >
                <Eye className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Contrast</span>
              </button>

              <button
                onClick={cycleFontSize}
                className="px-1.5 py-0.5 rounded-md bg-white/10 hover:bg-white/20 text-white text-[11px] font-bold transition-colors"
                title="Adjust Text Size (Normal / Large / Extra Large)"
                aria-label="Adjust font size"
              >
                {fontSize === 'normal' ? 'A' : fontSize === 'large' ? 'A+' : 'A++'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo & Tagline */}
          <Link to="/" className="flex items-center space-x-3 group focus:outline-none">
            <div className="w-10 h-10 rounded-xl bg-janasathi-navy flex items-center justify-center text-white font-bold shadow-md shadow-janasathi-navy/20 group-hover:scale-105 transition-transform duration-200">
              <span className="text-janasathi-orange text-xl font-extrabold select-none">ಜ</span>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xl font-black tracking-tight text-janasathi-navy">
                  JANASATHI
                </span>
                <span className="text-[10px] font-extrabold bg-janasathi-teal/10 text-janasathi-teal px-2 py-0.5 rounded uppercase tracking-wider">
                  Karnataka
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium hidden sm:block">
                One Platform. Countless Ways to Help.
              </p>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center space-x-1" aria-label="Main Navigation">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition-all duration-150 ${
                  isActive(link.path)
                    ? 'text-janasathi-teal bg-janasathi-teal/10 shadow-sm'
                    : 'text-slate-600 hover:text-janasathi-navy hover:bg-slate-100/80'
                }`}
              >
                {link.name}
              </Link>
            ))}
          </nav>

          {/* Desktop Right Actions: Notifications & User Profile */}
          <div className="hidden lg:flex items-center space-x-3">
            {isAuthenticated && (
              <div className="relative">
                <button
                  onClick={() => {
                    setNotificationsOpen(!notificationsOpen);
                    setProfileDropdownOpen(false);
                  }}
                  className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 hover:text-janasathi-navy relative transition-colors"
                  aria-label="View notifications"
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-4 h-4 bg-janasathi-orange text-white text-[10px] font-extrabold rounded-full flex items-center justify-center animate-pulse">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {/* Notifications Dropdown Drawer */}
                {notificationsOpen && (
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-modal border border-slate-200/90 py-2 z-50 animate-fade-in">
                    <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                        Notifications ({notifications.length})
                      </span>
                      {unreadCount > 0 && (
                        <button
                          onClick={async () => {
                            await api.patch('/notifications/read-all');
                            setUnreadCount(0);
                            setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
                          }}
                          className="text-[11px] text-janasathi-teal font-bold hover:underline"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>

                    <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                      {notifications.length === 0 ? (
                        <div className="py-8 text-center text-xs text-slate-400">
                          No notifications yet.
                        </div>
                      ) : (
                        notifications.slice(0, 5).map((n) => (
                          <div
                            key={n.id}
                            className={`p-3 text-xs space-y-1 transition-colors ${
                              n.isRead ? 'bg-white hover:bg-slate-50' : 'bg-amber-50/50'
                            }`}
                          >
                            <div className="font-bold text-slate-800 line-clamp-1">{n.title}</div>
                            <p className="text-slate-500 text-[11px] line-clamp-2 leading-relaxed">
                              {n.message}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {isAuthenticated && user ? (
              <div className="relative">
                <button
                  onClick={() => {
                    setProfileDropdownOpen(!profileDropdownOpen);
                    setNotificationsOpen(false);
                  }}
                  className="flex items-center space-x-2.5 p-1.5 pr-3.5 rounded-2xl border border-slate-200/90 hover:bg-slate-50 transition-colors shadow-subtle"
                >
                  <div className="w-8 h-8 rounded-xl bg-janasathi-navy text-white flex items-center justify-center text-xs font-bold uppercase shadow-sm">
                    {user.name.charAt(0)}
                  </div>
                  <div className="text-left text-xs">
                    <div className="font-bold text-slate-800 leading-tight">
                      {user.name.split(' ')[0]}
                    </div>
                    <div className="text-[10px] text-janasathi-teal font-extrabold uppercase tracking-wider">
                      {user.role}
                    </div>
                  </div>
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                </button>

                {/* Profile Dropdown */}
                {profileDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-60 bg-white rounded-2xl shadow-modal border border-slate-200/90 py-2 z-50 animate-fade-in">
                    <div className="px-4 py-2.5 border-b border-slate-100">
                      <p className="text-xs text-slate-400">Signed in as</p>
                      <p className="text-sm font-bold text-slate-800 truncate">{user.name}</p>
                      <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                    </div>

                    <Link
                      to="/dashboard"
                      onClick={() => setProfileDropdownOpen(false)}
                      className="flex items-center space-x-2.5 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                    >
                      <LayoutDashboard className="w-4 h-4 text-janasathi-navy" />
                      <span>Citizen Dashboard</span>
                    </Link>

                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setProfileDropdownOpen(false)}
                        className="flex items-center space-x-2.5 px-4 py-2.5 text-xs font-bold text-janasathi-orange-dark hover:bg-orange-50 transition-colors"
                      >
                        <ShieldCheck className="w-4 h-4 text-janasathi-orange" />
                        <span>Admin Console</span>
                      </Link>
                    )}

                    <div className="border-t border-slate-100 my-1"></div>

                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center space-x-2.5 px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 text-left transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  to="/login"
                  className="px-4 py-2 text-xs font-bold text-slate-700 hover:text-janasathi-navy hover:bg-slate-100 rounded-xl transition-colors"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-xs font-bold text-white bg-janasathi-navy hover:bg-janasathi-navy-light rounded-xl shadow-sm transition-all"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex lg:hidden items-center space-x-2">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus:outline-none"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-2 animate-slide-up">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => setMobileMenuOpen(false)}
              className={`block px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                isActive(link.path)
                  ? 'text-janasathi-teal bg-janasathi-teal/10 font-bold'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              {link.name}
            </Link>
          ))}

          <div className="pt-4 border-t border-slate-100 space-y-2">
            {isAuthenticated && user ? (
              <>
                <Link
                  to="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block w-full py-2.5 px-3 rounded-xl text-center font-bold text-xs bg-janasathi-teal/10 text-janasathi-teal"
                >
                  Citizen Dashboard ({user.name.split(' ')[0]})
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block w-full py-2.5 px-3 rounded-xl text-center font-bold text-xs bg-janasathi-orange/15 text-janasathi-orange-dark"
                  >
                    Admin Control Panel
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="block w-full py-2 px-3 text-center text-xs font-bold text-red-600"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2.5 px-3 rounded-xl text-center text-xs font-bold border border-slate-300 text-slate-700"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2.5 px-3 rounded-xl text-center text-xs font-bold text-white bg-janasathi-navy shadow-sm"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
