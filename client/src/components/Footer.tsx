import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Phone, Mail, MapPin, Heart, ExternalLink, HelpCircle } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-janasathi-navy-dark text-slate-300 pt-16 pb-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-slate-800">
          {/* Brand info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-janasathi-teal flex items-center justify-center text-white font-extrabold text-xl shadow-md">
                ಜ
              </div>
              <span className="text-2xl font-black text-white tracking-tight">JANASATHI</span>
            </div>
            <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
              Unified citizen assistance and public service platform. Connecting citizens, verified NGOs,
              active volunteers, and public administrators across Davanagere and Karnataka.
            </p>
            <div className="flex items-center space-x-2 text-xs text-emerald-400 bg-emerald-950/40 border border-emerald-900/60 px-3 py-1.5 rounded-lg w-fit">
              <Shield className="w-4 h-4" />
              <span>Official Civic Technology Initiative</span>
            </div>
          </div>

          {/* Quick Access Services */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Civic Services
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/services?category=HOSPITALS" className="hover:text-janasathi-orange transition-colors">
                  District Hospitals & Trauma
                </Link>
              </li>
              <li>
                <Link to="/services?category=BLOOD_BANKS" className="hover:text-janasathi-orange transition-colors">
                  24/7 Blood Banks
                </Link>
              </li>
              <li>
                <Link to="/services?category=PHARMACIES" className="hover:text-janasathi-orange transition-colors">
                  Jan Aushadhi Kendras
                </Link>
              </li>
              <li>
                <Link to="/complaints" className="hover:text-janasathi-orange transition-colors">
                  Report Potholes & Civic Issues
                </Link>
              </li>
              <li>
                <Link to="/schemes" className="hover:text-janasathi-orange transition-colors">
                  Government Welfare Schemes
                </Link>
              </li>
            </ul>
          </div>

          {/* Community & Volunteer */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Community Help
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/community" className="hover:text-janasathi-orange transition-colors">
                  Request Grocery Assistance
                </Link>
              </li>
              <li>
                <Link to="/community" className="hover:text-janasathi-orange transition-colors">
                  Elderly Care Support
                </Link>
              </li>
              <li>
                <Link to="/register?role=VOLUNTEER" className="hover:text-janasathi-orange transition-colors">
                  Volunteer Sign-up
                </Link>
              </li>
              <li>
                <Link to="/register?role=NGO" className="hover:text-janasathi-orange transition-colors">
                  NGO Verification Desk
                </Link>
              </li>
              <li>
                <Link to="/ai-chat" className="hover:text-janasathi-orange transition-colors">
                  JANASATHI AI Assistant
                </Link>
              </li>
            </ul>
          </div>

          {/* Official Helplines & Contact */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Emergency Lines
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li className="flex items-center space-x-2 text-white font-medium">
                <span className="w-2 h-2 rounded-full bg-red-500"></span>
                <span>Police: 112 / 08192-272222</span>
              </li>
              <li className="flex items-center space-x-2 text-white font-medium">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                <span>Ambulance: 108</span>
              </li>
              <li className="flex items-center space-x-2 text-white font-medium">
                <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                <span>Fire Rescue: 101</span>
              </li>
              <li className="flex items-center space-x-2 text-slate-300">
                <span>Women Helpline: 1091</span>
              </li>
              <li className="flex items-center space-x-2 text-slate-300">
                <span>Bescom Helpline: 1912</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal & Attribution */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between text-xs text-slate-500 space-y-4 md:space-y-0">
          <p>
            © {new Date().getFullYear()} JANASATHI. All rights reserved. Designed for citizen welfare & public accountability in Davanagere, Karnataka.
          </p>
          <div className="flex space-x-6">
            <Link to="/privacy-policy" className="hover:text-slate-300 transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-slate-300 transition-colors">
              Terms & Conditions
            </Link>
            <Link to="/guidelines" className="hover:text-slate-300 transition-colors">
              Community Guidelines
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
