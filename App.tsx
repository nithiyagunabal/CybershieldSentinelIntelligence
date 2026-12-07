import React, { useState, useEffect, useMemo } from 'react';
import { 
  Shield, 
  Activity, 
  LayoutDashboard, 
  Smartphone, 
  Bell, 
  Settings, 
  Search,
  Plus,
  RefreshCw as RefreshIcon,
  Cpu,
  Lock,
  Zap,
  Trash2,
  Database,
  BrainCircuit,
  FileText,
  Code
} from 'lucide-react';
import { IoTDevice, SecurityEvent, ThreatLevel, DeviceStatus } from './types';
import { INITIAL_DEVICES, INITIAL_EVENTS } from './constants';
import { SummaryCard } from './components/SummaryCard';
import { DeviceCard } from './components/DeviceCard';
import { AISentinelOverlay } from './components/AISentinelOverlay';
import { ThreatChart } from './components/ThreatChart';
import { BulkDataModal } from './components/BulkDataModal';
import { LoginPage } from './components/LoginPage';
import { getSecurityPosture } from './services/geminiService';
import { PythonCodeView } from './components/PythonCodeView';

const App: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [devices, setDevices] = useState<IoTDevice[]>(INITIAL_DEVICES);
  const [events, setEvents] = useState<SecurityEvent[]>(INITIAL_EVENTS);
  const [activeAnalysis, setActiveAnalysis] = useState<SecurityEvent | null>(null);
  const [posture, setPosture] = useState('Initializing Sentinel Intelligence...');
  const [isLive, setIsLive] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [showBulkModal, setShowBulkModal] = useState(false);

  // Aggregated Chart Data
  const chartData = useMemo(() => {
    const timeSlots = ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', '23:59'];
    const severityWeights: Record<ThreatLevel, number> = {
      [ThreatLevel.CRITICAL]: 10,
      [ThreatLevel.HIGH]: 5,
      [ThreatLevel.MEDIUM]: 2,
      [ThreatLevel.LOW]: 1,
    };

    // Base counts for a realistic look
    const baseCounts = [4, 12, 8, 24, 15, 32, 10];

    return timeSlots.map((slot, index) => {
      // Find events that fall into this time bucket
      // For simplicity, we'll look at the hour part of the timestamp
      const slotHour = parseInt(slot.split(':')[0]);
      const nextSlotHour = index < timeSlots.length - 1 
        ? parseInt(timeSlots[index + 1].split(':')[0]) 
        : 24;

      const eventsInSlot = events.filter(event => {
        const eventHour = parseInt(event.timestamp.split(':')[0]);
        return eventHour >= slotHour && eventHour < nextSlotHour;
      });

      const eventScore = eventsInSlot.reduce((acc, event) => {
        return acc + (severityWeights[event.severity] || 1);
      }, 0);

      // We add the event score to the base count to show both baseline and active threats
      return { 
        time: slot, 
        count: baseCounts[index] + eventScore 
      };
    });
  }, [events]);

  // Filtering Logic
  const filteredDevices = useMemo(() => 
    devices.filter(d => 
      d.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      d.ip.includes(searchQuery) ||
      d.type.toLowerCase().includes(searchQuery.toLowerCase())
    ), [devices, searchQuery]
  );

  const filteredEvents = useMemo(() => 
    events.filter(e => 
      e.deviceName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.eventType.toLowerCase().includes(searchQuery.toLowerCase())
    ), [events, searchQuery]
  );

  // Simulation loop (Hybrid Decision System Logic)
  useEffect(() => {
    if (!isLive || !isLoggedIn) return;
    const interval = setInterval(() => {
      setDevices(prev => prev.map(device => {
        if (device.status === DeviceStatus.OFFLINE) return device;
        
        // Layer 1: Isolation Forest Simulation (Anomaly Detection)
        const delta = Math.floor(Math.random() * 5) - 2;
        const newLoad = Math.max(0, Math.min(100, device.trafficLoad + delta));
        let newAnomaly = device.anomalyScore;
        
        if (Math.random() > 0.98) {
          newAnomaly = Math.min(100, device.anomalyScore + Math.floor(Math.random() * 30));
        } else {
          newAnomaly = Math.max(device.anomalyScore - 0.5, 0);
        }
        
        const isL1Anomaly = newAnomaly > 40;
        let newStatus = DeviceStatus.ONLINE;
        
        if (isL1Anomaly) {
          // Layer 2: Random Forest Simulation (Classification)
          const rfRandom = Math.random();
          if (rfRandom > 0.7) {
            newStatus = DeviceStatus.ATTACKED;
            if (Math.random() > 0.9) {
              const eventId = `evt-${Math.random().toString(36).substr(2, 9)}`;
              const newEvent: SecurityEvent = {
                id: eventId,
                timestamp: new Date().toLocaleTimeString('en-GB'),
                deviceId: device.id,
                deviceName: device.name,
                eventType: 'Hybrid-Confirmed Attack',
                severity: ThreatLevel.HIGH,
                description: `L1 Isolation Forest detected anomaly (${newAnomaly}%). L2 Random Forest confirmed malicious intent.`,
                payload: `Traffic spike: ${newLoad}%, Anomaly: ${newAnomaly}%`,
                status: 'PENDING'
              };
              setEvents(prev => [newEvent, ...prev.slice(0, 19)]);
            }
          } else if (rfRandom > 0.3) {
            newStatus = DeviceStatus.SUSPICIOUS;
          }
        }
        
        return { 
          ...device, 
          trafficLoad: newLoad, 
          anomalyScore: Math.round(newAnomaly * 10) / 10,
          status: newStatus
        };
      }));
    }, 2000);
    return () => clearInterval(interval);
  }, [isLive, isLoggedIn]);

  // Posture Update
  const handleRefreshPosture = async () => {
    setPosture('Analyzing network clusters...');
    const summary = await getSecurityPosture(devices.length, events.length);
    setPosture(summary);
  };

  useEffect(() => {
    if (isLoggedIn) handleRefreshPosture();
  }, [devices.length, events.length, isLoggedIn]);

  if (!isLoggedIn) {
    return <LoginPage onLogin={() => setIsLoggedIn(true)} />;
  }

  // Actions
  const handleAddNode = () => {
    const id = `iot-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;
    const newNode: IoTDevice = {
      id,
      name: `New Node ${id}`,
      type: 'Standard',
      ip: `192.168.1.${Math.floor(Math.random() * 254)}`,
      status: DeviceStatus.ONLINE,
      lastSeen: 'Just now',
      trafficLoad: 0,
      anomalyScore: 0
    };
    setDevices(prev => [newNode, ...prev]);
  };

  const handleMitigate = (eventId: string) => {
    const event = events.find(e => e.id === eventId);
    if (!event) return;
    setDevices(prev => prev.map(d => d.id === event.deviceId ? { ...d, status: DeviceStatus.ONLINE, anomalyScore: 0 } : d));
    setEvents(prev => prev.filter(e => e.id !== eventId));
    setActiveAnalysis(null);
  };

  const handleDismiss = (eventId: string) => {
    setEvents(prev => prev.filter(e => e.id !== eventId));
    setActiveAnalysis(null);
  };

  const handleReport = (event: SecurityEvent) => {
    alert(`Generating detailed forensic report for ${event.id}...\n\nThreat: ${event.eventType}\nDevice: ${event.deviceName}\nSeverity: ${event.severity}\n\nReport saved to /reports/${event.id}.pdf`);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-950 text-slate-100 font-sans">
      {/* Sidebar */}
      <aside className="w-64 border-r border-slate-800 flex flex-col shrink-0 bg-slate-950/50">
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-cyan-500 rounded-xl flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <Shield className="text-white" size={24} />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight tracking-tight text-white">CyberShield</h1>
              <p className="text-[10px] text-slate-500 font-bold tracking-widest uppercase">Sentinel IoT</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          <NavItem icon={<LayoutDashboard size={20} />} label="Dashboard" active={activeTab === 'Dashboard'} onClick={() => setActiveTab('Dashboard')} />
          <NavItem icon={<Smartphone size={20} />} label="Assets" count={devices.length} active={activeTab === 'Assets'} onClick={() => setActiveTab('Assets')} />
          <NavItem icon={<Bell size={20} />} label="Threat Feed" count={events.length} active={activeTab === 'Threat Feed'} onClick={() => setActiveTab('Threat Feed')} />
          <NavItem icon={<Activity size={20} />} label="Heuristics" active={activeTab === 'Heuristics'} onClick={() => setActiveTab('Heuristics')} />
          <NavItem icon={<Shield size={20} />} label="Methodology" active={activeTab === 'Methodology'} onClick={() => setActiveTab('Methodology')} />
          <NavItem icon={<Code size={20} />} label="Backend Logic" active={activeTab === 'Backend'} onClick={() => setActiveTab('Backend')} />
          <NavItem icon={<Database size={20} />} label="Bulk Analysis" onClick={() => setShowBulkModal(true)} />
          <div className="pt-8 pb-4">
             <p className="text-[10px] text-slate-500 font-bold tracking-widest uppercase px-3 mb-2">Configurations</p>
             <NavItem icon={<Lock size={20} />} label="IAM Policies" onClick={() => alert('Access restricted.')} />
             <NavItem icon={<Settings size={20} />} label="Sentinel Nodes" onClick={() => alert('Sentinel Settings.')} />
          </div>
        </nav>

        <div className="p-4 m-4 bg-slate-900/50 rounded-xl border border-slate-800">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse" />
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">AI Agent Posture</span>
          </div>
          <p className="text-[11px] text-slate-300 leading-relaxed italic">"{posture}"</p>
          <button onClick={handleRefreshPosture} className="mt-3 text-[9px] font-bold text-cyan-500 uppercase flex items-center gap-1 hover:text-cyan-400"><RefreshIcon size={10} /> Re-evaluate</button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto flex flex-col relative bg-[radial-gradient(circle_at_50%_0%,#0f172a,transparent)]">
        <header className="sticky top-0 z-10 bg-slate-950/80 backdrop-blur-md border-b border-slate-800 p-6 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Command Center</h2>
            <p className="text-slate-500 text-sm mt-1">Status: Cluster operational • Mode: {isLive ? 'Real-time' : 'Paused'}</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative group">
               <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
               <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search nodes..." className="bg-slate-900 border border-slate-800 rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/50 w-64" />
            </div>
            <button onClick={() => setIsLive(!isLive)} className="p-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-400 hover:text-cyan-400"><RefreshIcon size={20} className={isLive ? 'animate-spin-slow' : ''} /></button>
            <button onClick={() => setShowBulkModal(true)} className="bg-slate-800 hover:bg-slate-700 text-purple-400 border border-purple-500/30 px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition-all"><Database size={18} /> Bulk Analyze</button>
            <button onClick={handleAddNode} className="bg-cyan-600 hover:bg-cyan-500 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition-all shadow-lg active:scale-95"><Plus size={18} /> Deploy Probe</button>
          </div>
        </header>

        <div className="p-8 space-y-8 max-w-[1600px] mx-auto w-full">
          {activeTab === 'Dashboard' && (
            <>
              <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <SummaryCard label="Active IoT Nodes" value={devices.length} icon={<Smartphone size={20} />} colorClass="text-cyan-400 bg-cyan-400" />
                <SummaryCard label="Pending Alerts" value={events.length} icon={<Bell size={20} />} trend={events.length > 3 ? '+15%' : '-2%'} colorClass="text-rose-400 bg-rose-400" />
                <SummaryCard label="Global Anomaly" value={(devices.reduce((acc, d) => acc + d.anomalyScore, 0) / devices.length).toFixed(1)} icon={<Activity size={20} />} colorClass="text-amber-400 bg-amber-400" />
                <SummaryCard label="Scrub Rate" value="98.1%" icon={<Shield size={20} />} colorClass="text-emerald-400 bg-emerald-400" />
              </section>

              <section className="grid grid-cols-1 gap-6">
                <ThreatChart data={chartData} title="Attack Vector Propagation (Past 24 Hours)" />
              </section>

              <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
                <div className="xl:col-span-3 space-y-6">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-bold flex items-center gap-2 uppercase tracking-wider text-slate-400"><Cpu size={20} className="text-cyan-500" /> Hybrid Node Topology</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-4">
                    {filteredDevices.map(device => <DeviceCard key={device.id} device={device} />)}
                  </div>
                </div>
                <div className="xl:col-span-1 space-y-6">
                  <h3 className="text-lg font-bold flex items-center gap-2 uppercase tracking-wider text-slate-400"><Bell size={20} className="text-rose-500" /> Hybrid Verified Feed</h3>
                  <div className="space-y-4">
                    {filteredEvents.map(event => (
                      <div key={event.id} className="bg-slate-900/40 border border-slate-800 rounded-xl p-4 hover:bg-slate-900/60 transition-all cursor-pointer group relative overflow-hidden" onClick={() => setActiveAnalysis(event)}>
                        <div className="flex justify-between items-start mb-2">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-tighter ${event.severity === ThreatLevel.CRITICAL ? 'bg-rose-500/20 text-rose-500' : 'bg-orange-500/20 text-orange-500'}`}>{event.severity}</span>
                          <button onClick={(e) => { e.stopPropagation(); handleDismiss(event.id); }} className="text-slate-600 hover:text-slate-400"><Trash2 size={12} /></button>
                        </div>
                        <h4 className="font-bold text-slate-100 group-hover:text-cyan-400 transition-colors">{event.eventType}</h4>
                        <p className="text-[11px] text-slate-400 mt-2 line-clamp-2">{event.description}</p>
                        <div className="mt-4 pt-4 border-t border-slate-800 flex justify-between items-center text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                           <span>Layer 2 Confirmed</span>
                           <div className="flex gap-3">
                             <button 
                               onClick={(e) => { e.stopPropagation(); handleMitigate(event.id); }}
                               className="text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
                             >
                               <Shield size={10} /> Clear
                             </button>
                             <button className="text-cyan-400 hover:text-cyan-300">Inspect</button>
                           </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {activeTab === 'Methodology' && (
            <section className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-10">
                <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
                  <Shield className="text-cyan-400" /> Hybrid Decision System Methodology
                </h3>
                <p className="text-slate-400 mb-8 leading-relaxed">
                  CyberShield Sentinel uses a multi-layered approach to security, combining unsupervised and supervised machine learning models to maximize detection accuracy while minimizing false positives.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div className="bg-slate-950/50 p-8 rounded-2xl border border-slate-800 hover:border-cyan-500/30 transition-all">
                    <div className="w-12 h-12 bg-amber-500/10 rounded-xl flex items-center justify-center text-amber-500 mb-6">
                      <Zap size={24} />
                    </div>
                    <h4 className="text-lg font-bold mb-3 uppercase tracking-tight">Layer 1: Isolation Forest</h4>
                    <p className="text-sm text-slate-500 leading-relaxed">
                      Used for <strong>Anomaly Detection</strong>. It identifies structural outliers in network telemetry without requiring labeled data. It flags "unusual" behavior but doesn't confirm malicious intent.
                    </p>
                  </div>

                  <div className="bg-slate-950/50 p-8 rounded-2xl border border-slate-800 hover:border-cyan-500/30 transition-all">
                    <div className="w-12 h-12 bg-cyan-500/10 rounded-xl flex items-center justify-center text-cyan-400 mb-6">
                      <BrainCircuit size={24} />
                    </div>
                    <h4 className="text-lg font-bold mb-3 uppercase tracking-tight">Layer 2: Random Forest</h4>
                    <p className="text-sm text-slate-500 leading-relaxed">
                      Used for <strong>Threat Classification</strong>. Once an anomaly is flagged, Random Forest analyzes the feature set to classify it as Normal, Suspicious, or Malicious based on historical attack patterns.
                    </p>
                  </div>

                  <div className="bg-slate-950/50 p-8 rounded-2xl border border-slate-800 hover:border-cyan-500/30 transition-all">
                    <div className="w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center text-emerald-500 mb-6">
                      <Activity size={24} />
                    </div>
                    <h4 className="text-lg font-bold mb-3 uppercase tracking-tight">Layer 3: Regression Analysis</h4>
                    <p className="text-sm text-slate-500 leading-relaxed">
                      Used for <strong>Risk Scoring</strong>. Linear and Logistic Regression models calculate the probability of a successful breach and the overall network risk score based on current threat vectors.
                    </p>
                  </div>
                </div>

                <div className="mt-12 p-8 bg-slate-950/80 rounded-2xl border border-slate-800">
                  <h4 className="text-sm font-bold text-slate-500 uppercase tracking-[0.2em] mb-6">Decision Matrix Logic</h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="text-[10px] text-slate-600 uppercase tracking-widest border-b border-slate-800">
                          <th className="pb-4 px-4">Layer 1 (IsoForest)</th>
                          <th className="pb-4 px-4">Layer 2 (RandForest)</th>
                          <th className="pb-4 px-4">Final Verdict</th>
                          <th className="pb-4 px-4">Action Taken</th>
                        </tr>
                      </thead>
                      <tbody className="text-sm">
                        <tr className="border-b border-slate-800/50">
                          <td className="py-4 px-4 text-emerald-500 font-bold">NORMAL</td>
                          <td className="py-4 px-4 text-slate-600">-</td>
                          <td className="py-4 px-4 text-emerald-500 font-bold">SAFE</td>
                          <td className="py-4 px-4 text-slate-500">Continue Monitoring</td>
                        </tr>
                        <tr className="border-b border-slate-800/50">
                          <td className="py-4 px-4 text-amber-500 font-bold">ANOMALY</td>
                          <td className="py-4 px-4 text-emerald-500 font-bold">NORMAL</td>
                          <td className="py-4 px-4 text-amber-500 font-bold">SUSPICIOUS</td>
                          <td className="py-4 px-4 text-slate-500">Watch & Log</td>
                        </tr>
                        <tr>
                          <td className="py-4 px-4 text-amber-500 font-bold">ANOMALY</td>
                          <td className="py-4 px-4 text-rose-500 font-bold">MALICIOUS</td>
                          <td className="py-4 px-4 text-rose-500 font-bold">CONFIRMED THREAT</td>
                          <td className="py-4 px-4 text-slate-500">Automated Mitigation</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </section>
          )}

          {activeTab === 'Backend' && (
            <section className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-10">
                <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
                  <Code className="text-cyan-400" /> Python-Based Hybrid Decision Logic
                </h3>
                <p className="text-slate-400 mb-8 leading-relaxed">
                  The following Python implementation demonstrates the core logic of our Hybrid Decision System. It combines Isolation Forest for unsupervised anomaly detection and Random Forest for supervised threat classification.
                </p>
                <PythonCodeView />
              </div>
            </section>
          )}

          {activeTab === 'Assets' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
              {filteredDevices.map(device => <DeviceCard key={device.id} device={device} />)}
            </div>
          )}

          {activeTab === 'Threat Feed' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              {filteredEvents.map(event => (
                <div key={event.id} className="bg-slate-900/40 border border-slate-800 rounded-xl p-6 hover:bg-slate-900/60 transition-all cursor-pointer group relative overflow-hidden" onClick={() => setActiveAnalysis(event)}>
                  <div className="flex justify-between items-start mb-4">
                    <span className={`px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-widest ${event.severity === ThreatLevel.CRITICAL ? 'bg-rose-500/20 text-rose-500' : 'bg-orange-500/20 text-orange-500'}`}>{event.severity}</span>
                    <span className="text-xs text-slate-500 font-mono">{event.timestamp}</span>
                  </div>
                  <h4 className="text-lg font-bold text-slate-100 group-hover:text-cyan-400 transition-colors mb-2">{event.eventType}</h4>
                  <p className="text-sm text-slate-400 leading-relaxed mb-4">{event.description}</p>
                  <div className="pt-4 border-t border-slate-800 flex justify-between items-center text-xs text-slate-500 font-bold uppercase tracking-widest">
                     <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" /> Layer 2 Confirmed</span>
                     <div className="flex gap-4">
                       <button 
                         onClick={(e) => { e.stopPropagation(); handleMitigate(event.id); }}
                         className="text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
                       >
                         <Shield size={14} /> Clear Threat
                       </button>
                       <button className="text-cyan-400 hover:text-cyan-300">Detailed Analysis</button>
                     </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          {activeTab === 'Heuristics' && (
  <section className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
    <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-10">
      
      <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
        <Activity className="text-cyan-400" /> Heuristic Analysis
      </h3>

      <p className="text-slate-400 mb-6">
        Anomaly trend visualization based on behavioral analysis of IoT devices.
      </p>

      {/* GRAPH */}
      <ThreatChart data={chartData} title="Heuristic Anomaly Trend" />

    </div>
  </section>
)}
        </div>

        {activeAnalysis && <AISentinelOverlay event={activeAnalysis} onClose={() => setActiveAnalysis(null)} onMitigate={() => handleMitigate(activeAnalysis.id)} onDismiss={() => handleDismiss(activeAnalysis.id)} onReport={() => handleReport(activeAnalysis)} />}
        {showBulkModal && <BulkDataModal onClose={() => setShowBulkModal(false)} />}
      </main>
    </div>
  );
};

interface NavItemProps {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  count?: number;
  onClick?: () => void;
}

const NavItem: React.FC<NavItemProps> = ({ icon, label, active, count, onClick }) => (
  <button onClick={onClick} className={`w-full flex items-center justify-between p-3 rounded-lg transition-all group ${active ? 'bg-cyan-500/10 text-cyan-500 border border-cyan-500/20' : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'}`}>
    <div className="flex items-center gap-3">
      {icon}
      <span className="text-sm font-semibold">{label}</span>
    </div>
    {count !== undefined && (
      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${active ? 'bg-cyan-500 text-white' : 'bg-slate-800 text-slate-500 group-hover:bg-slate-700'}`}>
        {count}
      </span>
    )}
  </button>
);

export default App;
