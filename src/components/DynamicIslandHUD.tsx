import React, { useState, useEffect } from 'react';
import { TargetHighlight, ChatMessage, TelemetryState } from '../types';
import { parseJarvisCommand } from '../utils/jarvisCommandParser';
import {
  Sparkles,
  Target,
  Mic,
  MicOff,
  Radio,
  Send,
  Activity,
  ChevronDown,
  Navigation,
  Compass,
  MessageSquare,
  Layers,
  Code,
  Database,
  Boxes,
  Terminal,
  BarChart2,
  Volume2,
  VolumeX,
  Eye,
  Sliders,
  X,
  Zap,
} from 'lucide-react';

interface DynamicIslandHUDProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  targetHighlight: TargetHighlight | null;
  setTargetHighlight: (target: TargetHighlight | null) => void;
  telemetry: TelemetryState;
  soundEnabled: boolean;
  setSoundEnabled: React.Dispatch<React.SetStateAction<boolean>>;
  onOpenSpeakingModal: () => void;
  onOpenVisionModal: () => void;
  onOpenFeaturesMatrix: () => void;
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  playTone: (freq?: number, type?: OscillatorType) => void;
  addLog: (level: 'INFO' | 'SUCCESS' | 'WARN' | 'ERROR' | 'SECURITY', source: string, msg: string) => void;
}

