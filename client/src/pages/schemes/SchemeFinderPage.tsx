import React, { useState, useEffect } from 'react';
import {
  Search,
  Filter,
  FileText,
  CheckCircle2,
  Bookmark,
  ExternalLink,
  Sparkles,
  HelpCircle,
  X,
  AlertCircle,
  ChevronRight,
  Info,
  Calendar,
  Layers,
  ArrowRight,
  ShieldCheck,
  Award,
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { LoadingSkeleton } from '../../components/LoadingSkeleton';
import { EmptyState } from '../../components/EmptyState';

export const SchemeFinderPage: React.FC = () => {
  const [schemes, setSchemes] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedScheme, setSelectedScheme] = useState<any | null>(null);

  // Eligibility questionnaire modal state
  const [showEligibilityModal, setShowEligibilityModal] = useState<boolean>(false);
  const [evaluating, setEvaluating] = useState<boolean>(false);
  const [eligibilityResults, setEligibilityResults] = useState<any | null>(null);

  const [questionnaire, setQuestionnaire] = useState({
    gender: 'Female',
    age: '28',
    annualIncome: '180000',
    occupation: 'Homemaker',
    isBPL: true,
    hasDisability: false,
    isStudent: false,
  });

  const { isAuthenticated } = useAuth();

  useEffect(() => {
    api.get('/schemes/categories').then((res) => {
      if (res.success) setCategories(res.categories || []);
    });
  }, []);

  useEffect(() => {
    fetchSchemes();
  }, [selectedCategory]);

  const fetchSchemes = async () => {
    try {
      setLoading(true);
      const params: any = {
        category: selectedCategory,
        search: searchQuery,
      };
      const res = await api.get('/schemes', params);
      if (res.success) {
        setSchemes(res.schemes || []);
      }
    } catch (err) {
      console.error('Failed to load schemes:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchSchemes();
  };

  const handleToggleSave = async (schemeId: string) => {
    if (!isAuthenticated) {
      alert('Please sign in to bookmark government schemes.');
      return;
    }

    try {
      const res = await api.post(`/schemes/${schemeId}/save`);
      if (res.success) {
        setSchemes((prev) =>
          prev.map((s) => (s.id === schemeId ? { ...s, isSaved: res.isSaved } : s))
        );
        if (selectedScheme?.id === schemeId) {
          setSelectedScheme((prev: any) => ({ ...prev, isSaved: res.isSaved }));
        }
      }
    } catch (err) {
      console.error('Save scheme failed:', err);
    }
  };

  const handleRunEligibilityCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    setEvaluating(true);

    try {
      const res = await api.post('/schemes/check-eligibility', {
        gender: questionnaire.gender,
        age: parseInt(questionnaire.age, 10),
        annualIncome: parseFloat(questionnaire.annualIncome),
        occupation: questionnaire.occupation,
        isBPL: questionnaire.isBPL,
        hasDisability: questionnaire.hasDisability,
        isStudent: questionnaire.isStudent,
      });

      if (res.success) {
        setEligibilityResults(res);
      }
    } catch (err) {
      console.error('Eligibility check error:', err);
    } finally {
      setEvaluating(false);
    }
  };

  return (
    <div className="min-h-screen bg-janasathi-bg py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Banner with Eligibility Check Button */}
        <div className="bg-gradient-to-r from-janasathi-navy via-janasathi-navy-light to-janasathi-teal p-6 sm:p-8 rounded-3xl text-white shadow-modal flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
          <div className="space-y-2 max-w-2xl relative z-10">
            <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-white/10 text-janasathi-orange text-xs font-bold uppercase tracking-wider backdrop-blur-sm">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Karnataka & National Social Welfare Programs</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
              Government Welfare Scheme Directory
            </h1>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              Verify genuine schemes like Gruha Lakshmi, Yuva Nidhi, Ayushman Bharat, and farmer grants. Calculate personalized eligibility and access verified Seva Sindhu application portals.
            </p>
          </div>

          <button
            onClick={() => setShowEligibilityModal(true)}
            className="px-6 py-3.5 rounded-2xl font-black bg-janasathi-orange hover:bg-janasathi-orange-dark active:scale-[0.98] text-slate-950 text-xs sm:text-sm shadow-lg transition-all flex items-center space-x-2 shrink-0 z-10"
          >
            <Sparkles className="w-4 h-4 text-slate-950" />
            <span>Check My Scheme Eligibility</span>
          </button>
        </div>

        {/* Disclaimer Notice */}
        <div className="p-4 bg-amber-50/80 border border-amber-200/90 rounded-2xl flex items-start space-x-3 text-xs text-amber-900 shadow-subtle">
          <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Statutory Notice:</strong> Final eligibility and application decisions are made by the respective government authority. JANASATHI provides guidance based on official gazette notifications and directs citizens to genuine government web portals.
          </p>
        </div>

        {/* Search & Category Filter Bar */}
        <div className="civic-card p-4 space-y-4">
          <form onSubmit={handleSearch} className="flex gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search schemes by name, keyword (e.g. stipend, electricity subsidy, farmer grant)..."
                className="w-full pl-10 pr-9 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-janasathi-teal focus:bg-white transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    fetchSchemes();
                  }}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <button
              type="submit"
              className="px-5 py-2 bg-janasathi-navy text-white text-xs font-bold rounded-xl hover:bg-janasathi-navy-light transition-colors shadow-sm"
            >
              Search
            </button>
          </form>

          {/* Category Chips Scroll */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
            <button
              onClick={() => setSelectedCategory('ALL')}
              className={`px-3.5 py-1.5 rounded-xl font-bold whitespace-nowrap transition-colors ${
                selectedCategory === 'ALL'
                  ? 'bg-janasathi-teal text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              All Categories ({schemes.length})
            </button>

            {categories.map((cat) => (
              <button
                key={cat.code}
                onClick={() => setSelectedCategory(cat.code)}
                className={`px-3.5 py-1.5 rounded-xl font-semibold whitespace-nowrap transition-colors ${
                  selectedCategory === cat.code
                    ? 'bg-janasathi-teal text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat.name} ({cat._count?.schemes || 0})
              </button>
            ))}
          </div>
        </div>

        {/* Schemes Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading ? (
            <div className="col-span-full">
              <LoadingSkeleton count={3} />
            </div>
          ) : schemes.length === 0 ? (
            <div className="col-span-full">
              <EmptyState
                title="No schemes matched your search"
                description="Try clearing your search keyword or switching categories."
                actionText="Reset Filters"
                onAction={() => {
                  setSelectedCategory('ALL');
                  setSearchQuery('');
                }}
              />
            </div>
          ) : (
            schemes.map((scheme) => (
              <div
                key={scheme.id}
                className="civic-card p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-janasathi-teal bg-janasathi-teal/10 px-2.5 py-1 rounded-full">
                      {scheme.category?.name || scheme.categoryCode}
                    </span>

                    <button
                      onClick={() => handleToggleSave(scheme.id)}
                      className={`p-1.5 rounded-xl transition-colors ${
                        scheme.isSaved
                          ? 'text-janasathi-orange bg-orange-50'
                          : 'text-slate-400 hover:text-janasathi-orange hover:bg-slate-50'
                      }`}
                      title={scheme.isSaved ? 'Remove bookmark' : 'Bookmark scheme'}
                    >
                      <Bookmark className="w-4 h-4 fill-current" />
                    </button>
                  </div>

                  <h3 className="text-base font-bold text-slate-800 leading-snug">
                    {scheme.name}
                  </h3>

                  <p className="text-xs text-slate-500 mt-2 leading-relaxed line-clamp-3">
                    {scheme.shortDescription}
                  </p>

                  <div className="mt-4 pt-4 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
                    <div className="flex items-center space-x-2">
                      <span className="font-semibold text-slate-700">Target Group:</span>
                      <span className="text-slate-500 truncate">{scheme.targetGroup || 'General Citizens'}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="font-semibold text-slate-700">Jurisdiction:</span>
                      <span className="text-slate-500">{scheme.state}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <button
                    onClick={() => setSelectedScheme(scheme)}
                    className="text-xs font-bold text-janasathi-navy hover:text-janasathi-teal flex items-center gap-1 transition-colors"
                  >
                    <span>View Requirements</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>

                  <a
                    href={scheme.officialWebsite}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-bold text-janasathi-teal hover:underline flex items-center gap-1"
                  >
                    <span>Apply Official</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Scheme Details Drawer / Modal */}
        {selectedScheme && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6 relative shadow-modal animate-fade-in">
              <button
                onClick={() => setSelectedScheme(null)}
                className="absolute top-5 right-5 p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-janasathi-teal bg-janasathi-teal/10 px-2.5 py-1 rounded-full">
                  {selectedScheme.category?.name || selectedScheme.categoryCode}
                </span>
                <h2 className="text-2xl font-black text-janasathi-navy">
                  {selectedScheme.name}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {selectedScheme.detailedDescription}
                </p>
              </div>

              {/* Benefits */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Key Benefits Provided:
                </h4>
                <ul className="space-y-1.5 text-xs text-slate-600">
                  {selectedScheme.benefits?.map((b: string, i: number) => (
                    <li key={i} className="flex items-start space-x-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Eligibility Criteria */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Eligibility Criteria:
                </h4>
                <ul className="space-y-1.5 text-xs text-slate-600">
                  {selectedScheme.eligibilityCriteria?.map((crit: string, i: number) => (
                    <li key={i} className="flex items-start space-x-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-janasathi-teal mt-1.5 shrink-0"></span>
                      <span>{crit}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Required Documents Checklist */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Required Documents Checklist:
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {selectedScheme.requiredDocuments?.map((doc: string, i: number) => (
                    <div key={i} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/90 flex items-center space-x-2">
                      <FileText className="w-4 h-4 text-janasathi-teal shrink-0" />
                      <span className="font-medium text-slate-700">{doc}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <button
                  onClick={() => handleToggleSave(selectedScheme.id)}
                  className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center space-x-2 transition-colors ${
                    selectedScheme.isSaved
                      ? 'bg-orange-50 text-janasathi-orange border border-orange-200'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <Bookmark className="w-4 h-4 fill-current" />
                  <span>{selectedScheme.isSaved ? 'Saved in Bookmarks' : 'Bookmark Scheme'}</span>
                </button>

                <a
                  href={selectedScheme.officialWebsite}
                  target="_blank"
                  rel="noreferrer"
                  className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-janasathi-teal hover:bg-janasathi-teal-light shadow transition-all flex items-center space-x-1.5"
                >
                  <span>Open Official Application Portal</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        )}

        {/* Eligibility Questionnaire Dialog */}
        {showEligibilityModal && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6 relative shadow-modal animate-fade-in">
              <button
                onClick={() => {
                  setShowEligibilityModal(false);
                  setEligibilityResults(null);
                }}
                className="absolute top-5 right-5 p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="space-y-1">
                <div className="flex items-center space-x-2 text-janasathi-orange text-xs font-bold uppercase tracking-wider">
                  <Sparkles className="w-4 h-4" />
                  <span>Interactive Welfare Calculator</span>
                </div>
                <h3 className="text-xl font-black text-janasathi-navy">
                  Scheme Eligibility Questionnaire
                </h3>
                <p className="text-xs text-slate-500">
                  Provide demographic parameters to calculate which government schemes you are likely entitled to.
                </p>
              </div>

              {!eligibilityResults ? (
                <form onSubmit={handleRunEligibilityCheck} className="space-y-4 text-xs">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold text-slate-700 uppercase mb-1">Gender</label>
                      <select
                        value={questionnaire.gender}
                        onChange={(e) => setQuestionnaire({ ...questionnaire, gender: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl"
                      >
                        <option value="Female">Female</option>
                        <option value="Male">Male</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 uppercase mb-1">Age</label>
                      <input
                        type="number"
                        value={questionnaire.age}
                        onChange={(e) => setQuestionnaire({ ...questionnaire, age: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold text-slate-700 uppercase mb-1">
                        Annual Household Income (₹)
                      </label>
                      <input
                        type="number"
                        value={questionnaire.annualIncome}
                        onChange={(e) => setQuestionnaire({ ...questionnaire, annualIncome: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 uppercase mb-1">Primary Occupation</label>
                      <select
                        value={questionnaire.occupation}
                        onChange={(e) => setQuestionnaire({ ...questionnaire, occupation: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl"
                      >
                        <option value="Homemaker">Homemaker</option>
                        <option value="Unemployed">Educated Unemployed</option>
                        <option value="Farmer">Farmer / Agriculture</option>
                        <option value="Student">Student (College / Higher Ed)</option>
                        <option value="Senior Citizen">Senior Citizen (Retired)</option>
                        <option value="Self-Employed">Self-Employed / Business</option>
                        <option value="Salaried">Salaried Worker</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-slate-100">
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={questionnaire.isBPL}
                        onChange={(e) => setQuestionnaire({ ...questionnaire, isBPL: e.target.checked })}
                        className="w-4 h-4 rounded text-janasathi-teal focus:ring-janasathi-teal"
                      />
                      <span className="text-slate-700 font-medium">BPL / Antyodaya Ration Card Holder</span>
                    </label>

                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={questionnaire.hasDisability}
                        onChange={(e) => setQuestionnaire({ ...questionnaire, hasDisability: e.target.checked })}
                        className="w-4 h-4 rounded text-janasathi-teal focus:ring-janasathi-teal"
                      />
                      <span className="text-slate-700 font-medium">Person with Benchmark Disability (PwD)</span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={evaluating}
                    className="w-full py-3 bg-janasathi-navy hover:bg-janasathi-navy-light text-white font-bold rounded-xl transition-colors shadow flex items-center justify-center space-x-2 mt-4 text-xs"
                  >
                    {evaluating ? (
                      <span>Evaluating rules...</span>
                    ) : (
                      <>
                        <span>Find Matching Welfare Schemes</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              ) : (
                <div className="space-y-4">
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800">
                    Found <strong>{eligibilityResults.matchingCount}</strong> potentially relevant schemes matching your criteria.
                  </div>

                  <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                    {eligibilityResults.recommendations.map((rec: any) => (
                      <div key={rec.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                        <div className="flex items-center justify-between">
                          <h4 className="text-sm font-bold text-slate-800">{rec.name}</h4>
                          <span className="text-xs font-extrabold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                            {rec.matchScore}% Match
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">{rec.shortDescription}</p>
                        {rec.reasons?.length > 0 && (
                          <div className="text-[11px] text-janasathi-teal space-y-0.5">
                            {rec.reasons.map((r: string, idx: number) => (
                              <div key={idx}>✓ {r}</div>
                            ))}
                          </div>
                        )}
                        <a
                          href={rec.officialWebsite}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center space-x-1 text-xs font-bold text-janasathi-navy hover:underline pt-1"
                        >
                          <span>Apply on Official Portal</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={() => setEligibilityResults(null)}
                    className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl"
                  >
                    Change Parameters
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
