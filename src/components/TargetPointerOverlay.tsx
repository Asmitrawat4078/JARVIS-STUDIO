import React, { useEffect, useState } from 'react';
import { TargetHighlight } from '../types';
import { Target, X, Crosshair, Sparkles, CheckCircle, Code, Layers, Database, Boxes, Activity, Navigation } from 'lucide-react';

interface TargetPointerOverlayProps {
  target: TargetHighlight | null;
  onClearTarget: () => void;
  playTone?: (freq?: number, type?: OscillatorType) => void;
}

export const TargetPointerOverlay: React.FC<TargetPointerOverlayProps> = ({
  target,
  onClearTarget,
  playTone,
}) => {
  const [coords, setCoords] = useState<{ top: number; left: number; width: number; height: number } | null>(null);
  const [hudOrigin, setHudOrigin] = useState<{ x: number; y: number }>({ x: window.innerWidth - 200, y: 160 });

  useEffect(() => {
    if (!target) {
      setCoords(null);
      return;
    }

    if (playTone) playTone(980, 'sine');

    const updatePosition = () => {
      // Find HUD window anchor point
      const hudEl = document.querySelector('.TransparentHUD-Window') || document.querySelector('.bg-\\[\\#050608\\]\\/90');
      if (hudEl) {
        const hRect = hudEl.getBoundingClientRect();
        setHudOrigin({ x: hRect.left + 20, y: hRect.top + 30 });
      } else {
        setHudOrigin({ x: window.innerWidth - 200, y: 160 });
      }

      let el: HTMLElement | null = null;

      // 1. Direct ID check
      if (target.elementId) {
        el = document.getElementById(target.elementId);
      }
      
      // 2. Direct CSS selector check
      if (!el && target.targetQuery && (target.targetQuery.startsWith('#') || target.targetQuery.startsWith('.'))) {
        try {
          el = document.querySelector(target.targetQuery);
        } catch {}
      }

      // 3. Dynamic DOM Fuzzy Search across all page elements
      if (!el) {
        const searchText = (target.targetQuery || target.title || '').toLowerCase().trim();
        if (searchText) {
          const candidates = Array.from(document.querySelectorAll<HTMLElement>(
            'button, input, a, [role="button"], h1, h2, h3, h4, h5, label, span, p, code, div'
          ));

          let bestMatch: HTMLElement | null = null;
          let bestScore = 0;

          for (const cand of candidates) {
            // Exclude HUD window elements so laser points outward to application elements
            if (cand.closest('.TransparentHUD-Window')) continue;

            const rect = cand.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0 || rect.top > window.innerHeight || rect.bottom < 0) {
              continue;
            }

            const elText = (cand.innerText || cand.getAttribute('placeholder') || cand.getAttribute('aria-label') || cand.id || '').toLowerCase();
            if (!elText) continue;

            let score = 0;
            if (elText === searchText) {
              score = 100;
            } else if (elText.includes(searchText)) {
              score = 80 - Math.min(30, elText.length - searchText.length);
            } else {
              const words = searchText.split(/\s+/).filter((w) => w.length > 2);
              const matched = words.filter((w) => elText.includes(w));
              if (matched.length > 0) {
                score = (matched.length / words.length) * 50;
              }
            }

            if (score > 25) {
              if (['BUTTON', 'INPUT', 'A', 'LABEL'].includes(cand.tagName)) {
                score += 15;
              }
              if (score > bestScore) {
                bestScore = score;
                bestMatch = cand;
              }
            }
          }

          el = bestMatch;
        }
      }

      if (el) {
        const rect = el.getBoundingClientRect();
        setCoords({
          top: rect.top,
          left: rect.left,
          width: rect.width,
          height: rect.height,
        });
      } else {
        setCoords(null);
      }
    };

    updatePosition();
    const interval = setInterval(updatePosition, 250);
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition);

    return () => {
      clearInterval(interval);
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition);
    };
  }, [target]);

  if (!target) return null;

  const getCategoryIcon = () => {
    switch (target.category) {
      case 'FILE':
      case 'CODE':
        return <Code className="w-4 h-4 text-cyan-400" />;
      case 'LAYER':
        return <Layers className="w-4 h-4 text-indigo-400" />;
      case 'MEMORY':
        return <Database className="w-4 h-4 text-emerald-400" />;
      case 'MODULE':
        return <Boxes className="w-4 h-4 text-amber-400" />;
      case 'TELEMETRY':
        return <Activity className="w-4 h-4 text-rose-400" />;
      default:
        return <Sparkles className="w-4 h-4 text-cyan-400" />;
    }
  };

  const targetX = coords ? coords.left + coords.width / 2 : window.innerWidth / 2;
  const targetY = coords ? coords.top + coords.height / 2 : window.innerHeight / 2;

  // Calculate curve control points for high-tech HUD vector line
  const midX = (hudOrigin.x + targetX) / 2;
  const pathD = `M ${hudOrigin.x} ${hudOrigin.y} Q ${midX} ${hudOrigin.y - 40} ${targetX} ${targetY}`;

  return (
    <>
      {/* Laser Vector Line SVG Overlay Canvas */}
      <svg className="fixed inset-0 w-full h-full pointer-events-none z-40 overflow-visible">
        <defs>
          <linearGradient id="hudLaserGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.9" />
            <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#818cf8" stopOpacity="0.9" />
          </linearGradient>

          <filter id="laserGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Outer Glow Laser Line */}
        <path
          d={pathD}
          fill="none"
          stroke="#22d3ee"
          strokeWidth="6"
          strokeOpacity="0.4"
          filter="url(#laserGlow)"
        />

        {/* Animated Dashed Primary Tracer Line */}
        <path
          d={pathD}
          fill="none"
          stroke="url(#hudLaserGrad)"
          strokeWidth="2.5"
          strokeDasharray="8,6"
          className="animate-[dash_1s_linear_infinite]"
        />

        {/* Origin Circle Anchor at HUD window */}
        <circle cx={hudOrigin.x} cy={hudOrigin.y} r="5" fill="#22d3ee" className="animate-ping" />
        <circle cx={hudOrigin.x} cy={hudOrigin.y} r="3" fill="#ffffff" />

        {/* Destination Target Point Reticle Node */}
        <circle cx={targetX} cy={targetY} r="7" fill="none" stroke="#22d3ee" strokeWidth="2" className="animate-pulse" />
        <circle cx={targetX} cy={targetY} r="3" fill="#22d3ee" />
      </svg>

      {/* If element coordinates exist, draw bounding box reticle on the element */}
      {coords && (
        <div
          style={{
            top: `${coords.top - 8}px`,
            left: `${coords.left - 8}px`,
            width: `${coords.width + 16}px`,
            height: `${coords.height + 16}px`,
          }}
          className="fixed z-50 pointer-events-none transition-all duration-300 animate-pulse"
        >
          {/* Cyan High-Tech Reticle Bounding Frame */}
          <div className="absolute inset-0 border-2 border-cyan-400/90 rounded-lg shadow-[0_0_25px_rgba(34,211,238,0.7)]" />

          {/* Corner Brackets */}
          <div className="absolute -top-1.5 -left-1.5 w-4 h-4 border-t-2 border-l-2 border-cyan-300" />
          <div className="absolute -top-1.5 -right-1.5 w-4 h-4 border-t-2 border-r-2 border-cyan-300" />
          <div className="absolute -bottom-1.5 -left-1.5 w-4 h-4 border-b-2 border-l-2 border-cyan-300" />
          <div className="absolute -bottom-1.5 -right-1.5 w-4 h-4 border-b-2 border-r-2 border-cyan-300" />

          {/* Top Label Banner */}
          <div className="absolute -top-9 left-0 bg-[#0c0e12]/95 border border-cyan-400/80 px-3 py-1 rounded text-cyan-400 text-[10px] font-mono uppercase tracking-widest font-bold flex items-center space-x-2 shadow-xl backdrop-blur-md pointer-events-auto">
            <Crosshair className="w-3.5 h-3.5 text-cyan-400 animate-spin" />
            <span>Jarvis Laser Pointer: {target.title}</span>
          </div>
        </div>
      )}

      {/* Floating Laser Target Details Card (Fixed at bottom right) */}
      <div className="fixed bottom-6 right-6 z-50 max-w-sm w-full bg-[#0c0e12]/95 border-2 border-cyan-400/80 rounded-lg p-4 shadow-[0_0_35px_rgba(34,211,238,0.35)] backdrop-blur-md text-[#e0e6ed] space-y-3 font-mono">
        <div className="flex items-center justify-between border-b border-[#1a1d23] pb-2">
          <div className="flex items-center space-x-2">
            {getCategoryIcon()}
            <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center space-x-1">
              <Navigation className="w-3.5 h-3.5 text-cyan-400 animate-bounce" />
              <span>Jarvis HUD Laser Line Active</span>
            </span>
          </div>

          <button
            onClick={onClearTarget}
            className="p-1 text-[#6b7280] hover:text-white transition-colors"
            title="Dismiss Target Pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div>
          <div className="text-xs font-bold text-[#e0e6ed] uppercase tracking-wide flex items-center space-x-1.5">
            <Target className="w-3.5 h-3.5 text-cyan-400" />
            <span>{target.title}</span>
          </div>
          <p className="text-xs text-[#94a3b8] font-sans leading-relaxed mt-1">
            {target.details}
          </p>
        </div>

        <div className="pt-2 border-t border-[#1a1d23] flex items-center justify-between text-[10px] text-[#6b7280]">
          <span className="flex items-center space-x-1 text-emerald-400">
            <CheckCircle className="w-3 h-3" />
            <span>LASER VECTOR TRACER CONNECTED</span>
          </span>
          <button
            onClick={onClearTarget}
            className="text-cyan-400 hover:text-cyan-300 underline font-bold uppercase"
          >
            Clear Line
          </button>
        </div>
      </div>
    </>
  );
};

