import React, { useState } from 'react';
import {
  MessageSquare,
  Layers,
  Code,
  Database,
  Boxes,
  Terminal,
  Activity,
  Compass,
  Mic,
  Sparkles,
  Eye,
  Sliders,
  ChevronUp,
  X,
  Target,
} from 'lucide-react';

interface CornerNavDockProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenSpeakingModal: () => void;
  onOpenVisionModal: () => void;
  onOpenFeaturesMatrix: () => void;
  isHudOverlayOpen: boolean;
  onToggleHudOverlay: () => void;
  playTone: (freq?: number, type?: OscillatorType) => void;
}

export const CornerNavDock: React.FC<CornerNavDockProps> = ({
  activeTab,
  setActiveTab,
  onOpenSpeakingModal,
  onOpenVisionModal,
  onOpenFeaturesMatrix,
  isHudOverlayOpen,
  onToggleHudOverlay,
  playTone,
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);

  const tabs = [
    { id: 'home', label: '3D Liquid Core', icon: Sparkles, badge: 'Home' },
    { id: 'console', label: 'Console', icon: MessageSquare, badge: 'AI' },
    { id: 'architecture', label: 'Kernel Arc', icon: Layers, badge: 'L1' },
    { id: 'sandbox', label: 'Sandbox', icon: Code, badge: 'Code' },
    { id: 'memory', label: 'Memory', icon: Database, badge: 'L2' },
    { id: 'modules', label: 'Modules', icon: Boxes, badge: 'L5' },
    { id: 'terminal', label: 'Terminal', icon: Terminal, badge: 'Logs' },
    { id: 'telemetry', label: 'Telemetry', icon: Activity, badge: 'Live' },
  ];

  return (
    <div className="fixed bottom-6 left-6 z-50 font-mono select-none">
      {/* Floating Menu Popover */}
      {isOpen && (
        <div className="mb-3 bg-[#050608]/95 border-2 border-cyan-400/80 rounded-2xl p-3 shadow-[0_0_40px_rgba(34,211,238,0.35)] backdrop-blur-2xl text-[#e0e6ed] w-64 space-y-2 animate-in fade-in slide-in-from-bottom-4 duration-200">
          <div className="flex items-center justify-between border-b border-[#1a1d23] pb-2 px-1">
            <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest flex items-center space-x-1.5">
              <Compass className="w-3.5 h-3.5 text-cyan-400 animate-spin" />
              <span>Corner Perspective Menu</span>
            </span>
            <button
              onClick={() => {
                playTone(400, 'sine');
                setIsOpen(false);
              }}
              className="p-1 rounded bg-[#0c0e12] hover:bg-[#12151c] text-[#6b7280] hover:text-white border border-[#1a1d23]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Perspective View Tabs List */}
          <div className="space-y-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    playTone(800, 'sine');
                    setActiveTab(tab.id);
                  }}
                  id={`corner-nav-tab-${tab.id}`}
                  className={`w-full px-3 py-2 rounded-xl flex items-center justify-between text-xs transition-all duration-150 border ${
                    isActive
                      ? 'bg-cyan-400/15 border-cyan-400 text-cyan-300 font-bold shadow-[0_0_15px_rgba(34,211,238,0.25)]'
                      : 'bg-[#0c0e12] hover:bg-[#12151c] border-[#1a1d23] text-[#94a3b8] hover:text-white'
                  }`}
                >
                  <div className="flex items-center space-x-2.5">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-400' : 'text-[#6b7280]'}`} />
                    <span>{tab.label}</span>
                  </div>
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#12151c] text-[#6b7280] border border-[#1a1d23] font-mono">
                    {tab.badge}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Special Quick Action Tools */}
          <div className="pt-2 border-t border-[#1a1d23] grid grid-cols-2 gap-1.5">
            <button
              onClick={() => {
                playTone(900, 'sine');
                onOpenSpeakingModal();
              }}
              className="px-2 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 text-[10px] font-bold uppercase flex items-center justify-center space-x-1 transition-colors"
            >
              <Mic className="w-3 h-3 text-rose-400" />
              <span>Voice Core</span>
            </button>

            <button
              onClick={() => {
                playTone(850, 'sine');
                onOpenVisionModal();
              }}
              className="px-2 py-1.5 rounded-lg bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-300 border border-indigo-500/30 text-[10px] font-bold uppercase flex items-center justify-center space-x-1 transition-colors"
            >
              <Eye className="w-3 h-3 text-indigo-400" />
              <span>Vision AI</span>
            </button>
          </div>

          <div className="pt-1 flex items-center justify-between text-[10px] text-[#6b7280]">
            <button
              onClick={() => {
                playTone(700, 'sine');
                onToggleHudOverlay();
              }}
              className="hover:text-cyan-400 flex items-center space-x-1"
            >
              <Sliders className="w-3 h-3" />
              <span>{isHudOverlayOpen ? 'Hide HUD' : 'Show HUD'}</span>
            </button>
            <button
              onClick={() => {
                playTone(900, 'sine');
                onOpenFeaturesMatrix();
              }}
              className="text-cyan-400 font-bold hover:underline flex items-center space-x-1"
            >
              <Sparkles className="w-3 h-3" />
              <span>20 Features</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Trigger Corner Button Dock Launcher */}
      <button
        onClick={() => {
          playTone(isOpen ? 400 : 900, 'sine');
          setIsOpen((prev) => !prev);
        }}
        id="corner-nav-dock-trigger"
        className={`px-4 py-3 rounded-2xl flex items-center space-x-3 transition-all duration-300 shadow-2xl border-2 ${
          isOpen
            ? 'bg-cyan-400 text-black border-cyan-300 shadow-[0_0_30px_rgba(34,211,238,0.7)]'
            : 'bg-[#050608]/95 hover:bg-[#0c0e12] border-cyan-400/80 text-cyan-300 shadow-[0_0_25px_rgba(34,211,238,0.4)] backdrop-blur-xl'
        }`}
      >
        <div className="relative flex items-center justify-center">
          <Compass className={`w-5 h-5 ${isOpen ? 'text-black animate-spin' : 'text-cyan-400'}`} />
          <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
        </div>

        <div className="flex flex-col text-left">
          <span className="text-xs font-bold uppercase tracking-wider leading-none">
            Corner Nav Dock
          </span>
          <span className="text-[9px] opacity-80 uppercase tracking-widest mt-0.5 font-mono">
            View Tabs & Voice Core
          </span>
        </div>

        <ChevronUp className={`w-4 h-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>
    </div>
  );
};
