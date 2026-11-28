import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  HeartHandshake,
  Users,
  ShieldCheck,
  PlusCircle,
  Clock,
  MapPin,
  CheckCircle2,
  AlertCircle,
  X,
  ExternalLink,
  Phone,
  Mail,
  UserCheck,
  Search,
  Shield,
  Info,
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { LoadingSkeleton } from '../../components/LoadingSkeleton';
import { EmptyState } from '../../components/EmptyState';

export const CommunityHelpPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const shouldOpenNew = searchParams.get('action') === 'new';

  const [activeTab, setActiveTab] = useState<'REQUESTS' | 'NGOS'>('REQUESTS');
  const [requests, setRequests] = useState<any[]>([]);
  const [ngos, setNgos] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [typeFilter, setTypeFilter] = useState<string>('ALL');

  // Request Modal State
  const [showRequestModal, setShowRequestModal] = useState<boolean>(shouldOpenNew);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    title: '',
    assistanceType: 'ESSENTIAL_ITEMS',
    description: '',
    urgency: 'MEDIUM',
    district: 'Davanagere',
    city: 'Davanagere',
    approximateArea: '',
  });

  const { isAuthenticated, user, isVolunteer } = useAuth();

  useEffect(() => {
    if (activeTab === 'REQUESTS') {
      fetchRequests();
    } else {
      fetchNgos();
    }
  }, [activeTab, typeFilter]);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const res = await api.get('/community/requests', { type: typeFilter });
      if (res.success) {
        setRequests(res.requests || []);
      }
    } catch (err) {
      console.error('Failed to load requests:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchNgos = async () => {
    try {
      setLoading(true);
      const res = await api.get('/community/ngos');
      if (res.success) {
        setNgos(res.ngos || []);
      }
    } catch (err) {
      console.error('Failed to load NGOs:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      alert('Please sign in to request community assistance.');
      return;
    }

    setError(null);
    setSubmitting(true);

    try {
      const res = await api.post('/community/requests', form);
      if (res.success) {
        setShowRequestModal(false);
        setForm({
          title: '',
          assistanceType: 'ESSENTIAL_ITEMS',
          description: '',
          urgency: 'MEDIUM',
          district: 'Davanagere',
          city: 'Davanagere',
          approximateArea: '',
        });
        fetchRequests();
      }
    } catch (err: any) {
      setError(err.message || 'Failed to submit assistance request.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAcceptAssignment = async (requestId: string) => {
    if (!isAuthenticated || !isVolunteer) {
      alert('Only registered and logged-in volunteers can accept community assignments.');
      return;
    }

    try {
      const res = await api.post(`/community/requests/${requestId}/accept`);
      if (res.success) {
        alert(res.message);
        fetchRequests();
      }
    } catch (err: any) {
      alert(err.message || 'Failed to accept assignment');
    }
  };

  const handleCompleteRequest = async (requestId: string) => {
    try {
      const res = await api.post(`/community/requests/${requestId}/complete`);
      if (res.success) {
        alert(res.message);
        fetchRequests();
      }
    } catch (err: any) {
      alert(err.message || 'Failed to complete request');
    }
  };

  return (
    <div className="min-h-screen bg-janasathi-bg py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-janasathi-navy tracking-tight">
              Community Help Network & Mutual Aid
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Confidential mutual aid directory connecting Davanagere citizens with verified non-profits and volunteer groups.
            </p>
          </div>

          <button
            onClick={() => setShowRequestModal(true)}
            className="px-5 py-2.5 bg-janasathi-teal hover:bg-janasathi-teal-light text-white text-xs sm:text-sm font-bold rounded-xl shadow-md transition-all flex items-center space-x-2 shrink-0"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Request Community Aid</span>
          </button>
        </div>

        {/* Privacy Protection Callout Banner */}
        <div className="p-4 bg-teal-50/80 border border-teal-200/90 rounded-2xl flex items-start space-x-3 text-xs text-teal-900 shadow-subtle">
          <Shield className="w-4 h-4 text-janasathi-teal shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Privacy Guarantee:</strong> Precise street addresses and personal contact details are kept strictly private. Only approximate neighborhoods (e.g. <em>"Near Kuvempu Park, Davanagere"</em>) are visible on the public board until a background-checked volunteer or verified NGO is assigned.
          </p>
        </div>

        {/* Tabs: Assistance Board vs Verified NGOs */}
        <div className="flex border-b border-slate-200 gap-8 text-xs sm:text-sm font-bold">
          <button
            onClick={() => setActiveTab('REQUESTS')}
            className={`pb-3 flex items-center space-x-2 transition-colors relative ${
              activeTab === 'REQUESTS'
                ? 'text-janasathi-navy border-b-2 border-janasathi-navy font-black'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <HeartHandshake className="w-4 h-4" />
            <span>Assistance Requests ({requests.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('NGOS')}
            className={`pb-3 flex items-center space-x-2 transition-colors relative ${
              activeTab === 'NGOS'
                ? 'text-janasathi-navy border-b-2 border-janasathi-navy font-black'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Verified NGOs & Foundations ({ngos.length})</span>
          </button>
        </div>

        {/* Tab 1: Assistance Requests Board */}
        {activeTab === 'REQUESTS' && (
          <div className="space-y-6">
            {/* Filter by Type */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
              {[
                { code: 'ALL', label: 'All Requests' },
                { code: 'ESSENTIAL_ITEMS', label: 'Essential Items' },
                { code: 'GROCERIES', label: 'Groceries' },
                { code: 'ELDERLY_SUPPORT', label: 'Elderly Support' },
                { code: 'VOLUNTEER_HELP', label: 'Volunteer Help' },
                { code: 'MEDICAL_SUPPORT', label: 'Medical Assistance' },
              ].map((t) => (
                <button
                  key={t.code}
                  onClick={() => setTypeFilter(t.code)}
                  className={`px-3.5 py-1.5 rounded-xl font-bold whitespace-nowrap transition-colors ${
                    typeFilter === t.code
                      ? 'bg-janasathi-navy text-white shadow-sm'
                      : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {loading ? (
              <LoadingSkeleton count={3} />
            ) : requests.length === 0 ? (
              <EmptyState
                title="No active assistance requests"
                description="All community requests in this category have been addressed or none have been submitted yet."
                actionText="Request Assistance"
                onAction={() => setShowRequestModal(true)}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {requests.map((r) => (
                  <div
                    key={r.id}
                    className="civic-card p-6 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-janasathi-teal bg-janasathi-teal/10 px-2 py-0.5 rounded">
                          {r.assistanceType.replace(/_/g, ' ')}
                        </span>
                        <span
                          className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${
                            r.status === 'COMPLETED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : r.status === 'ASSIGNED'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          {r.status}
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-slate-800 leading-snug">
                        {r.title}
                      </h3>

                      <p className="text-xs text-slate-500 mt-2 line-clamp-3 leading-relaxed">
                        {r.description}
                      </p>

                      <div className="mt-4 pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-500">
                        <div className="flex items-center space-x-1.5">
                          <MapPin className="w-3.5 h-3.5 text-janasathi-orange shrink-0" />
                          <span className="truncate">Area: {r.approximateArea}</span>
                        </div>
                        <div className="flex items-center space-x-1.5 text-slate-600">
                          <span className="font-semibold">Requester:</span>
                          <span>{r.citizen.name}</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                      {r.status === 'REQUESTED' && isVolunteer && (
                        <button
                          onClick={() => handleAcceptAssignment(r.id)}
                          className="w-full py-2 bg-purple-700 hover:bg-purple-800 text-white font-bold rounded-xl text-center transition-colors flex items-center justify-center space-x-1 shadow-sm"
                        >
                          <UserCheck className="w-3.5 h-3.5" />
                          <span>Accept Assignment</span>
                        </button>
                      )}

                      {r.status === 'ASSIGNED' && (
                        <div className="w-full flex justify-between items-center text-xs">
                          <span className="text-amber-700 font-semibold text-[11px]">
                            Volunteer in Action
                          </span>
                          <button
                            onClick={() => handleCompleteRequest(r.id)}
                            className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-[11px]"
                          >
                            Mark Completed
                          </button>
                        </div>
                      )}

                      {r.status === 'COMPLETED' && (
                        <div className="w-full text-center text-emerald-700 font-bold text-xs flex items-center justify-center gap-1">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span>Resolved by Community</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Verified NGOs Directory */}
        {activeTab === 'NGOS' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {loading ? (
              <div className="col-span-full">
                <LoadingSkeleton count={3} />
              </div>
            ) : ngos.length === 0 ? (
              <div className="col-span-full">
                <EmptyState
                  title="No NGOs registered yet"
                  description="Be the first verified NGO in Davanagere to register with JANASATHI."
                  actionText="Register NGO"
                  onAction={() => (window.location.href = '/register?role=NGO')}
                />
              </div>
            ) : (
              ngos.map((org) => (
                <div
                  key={org.id}
                  className="civic-card p-6 space-y-4"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                          <ShieldCheck className="w-3 h-3" />
                          Verified NGO
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-slate-800 mt-1">
                        {org.organizationName}
                      </h3>
                      <p className="text-[11px] font-mono text-slate-400">
                        Reg: {org.registrationNumber}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                    {org.description}
                  </p>

                  <div className="space-y-1.5 text-xs text-slate-500 pt-2 border-t border-slate-100">
                    <div className="flex items-center space-x-2">
                      <Phone className="w-3.5 h-3.5 text-janasathi-teal" />
                      <a href={`tel:${org.contactPhone}`} className="hover:underline text-slate-700 font-medium">{org.contactPhone}</a>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Mail className="w-3.5 h-3.5 text-slate-400" />
                      <span className="truncate">{org.contactEmail}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <MapPin className="w-3.5 h-3.5 text-janasathi-orange" />
                      <span className="truncate">{org.address}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Request Modal */}
        {showRequestModal && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6 relative shadow-modal animate-fade-in">
              <button
                onClick={() => setShowRequestModal(false)}
                className="absolute top-5 right-5 p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="space-y-1">
                <h3 className="text-xl font-black text-janasathi-navy">
                  Request Community Assistance
                </h3>
                <p className="text-xs text-slate-500">
                  Privacy Notice: Your precise street address is protected. Only your approximate neighborhood will be visible to coordinators.
                </p>
              </div>

              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleCreateRequest} className="space-y-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 uppercase mb-1">
                    Request Title
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. Need weekly medicine pickup for senior citizen"
                    className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-xl"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold text-slate-700 uppercase mb-1">
                      Assistance Type
                    </label>
                    <select
                      value={form.assistanceType}
                      onChange={(e) => setForm({ ...form, assistanceType: e.target.value })}
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm"
                    >
                      <option value="ESSENTIAL_ITEMS">Essential Items</option>
                      <option value="GROCERIES">Groceries / Food</option>
                      <option value="ELDERLY_SUPPORT">Elderly Care Support</option>
                      <option value="VOLUNTEER_HELP">Volunteer Physical Help</option>
                      <option value="MEDICAL_SUPPORT">Medical Transport / Prescription</option>
                      <option value="OTHER">Other Assistance</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 uppercase mb-1">
                      Urgency Level
                    </label>
                    <select
                      value={form.urgency}
                      onChange={(e) => setForm({ ...form, urgency: e.target.value })}
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm"
                    >
                      <option value="LOW">Low</option>
                      <option value="MEDIUM">Medium</option>
                      <option value="HIGH">High (Urgent)</option>
                      <option value="EMERGENCY">Emergency (Need help today)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 uppercase mb-1">
                    Description of Assistance Needed
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Describe specific items, quantities, or physical support needed..."
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl"
                  ></textarea>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 uppercase mb-1">
                    Approximate Neighborhood / Locality
                  </label>
                  <input
                    type="text"
                    required
                    value={form.approximateArea}
                    onChange={(e) => setForm({ ...form, approximateArea: e.target.value })}
                    placeholder="e.g. Near Kuvempu Park, Davanagere"
                    className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-xl"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">
                    Do not write your house/door number here to maintain privacy.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 bg-janasathi-teal hover:bg-janasathi-teal-light text-white font-bold rounded-xl transition-colors shadow disabled:opacity-50 text-sm mt-4"
                >
                  {submitting ? 'Posting Request...' : 'Post Assistance Request'}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
