import React from 'react';
import { MousePointer2, Zap, Target } from 'lucide-react';

interface VirtualHardwarePointerOverlayProps {
  pointerPos: { x: number; y: number };
  pointerAction: 'IDLE' | 'MOVING' | 'CLICKING' | 'TYPING' | 'SCROLLING';
  lastKeyPressed?: string;
  targetQuery?: string;
}

export const VirtualHardwarePointerOverlay: React.FC<VirtualHardwarePointerOverlayProps> = ({
  pointerPos,
  pointerAction,
  lastKeyPressed,
  targetQuery,
}) => {
  return (
    <div className="fixed inset-0 pointer-events-none z-[999] overflow-hidden font-mono">
      {/* Laser Mouse Cursor Indicator */}
      <div
        className="absolute transition-all duration-700 ease-out flex items-start space-x-1"
        style={{
          left: `${pointerPos.x}px`,
          top: `${pointerPos.y}px`,
          transform: 'translate(-4px, -4px)',
        }}
      >
        {/* Animated Mouse Cursor Icon */}
        <div className="relative">
          <MousePointer2
            className={`w-6 h-6 text-[#00BFFF] drop-shadow-[0_0_12px_rgba(0,191,255,0.9)] transition-transform duration-200 ${
              pointerAction === 'CLICKING' ? 'scale-75 text-emerald-400' : 'scale-100'
            }`}
          />

          {/* Click Ripple Pulse Ring */}
          {pointerAction === 'CLICKING' && (
            <div className="absolute -inset-3 rounded-full border-2 border-emerald-400 animate-ping opacity-90" />
          )}

          {/* Laser Targeting Radar Halo */}
          <div className="absolute -inset-2 rounded-full border border-[#00BFFF]/40 animate-spin-slow" />
        </div>

        {/* Cursor Info Tag */}
        <div className="bg-[#050811]/90 border border-[#00BFFF]/50 px-2 py-1 rounded-md text-[10px] text-cyan-200 shadow-[0_0_15px_rgba(0,191,255,0.3)] backdrop-blur-md flex items-center space-x-1.5 whitespace-nowrap">
          <span className="w-1.5 h-1.5 rounded-full bg-[#00BFFF] animate-pulse" />
          <span className="font-bold text-[#00BFFF]">JARVIS CURSOR</span>
          <span className="text-slate-400 font-mono">
            ({Math.round(pointerPos.x)}, {Math.round(pointerPos.y)})
          </span>
          {targetQuery && (
            <span className="bg-emerald-500/20 text-emerald-300 px-1 rounded text-[9px] uppercase font-bold">
              {targetQuery}
            </span>
          )}
        </div>
      </div>

      {/* Floating Keypress Monitor (when typing) */}
      {pointerAction === 'TYPING' && lastKeyPressed && (
        <div
          className="absolute bg-[#050811]/95 border-2 border-cyan-400 px-3 py-1.5 rounded-xl text-xs text-cyan-200 font-bold shadow-[0_0_20px_rgba(0,191,255,0.5)] animate-bounce"
          style={{
            left: `${pointerPos.x + 24}px`,
            top: `${pointerPos.y + 24}px`,
          }}
        >
          <div className="flex items-center space-x-1 text-[10px] text-cyan-400 uppercase">
            <Zap className="w-3 h-3" />
            <span>Keystroke Injected</span>
          </div>
          <div>"{lastKeyPressed}"</div>
        </div>
      )}
    </div>
  );
};
