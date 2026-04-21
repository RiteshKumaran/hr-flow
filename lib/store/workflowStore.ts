import { create } from 'zustand';
import {
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
  type NodeChange,
  type EdgeChange,
  type Connection,
} from '@xyflow/react';
import { nanoid } from 'nanoid';
import type { WorkflowNode, WorkflowEdge, WorkflowNodeData, NodeKind } from '@/lib/types/workflow';
import {
  createDefaultStartData,
  createDefaultTaskData,
  createDefaultApprovalData,
  createDefaultAutomatedData,
  createDefaultEndData,
} from '@/lib/types/workflow';

const MAX_HISTORY = 50;

interface HistoryEntry {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
}

interface WorkflowState {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  selectedNodeId: string | null;
  past: HistoryEntry[];
  future: HistoryEntry[];
  // Actions
  onNodesChange: (changes: NodeChange<WorkflowNode>[]) => void;
  onEdgesChange: (changes: EdgeChange<WorkflowEdge>[]) => void;
  onConnect: (connection: Connection) => void;
  addNode: (kind: NodeKind, position: { x: number; y: number }) => void;
  updateNodeData: (nodeId: string, data: Partial<WorkflowNodeData>) => void;
  deleteNode: (nodeId: string) => void;
  deleteEdge: (edgeId: string) => void;
  setSelectedNodeId: (id: string | null) => void;
  undo: () => void;
  redo: () => void;
  importWorkflow: (nodes: WorkflowNode[], edges: WorkflowEdge[]) => void;
  clearErrorOnNode: (nodeId: string) => void;
  setNodeError: (nodeId: string, error: string) => void;
}

function buildDefaultData(kind: NodeKind): WorkflowNodeData {
  switch (kind) {
    case 'start':     return { kind, ...createDefaultStartData() };
    case 'task':      return { kind, ...createDefaultTaskData() };
    case 'approval':  return { kind, ...createDefaultApprovalData() };
    case 'automated': return { kind, ...createDefaultAutomatedData() };
    case 'end':       return { kind, ...createDefaultEndData() };
  }
}

export const useWorkflowStore = create<WorkflowState>((set, get) => ({
  nodes: [],
  edges: [],
  selectedNodeId: null,
  past: [],
  future: [],

  onNodesChange: (changes) => {
    set((s) => ({ nodes: applyNodeChanges(changes, s.nodes) }));
  },

  onEdgesChange: (changes) => {
    set((s) => ({ edges: applyEdgeChanges(changes, s.edges) }));
  },

  onConnect: (connection) => {
    const { nodes, edges, past } = get();
    const newEdge: WorkflowEdge = {
      ...connection,
      id: `edge-${nanoid(6)}`,
      animated: true,
      style: { strokeWidth: 2 },
      type: 'smoothstep',
    };
    const newEdges = addEdge(newEdge, edges);
    set({
      edges: newEdges,
      past: [...past.slice(-MAX_HISTORY + 1), { nodes, edges }],
      future: [],
    });
  },

  addNode: (kind, position) => {
    const { nodes, edges, past } = get();
    const newNode: WorkflowNode = {
      id: `node-${nanoid(6)}`,
      type: kind,
      position,
      data: buildDefaultData(kind),
    };
    set({
      nodes: [...nodes, newNode],
      past: [...past.slice(-MAX_HISTORY + 1), { nodes, edges }],
      future: [],
    });
  },

  updateNodeData: (nodeId, data) => {
    const { nodes, edges, past } = get();
    const newNodes = nodes.map((n) =>
      n.id === nodeId ? { ...n, data: { ...n.data, ...data } as WorkflowNodeData } : n
    );
    set({
      nodes: newNodes,
      past: [...past.slice(-MAX_HISTORY + 1), { nodes, edges }],
      future: [],
    });
  },

  deleteNode: (nodeId) => {
    const { nodes, edges, past } = get();
    set({
      nodes: nodes.filter((n) => n.id !== nodeId),
      edges: edges.filter((e) => e.source !== nodeId && e.target !== nodeId),
      selectedNodeId: null,
      past: [...past.slice(-MAX_HISTORY + 1), { nodes, edges }],
      future: [],
    });
  },

  deleteEdge: (edgeId) => {
    const { nodes, edges, past } = get();
    set({
      edges: edges.filter((e) => e.id !== edgeId),
      past: [...past.slice(-MAX_HISTORY + 1), { nodes, edges }],
      future: [],
    });
  },

  setSelectedNodeId: (id) => set({ selectedNodeId: id }),

  undo: () => {
    const { past, nodes, edges, future } = get();
    if (past.length === 0) return;
    const previous = past[past.length - 1];
    set({
      nodes: previous.nodes,
      edges: previous.edges,
      past: past.slice(0, -1),
      future: [{ nodes, edges }, ...future.slice(0, MAX_HISTORY - 1)],
    });
  },

  redo: () => {
    const { future, nodes, edges, past } = get();
    if (future.length === 0) return;
    const next = future[0];
    set({
      nodes: next.nodes,
      edges: next.edges,
      future: future.slice(1),
      past: [...past.slice(-MAX_HISTORY + 1), { nodes, edges }],
    });
  },

  importWorkflow: (nodes, edges) => {
    const { nodes: currentNodes, edges: currentEdges, past } = get();
    set({
      nodes,
      edges,
      selectedNodeId: null,
      past: [...past.slice(-MAX_HISTORY + 1), { nodes: currentNodes, edges: currentEdges }],
      future: [],
    });
  },

  clearErrorOnNode: (nodeId) => {
    const { nodes } = get();
    const newNodes = nodes.map((n) =>
      n.id === nodeId ? { ...n, data: { ...n.data, hasError: false, errorMessage: undefined } } : n
    );
    set({ nodes: newNodes });
  },

  setNodeError: (nodeId, error) => {
    const { nodes } = get();
    const newNodes = nodes.map((n) =>
      n.id === nodeId ? { ...n, data: { ...n.data, hasError: true, errorMessage: error } } : n
    );
    set({ nodes: newNodes });
  },
}));
