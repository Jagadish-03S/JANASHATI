import React from 'react';
import { FileText, CheckCircle2, AlertCircle } from 'lucide-react';

export const TermsPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-janasathi-bg py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 bg-white p-8 sm:p-12 rounded-3xl border border-slate-200 shadow-sm">
        <div className="space-y-2 border-b border-slate-100 pb-6">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-janasathi-navy/10 text-janasathi-navy text-xs font-bold uppercase tracking-wider">
            <FileText className="w-3.5 h-3.5" />
            <span>Platform Governance</span>
          </div>
          <h1 className="text-3xl font-extrabold text-janasathi-navy tracking-tight">
            Terms & Conditions
          </h1>
          <p className="text-xs text-slate-500">
            Applicable to all users across Davanagere and Karnataka
          </p>
        </div>

        <div className="space-y-6 text-sm text-slate-600 leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">1. Civic Grievance Authenticity</h2>
            <p>
              Citizens agree to file truthful, non-frivolous complaints regarding real civic infrastructure issues. Uploading defamatory, fabricated, obscene, or abusive photographs is strictly prohibited and grounds for immediate account suspension.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">2. Government Schemes Disclaimer</h2>
            <p>
              Information published regarding Karnataka and National welfare schemes is compiled from official government gazettes and portals. JANASATHI does not grant welfare benefits directly. Final entitlement and financial sanction are determined solely by the competent government authority.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">3. Non-Emergency Disclaimer</h2>
            <p>
              JANASATHI is not a substitute for immediate life-safety services. For active crimes, serious medical traumas, or active fires, citizens must immediately contact emergency dispatchers via 112 (Police), 108 (Ambulance), or 101 (Fire).
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};
