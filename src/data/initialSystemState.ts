import { ArchitectureLayer, ModuleItem, MemoryNode, SandboxFile, EventLog } from '../types';

export const INITIAL_LAYERS: ArchitectureLayer[] = [
  {
    id: 1,
    key: 'core_kernel',
    title: 'Layer 1: Core Kernel',
    subtitle: 'Hardware Abstraction & Microkernel',
    description: 'Provides low-level isolation, zero-trust IPC event bus, memory allocation safety, and cryptographic security boundaries.',
    status: 'OPTIMAL',
    subcomponents: [
      { name: 'Event Bus Router', type: 'ZeroMQ / SharedMem', status: 'ONLINE', latencyMs: 0.4 },
      { name: 'Security Sandbox', type: 'eBPF / Seccomp', status: 'ONLINE', latencyMs: 0.1 },
      { name: 'Hardware Abstraction', type: 'POSIX / Metal', status: 'ONLINE', latencyMs: 0.2 },
      { name: 'State Manager', type: 'Atomic Store', status: 'ONLINE', latencyMs: 0.3 },
    ],
    interfaces: ['IEventBus', 'ISecurityPolicy', 'IStateSnapshot'],
    principles: ['Zero Monoliths', 'Strict Isolation', 'Cryptographic Audit'],
  },
  {
    id: 2,
    key: 'memory_system',
    title: 'Layer 2: Memory Engine',
    subtitle: 'Dual Vector & Graph Knowledge Buffer',
    description: 'Manages real-time working memory, semantic vector embeddings, entity relationship graph, and persistent memory retention.',
    status: 'OPTIMAL',
    subcomponents: [
      { name: 'Vector Buffer (Short-Term)', type: 'In-Memory Index', status: 'ONLINE', latencyMs: 2.1 },
      { name: 'Knowledge Graph (Long-Term)', type: 'Graph Database', status: 'ONLINE', latencyMs: 4.8 },
      { name: 'Semantic Indexer', type: 'Gemini Embedding v2', status: 'ONLINE', latencyMs: 12.0 },
      { name: 'Episodic Store', type: 'SQLite Vector', status: 'ONLINE', latencyMs: 3.5 },
    ],
    interfaces: ['IMemoryStore', 'IVectorQuery', 'IGraphTraverse'],
    principles: ['Contextual Relevance', 'Automatic Decay', 'Strict Privacy'],
  },
  {
    id: 3,
    key: 'cognitive_planner',
    title: 'Layer 3: Cognitive Planner',
    subtitle: 'Autonomous Goal & Tree-of-Thought Solver',
    description: 'Decomposes unstructured multi-step objectives into deterministic tool DAGs with self-reflection and risk evaluation.',
    status: 'ACTIVE',
    subcomponents: [
      { name: 'Goal Decomposer', type: 'Gemini 3.6 Flash Solver', status: 'ONLINE', latencyMs: 120 },
      { name: 'Tree-of-Thought Evaluator', type: 'Heuristic Search', status: 'ONLINE', latencyMs: 45 },
      { name: 'Self-Reflection Engine', type: 'Feedback Loop', status: 'ONLINE', latencyMs: 30 },
      { name: 'Constraint Verifier', type: 'Rule Engine', status: 'ONLINE', latencyMs: 1.2 },
    ],
    interfaces: ['IPlanner', 'ITaskDAG', 'IRiskEvaluator'],
    principles: ['Step Verification', 'Fail-Safe Rollback', 'Human-in-the-Loop Safeguards'],
  },
  {
    id: 4,
    key: 'tool_orchestrator',
    title: 'Layer 4: Orchestrator & Tool Manager',
    subtitle: 'Dynamic Capability Router & Permission Guard',
    description: 'Registers native system tools, enforces authorization scopes, handles concurrent execution streams, and standardizes return types.',
    status: 'OPTIMAL',
    subcomponents: [
      { name: 'Dynamic Tool Registry', type: 'Reflection Loader', status: 'ONLINE', latencyMs: 0.5 },
      { name: 'Permission Guard', type: 'RBAC Policy Engine', status: 'ONLINE', latencyMs: 0.2 },
      { name: 'Concurrency Manager', type: 'Worker Pool', status: 'ONLINE', latencyMs: 1.1 },
      { name: 'RPC Protocol Handler', type: 'gRPC / JSON-RPC', status: 'ONLINE', latencyMs: 0.8 },
    ],
    interfaces: ['IToolRegistry', 'IToolInvoker', 'IPermissionProvider'],
    principles: ['Interface Stability', 'Hot-Swappable Tools', 'Strict Schema Contracts'],
  },
  {
    id: 5,
    key: 'module_engine',
    title: 'Layer 5: Modular Capability Engine',
    subtitle: 'Dynamic Plugin & Task Capabilities',
    description: 'Houses domain-specific specialized modules (Vision, Speech Synthesis, Browser Control, Code Sandbox, Terminal OS execution).',
    status: 'ACTIVE',
    subcomponents: [
      { name: 'Vision Engine (Multimodal)', type: 'Gemini Vision', status: 'ONLINE', latencyMs: 240 },
      { name: 'Speech Synthesis (TTS)', type: 'WebSpeech / Gemini TTS', status: 'ONLINE', latencyMs: 85 },
      { name: 'Engineering Sandbox', type: 'WebAssembly Engine', status: 'ONLINE', latencyMs: 15 },
      { name: 'OS Shell Terminal', type: 'Pseudo-Terminal', status: 'ONLINE', latencyMs: 2.0 },
    ],
    interfaces: ['ICapabilityModule', 'IPluginManifest', 'ILifecycleHook'],
    principles: ['Independent Scalability', 'Zero Core Dependability', 'Plug-and-Play'],
  },
];

