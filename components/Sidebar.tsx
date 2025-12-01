import React from "react";
import {
  ShieldAlert,
  Car,
  Users,
  ScanFace,
  PackageSearch,
  LandPlot,
  LayoutDashboard,
} from "lucide-react";
import { SecurityModule } from "../types";

interface SidebarProps {
  currentModule: SecurityModule;
  setModule: (module: SecurityModule) => void;
}

const modules = [
  { id: SecurityModule.DASHBOARD, icon: LayoutDashboard, label: "Overview" },
  { id: SecurityModule.VEHICLE_TRACKING, icon: Car, label: "Vehicle Tracking" },
  { id: SecurityModule.FAKE_RECOGNITION, icon: ScanFace, label: "Identity Verify" },
  { id: SecurityModule.SUSPICIOUS_OBJECT, icon: PackageSearch, label: "Object Detection" },
  { id: SecurityModule.BORDER_SECURITY, icon: LandPlot, label: "Perimeter Sec" },
  { id: SecurityModule.CROWD_COUNTING, icon: Users, label: "Crowd Analytics" },
];

export const Sidebar: React.FC<SidebarProps> = ({ currentModule, setModule }) => {
  return (
    <div className="w-64 h-full bg-sentinel-dark border-r border-slate-800 flex flex-col shrink-0">
      <div className="p-6 border-b border-slate-800">
        <div className="flex items-center gap-3 text-sentinel-accent">
          <ShieldAlert size={32} />
          <div>
            <h1 className="font-bold text-lg tracking-wider">SENTINEL</h1>
            <p className="text-[10px] text-slate-500 font-mono uppercase">AI Defense Grid</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto py-6 px-3 space-y-1">
        {modules.map((mod) => (
          <button
            key={mod.id}
            onClick={() => setModule(mod.id)}
            className={`w-full flex items-center gap-4 px-4 py-3 rounded-md transition-all duration-200 group ${
              currentModule === mod.id
                ? "bg-sentinel-accent/10 text-sentinel-accent border-l-2 border-sentinel-accent"
                : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            }`}
          >
            <mod.icon
              size={20}
              className={currentModule === mod.id ? "text-sentinel-accent" : "text-slate-500 group-hover:text-slate-300"}
            />
            <span className="font-mono text-sm font-medium">{mod.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-800 text-xs text-slate-600 font-mono">
        <p>SYSTEM STATUS: <span className="text-sentinel-safe">ONLINE</span></p>
        <p>V 2.5.0-FLASH</p>
      </div>
    </div>
  );
};