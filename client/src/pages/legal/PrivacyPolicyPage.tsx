import React from 'react';
import { Shield, Lock, Eye, Trash2, CheckCircle2 } from 'lucide-react';

export const PrivacyPolicyPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-janasathi-bg py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 bg-white p-8 sm:p-12 rounded-3xl border border-slate-200 shadow-sm">
        <div className="space-y-2 border-b border-slate-100 pb-6">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-janasathi-teal/10 text-janasathi-teal text-xs font-bold uppercase tracking-wider">
            <Shield className="w-3.5 h-3.5" />
            <span>Citizen Privacy Charter</span>
          </div>
          <h1 className="text-3xl font-extrabold text-janasathi-navy tracking-tight">
            JANASATHI Privacy Policy
          </h1>
          <p className="text-xs text-slate-500">
            Last Updated: November 2025 • Davanagere District Civic Technology Administration
          </p>
        </div>

        <div className="space-y-6 text-sm text-slate-600 leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">1. Data Minimization Principle</h2>
            <p>
              JANASATHI collects only the essential information needed to fulfill public service delivery, process civic grievances, and coordinate community mutual aid. We do not track users for third-party commercial advertising or sell citizen details to any commercial data brokers.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">2. Privacy-Conscious Location Handling</h2>
            <p>
              When reporting public infrastructure problems (e.g., potholes, streetlights), location coordinates are used exclusively to tag the municipal work order. For sensitive assistance requests (groceries, elderly care), precise addresses are strictly obfuscated and only approximate localities are visible to community coordinators until verified volunteers are assigned.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">3. Citizen Right to Erasure (Data Deletion Workflow)</h2>
            <p>
              Under our civic privacy guidelines, any registered citizen or volunteer has the right to request deletion of their profile and uploaded documents. To initiate an account deletion or download your complaint history, email <strong>privacy@janasathi.in</strong> or use the deletion request form in your profile settings.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">4. Information Security & Encryption</h2>
            <p>
              Passwords are cryptographically hashed using standard bcrypt rounds. Communications between your browser and our application servers are encrypted via TLS. Sensitive admin operations are recorded in an immutable audit trail.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};
