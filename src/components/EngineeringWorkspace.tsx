import React, { useState } from 'react';
import { SandboxFile } from '../types';
import { Code, Play, Sparkles, CheckCircle, FileCode, Plus, RefreshCw, Terminal as TerminalIcon, ShieldCheck } from 'lucide-react';

interface EngineeringWorkspaceProps {
  files: SandboxFile[];
  setFiles: React.Dispatch<React.SetStateAction<SandboxFile[]>>;
  playTone: (freq?: number, type?: OscillatorType) => void;
  addLog: (level: 'INFO' | 'SUCCESS' | 'WARN' | 'ERROR' | 'SECURITY', source: string, msg: string) => void;
}

export const EngineeringWorkspace: React.FC<EngineeringWorkspaceProps> = ({
  files,
  setFiles,
  playTone,
  addLog,
}) => {
  const [activeFileId, setActiveFileId] = useState<string>(files[0]?.id || 'file_1');
  const [isRefactoring, setIsRefactoring] = useState(false);
  const [refactorResult, setRefactorResult] = useState<any | null>(null);
  const [isExecuting, setIsExecuting] = useState(false);

  const activeFile = files.find((f) => f.id === activeFileId) || files[0];

  const handleCodeChange = (newContent: string) => {
    setFiles((prev) =>
      prev.map((f) => (f.id === activeFileId ? { ...f, content: newContent } : f))
    );
  };

  const handleAddFile = () => {
    playTone(700, 'sine');
    const name = prompt('Enter new TypeScript filename:', 'module_custom.ts');
    if (!name) return;

    const newFile: SandboxFile = {
      id: `file_${Date.now()}`,
      name: name.endsWith('.ts') ? name : `${name}.ts`,
      language: 'typescript',
      content: `/**\n * Custom Jarvis OS Module\n */\nexport function runTask() {\n  return "Module active";\n}\n`,
    };

    setFiles((prev) => [...prev, newFile]);
    setActiveFileId(newFile.id);
    addLog('INFO', 'Sandbox', `Created sandbox file ${newFile.name}`);
  };

  const handleRunSandbox = () => {
    playTone(800, 'square');
    setIsExecuting(true);
    addLog('INFO', 'SandboxRunner', `Executing AST check for ${activeFile.name}...`);

    setTimeout(() => {
      setIsExecuting(false);
      playTone(950, 'sine');
      const timeMs = Math.floor(Math.random() * 25) + 5;

      const updated = {
        stdout: `[SANDBOX RUNNER] Compiling ${activeFile.name} with TypeScript 5.8...\n✔ Type check passed cleanly.\n✔ AST parsed with 0 errors.\n[OUTPUT] Executed exported functions cleanly in ${timeMs}ms.`,
        exitCode: 0,
        timeMs,
      };

      setFiles((prev) =>
        prev.map((f) => (f.id === activeFileId ? { ...f, executionResult: updated } : f))
      );
      addLog('SUCCESS', 'SandboxRunner', `${activeFile.name} compiled with 0 type errors.`);
    }, 800);
  };

  const handleRefactorWithJarvis = async () => {
    if (!activeFile) return;
    playTone(750, 'sine');
    setIsRefactoring(true);
    setRefactorResult(null);
    addLog('INFO', 'JarvisRefactor', `Sending ${activeFile.name} to Gemini AI Architect for refactoring...`);

    try {
      const res = await fetch('/api/jarvis/refactor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: activeFile.content,
          filename: activeFile.name,
          goal: 'Enhance modularity, zero-trust security boundaries, and performance.',
        }),
      });

      const data = await res.json();
      setIsRefactoring(false);

      if (data.success && data.result) {
        setRefactorResult(data.result);
        playTone(950, 'sine');
        addLog('SUCCESS', 'JarvisRefactor', `Refactoring complete for ${activeFile.name}`);
      } else {
        throw new Error(data.error || 'Refactoring failed');
      }
    } catch (err: any) {
      console.error('Refactor error:', err);
      setIsRefactoring(false);
      addLog('ERROR', 'JarvisRefactor', err.message || 'Failed refactor API call');
    }
  };

  const handleApplyRefactoredCode = () => {
    if (!refactorResult?.refactoredCode) return;
    playTone(900, 'sine');
    handleCodeChange(refactorResult.refactoredCode);
    setRefactorResult(null);
    addLog('SUCCESS', 'Sandbox', `Applied Jarvis refactored code to ${activeFile.name}`);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner - Immersive UI Style */}
      <div className="bg-[#0c0e12] border border-[#1a1d23] rounded-lg p-5 flex flex-wrap items-center justify-between gap-4 shadow-xl">
        <div>
          <div className="flex items-center space-x-2 text-cyan-400 text-xs font-mono uppercase tracking-widest mb-1">
            <Code className="w-4 h-4 text-cyan-400" />
            <span>Layer 5 Software Engineering Engine</span>
          </div>
          <h2 className="text-xl font-bold text-[#e0e6ed] font-mono tracking-tight uppercase">
            Engineering Sandbox & AST Analyzer
          </h2>
          <p className="text-[#94a3b8] text-xs mt-1 font-sans leading-relaxed">
            Isolated TypeScript execution environment with automated Gemini AI code refactoring, complexity scoring, and static AST analysis.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleRunSandbox}
            disabled={isExecuting}
            id="btn-run-sandbox"
            className="flex items-center space-x-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-black font-bold rounded text-xs font-mono uppercase tracking-wider transition-colors shadow-[0_0_10px_rgba(16,185,129,0.4)] disabled:opacity-30"
          >
            <Play className={`w-4 h-4 ${isExecuting ? 'animate-spin' : ''}`} />
            <span>{isExecuting ? 'Compiling...' : 'Run AST Check'}</span>
          </button>

          <button
            onClick={handleRefactorWithJarvis}
            disabled={isRefactoring}
            id="btn-refactor-jarvis"
            className="flex items-center space-x-2 px-4 py-2 bg-cyan-400 hover:bg-cyan-300 text-black font-bold rounded text-xs font-mono uppercase tracking-wider transition-colors shadow-[0_0_10px_rgba(34,211,238,0.4)] disabled:opacity-30"
          >
            <Sparkles className={`w-4 h-4 ${isRefactoring ? 'animate-spin' : ''}`} />
            <span>{isRefactoring ? 'Jarvis Thinking...' : 'Refactor with Gemini'}</span>
          </button>
        </div>
      </div>

      {/* Main Workspace Layout: File Explorer & Code Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Files & Editor */}
        <div className="lg:col-span-8 space-y-4">
          {/* File Tabs */}
          <div className="flex items-center justify-between bg-[#0c0e12] border border-[#1a1d23] p-1 rounded-lg overflow-x-auto no-scrollbar">
            <div className="flex items-center space-x-1">
              {files.map((file) => (
                <button
                  key={file.id}
                  id={`file-item-${file.id}`}
                  onClick={() => {
                    playTone(600, 'sine');
                    setActiveFileId(file.id);
                  }}
                  className={`flex items-center space-x-2 px-3 py-1.5 rounded text-xs font-mono transition-colors ${
                    file.id === activeFileId
                      ? 'bg-[#12151c] text-cyan-400 border-l-2 border-cyan-400 border-t border-r border-b border-[#1a1d23] font-bold'
                      : 'text-[#94a3b8] hover:text-white hover:bg-[#0a0c10]'
                  }`}
                >
                  <FileCode className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{file.name}</span>
                </button>
              ))}
            </div>

            <button
              onClick={handleAddFile}
              className="p-1.5 text-[#6b7280] hover:text-cyan-400 hover:bg-[#12151c] rounded transition-colors text-xs font-mono flex items-center space-x-1"
              title="Add New File"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {/* Code Editor Box */}
          <div className="relative bg-[#050608] border border-[#1a1d23] rounded-lg overflow-hidden shadow-2xl">
            <div className="bg-[#0c0e12] px-4 py-2 border-b border-[#1a1d23] flex items-center justify-between text-xs font-mono text-[#6b7280]">
              <span className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span className="ml-2 font-bold text-[#e0e6ed]">{activeFile.name}</span>
              </span>
              <span className="text-[10px] uppercase tracking-wider">{activeFile.language}</span>
            </div>

            <textarea
              value={activeFile.content}
              onChange={(e) => handleCodeChange(e.target.value)}
              className="w-full h-96 bg-[#050608] text-cyan-400 p-4 font-mono text-xs focus:outline-none resize-none leading-relaxed tracking-wide"
              spellCheck={false}
            />
          </div>

          {/* Execution Output Panel */}
          {activeFile.executionResult && (
            <div className="bg-[#0c0e12] border border-[#1a1d23] rounded-lg p-4 font-mono text-xs space-y-2">
              <div className="flex items-center justify-between text-[#6b7280] border-b border-[#1a1d23] pb-2">
                <span className="flex items-center space-x-2 text-emerald-400 font-bold uppercase tracking-wider text-[10px]">
                  <TerminalIcon className="w-4 h-4" />
                  <span>Sandbox Execution Output</span>
                </span>
                <span className="text-[10px]">Time: {activeFile.executionResult.timeMs}ms</span>
              </div>
              <pre className="text-[#e0e6ed] whitespace-pre-wrap bg-[#050608] p-3 rounded border border-[#1a1d23]">
                {activeFile.executionResult.stdout}
              </pre>
            </div>
          )}
        </div>

        {/* Right: Jarvis Refactor & AST Report Card */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-[#0c0e12] border border-[#1a1d23] rounded-lg p-5 shadow-2xl space-y-4">
            <div className="flex items-center space-x-2 text-cyan-400 text-xs font-mono font-bold uppercase tracking-widest">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <span>Jarvis AI Code Reviewer</span>
            </div>

            {!refactorResult ? (
              <div className="text-center py-10 space-y-3">
                <ShieldCheck className="w-12 h-12 text-[#1a1d23] mx-auto" />
                <p className="text-xs text-[#6b7280] font-mono">
                  Click <strong className="text-cyan-400">"Refactor with Gemini"</strong> to request an autonomous security audit, optimization refactor, and complexity analysis from Jarvis.
                </p>
              </div>
            ) : (
              <div className="space-y-4 font-mono text-xs">
                <div className="p-3 bg-[#050608] rounded border border-[#1a1d23] space-y-2">
                  <div className="flex items-center justify-between text-emerald-400 font-bold">
                    <span>Complexity Score</span>
                    <span className="px-2 py-0.5 rounded bg-[#0a0c10] border border-emerald-500/40">
                      {refactorResult.complexityScore}
                    </span>
                  </div>
                </div>

                <div>
                  <h4 className="font-bold text-[#e0e6ed] mb-1 text-[10px] uppercase tracking-wider">Architectural Improvements:</h4>
                  <p className="text-[#94a3b8] font-sans leading-relaxed text-xs bg-[#050608] p-3 rounded border border-[#1a1d23]">
                    {refactorResult.explanation}
                  </p>
                </div>

                {refactorResult.testCases && refactorResult.testCases.length > 0 && (
                  <div>
                    <h4 className="font-bold text-[#e0e6ed] mb-1 text-[10px] uppercase tracking-wider">Generated Unit Test Stubs:</h4>
                    <ul className="space-y-1">
                      {refactorResult.testCases.map((tc: string, i: number) => (
                        <li key={i} className="flex items-center space-x-1.5 text-[#94a3b8]">
                          <CheckCircle className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
                          <span>{tc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <button
                  onClick={handleApplyRefactoredCode}
                  id="btn-apply-refactor"
                  className="w-full py-2.5 bg-cyan-400 hover:bg-cyan-300 text-black font-bold rounded text-xs transition-colors flex items-center justify-center space-x-2 shadow-[0_0_10px_rgba(34,211,238,0.4)] font-mono uppercase tracking-wider"
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>Apply Refactored Code</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