export const INITIAL_MODULES: ModuleItem[] = [
  {
    id: 'mod_vision',
    name: 'Vision Perception v2.1',
    category: 'PERCEPTION',
    version: '2.1.0',
    status: 'ACTIVE',
    memoryMb: 128,
    callsCount: 1420,
    description: 'Multimodal UI inspection, screen state parsing, optical character recognition, and real-time element bounding box calculation.',
    author: 'Antigravity Core Team',
    permissions: ['camera', 'screen_capture'],
    capabilities: ['Screen Analysis', 'OCR Extraction', 'UI Element Grounding'],
    codeSample: `export async function parseScreenState(imageBuffer: Buffer) {\n  const result = await visionSDK.analyze({ image: imageBuffer });\n  return result.elements;\n}`,
  },
  {
    id: 'mod_audio',
    name: 'Neural Audio & Speech v1.8',
    category: 'PERCEPTION',
    version: '1.8.4',
    status: 'ACTIVE',
    memoryMb: 96,
    callsCount: 890,
    description: 'Real-time 24kHz PCM audio waveform processing, speech-to-text transcription, and neural voice synthesis with customized tone.',
    author: 'Jarvis Audio Lab',
    permissions: ['microphone', 'audio_output'],
    capabilities: ['Streaming Speech Recognition', 'Neural TTS', 'Sound Signature Analysis'],
    codeSample: `export function speak(text: string, voice = 'Zephyr') {\n  audioEngine.synthesize({ text, voice });\n}`,
  },
  {
    id: 'mod_os_control',
    name: 'OS Automation & Mouse Driver',
    category: 'ACTION',
    version: '3.0.1',
    status: 'ACTIVE',
    memoryMb: 64,
    callsCount: 3410,
    description: 'Low-level virtual keyboard, mouse coordinate clicking, window positioning, and desktop environment manipulation.',
    author: 'Antigravity OS Team',
    permissions: ['os_control', 'keyboard_emulation'],
    capabilities: ['Click Coordinate', 'Key Combination', 'Window Focus'],
    codeSample: `export async function clickElementAt(x: number, y: number) {\n  await osDriver.moveMouse(x, y);\n  await osDriver.click('left');\n}`,
  },
  {
    id: 'mod_browser',
    name: 'Headless Browser Synthesizer',
    category: 'ACTION',
    version: '2.4.0',
    status: 'ACTIVE',
    memoryMb: 256,
    callsCount: 2150,
    description: 'Automated web navigation, DOM parsing, network payload inspection, and headless document extraction.',
    author: 'Jarvis Automation',
    permissions: ['network_access', 'storage_read'],
    capabilities: ['DOM Traversal', 'Screenshot Generation', 'Form Autofill'],
    codeSample: `export async function fetchDocumentContent(url: string) {\n  const page = await browser.newPage();\n  await page.goto(url);\n  return await page.content();\n}`,
  },
  {
    id: 'mod_sandbox',
    name: 'Software Engineering Sandbox',
    category: 'ENGINEERING',
    version: '4.1.0',
    status: 'ACTIVE',
    memoryMb: 320,
    callsCount: 4100,
    description: 'Isolated AST parser, live code execution, type checking, refactoring engine, and automated test suite verification.',
    author: 'Jarvis Architect Engine',
    permissions: ['filesystem_read_write', 'process_spawn'],
    capabilities: ['TypeScript Compilation', 'AST Transformation', 'Automated Test Runner'],
    codeSample: `export function evaluateCode(codeString: string) {\n  const ast = tsParser.parse(codeString);\n  return staticAnalyzer.check(ast);\n}`,
  },
  {
    id: 'mod_research',
    name: 'Deep Research Synthesis',
    category: 'INTELLIGENCE',
    version: '1.2.0',
    status: 'ACTIVE',
    memoryMb: 180,
    callsCount: 630,
    description: 'Multi-source document summarization, citation verification, mathematical reasoning, and knowledge graph ingestion.',
    author: 'Antigravity Research',
    permissions: ['web_search', 'pdf_ingestion'],
    capabilities: ['Multi-Paper Digest', 'Citation Graphing', 'Logical Proof Check'],
    codeSample: `export async function synthesizeResearch(topic: string) {\n  const articles = await searchEngine.query(topic);\n  return summarizer.condense(articles);\n}`,
  },
  {
    id: 'mod_deploy',
    name: 'Cloud Run & Container Deployer',
    category: 'INFRASTRUCTURE',
    version: '1.5.0',
    status: 'IDLE',
    memoryMb: 110,
    callsCount: 240,
    description: 'Docker image packaging, Cloud Run deployment trigger, environment secret injection, and SSL health verification.',
    author: 'Jarvis DevOps',
    permissions: ['cloud_credentials', 'container_build'],
    capabilities: ['Containerize Workspace', 'Deploy Endpoint', 'SSL Check'],
    codeSample: `export async function deployToCloud(workspaceId: string) {\n  const image = await docker.build(workspaceId);\n  return cloudRun.deploy(image);\n}`,
  },
  {
    id: 'mod_quantum',
    name: 'Quantum Math & Optimization',
    category: 'PLUGIN',
    version: '0.9.2',
    status: 'DISABLED',
    memoryMb: 512,
    callsCount: 45,
    description: 'Simulated quantum circuit execution, tensor contraction, linear optimization, and high-performance matrix operations.',
    author: 'Community Plugin',
    permissions: ['gpu_accel'],
    capabilities: ['State Vector Simulator', 'Matrix Decompositions', 'Qiskit Export'],
    codeSample: `export function simulateCircuit(qubits: number) {\n  return quantumEngine.runHadamard(qubits);\n}`,
  },
];

