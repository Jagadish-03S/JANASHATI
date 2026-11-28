import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  AlertTriangle,
  Clock,
  MapPin,
  CheckCircle2,
  Building,
  User,
  ArrowLeft,
  MessageSquare,
  AlertCircle,
  ExternalLink,
  ShieldCheck,
  Send,
  Phone,
  Mail,
  Copy,
  Check,
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { LoadingSkeleton } from '../../components/LoadingSkeleton';

export const ComplaintDetailPage: React.FC = () => {
  const { trackingId } = useParams<{ trackingId: string }>();
  const [complaint, setComplaint] = useState<any | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [commentText, setCommentText] = useState<string>('');
  const [submittingComment, setSubmittingComment] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const { isAuthenticated, user, isAdmin } = useAuth();

  useEffect(() => {
    fetchComplaint();
  }, [trackingId]);

  const fetchComplaint = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/complaints/${trackingId}`);
      if (res.success) {
        setComplaint(res.complaint);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load complaint');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyId = () => {
    if (complaint?.trackingId) {
      navigator.clipboard.writeText(complaint.trackingId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    try {
      setSubmittingComment(true);
      const res = await api.post(`/complaints/${trackingId}/comment`, {
        notes: commentText.trim(),
      });
      if (res.success) {
        setCommentText('');
        fetchComplaint();
      }
    } catch (err: any) {
      alert(err.message || 'Failed to add comment');
    } finally {
      setSubmittingComment(false);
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
    };
    return (
      <span className={`text-xs font-bold px-3 py-1 rounded-full border ${map[status] || 'bg-slate-100 text-slate-700'}`}>
        {status?.replace(/_/g, ' ')}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto py-12 px-4">
        <LoadingSkeleton count={4} />
      </div>
    );
  }

  if (error || !complaint) {
    return (
      <div className="max-w-xl mx-auto py-16 px-4 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-red-500 mx-auto" />
        <h2 className="text-xl font-bold text-slate-800">Complaint Not Found</h2>
        <p className="text-xs text-slate-500">{error || 'No matching tracking ID found in our database.'}</p>
        <Link to="/complaints" className="inline-block px-5 py-2.5 bg-janasathi-navy text-white text-xs font-bold rounded-xl">
          Back to Grievances
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-janasathi-bg py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <Link
          to="/complaints"
          className="inline-flex items-center space-x-1.5 text-xs font-bold text-slate-600 hover:text-janasathi-navy transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Complaints</span>
        </Link>

        {/* Complaint Header Card */}
        <div className="civic-card p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <span className="text-xs font-mono font-bold text-janasathi-teal bg-janasathi-teal/10 px-2.5 py-1 rounded">
                  Tracking ID: {complaint.trackingId}
                </span>
                <button
                  onClick={handleCopyId}
                  className="p-1 rounded-md text-slate-400 hover:text-slate-700"
                  title="Copy Tracking ID"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
              <h1 className="text-2xl font-black text-janasathi-navy mt-1">
                {complaint.title}
              </h1>
            </div>
            <div>{getStatusBadge(complaint.status)}</div>
          </div>

          <p className="text-sm text-slate-700 leading-relaxed">
            {complaint.description}
          </p>

          {/* Attached Images */}
          {complaint.images && complaint.images.length > 0 && (
            <div className="pt-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Attached Photographs ({complaint.images.length}):
              </h4>
              <div className="flex flex-wrap gap-3">
                {complaint.images.map((img: any) => (
                  <a
                    key={img.id}
                    href={img.url}
                    target="_blank"
                    rel="noreferrer"
                    className="block w-40 h-28 rounded-2xl overflow-hidden border border-slate-200 shadow-subtle hover:opacity-90 transition-opacity"
                  >
                    <img src={img.url} alt="issue" className="w-full h-full object-cover" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Metadata Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-100 text-xs text-slate-600">
            <div>
              <span className="font-semibold text-slate-800">Locality:</span>
              <div className="text-slate-500 flex items-center gap-1 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-janasathi-orange" />
                <span>{complaint.locality}, {complaint.city}</span>
              </div>
            </div>

            <div>
              <span className="font-semibold text-slate-800">Assigned Department:</span>
              <div className="text-slate-500 flex items-center gap-1 mt-0.5">
                <Building className="w-3.5 h-3.5 text-janasathi-teal" />
                <span>{complaint.department?.name || 'Pending Department Routing'}</span>
              </div>
            </div>

            <div>
              <span className="font-semibold text-slate-800">Submitted Date:</span>
              <div className="text-slate-500 flex items-center gap-1 mt-0.5">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span>{new Date(complaint.createdAt).toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Resolution Note if marked resolved */}
          {complaint.resolutionNotes && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs space-y-1 text-emerald-900 shadow-subtle">
              <div className="font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Official Resolution Summary</span>
              </div>
              <p className="leading-relaxed">{complaint.resolutionNotes}</p>
            </div>
          )}
        </div>

        {/* Status Timeline */}
        <div className="civic-card p-6 sm:p-8 space-y-6">
          <div className="flex items-center space-x-2">
            <Clock className="w-5 h-5 text-janasathi-navy" />
            <h2 className="text-lg font-bold text-slate-800">Grievance Progress Timeline</h2>
          </div>

          <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
            {complaint.updates?.map((u: any, idx: number) => (
              <div key={u.id} className="relative space-y-1 text-xs">
                <span className="absolute -left-6 top-1 w-2.5 h-2.5 rounded-full bg-janasathi-teal border-2 border-white shadow-sm"></span>
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-slate-800 uppercase tracking-wider">
                    {u.status.replace(/_/g, ' ')}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {new Date(u.createdAt).toLocaleString()}
                  </span>
                </div>
                <p className="text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                  {u.notes}
                </p>
                <div className="text-[10px] text-slate-400 italic">
                  Updated by: {u.updatedBy}
                </div>
              </div>
            ))}
          </div>

          {/* Add Additional Note Form */}
          {isAuthenticated && (
            <div className="pt-6 border-t border-slate-100 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Add Additional Information / Citizen Comment:
              </h3>
              <form onSubmit={handleAddComment} className="flex gap-2">
                <input
                  type="text"
                  required
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Provide additional details or landmark clarifications..."
                  className="flex-1 px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-janasathi-teal focus:bg-white"
                />
                <button
                  type="submit"
                  disabled={submittingComment}
                  className="px-4 py-2 bg-janasathi-navy text-white text-xs font-bold rounded-xl hover:bg-janasathi-navy-light transition-colors flex items-center gap-1.5 shadow-sm"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send</span>
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
