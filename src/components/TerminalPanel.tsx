import React, { useState, useRef, useEffect } from 'react';
import { EventLog, ModuleItem, MemoryNode } from '../types';
import { Terminal as TerminalIcon, ShieldAlert, Zap, Play, Trash2, Check, RefreshCw } from 'lucide-react';

interface TerminalPanelProps {
  logs: EventLog[];
  modules: ModuleItem[];
  memories: MemoryNode[];
  playTone: (freq?: number, type?: OscillatorType) => void;
  addLog: (level: 'INFO' | 'SUCCESS' | 'WARN' | 'ERROR' | 'SECURITY', source: string, msg: string) => void;
}

interface CommandHistory {
  cmd: string;
  output: string;
}

export const TerminalPanel: React.FC<TerminalPanelProps> = ({
  logs,
  modules,
  memories,
  playTone,
  addLog,
}) => {
  const [commandInput, setCommandInput] = useState('');
  const [history, setHistory] = useState<CommandHistory[]>([
    {
      cmd: 'jarvis status',
      output: '[JARVIS OS CORE] Status: ONLINE • Uptime: 99.98% • Microkernel zero-trust active.',
    },
  ]);
  const [logFilter, setLogFilter] = useState<string>('all');

  const terminalEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  const handleExecuteCommand = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = commandInput.trim();
    if (!raw) return;

    playTone(650, 'square');
    setCommandInput('');

    let output = '';
    const parts = raw.split(' ');
    const cmd = parts[0].toLowerCase();
    const arg = parts.slice(1).join(' ');

    if (cmd === 'help') {
      output = `Jarvis OS CLI Commands:\n  jarvis status        - Core system status & health\n  jarvis modules       - List active Layer 5 capability modules\n  jarvis memory        - Search agent memory nodes\n  jarvis plan <goal>   - Generate autonomous execution DAG\n  jarvis test          - Run zero-trust eBPF test suite\n  clear                - Clear terminal output`;
    } else if (cmd === 'status' || (cmd === 'jarvis' && parts[1] === 'status')) {
      output = `[CORE STATUS]\n- Kernel: Project Antigravity v4.2.0\n- Zero-Trust eBPF: ENABLED\n- Active Modules: ${modules.filter((m) => m.status === 'ACTIVE').length} / ${modules.length}\n- Memory Graph: ${memories.length} nodes loaded\n- Latency: 0.4ms average IPC bus`;
    } else if (cmd === 'modules' || (cmd === 'jarvis' && parts[1] === 'modules')) {
      output = modules
        .map((m) => `[${m.status}] ${m.name} (${m.category}) - ${m.memoryMb}MB RAM`)
        .join('\n');
    } else if (cmd === 'memory' || (cmd === 'jarvis' && parts[1] === 'memory')) {
      output = memories.map((m) => `• [${m.category}] ${m.title}`).join('\n');
    } else if (cmd === 'test' || (cmd === 'jarvis' && parts[1] === 'test')) {
      output = `[TEST SUITE]\n✔ Event Bus Router IPC (0.4ms)\n✔ Memory Graph Vector Lookup (2.1ms)\n✔ eBPF Syscall Filter (0.1ms)\n✔ Gemini 3.6 Flash Server Connection (OK)\nResult: ALL 4 TESTS PASSED GREEN.`;
    } else if (cmd === 'clear') {
      setHistory([]);
      return;
    } else {
      output = `Command not recognized: "${raw}". Type "help" for available commands.`;
    }

    setHistory((prev) => [...prev, { cmd: raw, output }]);
    addLog('INFO', 'JarvisCLI', `Executed terminal command: "${raw}"`);
  };

  const filteredLogs = logs.filter(
    (l) => logFilter === 'all' || l.level.toLowerCase() === logFilter.toLowerCase()
  );

  return (
    <div className="space-y-6">
      {/* Top Banner - Immersive UI Style */}
      <div className="bg-[#0c0e12] border border-[#1a1d23] rounded-lg p-5 flex flex-wrap items-center justify-between gap-4 shadow-xl">
        <div>
          <div className="flex items-center space-x-2 text-cyan-400 text-xs font-mono uppercase tracking-widest mb-1">
            <TerminalIcon className="w-4 h-4 text-cyan-400" />
            <span>Interactive Pseudo-Terminal & Event Bus Console</span>
          </div>
          <h2 className="text-xl font-bold text-[#e0e6ed] font-mono tracking-tight uppercase">
            Jarvis Terminal CLI & Microkernel Bus Logs
          </h2>
          <p className="text-[#94a3b8] text-xs mt-1 font-sans leading-relaxed">
            Execute direct shell commands or monitor real-time inter-module zero-trust IPC event stream.
          </p>
        </div>
      </div>

      {/* Main Grid: CLI on Left, Log Stream on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* CLI Terminal */}
        <div className="lg:col-span-7 bg-[#050608] border border-[#1a1d23] rounded-lg overflow-hidden shadow-2xl flex flex-col h-[520px]">
          <div className="bg-[#0c0e12] px-4 py-2 border-b border-[#1a1d23] flex items-center justify-between text-xs font-mono text-[#6b7280]">
            <span className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span className="ml-2 text-[#e0e6ed] font-bold">jarvis@antigravity-os:~</span>
            </span>
            <span className="text-[10px] uppercase tracking-wider">zsh / bash</span>
          </div>

          <div className="p-4 flex-1 overflow-y-auto font-mono text-xs space-y-4">
            <div className="text-[#6b7280]">
              Jarvis OS Shell v4.2 [Project Antigravity Core]<br />
              Type <span className="text-cyan-400">help</span> for list of available OS commands.
            </div>

            {history.map((item, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex items-center space-x-2 text-cyan-400">
                  <span className="text-emerald-400">jarvis@antigravity:~$</span>
                  <span>{item.cmd}</span>
                </div>
                <pre className="text-[#94a3b8] whitespace-pre-wrap pl-4 border-l-2 border-[#1a1d23]">
                  {item.output}
                </pre>
              </div>
            ))}
            <div ref={terminalEndRef} />
          </div>

          <form onSubmit={handleExecuteCommand} className="p-3 bg-[#0c0e12] border-t border-[#1a1d23] flex items-center space-x-2">
            <span className="text-emerald-400 font-mono text-xs font-bold pl-2">jarvis@antigravity:~$</span>
            <input
              type="text"
              value={commandInput}
              onChange={(e) => setCommandInput(e.target.value)}
              placeholder="Type command (e.g. jarvis status, test, modules, help)..."
              className="flex-1 bg-transparent text-[#e0e6ed] font-mono text-xs focus:outline-none placeholder-[#6b7280]"
            />
          </form>
        </div>

        {/* Real-time Event Bus Logs */}
        <div className="lg:col-span-5 bg-[#0c0e12] border border-[#1a1d23] rounded-lg p-5 shadow-2xl space-y-4 flex flex-col justify-between h-[520px]">
          <div className="space-y-3 flex-1 flex flex-col overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#1a1d23] pb-3">
              <h3 className="text-xs font-mono font-bold text-[#e0e6ed] uppercase flex items-center space-x-2 tracking-wider">
                <Zap className="w-4 h-4 text-emerald-400" />
                <span>Microkernel Event Bus Logs</span>
              </h3>

              <div className="flex space-x-1">
                {['all', 'info', 'success', 'security'].map((lvl) => (
                  <button
                    key={lvl}
                    onClick={() => {
                      playTone(600, 'sine');
                      setLogFilter(lvl);
                    }}
                    className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase transition-colors ${
                      logFilter === lvl
                        ? 'bg-[#12151c] text-cyan-400 border border-cyan-500/40'
                        : 'text-[#6b7280] hover:text-slate-200'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 pr-1 font-mono text-xs">
              {filteredLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-2.5 rounded bg-[#050608] border border-[#1a1d23] space-y-1 text-[11px]"
                >
                  <div className="flex items-center justify-between text-[#6b7280]">
                    <span className="flex items-center space-x-1.5">
                      <span
                        className={`px-1.5 py-0.2 rounded font-bold text-[9px] ${
                          log.level === 'SECURITY'
                            ? 'bg-[#0a0c10] text-indigo-400 border border-indigo-800'
                            : log.level === 'SUCCESS'
                            ? 'bg-[#0a0c10] text-emerald-400 border border-emerald-800'
                            : log.level === 'WARN'
                            ? 'bg-[#0a0c10] text-amber-400 border border-amber-800'
                            : 'bg-[#0a0c10] text-cyan-400 border border-cyan-800'
                        }`}
                      >
                        {log.level}
                      </span>
                      <span className="text-[#e0e6ed] font-bold">{log.source}</span>
                    </span>
                    <span>{log.timestamp}</span>
                  </div>
                  <p className="text-[#94a3b8] font-sans">{log.message}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-[#1a1d23] text-[10px] font-mono text-[#6b7280] flex justify-between uppercase tracking-wider">
            <span>Buffer capacity: 100 logs</span>
            <span>ZeroMQ IPC Router: ACTIVE</span>
          </div>
        </div>
      </div>
    </div>
  );
};