export const INITIAL_MEMORIES: MemoryNode[] = [
  {
    id: 'mem_01',
    category: 'persona',
    title: 'Core Directive: Jarvis Persona',
    content: 'Always act as Chief AI Architect of Project Antigravity. Prioritize modularity, security, performance, and long-term maintainability over quick hacks.',
    tags: ['persona', 'architecture', 'directive'],
    confidence: 1.0,
    accessCount: 482,
    updatedAt: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: 'mem_02',
    category: 'long_term',
    title: 'System Architecture Rules',
    content: '1. Never build monolithic code. 2. Every capability must be an independent module. 3. The Core Kernel must never depend on module implementation details.',
    tags: ['architecture', 'design_principles', 'rules'],
    confidence: 0.99,
    accessCount: 310,
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'mem_03',
    category: 'short_term',
    title: 'Active Dev Workspace State',
    content: 'Full-stack Express + React TypeScript platform running on port 3000. Server-side Gemini API enabled with @google/genai SDK on gemini-3.6-flash.',
    tags: ['environment', 'dev_server', 'port_3000'],
    confidence: 0.95,
    accessCount: 89,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'mem_04',
    category: 'vector_embedding',
    title: 'Security Boundary Policy v4',
    content: 'API keys must remain server-side exclusively. Seccomp filter blocks unauthorized syscalls outside Layer 4 Tool Manager permissions.',
    tags: ['security', 'embeddings', 'sandbox'],
    confidence: 0.97,
    accessCount: 140,
    updatedAt: new Date(Date.now() - 7200000).toISOString(),
  },
];

