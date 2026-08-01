import React from 'react';
import {
  Cpu,
  Activity,
  ShieldCheck,
  Zap,
  Bot,
  Layers,
  Code,
  Database,
  Boxes,
  Terminal as TerminalIcon,
  BarChart2,
  Volume2,
  VolumeX,
  Eye,
  Radio,
  Sparkles,
  Mic,
} from 'lucide-react';
import { TelemetryState } from '../types';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  telemetry: TelemetryState;
  soundEnabled: boolean;
  setSoundEnabled: React.Dispatch<React.SetStateAction<boolean>>;
  onOpenVision: () => void;
  onOpenFeaturesMatrix: () => void;
  onOpenSpeakingModal: () => void;
  isHudOverlayOpen: boolean;
  onToggleHudOverlay: () => void;
  playTone: (freq?: number, type?: OscillatorType) => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  telemetry,
  soundEnabled,
  setSoundEnabled,
  onOpenVision,
  onOpenFeaturesMatrix,
  onOpenSpeakingModal,
  isHudOverlayOpen,
  onToggleHudOverlay,
  playTone,
}) => {
  const [utcTime, setUtcTime] = React.useState<string>('');

  React.useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setUtcTime(now.toUTCString().split(' ')[4] + ' UTC');
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const tabs = [
    { id: 'home', label: '3D Liquid Core', icon: Sparkles, badge: 'Home' },
    { id: 'console', label: 'Jarvis Console', icon: Bot, badge: 'AI Live' },
    { id: 'architecture', label: 'Architecture Stack', icon: Layers },
    { id: 'sandbox', label: 'Engineering Sandbox', icon: Code },
    { id: 'memory', label: 'Memory & Persona', icon: Database },
    { id: 'modules', label: 'Module Hub', icon: Boxes },
    { id: 'terminal', label: 'Terminal CLI', icon: TerminalIcon },
    { id: 'telemetry', label: 'Telemetry & Bus', icon: BarChart2 },
  ];

  const handleTabClick = (tabId: string) => {
    playTone(600, 'sine');
    setActiveTab(tabId);
  };

  return (
    <header className="bg-[#0a0c10] border-b border-[#1a1d23] sticky top-0 z-40 text-[#e0e6ed] shadow-2xl">
      {/* Top HUD Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-4">
        {/* Brand Logo & Title - Immersive UI Style */}
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-3 cursor-pointer group" onClick={() => handleTabClick('home')}>
            <div className="w-3 h-3 bg-cyan-400 rounded-full shadow-[0_0_10px_rgba(34,211,238,0.8)] animate-pulse" />
            <h1 className="text-sm font-mono tracking-[0.25em] uppercase text-cyan-400 font-bold group-hover:text-cyan-300 transition-colors">
              Project Antigravity <span className="text-[#6b7280] font-normal">//</span> Jarvis v4.2.0
            </h1>
          </div>
          <span className="hidden lg:inline-flex text-[10px] font-mono uppercase tracking-widest text-[#6b7280] px-2 py-0.5 rounded bg-[#0c0e12] border border-[#1a1d23]">
            MICROKERNEL OS
          </span>
        </div>

        {/* System Status HUD Indicators */}
        <div className="hidden md:flex items-center space-x-8 text-right font-mono">
          <div>
            <div className="text-[10px] text-[#6b7280] uppercase tracking-widest">System Status</div>
            <div className="text-xs text-emerald-400 font-bold flex items-center space-x-1.5 justify-end">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>ALL MODULES STABLE</span>
            </div>
          </div>

          <div>
            <div className="text-[10px] text-[#6b7280] uppercase tracking-widest">Security Level</div>
            <div className="text-xs text-amber-400 font-bold">PROTOCOL 5 ACTIVE</div>
          </div>

          <div className="h-7 w-px bg-[#1a1d23]" />

          <div className="text-xs text-cyan-400 font-bold tracking-wider">
            {utcTime || '14:22:09 UTC'}
          </div>
        </div>

        {/* Quick Controls */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() => {
              playTone(1000, 'sine');
              onOpenSpeakingModal();
            }}
            id="btn-open-voice-orb"
            className="flex items-center space-x-1.5 px-3 py-1.5 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-400/50 rounded text-xs font-mono font-bold transition-all shadow-[0_0_12px_rgba(34,211,238,0.3)] animate-pulse"
            title="Launch Interactive 3D Holographic Speaking Core Modal"
          >
            <Radio className="w-3.5 h-3.5 text-cyan-400 animate-spin" />
            <span className="hidden sm:inline">3D Speaking Core</span>
          </button>

          <button
            onClick={() => {
              playTone(900, 'sine');
              onOpenFeaturesMatrix();
            }}
            id="btn-open-features-matrix"
            className="flex items-center space-x-1.5 px-3 py-1.5 bg-gradient-to-r from-cyan-500/20 to-indigo-500/20 hover:from-cyan-500/30 hover:to-indigo-500/30 text-cyan-300 border border-cyan-400/50 rounded text-xs font-mono font-bold transition-all shadow-[0_0_12px_rgba(34,211,238,0.2)]"
            title="View All 20 System Capabilities & Features Matrix"
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-spin" />
            <span className="hidden sm:inline">20 Features Matrix</span>
          </button>

          <button
            onClick={() => {
              playTone(850, 'sine');
              onToggleHudOverlay();
            }}
            id="btn-toggle-hud-overlay"
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded text-xs font-mono transition-colors border shadow-md ${
              isHudOverlayOpen
                ? 'bg-cyan-400 text-black border-cyan-300 font-bold shadow-[0_0_12px_rgba(34,211,238,0.5)]'
                : 'bg-[#12151c] hover:bg-cyan-950/60 text-cyan-400 border-cyan-500/40'
            }`}
            title="Toggle Transparent Floating HUD Overlay"
          >
            <Bot className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{isHudOverlayOpen ? 'Overlay HUD Active' : 'Transparent HUD'}</span>
          </button>

          <button
            onClick={() => {
              playTone(800, 'sine');
              onOpenVision();
            }}
            id="btn-vision-inspect"
            className="flex items-center space-x-1.5 px-3 py-1.5 bg-[#12151c] hover:bg-cyan-950/60 text-cyan-400 border border-cyan-500/40 rounded text-xs font-mono transition-colors shadow-[0_0_8px_rgba(34,211,238,0.25)]"
            title="Launch Screen/Vision Inspector"
          >
            <Eye className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">Vision Engine</span>
          </button>

          <button
            onClick={() => {
              const next = !soundEnabled;
              setSoundEnabled(next);
              if (next) playTone(520, 'triangle');
            }}
            id="btn-sound-toggle"
            className={`p-1.5 rounded border text-xs font-mono transition-colors ${
              soundEnabled
                ? 'bg-[#12151c] text-cyan-400 border-cyan-500/50'
                : 'bg-[#0a0c10] text-[#6b7280] border-[#1a1d23]'
            }`}
            title={soundEnabled ? 'Audio Synth FX Active' : 'Mute Audio Synth FX'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-cyan-400" /> : <VolumeX className="w-4 h-4" />}
          </button>

          <div className="flex items-center space-x-1 px-2.5 py-1 rounded bg-[#0c0e12] border border-[#1a1d23] text-emerald-400 text-xs font-mono">
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Gemini 3.6</span>
          </div>
        </div>
      </div>

      {/* Main Navigation Tabs Bar with Immersive UI Styling */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-[#1a1d23] overflow-x-auto no-scrollbar">
        <nav className="flex space-x-2 py-2 min-w-max">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`nav-tab-${tab.id}`}
                onClick={() => handleTabClick(tab.id)}
                className={`flex items-center space-x-2 px-3.5 py-1.5 rounded text-xs font-mono uppercase tracking-wider transition-all duration-200 ${
                  isActive
                    ? 'bg-[#12151c] text-cyan-400 border-l-2 border-cyan-400 border-t border-r border-b border-[#1a1d23] font-bold shadow-[0_0_12px_rgba(34,211,238,0.15)]'
                    : 'text-[#94a3b8] hover:text-white hover:bg-[#0c0e12] border border-transparent'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-cyan-400' : 'text-[#6b7280]'}`} />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
