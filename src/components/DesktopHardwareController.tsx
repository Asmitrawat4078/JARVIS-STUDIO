import React, { useState, useEffect } from 'react';
import {
  MousePointer2,
  Keyboard,
  Monitor,
  Volume2,
  VolumeX,
  Sun,
  Cpu,
  HardDrive,
  Zap,
  Play,
  RotateCcw,
  Check,
  Maximize2,
  Minimize2,
  X,
  Sliders,
  Radio,
  Sparkles,
  Command,
  Activity
} from 'lucide-react';
import { TargetHighlight } from '../types';

interface DesktopHardwareControllerProps {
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
}

export const DesktopHardwareController: React.FC<DesktopHardwareControllerProps> = ({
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
}) => {
  const [customText, setCustomText] = useState('');
  const [selectedPresetX, setSelectedPresetX] = useState<number>(350);
  const [selectedPresetY, setSelectedPresetY] = useState<number>(220);
  const [activeTab, setActiveTabInternal] = useState<'mouse' | 'keyboard' | 'display' | 'system'>('mouse');

  const handleTestMouseMovement = (x: number, y: number, label: string) => {
    playTone(750, 'sine');
    onSimulateMouseClick(label, x, y);
    onAddNotification('HARDWARE MOUSE COMMAND', `Cursor glide vector locked to (${x}px, ${y}px) - "${label}"`, 'HARDWARE');
  };

  const handleTestTyping = (text: string) => {
    if (!text) return;
    playTone(920, 'sine');
    onSimulateKeyboard(text);
    onAddNotification('KEYBOARD AUTOMATION', `Keystroke pipeline injected: "${text}"`, 'HARDWARE');
    setCustomText('');
  };

  const handleTestShortcut = (shortcut: string) => {
    playTone(1100, 'sine');
    onSimulateShortcut(shortcut);
    onAddNotification('SYSTEM MACRO EXECUTED', `Native shortcut macro triggered: [${shortcut}]`, 'SUCCESS');
  };

  return (
    <div className="bg-[#050811]/90 border border-[#00BFFF]/30 rounded-2xl p-4 backdrop-blur-xl text-white font-mono space-y-4 shadow-[0_0_30px_rgba(0,191,255,0.15)]">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#00BFFF]/20 pb-3">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 bg-[#00BFFF]/10 rounded-xl border border-[#00BFFF]/30">
            <Monitor className="w-5 h-5 text-[#00BFFF]" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#00BFFF] tracking-wider flex items-center space-x-2">
              <span>NATIVE DESKTOP HARDWARE AUTOMATION</span>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 px-2 py-0.5 rounded-full uppercase">
                ACTIVE PIPELINE
              </span>
            </h3>
            <p className="text-[11px] text-slate-400">
              Simulates virtual mouse pointer, keystroke injection & system hardware controls
            </p>
          </div>
        </div>

        {/* Status Indicators */}
        <div className="flex items-center space-x-3 text-xs bg-[#090f20] px-3 py-1.5 rounded-xl border border-[#00BFFF]/20">
          <div className="flex items-center space-x-1">
            <MousePointer2 className="w-3.5 h-3.5 text-cyan-400 animate-bounce" />
            <span className="text-slate-300">
              ({Math.round(pointerPos.x)}, {Math.round(pointerPos.y)})
            </span>
          </div>
          <div className="h-3 w-px bg-slate-700" />
          <div className="flex items-center space-x-1">
            <Activity className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-emerald-300 font-bold">{pointerAction}</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center space-x-2 border-b border-slate-800 pb-2">
        <button
          onClick={() => {
            playTone(500, 'sine');
            setActiveTabInternal('mouse');
          }}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'mouse'
              ? 'bg-[#00BFFF] text-black shadow-[0_0_12px_rgba(0,191,255,0.4)]'
              : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <MousePointer2 className="w-3.5 h-3.5" />
          <span>MOUSE POINTER</span>
        </button>

        <button
          onClick={() => {
            playTone(500, 'sine');
            setActiveTabInternal('keyboard');
          }}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'keyboard'
              ? 'bg-[#00BFFF] text-black shadow-[0_0_12px_rgba(0,191,255,0.4)]'
              : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Keyboard className="w-3.5 h-3.5" />
          <span>KEYBOARD & MACROS</span>
        </button>

        <button
          onClick={() => {
            playTone(500, 'sine');
            setActiveTabInternal('display');
          }}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'display'
              ? 'bg-[#00BFFF] text-black shadow-[0_0_12px_rgba(0,191,255,0.4)]'
              : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Sun className="w-3.5 h-3.5" />
          <span>DISPLAY & AUDIO</span>
        </button>
      </div>

      {/* Tab Contents */}
      {activeTab === 'mouse' && (
        <div className="space-y-3">
          <div className="text-xs text-slate-300">
            Click any desktop location target to dispatch the Jarvis virtual mouse cursor:
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              { label: 'Memory Tab', x: 280, y: 140 },
              { label: 'Telemetry Tab', x: 420, y: 140 },
              { label: 'Sandbox Editor', x: 560, y: 140 },
              { label: 'Execute Button', x: 700, y: 480 },
              { label: 'Microkernel Map', x: 350, y: 320 },
              { label: 'Command Input', x: 500, y: 650 },
              { label: 'Center Core', x: 600, y: 350 },
              { label: 'Terminal Logs', x: 800, y: 140 },
            ].map((target) => (
              <button
                key={target.label}
                onClick={() => handleTestMouseMovement(target.x, target.y, target.label)}
                className="bg-[#0a1124] hover:bg-[#00BFFF]/20 border border-[#00BFFF]/30 hover:border-[#00BFFF] p-2.5 rounded-xl text-left transition-all duration-200 group"
              >
                <div className="text-xs font-bold text-cyan-300 group-hover:text-white">
                  {target.label}
                </div>
                <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                  Vector: ({target.x}, {target.y})
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'keyboard' && (
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
            <input
              type="text"
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              placeholder="Enter keystrokes to inject into Jarvis active focus..."
              className="flex-1 bg-[#090e1c] border border-[#00BFFF]/30 rounded-xl px-3 py-2 text-xs text-[#00BFFF] placeholder:text-slate-600 focus:outline-none focus:border-[#00BFFF]"
            />
            <button
              onClick={() => handleTestTyping(customText)}
              className="bg-[#00BFFF] hover:bg-cyan-400 text-black px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-[0_0_12px_rgba(0,191,255,0.4)]"
            >
              Inject Keystrokes
            </button>
          </div>

          <div className="pt-2">
            <div className="text-xs text-slate-400 mb-2 font-bold">NATIVE SYSTEM SHORTCUT MACROS:</div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                'Ctrl + Shift + P',
                'Alt + Tab',
                'Cmd + Space',
                'Ctrl + C',
                'Ctrl + V',
                'Super + D',
                'F11 (Fullscreen)',
                'Ctrl + Shift + Esc',
              ].map((sc) => (
                <button
                  key={sc}
                  onClick={() => handleTestShortcut(sc)}
                  className="bg-[#0a1124] hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 p-2 rounded-xl text-center text-xs font-mono transition-colors"
                >
                  [{sc}]
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'display' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Audio Volume */}
          <div className="bg-[#090e1c] p-3 rounded-xl border border-[#00BFFF]/20 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-300 font-bold flex items-center space-x-1.5">
                <Volume2 className="w-4 h-4 text-[#00BFFF]" />
                <span>NATIVE AUDIO MASTER</span>
              </span>
              <span className="text-xs font-bold text-[#00BFFF]">{systemVolume}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={systemVolume}
              onChange={(e) => {
                const val = parseInt(e.target.value, 10);
                setSystemVolume(val);
                playTone(300 + val * 5, 'sine');
              }}
              className="w-full accent-[#00BFFF] cursor-pointer"
            />
          </div>

          {/* Screen Brightness */}
          <div className="bg-[#090e1c] p-3 rounded-xl border border-[#00BFFF]/20 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-300 font-bold flex items-center space-x-1.5">
                <Sun className="w-4 h-4 text-amber-400" />
                <span>DISPLAY BRIGHTNESS</span>
              </span>
              <span className="text-xs font-bold text-amber-400">{systemBrightness}%</span>
            </div>
            <input
              type="range"
              min="30"
              max="100"
              value={systemBrightness}
              onChange={(e) => {
                const val = parseInt(e.target.value, 10);
                setSystemBrightness(val);
              }}
              className="w-full accent-amber-400 cursor-pointer"
            />
          </div>
        </div>
      )}
    </div>
  );
};
