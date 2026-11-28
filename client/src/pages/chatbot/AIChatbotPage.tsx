import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  Send,
  Trash2,
  Globe,
  Bot,
  User,
  ExternalLink,
  Copy,
  Check,
  Volume2,
  VolumeX,
  ShieldCheck,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import api from '../../services/api';

interface Message {
  sender: 'user' | 'model';
  content: string;
  sources?: string[];
  timestamp?: string;
}

export const AIChatbotPage: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      sender: 'model',
      content: `Namaskara! I am **JANASATHI AI**, your civic assistance partner for Davanagere, Karnataka.\n\nI can help you with:\n- Locating nearby hospitals, blood banks & 24/7 pharmacies\n- Exploring government welfare schemes (Gruha Lakshmi, Yuva Nidhi, Ayushman Bharat)\n- How to file a civic complaint for potholes or streetlights\n- Connecting with community grocery & elderly assistance\n\nHow can I help you today?`,
      sources: ['JANASATHI Civic Directory', 'Government of Karnataka'],
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const [input, setInput] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [language, setLanguage] = useState<'English' | 'Kannada' | 'Hindi'>('English');
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [speakingIndex, setSpeakingIndex] = useState<number | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleCopy = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleSpeak = (text: string, index: number) => {
    if (!('speechSynthesis' in window)) {
      alert('Speech synthesis is not supported in this browser.');
      return;
    }

    if (speakingIndex === index) {
      window.speechSynthesis.cancel();
      setSpeakingIndex(null);
      return;
    }

    window.speechSynthesis.cancel();
    const cleanText = text.replace(/[*#_`]/g, '');
    const utterance = new SpeechSynthesisUtterance(cleanText);

    if (language === 'Kannada') {
      utterance.lang = 'kn-IN';
    } else if (language === 'Hindi') {
      utterance.lang = 'hi-IN';
    } else {
      utterance.lang = 'en-IN';
    }

    utterance.onend = () => setSpeakingIndex(null);
    utterance.onerror = () => setSpeakingIndex(null);

    setSpeakingIndex(index);
    window.speechSynthesis.speak(utterance);
  };

  const handleSend = async (queryText?: string) => {
    const textToSend = queryText || input;
    if (!textToSend.trim() || loading) return;

    const userMsg: Message = {
      sender: 'user',
      content: textToSend.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!queryText) setInput('');
    setLoading(true);

    try {
      const res = await api.post('/ai/chat', {
        message: textToSend.trim(),
        language,
      });

      if (res.success) {
        setMessages((prev) => [
          ...prev,
          {
            sender: 'model',
            content: res.reply,
            sources: res.sources,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]);
      }
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'model',
          content:
            'Sorry, I encountered an issue retrieving verified civic data. Please check your query or contact official helplines: Police 112, Ambulance 108.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleClearChat = () => {
    window.speechSynthesis?.cancel();
    setSpeakingIndex(null);
    setMessages([
      {
        sender: 'model',
        content: `Chat cleared. Namaskara! How can I assist you with public services or government schemes today?`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  };

  const sampleQuestions = [
    'How do I find a nearby hospital or blood bank in Davanagere?',
    'What government schemes can I qualify for in Karnataka?',
    'How can I report a damaged road or pothole in PJ Extension?',
    'Where can an elderly citizen request grocery assistance?',
  ];

  return (
    <div className="min-h-screen bg-janasathi-bg py-6 sm:py-8 pb-20 md:pb-8">
      <div className="max-w-4xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-card overflow-hidden flex flex-col h-[84vh]">
          {/* Chat Header */}
          <div className="bg-janasathi-navy p-4 sm:p-5 text-white flex items-center justify-between shadow-sm">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-janasathi-orange text-slate-900 flex items-center justify-center font-extrabold shadow-sm">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-extrabold tracking-tight flex items-center gap-2">
                  <span>JANASATHI AI</span>
                  <span className="text-[10px] bg-white/20 text-white px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                    Civic Assistant
                  </span>
                </h2>
                <p className="text-xs text-slate-300">
                  Davanagere & Karnataka Public Assistance • Grounded in Official Data
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              {/* Language Selection */}
              <div className="flex items-center bg-white/10 hover:bg-white/15 transition-colors rounded-xl p-1 text-xs font-semibold">
                <Globe className="w-3.5 h-3.5 ml-1.5 mr-1 text-slate-300" />
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as any)}
                  aria-label="Select Assistant Language"
                  className="bg-transparent text-white text-xs border-none focus:outline-none cursor-pointer pr-2"
                >
                  <option value="English" className="text-slate-900">English</option>
                  <option value="Kannada" className="text-slate-900">ಕನ್ನಡ (Kannada)</option>
                  <option value="Hindi" className="text-slate-900">हिन्दी (Hindi)</option>
                </select>
              </div>

              <button
                onClick={handleClearChat}
                title="Clear conversation"
                aria-label="Clear chat conversation"
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-colors text-slate-200 focus-visible:ring-2 focus-visible:ring-janasathi-orange"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Safety Disclaimer Banner */}
          <div className="bg-amber-50 px-4 py-2 border-b border-amber-200 text-[11px] text-amber-900 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-700 shrink-0" />
              <span>
                AI guidance is grounded in verified public registers. In life-threatening emergencies, call <strong>108</strong> (Ambulance) or <strong>112</strong> (Police).
              </span>
            </span>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-slate-50/40">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.sender === 'model' && (
                  <div className="w-8 h-8 rounded-full bg-janasathi-navy text-white flex items-center justify-center shrink-0 text-xs font-bold shadow-sm">
                    <Bot className="w-4 h-4 text-janasathi-orange" />
                  </div>
                )}

                <div
                  className={`max-w-[88%] sm:max-w-[78%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap shadow-subtle ${
                    msg.sender === 'user'
                      ? 'bg-janasathi-navy text-white rounded-br-none'
                      : 'bg-white text-slate-800 border border-slate-200/90 rounded-bl-none'
                  }`}
                >
                  <div className="font-normal">{msg.content}</div>

                  {msg.sources && msg.sources.length > 0 && (
                    <div className="mt-3 pt-2.5 border-t border-slate-100 text-[11px] text-slate-500">
                      <div className="font-bold text-slate-700 flex items-center gap-1 mb-1">
                        <ShieldCheck className="w-3 h-3 text-janasathi-teal" />
                        <span>Verified Citations:</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {msg.sources.map((s, i) => (
                          <span
                            key={i}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-janasathi-navy font-medium text-[10px]"
                          >
                            <ExternalLink className="w-2.5 h-2.5 text-janasathi-teal" />
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Message Action Bar for Assistant */}
                  <div
                    className={`mt-2.5 pt-1.5 flex items-center justify-between text-[10px] ${
                      msg.sender === 'user' ? 'text-slate-300' : 'text-slate-400'
                    }`}
                  >
                    <span>{msg.timestamp}</span>

                    {msg.sender === 'model' && (
                      <div className="flex items-center space-x-1">
                        <button
                          onClick={() => handleSpeak(msg.content, idx)}
                          title={speakingIndex === idx ? 'Stop speaking' : 'Read aloud'}
                          aria-label={speakingIndex === idx ? 'Stop reading' : 'Read aloud'}
                          className="p-1 rounded hover:bg-slate-100 text-slate-500 hover:text-janasathi-navy transition-colors"
                        >
                          {speakingIndex === idx ? (
                            <VolumeX className="w-3.5 h-3.5 text-red-500" />
                          ) : (
                            <Volume2 className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <button
                          onClick={() => handleCopy(msg.content, idx)}
                          title="Copy answer"
                          aria-label="Copy answer to clipboard"
                          className="p-1 rounded hover:bg-slate-100 text-slate-500 hover:text-janasathi-navy transition-colors flex items-center gap-1"
                        >
                          {copiedIndex === idx ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                              <span className="text-[9px] text-emerald-600 font-bold">Copied</span>
                            </>
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {msg.sender === 'user' && (
                  <div className="w-8 h-8 rounded-full bg-janasathi-teal text-white flex items-center justify-center shrink-0 text-xs font-bold shadow-sm">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex gap-3 justify-start items-center">
                <div className="w-8 h-8 rounded-full bg-janasathi-navy text-white flex items-center justify-center shrink-0 shadow-sm">
                  <Bot className="w-4 h-4 text-janasathi-orange animate-spin" />
                </div>
                <div className="bg-white p-3.5 rounded-2xl text-xs text-slate-600 border border-slate-200 flex items-center space-x-2.5 shadow-subtle">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 rounded-full bg-janasathi-teal animate-bounce"></div>
                    <div className="w-2 h-2 rounded-full bg-janasathi-teal animate-bounce [animation-delay:0.2s]"></div>
                    <div className="w-2 h-2 rounded-full bg-janasathi-teal animate-bounce [animation-delay:0.4s]"></div>
                  </div>
                  <span className="font-medium text-slate-700">Consulting Davanagere civic registry & scheme guidelines...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Suggested Quick Questions */}
          <div className="px-4 py-2 border-t border-slate-200/70 flex items-center gap-2 overflow-x-auto text-[11px] bg-slate-50">
            <span className="font-bold text-slate-500 uppercase tracking-wider shrink-0 text-[10px]">
              Suggestions:
            </span>
            {sampleQuestions.map((q, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(q)}
                className="px-3 py-1 bg-white hover:bg-slate-100 hover:border-janasathi-teal border border-slate-200 rounded-full text-slate-700 whitespace-nowrap transition-colors shadow-subtle flex items-center gap-1"
              >
                <span>{q}</span>
                <ArrowRight className="w-2.5 h-2.5 text-slate-400" />
              </button>
            ))}
          </div>

          {/* Input Box */}
          <div className="p-3 sm:p-4 bg-white border-t border-slate-200">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about schemes, hospitals, civic complaints, emergency numbers..."
                className="flex-1 px-4 py-3 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-janasathi-teal focus:bg-white transition-all placeholder:text-slate-400"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send message"
                className="px-5 py-3 bg-janasathi-navy hover:bg-janasathi-navy-light disabled:opacity-50 text-white rounded-xl transition-all font-bold shadow flex items-center gap-1.5 focus-visible:ring-2 focus-visible:ring-janasathi-orange shrink-0"
              >
                <Send className="w-4 h-4" />
                <span className="hidden sm:inline">Send</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
