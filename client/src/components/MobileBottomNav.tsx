import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Home,
  MapPin,
  FileText,
  AlertTriangle,
  HeartHandshake,
  LayoutDashboard,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export const MobileBottomNav: React.FC = () => {
  const { isAuthenticated } = useAuth();

  const navItems = [
    { label: 'Home', path: '/', icon: Home },
    { label: 'Services', path: '/services', icon: MapPin },
    { label: 'Schemes', path: '/schemes', icon: FileText },
    { label: 'Report', path: '/complaints', icon: AlertTriangle },
    { label: 'Community', path: '/community', icon: HeartHandshake },
    {
      label: isAuthenticated ? 'Dashboard' : 'AI Assistant',
      path: isAuthenticated ? '/dashboard' : '/ai-chat',
      icon: isAuthenticated ? LayoutDashboard : Sparkles,
      highlight: !isAuthenticated,
    },
  ];

  return (
    <nav
      aria-label="Mobile Navigation"
      className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 lg:hidden shadow-[0_-4px_16px_rgba(0,0,0,0.06)] px-2 py-1.5"
    >
      <div className="flex items-center justify-around max-w-lg mx-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center py-1 px-2 rounded-xl transition-all duration-150 relative min-w-[56px] ${
                  isActive
                    ? 'text-janasathi-teal font-bold'
                    : 'text-slate-500 hover:text-slate-800 font-medium'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div
                    className={`p-1 rounded-xl transition-all ${
                      isActive
                        ? 'bg-janasathi-teal/15 text-janasathi-teal'
                        : item.highlight
                        ? 'bg-janasathi-orange/15 text-janasathi-orange-dark'
                        : 'text-slate-500'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] tracking-tight mt-0.5 whitespace-nowrap">
                    {item.label}
                  </span>
                  {isActive && (
                    <span className="absolute -bottom-1 w-1.5 h-1.5 rounded-full bg-janasathi-teal"></span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
};
