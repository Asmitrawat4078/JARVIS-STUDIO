import React, { useState } from 'react';
import { MemoryNode, MemoryCategory } from '../types';
import { Database, Search, Plus, Trash2, Edit3, Shield, Brain, Sparkles, Check, Tag } from 'lucide-react';

interface MemoryInspectorProps {
  memories: MemoryNode[];
  setMemories: React.Dispatch<React.SetStateAction<MemoryNode[]>>;
  playTone: (freq?: number, type?: OscillatorType) => void;
  addLog: (level: 'INFO' | 'SUCCESS' | 'WARN' | 'ERROR' | 'SECURITY', source: string, msg: string) => void;
}

export const MemoryInspector: React.FC<MemoryInspectorProps> = ({
  memories,
  setMemories,
  playTone,
  addLog,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [showAddModal, setShowAddModal] = useState(false);

  // New Memory Form state
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newCategory, setNewCategory] = useState<MemoryCategory>('short_term');
  const [newTags, setNewTags] = useState('architecture, core');

  // Persona Settings state
  const [temperament, setTemperament] = useState('Senior Architect & Chief AI');
  const [autonomyLevel, setAutonomyLevel] = useState(4);
  const [zeroTrustActive, setZeroTrustActive] = useState(true);

  const filteredMemories = memories.filter((m) => {
    const matchesCategory = activeCategory === 'all' || m.category === activeCategory;
    const matchesSearch =
      m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const handleAddMemory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;

    playTone(800, 'sine');
    const node: MemoryNode = {
      id: `mem_${Date.now()}`,
      category: newCategory,
      title: newTitle.trim(),
      content: newContent.trim(),
      tags: newTags.split(',').map((t) => t.trim()),
      confidence: 0.98,
      accessCount: 1,
      updatedAt: new Date().toISOString(),
    };

    setMemories((prev) => [node, ...prev]);
    setShowAddModal(false);
    setNewTitle('');
    setNewContent('');
    addLog('INFO', 'MemoryEngine', `Ingested new knowledge graph node "${node.title}"`);
  };

  const handleDeleteMemory = (id: string) => {
    playTone(400, 'sawtooth');
    setMemories((prev) => prev.filter((m) => m.id !== id));
    addLog('WARN', 'MemoryEngine', `Purged memory node ID ${id}`);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner - Immersive UI Style */}
      <div className="bg-[#0c0e12] border border-[#1a1d23] rounded-lg p-5 flex flex-wrap items-center justify-between gap-4 shadow-xl">
        <div>
          <div className="flex items-center space-x-2 text-cyan-400 text-xs font-mono uppercase tracking-widest mb-1">
            <Database className="w-4 h-4 text-cyan-400" />
            <span>Layer 2 Memory System & Context Graph</span>
          </div>
          <h2 className="text-xl font-bold text-[#e0e6ed] font-mono tracking-tight uppercase">
            Agent Vector Buffer & Knowledge Graph
          </h2>
          <p className="text-[#94a3b8] text-xs mt-1 font-sans leading-relaxed">
            Inspecting short-term working context, semantic vector embeddings, and persistent long-term system directives.
          </p>
        </div>

        <button
          onClick={() => {
            playTone(650, 'sine');
            setShowAddModal(true);
          }}
          id="btn-add-memory"
          className="flex items-center space-x-2 px-4 py-2 bg-cyan-400 hover:bg-cyan-300 text-black font-bold rounded text-xs font-mono uppercase tracking-wider transition-colors shadow-[0_0_10px_rgba(34,211,238,0.4)]"
        >
          <Plus className="w-4 h-4" />
          <span>Ingest Memory Node</span>
        </button>
      </div>

      {/* Main Grid: Memory Explorer & Persona Configurator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Memory Explorer */}
        <div className="lg:col-span-8 space-y-4">
          {/* Filters & Search */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-[#0c0e12] border border-[#1a1d23] p-3 rounded-lg">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#6b7280]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search vector nodes or tags..."
                className="w-full bg-[#050608] text-[#e0e6ed] pl-9 pr-3 py-1.5 rounded border border-[#1a1d23] font-mono text-xs focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div className="flex items-center space-x-1 overflow-x-auto no-scrollbar">
              {['all', 'short_term', 'long_term', 'vector_embedding', 'persona'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    playTone(550, 'sine');
                    setActiveCategory(cat);
                  }}
                  className={`px-3 py-1.5 rounded text-[10px] font-mono whitespace-nowrap transition-colors uppercase ${
                    activeCategory === cat
                      ? 'bg-[#12151c] text-cyan-400 border-l-2 border-cyan-400 border-t border-r border-b border-[#1a1d23] font-bold'
                      : 'text-[#94a3b8] hover:text-white hover:bg-[#0a0c10]'
                  }`}
                >
                  {cat.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          {/* Memory Nodes List */}
          <div className="space-y-3">
            {filteredMemories.map((mem) => (
              <div
                key={mem.id}
                id={`mem-node-${mem.id}`}
                className="p-4 rounded bg-[#0c0e12] border border-[#1a1d23] hover:border-cyan-500/40 transition-all space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span
                      className={`text-[9px] font-mono px-2 py-0.5 rounded border uppercase font-bold ${
                        mem.category === 'persona'
                          ? 'bg-[#050608] text-indigo-400 border-indigo-800'
                          : mem.category === 'long_term'
                          ? 'bg-[#050608] text-emerald-400 border-emerald-800'
                          : 'bg-[#050608] text-cyan-400 border-cyan-800'
                      }`}
                    >
                      {mem.category.replace('_', ' ')}
                    </span>
                    <h3 className="text-xs font-bold font-mono text-[#e0e6ed] uppercase tracking-wide">{mem.title}</h3>
                  </div>

                  <div className="flex items-center space-x-2 text-[10px] font-mono text-[#6b7280]">
                    <span>Conf: {(mem.confidence * 100).toFixed(0)}%</span>
                    <button
                      onClick={() => handleDeleteMemory(mem.id)}
                      className="text-[#6b7280] hover:text-rose-400 p-1 transition-colors"
                      title="Purge Node"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <p className="text-xs text-[#94a3b8] font-sans leading-relaxed">{mem.content}</p>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#1a1d23] text-[10px] font-mono text-[#6b7280]">
                  <div className="flex items-center space-x-1.5">
                    <Tag className="w-3 h-3 text-cyan-400" />
                    {mem.tags.map((tag) => (
                      <span key={tag} className="px-2 py-0.5 rounded bg-[#050608] text-[#94a3b8] border border-[#1a1d23]">
                        #{tag}
                      </span>
                    ))}
                  </div>

                  <span>Accessed: {mem.accessCount} times</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Persona & System Prompt Configurator */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-[#0c0e12] border border-[#1a1d23] rounded-lg p-5 shadow-2xl space-y-5">
            <div className="flex items-center space-x-2 text-cyan-400 text-xs font-mono font-bold uppercase tracking-widest">
              <Brain className="w-4 h-4 text-cyan-400" />
              <span>Persona & System Directives</span>
            </div>

            {/* Temperament Selector */}
            <div className="space-y-2">
              <label className="text-[10px] font-mono text-[#6b7280] uppercase tracking-wider block font-semibold">
                Jarvis Temperament Persona:
              </label>
              <select
                value={temperament}
                onChange={(e) => {
                  playTone(600, 'sine');
                  setTemperament(e.target.value);
                  addLog('INFO', 'PersonaConfig', `Updated Temperament to ${e.target.value}`);
                }}
                className="w-full bg-[#050608] text-cyan-400 p-2.5 rounded border border-[#1a1d23] font-mono text-xs focus:outline-none focus:border-cyan-400"
              >
                <option value="Senior Architect & Chief AI">Senior Architect & Chief AI (Default)</option>
                <option value="Aggressive Security Auditor">Aggressive Security Auditor</option>
                <option value="Minimalist Microkernel Engineer">Minimalist Microkernel Engineer</option>
                <option value="Research & Analytics Specialist">Research & Analytics Specialist</option>
              </select>
            </div>

            {/* Autonomy Level Slider */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-[#6b7280] uppercase tracking-wider text-[10px] font-semibold">Autonomy Level:</span>
                <span className="text-cyan-400 font-bold">Level {autonomyLevel} / 5</span>
              </div>
              <input
                type="range"
                min={1}
                max={5}
                value={autonomyLevel}
                onChange={(e) => {
                  playTone(700, 'sine');
                  setAutonomyLevel(parseInt(e.target.value, 10));
                }}
                className="w-full accent-cyan-400 bg-[#050608] rounded cursor-pointer"
              />
              <p className="text-[11px] text-[#94a3b8] font-sans">
                {autonomyLevel === 5
                  ? 'Level 5: Fully autonomous multi-step tool execution.'
                  : autonomyLevel >= 3
                  ? 'Level 3-4: Autonomous planning with human verification safeguards.'
                  : 'Level 1-2: Strictly supervised execution.'}
              </p>
            </div>

            {/* Zero-Trust Security Policy Toggle */}
            <div className="p-3 bg-[#050608] rounded border border-[#1a1d23] flex items-center justify-between">
              <div>
                <div className="text-xs font-mono font-bold text-[#e0e6ed] uppercase">Zero-Trust Guard</div>
                <div className="text-[10px] text-[#6b7280] font-mono">eBPF Syscall Filter</div>
              </div>

              <button
                onClick={() => {
                  playTone(850, 'sine');
                  setZeroTrustActive(!zeroTrustActive);
                }}
                className={`px-3 py-1 rounded text-xs font-mono font-bold transition-colors ${
                  zeroTrustActive
                    ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-800'
                    : 'bg-rose-950/80 text-rose-400 border border-rose-800'
                }`}
              >
                {zeroTrustActive ? 'ACTIVE' : 'DISABLED'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Ingest Memory Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-[#050608]/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0c0e12] border border-[#1a1d23] rounded-lg p-6 w-full max-w-lg space-y-4 shadow-2xl">
            <h3 className="text-sm font-bold font-mono text-[#e0e6ed] uppercase tracking-wider flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <span>Ingest Knowledge Graph Node</span>
            </h3>

            <form onSubmit={handleAddMemory} className="space-y-4 font-mono text-xs">
              <div>
                <label className="text-[#6b7280] uppercase tracking-wider block mb-1 text-[10px]">Title:</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. System Security Directive v5"
                  className="w-full bg-[#050608] text-[#e0e6ed] p-2.5 rounded border border-[#1a1d23] focus:outline-none focus:border-cyan-400"
                  required
                />
              </div>

              <div>
                <label className="text-[#6b7280] uppercase tracking-wider block mb-1 text-[10px]">Category:</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as MemoryCategory)}
                  className="w-full bg-[#050608] text-cyan-400 p-2.5 rounded border border-[#1a1d23] focus:outline-none focus:border-cyan-400"
                >
                  <option value="short_term">Short-Term Working Memory</option>
                  <option value="long_term">Long-Term Knowledge Graph</option>
                  <option value="vector_embedding">Semantic Vector Embedding</option>
                  <option value="persona">Persona System Directive</option>
                </select>
              </div>

              <div>
                <label className="text-[#6b7280] uppercase tracking-wider block mb-1 text-[10px]">Content / Knowledge Payload:</label>
                <textarea
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  placeholder="Enter detailed memory payload..."
                  className="w-full h-28 bg-[#050608] text-[#e0e6ed] p-2.5 rounded border border-[#1a1d23] focus:outline-none focus:border-cyan-400 resize-none font-sans"
                  required
                />
              </div>

              <div>
                <label className="text-[#6b7280] uppercase tracking-wider block mb-1 text-[10px]">Tags (comma separated):</label>
                <input
                  type="text"
                  value={newTags}
                  onChange={(e) => setNewTags(e.target.value)}
                  placeholder="architecture, microkernel, security"
                  className="w-full bg-[#050608] text-[#e0e6ed] p-2.5 rounded border border-[#1a1d23] focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-[#050608] text-[#6b7280] rounded border border-[#1a1d23] hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-cyan-400 hover:bg-cyan-300 text-black font-bold rounded shadow-lg uppercase tracking-wider text-xs"
                >
                  Ingest Memory Node
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
