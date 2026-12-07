
import React, { useState } from 'react';
import { Shield, Lock, Key, ChevronRight, Fingerprint, Activity, User } from 'lucide-react';

interface LoginPageProps {
  onLogin: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('SENTINEL_ALPHA_01');
  const [password, setPassword] = useState('');
  const [isScanning, setIsScanning] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsScanning(true);
    // Simulate high-tech biometric and credential verification
    setTimeout(() => {
      onLogin();
    }, 2400);
  };

  return (
    <div className="fixed inset-0 z-[100] bg-[#020617] flex items-center justify-center overflow-hidden">
      {/* Dynamic Background */}
      <div className="absolute inset-0 opacity-20 pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,#0ea5e9,transparent_80%)]" />
        <div className="absolute inset-0 grid grid-cols-[repeat(20,minmax(0,1fr))] grid-rows-[repeat(20,minmax(0,1fr))] gap-px opacity-10">
          {Array.from({ length: 400 }).map((_, i) => (
            <div key={i} className="border-[0.5px] border-cyan-500/20" />
          ))}
        </div>
      </div>

      <div className="relative w-full max-w-md p-10 bg-slate-900/40 border border-white/5 backdrop-blur-3xl rounded-[2.5rem] shadow-2xl animate-in fade-in zoom-in duration-1000 ring-1 ring-white/10">
        <div className="flex flex-col items-center mb-10">
          <div className="relative mb-6">
            <div className="w-24 h-24 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-3xl flex items-center justify-center shadow-[0_0_50px_rgba(6,182,212,0.3)] group cursor-default">
              <Shield className="text-white group-hover:scale-110 transition-transform duration-500" size={48} />
            </div>
            <div className="absolute -inset-4 border border-cyan-500/20 rounded-[2rem] animate-pulse" />
          </div>
          <h1 className="text-4xl font-black tracking-tighter text-white uppercase mb-1">CyberShield</h1>
          <p className="text-cyan-500 text-[10px] font-black tracking-[0.4em] uppercase opacity-70">Sentinel Command Gateway</p>
        </div>

        {isScanning ? (
          <div className="py-12 flex flex-col items-center gap-8 animate-in fade-in duration-500">
            <div className="relative">
              <div className="w-28 h-28 flex items-center justify-center">
                <Fingerprint size={80} className="text-cyan-500 animate-pulse" />
              </div>
              <div className="absolute top-0 left-0 w-full h-1 bg-cyan-400 shadow-[0_0_20px_#22d3ee] animate-scan-line" />
              <div className="absolute -inset-4 border-2 border-cyan-500/10 rounded-full animate-spin-slow" />
            </div>
            <div className="text-center space-y-2">
              <p className="text-cyan-400 font-mono text-xs uppercase font-black tracking-widest animate-pulse">Establishing Secure Uplink...</p>
              <p className="text-slate-500 text-[9px] uppercase tracking-[0.2em] font-bold">Verifying Neural Authentication</p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-cyan-500 transition-colors">
                  <User size={18} />
                </div>
                <input 
                  type="text" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Sentinel Username" 
                  className="w-full bg-black/40 border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-slate-100 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500/40 transition-all text-sm font-medium"
                />
              </div>
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-cyan-500 transition-colors">
                  <Key size={18} />
                </div>
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Access Encryption Key" 
                  required
                  className="w-full bg-black/40 border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-slate-100 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500/40 transition-all text-sm font-medium"
                />
              </div>
            </div>

            <button 
              type="submit"
              className="w-full bg-cyan-600 hover:bg-cyan-500 text-white py-5 rounded-2xl font-black text-xs tracking-[0.2em] flex items-center justify-center gap-3 transition-all shadow-xl shadow-cyan-900/20 group active:scale-[0.98] border border-white/10"
            >
              INITIALIZE PROTOCOL <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
            
            <div className="pt-6 flex justify-between items-center text-[9px] text-slate-600 font-black uppercase tracking-[0.2em] border-t border-white/5">
               <div className="flex items-center gap-2">
                 <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]" />
                 <span>Nodes: Active</span>
               </div>
               <span>Build 4.2.0-SENTINEL</span>
            </div>
          </form>
        )}
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes scan {
          0% { top: 0%; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-scan-line {
          position: absolute;
          animation: scan 2s ease-in-out infinite;
        }
        .animate-spin-slow {
          animation: spin-slow 8s linear infinite;
        }
      `}} />
    </div>
  );
};
