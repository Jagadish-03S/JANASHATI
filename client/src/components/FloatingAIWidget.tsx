import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, MessageSquare, X, ArrowRight, Bot, ShieldCheck } from 'lucide-react';

export const FloatingAIWidget: React.FC = () => {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-40">
      {open ? (
        <div className="bg-white rounded-2xl sm:rounded-3xl shadow-modal border border-slate-200/90 w-80 sm:w-96 p-5 space-y-4 mb-2 animate-in fade-in slide-in-from-bottom-5 duration-200">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-xl bg-janasathi-orange text-slate-900 flex items-center justify-center font-extrabold shadow-sm">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-janasathi-navy flex items-center gap-1.5">
                  <span>JANASATHI AI</span>
                  <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded font-semibold">
                    Civic Desk
                  </span>
                </h4>
                <p className="text-[11px] text-slate-500">24/7 Citizen Guidance</p>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              aria-label="Close assistant drawer"
              className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            Need fast answers regarding Karnataka welfare schemes, Davanagere hospitals, or how to file a road grievance?
          </p>

          <div className="space-y-1.5 text-xs">
            <Link
              to="/ai-chat"
              onClick={() => setOpen(false)}
              className="block p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/60 font-medium text-slate-700 hover:text-janasathi-navy transition-colors flex items-center justify-between group"
            >
              <span className="truncate">"Which hospital has a 24/7 blood bank nearby?"</span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-janasathi-navy group-hover:translate-x-0.5 transition-transform shrink-0 ml-1" />
            </Link>
            <Link
              to="/ai-chat"
              onClick={() => setOpen(false)}
              className="block p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/60 font-medium text-slate-700 hover:text-janasathi-navy transition-colors flex items-center justify-between group"
            >
              <span className="truncate">"How do I apply for Gruha Lakshmi Scheme?"</span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-janasathi-navy group-hover:translate-x-0.5 transition-transform shrink-0 ml-1" />
            </Link>
          </div>

          <div className="pt-2">
            <Link
              to="/ai-chat"
              onClick={() => setOpen(false)}
              className="block w-full py-2.5 bg-janasathi-navy hover:bg-janasathi-navy-light text-white text-xs font-bold rounded-xl text-center shadow transition-all hover:shadow-md"
            >
              Open Full AI Chatbot
            </Link>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setOpen(true)}
          aria-label="Open JANASATHI AI Assistant"
          className="group px-4 py-3 bg-janasathi-navy hover:bg-janasathi-navy-light text-white rounded-full shadow-card-hover hover:shadow-modal transition-all flex items-center space-x-2.5 border-2 border-white/30 hover:scale-105 focus-visible:ring-2 focus-visible:ring-janasathi-orange"
        >
          <div className="w-6 h-6 rounded-full bg-janasathi-orange text-slate-900 flex items-center justify-center font-bold">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <span className="text-xs font-bold hidden sm:inline">Ask JANASATHI AI</span>
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
        </button>
      )}
    </div>
  );
};
