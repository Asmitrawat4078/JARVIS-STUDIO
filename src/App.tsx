import React, { useState, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { ArchitectureViewer } from './components/ArchitectureViewer';
import { JarvisConsole } from './components/JarvisConsole';
import { EngineeringWorkspace } from './components/EngineeringWorkspace';
import { MemoryInspector } from './components/MemoryInspector';
import { ModuleHub } from './components/ModuleHub';
import { TerminalPanel } from './components/TerminalPanel';
import { TelemetryDashboard } from './components/TelemetryDashboard';
import { VisionInspectorModal } from './components/VisionInspectorModal';
import { FeaturesMatrixModal } from './components/FeaturesMatrixModal';
import { TransparentOverlayHUD } from './components/TransparentOverlayHUD';
import { TargetPointerOverlay } from './components/TargetPointerOverlay';
import { CentralSpeakingOrbModal } from './components/CentralSpeakingOrbModal';
import { CentralSpeakingCore } from './components/CentralSpeakingCore';
import { CornerNavDock } from './components/CornerNavDock';
import { DynamicIslandHUD } from './components/DynamicIslandHUD';
import { NotificationToastCenter, ToastNotification } from './components/NotificationToastCenter';
import { MiniAudioOverlay } from './components/MiniAudioOverlay';
import { DesktopAppLayoutFrame } from './components/DesktopAppLayoutFrame';
import { VirtualHardwarePointerOverlay } from './components/VirtualHardwarePointerOverlay';
import { parseJarvisCommand } from './utils/jarvisCommandParser';

import {
  INITIAL_LAYERS,
  INITIAL_MODULES,
  INITIAL_MEMORIES,
  INITIAL_SANDBOX_FILES,
  INITIAL_LOGS,
} from './data/initialSystemState';

import {
  ArchitectureLayer,
  ModuleItem,
  MemoryNode,
  ChatMessage,
  SandboxFile,
  EventLog,
  TelemetryState,
  TargetHighlight,
} from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('home');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [isVisionOpen, setIsVisionOpen] = useState<boolean>(false);
  const [isFeaturesMatrixOpen, setIsFeaturesMatrixOpen] = useState<boolean>(false);
  const [isSpeakingOrbOpen, setIsSpeakingOrbOpen] = useState<boolean>(false);
  const [isHudOverlayOpen, setIsHudOverlayOpen] = useState<boolean>(true);
  const [targetHighlight, setTargetHighlight] = useState<TargetHighlight | null>(null);

  // Overlay & Native OS Mode
  const [overlayMode, setOverlayMode] = useState<'HUD' | 'DESKTOP' | 'MINI'>('DESKTOP');
  const [systemVolume, setSystemVolume] = useState<number>(80);
  const [systemBrightness, setSystemBrightness] = useState<number>(100);

  // Notification Toast Center State
  const [notifications, setNotifications] = useState<ToastNotification[]>([
    {
      id: 'init_n1',
      title: 'NATIVE DESKTOP INITIALIZED',
      message: 'Jarvis Desktop Native Automation Core online. Hardware mouse & keystroke control active.',
      type: 'SUCCESS',
      timestamp: new Date().toLocaleTimeString(),
    },
    {
      id: 'init_n2',
      title: 'VOICE AUTO-SUBMIT',
      message: 'Voice commands execute automatically when speech pauses.',
      type: 'HARDWARE',
      timestamp: new Date().toLocaleTimeString(),
    },
  ]);

  const addNotification = (
    title: string,
    message: string,
    type: 'INFO' | 'SUCCESS' | 'WARN' | 'ERROR' | 'HARDWARE'
  ) => {
    const newNote: ToastNotification = {
      id: `toast_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      title,
      message,
      type,
      timestamp: new Date().toLocaleTimeString(),
    };
    setNotifications((prev) => [newNote, ...prev.slice(0, 4)]);
  };

  const dismissNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  // Virtual Hardware Mouse Pointer Simulation State
  const [pointerPos, setPointerPos] = useState<{ x: number; y: number }>({ x: 520, y: 320 });
  const [pointerAction, setPointerAction] = useState<'IDLE' | 'MOVING' | 'CLICKING' | 'TYPING' | 'SCROLLING'>('IDLE');
  const [lastKeyPressed, setLastKeyPressed] = useState<string>('');

  const handleSimulateMouseClick = (targetName: string, x = 450, y = 300) => {
    setPointerAction('MOVING');
    setPointerPos({ x, y });
    playTone(700, 'sine');

    setTimeout(() => {
      setPointerAction('CLICKING');
      playTone(1100, 'sine');

      setTimeout(() => {
        setPointerAction('IDLE');
      }, 500);
    }, 600);
  };

  const handleSimulateKeyboard = (text: string) => {
    setPointerAction('TYPING');
    setLastKeyPressed(text);
    playTone(950, 'sine');

    setTimeout(() => {
      setPointerAction('IDLE');
    }, 1500);
  };

  const handleSimulateShortcut = (shortcutKey: string) => {
    setPointerAction('TYPING');
    setLastKeyPressed(`SHORTCUT: [${shortcutKey}]`);
    playTone(1200, 'sine');

    setTimeout(() => {
      setPointerAction('IDLE');
    }, 1200);
  };

  // Core System State
  const [layers] = useState<ArchitectureLayer[]>(INITIAL_LAYERS);
  const [modules, setModules] = useState<ModuleItem[]>(INITIAL_MODULES);
  const [memories, setMemories] = useState<MemoryNode[]>(INITIAL_MEMORIES);
  const [files, setFiles] = useState<SandboxFile[]>(INITIAL_SANDBOX_FILES);
  const [logs, setLogs] = useState<EventLog[]>(INITIAL_LOGS);

  // Initial Chat Welcome Message from Jarvis
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome_msg',
      sender: 'jarvis',
      content: `Greetings, Architect. I am **Jarvis**, Chief AI and Architect of **Project Antigravity**.\n\nNative Desktop OS mode & Hardware Automation active. Voice auto-submit is enabled for hands-free operations.`,
      timestamp: new Date().toLocaleTimeString(),
      toolInvocations: [
        {
          toolName: 'Hardware.InputBus',
          params: 'mouse_keyboard: "connected"',
          result: 'Laser vector cursor attached',
        },
      ],
    },
  ]);

  // Live Telemetry state
  const [telemetry, setTelemetry] = useState<TelemetryState>({
    cpuUsage: 14.2,
    ramUsageGb: 3.4,
    totalRamGb: 32,
    gpuUsage: 8.5,
    eventBusFps: 42,
    coreTempC: 38,
    avgLatencyMs: 0.4,
    securityScore: 100,
    activeThreads: 12,
  });

  // Web Audio Synth Helper for HUD Sound FX
  const audioCtxRef = useRef<AudioContext | null>(null);

  const playTone = (freq = 600, type: OscillatorType = 'sine') => {
    if (!soundEnabled) return;
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime((systemVolume / 100) * 0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.1);
    } catch {
      // Audio context fallback
    }
  };

  const addLog = (
    level: 'INFO' | 'SUCCESS' | 'WARN' | 'ERROR' | 'SECURITY',
    source: string,
    message: string
  ) => {
    const newLog: EventLog = {
      id: `log_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toLocaleTimeString(),
      level,
      source,
      message,
    };
    setLogs((prev) => [newLog, ...prev.slice(0, 99)]);
  };

  // Dispatch Voice / Command execution across app
  const handleExecuteGlobalCommand = (queryText: string) => {
    if (!queryText.trim()) return;
    playTone(900, 'sine');
    addLog('INFO', 'GlobalCommand', `Command triggered: "${queryText}"`);

    const result = parseJarvisCommand(queryText, setActiveTab);
    setTargetHighlight(result.targetHighlight);

    // If point command, move hardware mouse cursor automatically!
    if (result.intent === 'POINT' && result.targetHighlight) {
      handleSimulateMouseClick(result.targetHighlight.title, 480 + Math.random() * 200, 200 + Math.random() * 150);
      addNotification('VIRTUAL MOUSE POINTER', `Moved pointer to "${result.targetHighlight.title}"`, 'HARDWARE');
    } else {
      addNotification('COMMAND EXECUTED', `Jarvis: "${queryText}"`, 'SUCCESS');
    }

    if (result.chatMessage) {
      setMessages((prev) => [
        ...prev,
        {
          id: `cmd_msg_${Date.now()}`,
          sender: 'jarvis',
          content: result.chatMessage!,
          timestamp: new Date().toLocaleTimeString(),
        },
      ]);
    }
  };

  // Telemetry real-time background tick
  useEffect(() => {
    const interval = setInterval(() => {
      setTelemetry((prev) => ({
        ...prev,
        cpuUsage: Math.max(8, Math.min(85, prev.cpuUsage + (Math.random() * 4 - 2))),
        eventBusFps: Math.floor(Math.max(20, Math.min(120, prev.eventBusFps + (Math.random() * 10 - 5)))),
        ramUsageGb: Math.max(2.8, Math.min(8.5, prev.ramUsageGb + (Math.random() * 0.1 - 0.05))),
      }));
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const renderTabContent = () => (
    <>
      {activeTab === 'home' && (
        <CentralSpeakingCore
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          setTargetHighlight={setTargetHighlight}
          messages={messages}
          setMessages={setMessages}
          playTone={playTone}
          addLog={addLog}
          onOpenVisionModal={() => setIsVisionOpen(true)}
          onOpenFeaturesMatrix={() => setIsFeaturesMatrixOpen(true)}
        />
      )}

      {activeTab === 'console' && (
        <JarvisConsole
          messages={messages}
          setMessages={setMessages}
          memories={memories}
          modules={modules}
          setTargetHighlight={setTargetHighlight}
          playTone={playTone}
          addLog={addLog}
        />
      )}

      {activeTab === 'architecture' && (
        <ArchitectureViewer
          layers={layers}
          playTone={playTone}
          addLog={addLog}
        />
      )}

      {activeTab === 'sandbox' && (
        <EngineeringWorkspace
          files={files}
          setFiles={setFiles}
          playTone={playTone}
          addLog={addLog}
        />
      )}

      {activeTab === 'memory' && (
        <MemoryInspector
          memories={memories}
          setMemories={setMemories}
          playTone={playTone}
          addLog={addLog}
        />
      )}

      {activeTab === 'modules' && (
        <ModuleHub
          modules={modules}
          setModules={setModules}
          playTone={playTone}
          addLog={addLog}
        />
      )}

      {activeTab === 'terminal' && (
        <TerminalPanel
          logs={logs}
          modules={modules}
          memories={memories}
          playTone={playTone}
          addLog={addLog}
        />
      )}

      {activeTab === 'telemetry' && (
        <TelemetryDashboard
          telemetry={telemetry}
          logs={logs}
          playTone={playTone}
        />
      )}
    </>
  );

  return (
    <div
      className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-cyan-500 selection:text-slate-950 relative"
      style={{ filter: `brightness(${systemBrightness}%)` }}
    >
      {/* Toast Notification Center */}
      <NotificationToastCenter
        notifications={notifications}
        onDismiss={dismissNotification}
        playTone={playTone}
      />

      {/* Virtual Hardware Mouse Cursor Overlay */}
      <VirtualHardwarePointerOverlay
        pointerPos={pointerPos}
        pointerAction={pointerAction}
        lastKeyPressed={lastKeyPressed}
        targetQuery={targetHighlight?.targetQuery}
      />

      {/* Mini Audio Overlay Widget (Active when in MINI mode or floating) */}
      {overlayMode === 'MINI' && (
        <MiniAudioOverlay
          onExecuteCommand={handleExecuteGlobalCommand}
          lastSpeechResponse="Jarvis voice auto-submit is active. Listening..."
          isListening={true}
          setIsListening={() => {}}
          playTone={playTone}
          onMaximize={() => setOverlayMode('DESKTOP')}
        />
      )}

      {/* DESKTOP NATIVE APP MODE */}
      {overlayMode === 'DESKTOP' && (
        <DesktopAppLayoutFrame
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          overlayMode={overlayMode}
          setOverlayMode={setOverlayMode}
          pointerPos={pointerPos}
          pointerAction={pointerAction}
          lastKeyPressed={lastKeyPressed}
          onSimulateMouseClick={handleSimulateMouseClick}
          onSimulateKeyboard={handleSimulateKeyboard}
          onSimulateShortcut={handleSimulateShortcut}
          playTone={playTone}
          systemVolume={systemVolume}
          setSystemVolume={setSystemVolume}
          systemBrightness={systemBrightness}
          setSystemBrightness={setSystemBrightness}
          onAddNotification={addNotification}
          onExecuteCommand={handleExecuteGlobalCommand}
        >
          {renderTabContent()}
        </DesktopAppLayoutFrame>
      )}

      {/* FULL HOLOGRAPHIC HUD MODE */}
      {overlayMode !== 'DESKTOP' && (
        <>
          {/* Top Dynamic Island Capsule */}
          <DynamicIslandHUD
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            targetHighlight={targetHighlight}
            setTargetHighlight={setTargetHighlight}
            telemetry={telemetry}
            soundEnabled={soundEnabled}
            setSoundEnabled={setSoundEnabled}
            onOpenSpeakingModal={() => setIsSpeakingOrbOpen(true)}
            onOpenVisionModal={() => setIsVisionOpen(true)}
            onOpenFeaturesMatrix={() => setIsFeaturesMatrixOpen(true)}
            setMessages={setMessages}
            playTone={playTone}
            addLog={addLog}
          />

          {/* Header */}
          <Header
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            telemetry={telemetry}
            soundEnabled={soundEnabled}
            setSoundEnabled={setSoundEnabled}
            onOpenVision={() => setIsVisionOpen(true)}
            onOpenFeaturesMatrix={() => setIsFeaturesMatrixOpen(true)}
            onOpenSpeakingModal={() => setIsSpeakingOrbOpen(true)}
            isHudOverlayOpen={isHudOverlayOpen}
            onToggleHudOverlay={() => setIsHudOverlayOpen((prev) => !prev)}
            playTone={playTone}
          />

          {/* Main Content Body */}
          <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 flex flex-col items-center">
            {renderTabContent()}
          </main>
        </>
      )}

      {/* Floating Transparent HUD Overlay */}
      <TransparentOverlayHUD
        isOpen={isHudOverlayOpen}
        onClose={() => setIsHudOverlayOpen(false)}
        messages={messages}
        setMessages={setMessages}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        memories={memories}
        modules={modules}
        setModules={setModules}
        files={files}
        setFiles={setFiles}
        setTargetHighlight={setTargetHighlight}
        playTone={playTone}
        addLog={addLog}
      />

      {/* Target Pointer Laser Overlay */}
      <TargetPointerOverlay
        target={targetHighlight}
        onClearTarget={() => setTargetHighlight(null)}
        playTone={playTone}
      />

      {/* Speaking Orb Modal */}
      <CentralSpeakingOrbModal
        isOpen={isSpeakingOrbOpen}
        onClose={() => setIsSpeakingOrbOpen(false)}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        setTargetHighlight={setTargetHighlight}
        setMessages={setMessages}
        playTone={playTone}
        addLog={addLog}
      />

      {/* Corner Navigation Dock */}
      <CornerNavDock
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenSpeakingModal={() => setIsSpeakingOrbOpen(true)}
        onOpenVisionModal={() => setIsVisionOpen(true)}
        onOpenFeaturesMatrix={() => setIsFeaturesMatrixOpen(true)}
        isHudOverlayOpen={isHudOverlayOpen}
        onToggleHudOverlay={() => setIsHudOverlayOpen((prev) => !prev)}
        playTone={playTone}
      />

      {/* Vision Inspector Modal */}
      <VisionInspectorModal
        isOpen={isVisionOpen}
        onClose={() => setIsVisionOpen(false)}
        playTone={playTone}
        addLog={addLog}
      />

      {/* Features Matrix Modal */}
      <FeaturesMatrixModal
        isOpen={isFeaturesMatrixOpen}
        onClose={() => setIsFeaturesMatrixOpen(false)}
        setActiveTab={setActiveTab}
        setTargetHighlight={setTargetHighlight}
        playTone={playTone}
        onOpenVision={() => setIsVisionOpen(true)}
        onToggleHudOverlay={() => setIsHudOverlayOpen((prev) => !prev)}
        addLog={addLog}
      />
    </div>
  );
}
