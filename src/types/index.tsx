export enum AdapterType {
  FromRest = 1,
  FromSoap = 2,
  FromJson = 3,
  FromDatabase = 4,
  FromFtp = 5,
  FromCsv = 6,
  FromXls = 7,
  ToJson = 8,
  ToDatabase = 9,
  ToFtp = 10,
  ToCsv = 11,
  ToXls = 12,
  Transform = 13
}

export enum AdapterDirection {
  Source = 1,
  Transform = 2,
  Destination = 3
}

export enum WorkflowStatus {
  Idle = 0,
  Running = 1,
  Paused = 2,
  Stopped = 3,
  Completed = 4,
  Failed = 5
}

export enum NodeStatus {
  Online = 1,
  Offline = 2,
  Busy = 3,
  Maintenance = 4
}

export interface Node {
  id: string;
  nodeName: string;
  machineName: string;
  ipAddress: string;
  status: NodeStatus;
  lastHeartbeat: string;
  registeredAt: string;
  metrics: Record<string, any>;
}

export interface WorkflowStep {
  id?: string;
  tempId?: string;  // UI için geçici ID
  name: string;
  adapterType: AdapterType;
  adapterDirection?: AdapterDirection;
  order: number;
  configuration: Record<string, any>;
  dependsOn: string[];
  outputMapping: Record<string, string>;
  inputMapping: Record<string, string>;
  enableTesting: boolean;
}

export interface WorkflowDefinition {
  id: any;
  name: string;
  description: string;
  assignedNodeId?: string;
  startTime?: string;
  endTime?: string;
  intervalSeconds?: number;
  isActive: boolean;
  status: WorkflowStatus;
  steps: WorkflowStep[];
  globalVariables: Record<string, any>;
  createdAt: string;
  updatedAt?: string;
}

export interface WorkflowExecution {
  id: string;
  workflowId: string;
  startedAt: string;
  completedAt?: string;
  status: WorkflowStatus;
  errorMessage?: string;
  stepExecutions: StepExecution[];
}

export interface StepExecution {
  stepId: string;
  startedAt: string;
  completedAt?: string;
  isSuccess: boolean;
  error?: string;
  processedRecords: number;
  outputPreview?: string;
}