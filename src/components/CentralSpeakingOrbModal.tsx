import React, { useState, useEffect, useRef } from 'react';
import { TargetHighlight, ChatMessage } from '../types';
import { SphereState } from './CentralSpeakingCore';
import { parseJarvisCommand } from '../utils/jarvisCommandParser';
import {
  Send,
  Sparkles,
  Target,
  X,
  Maximize2,
  Minimize2,
  Navigation,
  Radio,
  Activity,
  Volume2,
  Zap,
  Mic,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Moon,
} from 'lucide-react';

interface CentralSpeakingOrbModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  setTargetHighlight: (target: TargetHighlight | null) => void;
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  playTone: (freq?: number, type?: OscillatorType) => void;
  addLog: (level: 'INFO' | 'SUCCESS' | 'WARN' | 'ERROR' | 'SECURITY', source: string, msg: string) => void;
}

export const CentralSpeakingOrbModal: React.FC<CentralSpeakingOrbModalProps> = ({
  isOpen,
  onClose,
  activeTab,
  setActiveTab,
  setTargetHighlight,
  setMessages,
  playTone,
  addLog,
}) => {
  const [sphereState, setSphereState] = useState<SphereState>('idle');
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [speechTranscript, setSpeechTranscript] = useState<string>('');
  const [commandInput, setCommandInput] = useState<string>('');
  const [mousePos, setMousePos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [lastSpeechResponse, setLastSpeechResponse] = useState<string>(
    'Jarvis 3D Blue AI Energy Core active. Speak or select states to interact.'
  );

  const recognitionRef = useRef<any>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number | null>(null);

  // Mouse tilt tracking over 3D core canvas
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) / (rect.width / 2);
    const y = (e.clientY - rect.top - rect.height / 2) / (rect.height / 2);
    setMousePos({ x, y });
  };

  // Web Speech API initialization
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

  // Track speech synthesis speaking state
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
    if (!isOpen) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let time = 0;
    const numPoints = 180;
    const points: { phi: number; theta: number; radius: number; baseR: number }[] = [];

    const goldenRatio = (1 + Math.sqrt(5)) / 2;
    for (let i = 0; i < numPoints; i++) {
      const theta = 2 * Math.PI * i / goldenRatio;
      const phi = Math.acos(1 - (2 * (i + 0.5)) / numPoints);
      points.push({
        phi,
        theta,
        radius: 82,
        baseR: 82,
      });
    }

    const ambientParticles: { x: number; y: number; z: number; speed: number; size: number }[] = [];
    for (let i = 0; i < 35; i++) {
      ambientParticles.push({
        x: (Math.random() - 0.5) * 260,
        y: (Math.random() - 0.5) * 260,
        z: (Math.random() - 0.5) * 260,
        speed: 0.2 + Math.random() * 0.4,
        size: 0.8 + Math.random() * 1.5,
      });
    }

    const render = () => {
      let rotSpeed = 0.015;
      let waveAmp = 8;
      let primaryColor = '#00BFFF';
      let secondaryColor = '#4FC3F7';
      let coreColor1 = '#FFFFFF';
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
          primaryColor = '#00E5FF';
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
          primaryColor = '#FFD54F';
          secondaryColor = '#FFA726';
          coreColor1 = '#FFF8E1';
          coreColor2 = '#FFB300';
          haloColor = 'rgba(255, 179, 0, 0.55)';
          break;
        case 'error':
          rotSpeed = 0.025;
          waveAmp = 14;
          primaryColor = '#EF5350';
          secondaryColor = '#E53935';
          coreColor1 = '#FFEBEE';
          coreColor2 = '#D32F2F';
          haloColor = 'rgba(239, 83, 80, 0.55)';
          break;
        case 'sleeping':
          rotSpeed = 0.005;
          waveAmp = 3;
          primaryColor = '#3949AB';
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

      // 1. Core radial gradient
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

      const rotX = time * 0.35 + mousePos.y * 0.4;
      const rotY = time * 0.45 + mousePos.x * 0.4;

      const projectedPoints: { x: number; y: number; z: number; scale: number; displacedR: number }[] = [];

      for (let i = 0; i < points.length; i++) {
        const pt = points[i];
        const plasma1 = Math.sin(pt.phi * 3.0 + time * 2.2) * Math.cos(pt.theta * 2.5 + time * 1.8);
        const plasma2 = Math.cos(pt.phi * 5.0 - time * 1.5) * Math.sin(pt.theta * 4.0 + time * 2.0) * 0.4;
        const totalWave = plasma1 + plasma2;

        const noiseOffset = sphereState === 'error' ? (Math.random() - 0.5) * 4 : 0;
        const displacedR = pt.baseR + totalWave * waveAmp + noiseOffset;

        let x = displacedR * Math.sin(pt.phi) * Math.cos(pt.theta);
        let y = displacedR * Math.sin(pt.phi) * Math.sin(pt.theta);
        let z = displacedR * Math.cos(pt.phi);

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

      // Render Floating Ambient Blue Particles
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

      // Render Wireframe Connections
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

      // Render Nodes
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

      // Glass Forcefield Shell
      ctx.beginPath();
      ctx.arc(cx, cy, 98, 0, Math.PI * 2);
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = primaryColor;
      ctx.globalAlpha = 0.4;
      ctx.stroke();
      ctx.globalAlpha = 1.0;

      // Specular highlight
      ctx.beginPath();
      ctx.arc(cx - 5, cy - 5, 96, -Math.PI * 0.85, -Math.PI * 0.35);
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.stroke();

      // Sound / energy waves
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
  }, [isOpen, sphereState, isHovered, mousePos]);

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

      window.speechSynthesis.speak(utterance);
    }
  };

  const handleExecuteCommand = (queryText: string) => {
    if (!queryText.trim()) return;
    playTone(950, 'sine');
    setSphereState('executing');
    addLog('INFO', 'BlueAICoreModal', `Executing command: "${queryText}"`);

    const result = parseJarvisCommand(queryText, setActiveTab);

    setTargetHighlight(result.targetHighlight);
    setLastSpeechResponse(result.spokenResponse);
    speakText(result.spokenResponse);

    if (result.chatMessage) {
      setMessages((prev) => [
        ...prev,
        {
          id: `orb_modal_cmd_${Date.now()}`,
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

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl animate-fadeIn font-mono">
      <div
        className={`bg-[#050505]/95 border-2 border-[#00BFFF]/70 rounded-3xl shadow-[0_0_100px_rgba(0,191,255,0.3)] transition-all duration-300 flex flex-col relative overflow-hidden ${
          isExpanded ? 'w-full h-full max-w-7xl' : 'w-full max-w-3xl h-auto max-h-[90vh]'
        }`}
      >
        {/* Header Bar */}
        <div className="flex items-center justify-between p-4 border-b border-[#00BFFF]/30 bg-[#080808]/80">
          <div className="flex items-center space-x-2.5">
            <div className="w-3 h-3 bg-[#00BFFF] rounded-full animate-ping shadow-[0_0_12px_#00BFFF]" />
            <span className="text-sm font-bold text-[#00BFFF] uppercase tracking-widest flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-[#00BFFF]" />
              <span>Jarvis Blue AI Star Core — Holographic View</span>
            </span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => {
                playTone(700, 'sine');
                setIsExpanded((prev) => !prev);
              }}
              className="p-1.5 rounded-xl bg-[#080808] hover:bg-[#12151c] text-[#94a3b8] hover:text-[#00BFFF] border border-[#1a1d23]"
            >
              {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            <button
              onClick={() => {
                playTone(400, 'sine');
                onClose();
              }}
              className="p-1.5 rounded-xl bg-[#080808] hover:bg-[#12151c] text-[#94a3b8] hover:text-rose-400 border border-[#1a1d23]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Modal Stage Content */}
        <div className="p-6 flex-1 flex flex-col items-center justify-center space-y-5 overflow-y-auto">
          {/* 3D Blue AI Sphere Stage */}
          <div
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => {
              setIsHovered(false);
              setMousePos({ x: 0, y: 0 });
            }}
            onMouseMove={handleMouseMove}
            onClick={toggleListening}
            className={`w-72 h-72 sm:w-80 sm:h-80 cursor-pointer relative flex items-center justify-center transition-all duration-500 rounded-full select-none ${
              isHovered ? 'scale-105' : ''
            }`}
          >
            <canvas
              ref={canvasRef}
              width={320}
              height={320}
              className="w-full h-full pointer-events-none drop-shadow-[0_0_40px_rgba(0,191,255,0.7)]"
            />

            <div className="absolute -bottom-2 bg-[#050505]/95 border border-[#00BFFF]/70 px-4 py-1 rounded-full text-xs text-[#4FC3F7] font-bold uppercase tracking-widest backdrop-blur-md shadow-2xl flex items-center space-x-2">
              <Activity className="w-3.5 h-3.5 text-[#00BFFF] animate-pulse" />
              <span>State: {sphereState.toUpperCase()}</span>
            </div>
          </div>

          {/* Interactive State Switches */}
          <div className="w-full max-w-xl flex items-center justify-center space-x-1.5 overflow-x-auto no-scrollbar py-1">
            {stateConfigs.map((cfg) => {
              const Icon = cfg.icon;
              const isActive = sphereState === cfg.id;
              return (
                <button
                  key={cfg.id}
                  onClick={() => {
                    playTone(800, 'sine');
                    setSphereState(cfg.id);
                  }}
                  className={`px-3 py-1.5 rounded-xl border text-xs whitespace-nowrap transition-all flex items-center space-x-1.5 ${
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

          {/* Transcript Banner */}
          <div className="max-w-xl text-center space-y-2">
            <p className="text-xs sm:text-sm text-[#E0F7FA] font-sans leading-relaxed bg-[#080808]/90 border border-[#00BFFF]/40 px-4 py-2 rounded-2xl">
              {isListening
                ? `Listening: "${speechTranscript || 'Speak command now...'}"`
                : `"${lastSpeechResponse}"`}
            </p>
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleExecuteCommand(commandInput);
            }}
            className="w-full max-w-lg flex items-center space-x-2 bg-[#080808] border-2 border-[#00BFFF]/60 focus-within:border-[#00BFFF] rounded-2xl p-2 shadow-xl"
          >
            <input
              type="text"
              value={commandInput}
              onChange={(e) => setCommandInput(e.target.value)}
              placeholder='Type "Point to memory", "Point to server.ts"...'
              className="flex-1 bg-transparent border-none text-xs sm:text-sm text-[#00BFFF] placeholder-[#6b7280] px-3 py-1 focus:outline-none"
            />
            <button
              type="submit"
              className="px-4 py-1.5 bg-[#00BFFF] hover:bg-[#3FA9F5] text-black font-bold text-xs uppercase rounded-xl transition-colors flex items-center space-x-1"
            >
              <Send className="w-3.5 h-3.5 fill-black" />
              <span>Exec</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