export const DynamicIslandHUD: React.FC<DynamicIslandHUDProps> = ({
  activeTab,
  setActiveTab,
  targetHighlight,
  setTargetHighlight,
  telemetry,
  soundEnabled,
  setSoundEnabled,
  onOpenSpeakingModal,
  onOpenVisionModal,
  onOpenFeaturesMatrix,
  setMessages,
  playTone,
  addLog,
}) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [commandText, setCommandText] = useState<string>('');
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);

  // Sync speech synthesis state to trigger live wave animations in island
  useEffect(() => {
    const interval = setInterval(() => {
      if ('speechSynthesis' in window) {
        setIsSpeaking(window.speechSynthesis.speaking);
      }
    }, 150);
    return () => clearInterval(interval);
  }, []);

  const tabs = [
    { id: 'home', label: '3D Liquid Core', icon: Sparkles },
    { id: 'console', label: 'Console', icon: MessageSquare },
    { id: 'architecture', label: 'Kernel Arch', icon: Layers },
    { id: 'sandbox', label: 'Sandbox', icon: Code },
    { id: 'memory', label: 'Memory', icon: Database },
    { id: 'modules', label: 'Modules', icon: Boxes },
    { id: 'terminal', label: 'Terminal', icon: Terminal },
    { id: 'telemetry', label: 'Telemetry', icon: BarChart2 },
  ];

  const handleCommandSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commandText.trim()) return;
    playTone(950, 'sine');
    addLog('INFO', 'DynamicIsland', `Command executed: "${commandText}"`);

    const result = parseJarvisCommand(commandText, setActiveTab);
    setTargetHighlight(result.targetHighlight);

    if (result.chatMessage) {
      setMessages((prev) => [
        ...prev,
        {
          id: `island_cmd_${Date.now()}`,
          sender: 'jarvis',
          content: result.chatMessage!,
          timestamp: new Date().toLocaleTimeString(),
        },
      ]);
    }

    setCommandText('');
  };

  return (
    <div className="fixed top-3 left-1/2 -translate-x-1/2 z-50 font-mono select-none transition-all duration-500 max-w-2xl w-full px-4 flex justify-center">
      <div
        onMouseEnter={() => {
          if (!isExpanded) {
            playTone(1000, 'sine');
          }
        }}
        className={`glass-island transition-all duration-500 rounded-3xl overflow-hidden relative shadow-[0_10px_40px_rgba(0,0,0,0.6)] ${
          isExpanded ? 'w-full p-5 space-y-4' : 'w-auto px-4 py-2 cursor-pointer hover:scale-105'
        }`}
      >
        {/* Dynamic Island Collapsed State Pill */}
        {!isExpanded ? (
          <div
            onClick={() => {
              playTone(850, 'sine');
              setIsExpanded(true);
            }}
            className="flex items-center space-x-3 text-xs"
          >
            {/* Live Audio & Pulse Wave Visualizer Pill */}
            <div className="flex items-center space-x-1.5 bg-cyan-950/60 border border-cyan-400/50 px-2.5 py-1 rounded-full">
              <div className={`w-2.5 h-2.5 rounded-full ${isSpeaking ? 'bg-rose-400 animate-ping' : 'bg-cyan-400 animate-pulse'}`} />
              <span className="text-[10px] font-bold text-cyan-300 uppercase tracking-wider">
                {isSpeaking ? 'Jarvis Speaking...' : 'Jarvis Island Active'}
              </span>
            </div>

            {/* Active Tab Badge */}
            <div className="flex items-center space-x-1 text-[#94a3b8]">
              <span className="text-cyan-400 font-bold uppercase">{activeTab}</span>
            </div>

            {/* Active Target Highlight Badge */}
            {targetHighlight && (
              <div className="flex items-center space-x-1 bg-amber-500/20 border border-amber-400/50 px-2 py-0.5 rounded-full text-[10px] text-amber-300">
                <Target className="w-3 h-3 text-amber-400 animate-spin" />
                <span className="truncate max-w-[100px]">{targetHighlight.targetQuery}</span>
              </div>
            )}

            {/* Expand Arrow Icon */}
            <ChevronDown className="w-4 h-4 text-cyan-400 animate-bounce" />
          </div>
        ) : (
          /* Dynamic Island Expanded Glass Control Center */
          <div className="space-y-4">
            {/* Expanded Header Bar */}
            <div className="flex items-center justify-between border-b border-[#1a1d23] pb-3">
              <div className="flex items-center space-x-2.5">
                <div className="w-3 h-3 bg-cyan-400 rounded-full animate-ping shadow-[0_0_12px_#22d3ee]" />
                <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest flex items-center space-x-1.5">
                  <Sparkles className="w-4 h-4 text-cyan-400" />
                  <span>Dynamic Island Control Hub</span>
                </span>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => {
                    playTone(600, 'sine');
                    setSoundEnabled((prev) => !prev);
                  }}
                  className="p-1.5 rounded-xl bg-[#0c0e12] hover:bg-[#12151c] text-[#6b7280] hover:text-cyan-300 border border-[#1a1d23]"
                  title={soundEnabled ? 'Mute Audio FX' : 'Enable Audio FX'}
                >
                  {soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-cyan-400" /> : <VolumeX className="w-3.5 h-3.5 text-rose-400" />}
                </button>

                <button
                  onClick={() => {
                    playTone(400, 'sine');
                    setIsExpanded(false);
                  }}
                  className="p-1.5 rounded-xl bg-[#0c0e12] hover:bg-[#12151c] text-[#6b7280] hover:text-rose-400 border border-[#1a1d23]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Voice & Command Input */}
            <form onSubmit={handleCommandSubmit} className="flex items-center space-x-2">
              <div className="flex-1 flex items-center bg-[#0c0e12]/90 border border-cyan-400/50 rounded-2xl px-3 py-1.5 focus-within:border-cyan-300 transition-colors">
                <input
                  type="text"
                  value={commandText}
                  onChange={(e) => setCommandText(e.target.value)}
                  placeholder='Type "Point to memory" or "Where is server.ts"...'
                  className="w-full bg-transparent border-none text-xs text-cyan-300 placeholder-[#6b7280] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="px-3.5 py-1.5 bg-cyan-400 hover:bg-cyan-300 text-black font-bold text-xs uppercase rounded-xl transition-colors flex items-center space-x-1"
              >
                <Send className="w-3.5 h-3.5 fill-black" />
                <span>Exec</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  playTone(900, 'sine');
                  onOpenSpeakingModal();
                }}
                className="p-2 bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 rounded-xl transition-colors"
                title="Open 3D Speaking Core Modal"
              >
                <Mic className="w-4 h-4 text-rose-400" />
              </button>
            </form>

            {/* Active Pointer Highlight Bar (If set) */}
            {targetHighlight && (
              <div className="flex items-center justify-between bg-amber-500/15 border border-amber-400/40 rounded-2xl px-3 py-2 text-xs text-amber-300">
                <div className="flex items-center space-x-2 truncate">
                  <Target className="w-4 h-4 text-amber-400 animate-spin flex-shrink-0" />
                  <span className="font-bold">Active Laser Target:</span>
                  <span className="truncate">{targetHighlight.targetQuery}</span>
                </div>
                <button
                  onClick={() => {
                    playTone(400, 'sine');
                    setTargetHighlight(null);
                  }}
                  className="text-[10px] text-amber-400 underline hover:text-amber-200 ml-2"
                >
                  Clear Laser
                </button>
              </div>
            )}

            {/* System Quick Telemetry Metrics */}
            <div className="grid grid-cols-4 gap-2 text-[10px]">
              <div className="bg-[#0c0e12]/80 border border-[#1a1d23] rounded-xl p-2 text-center">
                <span className="text-[#6b7280] block">CPU LOAD</span>
                <span className="text-cyan-400 font-bold">{telemetry.cpuUsage}%</span>
              </div>
              <div className="bg-[#0c0e12]/80 border border-[#1a1d23] rounded-xl p-2 text-center">
                <span className="text-[#6b7280] block">RAM USED</span>
                <span className="text-indigo-400 font-bold">{telemetry.ramUsageGb} GB</span>
              </div>
              <div className="bg-[#0c0e12]/80 border border-[#1a1d23] rounded-xl p-2 text-center">
                <span className="text-[#6b7280] block">LATENCY</span>
                <span className="text-emerald-400 font-bold">{telemetry.avgLatencyMs} ms</span>
              </div>
              <div className="bg-[#0c0e12]/80 border border-[#1a1d23] rounded-xl p-2 text-center">
                <span className="text-[#6b7280] block">SECURITY</span>
                <span className="text-amber-400 font-bold">{telemetry.securityScore}%</span>
              </div>
            </div>

            {/* Quick Perspective Tabs Bar */}
            <div className="flex items-center space-x-1.5 overflow-x-auto no-scrollbar pt-1">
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
                    className={`px-3 py-1.5 rounded-xl text-xs flex items-center space-x-1.5 whitespace-nowrap transition-all border ${
                      isActive
                        ? 'bg-cyan-400/20 border-cyan-400 text-cyan-300 font-bold shadow-[0_0_15px_rgba(34,211,238,0.3)]'
                        : 'bg-[#0c0e12] hover:bg-[#12151c] border-[#1a1d23] text-[#94a3b8] hover:text-white'
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-cyan-400' : 'text-[#6b7280]'}`} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
