import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Users,
  AlertTriangle,
  HeartHandshake,
  Building,
  CheckCircle2,
  XCircle,
  Clock,
  Search,
  Filter,
  BarChart2,
  FileText,
  Activity,
  Layers,
  Check,
  X,
  AlertCircle,
  ExternalLink,
  ChevronRight,
  Eye,
  RefreshCw,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from 'recharts';
import api from '../../services/api';
import { LoadingSkeleton } from '../../components/LoadingSkeleton';

export const AdminDashboardPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'METRICS' | 'COMPLAINTS' | 'NGOS' | 'USERS' | 'LOGS'>('METRICS');
  const [metrics, setMetrics] = useState<any | null>(null);
  const [complaints, setComplaints] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [ngos, setNgos] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Filters
  const [complaintSearch, setComplaintSearch] = useState('');
  const [complaintStatusFilter, setComplaintStatusFilter] = useState('ALL');
  const [userSearch, setUserSearch] = useState('');
  const [ngoSearch, setNgoSearch] = useState('');

  // Status moderation modal
  const [selectedComplaint, setSelectedComplaint] = useState<any | null>(null);
  const [newStatus, setNewStatus] = useState<string>('IN_PROGRESS');
  const [departmentId, setDepartmentId] = useState<string>('');
  const [resolutionNotes, setResolutionNotes] = useState<string>('');
  const [updateNotes, setUpdateNotes] = useState<string>('');
  const [modalLoading, setModalLoading] = useState<boolean>(false);

  // Standard departments for Davanagere civic jurisdiction
  const defaultDepartments = [
    { id: 'dept-roads', name: 'City Municipal Corporation - Roads & Bridges' },
    { id: 'dept-water', name: 'Davanagere Urban Water Supply & Drainage' },
    { id: 'dept-sanitation', name: 'Health, Sanitation & Solid Waste Management' },
    { id: 'dept-bescom', name: 'BESCOM - Public Lighting & Electrical Grid' },
    { id: 'dept-traffic', name: 'Traffic Police & Urban Transit Cell' },
  ];

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    setLoading(true);
    await Promise.all([
      fetchMetrics(),
      fetchComplaints(),
      fetchNGOs(),
      fetchUsers(),
      fetchAuditLogs(),
    ]);
    setLoading(false);
  };

  const fetchMetrics = async () => {
    try {
      const res = await api.get('/admin/metrics');
      if (res.success) setMetrics(res.metrics);
    } catch (err) {
      console.error('Failed to load metrics:', err);
    }
  };

  const fetchComplaints = async () => {
    try {
      const res = await api.get('/complaints');
      if (res.success) setComplaints(res.complaints || []);
    } catch (err) {
      console.error('Failed to load complaints:', err);
    }
  };

  const fetchNGOs = async () => {
    try {
      const res = await api.get('/community/ngos');
      if (res.success) setNgos(res.ngos || []);
    } catch (err) {
      console.error('Failed to load NGOs:', err);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await api.get('/admin/users');
      if (res.success) setUsers(res.users || []);
    } catch (err) {
      console.error('Failed to load users:', err);
    }
  };

  const fetchAuditLogs = async () => {
    try {
      const res = await api.get('/admin/audit-logs');
      if (res.success) setAuditLogs(res.logs || []);
    } catch (err) {
      console.error('Failed to load audit logs:', err);
    }
  };

  const handleUpdateComplaintStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedComplaint) return;
    setModalLoading(true);

    try {
      const res = await api.patch(`/complaints/${selectedComplaint.trackingId}/status`, {
        status: newStatus,
        departmentId: departmentId || undefined,
        resolutionNotes: resolutionNotes || undefined,
        notes: updateNotes || `Status updated to ${newStatus} by official administrator.`,
      });

      if (res.success) {
        alert(res.message);
        setSelectedComplaint(null);
        fetchComplaints();
        fetchMetrics();
        fetchAuditLogs();
      }
    } catch (err: any) {
      alert(err.message || 'Status update failed.');
    } finally {
      setModalLoading(false);
    }
  };

  const handleToggleUserStatus = async (userId: string, currentActive: boolean) => {
    const reason = prompt(`Enter reason for ${currentActive ? 'suspending' : 'activating'} user:`);
    if (reason === null) return;

    try {
      const res = await api.patch(`/admin/users/${userId}/status`, {
        isActive: !currentActive,
        reason,
      });
      if (res.success) {
        alert(res.message);
        fetchUsers();
        fetchAuditLogs();
      }
    } catch (err: any) {
      alert(err.message || 'Failed to update user status.');
    }
  };

  const handleVerifyNGO = async (orgId: string, status: 'VERIFIED' | 'REJECTED') => {
    const remarks = prompt(`Enter official verification remarks for ${status}:`);
    if (remarks === null) return;

    try {
      const res = await api.patch(`/admin/ngos/${orgId}/verify`, {
        verificationStatus: status,
        verificationNotes: remarks,
      });
      if (res.success) {
        alert(res.message);
        fetchNGOs();
        fetchMetrics();
        fetchAuditLogs();
      }
    } catch (err: any) {
      alert(err.message || 'NGO verification failed.');
    }
  };

  // Filtered lists
  const filteredComplaints = complaints.filter((c) => {
    const matchesSearch =
      c.trackingId.toLowerCase().includes(complaintSearch.toLowerCase()) ||
      c.title.toLowerCase().includes(complaintSearch.toLowerCase()) ||
      c.locality.toLowerCase().includes(complaintSearch.toLowerCase()) ||
      (c.user?.name && c.user.name.toLowerCase().includes(complaintSearch.toLowerCase()));
    const matchesStatus = complaintStatusFilter === 'ALL' || c.status === complaintStatusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredUsers = users.filter((u) => {
    return (
      u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.phone.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.role.toLowerCase().includes(userSearch.toLowerCase())
    );
  });

  const filteredNgos = ngos.filter((org) => {
    return (
      org.organizationName.toLowerCase().includes(ngoSearch.toLowerCase()) ||
      org.registrationNumber.toLowerCase().includes(ngoSearch.toLowerCase()) ||
      org.contactEmail?.toLowerCase().includes(ngoSearch.toLowerCase())
    );
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'SUBMITTED':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'UNDER_REVIEW':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'ASSIGNED':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'IN_PROGRESS':
        return 'bg-cyan-100 text-cyan-800 border-cyan-200';
      case 'RESOLVED':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'REJECTED':
        return 'bg-rose-100 text-rose-800 border-rose-200';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  return (
    <div className="min-h-screen bg-janasathi-bg py-6 sm:py-8 pb-20 md:pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Admin Header */}
        <div className="bg-janasathi-navy p-6 rounded-3xl text-white flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-card">
          <div className="flex items-center space-x-3.5">
            <div className="w-12 h-12 rounded-2xl bg-janasathi-orange text-slate-900 flex items-center justify-center font-extrabold shadow-sm">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight flex items-center gap-2">
                <span>JANASATHI Administration Console</span>
                <span className="text-[10px] bg-white/20 text-white px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                  Official Portal
                </span>
              </h1>
              <p className="text-xs text-slate-300">
                District Grievance Moderation, Departmental Routing & Civic Analytics (Davanagere)
              </p>
            </div>
          </div>

          {/* Admin Navigation Tabs */}
          <div className="flex flex-wrap gap-1.5 bg-white/10 p-1.5 rounded-2xl text-xs font-bold">
            {[
              { id: 'METRICS', label: 'Overview & Charts', icon: BarChart2 },
              { id: 'COMPLAINTS', label: `Complaints (${complaints.length})`, icon: AlertTriangle },
              { id: 'NGOS', label: `NGOs (${ngos.length})`, icon: HeartHandshake },
              { id: 'USERS', label: `Users (${users.length})`, icon: Users },
              { id: 'LOGS', label: 'Audit Trail', icon: Activity },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id as any)}
                  className={`px-3 py-1.5 rounded-xl transition-all flex items-center space-x-1.5 ${
                    activeTab === t.id
                      ? 'bg-janasathi-orange text-slate-950 font-black shadow-sm'
                      : 'text-white hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="p-8 bg-white rounded-3xl border border-slate-200">
            <LoadingSkeleton count={4} height="h-20" />
          </div>
        )}

        {/* Tab 1: Overview & Metrics */}
        {!loading && activeTab === 'METRICS' && metrics && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Top KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-subtle hover:shadow-card transition-shadow">
                <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
                  Registered Citizens
                </span>
                <div className="text-3xl font-black text-janasathi-navy mt-1">
                  {metrics.totalCitizens}
                </div>
                <div className="text-[11px] text-slate-400 mt-1">Davanagere district accounts</div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-subtle hover:shadow-card transition-shadow">
                <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
                  Verified Services
                </span>
                <div className="text-3xl font-black text-janasathi-teal mt-1">
                  {metrics.totalVerifiedServices}
                </div>
                <div className="text-[11px] text-slate-400 mt-1">Hospitals, blood banks, clinics</div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-subtle hover:shadow-card transition-shadow">
                <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
                  Active Complaints
                </span>
                <div className="text-3xl font-black text-janasathi-orange mt-1">
                  {metrics.activeComplaints}
                </div>
                <div className="text-[11px] text-slate-400 mt-1">Under review or in progress</div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-subtle hover:shadow-card transition-shadow">
                <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
                  Resolved Complaints
                </span>
                <div className="text-3xl font-black text-emerald-600 mt-1">
                  {metrics.resolvedComplaints}
                </div>
                <div className="text-[11px] text-slate-400 mt-1">Officially verified & closed</div>
              </div>
            </div>

            {/* Recharts Data Visualization */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Complaints by Category Chart */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-subtle space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900">Complaints by Category</h3>
                  <span className="text-[11px] font-semibold text-slate-400">Davanagere Wards</span>
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={metrics.complaintsByCategory}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                      <XAxis dataKey="category" tick={{ fontSize: 10, fill: '#64748B' }} />
                      <YAxis tick={{ fontSize: 10, fill: '#64748B' }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#1E293B',
                          color: '#F8FAFC',
                          borderRadius: '8px',
                          fontSize: '12px',
                        }}
                      />
                      <Bar dataKey="count" fill="#0F8B83" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Monthly Resolution Trend Chart */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-subtle space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900">Monthly Complaint Trends</h3>
                  <span className="text-[11px] font-semibold text-slate-400">Quarterly Tracking</span>
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={metrics.monthlyComplaintTrends}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                      <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#64748B' }} />
                      <YAxis tick={{ fontSize: 10, fill: '#64748B' }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#1E293B',
                          color: '#F8FAFC',
                          borderRadius: '8px',
                          fontSize: '12px',
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: '11px' }} />
                      <Line
                        type="monotone"
                        dataKey="submitted"
                        name="Reported"
                        stroke="#F2A541"
                        strokeWidth={2.5}
                        dot={{ r: 4 }}
                      />
                      <Line
                        type="monotone"
                        dataKey="resolved"
                        name="Resolved"
                        stroke="#10B981"
                        strokeWidth={2.5}
                        dot={{ r: 4 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Complaints Moderation */}
        {!loading && activeTab === 'COMPLAINTS' && (
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-subtle overflow-hidden space-y-4 p-4 sm:p-6 animate-in fade-in duration-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Civic Complaints Moderation ({filteredComplaints.length})
                </h2>
                <p className="text-xs text-slate-500">
                  Review citizen submissions, assign departments, and update official resolution status.
                </p>
              </div>

              {/* Search & Filter */}
              <div className="flex items-center space-x-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="text"
                    value={complaintSearch}
                    onChange={(e) => setComplaintSearch(e.target.value)}
                    placeholder="Search tracking ID, title, locality..."
                    className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-janasathi-teal w-48 sm:w-64"
                  />
                </div>

                <select
                  value={complaintStatusFilter}
                  onChange={(e) => setComplaintStatusFilter(e.target.value)}
                  className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-janasathi-teal font-medium"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="SUBMITTED">Submitted</option>
                  <option value="UNDER_REVIEW">Under Review</option>
                  <option value="ASSIGNED">Assigned</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="RESOLVED">Resolved</option>
                  <option value="REJECTED">Rejected</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 uppercase font-bold border-b border-slate-200">
                  <tr>
                    <th className="p-3">Tracking ID</th>
                    <th className="p-3">Title & Locality</th>
                    <th className="p-3">Citizen Contact</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Department</th>
                    <th className="p-3">Date</th>
                    <th className="p-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredComplaints.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-3 font-mono font-bold text-janasathi-navy">{c.trackingId}</td>
                      <td className="p-3">
                        <div className="font-bold text-slate-900">{c.title}</div>
                        <div className="text-slate-500 text-[11px]">{c.locality}</div>
                      </td>
                      <td className="p-3 text-slate-600">
                        <div className="font-medium text-slate-800">{c.user?.name || 'Citizen'}</div>
                        <div className="text-[11px] font-mono text-slate-500">{c.user?.phone || 'N/A'}</div>
                      </td>
                      <td className="p-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadge(
                            c.status
                          )}`}
                        >
                          {c.status}
                        </span>
                      </td>
                      <td className="p-3 text-slate-600">
                        {c.department?.name || (
                          <span className="text-amber-600 font-medium">Unassigned</span>
                        )}
                      </td>
                      <td className="p-3 text-slate-500">{new Date(c.createdAt).toLocaleDateString()}</td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => {
                            setSelectedComplaint(c);
                            setNewStatus(c.status);
                            setDepartmentId(c.departmentId || '');
                            setResolutionNotes(c.resolutionNotes || '');
                            setUpdateNotes('');
                          }}
                          className="px-3 py-1 bg-janasathi-navy hover:bg-janasathi-navy-light text-white font-bold rounded-lg text-xs transition-colors shadow-subtle"
                        >
                          Moderate
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredComplaints.length === 0 && (
                    <tr>
                      <td colSpan={7} className="text-center py-8 text-slate-400">
                        No complaints match your search criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3: NGOs Approval */}
        {!loading && activeTab === 'NGOS' && (
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-subtle overflow-hidden space-y-4 p-4 sm:p-6 animate-in fade-in duration-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  NGO Verification Registry ({filteredNgos.length})
                </h2>
                <p className="text-xs text-slate-500">
                  Verify legally registered NGOs before granting them verified civic partner badges.
                </p>
              </div>

              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-400" />
                <input
                  type="text"
                  value={ngoSearch}
                  onChange={(e) => setNgoSearch(e.target.value)}
                  placeholder="Search NGO name, reg no..."
                  className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-janasathi-teal w-48 sm:w-64"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 uppercase font-bold border-b border-slate-200">
                  <tr>
                    <th className="p-3">Organization Name</th>
                    <th className="p-3">Registration No</th>
                    <th className="p-3">Contact</th>
                    <th className="p-3">Verification Status</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredNgos.map((org) => (
                    <tr key={org.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-3">
                        <div className="font-bold text-slate-900">{org.organizationName}</div>
                        <div className="text-[11px] text-slate-500 line-clamp-1">{org.description}</div>
                      </td>
                      <td className="p-3 font-mono text-slate-600 font-medium">{org.registrationNumber}</td>
                      <td className="p-3 text-slate-600">
                        <div className="font-mono">{org.contactPhone}</div>
                        <div className="text-[11px] text-slate-400">{org.contactEmail}</div>
                      </td>
                      <td className="p-3">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                            org.verificationStatus === 'VERIFIED'
                              ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                              : org.verificationStatus === 'REJECTED'
                              ? 'bg-rose-100 text-rose-800 border-rose-200'
                              : 'bg-amber-100 text-amber-800 border-amber-200'
                          }`}
                        >
                          {org.verificationStatus}
                        </span>
                      </td>
                      <td className="p-3 text-right space-x-2">
                        {org.verificationStatus !== 'VERIFIED' && (
                          <button
                            onClick={() => handleVerifyNGO(org.id, 'VERIFIED')}
                            className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-xs transition-colors shadow-subtle"
                          >
                            Approve
                          </button>
                        )}
                        {org.verificationStatus !== 'REJECTED' && (
                          <button
                            onClick={() => handleVerifyNGO(org.id, 'REJECTED')}
                            className="px-3 py-1 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-lg text-xs transition-colors shadow-subtle"
                          >
                            Reject
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                  {filteredNgos.length === 0 && (
                    <tr>
                      <td colSpan={5} className="text-center py-8 text-slate-400">
                        No NGOs match your search query.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 4: User Directory */}
        {!loading && activeTab === 'USERS' && (
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-subtle overflow-hidden space-y-4 p-4 sm:p-6 animate-in fade-in duration-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  User Management Directory ({filteredUsers.length})
                </h2>
                <p className="text-xs text-slate-500">
                  View registered citizens, active volunteers, and staff accounts.
                </p>
              </div>

              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-400" />
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Search by name, email, phone..."
                  className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-janasathi-teal w-48 sm:w-64"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 uppercase font-bold border-b border-slate-200">
                  <tr>
                    <th className="p-3">Name & Email</th>
                    <th className="p-3">Phone</th>
                    <th className="p-3">Role</th>
                    <th className="p-3">Location</th>
                    <th className="p-3">Account Status</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-3">
                        <div className="font-bold text-slate-900">{u.name}</div>
                        <div className="text-[11px] text-slate-400">{u.email}</div>
                      </td>
                      <td className="p-3 font-mono text-slate-600">{u.phone}</td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded font-bold text-[10px] bg-slate-100 text-slate-800 border border-slate-200">
                          {u.role}
                        </span>
                      </td>
                      <td className="p-3 text-slate-500">{u.district}, {u.city}</td>
                      <td className="p-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                            u.isActive
                              ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                              : 'bg-rose-100 text-rose-800 border-rose-200'
                          }`}
                        >
                          {u.isActive ? 'Active' : 'Suspended'}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        {u.role !== 'ADMIN' && (
                          <button
                            onClick={() => handleToggleUserStatus(u.id, u.isActive)}
                            className={`px-3 py-1 font-bold rounded-lg text-xs transition-colors ${
                              u.isActive
                                ? 'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200'
                                : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200'
                            }`}
                          >
                            {u.isActive ? 'Suspend' : 'Activate'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                  {filteredUsers.length === 0 && (
                    <tr>
                      <td colSpan={6} className="text-center py-8 text-slate-400">
                        No users match your search query.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 5: Audit Trail */}
        {!loading && activeTab === 'LOGS' && (
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-subtle overflow-hidden space-y-4 p-4 sm:p-6 animate-in fade-in duration-200">
            <div className="pb-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">System Audit Trail</h2>
                <p className="text-xs text-slate-500">
                  Tamper-evident log of administrative actions, status changes, and verification events.
                </p>
              </div>
              <button
                onClick={fetchAuditLogs}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-xl text-xs font-semibold text-slate-700 flex items-center gap-1.5 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Refresh Logs</span>
              </button>
            </div>
            <div className="divide-y divide-slate-100 text-xs">
              {auditLogs.map((log) => (
                <div key={log.id} className="p-3 sm:p-4 flex items-start justify-between gap-4 hover:bg-slate-50 transition-colors">
                  <div>
                    <span className="font-mono font-bold text-janasathi-navy bg-slate-100 px-2 py-0.5 rounded text-[11px]">
                      {log.action}
                    </span>
                    <p className="text-slate-700 mt-1.5 font-medium">{log.details}</p>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      Triggered by: {log.user?.name || 'System / Citizen'} ({log.user?.role || 'Guest'})
                    </div>
                  </div>
                  <span className="text-[11px] text-slate-400 shrink-0 font-mono">
                    {new Date(log.createdAt).toLocaleString()}
                  </span>
                </div>
              ))}
              {auditLogs.length === 0 && (
                <div className="text-center py-8 text-slate-400">No audit logs recorded yet.</div>
              )}
            </div>
          </div>
        )}

        {/* Moderation Modal */}
        {selectedComplaint && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
            <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-4 shadow-modal relative">
              <button
                onClick={() => setSelectedComplaint(null)}
                aria-label="Close moderation modal"
                className="absolute top-5 right-5 p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-janasathi-teal bg-teal-50 px-2 py-0.5 rounded">
                  Grievance ID: {selectedComplaint.trackingId}
                </span>
                <h3 className="text-lg font-bold text-slate-900 mt-1">
                  Moderate: {selectedComplaint.title}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Locality: {selectedComplaint.locality} • Category: {selectedComplaint.category}
                </p>
              </div>

              <form onSubmit={handleUpdateComplaintStatus} className="space-y-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 uppercase mb-1">
                    Update Grievance Status
                  </label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm font-medium focus:ring-2 focus:ring-janasathi-teal focus:outline-none"
                  >
                    <option value="SUBMITTED">SUBMITTED</option>
                    <option value="UNDER_REVIEW">UNDER_REVIEW</option>
                    <option value="ASSIGNED">ASSIGNED</option>
                    <option value="IN_PROGRESS">IN_PROGRESS</option>
                    <option value="RESOLVED">RESOLVED (Official Verification Required)</option>
                    <option value="REJECTED">REJECTED</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 uppercase mb-1">
                    Assign Responsible Department
                  </label>
                  <select
                    value={departmentId}
                    onChange={(e) => setDepartmentId(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-janasathi-teal focus:outline-none"
                  >
                    <option value="">-- Choose Davanagere Department --</option>
                    {defaultDepartments.map((dept) => (
                      <option key={dept.id} value={dept.id}>
                        {dept.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 uppercase mb-1">
                    Timeline Update Note (Visible to Citizen)
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={updateNotes}
                    onChange={(e) => setUpdateNotes(e.target.value)}
                    placeholder="e.g. Ward 14 engineering crew dispatched for asphalt patch work..."
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-janasathi-teal focus:outline-none"
                  ></textarea>
                </div>

                {newStatus === 'RESOLVED' && (
                  <div>
                    <label className="block font-semibold text-emerald-800 uppercase mb-1">
                      Official Resolution Summary
                    </label>
                    <textarea
                      required
                      rows={2}
                      value={resolutionNotes}
                      onChange={(e) => setResolutionNotes(e.target.value)}
                      placeholder="e.g. Road resurfacing verified by assistant executive engineer."
                      className="w-full px-3 py-2 bg-emerald-50 border border-emerald-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    ></textarea>
                  </div>
                )}

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={modalLoading}
                    className="w-full py-3 bg-janasathi-navy hover:bg-janasathi-navy-light text-white font-bold rounded-xl text-xs transition-colors shadow-subtle disabled:opacity-50"
                  >
                    {modalLoading ? 'Saving Update...' : 'Confirm & Broadcast Update'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
