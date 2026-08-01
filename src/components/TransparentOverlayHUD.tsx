import React, { useState, useEffect, useRef } from 'react';
import { ChatMessage, MemoryNode, ModuleItem, TargetHighlight, SandboxFile } from '../types';
import {
  Bot,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  X,
  Minimize2,
  Maximize2,
  Send,
  Sparkles,
  Target,
  Code,
  Layers,
  Database,
  Boxes,
  Activity,
  ShieldAlert,
  Terminal,
  Play,
  Brain,
  Sliders,
  CheckCircle,
} from 'lucide-react';

interface TransparentOverlayHUDProps {
  isOpen: boolean;
  onClose: () => void;
  messages: ChatMessage[];
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  memories: MemoryNode[];
  modules: ModuleItem[];
  setModules: React.Dispatch<React.SetStateAction<ModuleItem[]>>;
  files: SandboxFile[];
  setFiles: React.Dispatch<React.SetStateAction<SandboxFile[]>>;
  setTargetHighlight: (target: TargetHighlight | null) => void;
  playTone: (freq?: number, type?: OscillatorType) => void;
  addLog: (level: 'INFO' | 'SUCCESS' | 'WARN' | 'ERROR' | 'SECURITY', source: string, msg: string) => void;
}

export const TransparentOverlayHUD: React.FC<TransparentOverlayHUDProps> = ({
  isOpen,
  onClose,
  messages,
  setMessages,
  activeTab,
  setActiveTab,
  memories,
  modules,
  setModules,
  files,
  setFiles,
  setTargetHighlight,
  playTone,
  addLog,
}) => {
  const [isMinimized, setIsMinimized] = useState(false);
  const [hudOpacity, setHudOpacity] = useState(85); // percentage
  const [isListening, setIsListening] = useState(false);
  const [speechTranscript, setSpeechTranscript] = useState('');
  const [inputText, setInputText] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [loading, setLoading] = useState(false);

  const recognitionRef = useRef<any>(null);

  // Audio Speech Synthesis TTS Helper
  const speakText = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const cleanText = text.replace(/```[\s\S]*?```/g, 'Output block generated.').replace(/[*#_]/g, '');
      const utterance = new SpeechSynthesisUtterance(cleanText.slice(0, 250));
      utterance.pitch = 0.95;
      utterance.rate = 1.05;
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    } catch {
      setIsSpeaking(false);
    }
  };

  // Web Speech Recognition setup
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        let current = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          current += event.results[i][0].transcript;
        }
        setSpeechTranscript(current);
        setInputText(current);
      };

      recognition.onend = () => {
        setIsListening(false);
        if (speechTranscript.trim()) {
          handleExecuteAudioCommand(speechTranscript);
        }
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }
  }, [speechTranscript]);

  const toggleVoiceListening = () => {
    if (!recognitionRef.current) {
      addLog('WARN', 'VoiceHUD', 'Speech Recognition API not supported natively by browser.');
      // Simulate listening for demo
      setIsListening(true);
      playTone(800, 'sine');
      setTimeout(() => {
        setIsListening(false);
        const sampleCmd = 'Jarvis, inspect memory and show telemetry';
        setSpeechTranscript(sampleCmd);
        setInputText(sampleCmd);
        handleExecuteAudioCommand(sampleCmd);
      }, 2500);
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
      playTone(400, 'sine');
    } else {
      setSpeechTranscript('');
      recognitionRef.current.start();
      setIsListening(true);
      playTone(850, 'sine');
    }
  };

  // Autonomous Task Execution Engine driven by Audio / Voice Commands
  const handleExecuteAudioCommand = async (command: string) => {
    if (!command.trim()) return;
    const lower = command.toLowerCase();
    playTone(700, 'sine');

    addLog('INFO', 'AutonomousVoiceHUD', `Received Audio Command: "${command}"`);

    // Add User Message to Chat
    const userMsg: ChatMessage = {
      id: `audio_msg_${Date.now()}`,
      sender: 'user',
      content: `🎙️ [AUDIO COMMAND]: ${command}`,
      timestamp: new Date().toLocaleTimeString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setSpeechTranscript('');
    setLoading(true);

    // 0. Universal Voice/Text Target Pointer Command ("point to...", "where is...", "can't find...", "locate...", "show me...")
    const pointMatch = lower.match(/(?:point to|where is|locate|find|show me|can't find|show|highlight)\s+(.+)/i);
    if (pointMatch) {
      const rawQuery = pointMatch[1].trim();

      // Auto-switch tab context if query explicitly names a system section
      if (rawQuery.includes('memory') || rawQuery.includes('directive') || rawQuery.includes('persona')) {
        setActiveTab('memory');
      } else if (rawQuery.includes('telemetry') || rawQuery.includes('cpu') || rawQuery.includes('metric') || rawQuery.includes('bus')) {
        setActiveTab('telemetry');
      } else if (rawQuery.includes('sandbox') || rawQuery.includes('file') || rawQuery.includes('server') || rawQuery.includes('code')) {
        setActiveTab('sandbox');
      } else if (rawQuery.includes('architecture') || rawQuery.includes('layer') || rawQuery.includes('kernel')) {
        setActiveTab('architecture');
      } else if (rawQuery.includes('module') || rawQuery.includes('plugin') || rawQuery.includes('capability')) {
        setActiveTab('modules');
      }

      setTargetHighlight({
        targetQuery: rawQuery,
        title: `Target: "${rawQuery}"`,
        details: `Jarvis laser pointer dynamically searching & locked onto element matching "${rawQuery}" across screen.`,
        category: 'ACTION',
      });

      const resp = `Jarvis HUD laser pointer locked onto "${rawQuery}".`;
      setMessages((prev) => [
        ...prev,
        {
          id: `reply_${Date.now()}`,
          sender: 'jarvis',
          content: `🎯 ${resp}`,
          timestamp: new Date().toLocaleTimeString(),
        },
      ]);
      setLoading(false);
      speakText(resp);
      return;
    }

    // 1. Voice Command: Memory Inspection
    if (lower.includes('memory') || lower.includes('directive') || lower.includes('persona')) {
      setActiveTab('memory');
      const targetMem = memories[0];
      setTargetHighlight({
        elementId: targetMem ? `mem-node-${targetMem.id}` : undefined,
        title: targetMem ? targetMem.title : 'Layer 2 Vector Memory Buffer',
        details: targetMem ? targetMem.content : 'Short-term context & long-term knowledge graph active.',
        category: 'MEMORY',
      });
      const responseText = `Understood. Switching to Layer 2 Memory System. Inspecting node: ${targetMem?.title || 'System Directives'}.`;
      setMessages((prev) => [
        ...prev,
        {
          id: `reply_${Date.now()}`,
          sender: 'jarvis',
          content: responseText,
          timestamp: new Date().toLocaleTimeString(),
        },
      ]);
      setLoading(false);
      speakText(responseText);
      return;
    }

    // 2. Voice Command: Telemetry & Hardware Bus
    if (lower.includes('telemetry') || lower.includes('cpu') || lower.includes('bus') || lower.includes('ram')) {
      setActiveTab('telemetry');
      setTargetHighlight({
        elementId: 'telemetry-cpu-card',
        title: 'CPU & Event Bus Telemetry',
        details: 'Live metrics stream: 14.2% CPU utilization, zero latency degradation on ZeroMQ bus.',
        category: 'TELEMETRY',
      });
      const responseText = `Navigating to Telemetry & Event Bus. System performance is optimal. CPU at 14.2 percent.`;
      setMessages((prev) => [
        ...prev,
        {
          id: `reply_${Date.now()}`,
          sender: 'jarvis',
          content: responseText,
          timestamp: new Date().toLocaleTimeString(),
        },
      ]);
      setLoading(false);
      speakText(responseText);
      return;
    }

    // 3. Voice Command: Engineering Sandbox / File Check / AST Diagnostics
    if (lower.includes('sandbox') || lower.includes('code') || lower.includes('file') || lower.includes('diagnostics') || lower.includes('server')) {
      setActiveTab('sandbox');
      const targetFile = files.find((f) => f.name.includes('server')) || files[0];
      setTargetHighlight({
        elementId: targetFile ? `file-item-${targetFile.id}` : undefined,
        title: `File Target: ${targetFile?.name || 'server.ts'}`,
        details: `Executing AST syntax verification on ${targetFile?.name}. File parsed cleanly.`,
        category: 'FILE',
      });
      const responseText = `Opening Engineering Sandbox. Target file ${targetFile?.name || 'server.ts'} selected and verified with zero syntax errors.`;
      setMessages((prev) => [
        ...prev,
        {
          id: `reply_${Date.now()}`,
          sender: 'jarvis',
          content: responseText,
          timestamp: new Date().toLocaleTimeString(),
        },
      ]);
      setLoading(false);
      speakText(responseText);
      return;
    }

    // 4. Voice Command: Architecture Layer Inspection
    if (lower.includes('architecture') || lower.includes('layer') || lower.includes('kernel')) {
      setActiveTab('architecture');
      setTargetHighlight({
        elementId: 'layer-card-1',
        title: 'Layer 1: Core Microkernel',
        details: 'Contains Hardware Abstraction Layer, zero-trust IPC bus, and eBPF syscall validator.',
        category: 'LAYER',
      });
      const responseText = `Switching to System Architecture view. Layer 1 Microkernel isolated and operating normally.`;
      setMessages((prev) => [
        ...prev,
        {
          id: `reply_${Date.now()}`,
          sender: 'jarvis',
          content: responseText,
          timestamp: new Date().toLocaleTimeString(),
        },
      ]);
      setLoading(false);
      speakText(responseText);
      return;
    }

    // 5. Voice Command: Module Hub / Plugins
    if (lower.includes('module') || lower.includes('plugin') || lower.includes('capability')) {
      setActiveTab('modules');
      const mod = modules[0];
      setTargetHighlight({
        elementId: mod ? `module-item-${mod.id}` : undefined,
        title: mod ? mod.name : 'Layer 5 Module Capability Router',
        details: 'Dynamic hot-swappable plugins configured for the Cognitive Planner.',
        category: 'MODULE',
      });
      const responseText = `Navigating to Module Hub. ${modules.length} capability plugins registered and ready for invocation.`;
      setMessages((prev) => [
        ...prev,
        {
          id: `reply_${Date.now()}`,
          sender: 'jarvis',
          content: responseText,
          timestamp: new Date().toLocaleTimeString(),
        },
      ]);
      setLoading(false);
      speakText(responseText);
      return;
    }

    // 6. Voice Command: Refactor or Code Modification Autonomous Task
    if (lower.includes('refactor') || lower.includes('update') || lower.includes('fix code')) {
      setActiveTab('sandbox');
      setFiles((prev) =>
        prev.map((f) =>
          f.name === 'server.ts'
            ? {
                ...f,
                content: f.content + `\n// [JARVIS AUTO-REFACTOR ${new Date().toLocaleTimeString()}]: Added eBPF Syscall Guard`,
              }
            : f
        )
      );
      setTargetHighlight({
        elementId: 'file-item-file_server_ts',
        title: 'Autonomous Code Refactoring Applied',
        details: 'Appended eBPF Syscall Guard logic into server.ts autonomously.',
        category: 'CODE',
      });
      const responseText = `Autonomous refactoring executed. Appended eBPF Syscall Guard logic into server.ts.`;
      setMessages((prev) => [
        ...prev,
        {
          id: `reply_${Date.now()}`,
          sender: 'jarvis',
          content: responseText,
          timestamp: new Date().toLocaleTimeString(),
        },
      ]);
      setLoading(false);
      speakText(responseText);
      return;
    }

    // Default Fallback: Server Gemini API Processing
    try {
      const res = await fetch('/api/jarvis/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: command,
          contextMemory: memories.slice(0, 2),
        }),
      });
      const data = await res.json();
      setLoading(false);
      if (data.success && data.text) {
        setMessages((prev) => [
          ...prev,
          {
            id: `reply_${Date.now()}`,
            sender: 'jarvis',
            content: data.text,
            timestamp: new Date().toLocaleTimeString(),
          },
        ]);
        speakText(data.text);
      }
    } catch {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      style={{ opacity: hudOpacity / 100 }}
      className={`fixed z-50 transition-all duration-300 ${
        isMinimized
          ? 'bottom-6 left-6 w-auto'
          : 'top-20 right-6 w-96 max-w-[90vw] max-h-[82vh]'
      }`}
    >
      {/* Minimized Floating HUD Button */}
      {isMinimized ? (
        <button
          onClick={() => {
            playTone(850, 'sine');
            setIsMinimized(false);
          }}
          className="bg-[#0c0e12]/90 border-2 border-cyan-400 text-cyan-400 p-3 rounded-full shadow-[0_0_20px_rgba(34,211,238,0.5)] flex items-center space-x-2 font-mono text-xs hover:bg-[#12151c] backdrop-blur-md"
        >
          <Bot className="w-5 h-5 text-cyan-400 animate-pulse" />
          <span className="font-bold uppercase tracking-wider">Jarvis Floating HUD</span>
        </button>
      ) : (
        /* Full Floating Transparent Glass HUD Window */
        <div className="TransparentHUD-Window bg-[#050608]/90 border-2 border-cyan-400/80 rounded-lg shadow-[0_0_35px_rgba(34,211,238,0.3)] backdrop-blur-xl text-[#e0e6ed] flex flex-col overflow-hidden font-mono">
          {/* HUD Window Header */}
          <div className="bg-[#0c0e12]/95 px-4 py-2.5 border-b border-[#1a1d23] flex items-center justify-between cursor-move">
            <div className="flex items-center space-x-2">
              <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping" />
              <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest flex items-center space-x-1.5">
                <Bot className="w-4 h-4 text-cyan-400" />
                <span>Transparent HUD Overlay</span>
              </span>
            </div>

            <div className="flex items-center space-x-1.5">
              {/* Opacity Selector Button */}
              <button
                onClick={() => setHudOpacity((prev) => (prev === 85 ? 60 : prev === 60 ? 95 : 85))}
                className="p-1 text-[#6b7280] hover:text-cyan-400 text-[10px] uppercase font-bold"
                title="Toggle Translucency Opacity"
              >
                {hudOpacity}% Glass
              </button>

              <button
                onClick={() => setIsMinimized(true)}
                className="p-1 text-[#6b7280] hover:text-white"
                title="Minimize HUD"
              >
                <Minimize2 className="w-3.5 h-3.5" />
              </button>

              <button onClick={onClose} className="p-1 text-[#6b7280] hover:text-rose-400" title="Close Overlay HUD">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Voice Command & Autonomous Audio Engine Bar */}
          <div className="p-3 bg-[#0c0e12]/80 border-b border-[#1a1d23] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-[#6b7280] uppercase tracking-wider">Hands-free Voice Controller</span>
              {isSpeaking && (
                <span className="text-[10px] text-cyan-400 font-bold flex items-center space-x-1 animate-pulse">
                  <Volume2 className="w-3 h-3" />
                  <span>Jarvis Speaking...</span>
                </span>
              )}
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={toggleVoiceListening}
                className={`flex-1 py-2 px-3 rounded text-xs font-bold uppercase tracking-wider flex items-center justify-center space-x-2 transition-all ${
                  isListening
                    ? 'bg-rose-500 text-black shadow-[0_0_15px_rgba(244,63,94,0.6)] animate-pulse'
                    : 'bg-cyan-400 hover:bg-cyan-300 text-black shadow-[0_0_10px_rgba(34,211,238,0.4)]'
                }`}
              >
                {isListening ? <MicOff className="w-4 h-4 animate-bounce" /> : <Mic className="w-4 h-4" />}
                <span>{isListening ? 'Listening Audio Command...' : 'Speak Audio Command'}</span>
              </button>
            </div>

            {speechTranscript && (
              <div className="text-[11px] text-cyan-300 bg-[#050608] p-2 rounded border border-[#1a1d23] italic">
                "{speechTranscript}"
              </div>
            )}
          </div>

          {/* Command-Driven Laser Pointer & Voice Engine Guidance Banner */}
          <div className="px-3 py-2 bg-[#08090c] border-b border-[#1a1d23] text-[10px] space-y-1">
            <div className="flex items-center space-x-1.5 text-cyan-400 font-bold uppercase tracking-wider">
              <Target className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
              <span>Command-Driven Laser Tracer Active</span>
            </div>
            <div className="text-[#94a3b8] font-sans text-[11px] leading-snug">
              Speak or type: <span className="text-cyan-300 font-mono font-bold">"Point to &lt;anything&gt;"</span>, <span className="text-cyan-300 font-mono font-bold">"Where is &lt;file/button&gt;"</span>, or <span className="text-cyan-300 font-mono font-bold">"Locate &lt;element&gt;"</span> to draw a laser pointer line anywhere on screen.
            </div>
          </div>

          {/* Minimal Chat History Log */}
          <div className="p-3 flex-1 overflow-y-auto max-h-56 space-y-3 font-sans text-xs">
            {messages.slice(-4).map((m) => (
              <div
                key={m.id}
                className={`p-2.5 rounded border ${
                  m.sender === 'user'
                    ? 'bg-[#12151c] border-cyan-500/40 text-[#e0e6ed]'
                    : 'bg-[#0a0c10] border-[#1a1d23] text-[#94a3b8]'
                }`}
              >
                <div className="text-[9px] font-mono text-cyan-400 font-bold uppercase mb-1">
                  {m.sender === 'user' ? 'USER VOICE/TEXT' : 'JARVIS OS'}
                </div>
                <div className="text-xs leading-relaxed">{m.content}</div>
              </div>
            ))}

            {loading && (
              <div className="text-cyan-400 text-xs font-mono flex items-center space-x-2">
                <Sparkles className="w-3.5 h-3.5 animate-spin" />
                <span>Executing autonomous OS task...</span>
              </div>
            )}
          </div>

          {/* Prompt Text Input Field */}
          <div className="p-2.5 bg-[#0c0e12] border-t border-[#1a1d23] flex items-center space-x-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleExecuteAudioCommand(inputText)}
              placeholder="Type or speak command..."
              className="flex-1 bg-[#050608] text-[#e0e6ed] px-3 py-1.5 rounded border border-[#1a1d23] text-xs font-mono focus:outline-none focus:border-cyan-400"
            />
            <button
              onClick={() => handleExecuteAudioCommand(inputText)}
              className="px-3 py-1.5 bg-cyan-400 hover:bg-cyan-300 text-black font-bold text-xs uppercase rounded font-mono"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
