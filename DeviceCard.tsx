
import React from 'react';
import { IoTDevice, DeviceStatus } from '../types';
import { DEVICE_TYPE_ICONS } from '../constants';
import { Activity, ShieldCheck, AlertTriangle } from 'lucide-react';

interface DeviceCardProps {
  device: IoTDevice;
}

export const DeviceCard: React.FC<DeviceCardProps> = ({ device }) => {
  const isAnomalous = device.anomalyScore > 40;
  const isMalicious = device.status === DeviceStatus.ATTACKED || device.anomalyScore > 80;

  const statusColors = {
    [DeviceStatus.ONLINE]: 'text-emerald-500 bg-emerald-500/10',
    [DeviceStatus.OFFLINE]: 'text-slate-500 bg-slate-500/10',
    [DeviceStatus.SUSPICIOUS]: 'text-amber-500 bg-amber-500/10 border border-amber-500/20',
    [DeviceStatus.ATTACKED]: 'text-rose-500 bg-rose-500/10 border border-rose-500/20',
  };

  return (
    <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-4 hover:bg-slate-900/60 transition-all group relative overflow-hidden">
      {/* Layer indicators for Hybrid System */}
      <div className="absolute top-0 right-0 p-2 flex gap-1">
        <div title="Layer 1: Isolation Forest" className={`w-1.5 h-4 rounded-full ${isAnomalous ? 'bg-amber-500' : 'bg-emerald-500/30'}`} />
        <div title="Layer 2: Random Forest" className={`w-1.5 h-4 rounded-full ${isMalicious ? 'bg-rose-500 shadow-[0_0_8px_#f43f5e]' : 'bg-emerald-500/30'}`} />
      </div>

      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 bg-slate-800 rounded text-cyan-400 group-hover:scale-110 transition-transform">
          {DEVICE_TYPE_ICONS[device.type] || DEVICE_TYPE_ICONS.Standard}
        </div>
        <div className="flex-1 overflow-hidden">
          <h4 className="font-semibold text-slate-100 truncate text-sm">{device.name}</h4>
          <p className="text-[10px] text-slate-500 mono uppercase tracking-wider">{device.ip}</p>
        </div>
        <div className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-widest ${statusColors[device.status]}`}>
          {device.status}
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <div className="flex justify-between text-[9px] text-slate-500 mb-1 uppercase font-bold tracking-wider">
            <span>Network Latency</span>
            <span>{device.trafficLoad}%</span>
          </div>
          <div className="h-1 w-full bg-slate-800 rounded-full overflow-hidden">
            <div 
              className={`h-full transition-all duration-700 ${device.trafficLoad > 80 ? 'bg-rose-500' : 'bg-cyan-500'}`}
              style={{ width: `${device.trafficLoad}%` }}
            />
          </div>
        </div>

        <div className="bg-slate-950/50 p-2 rounded-lg border border-slate-800/50">
           <div className="flex justify-between items-center mb-1">
             <span className="text-[8px] font-black text-slate-600 uppercase tracking-widest">Hybrid Verification</span>
             <span className="text-[9px] font-mono text-cyan-400">{device.anomalyScore}%</span>
           </div>
           <div className="flex gap-2 items-center">
              <div className={`flex-1 h-0.5 rounded-full ${isAnomalous ? 'bg-amber-500' : 'bg-slate-800'}`} />
              <div className={`flex-1 h-0.5 rounded-full ${isMalicious ? 'bg-rose-500' : 'bg-slate-800'}`} />
           </div>
           <div className="flex justify-between text-[7px] font-bold text-slate-500 mt-1 uppercase">
              <span className={isAnomalous ? 'text-amber-500' : ''}>L1: Anomaly</span>
              <span className={isMalicious ? 'text-rose-500' : ''}>L2: Malicious</span>
           </div>
        </div>
      </div>
      
      <div className="mt-4 pt-3 border-t border-slate-800/50 flex justify-between items-center text-[9px] text-slate-500 font-bold">
        <span className="flex items-center gap-1"><Activity size={10} className="text-cyan-500" /> {device.lastSeen}</span>
        <button 
          onClick={() => alert(`HYBRID DECISION REPORT\n--------------------\nLayer 1 (IsoForest): ${isAnomalous ? 'ANOMALY DETECTED' : 'NORMAL'}\nLayer 2 (RandForest): ${isMalicious ? 'CONFIRMED ATTACK' : 'VERIFIED SAFE'}\nAction: ${isMalicious ? 'QUARANTINE' : 'MONITOR'}`)}
          className="text-cyan-400 hover:text-white uppercase tracking-tighter"
        >
          Detailed Log
        </button>
      </div>
    </div>
  );
};