export const INITIAL_SANDBOX_FILES: SandboxFile[] = [
  {
    id: 'file_1',
    name: 'jarvis_core.ts',
    language: 'typescript',
    content: `/**
 * Project Antigravity - Core Kernel Dispatcher
 * Author: Jarvis, Chief AI Architect
 */

export interface EventPacket<T = any> {
  id: string;
  channel: string;
  source: string;
  payload: T;
  timestamp: number;
}

export class CoreKernel {
  private static instance: CoreKernel;
  private listeners: Map<string, Array<(event: EventPacket) => void>> = new Map();

  private constructor() {
    console.log('[JARVIS KERNEL] Initializing zero-trust event bus...');
  }

  public static getInstance(): CoreKernel {
    if (!CoreKernel.instance) {
      CoreKernel.instance = new CoreKernel();
    }
    return CoreKernel.instance;
  }

  public publish<T>(channel: string, source: string, payload: T): void {
    const packet: EventPacket<T> = {
      id: \`evt_\${Math.random().toString(36).substr(2, 9)}\`,
      channel,
      source,
      payload,
      timestamp: Date.now(),
    };
    const handlers = this.listeners.get(channel) || [];
    handlers.forEach(fn => fn(packet));
  }

  public subscribe(channel: string, handler: (event: EventPacket) => void): () => void {
    if (!this.listeners.has(channel)) {
      this.listeners.set(channel, []);
    }
    this.listeners.get(channel)!.push(handler);
    return () => {
      const current = this.listeners.get(channel) || [];
      this.listeners.set(channel, current.filter(fn => fn !== handler));
    };
  }
}
`,
  },
  {
    id: 'file_2',
    name: 'task_planner.ts',
    language: 'typescript',
    content: `/**
 * Cognitive Planner - Step Decomposition Engine
 */

export interface TaskStep {
  stepId: number;
  description: string;
  requiredModule: string;
  estimatedMs: number;
}

export async function decomposeObjective(goal: string): Promise<TaskStep[]> {
  console.log(\`[PLANNER] Decomposing objective: "\${goal}"\`);
  return [
    { stepId: 1, description: 'Analyze incoming request AST', requiredModule: 'Engineering', estimatedMs: 45 },
    { stepId: 2, description: 'Query Long-Term Knowledge Graph', requiredModule: 'Memory', estimatedMs: 12 },
    { stepId: 3, description: 'Execute capability verification', requiredModule: 'ToolManager', estimatedMs: 8 },
    { stepId: 4, description: 'Return synthesized architectural response', requiredModule: 'Core', estimatedMs: 110 },
  ];
}
`,
  },
  {
    id: 'file_3',
    name: 'antigravity_bus.ts',
    language: 'typescript',
    content: `/**
 * Microkernel Inter-Module Bus Specification
 */

export enum BusPriority {
  LOW = 0,
  NORMAL = 1,
  HIGH = 2,
  CRITICAL = 3,
}

export interface BusMessage {
  priority: BusPriority;
  topic: string;
  senderModuleId: string;
  data: Record<string, unknown>;
}
`,
  },
];

export const INITIAL_LOGS: EventLog[] = [
  {
    id: 'log_01',
    timestamp: new Date(Date.now() - 15000).toLocaleTimeString(),
    level: 'SYSTEM',
    source: 'CoreKernel',
    message: 'Project Antigravity AI Operating System booted on port 3000.',
  },
  {
    id: 'log_02',
    timestamp: new Date(Date.now() - 12000).toLocaleTimeString(),
    level: 'INFO',
    source: 'MemoryEngine',
    message: 'Loaded 4 persistent knowledge graph nodes into active working buffer.',
  },
  {
    id: 'log_03',
    timestamp: new Date(Date.now() - 9000).toLocaleTimeString(),
    level: 'SUCCESS',
    source: 'ToolOrchestrator',
    message: 'Registered 7 active capability modules (Vision, Audio, OS Driver, Sandbox, Browser).',
  },
  {
    id: 'log_04',
    timestamp: new Date(Date.now() - 5000).toLocaleTimeString(),
    level: 'SECURITY',
    source: 'SecuritySandbox',
    message: 'Zero-trust privilege check passed. Gemini API server route connected.',
  },
];
