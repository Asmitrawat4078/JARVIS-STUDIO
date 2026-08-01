import React, { useState } from 'react';
import { ModuleItem, ModuleCategory } from '../types';
import { Boxes, Power, CheckCircle2, Shield, Code, Cpu, Plus, Sparkles, AlertCircle } from 'lucide-react';

interface ModuleHubProps {
  modules: ModuleItem[];
  setModules: React.Dispatch<React.SetStateAction<ModuleItem[]>>;
  playTone: (freq?: number, type?: OscillatorType) => void;
  addLog: (level: 'INFO' | 'SUCCESS' | 'WARN' | 'ERROR' | 'SECURITY', source: string, msg: string) => void;
}

export const ModuleHub: React.FC<ModuleHubProps> = ({
  modules,
  setModules,
  playTone,
  addLog,
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [selectedModule, setSelectedModule] = useState<ModuleItem | null>(modules[0] || null);

  const toggleModuleStatus = (id: string) => {
    playTone(750, 'square');
    setModules((prev) =>
      prev.map((m) => {
        if (m.id === id) {
          const nextStatus = m.status === 'ACTIVE' ? 'DISABLED' : 'ACTIVE';
          addLog('INFO', 'ToolOrchestrator', `Module ${m.name} status updated to ${nextStatus}`);
          return { ...m, status: nextStatus };
        }
        return m;
      })
    );
  };

  const handleInstallPlugin = () => {
    playTone(900, 'sine');
    const name = prompt('Enter custom plugin name:', 'Quantum Optimizer v1.0');
    if (!name) return;

    const newModule: ModuleItem = {
      id: `mod_${Date.now()}`,
      name,
      category: 'PLUGIN',
      version: '1.0.0',
      status: 'ACTIVE',
      memoryMb: 128,
      callsCount: 1,
      description: 'Dynamic user-installed capability module loaded into Layer 5 Orchestrator.',
      author: 'User Engineer',
      permissions: ['custom_ipc'],
      capabilities: ['Dynamic Execution', 'ZeroMQ IPC'],
      codeSample: `export async function executePluginTask() {\n  return "Plugin executed";\n}`,
    };

    setModules((prev) => [...prev, newModule]);
    setSelectedModule(newModule);
    addLog('SUCCESS', 'ToolOrchestrator', `Hot-loaded custom module "${name}" into Layer 5.`);
  };

  const filteredModules = modules.filter((m) =>
    activeCategory === 'all' ? true : m.category === activeCategory
  );

  return (
    <div className="space-y-6">
      {/* Top Banner - Immersive UI Style */}
      <div className="bg-[#0c0e12] border border-[#1a1d23] rounded-lg p-5 flex flex-wrap items-center justify-between gap-4 shadow-xl">
        <div>
          <div className="flex items-center space-x-2 text-cyan-400 text-xs font-mono uppercase tracking-widest mb-1">
            <Boxes className="w-4 h-4 text-cyan-400" />
            <span>Layer 5 Modular Capability Router</span>
          </div>
          <h2 className="text-xl font-bold text-[#e0e6ed] font-mono tracking-tight uppercase">
            Dynamic Module & Plugin Hub
          </h2>
          <p className="text-[#94a3b8] text-xs mt-1 font-sans leading-relaxed">
            Hot-swappable plugins and specialized tool capabilities. Disabling a module removes it from the Cognitive Planner DAG without affecting Core Kernel state.
          </p>
        </div>

        <button
          onClick={handleInstallPlugin}
          id="btn-install-plugin"
          className="flex items-center space-x-2 px-4 py-2 bg-cyan-400 hover:bg-cyan-300 text-black font-bold rounded text-xs font-mono uppercase tracking-wider transition-colors shadow-[0_0_10px_rgba(34,211,238,0.4)]"
        >
          <Plus className="w-4 h-4" />
          <span>Hot-Load Custom Plugin</span>
        </button>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-1 no-scrollbar">
        {['all', 'PERCEPTION', 'ACTION', 'ENGINEERING', 'INTELLIGENCE', 'INFRASTRUCTURE', 'PLUGIN'].map((cat) => (
          <button
            key={cat}
            onClick={() => {
              playTone(550, 'sine');
              setActiveCategory(cat);
            }}
            className={`px-3 py-1.5 rounded text-[10px] font-mono whitespace-nowrap transition-colors uppercase ${
              activeCategory === cat
                ? 'bg-[#12151c] text-cyan-400 border-l-2 border-cyan-400 border-t border-r border-b border-[#1a1d23] font-bold'
                : 'text-[#94a3b8] hover:text-white bg-[#0a0c10] border border-[#1a1d23]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid: Module List & Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Module Cards Grid */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filteredModules.map((mod) => {
            const isSelected = selectedModule?.id === mod.id;
            const isActive = mod.status === 'ACTIVE';

            return (
              <div
                key={mod.id}
                id={`module-item-${mod.id}`}
                onClick={() => {
                  playTone(600, 'sine');
                  setSelectedModule(mod);
                }}
                className={`p-4 rounded border transition-all cursor-pointer space-y-3 flex flex-col justify-between ${
                  isSelected
                    ? 'bg-[#12151c] border-l-2 border-cyan-400 border-t border-r border-b border-[#1a1d23] shadow-[0_0_15px_rgba(34,211,238,0.15)]'
                    : 'bg-[#0a0c10] border border-[#1a1d23] hover:border-cyan-500/40 hover:bg-[#0c0e12]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-[#050608] text-[#94a3b8] border border-[#1a1d23] uppercase">
                      {mod.category}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleModuleStatus(mod.id);
                      }}
                      className={`p-1 rounded border text-xs font-mono transition-colors ${
                        isActive
                          ? 'bg-[#050608] text-emerald-400 border-emerald-800'
                          : 'bg-[#050608] text-[#6b7280] border-[#1a1d23] hover:text-white'
                      }`}
                      title={isActive ? 'Disable Module' : 'Enable Module'}
                    >
                      <Power className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <h3 className="text-xs font-bold font-mono text-[#e0e6ed] uppercase tracking-wider">{mod.name}</h3>
                  <p className="text-xs text-[#94a3b8] font-sans mt-1 line-clamp-2">{mod.description}</p>
                </div>

                <div className="pt-2 border-t border-[#1a1d23] flex items-center justify-between text-[10px] font-mono text-[#6b7280]">
                  <span>RAM: {mod.memoryMb}MB</span>
                  <span>Calls: {mod.callsCount}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Selected Module Detail Panel */}
        {selectedModule && (
          <div className="lg:col-span-5 bg-[#0c0e12] border border-[#1a1d23] rounded-lg p-6 shadow-2xl space-y-6">
            <div className="border-b border-[#1a1d23] pb-4 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest">
                  Module Interface Specification
                </span>
                <h3 className="text-lg font-bold font-mono text-[#e0e6ed] uppercase mt-1">
                  {selectedModule.name}
                </h3>
              </div>

              <span
                className={`text-[10px] font-mono px-2.5 py-1 rounded border font-bold uppercase ${
                  selectedModule.status === 'ACTIVE'
                    ? 'bg-[#050608] text-emerald-400 border-emerald-800'
                    : 'bg-[#050608] text-rose-400 border-rose-800'
                }`}
              >
                {selectedModule.status}
              </span>
            </div>

            <p className="text-xs text-[#94a3b8] font-sans leading-relaxed">
              {selectedModule.description}
            </p>

            {/* Permissions */}
            <div>
              <h4 className="text-[10px] font-mono text-[#6b7280] uppercase tracking-wider mb-2 flex items-center space-x-1.5">
                <Shield className="w-4 h-4 text-emerald-400" />
                <span>Granted System Permissions</span>
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {selectedModule.permissions.map((perm) => (
                  <span
                    key={perm}
                    className="text-xs font-mono px-2.5 py-1 rounded bg-[#050608] text-emerald-400 border border-[#1a1d23]"
                  >
                    {perm}
                  </span>
                ))}
              </div>
            </div>

            {/* Capabilities */}
            <div>
              <h4 className="text-[10px] font-mono text-[#6b7280] uppercase tracking-wider mb-2 flex items-center space-x-1.5">
                <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                <span>Capabilities & Methods</span>
              </h4>
              <ul className="space-y-1">
                {selectedModule.capabilities.map((cap) => (
                  <li key={cap} className="text-xs font-mono text-[#94a3b8] flex items-center space-x-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                    <span>{cap}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Code Interface Sample */}
            {selectedModule.codeSample && (
              <div>
                <h4 className="text-[10px] font-mono text-[#6b7280] uppercase tracking-wider mb-2 flex items-center space-x-1.5">
                  <Code className="w-4 h-4 text-indigo-400" />
                  <span>Interface Export Code</span>
                </h4>
                <pre className="text-xs font-mono text-cyan-400 bg-[#050608] p-3 rounded border border-[#1a1d23] overflow-x-auto">
                  <code>{selectedModule.codeSample}</code>
                </pre>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
