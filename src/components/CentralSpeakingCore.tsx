import React, { useState, useEffect, useRef } from 'react';
import { TargetHighlight, ChatMessage } from '../types';
import { parseJarvisCommand } from '../utils/jarvisCommandParser';
import {
  Send,
  Sparkles,
  Target,
  Navigation,
  Radio,
  Activity,
  Mic,
  MicOff,
  Zap,
  Volume2,
  Code,
  Database,
  Layers,
  Boxes,
  Terminal,
  BarChart2,
  ShieldCheck,
  Compass,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Moon,
  Play,
} from 'lucide-react';

export type SphereState =
  | 'idle'
  | 'listening'
  | 'thinking'
  | 'speaking'
  | 'executing'
  | 'success'
  | 'warning'
  | 'error'
  | 'sleeping';

interface CentralSpeakingCoreProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  setTargetHighlight: (target: TargetHighlight | null) => void;
  messages: ChatMessage[];
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  playTone: (freq?: number, type?: OscillatorType) => void;
  addLog: (level: 'INFO' | 'SUCCESS' | 'WARN' | 'ERROR' | 'SECURITY', source: string, msg: string) => void;
  onOpenVisionModal: () => void;
  onOpenFeaturesMatrix: () => void;
}

export const CentralSpeakingCore: React.FC<CentralSpeakingCoreProps> = ({
  activeTab,
  setActiveTab,
  setTargetHighlight,
  messages,
  setMessages,
  playTone,
  addLog,
  onOpenVisionModal,
  onOpenFeaturesMatrix,
}) => {
  const [sphereState, setSphereState] = useState<SphereState>('idle');
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [speechTranscript, setSpeechTranscript] = useState<string>('');
  const [commandInput, setCommandInput] = useState<string>('');
  const [mousePos, setMousePos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [lastSpeechResponse, setLastSpeechResponse] = useState<string>(
    'Jarvis 3D Blue AI Energy Core active. Select a state or speak commands to interact.'
  );

  const recognitionRef = useRef<any>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number | null>(null);

  // Mouse tilt tracking
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) / (rect.width / 2);
    const y = (e.clientY - rect.top - rect.height / 2) / (rect.height / 2);
    setMousePos({ x, y });
  };

  // Speech Recognition API setup
  useEffect(() => {
    if ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window) {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = true;

      recognitionRef.current.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setSpeechTranscript(transcript);
        setCommandInput(transcript);

        // Instant Auto-Submit on speech pause / final result
        if (event.results[0] && event.results[0].isFinal && transcript.trim()) {
          const finalMsg = transcript.trim();
          setSpeechTranscript('');
          setCommandInput('');
          handleExecuteCommand(finalMsg);
        }
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
        if (speechTranscript.trim()) {
          const textToSubmit = speechTranscript.trim();
          setSpeechTranscript('');
          setCommandInput('');
          handleExecuteCommand(textToSubmit);
        } else {
          setSphereState('idle');
        }
      };

      recognitionRef.current.onerror = () => {
        setIsListening(false);
        setSphereState('idle');
      };
    }
  }, [speechTranscript]);

  // Sync speech synthesis speaking state to core state
  useEffect(() => {
    const interval = setInterval(() => {
      if ('speechSynthesis' in window) {
        const speaking = window.speechSynthesis.speaking;
        setIsSpeaking(speaking);
        if (speaking && sphereState !== 'speaking' && sphereState !== 'executing') {
          setSphereState('speaking');
        } else if (!speaking && sphereState === 'speaking') {
          setSphereState('idle');
        }
      }
    }, 150);
    return () => clearInterval(interval);
  }, [sphereState]);

  // 3D Living Blue Energy Sphere Canvas Render Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let time = 0;
    const numPoints = 180;
    const points: { phi: number; theta: number; radius: number; baseR: number; sparkOffset: number }[] = [];

    // Initialize Fibonacci sphere distribution
    const goldenRatio = (1 + Math.sqrt(5)) / 2;
    for (let i = 0; i < numPoints; i++) {
      const theta = 2 * Math.PI * i / goldenRatio;
      const phi = Math.acos(1 - (2 * (i + 0.5)) / numPoints);
      points.push({
        phi,
        theta,
        radius: 82,
        baseR: 82,
        sparkOffset: Math.random() * Math.PI * 2,
      });
    }

    // Floating outer ambient particles
    const ambientParticles: { x: number; y: number; z: number; speed: number; size: number }[] = [];
    for (let i = 0; i < 40; i++) {
      ambientParticles.push({
        x: (Math.random() - 0.5) * 280,
        y: (Math.random() - 0.5) * 280,
        z: (Math.random() - 0.5) * 280,
        speed: 0.2 + Math.random() * 0.5,
        size: 0.8 + Math.random() * 1.5,
      });
    }

    const render = () => {
      // Determine dynamics based on sphereState
      let rotSpeed = 0.015;
      let waveAmp = 8;
      let primaryColor = '#00BFFF'; // Electric Blue
      let secondaryColor = '#4FC3F7'; // Ice Blue
      let coreColor1 = '#FFFFFF'; // White core
      let coreColor2 = '#00BFFF';
      let haloColor = 'rgba(0, 191, 255, 0.4)';
      let lineAlpha = 0.45;

      switch (sphereState) {
        case 'idle':
          rotSpeed = 0.012;
          waveAmp = 7;
          primaryColor = '#00BFFF';
          secondaryColor = '#64B5F6';
          haloColor = 'rgba(0, 191, 255, 0.35)';
          break;
        case 'listening':
          rotSpeed = 0.025;
          waveAmp = 16;
          primaryColor = '#00E5FF'; // Deep Cyan / Bright Cyan
          secondaryColor = '#80DEEA';
          coreColor2 = '#00E5FF';
          haloColor = 'rgba(0, 229, 255, 0.6)';
          break;
        case 'thinking':
          rotSpeed = 0.045;
          waveAmp = 20;
          primaryColor = '#29B6F6';
          secondaryColor = '#0288D1';
          haloColor = 'rgba(41, 182, 246, 0.7)';
          break;
        case 'speaking':
          rotSpeed = 0.035;
          waveAmp = 24;
          primaryColor = '#4FC3F7';
          secondaryColor = '#E0F7FA';
          coreColor1 = '#FFFFFF';
          coreColor2 = '#00BFFF';
          haloColor = 'rgba(79, 195, 247, 0.8)';
          break;
        case 'executing':
          rotSpeed = 0.06;
          waveAmp = 28;
          primaryColor = '#00E5FF';
          secondaryColor = '#3FA9F5';
          haloColor = 'rgba(0, 229, 255, 0.85)';
          break;
        case 'success':
          rotSpeed = 0.02;
          waveAmp = 10;
          primaryColor = '#E0F7FA';
          secondaryColor = '#4FC3F7';
          coreColor1 = '#FFFFFF';
          coreColor2 = '#E0F7FA';
          haloColor = 'rgba(255, 255, 255, 0.9)';
          break;
        case 'warning':
          rotSpeed = 0.018;
          waveAmp = 12;
          primaryColor = '#FFD54F'; // Amber/Yellow
          secondaryColor = '#FFA726';
          coreColor1 = '#FFF8E1';
          coreColor2 = '#FFB300';
          haloColor = 'rgba(255, 179, 0, 0.55)';
          break;
        case 'error':
          rotSpeed = 0.025;
          waveAmp = 14;
          primaryColor = '#EF5350'; // Crimson Red
          secondaryColor = '#E53935';
          coreColor1 = '#FFEBEE';
          coreColor2 = '#D32F2F';
          haloColor = 'rgba(239, 83, 80, 0.55)';
          break;
        case 'sleeping':
          rotSpeed = 0.005;
          waveAmp = 3;
          primaryColor = '#3949AB'; // Deep Faint Blue
          secondaryColor = '#1A237E';
          coreColor1 = '#7986CB';
          coreColor2 = '#283593';
          haloColor = 'rgba(57, 73, 171, 0.2)';
          lineAlpha = 0.2;
          break;
      }

      time += rotSpeed;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const cx = canvas.width / 2;
      const cy = canvas.height / 2;

      // 1. Draw Background Soft Ionized Atmosphere Glow & Volumetric Core
      const coreGrad = ctx.createRadialGradient(cx, cy, 5, cx, cy, 140);
      coreGrad.addColorStop(0, coreColor1);
      coreGrad.addColorStop(0.25, coreColor2);
      coreGrad.addColorStop(0.65, haloColor);
      coreGrad.addColorStop(1, 'rgba(5, 5, 5, 0)');

      ctx.save();
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, 140, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Mouse interactive tilt
      const rotX = time * 0.35 + mousePos.y * 0.4;
      const rotY = time * 0.45 + mousePos.x * 0.4;

      // 2. Project 3D Fibonacci sphere points & plasma energy stream harmonics
      const projectedPoints: { x: number; y: number; z: number; scale: number; displacedR: number }[] = [];

      for (let i = 0; i < points.length; i++) {
        const pt = points[i];

        // Plasma energy wave equations
        const plasma1 = Math.sin(pt.phi * 3.0 + time * 2.2) * Math.cos(pt.theta * 2.5 + time * 1.8);
        const plasma2 = Math.cos(pt.phi * 5.0 - time * 1.5) * Math.sin(pt.theta * 4.0 + time * 2.0) * 0.4;
        const totalWave = plasma1 + plasma2;

        const noiseOffset = sphereState === 'error' ? (Math.random() - 0.5) * 4 : 0;
        const displacedR = pt.baseR + totalWave * waveAmp + noiseOffset;

        let x = displacedR * Math.sin(pt.phi) * Math.cos(pt.theta);
        let y = displacedR * Math.sin(pt.phi) * Math.sin(pt.theta);
        let z = displacedR * Math.cos(pt.phi);

        // 3D Rotations
        const x1 = x * Math.cos(rotY) + z * Math.sin(rotY);
        const z1 = -x * Math.sin(rotY) + z * Math.cos(rotY);

        const y2 = y * Math.cos(rotX) - z1 * Math.sin(rotX);
        const z2 = y * Math.sin(rotX) + z1 * Math.cos(rotX);

        const focalLength = 260;
        const scale = focalLength / (focalLength + z2 + 100);
        const px = cx + x1 * scale;
        const py = cy + y2 * scale;

        projectedPoints.push({ x: px, y: py, z: z2, scale, displacedR });
      }

      projectedPoints.sort((a, b) => b.z - a.z);

      // 3. Render Floating Ambient Blue Particles
      for (const p of ambientParticles) {
        p.z += p.speed * (sphereState === 'executing' ? 2.5 : 1);
        if (p.z > 140) p.z = -140;

        const scale = 260 / (260 + p.z + 100);
        const px = cx + p.x * scale;
        const py = cy + p.y * scale;

        ctx.beginPath();
        ctx.arc(px, py, p.size * scale, 0, Math.PI * 2);
        ctx.fillStyle = secondaryColor;
        ctx.shadowColor = primaryColor;
        ctx.shadowBlur = 6;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // 4. Render Plasma Wireframe Energy Stream Connections
      ctx.lineWidth = 0.8;
      for (let i = 0; i < projectedPoints.length; i++) {
        const p1 = projectedPoints[i];
        for (let j = i + 1; j < projectedPoints.length; j++) {
          const p2 = projectedPoints[j];
          const dist = Math.hypot(p1.x - p2.x, p1.y - p2.y);
          if (dist < 46 * p1.scale) {
            const alpha = (1 - dist / (46 * p1.scale)) * lineAlpha;
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = primaryColor;
            ctx.globalAlpha = alpha;
            ctx.stroke();
            ctx.globalAlpha = 1.0;
          }
        }
      }

      // 5. Render 3D Plasma Nodes & Electric Sparks
      for (const p of projectedPoints) {
        const size = Math.max(1.3, 3.8 * p.scale);
        const alpha = Math.min(1, Math.max(0.25, (p.z + 100) / 200));

        ctx.beginPath();
        ctx.arc(p.x, p.y, size, 0, Math.PI * 2);
        ctx.fillStyle = p.z > 30 ? coreColor1 : primaryColor;
        ctx.shadowColor = primaryColor;
        ctx.shadowBlur = isHovered ? 14 : 7;
        ctx.globalAlpha = alpha;
        ctx.fill();
        ctx.globalAlpha = 1.0;
        ctx.shadowBlur = 0;
      }

      // 6. Transparent Glass Forcefield Shell & Specular Highlight
      ctx.beginPath();
      ctx.arc(cx, cy, 98, 0, Math.PI * 2);
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = primaryColor;
      ctx.globalAlpha = 0.4;
      ctx.stroke();
      ctx.globalAlpha = 1.0;

      // Specular Reflection Arc on Top Left of Glass Shell
      ctx.beginPath();
      ctx.arc(cx - 5, cy - 5, 96, -Math.PI * 0.85, -Math.PI * 0.35);
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.stroke();

      // 7. Outward Radiating Sound / Energy Waves (Listening, Speaking, Executing)
      if (sphereState === 'listening' || sphereState === 'speaking' || sphereState === 'executing') {
        const ringCount = sphereState === 'executing' ? 4 : 3;
        for (let r = 0; r < ringCount; r++) {
          const ringR = 104 + ((time * 60 + r * 30) % 65);
          const ringAlpha = Math.max(0, 1 - (ringR - 104) / 65);

          ctx.beginPath();
          ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
          ctx.lineWidth = 1.2;
          ctx.strokeStyle = primaryColor;
          ctx.globalAlpha = ringAlpha * 0.6;
          ctx.stroke();
          ctx.globalAlpha = 1.0;
        }
      }

      animFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [sphereState, isHovered, mousePos]);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      setSphereState('idle');
      playTone(400, 'sine');
    } else {
      setSpeechTranscript('');
      try {
        recognitionRef.current?.start();
        setIsListening(true);
        setSphereState('listening');
        playTone(900, 'sine');
      } catch {
        setIsListening(false);
        setSphereState('idle');
      }
    }
  };

  const speakText = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.pitch = 1.0;
      utterance.rate = 1.05;

      utterance.onstart = () => {
        setIsSpeaking(true);
        setSphereState('speaking');
      };
      utterance.onend = () => {
        setIsSpeaking(false);
        setSphereState('idle');
      };
      utterance.onerror = () => {
        setIsSpeaking(false);
        setSphereState('idle');
      };

      window.speechSynthesis.speak(utterance);
    }
  };

  const handleExecuteCommand = (queryText: string) => {
    if (!queryText.trim()) return;
    playTone(950, 'sine');
    setSphereState('executing');
    addLog('INFO', 'BlueAICore', `Executing command: "${queryText}"`);

    const result = parseJarvisCommand(queryText, setActiveTab);

    setTargetHighlight(result.targetHighlight);
    setLastSpeechResponse(result.spokenResponse);
    speakText(result.spokenResponse);

    if (result.chatMessage) {
      setMessages((prev) => [
        ...prev,
        {
          id: `orb_cmd_${Date.now()}`,
          sender: 'jarvis',
          content: result.chatMessage!,
          timestamp: new Date().toLocaleTimeString(),
        },
      ]);
    }

    setTimeout(() => {
      setSphereState('success');
      setTimeout(() => setSphereState('idle'), 2000);
    }, 800);

    setCommandInput('');
    setSpeechTranscript('');
  };

  const stateConfigs: { id: SphereState; label: string; icon: any; color: string }[] = [
    { id: 'idle', label: 'Idle', icon: Sparkles, color: 'text-sky-400 border-sky-500/40 bg-sky-950/40' },
    { id: 'listening', label: 'Listening', icon: Mic, color: 'text-cyan-300 border-cyan-400/50 bg-cyan-950/50' },
    { id: 'thinking', label: 'Thinking', icon: Activity, color: 'text-blue-400 border-blue-500/50 bg-blue-950/50' },
    { id: 'speaking', label: 'Speaking', icon: Volume2, color: 'text-indigo-300 border-indigo-400/50 bg-indigo-950/50' },
    { id: 'executing', label: 'Executing', icon: Zap, color: 'text-teal-300 border-teal-400/50 bg-teal-950/50' },
    { id: 'success', label: 'Success', icon: CheckCircle2, color: 'text-emerald-300 border-emerald-400/50 bg-emerald-950/50' },
    { id: 'warning', label: 'Warning', icon: AlertTriangle, color: 'text-amber-400 border-amber-500/50 bg-amber-950/50' },
    { id: 'error', label: 'Error', icon: XCircle, color: 'text-rose-400 border-rose-500/50 bg-rose-950/50' },
    { id: 'sleeping', label: 'Sleeping', icon: Moon, color: 'text-slate-400 border-slate-600/50 bg-slate-900/50' },
  ];

  return (
    <div className="flex-1 flex flex-col items-center justify-between p-6 max-w-6xl mx-auto w-full font-mono text-[#e0e6ed] space-y-6 pt-10">
      {/* Top Welcome & System Status Banner */}
      <div className="w-full glass-panel-glow rounded-3xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4 border border-[#00BFFF]/40 shadow-[0_0_40px_rgba(0,191,255,0.15)]">
        <div className="flex items-center space-x-3 text-left">
          <div className="w-3.5 h-3.5 bg-[#00BFFF] rounded-full animate-pulse shadow-[0_0_15px_#00BFFF]" />
          <div>
            <h1 className="text-base font-bold text-[#00BFFF] uppercase tracking-widest flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-[#00BFFF]" />
              <span>Jarvis Blue AI Core — Living Energy Sphere</span>
            </h1>
            <p className="text-xs text-[#94a3b8] font-sans">
              Intelligent holographic core with white-blue star matrix & real-time state synchronization.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => {
              playTone(900, 'sine');
              onOpenFeaturesMatrix();
            }}
            className="px-3.5 py-1.5 rounded-xl glass-pill hover:bg-[#00BFFF]/20 text-[#4FC3F7] border border-[#00BFFF]/40 text-xs font-bold uppercase tracking-wider transition-colors flex items-center space-x-1.5"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#00BFFF]" />
            <span>20 Features Matrix</span>
          </button>

          <button
            onClick={() => {
              playTone(850, 'sine');
              onOpenVisionModal();
            }}
            className="px-3.5 py-1.5 rounded-xl glass-pill hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 text-xs font-bold uppercase tracking-wider transition-colors flex items-center space-x-1.5"
          >
            <Radio className="w-3.5 h-3.5 text-indigo-400" />
            <span>Vision Perception</span>
          </button>
        </div>
      </div>

      {/* Main Centerpiece Stage: 3D Living Blue Energy Sphere */}
      <div className="w-full flex-1 glass-panel-glow rounded-3xl p-8 flex flex-col items-center justify-center relative overflow-hidden space-y-6 border-2 border-[#00BFFF]/60 shadow-[0_0_90px_rgba(0,191,255,0.25)]">
        {/* Background Ultra-Dark Faint Blue Ambient Lighting */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,191,255,0.12)_0%,transparent_70%)] pointer-events-none" />

        {/* 3D Living Blue Energy Sphere Interactive Node */}
        <div
          onMouseEnter={() => {
            setIsHovered(true);
            playTone(1100, 'sine');
          }}
          onMouseLeave={() => {
            setIsHovered(false);
            setMousePos({ x: 0, y: 0 });
            playTone(600, 'sine');
          }}
          onMouseMove={handleMouseMove}
          onClick={toggleListening}
          className={`w-80 h-80 sm:w-96 sm:h-96 cursor-pointer relative flex items-center justify-center transition-all duration-700 rounded-full select-none ${
            isHovered ? 'scale-105' : ''
          }`}
        >
          {/* 3D Canvas Visualizer */}
          <canvas
            ref={canvasRef}
            width={360}
            height={360}
            className="w-full h-full pointer-events-none drop-shadow-[0_0_40px_rgba(0,191,255,0.65)]"
          />

          {/* Floating Core Status Badge */}
          <div className="absolute -bottom-3 bg-[#050505]/95 border border-[#00BFFF]/70 px-4 py-1.5 rounded-full text-xs text-[#4FC3F7] font-bold uppercase tracking-widest backdrop-blur-md shadow-2xl flex items-center space-x-2">
            <Activity className={`w-4 h-4 ${sphereState === 'executing' ? 'text-teal-300 animate-spin' : 'text-[#00BFFF]'}`} />
            <span>
              {isHovered
                ? '✨ Electric Plasma Core'
                : `Core State: ${sphereState.toUpperCase()}`}
            </span>
          </div>
        </div>

        {/* Interactive State Selector Bar */}
        <div className="w-full max-w-2xl space-y-2 z-10 pt-1">
          <div className="flex items-center justify-between text-[11px] text-[#94a3b8] uppercase tracking-wider">
            <span className="flex items-center space-x-1.5 text-[#00BFFF] font-bold">
              <Zap className="w-4 h-4 text-[#00BFFF]" />
              <span>Blue Star State Controls:</span>
            </span>
            <span className="text-[#4FC3F7] font-bold">Multi-Mode AI Synchronizer</span>
          </div>

          <div className="flex items-center justify-center space-x-1.5 overflow-x-auto no-scrollbar pb-1 text-xs">
            {stateConfigs.map((cfg) => {
              const Icon = cfg.icon;
              const isActive = sphereState === cfg.id;
              return (
                <button
                  key={cfg.id}
                  onClick={() => {
                    playTone(800, 'sine');
                    setSphereState(cfg.id);
                    if (cfg.id === 'speaking') {
                      speakText('Jarvis core state set to speaking mode.');
                    }
                  }}
                  className={`px-3 py-1.5 rounded-xl border whitespace-nowrap transition-all flex items-center space-x-1.5 ${
                    isActive
                      ? `${cfg.color} font-bold shadow-[0_0_15px_rgba(0,191,255,0.4)] scale-105`
                      : 'bg-[#080808] hover:bg-[#0d0d0d] border-[#1a1d23] text-[#94a3b8] hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{cfg.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Spoken Response / Transcript Banner */}
        <div className="max-w-xl text-center space-y-2 z-10">
          <p className="text-xs sm:text-sm text-[#E0F7FA] font-sans leading-relaxed bg-[#080808]/90 border border-[#00BFFF]/40 px-5 py-2.5 rounded-2xl shadow-lg backdrop-blur-md">
            {isListening
              ? `Listening: "${speechTranscript || 'Speak command now...'}"`
              : `"${lastSpeechResponse}"`}
          </p>
        </div>

        {/* Command Input Field */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleExecuteCommand(commandInput);
          }}
          className="w-full max-w-xl flex items-center space-x-2 bg-[#080808] border-2 border-[#00BFFF]/60 focus-within:border-[#00BFFF] rounded-2xl p-2 shadow-xl transition-colors z-10"
        >
          <input
            type="text"
            value={commandInput}
            onChange={(e) => setCommandInput(e.target.value)}
            placeholder='Type "Point to server.ts", "Point to memory", or "Where is CPU"...'
            className="flex-1 bg-transparent border-none text-xs sm:text-sm text-[#00BFFF] placeholder-[#6b7280] px-3 py-1.5 focus:outline-none"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-[#00BFFF] hover:bg-[#3FA9F5] text-black font-bold text-xs uppercase rounded-xl transition-colors flex items-center space-x-1.5 shadow-[0_0_20px_rgba(0,191,255,0.5)]"
          >
            <Send className="w-3.5 h-3.5 fill-black" />
            <span>Execute</span>
          </button>
        </form>

        {/* Universal Vector Pointer Quick Triggers */}
        <div className="w-full max-w-2xl space-y-2 z-10 pt-1">
          <div className="flex items-center justify-between text-[11px] text-[#94a3b8] uppercase tracking-wider">
            <span className="flex items-center space-x-1.5 text-[#00BFFF] font-bold">
              <Target className="w-4 h-4 text-[#00BFFF]" />
              <span>Laser Target Vectors:</span>
            </span>
            <span className="text-emerald-400 font-bold">DOM Pointer Ready</span>
          </div>

          <div className="flex items-center justify-center space-x-2 overflow-x-auto no-scrollbar pb-1 text-xs">
            {[
              { label: 'Point to server.ts', cmd: 'point to server file' },
              { label: 'Point to Memory', cmd: 'point to memory' },
              { label: 'Point to Telemetry', cmd: 'point to cpu telemetry' },
              { label: 'Point to Module Hub', cmd: 'point to module hub' },
              { label: 'Point to Console', cmd: 'point to jarvis console' },
            ].map((p) => (
              <button
                key={p.label}
                onClick={() => handleExecuteCommand(p.cmd)}
                className="px-3 py-1.5 rounded-xl bg-[#080808] hover:bg-sky-950 text-[#4FC3F7] hover:text-white border border-[#00BFFF]/40 whitespace-nowrap transition-colors flex items-center space-x-1.5 shadow-md"
              >
                <Navigation className="w-3.5 h-3.5 text-[#00BFFF]" />
                <span>{p.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Navigation Quick Access Grid */}
      <div className="w-full grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { id: 'console', title: 'AI Console', icon: Compass, color: 'text-[#00BFFF]' },
          { id: 'architecture', title: 'Kernel Arch', icon: Layers, color: 'text-indigo-400' },
          { id: 'sandbox', title: 'File Sandbox', icon: Code, color: 'text-emerald-400' },
          { id: 'memory', title: 'Memory Graph', icon: Database, color: 'text-amber-400' },
          { id: 'modules', title: 'Module Hub', icon: Boxes, color: 'text-purple-400' },
          { id: 'telemetry', title: 'Telemetry', icon: BarChart2, color: 'text-rose-400' },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => {
                playTone(800, 'sine');
                setActiveTab(item.id);
              }}
              className="bg-[#080808]/90 hover:bg-[#0d0d0d] border border-[#1a1d23] hover:border-[#00BFFF]/60 p-3 rounded-2xl flex items-center space-x-2.5 transition-all text-left shadow-lg"
            >
              <Icon className={`w-4 h-4 ${item.color}`} />
              <span className="text-xs font-bold text-[#e0e6ed]">{item.title}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
