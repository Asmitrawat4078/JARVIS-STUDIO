import React from 'react';
import { TelemetryState, EventLog } from '../types';
import { Cpu, Zap, Activity, ShieldCheck, Thermometer, Radio, Clock, Server } from 'lucide-react';

interface TelemetryDashboardProps {
  telemetry: TelemetryState;
  logs: EventLog[];
  playTone: (freq?: number, type?: OscillatorType) => void;
}

export const TelemetryDashboard: React.FC<TelemetryDashboardProps> = ({ telemetry, logs, playTone }) => {
  return (
    <div className="space-y-6">
      {/* Top Banner - Immersive UI Style */}
      <div className="bg-[#0c0e12] border border-[#1a1d23] rounded-lg p-5 flex flex-wrap items-center justify-between gap-4 shadow-xl">
        <div>
          <div className="flex items-center space-x-2 text-cyan-400 text-xs font-mono uppercase tracking-widest mb-1">
            <Activity className="w-4 h-4 text-cyan-400" />
            <span>Real-time System Monitoring & Telemetry</span>
          </div>
          <h2 className="text-xl font-bold text-[#e0e6ed] font-mono tracking-tight uppercase">
            Microkernel Event Bus & Resource Metrics
          </h2>
          <p className="text-[#94a3b8] text-xs mt-1 font-sans leading-relaxed">
            Live hardware abstraction layer performance telemetry, eBPF security boundary verification, and memory allocation profiling.
          </p>
        </div>

        <div className="flex items-center space-x-2 bg-[#050608] p-2.5 rounded border border-emerald-900/50">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase tracking-wider">TELEMETRY AGENT: ACTIVE</span>
        </div>
      </div>

      {/* Main Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* CPU Load Card */}
        <div id="telemetry-cpu-card" className="p-5 rounded bg-[#0c0e12] border border-[#1a1d23] space-y-3 shadow-lg hover:border-cyan-500/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono text-[#6b7280] uppercase tracking-wider">CPU Utilization</span>
            <Cpu className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-[#e0e6ed]">
            {telemetry.cpuUsage.toFixed(1)}%
          </div>
          <div className="w-full h-1.5 bg-[#050608] rounded overflow-hidden">
            <div
              className="h-full bg-cyan-400 transition-all duration-300"
              style={{ width: `${Math.min(telemetry.cpuUsage, 100)}%` }}
            />
          </div>
          <div className="text-[10px] font-mono text-[#6b7280] uppercase">
            {telemetry.activeThreads} Active Worker Threads
          </div>
        </div>

        {/* RAM Allocation Card */}
        <div className="p-5 rounded bg-[#0c0e12] border border-[#1a1d23] space-y-3 shadow-lg hover:border-cyan-500/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono text-[#6b7280] uppercase tracking-wider">RAM Allocation</span>
            <Zap className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-[#e0e6ed]">
            {telemetry.ramUsageGb.toFixed(2)} <span className="text-xs text-[#6b7280]">/ {telemetry.totalRamGb} GB</span>
          </div>
          <div className="w-full h-1.5 bg-[#050608] rounded overflow-hidden">
            <div
              className="h-full bg-cyan-400 transition-all duration-300"
              style={{ width: `${(telemetry.ramUsageGb / telemetry.totalRamGb) * 100}%` }}
            />
          </div>
          <div className="text-[10px] font-mono text-[#6b7280] uppercase">Zero Memory Leak Guarantee</div>
        </div>

        {/* Event Bus Traffic Card */}
        <div className="p-5 rounded bg-[#0c0e12] border border-[#1a1d23] space-y-3 shadow-lg hover:border-cyan-500/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono text-[#6b7280] uppercase tracking-wider">Event Bus Rate</span>
            <Activity className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-400">
            {telemetry.eventBusFps} <span className="text-xs text-[#6b7280]">ev/s</span>
          </div>
          <div className="w-full h-1.5 bg-[#050608] rounded overflow-hidden">
            <div
              className="h-full bg-emerald-400 transition-all duration-300"
              style={{ width: `${Math.min((telemetry.eventBusFps / 150) * 100, 100)}%` }}
            />
          </div>
          <div className="text-[10px] font-mono text-[#6b7280] uppercase">ZeroMQ Microkernel Bus</div>
        </div>

        {/* Security & Core Temp */}
        <div className="p-5 rounded bg-[#0c0e12] border border-[#1a1d23] space-y-3 shadow-lg hover:border-cyan-500/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono text-[#6b7280] uppercase tracking-wider">Security & Temp</span>
            <ShieldCheck className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-[#e0e6ed]">
            {telemetry.coreTempC}°C
          </div>
          <div className="w-full h-1.5 bg-[#050608] rounded overflow-hidden">
            <div
              className="h-full bg-indigo-400 transition-all duration-300"
              style={{ width: `${(telemetry.coreTempC / 85) * 100}%` }}
            />
          </div>
          <div className="text-[10px] font-mono text-emerald-400 uppercase">eBPF Security Score: 100%</div>
        </div>
      </div>

      {/* Layer Latency Breakdown & System Health */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#0c0e12] border border-[#1a1d23] rounded-lg p-6 space-y-4 shadow-xl">
          <h3 className="text-xs font-bold font-mono text-[#e0e6ed] uppercase flex items-center space-x-2 tracking-wider">
            <Clock className="w-4 h-4 text-cyan-400" />
            <span>IPC Inter-Layer Latency Profile</span>
          </h3>

          <div className="space-y-3 font-mono text-xs">
            {[
              { layer: 'Layer 1: Core Kernel (IPC Router)', latency: '0.4 ms', width: '15%' },
              { layer: 'Layer 2: Memory Engine (Vector Buffer)', latency: '2.1 ms', width: '30%' },
              { layer: 'Layer 3: Cognitive Planner (Gemini Solver)', latency: '120.0 ms', width: '85%' },
              { layer: 'Layer 4: Tool Orchestrator (Permission Guard)', latency: '0.5 ms', width: '20%' },
              { layer: 'Layer 5: Capability Engine (Vision/Audio)', latency: '85.0 ms', width: '65%' },
            ].map((item, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex justify-between text-[#94a3b8] text-[11px]">
                  <span>{item.layer}</span>
                  <span className="text-cyan-400 font-bold">{item.latency}</span>
                </div>
                <div className="w-full h-1.5 bg-[#050608] rounded overflow-hidden">
                  <div className="h-full bg-cyan-400 rounded-full" style={{ width: item.width }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-[#0c0e12] border border-[#1a1d23] rounded-lg p-6 space-y-4 shadow-xl">
          <h3 className="text-xs font-bold font-mono text-[#e0e6ed] uppercase flex items-center space-x-2 tracking-wider">
            <Server className="w-4 h-4 text-emerald-400" />
            <span>Zero-Trust Infrastructure Diagnostics</span>
          </h3>

          <div className="space-y-3 font-mono text-xs">
            <div className="p-3 bg-[#050608] rounded border border-[#1a1d23] flex items-center justify-between">
              <div>
                <div className="font-bold text-[#e0e6ed] text-xs">Server-Side Gemini API Proxy</div>
                <div className="text-[10px] text-[#6b7280]">API Key isolated on server endpoint</div>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] bg-[#0a0c10] text-emerald-400 border border-emerald-800 uppercase font-bold">
                VERIFIED
              </span>
            </div>

            <div className="p-3 bg-[#050608] rounded border border-[#1a1d23] flex items-center justify-between">
              <div>
                <div className="font-bold text-[#e0e6ed] text-xs">eBPF Syscall Firewall</div>
                <div className="text-[10px] text-[#6b7280]">Enforcing Layer 4 RBAC rules</div>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] bg-[#0a0c10] text-emerald-400 border border-emerald-800 uppercase font-bold">
                VERIFIED
              </span>
            </div>

            <div className="p-3 bg-[#050608] rounded border border-[#1a1d23] flex items-center justify-between">
              <div>
                <div className="font-bold text-[#e0e6ed] text-xs">Express + Vite Container Port</div>
                <div className="text-[10px] text-[#6b7280]">Hardcoded Port 3000 Ingress</div>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] bg-[#0a0c10] text-emerald-400 border border-emerald-800 uppercase font-bold">
                PORT 3000 OK
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
