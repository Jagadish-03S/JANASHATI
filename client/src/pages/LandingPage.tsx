import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Hospital,
  ShieldAlert,
  FileText,
  AlertTriangle,
  HeartHandshake,
  UserCheck,
  ChevronRight,
  Search,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  PhoneCall,
  Clock,
  ShieldCheck,
  Building,
  HelpCircle,
  MapPin,
  Users,
  Compass,
  ArrowUpRight,
  Shield,
  MessageSquare,
  Activity,
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const [faqOpen, setFaqOpen] = useState<number | null>(0);

  const toggleFaq = (index: number) => {
    setFaqOpen(faqOpen === index ? null : index);
  };

  const quickAccessItems = [
    {
      title: 'Find Hospitals & Trauma',
      desc: 'Locate 24/7 emergency care, district hospital ICU, and verified trauma facilities in Davanagere.',
      icon: Hospital,
      link: '/services?category=HOSPITALS',
      color: 'bg-blue-50 text-blue-700 border-blue-200/80 hover:border-blue-400',
      badge: '24/7 Available',
    },
    {
      title: 'Emergency Contacts',
      desc: 'Instant direct lines for Karnataka Police (112), Ambulance (108), Fire (101), and Women Helpline (1091).',
      icon: ShieldAlert,
      link: '/services?category=POLICE_STATIONS',
      color: 'bg-red-50 text-red-700 border-red-200/80 hover:border-red-400',
      badge: 'Toll Free',
    },
    {
      title: 'Government Schemes',
      desc: 'Instant eligibility checker for Gruha Lakshmi, Yuva Nidhi, Ayushman Bharat, and farmer grants.',
      icon: FileText,
      link: '/schemes',
      color: 'bg-emerald-50 text-emerald-700 border-emerald-200/80 hover:border-emerald-400',
      badge: 'Direct Benefit Transfer',
    },
    {
      title: 'Report Civic Issue',
      desc: 'Submit photos and GPS coordinates for potholes, broken streetlights, or waste dumps with tracking IDs.',
      icon: AlertTriangle,
      link: '/complaints',
      color: 'bg-amber-50 text-amber-700 border-amber-200/80 hover:border-amber-400',
      badge: 'Municipal Tracking',
    },
    {
      title: 'Community Help Network',
      desc: 'Confidential requests for grocery relief, senior citizen medicine delivery, or mobility assistance.',
      icon: HeartHandshake,
      link: '/community',
      color: 'bg-teal-50 text-teal-700 border-teal-200/80 hover:border-teal-400',
      badge: 'Privacy Protected',
    },
    {
      title: 'Volunteer Network',
      desc: 'Join verified community volunteers and local non-profits actively supporting Davanagere citizens.',
      icon: UserCheck,
      link: '/register?role=VOLUNTEER',
      color: 'bg-purple-50 text-purple-700 border-purple-200/80 hover:border-purple-400',
      badge: 'Civic Action',
    },
  ];

  const steps = [
    {
      number: '01',
      title: 'Choose the assistance you need',
      description: 'Search for nearest hospitals, browse government welfare schemes, or report a civic issue in your locality.',
      tag: 'Identify',
    },
    {
      number: '02',
      title: 'Discover verified services',
      description: 'Access authentic contact numbers, operating hours, and location maps verified directly with authorities.',
      tag: 'Verify',
    },
    {
      number: '03',
      title: 'Submit your request',
      description: 'File civic complaints with photos and location, or request community care with privacy protection.',
      tag: 'Act',
    },
    {
      number: '04',
      title: 'Track updates & receive support',
      description: 'Get real-time status updates as municipal departments or volunteers resolve your request.',
      tag: 'Resolve',
    },
  ];

  const faqs = [
    {
      q: 'What is JANASATHI and how does it help citizens?',
      a: 'JANASATHI is a unified public assistance platform currently serving Davanagere, Karnataka (expanding statewide). It brings essential public service directories, government welfare scheme eligibility checkers, civic complaint redressal, and community mutual aid into one trustworthy digital portal.',
    },
    {
      q: 'How does the Civic Complaint reporting process work?',
      a: 'When you submit a complaint (e.g. road damage or streetlight failure), you receive a permanent tracking ID (e.g. JNS-2025-00101). Our platform automatically detects potential duplicates nearby and routes your ticket to the responsible department like Davanagere City Corporation (CCCD) or HESCOM.',
    },
    {
      q: 'Are government scheme details official and up-to-date?',
      a: 'Yes. All welfare scheme criteria, documentation requirements, and benefits are sourced directly from Karnataka state portals (e.g. Seva Sindhu, Arogya Karnataka, FRUITS) and include direct links to official government application portals.',
    },
    {
      q: 'How is citizen privacy protected when requesting community help?',
      a: 'When requesting vulnerable assistance like grocery relief or elderly support, your exact address is kept private and only an approximate locality is displayed to prevent exploitation. Full contact details are shared only when a verified NGO or background-checked volunteer is assigned.',
    },
    {
      q: 'How does JANASATHI AI assistant operate?',
      a: 'JANASATHI AI understands queries in English, Kannada, and Hindi. It is grounded on verified database knowledge of hospitals, emergency helplines, and government eligibility rules to give accurate guidance without fabricated claims.',
    },
  ];

  return (
    <div className="min-h-screen bg-janasathi-bg">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-white via-slate-50 to-janasathi-bg pt-12 pb-20 border-b border-slate-200/80">
        {/* Subtle Decorative Civic Pattern */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(#123B5D_1px,transparent_1px)] [background-size:16px_16px]"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column: Vision, Headline & Action CTAs */}
            <div className="lg:col-span-7 space-y-6 text-left">
              <div className="inline-flex items-center space-x-2.5 px-3.5 py-1.5 rounded-full bg-janasathi-teal/10 border border-janasathi-teal/25 text-janasathi-teal text-xs font-bold tracking-wide shadow-subtle">
                <span className="w-2 h-2 rounded-full bg-janasathi-teal animate-pulse"></span>
                <span>JANASATHI • Davanagere, Karnataka</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-janasathi-navy tracking-tight leading-[1.12]">
                Help Is Closer <br />
                <span className="text-janasathi-teal">Than You Think.</span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 max-w-xl leading-relaxed">
                Discover essential services, access government schemes, report community problems,
                and connect with people who care. Powered by verified public records and active community support.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-3.5 pt-2">
                <Link
                  to="/services"
                  className="px-6 py-3.5 rounded-xl font-bold text-white bg-janasathi-navy hover:bg-janasathi-navy-light shadow-md shadow-janasathi-navy/20 hover:shadow-lg transition-all flex items-center space-x-2 group"
                >
                  <span>Explore Services</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>

                <Link
                  to="/community"
                  className="px-6 py-3.5 rounded-xl font-bold text-janasathi-navy bg-white border border-slate-300/90 hover:bg-slate-50 hover:border-slate-400 shadow-sm transition-all"
                >
                  Get Assistance
                </Link>

                <Link
                  to="/ai-chat"
                  className="px-5 py-3.5 rounded-xl font-bold text-janasathi-teal bg-janasathi-teal/10 hover:bg-janasathi-teal/20 transition-all flex items-center space-x-2"
                >
                  <Sparkles className="w-4 h-4 text-janasathi-teal" />
                  <span>Ask JANASATHI AI</span>
                </Link>
              </div>

              {/* Trust Badges */}
              <div className="pt-6 grid grid-cols-3 gap-4 border-t border-slate-200/80 text-xs text-slate-600">
                <div className="flex items-center space-x-2">
                  <div className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                  </div>
                  <span className="font-medium">100% Verified Records</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                  </div>
                  <span className="font-medium">Privacy Protected</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                  </div>
                  <span className="font-medium">Zero Cost to Citizens</span>
                </div>
              </div>
            </div>

            {/* Right Column: Hero Visual Card */}
            <div className="lg:col-span-5 relative">
              <div className="relative rounded-3xl overflow-hidden shadow-modal border-4 border-white bg-slate-900 aspect-[4/3] group">
                <img
                  src="https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?auto=format&fit=crop&w=1000&q=80"
                  alt="Community assistance and healthcare solidarity in Davanagere"
                  className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-janasathi-navy/95 via-janasathi-navy/40 to-transparent"></div>
                <div className="absolute bottom-6 left-6 right-6 text-white space-y-1.5">
                  <div className="flex items-center space-x-2 text-xs font-bold text-janasathi-orange">
                    <MapPin className="w-4 h-4" />
                    <span>Davanagere, Karnataka</span>
                  </div>
                  <h3 className="text-xl font-bold tracking-tight">
                    Connecting Citizens with Essential Care
                  </h3>
                  <p className="text-xs text-slate-200 leading-relaxed">
                    Verified hospitals, municipal grievance routing, welfare schemes, and mutual aid under one roof.
                  </p>
                </div>
              </div>

              {/* Floating Verified Badge */}
              <div className="absolute -bottom-5 -left-5 bg-white p-4 rounded-2xl shadow-card border border-slate-200/90 hidden sm:flex items-center space-x-3.5 animate-slide-up">
                <div className="w-12 h-12 rounded-xl bg-janasathi-teal/15 text-janasathi-teal flex items-center justify-center font-bold">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-[11px] text-slate-500 font-medium">District Coverage</div>
                  <div className="text-sm font-extrabold text-slate-900">Davanagere & Central KA</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Emergency Hotline Bar */}
      <section className="bg-janasathi-navy-dark text-white py-4 px-4 border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex items-center space-x-2 font-bold text-slate-200">
            <PhoneCall className="w-4 h-4 text-janasathi-orange" />
            <span>24/7 Immediate Emergency Dispatchers:</span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href="tel:112"
              className="px-3 py-1.5 rounded-lg bg-red-600/30 hover:bg-red-600/40 text-red-200 border border-red-500/40 font-bold transition-colors"
            >
              🚨 Police: 112
            </a>
            <a
              href="tel:108"
              className="px-3 py-1.5 rounded-lg bg-emerald-600/30 hover:bg-emerald-600/40 text-emerald-200 border border-emerald-500/40 font-bold transition-colors"
            >
              🚑 Ambulance: 108
            </a>
            <a
              href="tel:101"
              className="px-3 py-1.5 rounded-lg bg-amber-600/30 hover:bg-amber-600/40 text-amber-200 border border-amber-500/40 font-bold transition-colors"
            >
              🚒 Fire Rescue: 101
            </a>
            <a
              href="tel:1091"
              className="px-3 py-1.5 rounded-lg bg-purple-600/30 hover:bg-purple-600/40 text-purple-200 border border-purple-500/40 font-bold transition-colors"
            >
              🛡️ Women Helpline: 1091
            </a>
          </div>
        </div>
      </section>

      {/* Quick Access Grid Section */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-janasathi-teal bg-janasathi-teal/10 px-3 py-1 rounded-full">
            Fast Civic Gateway
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-janasathi-navy tracking-tight">
            Essential Public Services at a Glance
          </h2>
          <p className="text-sm text-slate-600">
            Instant, direct access to hospitals, grievance reporting, government welfare programs, and community support.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {quickAccessItems.map((item, idx) => {
            const Icon = item.icon;
            return (
              <Link
                key={idx}
                to={item.link}
                className="group p-6 bg-white rounded-2xl border border-slate-200/90 shadow-card hover:shadow-card-hover hover:border-janasathi-teal/40 transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center border ${item.color} shadow-sm group-hover:scale-105 transition-transform`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                      {item.badge}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 group-hover:text-janasathi-teal transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                    {item.desc}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-janasathi-navy group-hover:text-janasathi-teal">
                  <span>Access Service</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-16 bg-white border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14 space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-janasathi-teal bg-janasathi-teal/10 px-3 py-1 rounded-full">
              Transparent & Accountable
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-janasathi-navy tracking-tight">
              How JANASATHI Works
            </h2>
            <p className="text-slate-600 text-sm">
              Four structured steps connecting you directly with the support and civic solutions you require.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
            {steps.map((s, idx) => (
              <div
                key={idx}
                className="relative bg-slate-50/80 p-6 rounded-2xl border border-slate-200/90 shadow-subtle hover:border-slate-300 transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-3xl font-black text-slate-300 font-mono">
                      {s.number}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-janasathi-teal bg-janasathi-teal/10 px-2 py-0.5 rounded">
                      {s.tag}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-800 mt-3 mb-2 leading-snug">
                    {s.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {s.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Community Impact & Davanagere Focus */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-janasathi-navy rounded-3xl p-8 sm:p-12 text-white relative overflow-hidden shadow-modal">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center relative z-10">
            <div className="space-y-4">
              <span className="text-xs font-bold uppercase tracking-widest text-janasathi-orange">
                Civic Solidarity in Davanagere
              </span>
              <h2 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight">
                Empowering Citizens with Direct Solutions
              </h2>
              <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
                From emergency medical directions at midnight to holding municipal departments accountable for
                pothole fixes, JANASATHI ensures no citizen is left without a clear path forward.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  to="/complaints"
                  className="px-5 py-2.5 rounded-xl font-bold bg-janasathi-teal hover:bg-janasathi-teal-light text-white text-xs transition-colors shadow"
                >
                  File a Complaint
                </Link>
                <Link
                  to="/schemes"
                  className="px-5 py-2.5 rounded-xl font-bold bg-white/10 hover:bg-white/20 text-white text-xs transition-colors border border-white/15"
                >
                  Check Welfare Schemes
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/10 backdrop-blur-sm p-6 rounded-2xl border border-white/10">
                <div className="text-3xl font-black text-janasathi-orange">100%</div>
                <div className="text-xs font-medium text-slate-200 mt-1">Verified Public Services</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm p-6 rounded-2xl border border-white/10">
                <div className="text-3xl font-black text-emerald-400">24/7</div>
                <div className="text-xs font-medium text-slate-200 mt-1">Emergency Service Access</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm p-6 rounded-2xl border border-white/10">
                <div className="text-3xl font-black text-teal-300">₹0</div>
                <div className="text-xs font-medium text-slate-200 mt-1">Free Citizen Platform</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm p-6 rounded-2xl border border-white/10">
                <div className="text-3xl font-black text-purple-300">3 Lang</div>
                <div className="text-xs font-medium text-slate-200 mt-1">English, Kannada & Hindi</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section className="py-16 bg-white border-t border-slate-200/80">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-janasathi-teal bg-janasathi-teal/10 px-3 py-1 rounded-full">
              Help Center
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-janasathi-navy tracking-tight">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3.5">
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                className="border border-slate-200/90 rounded-2xl overflow-hidden transition-all shadow-subtle"
              >
                <button
                  onClick={() => toggleFaq(idx)}
                  className="w-full px-6 py-4 text-left font-bold text-slate-800 flex justify-between items-center bg-slate-50/50 hover:bg-slate-100/70 transition-colors"
                >
                  <span className="text-sm sm:text-base pr-4">{faq.q}</span>
                  <ChevronRight
                    className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-200 ${
                      faqOpen === idx ? 'rotate-90 text-janasathi-teal' : ''
                    }`}
                  />
                </button>
                {faqOpen === idx && (
                  <div className="px-6 py-4 bg-white text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 animate-fade-in">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
