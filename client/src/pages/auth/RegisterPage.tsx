import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { User, Users, HeartHandshake, AlertCircle, CheckCircle2, ArrowRight, Eye, EyeOff } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

export const RegisterPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') || 'CITIZEN';

  const [activeTab, setActiveTab] = useState<'CITIZEN' | 'VOLUNTEER' | 'NGO'>(
    (initialRole.toUpperCase() as any) || 'CITIZEN'
  );

  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    preferredLanguage: 'English',
    district: 'Davanagere',
    city: 'Davanagere',
    address: '',
    // Volunteer fields
    skills: 'Elderly Care, First Aid, Food Relief',
    preferredAreas: 'PJ Extension, MCC A Block',
    availability: 'WEEKENDS_AND_EVENINGS',
    // NGO fields
    organizationName: '',
    registrationNumber: '',
    description: '',
    contactEmail: '',
    contactPhone: '',
    website: '',
  });

  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      let endpoint = '/auth/register/citizen';
      let payload: any = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
        preferredLanguage: formData.preferredLanguage,
        district: formData.district,
        city: formData.city,
        address: formData.address,
      };

      if (activeTab === 'VOLUNTEER') {
        endpoint = '/auth/register/volunteer';
        payload.skills = formData.skills.split(',').map((s) => s.trim());
        payload.preferredAreas = formData.preferredAreas.split(',').map((a) => a.trim());
        payload.availability = formData.availability;
      } else if (activeTab === 'NGO') {
        endpoint = '/auth/register/ngo';
        payload = {
          ...payload,
          organizationName: formData.organizationName,
          registrationNumber: formData.registrationNumber,
          description: formData.description,
          serviceAreas: ['Davanagere'],
          contactEmail: formData.contactEmail || formData.email,
          contactPhone: formData.contactPhone || formData.phone,
          website: formData.website,
        };
      }

      const res = await api.post(endpoint, payload);

      if (res.success) {
        setSuccessMsg(res.message || 'Registration successful! Preparing your dashboard...');
        // Automatically sign in citizen or volunteer
        if (res.token && res.user) {
          api.setTokens(res.token, res.refreshToken);
          setTimeout(() => {
            navigate('/dashboard');
          }, 1000);
        } else {
          setTimeout(() => {
            navigate('/login');
          }, 2000);
        }
      }
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please check inputs.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] py-10 px-4 sm:px-6 lg:px-8 max-w-xl mx-auto pb-20 md:pb-10">
      <div className="text-center space-y-2 mb-8">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-janasathi-navy tracking-tight">
          Join JANASATHI
        </h2>
        <p className="text-xs sm:text-sm text-slate-500">
          Create an account to access public services, submit complaints, or help your community.
        </p>

        {/* Role Selection Tabs */}
        <div className="flex rounded-2xl bg-slate-200/80 p-1.5 mt-6 shadow-inner">
          <button
            type="button"
            onClick={() => setActiveTab('CITIZEN')}
            className={`flex-1 py-2.5 text-xs font-bold rounded-xl flex items-center justify-center space-x-1.5 transition-all ${
              activeTab === 'CITIZEN' ? 'bg-white text-janasathi-navy shadow-subtle' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <User className="w-4 h-4 text-janasathi-navy" />
            <span>Citizen</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('VOLUNTEER')}
            className={`flex-1 py-2.5 text-xs font-bold rounded-xl flex items-center justify-center space-x-1.5 transition-all ${
              activeTab === 'VOLUNTEER' ? 'bg-white text-purple-700 shadow-subtle' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <HeartHandshake className="w-4 h-4 text-purple-600" />
            <span>Volunteer</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('NGO')}
            className={`flex-1 py-2.5 text-xs font-bold rounded-xl flex items-center justify-center space-x-1.5 transition-all ${
              activeTab === 'NGO' ? 'bg-white text-emerald-700 shadow-subtle' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users className="w-4 h-4 text-emerald-600" />
            <span>NGO Desk</span>
          </button>
        </div>
      </div>

      <div className="bg-white py-8 px-6 sm:px-8 rounded-3xl shadow-card border border-slate-200/90">
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl flex items-center space-x-2 text-xs text-red-700 animate-in fade-in duration-150">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center space-x-2 text-xs text-emerald-700 animate-in fade-in duration-150">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {/* Common Profile Fields */}
          <div>
            <label htmlFor="reg-name" className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Full Name {activeTab === 'NGO' && '(Representative Name)'}
            </label>
            <input
              id="reg-name"
              type="text"
              name="name"
              required
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g. Ramesh Patil"
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-janasathi-teal focus:bg-white transition-all"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="reg-email" className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Email Address
              </label>
              <input
                id="reg-email"
                type="email"
                name="email"
                required
                autoComplete="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="name@example.com"
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-janasathi-teal focus:bg-white transition-all"
              />
            </div>
            <div>
              <label htmlFor="reg-phone" className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Phone Number
              </label>
              <input
                id="reg-phone"
                type="tel"
                name="phone"
                required
                value={formData.phone}
                onChange={handleChange}
                placeholder="+91 98765 43210"
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-janasathi-teal focus:bg-white transition-all font-mono"
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-password" className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Password (min 6 characters)
            </label>
            <div className="relative">
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                name="password"
                required
                minLength={6}
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                className="w-full pl-3.5 pr-10 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-janasathi-teal focus:bg-white transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="reg-lang" className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Language
              </label>
              <select
                id="reg-lang"
                name="preferredLanguage"
                value={formData.preferredLanguage}
                onChange={handleChange}
                className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-janasathi-teal"
              >
                <option value="English">English</option>
                <option value="Kannada">ಕನ್ನಡ (Kannada)</option>
                <option value="Hindi">हिन्दी (Hindi)</option>
              </select>
            </div>
            <div>
              <label htmlFor="reg-district" className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                District
              </label>
              <input
                id="reg-district"
                type="text"
                name="district"
                value={formData.district}
                onChange={handleChange}
                className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-xl"
              />
            </div>
            <div>
              <label htmlFor="reg-city" className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                City / Taluk
              </label>
              <input
                id="reg-city"
                type="text"
                name="city"
                value={formData.city}
                onChange={handleChange}
                className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-xl"
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-address" className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Locality / Neighborhood Address
            </label>
            <input
              id="reg-address"
              type="text"
              name="address"
              value={formData.address}
              onChange={handleChange}
              placeholder="e.g. 4th Cross, PJ Extension, Near Old Bus Stand"
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-janasathi-teal"
            />
          </div>

          {/* Volunteer Specific Fields */}
          {activeTab === 'VOLUNTEER' && (
            <div className="space-y-4 pt-3 border-t border-slate-200">
              <div>
                <label className="block font-semibold text-purple-800 uppercase tracking-wider mb-1">
                  Skills & Interests (comma-separated)
                </label>
                <input
                  type="text"
                  name="skills"
                  value={formData.skills}
                  onChange={handleChange}
                  placeholder="e.g. Elderly Care, Grocery Delivery, Translation"
                  className="w-full px-3.5 py-2.5 text-sm bg-purple-50/50 border border-purple-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block font-semibold text-purple-800 uppercase tracking-wider mb-1">
                  Preferred Localities in Davanagere
                </label>
                <input
                  type="text"
                  name="preferredAreas"
                  value={formData.preferredAreas}
                  onChange={handleChange}
                  placeholder="e.g. PJ Extension, Vidyanagar, MCC B Block"
                  className="w-full px-3.5 py-2.5 text-sm bg-purple-50/50 border border-purple-200 rounded-xl"
                />
              </div>
            </div>
          )}

          {/* NGO Specific Fields */}
          {activeTab === 'NGO' && (
            <div className="space-y-4 pt-3 border-t border-slate-200">
              <div className="p-3 bg-emerald-50 rounded-xl text-emerald-800 text-[11px] leading-relaxed border border-emerald-200">
                Note: NGOs receive an official verification badge after municipal verification of registration documents.
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Organization Name
                  </label>
                  <input
                    type="text"
                    name="organizationName"
                    required
                    value={formData.organizationName}
                    onChange={handleChange}
                    placeholder="e.g. Davanagere Green Society"
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Reg. Certificate No.
                  </label>
                  <input
                    type="text"
                    name="registrationNumber"
                    required
                    value={formData.registrationNumber}
                    onChange={handleChange}
                    placeholder="e.g. KA/DVG/SOC/2020/012"
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-xl"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Organization Purpose & Activities
                </label>
                <textarea
                  name="description"
                  rows={2}
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe your community work..."
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl"
                ></textarea>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 rounded-xl font-bold text-white bg-janasathi-navy hover:bg-janasathi-navy-light shadow-md transition-all disabled:opacity-50 flex items-center justify-center space-x-2 mt-6 focus-visible:ring-2 focus-visible:ring-janasathi-orange"
          >
            {loading ? (
              <span>Creating your profile...</span>
            ) : (
              <>
                <span>Complete Registration</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 pt-6 border-t border-slate-100 text-center text-xs text-slate-600">
          Already registered?{' '}
          <Link to="/login" className="font-bold text-janasathi-teal hover:underline">
            Sign In here
          </Link>
        </div>
      </div>
    </div>
  );
};
