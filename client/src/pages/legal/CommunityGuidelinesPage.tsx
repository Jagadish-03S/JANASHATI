import React from 'react';
import { HeartHandshake, ShieldCheck, Check } from 'lucide-react';

export const CommunityGuidelinesPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-janasathi-bg py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 bg-white p-8 sm:p-12 rounded-3xl border border-slate-200 shadow-sm">
        <div className="space-y-2 border-b border-slate-100 pb-6">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-purple-100 text-purple-800 text-xs font-bold uppercase tracking-wider">
            <HeartHandshake className="w-3.5 h-3.5" />
            <span>Community Code of Conduct</span>
          </div>
          <h1 className="text-3xl font-extrabold text-janasathi-navy tracking-tight">
            JANASATHI Community Guidelines
          </h1>
        </div>

        <div className="space-y-6 text-sm text-slate-600 leading-relaxed">
          <p>
            JANASATHI is founded on the spirit of community mutual aid, dignity, and civic transparency in Davanagere. All citizens, volunteers, and NGOs must adhere to these foundational principles:
          </p>

          <div className="space-y-4">
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
              <h3 className="font-bold text-slate-800 flex items-center gap-1.5">
                <Check className="w-4 h-4 text-emerald-600" />
                <span>1. Respect for Vulnerable Individuals</span>
              </h3>
              <p className="text-xs text-slate-500">
                Never disclose or exploit personal circumstances or addresses of senior citizens, impoverished families, or disabled persons seeking aid.
              </p>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
              <h3 className="font-bold text-slate-800 flex items-center gap-1.5">
                <Check className="w-4 h-4 text-emerald-600" />
                <span>2. Volunteer Accountability</span>
              </h3>
              <p className="text-xs text-slate-500">
                When you accept an assistance assignment, fulfill it responsibly. If unable to complete, update the status promptly so other volunteers can step in.
              </p>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
              <h3 className="font-bold text-slate-800 flex items-center gap-1.5">
                <Check className="w-4 h-4 text-emerald-600" />
                <span>3. Constructive Civic Engagement</span>
              </h3>
              <p className="text-xs text-slate-500">
                Provide accurate landmark descriptions for infrastructure reports. Help municipal ward engineers resolve issues quickly with quality details.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
