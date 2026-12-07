
import React, { useState, useEffect } from 'react';
import { SecurityEvent, AIAnalysis } from '../types';
import { analyzeThreat } from '../services/geminiService';
import { X, Bot, ShieldAlert, CheckCircle2, Loader2, Sparkles, ChevronRight } from 'lucide-react';

interface AISentinelOverlayProps {
  event: SecurityEvent | null;
  onClose: () => void;
  onMitigate: () => void;
  onDismiss: () => void;
}

export const AISentinelOverlay: React.FC<AISentinelOverlayProps> = ({ event, onClose, onMitigate, onDismiss }) => {
  const [analysis, setAnalysis] = useState<AIAnalysis | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (event) {
      const fetchAnalysis = async () => {
        setLoading(true);
        const result = await analyzeThreat(event);
        setAnalysis(result);
        setLoading(false);
      };
      fetchAnalysis();
    } else {
      setAnalysis(null);
    }
  }, [event]);

  if (!event) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/20 text-cyan-500 flex items-center justify-center">
              <Bot size={18} />
            </div>
            <div>
              <h2 className="font-bold text-slate-100">CyberShield Sentinel AI</h2>
              <p className="text-[10px] text-slate-500 uppercase tracking-widest">Autonomous Threat Intelligence</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-lg text-slate-500 transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-rose-500">
              <ShieldAlert size={16} />
              <h3 className="font-bold uppercase tracking-tight text-sm">Target Analysis: {event.eventType}</h3>
            </div>
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
              <p className="text-slate-300 text-sm leading-relaxed">{event.description}</p>
              <div className="mt-4 p-3 bg-slate-900/50 rounded-lg mono text-[11px] text-cyan-400 overflow-x-auto">
                {event.payload}
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -top-3 left-4 px-2 bg-slate-900 text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1">
              <Sparkles size={10} className="text-cyan-400" /> AI Findings
            </div>
            <div className="bg-slate-950/50 border border-slate-800 rounded-xl p-5 pt-7 min-h-[150px]">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-10 gap-3">
                  <Loader2 size={32} className="text-cyan-500 animate-spin" />
                  <p className="text-sm text-slate-400 font-medium">Crunching packets and classifying threat...</p>
                </div>
              ) : analysis ? (
                <div className="space-y-6 animate-in slide-in-from-bottom-2 duration-500">
                  <div className="flex flex-wrap gap-4">
                    <div className="flex-1 min-w-[200px] p-3 rounded-lg bg-slate-800/50 border border-slate-700">
                      <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-1">Classification</p>
                      <p className="font-bold text-slate-100">{analysis.threatClassification}</p>
                    </div>
                    <div className="w-24 p-3 rounded-lg bg-slate-800/50 border border-slate-700">
                      <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-1">Confidence</p>
                      <p className="font-bold text-cyan-400">{(analysis.confidence * 100).toFixed(0)}%</p>
                    </div>
                  </div>

                  <div>
                    <p className="text-sm text-slate-300 leading-relaxed italic border-l-2 border-cyan-500 pl-4">
                      "{analysis.explanation}"
                    </p>
                  </div>

                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Recommended Mitigation Steps</h4>
                    <ul className="space-y-2">
                      {analysis.mitigationSteps.map((step, idx) => (
                        <li key={idx} className="flex items-start gap-3 group">
                          <div className="mt-1 w-5 h-5 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
                            <CheckCircle2 size={12} />
                          </div>
                          <span className="text-sm text-slate-300 group-hover:text-slate-100 transition-colors">{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex justify-end gap-3">
          <button 
            onClick={onDismiss}
            className="px-4 py-2 text-sm font-semibold text-slate-400 hover:text-rose-400 transition-colors uppercase tracking-widest"
          >
            Dismiss Alert
          </button>
          <button 
            disabled={loading}
            onClick={onMitigate}
            className="flex items-center gap-2 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-2 rounded-lg text-sm font-bold transition-all shadow-lg shadow-cyan-900/20 active:scale-95"
          >
            Execute Mitigation <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};
