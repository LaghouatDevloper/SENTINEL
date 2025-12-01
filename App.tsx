import React, { useState, useEffect } from "react";
import { Sidebar } from "./components/Sidebar";
import { LiveMonitor } from "./components/LiveMonitor";
import { SecurityModule, AnalysisResult, LogEntry, ThreatLevel } from "./types";
import { analyzeSecurityFrame } from "./services/geminiService";
import { 
  Activity, 
  AlertOctagon, 
  Terminal, 
  TrendingUp,
  Search,
  Shield
} from "lucide-react";
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

// --- Dashboard Components ---

const StatusCard = ({ title, value, sub, color }: { title: string; value: string; sub: string; color: string }) => (
  <div className="bg-sentinel-panel border border-slate-700 p-4 rounded-lg">
    <h3 className="text-slate-400 text-xs font-mono uppercase tracking-widest mb-2">{title}</h3>
    <div className={`text-2xl font-bold ${color} font-mono`}>{value}</div>
    <div className="text-slate-500 text-xs mt-1">{sub}</div>
  </div>
);

const ThreatChart = ({ data }: { data: { name: string; value: number }[] }) => (
  <div className="h-40 w-full mt-4">
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data}>
        <XAxis dataKey="name" tick={{fill: '#64748b', fontSize: 10}} axisLine={false} tickLine={false} />
        <Tooltip 
          contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#e2e8f0' }}
          cursor={{fill: 'rgba(255,255,255,0.05)'}}
        />
        <Bar dataKey="value" radius={[4, 4, 0, 0]}>
          {data.map((entry, index) => (
             <Cell key={`cell-${index}`} fill={entry.name === 'CRITICAL' ? '#ef4444' : entry.name === 'HIGH' ? '#f59e0b' : '#0ea5e9'} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  </div>
);

const LogConsole = ({ logs }: { logs: LogEntry[] }) => (
  <div className="bg-black border border-slate-800 rounded-lg p-4 font-mono text-xs h-64 overflow-y-auto">
    <div className="flex items-center gap-2 mb-2 text-slate-400 border-b border-slate-800 pb-2">
      <Terminal size={14} /> SYSTEM LOGS
    </div>
    <div className="space-y-1">
      {logs.length === 0 && <span className="text-slate-600">No activity recorded...</span>}
      {logs.map((log) => (
        <div key={log.id} className="flex gap-2">
          <span className="text-slate-600">[{log.timestamp.toLocaleTimeString()}]</span>
          <span className={`font-bold ${
            log.level === ThreatLevel.CRITICAL ? "text-sentinel-alert" :
            log.level === ThreatLevel.HIGH ? "text-sentinel-warn" :
            log.level === ThreatLevel.MEDIUM ? "text-blue-400" : "text-sentinel-safe"
          }`}>{log.level}</span>
          <span className="text-slate-300">[{log.module}]</span>
          <span className="text-slate-400 truncate">{log.message}</span>
        </div>
      ))}
    </div>
  </div>
);

// --- Main App Logic ---

const App: React.FC = () => {
  const [currentModule, setCurrentModule] = useState<SecurityModule>(SecurityModule.DASHBOARD);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [lastAnalysis, setLastAnalysis] = useState<AnalysisResult | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [threatStats, setThreatStats] = useState([
    { name: 'LOW', value: 12 },
    { name: 'MEDIUM', value: 5 },
    { name: 'HIGH', value: 2 },
    { name: 'CRITICAL', value: 0 },
  ]);

  const handleCapture = async (imageData: string) => {
    setIsAnalyzing(true);
    // If on Dashboard, we default to Video Analysis (General)
    const activeModule = currentModule === SecurityModule.DASHBOARD 
      ? SecurityModule.SUSPICIOUS_OBJECT 
      : currentModule;

    try {
      const result = await analyzeSecurityFrame(imageData, activeModule);
      setLastAnalysis(result);
      
      // Update Logs
      const newLog: LogEntry = {
        id: Math.random().toString(36).substr(2, 9),
        timestamp: new Date(),
        module: activeModule,
        message: result.summary,
        level: result.threatLevel as ThreatLevel,
      };
      setLogs((prev) => [newLog, ...prev].slice(0, 50)); // Keep last 50

      // Update Stats (Simulation)
      setThreatStats(prev => prev.map(item => 
        item.name === result.threatLevel 
          ? { ...item, value: item.value + 1 } 
          : item
      ));

    } catch (error) {
      console.error("Analysis failed", error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getThreatColor = (level: string) => {
    switch (level) {
      case ThreatLevel.CRITICAL: return "text-sentinel-alert border-sentinel-alert bg-sentinel-alert/10";
      case ThreatLevel.HIGH: return "text-sentinel-warn border-sentinel-warn bg-sentinel-warn/10";
      case ThreatLevel.MEDIUM: return "text-blue-400 border-blue-400 bg-blue-400/10";
      default: return "text-sentinel-safe border-sentinel-safe bg-sentinel-safe/10";
    }
  };

  return (
    <div className="flex h-screen bg-sentinel-dark text-slate-200 overflow-hidden font-sans selection:bg-sentinel-accent selection:text-white">
      <Sidebar currentModule={currentModule} setModule={setCurrentModule} />

      <main className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-16 border-b border-slate-800 flex items-center justify-between px-6 bg-sentinel-dark/50 backdrop-blur">
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-bold text-white tracking-wide">{currentModule.replace(/_/g, " ")}</h2>
            {isAnalyzing && (
              <span className="flex items-center gap-2 text-xs font-mono text-sentinel-accent animate-pulse">
                <Activity size={14} /> ANALYZING FRAME...
              </span>
            )}
          </div>
          <div className="flex items-center gap-4">
             <div className="px-3 py-1 rounded-full bg-slate-800 border border-slate-700 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500"></div>
                <span className="text-xs font-mono text-slate-400">NETWORK: SECURE</span>
             </div>
          </div>
        </header>

        {/* Content Grid */}
        <div className="flex-1 p-6 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left Column: Feed & Primary Controls (8 cols) */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            <div className="aspect-video w-full rounded-lg overflow-hidden shadow-2xl ring-1 ring-slate-700 relative group">
                <LiveMonitor onCapture={handleCapture} isAnalyzing={isAnalyzing} />
            </div>

            {/* Analysis Result Panel */}
            {lastAnalysis ? (
              <div className="bg-sentinel-panel border border-slate-700 rounded-lg p-6 animate-in slide-in-from-bottom-4 fade-in duration-300">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-slate-400 text-xs font-mono uppercase">Latest Scan Analysis</h3>
                    <p className="text-lg font-semibold text-white mt-1">{lastAnalysis.summary}</p>
                  </div>
                  <div className={`px-4 py-2 rounded border font-mono font-bold tracking-wider ${getThreatColor(lastAnalysis.threatLevel)}`}>
                    {lastAnalysis.threatLevel}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="bg-slate-900/50 p-3 rounded border border-slate-800">
                        <span className="text-slate-500 text-xs uppercase block mb-1">Recommendation</span>
                        <p className="text-sm text-slate-300">{lastAnalysis.recommendation}</p>
                    </div>
                    <div className="bg-slate-900/50 p-3 rounded border border-slate-800">
                        <span className="text-slate-500 text-xs uppercase block mb-1">Entity Count</span>
                        <p className="text-2xl font-mono text-white">{lastAnalysis.count}</p>
                    </div>
                </div>

                <div>
                  <h4 className="text-xs font-mono text-slate-500 uppercase mb-3 flex items-center gap-2">
                    <Search size={14} /> Detected Entities
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {lastAnalysis.entities.map((entity, i) => (
                      <div key={i} className="flex items-center justify-between bg-slate-800/50 p-2 rounded border border-slate-700/50">
                        <div className="flex items-center gap-3">
                           <div className="w-8 h-8 rounded bg-slate-700 flex items-center justify-center text-xs font-bold text-slate-400">
                             {(entity.confidence * 100).toFixed(0)}%
                           </div>
                           <div>
                             <p className="text-sm font-medium text-slate-200">{entity.type}</p>
                             <p className="text-xs text-slate-500">{entity.id}</p>
                           </div>
                        </div>
                        <p className="text-xs text-slate-400 italic max-w-[150px] truncate text-right">{entity.details}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-sentinel-panel/50 border border-slate-800 rounded-lg p-12 flex flex-col items-center justify-center text-slate-600 border-dashed">
                <Shield size={48} className="mb-4 opacity-50" />
                <p className="font-mono">No analysis data. Initiate scan.</p>
              </div>
            )}
          </div>

          {/* Right Column: Stats & Logs (4 cols) */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            
            <div className="grid grid-cols-2 gap-4">
              <StatusCard 
                 title="Threat Level" 
                 value={lastAnalysis?.threatLevel || "SAFE"} 
                 sub="Current Sector" 
                 color={lastAnalysis?.threatLevel === ThreatLevel.CRITICAL ? "text-sentinel-alert" : "text-sentinel-safe"} 
              />
              <StatusCard 
                 title="Active Units" 
                 value="4" 
                 sub="Cameras Online" 
                 color="text-slate-200" 
              />
            </div>

            <div className="bg-sentinel-panel border border-slate-700 p-4 rounded-lg">
               <div className="flex items-center justify-between mb-2">
                 <h3 className="text-slate-400 text-xs font-mono uppercase tracking-widest">Threat Trends</h3>
                 <TrendingUp size={14} className="text-slate-500" />
               </div>
               <ThreatChart data={threatStats} />
            </div>

            <LogConsole logs={logs} />

            <div className="bg-gradient-to-br from-sentinel-accent/20 to-transparent border border-sentinel-accent/30 p-4 rounded-lg">
                <h3 className="text-sentinel-accent text-sm font-bold mb-1 flex items-center gap-2">
                    <AlertOctagon size={16} /> SYSTEM OVERRIDE
                </h3>
                <p className="text-xs text-slate-400 mb-3">
                    Authorized personnel only. Emergency protocol activation available.
                </p>
                <button className="w-full py-2 bg-slate-900 hover:bg-slate-800 border border-sentinel-accent text-sentinel-accent text-xs font-mono rounded transition-colors uppercase tracking-widest">
                    Lockdown Protocol
                </button>
            </div>

          </div>

        </div>
      </main>
    </div>
  );
};

export default App;