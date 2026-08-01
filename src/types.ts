export type LayerStatus = 'OPTIMAL' | 'ACTIVE' | 'BUSY' | 'DEGRADED';

export interface SubComponent {
  name: string;
  type: string;
  status: 'ONLINE' | 'STANDBY' | 'PAUSED';
  latencyMs: number;
}

export interface ArchitectureLayer {
  id: number;
  key: string;
  title: string;
  subtitle: string;
  description: string;
  status: LayerStatus;
  subcomponents: SubComponent[];
  interfaces: string[];
  principles: string[];
}

export type ModuleCategory =
  | 'PERCEPTION'
  | 'ACTION'
  | 'ENGINEERING'
  | 'INTELLIGENCE'
  | 'INFRASTRUCTURE'
  | 'PLUGIN';

export interface ModuleItem {
  id: string;
  name: string;
  category: ModuleCategory;
  version: string;
  status: 'ACTIVE' | 'IDLE' | 'DISABLED';
  memoryMb: number;
  callsCount: number;
  description: string;
  author: string;
  permissions: string[];
  capabilities: string[];
  codeSample?: string;
}

export type MemoryCategory = 'short_term' | 'long_term' | 'vector_embedding' | 'persona';

export interface MemoryNode {
  id: string;
  category: MemoryCategory;
  title: string;
  content: string;
  tags: string[];
  confidence: number;
  accessCount: number;
  updatedAt: string;
}

export interface PlanStep {
  id: number;
  stepName: string;
  targetModule: string;
  action: string;
  estimatedTimeMs: number;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  status: 'pending' | 'active' | 'done' | 'failed';
  output?: string;
}

export interface Plan {
  title: string;
  objective: string;
  steps: PlanStep[];
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'jarvis' | 'system';
  content: string;
  timestamp: string;
  plan?: Plan;
  codeAttachment?: {
    filename: string;
    code: string;
    language: string;
  };
  visionAttachment?: string;
  toolInvocations?: Array<{
    toolName: string;
    params: string;
    result: string;
  }>;
}

export interface TelemetryState {
  cpuUsage: number;
  ramUsageGb: number;
  totalRamGb: number;
  gpuUsage: number;
  eventBusFps: number;
  coreTempC: number;
  avgLatencyMs: number;
  securityScore: number;
  activeThreads: number;
}

export interface EventLog {
  id: string;
  timestamp: string;
  level: 'INFO' | 'SUCCESS' | 'WARN' | 'ERROR' | 'SECURITY' | 'SYSTEM';
  source: string;
  message: string;
}

export interface SandboxFile {
  id: string;
  name: string;
  language: string;
  content: string;
  executionResult?: {
    stdout: string;
    stderr?: string;
    exitCode: number;
    timeMs: number;
  };
}

export interface TargetHighlight {
  elementId?: string;
  title: string;
  details: string;
  category: 'FILE' | 'LAYER' | 'MEMORY' | 'MODULE' | 'TELEMETRY' | 'ACTION' | 'CODE';
  targetQuery?: string;
  timestamp?: number;
}

