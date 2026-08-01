import React, { useState, useEffect } from 'react';
import {
  Monitor,
  Maximize2,
  Minimize2,
  X,
  Volume2,
  VolumeX,
  Mic,
  Wifi,
  BatteryCharging,
  Cpu,
  HardDrive,
  Terminal,
  Activity,
  Layers,
  Code,
  Brain,
  Sliders,
  Sparkles,
  Zap,
  MousePointer2,
  Radio,
  RadioIcon,
  Bell
} from 'lucide-react';
import { DesktopHardwareController } from './DesktopHardwareController';

interface DesktopAppLayoutFrameProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  overlayMode: 'HUD' | 'DESKTOP' | 'MINI';
  setOverlayMode: (mode: 'HUD' | 'DESKTOP' | 'MINI') => void;
  pointerPos: { x: number; y: number };
  pointerAction: 'IDLE' | 'MOVING' | 'CLICKING' | 'TYPING' | 'SCROLLING';
  lastKeyPressed: string;
  onSimulateMouseClick: (targetName: string, x?: number, y?: number) => void;
  onSimulateKeyboard: (text: string) => void;
  onSimulateShortcut: (shortcutKey: string) => void;
  playTone: (freq?: number, type?: OscillatorType) => void;
  systemVolume: number;
  setSystemVolume: (vol: number) => void;
  systemBrightness: number;
  setSystemBrightness: (b: number) => void;
  onAddNotification: (title: string, message: string, type: 'INFO' | 'SUCCESS' | 'WARN' | 'HARDWARE') => void;
  onExecuteCommand: (cmd: string) => void;
}

