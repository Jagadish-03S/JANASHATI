import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  PlusCircle,
  Search,
  Filter,
  MapPin,
  Clock,
  CheckCircle2,
  AlertCircle,
  Camera,
  X,
  UploadCloud,
  ChevronRight,
  ShieldAlert,
  ArrowRight,
  ExternalLink,
  Copy,
  Check,
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { LoadingSkeleton } from '../../components/LoadingSkeleton';
import { EmptyState } from '../../components/EmptyState';

export const ComplaintsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const shouldOpenNew = searchParams.get('action') === 'new';

  const [complaints, setComplaints] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Modal State
  const [showModal, setShowModal] = useState<boolean>(shouldOpenNew);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [duplicateWarning, setDuplicateWarning] = useState<any | null>(null);
  const [submittedComplaint, setSubmittedComplaint] = useState<any | null>(null);

  // Form State
  const [form, setForm] = useState({
    title: '',
    category: 'POTHOLES',
    description: '',
    priority: 'MEDIUM',
    district: 'Davanagere',
    city: 'Davanagere',
    locality: '',
    latitude: '',
    longitude: '',
    imageUrls: [] as string[],
  });

  const [uploadingImage, setUploadingImage] = useState<boolean>(false);

  const { isAuthenticated } = useAuth();

  useEffect(() => {
    fetchComplaints();
  }, [statusFilter, categoryFilter]);

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      const params: any = {
        status: statusFilter,
        category: categoryFilter,
        search: searchQuery,
      };
      const res = await api.get('/complaints', params);
      if (res.success) {
        setComplaints(res.complaints || []);
      }
    } catch (err) {
      console.error('Failed to load complaints:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchComplaints();
  };

  const handleCopyTrackingId = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleCaptureLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation not supported by your browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm({
          ...form,
          latitude: pos.coords.latitude.toFixed(6),
          longitude: pos.coords.longitude.toFixed(6),
        });
      },
      () => {
        alert('Location access denied. Please enter locality/street manually.');
      }
    );
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadingImage(true);
      const uploaded = await api.uploadFile(file);
      setForm((prev) => ({
        ...prev,
        imageUrls: [...prev.imageUrls, uploaded.url],
      }));
    } catch (err: any) {
      alert(err.message || 'Image upload failed. Allowed formats: JPG, PNG, WEBP, PDF');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleRemoveImage = (index: number) => {
    setForm((prev) => ({
      ...prev,
      imageUrls: prev.imageUrls.filter((_, i) => i !== index),
    }));
  };

  const handleSubmitComplaint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      alert('Please sign in to officially register a complaint.');
      return;
    }

    setError(null);
    setDuplicateWarning(null);
    setSubmitting(true);

    try {
      const payload: any = {
        title: form.title,
        category: form.category,
        description: form.description,
        priority: form.priority,
        district: form.district,
        city: form.city,
        locality: form.locality,
        imageUrls: form.imageUrls,
      };

      if (form.latitude && form.longitude) {
        payload.latitude = parseFloat(form.latitude);
        payload.longitude = parseFloat(form.longitude);
      }

      const res = await api.post('/complaints', payload);
      if (res.success) {
        setSubmittedComplaint(res.complaint);
        if (res.potentialDuplicateWarning) {
          setDuplicateWarning(res.potentialDuplicateWarning);
        }
        fetchComplaints();
      }
    } catch (err: any) {
      setError(err.message || 'Failed to file complaint.');
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const map: Record<string, string> = {
      SUBMITTED: 'bg-blue-100 text-blue-800 border-blue-200',
      UNDER_REVIEW: 'bg-purple-100 text-purple-800 border-purple-200',
      ASSIGNED: 'bg-amber-100 text-amber-800 border-amber-200',
      IN_PROGRESS: 'bg-indigo-100 text-indigo-800 border-indigo-200',
      RESOLVED: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      REJECTED: 'bg-red-100 text-red-800 border-red-200',
      REOPENED: 'bg-rose-100 text-rose-800 border-rose-200',
    };
    return (
      <span
        className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${
          map[status] || 'bg-slate-100 text-slate-700'
        }`}
      >
        {status.replace(/_/g, ' ')}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-janasathi-bg py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-janasathi-navy tracking-tight">
              Public Issue Reporting & Redressal
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              File civic infrastructure complaints in Davanagere. Track municipal updates directly from the corporation.
            </p>
          </div>

          <button
            onClick={() => {
              setSubmittedComplaint(null);
              setDuplicateWarning(null);
              setShowModal(true);
            }}
            className="px-5 py-2.5 bg-janasathi-navy hover:bg-janasathi-navy-light text-white text-xs sm:text-sm font-bold rounded-xl shadow-md transition-all flex items-center space-x-2 shrink-0"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Report a Civic Problem</span>
          </button>
        </div>

        {/* Filter & Search Bar */}
        <div className="civic-card p-4 space-y-4">
          <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by Tracking ID (e.g. JNS-2025-00101), locality, or description..."
                className="w-full pl-10 pr-9 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-janasathi-teal focus:bg-white transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    fetchComplaints();
                  }}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex gap-2">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-3 py-2 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-janasathi-teal"
              >
                <option value="ALL">All Categories</option>
                <option value="ROAD_DAMAGE">Road Damage</option>
                <option value="POTHOLES">Potholes</option>
                <option value="GARBAGE">Garbage Dump</option>
                <option value="DRAINAGE">Drainage Overflow</option>
                <option value="WATER_LEAKAGE">Water Leakage</option>
                <option value="STREETLIGHT_FAILURE">Streetlight Failure</option>
                <option value="PUBLIC_SANITATION">Public Sanitation</option>
                <option value="PUBLIC_INFRASTRUCTURE">Public Infrastructure</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-janasathi-teal"
              >
                <option value="ALL">All Statuses</option>
                <option value="SUBMITTED">Submitted</option>
                <option value="UNDER_REVIEW">Under Review</option>
                <option value="ASSIGNED">Assigned</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="RESOLVED">Resolved</option>
              </select>

              <button
                type="submit"
                className="px-5 py-2 bg-janasathi-navy text-white text-xs font-bold rounded-xl hover:bg-janasathi-navy-light transition-colors shadow-sm"
              >
                Filter
              </button>
            </div>
          </form>
        </div>

        {/* Complaints Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading ? (
            <div className="col-span-full">
              <LoadingSkeleton count={3} />
            </div>
          ) : complaints.length === 0 ? (
            <div className="col-span-full">
              <EmptyState
                title="No civic issues recorded"
                description="Everything looks clear in this category, or no complaints match your search query."
                actionText="File New Grievance"
                onAction={() => setShowModal(true)}
              />
            </div>
          ) : (
            complaints.map((c) => (
              <div
                key={c.id}
                className="civic-card p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <button
                      onClick={(e) => handleCopyTrackingId(c.trackingId, e)}
                      className="text-xs font-mono font-bold text-janasathi-teal hover:bg-janasathi-teal/10 px-2 py-0.5 rounded flex items-center gap-1 transition-colors"
                      title="Copy Tracking ID"
                    >
                      <span>{c.trackingId}</span>
                      {copiedId === c.trackingId ? (
                        <Check className="w-3 h-3 text-emerald-600" />
                      ) : (
                        <Copy className="w-3 h-3 text-slate-400" />
                      )}
                    </button>
                    {getStatusBadge(c.status)}
                  </div>

                  <h3 className="text-base font-bold text-slate-800 line-clamp-2">
                    {c.title}
                  </h3>

                  <p className="text-xs text-slate-500 mt-2 line-clamp-3 leading-relaxed">
                    {c.description}
                  </p>

                  {/* Thumbnail */}
                  {c.images && c.images.length > 0 && (
                    <div className="mt-3 rounded-xl overflow-hidden h-32 bg-slate-100 border border-slate-200">
                      <img
                        src={c.images[0].url}
                        alt="Civic issue evidence"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  <div className="mt-4 pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-500">
                    <div className="flex items-center space-x-1.5">
                      <MapPin className="w-3.5 h-3.5 text-janasathi-orange shrink-0" />
                      <span className="truncate">{c.locality}, {c.city}</span>
                    </div>

                    {c.department && (
                      <div className="flex items-center space-x-1.5 text-slate-700 font-medium">
                        <span className="w-1.5 h-1.5 rounded-full bg-janasathi-teal shrink-0"></span>
                        <span className="truncate">Assigned: {c.department.name}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-[11px] text-slate-400">
                    {new Date(c.createdAt).toLocaleDateString()}
                  </span>

                  <Link
                    to={`/complaints/${c.trackingId}`}
                    className="font-bold text-janasathi-navy hover:text-janasathi-teal flex items-center gap-1 transition-colors"
                  >
                    <span>View Timeline</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Create Complaint Modal */}
        {showModal && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6 relative shadow-modal animate-fade-in">
              <button
                onClick={() => setShowModal(false)}
                className="absolute top-5 right-5 p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>

              {!submittedComplaint ? (
                <>
                  <div className="space-y-1">
                    <h2 className="text-xl font-black text-janasathi-navy">
                      File a Civic Grievance
                    </h2>
                    <p className="text-xs text-slate-500">
                      Submit photographic evidence and location. You will receive an official Tracking ID for municipal follow-up.
                    </p>
                  </div>

                  {error && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  <form onSubmit={handleSubmitComplaint} className="space-y-4 text-xs">
                    <div>
                      <label className="block font-semibold text-slate-700 uppercase mb-1">
                        Issue Title
                      </label>
                      <input
                        type="text"
                        required
                        value={form.title}
                        onChange={(e) => setForm({ ...form, title: e.target.value })}
                        placeholder="e.g. Hazardous pothole on PJ Extension 2nd Main Road"
                        className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-xl"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block font-semibold text-slate-700 uppercase mb-1">
                          Category
                        </label>
                        <select
                          value={form.category}
                          onChange={(e) => setForm({ ...form, category: e.target.value })}
                          className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm"
                        >
                          <option value="ROAD_DAMAGE">Road Damage</option>
                          <option value="POTHOLES">Potholes</option>
                          <option value="GARBAGE">Garbage Dump</option>
                          <option value="DRAINAGE">Drainage Overflow</option>
                          <option value="WATER_LEAKAGE">Water Leakage</option>
                          <option value="STREETLIGHT_FAILURE">Streetlight Failure</option>
                          <option value="PUBLIC_SANITATION">Public Sanitation</option>
                          <option value="PUBLIC_INFRASTRUCTURE">Public Infrastructure</option>
                        </select>
                      </div>

                      <div>
                        <label className="block font-semibold text-slate-700 uppercase mb-1">
                          Priority Level
                        </label>
                        <select
                          value={form.priority}
                          onChange={(e) => setForm({ ...form, priority: e.target.value })}
                          className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm"
                        >
                          <option value="LOW">Low</option>
                          <option value="MEDIUM">Medium</option>
                          <option value="HIGH">High (Urgent Attention)</option>
                          <option value="EMERGENCY">Emergency Safety Hazard</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 uppercase mb-1">
                        Detailed Description
                      </label>
                      <textarea
                        required
                        rows={3}
                        value={form.description}
                        onChange={(e) => setForm({ ...form, description: e.target.value })}
                        placeholder="Explain the issue in detail, how long it has been unresolved, and hazards caused..."
                        className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl"
                      ></textarea>
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <label className="font-semibold text-slate-700 uppercase">
                          Locality / Street Landmark
                        </label>
                        <button
                          type="button"
                          onClick={handleCaptureLocation}
                          className="text-janasathi-teal hover:underline font-bold text-[11px] flex items-center gap-1"
                        >
                          <MapPin className="w-3 h-3" />
                          <span>Pinpoint GPS Coordinates</span>
                        </button>
                      </div>
                      <input
                        type="text"
                        required
                        value={form.locality}
                        onChange={(e) => setForm({ ...form, locality: e.target.value })}
                        placeholder="e.g. Near Old Post Office, PJ Extension, Davanagere"
                        className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-xl"
                      />
                      {form.latitude && form.longitude && (
                        <div className="mt-1 text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span>GPS Tagged: {form.latitude}, {form.longitude}</span>
                        </div>
                      )}
                    </div>

                    {/* Image Upload Area */}
                    <div>
                      <label className="block font-semibold text-slate-700 uppercase mb-1">
                        Upload Issue Photograph(s)
                      </label>
                      <div className="flex items-center gap-3">
                        <label className="cursor-pointer px-4 py-2.5 rounded-xl border border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100 flex items-center space-x-2 text-slate-600 transition-colors">
                          <Camera className="w-4 h-4 text-slate-500" />
                          <span className="font-medium">{uploadingImage ? 'Uploading...' : 'Attach Photo Proof'}</span>
                          <input
                            type="file"
                            accept="image/*,.pdf"
                            onChange={handleFileUpload}
                            className="hidden"
                          />
                        </label>

                        <div className="flex gap-2">
                          {form.imageUrls.map((url, idx) => (
                            <div key={idx} className="relative w-12 h-12 rounded-xl overflow-hidden border border-slate-200">
                              <img src={url} alt="upload" className="w-full h-full object-cover" />
                              <button
                                type="button"
                                onClick={() => handleRemoveImage(idx)}
                                className="absolute top-0 right-0 bg-red-600 text-white rounded-bl p-0.5"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting || uploadingImage}
                      className="w-full py-3 bg-janasathi-navy hover:bg-janasathi-navy-light text-white font-bold rounded-xl transition-colors shadow disabled:opacity-50 mt-6 text-sm"
                    >
                      {submitting ? 'Submitting Grievance...' : 'Submit Official Complaint'}
                    </button>
                  </form>
                </>
              ) : (
                /* Success View with Duplicate Warning */
                <div className="space-y-6 text-center">
                  <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-xl font-black text-slate-900">
                      Grievance Successfully Registered!
                    </h3>
                    <p className="text-xs text-slate-500">
                      Your ticket has been logged and routed to the civic dispatch unit.
                    </p>
                  </div>

                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-left space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-500 font-medium">Official Tracking ID:</span>
                      <span className="font-mono font-bold text-janasathi-navy text-sm">
                        {submittedComplaint.trackingId}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-500 font-medium">Initial Status:</span>
                      <span className="font-bold text-blue-700 bg-blue-100 px-2 py-0.5 rounded">
                        SUBMITTED
                      </span>
                    </div>
                  </div>

                  {duplicateWarning && (
                    <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl text-left space-y-2 text-xs text-amber-900">
                      <div className="font-bold flex items-center gap-1.5">
                        <AlertCircle className="w-4 h-4 text-amber-600" />
                        <span>Duplicate Issue Correlation Alert</span>
                      </div>
                      <p className="leading-relaxed">
                        A similar issue was recently reported within {duplicateWarning.duplicate.distanceMeters} meters
                        (Ticket: <strong>{duplicateWarning.duplicate.trackingId}</strong>). Both tickets will be consolidated by the ward engineer to accelerate resolution.
                      </p>
                    </div>
                  )}

                  <div className="flex gap-3">
                    <Link
                      to={`/complaints/${submittedComplaint.trackingId}`}
                      className="flex-1 py-3 bg-janasathi-teal hover:bg-janasathi-teal-light text-white font-bold rounded-xl text-xs transition-colors text-center shadow"
                    >
                      Track Complaint Timeline
                    </Link>
                    <button
                      onClick={() => setShowModal(false)}
                      className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition-colors"
                    >
                      Close Window
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
