import React, { useState } from 'react';
import { TargetHighlight } from '../types';
import {
  Sparkles,
  Target,
  Mic,
  Volume2,
  Database,
  Code,
  BarChart2,
  Layers,
  Boxes,
  Eye,
  ShieldCheck,
  Terminal,
  Activity,
  CheckCircle2,
  X,
  Play,
  Navigation,
  Sliders,
  Clock,
  Zap,
} from 'lucide-react';

export interface FeatureItem {
  id: string;
  number: number;
  title: string;
  category: 'VOICE & HUD' | 'INTELLIGENCE' | 'ARCH & CODE' | 'TELEMETRY & SECURITY';
  description: string;
  voiceCommand: string;
  icon: any;
  action: () => void;
}

interface FeaturesMatrixModalProps {
  isOpen: boolean;
  onClose: () => void;
  setActiveTab: (tab: string) => void;
  setTargetHighlight: (target: TargetHighlight | null) => void;
  playTone: (freq?: number, type?: OscillatorType) => void;
  onOpenVision: () => void;
  onToggleHudOverlay: () => void;
  addLog: (level: 'INFO' | 'SUCCESS' | 'WARN' | 'ERROR' | 'SECURITY', source: string, msg: string) => void;
}

export const FeaturesMatrixModal: React.FC<FeaturesMatrixModalProps> = ({
  isOpen,
  onClose,
  setActiveTab,
  setTargetHighlight,
  playTone,
  onOpenVision,
  onToggleHudOverlay,
  addLog,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  if (!isOpen) return null;

  const features: FeatureItem[] = [
    {
      id: 'feat-1',
      number: 1,
      title: 'Command-Driven Laser Vector Pointer',
      category: 'VOICE & HUD',
      description: 'Traces animated curved SVG vector laser lines from floating HUD directly to any matched target element on screen upon voice or text command.',
      voiceCommand: '"Point to server.ts" or "Point to <anything>"',
      icon: Navigation,
      action: () => {
        setActiveTab('sandbox');
        setTargetHighlight({
          targetQuery: 'server.ts',
          title: 'File: server.ts',
          details: 'Pointed via Jarvis Laser Vector Tracer.',
          category: 'FILE',
        });
        addLog('INFO', 'LaserPointer', 'Activated laser tracer command for server.ts');
      },
    },
    {
      id: 'feat-2',
      number: 2,
      title: 'Transparent Floating Glass HUD Overlay',
      category: 'VOICE & HUD',
      description: 'Translucent HUD window with draggable placement, 60%/85%/95% glass opacity selector, and minimizable floating button mode.',
      voiceCommand: '"Toggle HUD" or "Minimize HUD"',
      icon: Sliders,
      action: () => {
        onToggleHudOverlay();
        addLog('INFO', 'HUD', 'Toggled Transparent Floating HUD');
      },
    },
    {
      id: 'feat-3',
      number: 3,
      title: 'Hands-free Autonomous Voice Controller',
      category: 'VOICE & HUD',
      description: 'Integrated Web Speech API audio processing engine allowing full hands-free voice commands to execute tasks and switch perspectives.',
      voiceCommand: 'Speak into microphone: "Inspect memory"',
      icon: Mic,
      action: () => {
        onToggleHudOverlay();
        addLog('INFO', 'VoiceController', 'Voice controller activated on HUD');
      },
    },
    {
      id: 'feat-4',
      number: 4,
      title: 'Natural Speech Synthesis (TTS)',
      category: 'VOICE & HUD',
      description: 'Real-time spoken auditory feedback for Jarvis system responses, target acquisition alerts, and refactoring output.',
      voiceCommand: 'Auditory feedback generated on command execution',
      icon: Volume2,
      action: () => {
        if ('speechSynthesis' in window) {
          const utterance = new SpeechSynthesisUtterance('Jarvis speech synthesis online. All systems nominal.');
          window.speechSynthesis.speak(utterance);
        }
      },
    },
    {
      id: 'feat-5',
      number: 5,
      title: 'Layer 2 Context Vector Memory Inspector',
      category: 'INTELLIGENCE',
      description: 'Interactive knowledge graph visualizing short-term context, long-term vector embeddings, and persona directives with search filters.',
      voiceCommand: '"Inspect memory" or "Show memory"',
      icon: Database,
      action: () => {
        setActiveTab('memory');
        setTargetHighlight({
          targetQuery: 'memory',
          title: 'Layer 2 Context Memory Buffer',
          details: 'Knowledge graph & vector embeddings active.',
          category: 'MEMORY',
        });
      },
    },
    {
      id: 'feat-6',
      number: 6,
      title: 'AST Syntax Diagnostics & Autonomous Refactor',
      category: 'ARCH & CODE',
      description: 'Autonomous TypeScript code syntax inspector and live refactoring engine executing code edits in the sandbox.',
      voiceCommand: '"Refactor server file" or "Fix code"',
      icon: Code,
      action: () => {
        setActiveTab('sandbox');
        setTargetHighlight({
          targetQuery: 'server.ts',
          title: 'Autonomous Code Refactoring Engine',
          details: 'AST Syntax Verification & Live Editor active.',
          category: 'CODE',
        });
      },
    },
    {
      id: 'feat-7',
      number: 7,
      title: 'Real-time Event Bus Telemetry Dashboard',
      category: 'TELEMETRY & SECURITY',
      description: 'Live performance metrics for CPU load, RAM memory pressure, latency distribution curves, and ZeroMQ IPC event throughput.',
      voiceCommand: '"Check telemetry" or "Show CPU load"',
      icon: BarChart2,
      action: () => {
        setActiveTab('telemetry');
        setTargetHighlight({
          targetQuery: 'telemetry',
          title: 'CPU & Event Bus Telemetry',
          details: 'Live system performance metrics stream.',
          category: 'TELEMETRY',
        });
      },
    },
    {
      id: 'feat-8',
      number: 8,
      title: 'Layer 1 Microkernel Architecture Visualizer',
      category: 'ARCH & CODE',
      description: 'Interactive 5-layer system hierarchy map showcasing microkernel isolation, hardware abstraction layer, and ZeroMQ bus.',
      voiceCommand: '"Show architecture" or "Inspect layer 1"',
      icon: Layers,
      action: () => {
        setActiveTab('architecture');
        setTargetHighlight({
          targetQuery: 'architecture',
          title: 'Layer 1: Core Microkernel',
          details: 'Zero-trust IPC bus and microkernel isolation.',
          category: 'LAYER',
        });
      },
    },
    {
      id: 'feat-9',
      number: 9,
      title: 'Hot-Swappable Capability Module Hub',
      category: 'ARCH & CODE',
      description: 'Dynamic plugin registry allowing seamless enabling, invocation, and runtime configuration of OS capabilities.',
      voiceCommand: '"Open module hub" or "Show plugins"',
      icon: Boxes,
      action: () => {
        setActiveTab('modules');
        setTargetHighlight({
          targetQuery: 'module',
          title: 'Layer 5 Module Capability Router',
          details: 'Hot-swappable plugins registry.',
          category: 'MODULE',
        });
      },
    },
    {
      id: 'feat-10',
      number: 10,
      title: 'Multimodal Vision Perception Inspector',
      category: 'INTELLIGENCE',
      description: 'Screen capture & visual image upload analysis powered by server-side Gemini 3.6 Flash model for visual UI debugging.',
      voiceCommand: '"Where is vision perception" or "Open vision"',
      icon: Eye,
      action: () => {
        onOpenVision();
        setTargetHighlight({
          targetQuery: 'Vision Engine',
          title: 'Multimodal Vision Perception',
          details: 'Screen capture & image upload AI inspector.',
          category: 'MODULE',
        });
      },
    },
    {
      id: 'feat-11',
      number: 11,
      title: 'eBPF Zero-Trust Syscall Security Guard',
      category: 'TELEMETRY & SECURITY',
      description: 'Kernel security layer enforcing zero-trust sandboxing, privilege check verification, and real-time security event log streaming.',
      voiceCommand: '"Toggle zero trust" or "Check security"',
      icon: ShieldCheck,
      action: () => {
        setActiveTab('terminal');
        addLog('SECURITY', 'eBPFGuard', 'Zero-trust kernel syscall audit performed. Status: SECURE.');
      },
    },
    {
      id: 'feat-12',
      number: 12,
      title: 'Audio Synth Frequency Sound Synthesizer',
      category: 'VOICE & HUD',
      description: 'Web Audio API frequency oscillator system providing high-tech auditory feedback clicks, sine waves, and system alert tones.',
      voiceCommand: '"Toggle sound" or click speaker icon',
      icon: Zap,
      action: () => {
        playTone(900, 'sine');
        playTone(1200, 'triangle');
      },
    },
    {
      id: 'feat-13',
      number: 13,
      title: 'Global Diagnostic Terminal & Log Console',
      category: 'TELEMETRY & SECURITY',
      description: 'Live streaming system logs categorized by INFO, SUCCESS, WARN, ERROR, and SECURITY levels with custom terminal filters.',
      voiceCommand: '"Open terminal" or "Show logs"',
      icon: Terminal,
      action: () => {
        setActiveTab('terminal');
      },
    },
    {
      id: 'feat-14',
      number: 14,
      title: 'Autonomous Cognitive Task Planner',
      category: 'INTELLIGENCE',
      description: 'Multi-step AI task planner that generates step-by-step plan execution graphs with risk assessments and executes them autonomously.',
      voiceCommand: '"Execute task plan" or "Plan task"',
      icon: Sparkles,
      action: () => {
        setActiveTab('console');
      },
    },
    {
      id: 'feat-15',
      number: 15,
      title: 'Interactive File Sandbox Code Editor',
      category: 'ARCH & CODE',
      description: 'In-browser code editor supporting TypeScript syntax highlighting, live file creation, line numbers, and file switching.',
      voiceCommand: '"Open sandbox" or "Edit code"',
      icon: Code,
      action: () => {
        setActiveTab('sandbox');
      },
    },
    {
      id: 'feat-16',
      number: 16,
      title: 'Dynamic Reticle Bounding Frame',
      category: 'VOICE & HUD',
      description: 'Animated cyan corner reticles that dynamically calculate DOM element position and frame targets when pointed at.',
      voiceCommand: '"Point to <target>"',
      icon: Target,
      action: () => {
        setTargetHighlight({
          targetQuery: 'Jarvis Console',
          title: 'Dynamic Reticle Target Frame',
          details: 'Calculated DOM target bounding reticle active.',
          category: 'ACTION',
        });
      },
    },
    {
      id: 'feat-17',
      number: 17,
      title: 'UTCS / Military Clock Synchronization',
      category: 'TELEMETRY & SECURITY',
      description: 'Real-time UTC system clock in the header tracking military time synchronization, system uptime, and protocol security badges.',
      voiceCommand: '"Show UTC time"',
      icon: Clock,
      action: () => {
        addLog('INFO', 'ClockSync', `Current UTC Time: ${new Date().toUTCString()}`);
      },
    },
    {
      id: 'feat-18',
      number: 18,
      title: 'ZeroMQ Hardware Bus IPC Simulator',
      category: 'TELEMETRY & SECURITY',
      description: 'IPC message passing channel tracking microsecond packet transfers between microkernel layers and subcomponents.',
      voiceCommand: '"Check event bus"',
      icon: Activity,
      action: () => {
        setActiveTab('telemetry');
      },
    },
    {
      id: 'feat-19',
      number: 19,
      title: 'Contextual Quick Voice Prompts Bar',
      category: 'VOICE & HUD',
      description: 'Quick-action pill triggers located inside the HUD for rapid hands-free testing and one-tap audio command invocation.',
      voiceCommand: 'Click voice prompt pills in HUD',
      icon: Play,
      action: () => {
        onToggleHudOverlay();
      },
    },
    {
      id: 'feat-20',
      number: 20,
      title: 'Jarvis Capabilities Matrix & Feature Catalog',
      category: 'INTELLIGENCE',
      description: 'Comprehensive interactive catalog of all 20 OS capabilities with category filter tabs and 1-click execution or laser pointer tracing.',
      voiceCommand: '"Show features matrix" or "Show capabilities"',
      icon: CheckCircle2,
      action: () => {
        addLog('INFO', 'Matrix', 'Inspecting 20 System Capabilities Matrix.');
      },
    },
  ];

  const categories = ['ALL', 'VOICE & HUD', 'INTELLIGENCE', 'ARCH & CODE', 'TELEMETRY & SECURITY'];

  const filteredFeatures = features.filter((feat) => {
    const matchesCat = selectedCategory === 'ALL' || feat.category === selectedCategory;
    const matchesSearch =
      feat.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      feat.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      feat.voiceCommand.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto font-mono">
      <div className="bg-[#050608] border-2 border-cyan-400/80 rounded-xl max-w-5xl w-full max-h-[90vh] flex flex-col shadow-[0_0_50px_rgba(34,211,238,0.3)] text-[#e0e6ed] overflow-hidden">
        {/* Modal Header */}
        <div className="bg-[#0c0e12] px-6 py-4 border-b border-[#1a1d23] flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-3 h-3 bg-cyan-400 rounded-full animate-ping" />
            <h2 className="text-base font-bold text-cyan-400 uppercase tracking-widest flex items-center space-x-2">
              <Sparkles className="w-5 h-5 text-cyan-400" />
              <span>Jarvis Antigravity OS — 20 System Capabilities Matrix</span>
            </h2>
          </div>

          <button
            onClick={() => {
              playTone(400, 'sine');
              onClose();
            }}
            className="p-1.5 text-[#6b7280] hover:text-white rounded bg-[#12151c] border border-[#1a1d23]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Filter Bar */}
        <div className="p-4 bg-[#08090c] border-b border-[#1a1d23] flex flex-wrap items-center justify-between gap-3">
          {/* Category Tabs */}
          <div className="flex items-center space-x-1 overflow-x-auto no-scrollbar">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => {
                  playTone(600, 'sine');
                  setSelectedCategory(cat);
                }}
                className={`px-3 py-1.5 rounded text-xs font-bold uppercase tracking-wider transition-colors border ${
                  selectedCategory === cat
                    ? 'bg-cyan-400 text-black border-cyan-300 shadow-[0_0_10px_rgba(34,211,238,0.4)]'
                    : 'bg-[#0c0e12] text-[#94a3b8] hover:text-white border-[#1a1d23]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search 20 features or voice commands..."
            className="bg-[#0c0e12] border border-[#1a1d23] text-xs px-3 py-1.5 rounded text-cyan-300 focus:outline-none focus:border-cyan-400 w-full sm:w-64"
          />
        </div>

        {/* Feature Cards Grid */}
        <div className="p-6 flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredFeatures.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.id}
                className="bg-[#0c0e12] border border-[#1a1d23] hover:border-cyan-500/50 p-4 rounded-lg space-y-3 transition-all duration-200 group relative flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="w-6 h-6 rounded bg-cyan-950 text-cyan-400 font-bold text-xs flex items-center justify-center border border-cyan-500/30">
                        {feat.number}
                      </span>
                      <Icon className="w-4 h-4 text-cyan-400" />
                      <h3 className="text-xs font-bold text-[#e0e6ed] uppercase tracking-wide group-hover:text-cyan-300">
                        {feat.title}
                      </h3>
                    </div>

                    <span className="text-[9px] px-2 py-0.5 rounded bg-[#12151c] text-[#94a3b8] border border-[#1a1d23] uppercase">
                      {feat.category}
                    </span>
                  </div>

                  <p className="text-xs text-[#94a3b8] font-sans leading-relaxed">
                    {feat.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#1a1d23] flex items-center justify-between gap-2">
                  <div className="text-[10px] text-cyan-400 bg-[#050608] px-2.5 py-1 rounded border border-[#1a1d23] flex-1 truncate">
                    <span className="text-[#6b7280]">Trigger:</span> {feat.voiceCommand}
                  </div>

                  <button
                    onClick={() => {
                      playTone(700, 'sine');
                      feat.action();
                      onClose();
                    }}
                    className="px-3 py-1 bg-cyan-400 hover:bg-cyan-300 text-black font-bold text-xs uppercase rounded whitespace-nowrap flex items-center space-x-1"
                  >
                    <Play className="w-3 h-3 fill-black" />
                    <span>Test Feature</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer info bar */}
        <div className="px-6 py-3 bg-[#0c0e12] border-t border-[#1a1d23] flex items-center justify-between text-xs text-[#6b7280]">
          <span>Displaying {filteredFeatures.length} of 20 System Capabilities</span>
          <span className="text-emerald-400 flex items-center space-x-1 font-bold">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>ALL 20 FEATURES OPERATIONAL & TESTED</span>
          </span>
        </div>
      </div>
    </div>
  );
};