export const DesktopAppLayoutFrame: React.FC<DesktopAppLayoutFrameProps> = ({
  children,
  activeTab,
  setActiveTab,
  overlayMode,
  setOverlayMode,
  pointerPos,
  pointerAction,
  lastKeyPressed,
  onSimulateMouseClick,
  onSimulateKeyboard,
  onSimulateShortcut,
  playTone,
  systemVolume,
  setSystemVolume,
  systemBrightness,
  setSystemBrightness,
  onAddNotification,
  onExecuteCommand,
}) => {
  const [showHardwarePanel, setShowHardwarePanel] = useState<boolean>(true);
  const [timeString, setTimeString] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeString(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      className="min-h-screen bg-slate-950 flex flex-col font-mono text-slate-100 selection:bg-cyan-500 selection:text-black relative overflow-x-hidden"
      style={{
        filter: `brightness(${systemBrightness}%)`,
      }}
    >
      {/* OS Native App Title & Menu Bar */}
      <header className="bg-[#050811] border-b border-[#00BFFF]/30 px-4 py-2 flex items-center justify-between z-50 select-none backdrop-blur-md">
        {/* Left Window Controls & Title */}
        <div className="flex items-center space-x-4">
          {/* Window Traffic Lights */}
          <div className="flex items-center space-x-2">
            <button
              onClick={() => {
                playTone(400, 'sine');
                setOverlayMode('HUD');
              }}
              className="w-3 h-3 rounded-full bg-rose-500 hover:opacity-80 transition-opacity"
              title="Close Desktop Mode"
            />
            <button
              onClick={() => {
                playTone(500, 'sine');
                setOverlayMode('MINI');
              }}
              className="w-3 h-3 rounded-full bg-amber-500 hover:opacity-80 transition-opacity"
              title="Minimize to Audio Overlay Widget"
            />
            <button
              onClick={() => {
                playTone(600, 'sine');
                setOverlayMode('DESKTOP');
              }}
              className="w-3 h-3 rounded-full bg-emerald-500 hover:opacity-80 transition-opacity"
              title="Maximize Native Desktop"
            />
          </div>

          <div className="h-4 w-px bg-slate-800" />

          {/* Native OS Menu */}
          <div className="hidden md:flex items-center space-x-3 text-xs text-slate-300">
            <span className="font-bold text-[#00BFFF]">JARVIS OS NATIVE</span>
            {['File', 'Hardware', 'Voice', 'Overlays', 'Window', 'System'].map((menu) => (
              <button
                key={menu}
                onClick={() => {
                  playTone(700, 'sine');
                  if (menu === 'Hardware') setShowHardwarePanel((prev) => !prev);
                  if (menu === 'Overlays') onAddNotification('OVERLAY MODES', 'Mini overlay widget & Notification center active', 'INFO');
                  if (menu === 'Voice') onExecuteCommand('system status');
                }}
                className="hover:text-cyan-300 px-1.5 py-0.5 rounded hover:bg-white/5 transition-colors"
              >
                {menu}
              </button>
            ))}
          </div>
        </div>

        {/* Center App Name */}
        <div className="text-xs font-bold text-[#00BFFF] tracking-widest flex items-center space-x-2">
          <Monitor className="w-4 h-4 text-[#00BFFF]" />
          <span>PROJECT ANTIGRAVITY • DESKTOP SUITE</span>
        </div>

        {/* Right System Tray & Layout Selector */}
        <div className="flex items-center space-x-3 text-xs">
          {/* Mode Switcher */}
          <div className="bg-[#090f20] border border-[#00BFFF]/30 rounded-xl p-1 flex items-center space-x-1">
            <button
              onClick={() => {
                playTone(600, 'sine');
                setOverlayMode('DESKTOP');
              }}
              className={`px-2 py-0.5 rounded-lg text-[10px] font-bold transition-all ${
                overlayMode === 'DESKTOP'
                  ? 'bg-[#00BFFF] text-black shadow-[0_0_10px_rgba(0,191,255,0.4)]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              🖥️ DESKTOP
            </button>
            <button
              onClick={() => {
                playTone(600, 'sine');
                setOverlayMode('MINI');
              }}
              className={`px-2 py-0.5 rounded-lg text-[10px] font-bold transition-all ${
                overlayMode === 'MINI'
                  ? 'bg-[#00BFFF] text-black shadow-[0_0_10px_rgba(0,191,255,0.4)]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              🎤 MINI AUDIO
            </button>
            <button
              onClick={() => {
                playTone(600, 'sine');
                setOverlayMode('HUD');
              }}
              className={`px-2 py-0.5 rounded-lg text-[10px] font-bold transition-all ${
                overlayMode === 'HUD'
                  ? 'bg-[#00BFFF] text-black shadow-[0_0_10px_rgba(0,191,255,0.4)]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              ⚡ FULL HUD
            </button>
          </div>

          <div className="h-4 w-px bg-slate-800" />

          {/* Tray Indicators */}
          <div className="hidden sm:flex items-center space-x-2 text-slate-400 text-xs">
            <div className="flex items-center space-x-1 text-cyan-300">
              <Wifi className="w-3.5 h-3.5" />
              <span className="text-[10px]">10 Gbps</span>
            </div>
            <div className="flex items-center space-x-1 text-emerald-400">
              <BatteryCharging className="w-3.5 h-3.5" />
              <span className="text-[10px]">100%</span>
            </div>
            <span className="text-slate-300 font-bold">{timeString}</span>
          </div>
        </div>
      </header>

      {/* Hardware Automation Control Drawer */}
      {showHardwarePanel && (
        <div className="px-4 py-3 bg-[#070b16] border-b border-[#00BFFF]/20 animate-slideDown">
          <DesktopHardwareController
            pointerPos={pointerPos}
            pointerAction={pointerAction}
            lastKeyPressed={lastKeyPressed}
            onSimulateMouseClick={onSimulateMouseClick}
            onSimulateKeyboard={onSimulateKeyboard}
            onSimulateShortcut={onSimulateShortcut}
            playTone={playTone}
            systemVolume={systemVolume}
            setSystemVolume={setSystemVolume}
            systemBrightness={systemBrightness}
            setSystemBrightness={setSystemBrightness}
            onAddNotification={onAddNotification}
          />
        </div>
      )}

      {/* Main OS Window Content */}
      <div className="flex-1 flex flex-col p-4 max-w-7xl w-full mx-auto">
        {children}
      </div>

      {/* Desktop Native Dock / Taskbar */}
      <footer className="bg-[#050811]/95 border-t border-[#00BFFF]/30 px-4 py-2 flex items-center justify-between z-40 backdrop-blur-xl">
        <div className="flex items-center space-x-2">
          {/* Start Launcher Button */}
          <button
            onClick={() => {
              playTone(900, 'sine');
              setActiveTab('home');
            }}
            className="flex items-center space-x-2 bg-[#00BFFF]/20 hover:bg-[#00BFFF]/30 border border-[#00BFFF]/50 px-3 py-1.5 rounded-xl text-xs font-bold text-[#00BFFF] transition-all shadow-[0_0_12px_rgba(0,191,255,0.3)]"
          >
            <Sparkles className="w-4 h-4 animate-spin-slow" />
            <span>JARVIS START</span>
          </button>

          <div className="h-5 w-px bg-slate-800" />

          {/* Desktop App Task Icons */}
          <div className="flex items-center space-x-1">
            {[
              { id: 'home', name: 'Core', icon: Sparkles },
              { id: 'console', name: 'Console', icon: Activity },
              { id: 'architecture', name: 'Microkernel', icon: Layers },
              { id: 'sandbox', name: 'Sandbox', icon: Code },
              { id: 'memory', name: 'Memory', icon: Brain },
              { id: 'telemetry', name: 'Telemetry', icon: Cpu },
              { id: 'terminal', name: 'Terminal', icon: Terminal },
            ].map((app) => {
              const IconComp = app.icon;
              const isActive = activeTab === app.id;
              return (
                <button
                  key={app.id}
                  onClick={() => {
                    playTone(600, 'sine');
                    setActiveTab(app.id);
                  }}
                  className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs transition-all ${
                    isActive
                      ? 'bg-[#00BFFF] text-black font-bold shadow-[0_0_15px_rgba(0,191,255,0.4)]'
                      : 'bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-800'
                  }`}
                >
                  <IconComp className="w-3.5 h-3.5" />
                  <span>{app.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Quick Hardware Controls Toggle */}
        <button
          onClick={() => {
            playTone(500, 'sine');
            setShowHardwarePanel((prev) => !prev);
          }}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs border transition-colors ${
            showHardwarePanel
              ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
              : 'bg-slate-900 text-slate-400 border-slate-800'
          }`}
        >
          <MousePointer2 className="w-3.5 h-3.5" />
          <span>{showHardwarePanel ? 'HIDE HARDWARE CONTROLLER' : 'SHOW HARDWARE CONTROLLER'}</span>
        </button>
      </footer>
    </div>
  );
};
