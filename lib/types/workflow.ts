import type { Node, Edge } from '@xyflow/react';

// ─── Node Kinds ────────────────────────────────────────────────────────────────

export type NodeKind = 'start' | 'task' | 'approval' | 'automated' | 'end';

// ─── Shared ────────────────────────────────────────────────────────────────────

export interface KVPair {
  id: string;
  key: string;
  value: string;
}

// ─── Per-kind data ─────────────────────────────────────────────────────────────

export interface BaseNodeData {
  kind: NodeKind;
  label: string;
  hasError?: boolean;
  errorMessage?: string;
  // Required by React Flow v12: Node<TData> constrains TData to Record<string, unknown>
  [key: string]: unknown;
}

export interface StartNodeData extends BaseNodeData {
  kind: 'start';
  metadata: KVPair[];
}

export interface TaskNodeData extends BaseNodeData {
  kind: 'task';
  description: string;
  assignee: string;
  dueDate: string;
  customFields: KVPair[];
}

export interface ApprovalNodeData extends BaseNodeData {
  kind: 'approval';
  approverRole: 'Manager' | 'HRBP' | 'Director' | 'VP';
  autoApproveThreshold: number;
}

export interface AutomatedNodeData extends BaseNodeData {
  kind: 'automated';
  actionId: string;
  actionParams: Record<string, string>;
}

export interface EndNodeData extends BaseNodeData {
  kind: 'end';
  endMessage: string;
  showSummary: boolean;
}

export type WorkflowNodeData =
  | StartNodeData
  | TaskNodeData
  | ApprovalNodeData
  | AutomatedNodeData
  | EndNodeData;

// ─── React Flow typed node/edge ────────────────────────────────────────────────

export type WorkflowNode = Node<WorkflowNodeData>;
export type WorkflowEdge = Edge;

// ─── Mock API Types ────────────────────────────────────────────────────────────

export interface AutomationAction {
  id: string;
  label: string;
  params: string[];
}

// ─── Simulation Types ──────────────────────────────────────────────────────────

export interface SimulationStep {
  nodeId: string;
  label: string;
  kind: NodeKind;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'skipped';
  log: string;
  durationMs?: number;
}

export interface SimulationResult {
  success: boolean;
  steps: SimulationStep[];
  errors: string[];
  totalDurationMs: number;
}

export interface WorkflowPayload {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
}

// ─── Default node data factories ───────────────────────────────────────────────

export function createDefaultStartData(): Omit<StartNodeData, 'kind'> {
  return { label: 'Start', metadata: [] };
}

export function createDefaultTaskData(): Omit<TaskNodeData, 'kind'> {
  return { label: 'New Task', description: '', assignee: '', dueDate: '', customFields: [] };
}

export function createDefaultApprovalData(): Omit<ApprovalNodeData, 'kind'> {
  return { label: 'Approval', approverRole: 'Manager', autoApproveThreshold: 0 };
}

export function createDefaultAutomatedData(): Omit<AutomatedNodeData, 'kind'> {
  return { label: 'Automated Step', actionId: '', actionParams: {} };
}

export function createDefaultEndData(): Omit<EndNodeData, 'kind'> {
  return { label: 'End', endMessage: 'Workflow completed successfully.', showSummary: true };
}
