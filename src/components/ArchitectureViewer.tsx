import React, { useState } from 'react';
import { ArchitectureLayer } from '../types';
import { Layers, CheckCircle2, Shield, Activity, ArrowRight, Cpu, Code2, RefreshCw } from 'lucide-react';

interface ArchitectureViewerProps {
  layers: ArchitectureLayer[];
  playTone: (freq?: number, type?: OscillatorType) => void;
  addLog: (level: 'INFO' | 'SUCCESS' | 'WARN' | 'ERROR' | 'SECURITY', source: string, msg: string) => void;
}

export const ArchitectureViewer: React.FC<ArchitectureViewerProps> = ({
  layers,
  playTone,
  addLog,
}) => {
  const [selectedLayerKey, setSelectedLayerKey] = useState<string>(layers[0].key);
  const [testingLayer, setTestingLayer] = useState<string | null>(null);

  const selectedLayer = layers.find((l) => l.key === selectedLayerKey) || layers[0];

  const handleTestLayer = (layer: ArchitectureLayer) => {
    playTone(700, 'square');
    setTestingLayer(layer.key);
    addLog('INFO', 'ArchInspector', `Initiating eBPF self-diagnostic test on ${layer.title}...`);

    setTimeout(() => {
      setTestingLayer(null);
      playTone(900, 'sine');
      addLog('SUCCESS', 'ArchInspector', `${layer.title} passed zero-trust interface & latency checks.`);
    }, 1200);
  };

  return (
    <div className="space-y-6">
      {/* Top Description Banner - Immersive UI Style */}
      <div className="bg-[#0c0e12] border border-[#1a1d23] rounded-lg p-5 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-cyan-400 text-xs font-mono uppercase tracking-widest mb-1">
              <Layers className="w-4 h-4 text-cyan-400" />
              <span>Layered AI Operating System Hierarchy</span>
            </div>
            <h2 className="text-xl font-bold text-[#e0e6ed] font-mono tracking-tight uppercase">
              Project Antigravity Core Architecture
            </h2>
            <p className="text-[#94a3b8] text-xs mt-1 max-w-3xl font-sans leading-relaxed">
              Strictly decoupled 5-Layer stack. The Core Kernel is isolated from module implementations, guaranteeing zero monolithic debt, microkernel event routing, and hot-swappable AI capabilities.
            </p>
          </div>

          <div className="flex items-center space-x-4 bg-[#0a0c10] p-3 rounded border border-[#1a1d23]">
            <div className="text-right font-mono">
              <div className="text-[10px] text-[#6b7280] uppercase tracking-widest">Subcomponents</div>
              <div className="text-sm font-bold text-cyan-400">20 / 20 ONLINE</div>
            </div>
            <div className="h-8 w-px bg-[#1a1d23]" />
            <div className="text-right font-mono">
              <div className="text-[10px] text-[#6b7280] uppercase tracking-widest">Isolation Policy</div>
              <div className="text-xs font-bold text-emerald-400">STRICT ZERO-TRUST</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Visual Stack on Left, Detail Inspector on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Visual Stack Cards */}
        <div className="lg:col-span-6 space-y-3">
          <h3 className="text-[10px] font-mono text-[#6b7280] uppercase tracking-widest mb-2 flex items-center justify-between">
            <span>System Stack Hierarchy</span>
            <span className="text-cyan-400">5 LAYERS DECOUPLED</span>
          </h3>

          {layers.map((layer) => {
            const isSelected = selectedLayerKey === layer.key;
            return (
              <div
                key={layer.key}
                id={`arch-layer-${layer.key}`}
                onClick={() => {
                  playTone(550, 'sine');
                  setSelectedLayerKey(layer.key);
                }}
                className={`group relative p-4 rounded-r rounded-l-none border-t border-r border-b transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#12151c] border-l-2 border-cyan-400 border-[#1a1d23] shadow-[0_0_15px_rgba(34,211,238,0.15)]'
                    : 'bg-[#0a0c10] border-l-2 border-emerald-500/50 border-[#1a1d23] opacity-80 hover:opacity-100 hover:bg-[#0c0e12]'
                }`}
              >
                <div className="flex items-center justify-between pl-1">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-bold font-mono text-[#e0e6ed] uppercase tracking-wider">{layer.title}</span>
                      <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-[#050608] text-emerald-400 border border-[#1a1d23]">
                        {layer.status}
                      </span>
                    </div>
                    <div className="text-[11px] font-mono text-cyan-400">{layer.subtitle}</div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] font-mono text-[#6b7280] hidden sm:inline">
                      {layer.subcomponents.length} Components
                    </span>
                    <ArrowRight
                      className={`w-4 h-4 transition-transform ${
                        isSelected ? 'text-cyan-400 translate-x-1' : 'text-[#6b7280]'
                      }`}
                    />
                  </div>
                </div>

                {/* Subcomponent quick pill preview */}
                <div className="mt-3 pl-1 flex flex-wrap gap-1.5">
                  {layer.subcomponents.map((sub) => (
                    <span
                      key={sub.name}
                      className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#050608] text-[#94a3b8] border border-[#1a1d23]"
                    >
                      {sub.name}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Selected Layer Detailed Inspector Drawer */}
        <div className="lg:col-span-6 bg-[#0c0e12] border border-[#1a1d23] rounded-lg p-6 shadow-2xl flex flex-col justify-between">
          <div className="space-y-6">
            {/* Header of Inspector */}
            <div className="border-b border-[#1a1d23] pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest">
                    Layer Inspection Console
                  </span>
                  <h3 className="text-lg font-bold font-mono text-[#e0e6ed] uppercase mt-1">
                    {selectedLayer.title}
                  </h3>
                </div>

                <button
                  onClick={() => handleTestLayer(selectedLayer)}
                  disabled={testingLayer === selectedLayer.key}
                  className="flex items-center space-x-1.5 px-3 py-1.5 rounded bg-[#12151c] hover:bg-cyan-950/60 text-cyan-400 border border-cyan-500/40 text-xs font-mono transition-colors disabled:opacity-50"
                  id="btn-test-layer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${testingLayer === selectedLayer.key ? 'animate-spin' : ''}`} />
                  <span>{testingLayer === selectedLayer.key ? 'eBPF Test...' : 'Run Diagnostics'}</span>
                </button>
              </div>
              <p className="text-[#94a3b8] text-xs mt-2 leading-relaxed font-sans">
                {selectedLayer.description}
              </p>
            </div>

            {/* Subcomponents Latency & Status Grid */}
            <div>
              <h4 className="text-[10px] font-mono uppercase text-[#6b7280] mb-3 tracking-widest flex items-center space-x-1.5">
                <Cpu className="w-4 h-4 text-cyan-400" />
                <span>Active Subcomponents ({selectedLayer.subcomponents.length})</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {selectedLayer.subcomponents.map((sub) => (
                  <div
                    key={sub.name}
                    className="p-3 rounded bg-[#0a0c10] border border-[#1a1d23] flex items-center justify-between"
                  >
                    <div>
                      <div className="text-xs font-bold font-mono text-[#e0e6ed]">{sub.name}</div>
                      <div className="text-[10px] font-mono text-[#6b7280] mt-0.5">{sub.type}</div>
                    </div>
                    <div className="text-right">
                      <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-[#050608] text-emerald-400 border border-[#1a1d23]">
                        {sub.status}
                      </span>
                      <div className="text-[10px] font-mono text-cyan-400 mt-1">
                        {sub.latencyMs}ms latency
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Stable Interfaces */}
            <div>
              <h4 className="text-[10px] font-mono uppercase text-[#6b7280] mb-2 tracking-widest flex items-center space-x-1.5">
                <Code2 className="w-4 h-4 text-indigo-400" />
                <span>Exposed Interfaces</span>
              </h4>
              <div className="flex flex-wrap gap-2">
                {selectedLayer.interfaces.map((iface) => (
                  <span
                    key={iface}
                    className="text-xs font-mono px-2.5 py-1 rounded bg-[#0a0c10] text-indigo-300 border border-[#1a1d23]"
                  >
                    {iface}
                  </span>
                ))}
              </div>
            </div>

            {/* Core Architectural Principles */}
            <div>
              <h4 className="text-[10px] font-mono uppercase text-[#6b7280] mb-2 tracking-widest flex items-center space-x-1.5">
                <Shield className="w-4 h-4 text-emerald-400" />
                <span>Engineering Principles</span>
              </h4>
              <ul className="space-y-1.5">
                {selectedLayer.principles.map((pr) => (
                  <li key={pr} className="text-xs font-mono text-[#94a3b8] flex items-center space-x-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                    <span>{pr}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-[#1a1d23] flex items-center justify-between text-[10px] font-mono text-[#6b7280]">
            <span>Interface Spec: Stable v4.2</span>
            <span>Zero Core Dependencies: VERIFIED</span>
          </div>
        </div>
      </div>
    </div>
  );
};
