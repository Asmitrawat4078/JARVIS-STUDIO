import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, MemoryNode, ModuleItem, TargetHighlight } from '../types';
import {
  Send,
  Bot,
  User,
  Sparkles,
  Play,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Brain,
  Code2,
  Paperclip,
  Volume2,
  VolumeX,
  RefreshCw,
  Zap,
  Check,
  Copy,
  Plus,
  X,
  Layers,
} from 'lucide-react';

interface JarvisConsoleProps {
  messages: ChatMessage[];
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  memories: MemoryNode[];
  modules: ModuleItem[];
  setTargetHighlight?: (target: TargetHighlight | null) => void;
  playTone: (freq?: number, type?: OscillatorType) => void;
  addLog: (level: 'INFO' | 'SUCCESS' | 'WARN' | 'ERROR' | 'SECURITY', source: string, msg: string) => void;
}

export const JarvisConsole: React.FC<JarvisConsoleProps> = ({
  messages,
  setMessages,
  memories,
  modules,
  setTargetHighlight,
  playTone,
  addLog,
}) => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [planMode, setPlanMode] = useState(false);
  const [voiceSynth, setVoiceSynth] = useState(true);
  const [codeSnippet, setCodeSnippet] = useState('');
  const [showCodeInput, setShowCodeInput] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const speakText = (text: string) => {
    if (!voiceSynth || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const cleanText = text.replace(/```[\s\S]*?```/g, 'Code block outputted.').replace(/[*#_]/g, '');
      const utterance = new SpeechSynthesisUtterance(cleanText.slice(0, 300));
      utterance.pitch = 0.95;
      utterance.rate = 1.05;
      window.speechSynthesis.speak(utterance);
    } catch {
      // Ignore audio synthesis errors
    }
  };

  const presetPrompts = [
    'Design a zero-trust event bus microkernel for Jarvis OS.',
    'Plan a multi-step deployment workflow with container verification.',
    'Refactor file task_planner.ts for concurrency safety.',
    'Execute system memory retrieval for security policies.',
  ];

  const handleSend = async (customPrompt?: string) => {
    const messageText = customPrompt || input;
    if (!messageText.trim() && !codeSnippet.trim()) return;

    playTone(600, 'sine');
    const userMsg: ChatMessage = {
      id: `msg_${Date.now()}`,
      sender: 'user',
      content: messageText,
      timestamp: new Date().toLocaleTimeString(),
      codeAttachment: codeSnippet.trim()
        ? {
            filename: 'user_snippet.ts',
            code: codeSnippet,
            language: 'typescript',
          }
        : undefined,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setCodeSnippet('');
    setShowCodeInput(false);

    // Command-driven laser pointer handler in main console
    const lowerMsg = messageText.toLowerCase();
    const pointMatch = lowerMsg.match(/(?:point to|where is|locate|find|show me|can't find|show|highlight)\s+(.+)/i);
    if (pointMatch && setTargetHighlight) {
      const rawQuery = pointMatch[1].trim();
      setTargetHighlight({
        targetQuery: rawQuery,
        title: `Target: "${rawQuery}"`,
        details: `Jarvis laser pointer dynamically searching & locked onto element matching "${rawQuery}" on screen.`,
        category: 'ACTION',
      });
      const jarvisReply: ChatMessage = {
        id: `msg_${Date.now() + 1}`,
        sender: 'jarvis',
        content: `🎯 Jarvis laser pointer locked onto element: "${rawQuery}".`,
        timestamp: new Date().toLocaleTimeString(),
      };
      setMessages((prev) => [...prev, jarvisReply]);
      speakText(`Jarvis laser pointer locked onto "${rawQuery}".`);
      return;
    }

    setLoading(true);

    addLog('INFO', 'JarvisConsole', `Dispatching query to server-side Gemini 3.6 Flash...`);

    try {
      if (planMode) {
        // Request autonomous planner
        const res = await fetch('/api/jarvis/plan', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            taskGoal: messageText,
            availableModules: modules.map((m) => m.name),
          }),
        });

        const data = await res.json();
        playTone(850, 'sine');
        setLoading(false);

        if (data.success && data.plan) {
          const jarvisReply: ChatMessage = {
            id: `msg_${Date.now() + 1}`,
            sender: 'jarvis',
            content: `I have decomposed your objective into an autonomous task execution DAG:\n\n**Objective:** ${data.plan.objective}`,
            timestamp: new Date().toLocaleTimeString(),
            plan: data.plan,
          };
          setMessages((prev) => [...prev, jarvisReply]);
          speakText(`Autonomous plan generated for: ${data.plan.title}`);
          addLog('SUCCESS', 'CognitivePlanner', `Plan generated with ${data.plan.steps.length} tool steps.`);
        } else {
          throw new Error(data.error || 'Failed to generate plan');
        }
      } else {
        // Standard Jarvis conversation route
        const activeMemories = memories.slice(0, 3).map((m) => ({
          category: m.category,
          title: m.title,
          content: m.content,
        }));

        const historyPayload = messages.slice(-6).map((m) => ({
          role: m.sender === 'user' ? 'user' : 'assistant',
          content: m.content,
        }));

        const res = await fetch('/api/jarvis/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: messageText + (codeSnippet ? `\n\nCode snippet attached:\n\`\`\`typescript\n${codeSnippet}\n\`\`\`` : ''),
            history: historyPayload,
            contextMemory: activeMemories,
            activeMode: 'JARVIS_OS_CORE',
          }),
        });

        const data = await res.json();
        playTone(900, 'sine');
        setLoading(false);

        if (data.success && data.text) {
          const jarvisReply: ChatMessage = {
            id: `msg_${Date.now() + 1}`,
            sender: 'jarvis',
            content: data.text,
            timestamp: new Date().toLocaleTimeString(),
            toolInvocations: [
              {
                toolName: 'Tool.MemoryRetriever',
                params: 'category: "persona"',
                result: 'Retrieved 2 memory nodes',
              },
            ],
          };
          setMessages((prev) => [...prev, jarvisReply]);
          speakText(data.text);
          addLog('SUCCESS', 'JarvisCore', `Gemini response synthesized successfully.`);
        } else {
          throw new Error(data.error || 'Failed to process request');
        }
      }
    } catch (err: any) {
      console.error('Error sending message:', err);
      playTone(300, 'sawtooth');
      setLoading(false);

      const errorReply: ChatMessage = {
        id: `msg_${Date.now() + 1}`,
        sender: 'system',
        content: `[JARVIS ERROR] ${err.message || 'System error communicating with Gemini API.'}`,
        timestamp: new Date().toLocaleTimeString(),
      };
      setMessages((prev) => [...prev, errorReply]);
      addLog('ERROR', 'JarvisConsole', err.message || 'API Exception');
    }
  };

  const copyContent = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    playTone(950, 'sine');
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-4">
      {/* Top Console Status Bar - Immersive UI Style */}
      <div className="bg-[#0c0e12] border border-[#1a1d23] rounded-lg p-4 flex flex-wrap items-center justify-between gap-3 shadow-xl">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded bg-[#12151c] border-l-2 border-cyan-400 border-t border-r border-b border-[#1a1d23] flex items-center justify-center">
            <Bot className="w-4 h-4 text-cyan-400" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold font-mono text-[#e0e6ed] uppercase tracking-wider">Jarvis Autonomous Console</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#0a0c10] text-cyan-400 border border-[#1a1d23]">
                gemini-3.6-flash
              </span>
            </div>
            <p className="text-[11px] text-[#6b7280] font-mono mt-0.5">
              Chief AI Architect • Memory Context Active ({memories.length} Nodes)
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {/* Autonomous Planner Mode Toggle */}
          <button
            onClick={() => {
              playTone(650, 'sine');
              setPlanMode(!planMode);
            }}
            id="btn-toggle-planner-mode"
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded border text-xs font-mono tracking-wide transition-colors ${
              planMode
                ? 'bg-[#12151c] text-amber-400 border-l-2 border-amber-400 border-t border-r border-b border-[#1a1d23] font-bold'
                : 'bg-[#0a0c10] text-[#94a3b8] border-[#1a1d23] hover:text-white'
            }`}
          >
            <Brain className="w-3.5 h-3.5" />
            <span>Autonomous Planner: {planMode ? 'ON' : 'OFF'}</span>
          </button>

          {/* Voice Output Toggle */}
          <button
            onClick={() => {
              playTone(700, 'sine');
              setVoiceSynth(!voiceSynth);
            }}
            id="btn-toggle-voice-synth"
            className={`p-1.5 rounded border text-xs font-mono transition-colors ${
              voiceSynth
                ? 'bg-[#12151c] text-cyan-400 border-cyan-500/50'
                : 'bg-[#0a0c10] text-[#6b7280] border-[#1a1d23]'
            }`}
            title="Speech Synthesis"
          >
            {voiceSynth ? <Volume2 className="w-4 h-4 text-cyan-400" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Preset Prompts Pills */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-1 no-scrollbar">
        <span className="text-[10px] font-mono text-[#6b7280] uppercase tracking-wider whitespace-nowrap">Quick Prompts:</span>
        {presetPrompts.map((prompt, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(prompt)}
            className="text-[11px] font-mono px-3 py-1 rounded bg-[#0a0c10] hover:bg-[#12151c] text-[#94a3b8] hover:text-cyan-400 border border-[#1a1d23] hover:border-cyan-500/40 whitespace-nowrap transition-colors"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Chat Messages Feed Container */}
      <div className="bg-[#0c0e12] border border-[#1a1d23] rounded-lg p-4 sm:p-6 min-h-[420px] max-h-[580px] overflow-y-auto space-y-5 shadow-2xl">
        {messages.map((msg) => {
          const isJarvis = msg.sender === 'jarvis';
          const isSystem = msg.sender === 'system';

          return (
            <div
              key={msg.id}
              className={`flex space-x-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {/* Avatar Icon */}
              {msg.sender !== 'user' && (
                <div
                  className={`w-7 h-7 rounded flex items-center justify-center flex-shrink-0 font-mono text-xs ${
                    isJarvis
                      ? 'bg-[#12151c] text-cyan-400 border-l-2 border-cyan-400 border-t border-r border-b border-[#1a1d23]'
                      : 'bg-[#12151c] text-rose-400 border-l-2 border-rose-500 border-t border-r border-b border-[#1a1d23]'
                  }`}
                >
                  {isJarvis ? <Bot className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                </div>
              )}

              {/* Message Box */}
              <div
                className={`max-w-3xl rounded-lg p-4 space-y-3 font-sans leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-[#12151c] text-[#e0e6ed] border-l-2 border-cyan-400 border-t border-r border-b border-[#1a1d23]'
                    : isSystem
                    ? 'bg-[#0a0c10] text-rose-300 border-l-2 border-rose-500 border-t border-r border-b border-[#1a1d23]'
                    : 'bg-[#0a0c10] text-[#e0e6ed] border border-[#1a1d23]'
                }`}
              >
                {/* Header info */}
                <div className="flex items-center justify-between text-[10px] font-mono border-b border-[#1a1d23] pb-2 mb-1">
                  <span className={msg.sender === 'user' ? 'text-cyan-400 font-bold uppercase tracking-wider' : isJarvis ? 'text-cyan-400 font-bold uppercase tracking-wider' : 'text-rose-400 font-bold'}>
                    {msg.sender === 'user' ? 'USER ARCHITECT' : isJarvis ? 'JARVIS OS KERNEL' : 'SYSTEM ALERT'}
                  </span>
                  <div className="flex items-center space-x-2 text-[#6b7280]">
                    <span>{msg.timestamp}</span>
                    <button
                      onClick={() => copyContent(msg.id, msg.content)}
                      className="hover:text-slate-200 transition-colors"
                      title="Copy content"
                    >
                      {copiedId === msg.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    </button>
                  </div>
                </div>

                {/* Main Text Content */}
                <div className="text-xs whitespace-pre-wrap font-sans leading-relaxed">
                  {msg.content}
                </div>

                {/* Code Attachment inside Message */}
                {msg.codeAttachment && (
                  <div className="mt-2 p-3 rounded bg-[#050608] border border-[#1a1d23] font-mono text-xs">
                    <div className="flex items-center justify-between text-[#6b7280] text-[10px] mb-1.5">
                      <span className="flex items-center space-x-1">
                        <Code2 className="w-3.5 h-3.5 text-cyan-400" />
                        <span>{msg.codeAttachment.filename}</span>
                      </span>
                      <span>{msg.codeAttachment.language}</span>
                    </div>
                    <pre className="text-cyan-400 overflow-x-auto p-2 bg-[#0a0c10] rounded border border-[#1a1d23]">
                      <code>{msg.codeAttachment.code}</code>
                    </pre>
                  </div>
                )}

                {/* Structured Autonomous Execution Plan Card */}
                {msg.plan && (
                  <div className="mt-3 p-4 rounded bg-[#050608] border border-amber-500/30 space-y-3 font-mono">
                    <div className="flex items-center justify-between border-b border-[#1a1d23] pb-2">
                      <div className="flex items-center space-x-2 text-amber-400 text-xs font-bold uppercase">
                        <Brain className="w-4 h-4" />
                        <span>{msg.plan.title}</span>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-[#0a0c10] text-amber-400 border border-[#1a1d23]">
                        {msg.plan.steps.length} Steps
                      </span>
                    </div>

                    <p className="text-xs text-[#94a3b8] font-sans">{msg.plan.objective}</p>

                    <div className="space-y-2 pt-1">
                      {msg.plan.steps.map((step: any) => (
                        <div
                          key={step.id}
                          className="p-2.5 rounded bg-[#0a0c10] border border-[#1a1d23] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                        >
                          <div className="flex items-start space-x-2">
                            <span className="w-5 h-5 rounded bg-[#12151c] text-cyan-400 text-xs font-bold flex items-center justify-center flex-shrink-0 border border-[#1a1d23]">
                              {step.id}
                            </span>
                            <div>
                              <div className="text-xs font-bold text-[#e0e6ed]">{step.stepName}</div>
                              <div className="text-[11px] text-[#94a3b8] font-sans mt-0.5">{step.action}</div>
                            </div>
                          </div>

                          <div className="flex items-center space-x-2 text-[10px] flex-shrink-0">
                            <span className="px-2 py-0.5 rounded bg-[#050608] text-[#94a3b8] border border-[#1a1d23]">
                              {step.targetModule}
                            </span>
                            <span
                              className={`px-1.5 py-0.5 rounded ${
                                step.riskLevel === 'HIGH'
                                  ? 'bg-rose-950/60 text-rose-400 border border-rose-800'
                                  : 'bg-emerald-950/60 text-emerald-400 border border-emerald-800'
                              }`}
                            >
                              {step.riskLevel}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Simulated Tool Invocations */}
                {msg.toolInvocations && msg.toolInvocations.length > 0 && (
                  <div className="pt-2 border-t border-[#1a1d23] flex flex-wrap gap-2 text-[10px] font-mono">
                    {msg.toolInvocations.map((t, idx) => (
                      <span key={idx} className="px-2 py-0.5 rounded bg-[#050608] text-cyan-400 border border-[#1a1d23]">
                        {t.toolName} ({t.params})
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* User Avatar */}
              {msg.sender === 'user' && (
                <div className="w-7 h-7 rounded bg-[#12151c] text-[#e0e6ed] border border-[#1a1d23] flex items-center justify-center flex-shrink-0 font-mono text-xs">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          );
        })}

        {/* Loading Spinner */}
        {loading && (
          <div className="flex items-center space-x-3 text-cyan-400 text-xs font-mono p-3 bg-[#0a0c10] rounded border border-cyan-500/40 w-max">
            <RefreshCw className="w-4 h-4 animate-spin text-cyan-400" />
            <span>Jarvis core reasoning in progress...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Code Snippet Attachment Modal / Box */}
      {showCodeInput && (
        <div className="p-3 bg-[#0c0e12] border border-[#1a1d23] rounded-lg space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-[#6b7280] uppercase tracking-wider">
            <span>Attach Code Snippet for Jarvis Engineering Analysis</span>
            <button onClick={() => setShowCodeInput(false)} className="text-[#6b7280] hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
          <textarea
            value={codeSnippet}
            onChange={(e) => setCodeSnippet(e.target.value)}
            placeholder="// Paste TypeScript or code here..."
            className="w-full h-28 bg-[#050608] text-cyan-400 p-3 rounded border border-[#1a1d23] font-mono text-xs focus:outline-none focus:border-cyan-400 resize-none"
          />
        </div>
      )}

      {/* Message Input Box */}
      <div className="flex items-center space-x-2">
        <button
          onClick={() => {
            playTone(600, 'sine');
            setShowCodeInput(!showCodeInput);
          }}
          className={`p-3 rounded border text-[#e0e6ed] transition-colors ${
            showCodeInput ? 'bg-[#12151c] border-cyan-400 text-cyan-400' : 'bg-[#0c0e12] border-[#1a1d23] hover:bg-[#12151c]'
          }`}
          title="Attach Code Snippet"
        >
          <Code2 className="w-5 h-5" />
        </button>

        <div className="relative flex-1">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
            placeholder={
              planMode
                ? 'Describe high-level goal for Jarvis Autonomous Planner...'
                : 'Ask Jarvis regarding Project Antigravity architecture, code, or OS features...'
            }
            className="w-full bg-[#0c0e12] text-[#e0e6ed] placeholder-[#6b7280] px-4 py-3 rounded border border-[#1a1d23] focus:outline-none focus:border-cyan-400 font-mono text-xs pr-12 shadow-inner"
          />

          <button
            onClick={() => handleSend()}
            disabled={loading || (!input.trim() && !codeSnippet.trim())}
            id="btn-send-message"
            className="absolute right-2 top-2 bottom-2 px-3 bg-cyan-400 hover:bg-cyan-300 disabled:opacity-30 text-black font-bold rounded text-xs font-mono uppercase tracking-wider transition-colors flex items-center justify-center shadow-[0_0_10px_rgba(34,211,238,0.5)]"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
