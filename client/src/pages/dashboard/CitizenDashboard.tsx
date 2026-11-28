import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  AlertTriangle,
  HeartHandshake,
  Bookmark,
  Bell,
  Sparkles,
  MapPin,
  Clock,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  ChevronRight,
  PlusCircle,
  Hospital,
  User,
  Phone,
  Mail,
  Edit3,
  X,
  ExternalLink,
  Building,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import { LoadingSkeleton } from '../../components/LoadingSkeleton';
import { EmptyState } from '../../components/EmptyState';

export const CitizenDashboard: React.FC = () => {
  const { user, refreshUserProfile } = useAuth();
  const [activeTab, setActiveTab] = useState<'COMPLAINTS' | 'ASSISTANCE' | 'SCHEMES' | 'SERVICES'>('COMPLAINTS');
  const [complaints, setComplaints] = useState<any[]>([]);
  const [assistanceRequests, setAssistanceRequests] = useState<any[]>([]);
  const [savedSchemes, setSavedSchemes] = useState<any[]>([]);
  const [savedServices, setSavedServices] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Edit Profile Modal State
  const [showEditProfileModal, setShowEditProfileModal] = useState<boolean>(false);
  const [updatingProfile, setUpdatingProfile] = useState<boolean>(false);
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    preferredLanguage: user?.profile?.preferredLanguage || 'English',
    district: user?.profile?.district || 'Davanagere',
    city: user?.profile?.city || 'Davanagere',
    address: user?.profile?.address || '',
    occupation: user?.profile?.occupation || '',
    annualIncome: user?.profile?.annualIncome?.toString() || '',
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [compRes, reqRes, schemeRes, srvRes, notifRes] = await Promise.all([
        api.get('/complaints', { myOnly: 'true' }),
        api.get('/community/requests', { myOnly: 'true' }),
        api.get('/schemes', { savedOnly: 'true' }),
        api.get('/services', { favoritesOnly: 'true' }),
        api.get('/notifications'),
      ]);

      if (compRes.success) setComplaints(compRes.complaints || []);
      if (reqRes.success) setAssistanceRequests(reqRes.requests || []);
      if (schemeRes.success) setSavedSchemes(schemeRes.schemes || []);
      if (srvRes.success) setSavedServices(srvRes.services || []);
      if (notifRes.success) setNotifications(notifRes.notifications || []);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setUpdatingProfile(true);
      const res = await api.put('/auth/profile', {
        name: profileForm.name,
        phone: profileForm.phone,
        preferredLanguage: profileForm.preferredLanguage,
        district: profileForm.district,
        city: profileForm.city,
        address: profileForm.address,
        occupation: profileForm.occupation,
        annualIncome: profileForm.annualIncome ? parseFloat(profileForm.annualIncome) : undefined,
      });

      if (res.success) {
        await refreshUserProfile();
        setShowEditProfileModal(false);
        alert('Profile updated successfully!');
      }
    } catch (err: any) {
      alert(err.message || 'Failed to update profile');
    } finally {
      setUpdatingProfile(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const map: Record<string, string> = {
      SUBMITTED: 'bg-blue-100 text-blue-800 border-blue-200',
      UNDER_REVIEW: 'bg-purple-100 text-purple-800 border-purple-200',
      ASSIGNED: 'bg-amber-100 text-amber-800 border-amber-200',
      IN_PROGRESS: 'bg-indigo-100 text-indigo-800 border-indigo-200',
      RESOLVED: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      COMPLETED: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      REJECTED: 'bg-red-100 text-red-800 border-red-200',
      REQUESTED: 'bg-blue-100 text-blue-800 border-blue-200',
    };
    return (
      <span
        className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${
          map[status] || 'bg-slate-100 text-slate-700'
        }`}
      >
        {status?.replace(/_/g, ' ')}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-janasathi-bg py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Profile Card & Welcome Header */}
        <div className="civic-card p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
          <div className="flex items-start sm:items-center space-x-4">
            <div className="w-16 h-16 rounded-2xl bg-janasathi-navy text-white flex items-center justify-center font-black text-2xl shadow-md shrink-0 uppercase">
              {user?.name?.charAt(0) || 'C'}
            </div>
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <h1 className="text-xl sm:text-2xl font-black text-janasathi-navy tracking-tight">
                  Namaskara, {user?.name || 'Citizen'}!
                </h1>
                <span className="text-[10px] bg-janasathi-teal/15 text-janasathi-teal font-extrabold px-2.5 py-0.5 rounded-full border border-janasathi-teal/20 uppercase">
                  {user?.role}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                <span className="flex items-center gap-1 font-medium text-slate-700">
                  <MapPin className="w-3.5 h-3.5 text-janasathi-orange" />
                  {user?.profile?.district || 'Davanagere'}, {user?.profile?.city || 'Karnataka'}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  {user?.phone}
                </span>
                <span>•</span>
                <span className="text-janasathi-teal font-medium">
                  {user?.profile?.preferredLanguage || 'English'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => {
                setProfileForm({
                  name: user?.name || '',
                  phone: user?.phone || '',
                  preferredLanguage: user?.profile?.preferredLanguage || 'English',
                  district: user?.profile?.district || 'Davanagere',
                  city: user?.profile?.city || 'Davanagere',
                  address: user?.profile?.address || '',
                  occupation: user?.profile?.occupation || '',
                  annualIncome: user?.profile?.annualIncome?.toString() || '',
                });
                setShowEditProfileModal(true);
              }}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors flex items-center space-x-1.5"
            >
              <Edit3 className="w-3.5 h-3.5 text-slate-500" />
              <span>Edit Profile</span>
            </button>

            <Link
              to="/complaints?action=new"
              className="px-4 py-2 bg-janasathi-navy hover:bg-janasathi-navy-light text-white text-xs font-bold rounded-xl shadow-sm transition-all flex items-center space-x-1.5"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Report Issue</span>
            </Link>

            <Link
              to="/community?action=new"
              className="px-4 py-2 bg-janasathi-teal hover:bg-janasathi-teal-light text-white text-xs font-bold rounded-xl shadow-sm transition-all flex items-center space-x-1.5"
            >
              <HeartHandshake className="w-3.5 h-3.5" />
              <span>Request Aid</span>
            </Link>
          </div>
        </div>

        {/* Metric Cards Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            onClick={() => setActiveTab('COMPLAINTS')}
            className={`p-5 rounded-2xl border text-left transition-all ${
              activeTab === 'COMPLAINTS'
                ? 'bg-white border-janasathi-navy ring-2 ring-janasathi-navy/10 shadow-md'
                : 'bg-white border-slate-200/90 shadow-subtle hover:border-slate-300'
            }`}
          >
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold mb-3">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div className="text-2xl font-black text-slate-900">{complaints.length}</div>
            <div className="text-xs font-medium text-slate-500 mt-0.5">My Complaints</div>
          </button>

          <button
            onClick={() => setActiveTab('ASSISTANCE')}
            className={`p-5 rounded-2xl border text-left transition-all ${
              activeTab === 'ASSISTANCE'
                ? 'bg-white border-janasathi-teal ring-2 ring-janasathi-teal/10 shadow-md'
                : 'bg-white border-slate-200/90 shadow-subtle hover:border-slate-300'
            }`}
          >
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center font-bold mb-3">
              <HeartHandshake className="w-5 h-5" />
            </div>
            <div className="text-2xl font-black text-slate-900">{assistanceRequests.length}</div>
            <div className="text-xs font-medium text-slate-500 mt-0.5">Assistance Requests</div>
          </button>

          <button
            onClick={() => setActiveTab('SCHEMES')}
            className={`p-5 rounded-2xl border text-left transition-all ${
              activeTab === 'SCHEMES'
                ? 'bg-white border-janasathi-orange ring-2 ring-janasathi-orange/10 shadow-md'
                : 'bg-white border-slate-200/90 shadow-subtle hover:border-slate-300'
            }`}
          >
            <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center font-bold mb-3">
              <Bookmark className="w-5 h-5" />
            </div>
            <div className="text-2xl font-black text-slate-900">{savedSchemes.length}</div>
            <div className="text-xs font-medium text-slate-500 mt-0.5">Saved Schemes</div>
          </button>

          <button
            onClick={() => setActiveTab('SERVICES')}
            className={`p-5 rounded-2xl border text-left transition-all ${
              activeTab === 'SERVICES'
                ? 'bg-white border-purple-600 ring-2 ring-purple-600/10 shadow-md'
                : 'bg-white border-slate-200/90 shadow-subtle hover:border-slate-300'
            }`}
          >
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold mb-3">
              <Hospital className="w-5 h-5" />
            </div>
            <div className="text-2xl font-black text-slate-900">{savedServices.length}</div>
            <div className="text-xs font-medium text-slate-500 mt-0.5">Saved Services</div>
          </button>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left 2 Columns: Tab Content */}
          <div className="lg:col-span-2 space-y-6">
            <div className="civic-card overflow-hidden">
              {/* Tab Header Navigation */}
              <div className="flex border-b border-slate-100 px-6 pt-4 gap-6 text-xs font-bold overflow-x-auto">
                <button
                  onClick={() => setActiveTab('COMPLAINTS')}
                  className={`pb-3 border-b-2 transition-colors whitespace-nowrap ${
                    activeTab === 'COMPLAINTS'
                      ? 'border-janasathi-navy text-janasathi-navy'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  My Complaints ({complaints.length})
                </button>
                <button
                  onClick={() => setActiveTab('ASSISTANCE')}
                  className={`pb-3 border-b-2 transition-colors whitespace-nowrap ${
                    activeTab === 'ASSISTANCE'
                      ? 'border-janasathi-teal text-janasathi-teal'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Assistance Requests ({assistanceRequests.length})
                </button>
                <button
                  onClick={() => setActiveTab('SCHEMES')}
                  className={`pb-3 border-b-2 transition-colors whitespace-nowrap ${
                    activeTab === 'SCHEMES'
                      ? 'border-janasathi-orange text-janasathi-orange-dark'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Saved Schemes ({savedSchemes.length})
                </button>
                <button
                  onClick={() => setActiveTab('SERVICES')}
                  className={`pb-3 border-b-2 transition-colors whitespace-nowrap ${
                    activeTab === 'SERVICES'
                      ? 'border-purple-600 text-purple-700'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Saved Services ({savedServices.length})
                </button>
              </div>

              {/* Tab Body */}
              <div className="p-6">
                {loading ? (
                  <LoadingSkeleton count={3} />
                ) : activeTab === 'COMPLAINTS' ? (
                  complaints.length === 0 ? (
                    <EmptyState
                      title="No complaints filed yet"
                      description="Spot a broken road, water leak, or unlit streetlight? File your grievance with photos & tracking."
                      actionText="Report Civic Issue"
                      onAction={() => (window.location.href = '/complaints?action=new')}
                    />
                  ) : (
                    <div className="space-y-3.5">
                      {complaints.map((comp) => (
                        <Link
                          key={comp.id}
                          to={`/complaints/${comp.trackingId}`}
                          className="block p-4 rounded-xl border border-slate-200/90 hover:border-janasathi-teal hover:bg-slate-50/50 transition-all shadow-subtle"
                        >
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <span className="text-xs font-mono font-bold text-janasathi-teal">
                              {comp.trackingId}
                            </span>
                            {getStatusBadge(comp.status)}
                          </div>
                          <h3 className="text-sm font-bold text-slate-800 line-clamp-1">{comp.title}</h3>
                          <p className="text-xs text-slate-500 line-clamp-1 mt-1">{comp.description}</p>
                          <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
                            <span className="flex items-center gap-1 text-slate-600">
                              <MapPin className="w-3.5 h-3.5 text-janasathi-orange" />
                              {comp.locality}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {new Date(comp.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )
                ) : activeTab === 'ASSISTANCE' ? (
                  assistanceRequests.length === 0 ? (
                    <EmptyState
                      title="No assistance requests active"
                      description="Need groceries, essential medicines, or elderly mobility support? Submit a confidential request."
                      actionText="Request Community Aid"
                      onAction={() => (window.location.href = '/community?action=new')}
                    />
                  ) : (
                    <div className="space-y-3.5">
                      {assistanceRequests.map((req) => (
                        <div key={req.id} className="p-4 rounded-xl border border-slate-200/90 bg-slate-50/40 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-janasathi-teal bg-janasathi-teal/10 px-2 py-0.5 rounded">
                              {req.assistanceType.replace(/_/g, ' ')}
                            </span>
                            {getStatusBadge(req.status)}
                          </div>
                          <h4 className="text-sm font-bold text-slate-800">{req.title}</h4>
                          <p className="text-xs text-slate-500 line-clamp-2">{req.description}</p>
                          <div className="text-[11px] text-slate-400 pt-1">
                            Locality: {req.approximateArea}
                          </div>
                        </div>
                      ))}
                    </div>
                  )
                ) : activeTab === 'SCHEMES' ? (
                  savedSchemes.length === 0 ? (
                    <EmptyState
                      title="No saved welfare schemes"
                      description="Explore schemes like Gruha Lakshmi and Yuva Nidhi, and save them for instant application reference."
                      actionText="Browse Schemes"
                      onAction={() => (window.location.href = '/schemes')}
                    />
                  ) : (
                    <div className="space-y-3.5">
                      {savedSchemes.map((s) => (
                        <div key={s.id} className="p-4 rounded-xl border border-slate-200/90 bg-white flex items-center justify-between gap-4">
                          <div>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-janasathi-teal bg-janasathi-teal/10 px-2 py-0.5 rounded">
                              {s.category?.name || s.categoryCode}
                            </span>
                            <h4 className="text-sm font-bold text-slate-800 mt-1">{s.name}</h4>
                            <p className="text-xs text-slate-500 line-clamp-1">{s.shortDescription}</p>
                          </div>
                          <a
                            href={s.officialWebsite}
                            target="_blank"
                            rel="noreferrer"
                            className="px-3.5 py-1.5 bg-janasathi-teal hover:bg-janasathi-teal-light text-white text-xs font-bold rounded-lg shrink-0 flex items-center gap-1"
                          >
                            <span>Apply</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      ))}
                    </div>
                  )
                ) : (
                  savedServices.length === 0 ? (
                    <EmptyState
                      title="No saved public services"
                      description="Bookmark local hospitals, pharmacies, or police stations for fast 1-click access."
                      actionText="Find Services"
                      onAction={() => (window.location.href = '/services')}
                    />
                  ) : (
                    <div className="space-y-3.5">
                      {savedServices.map((srv) => (
                        <div key={srv.id} className="p-4 rounded-xl border border-slate-200/90 bg-white flex items-center justify-between gap-4">
                          <div>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                              {srv.category?.name || srv.categoryCode}
                            </span>
                            <h4 className="text-sm font-bold text-slate-800 mt-1">{srv.name}</h4>
                            <p className="text-xs text-slate-500">{srv.address}</p>
                          </div>
                          <a
                            href={`tel:${srv.phone}`}
                            className="px-3.5 py-1.5 bg-janasathi-navy hover:bg-janasathi-navy-light text-white text-xs font-bold rounded-lg shrink-0 flex items-center gap-1"
                          >
                            <Phone className="w-3 h-3" />
                            <span>Call</span>
                          </a>
                        </div>
                      ))}
                    </div>
                  )
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Notifications & AI Shortcut */}
          <div className="space-y-6">
            {/* Notifications Box */}
            <div className="civic-card overflow-hidden">
              <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Bell className="w-4 h-4 text-janasathi-orange" />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                    Recent Notifications
                  </h3>
                </div>
                <span className="text-[11px] text-slate-400">Live</span>
              </div>

              <div className="p-4 space-y-3 max-h-80 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-6">No notifications yet.</p>
                ) : (
                  notifications.slice(0, 5).map((n) => (
                    <div
                      key={n.id}
                      className={`p-3 rounded-xl border text-xs space-y-1 transition-colors ${
                        n.isRead ? 'bg-white border-slate-100' : 'bg-amber-50/50 border-amber-200'
                      }`}
                    >
                      <div className="font-bold text-slate-800">{n.title}</div>
                      <p className="text-slate-600 text-[11px] leading-relaxed">{n.message}</p>
                      <div className="text-[10px] text-slate-400 pt-1">
                        {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* AI Assistant Promo Card */}
            <div className="bg-gradient-to-br from-janasathi-navy via-janasathi-navy to-janasathi-navy-dark text-white p-6 rounded-3xl shadow-card space-y-3">
              <div className="flex items-center space-x-2 text-janasathi-orange text-xs font-bold uppercase tracking-wider">
                <Sparkles className="w-4 h-4" />
                <span>JANASATHI AI</span>
              </div>
              <h3 className="text-base font-extrabold tracking-tight">Need instant civic guidance?</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Chat in English, Kannada, or Hindi about schemes, hospital bed availability, or municipal grievance status.
              </p>
              <Link
                to="/ai-chat"
                className="inline-flex items-center space-x-2 px-4 py-2 bg-white text-janasathi-navy font-bold rounded-xl text-xs hover:bg-slate-100 transition-colors shadow"
              >
                <span>Launch Assistant</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Edit Profile Modal */}
        {showEditProfileModal && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-4 shadow-modal relative">
              <button
                onClick={() => setShowEditProfileModal(false)}
                className="absolute top-5 right-5 p-2 rounded-full hover:bg-slate-100 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="space-y-1">
                <h3 className="text-lg font-bold text-slate-900">Edit Citizen Profile</h3>
                <p className="text-xs text-slate-500">Update your contact details, locality, and preferred language.</p>
              </div>

              <form onSubmit={handleUpdateProfile} className="space-y-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 uppercase mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={profileForm.name}
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold text-slate-700 uppercase mb-1">Phone Number</label>
                    <input
                      type="tel"
                      required
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 uppercase mb-1">Preferred Language</label>
                    <select
                      value={profileForm.preferredLanguage}
                      onChange={(e) => setProfileForm({ ...profileForm, preferredLanguage: e.target.value })}
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl"
                    >
                      <option value="English">English</option>
                      <option value="Kannada">ಕನ್ನಡ (Kannada)</option>
                      <option value="Hindi">हिन्दी (Hindi)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold text-slate-700 uppercase mb-1">District</label>
                    <input
                      type="text"
                      value={profileForm.district}
                      onChange={(e) => setProfileForm({ ...profileForm, district: e.target.value })}
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 uppercase mb-1">City / Taluk</label>
                    <input
                      type="text"
                      value={profileForm.city}
                      onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 uppercase mb-1">Residential Address / Locality</label>
                  <input
                    type="text"
                    value={profileForm.address}
                    onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                    placeholder="e.g. #142, 3rd Main, PJ Extension"
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 uppercase mb-1">Occupation</label>
                  <input
                    type="text"
                    value={profileForm.occupation}
                    onChange={(e) => setProfileForm({ ...profileForm, occupation: e.target.value })}
                    placeholder="e.g. Small Business Owner, Teacher, Homemaker"
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl"
                  />
                </div>

                <button
                  type="submit"
                  disabled={updatingProfile}
                  className="w-full py-3 bg-janasathi-navy hover:bg-janasathi-navy-light text-white font-bold rounded-xl text-xs transition-colors shadow disabled:opacity-50"
                >
                  {updatingProfile ? 'Saving Changes...' : 'Save Profile Changes'}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
