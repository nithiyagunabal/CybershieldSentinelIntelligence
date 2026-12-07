
import React from 'react';

interface DataPoint {
  time: string;
  count: number;
}

interface ThreatChartProps {
  data: DataPoint[];
  title: string;
}

export const ThreatChart: React.FC<ThreatChartProps> = ({ data, title }) => {
  const maxCount = Math.max(...data.map(d => d.count), 1);
  const width = 800;
  const height = 200;
  const padding = 20;

  const points = data.map((d, i) => {
    const x = (i / (data.length - 1)) * (width - padding * 2) + padding;
    const y = height - ((d.count / maxCount) * (height - padding * 2) + padding);
    return `${x},${y}`;
  }).join(' ');

  const areaPoints = `20,${height} ${points} ${width - padding},${height}`;

  return (
    <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-6 overflow-hidden">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse" />
          {title}
        </h3>
        <div className="flex gap-4 text-[10px] font-bold uppercase tracking-tighter text-slate-500">
          <span className="flex items-center gap-1"><div className="w-1.5 h-1.5 rounded-full bg-cyan-500" /> Malicious</span>
          <span className="flex items-center gap-1"><div className="w-1.5 h-1.5 rounded-full bg-slate-700" /> Baseline</span>
        </div>
      </div>
      
      <div className="relative w-full overflow-x-auto">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-48 min-w-[600px]">
          <defs>
            <linearGradient id="gradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#06b6d4" stopOpacity="0" />
            </linearGradient>
          </defs>
          
          {/* Horizontal Grid Lines */}
          {[0, 0.5, 1].map((p, i) => (
            <line 
              key={i}
              x1={padding} y1={height - (p * (height - padding * 2) + padding)}
              x2={width - padding} y2={height - (p * (height - padding * 2) + padding)}
              stroke="#1e293b" strokeWidth="1" strokeDasharray="4"
            />
          ))}

          {/* Area */}
          <polyline
            points={areaPoints}
            fill="url(#gradient)"
          />

          {/* Line */}
          <polyline
            points={points}
            fill="none"
            stroke="#06b6d4"
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {/* Points */}
          {data.map((d, i) => {
            const x = (i / (data.length - 1)) * (width - padding * 2) + padding;
            const y = height - ((d.count / maxCount) * (height - padding * 2) + padding);
            return (
              <circle key={i} cx={x} cy={y} r="3" fill="#06b6d4" className="hover:r-5 transition-all cursor-crosshair">
                <title>{`${d.time}: ${d.count} threats`}</title>
              </circle>
            );
          })}
        </svg>
      </div>

      <div className="flex justify-between mt-4 px-5">
        {data.filter((_, i) => i % 2 === 0).map((d, i) => (
          <span key={i} className="text-[10px] mono text-slate-600 font-medium">
            {d.time}
          </span>
        ))}
      </div>
    </div>
  );
};
