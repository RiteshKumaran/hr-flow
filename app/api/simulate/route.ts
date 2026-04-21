import type {
  WorkflowNode,
  WorkflowEdge,
  SimulationResult,
  SimulationStep,
  WorkflowNodeData,
} from '@/lib/types/workflow';

interface SimulateBody {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
}

// ─── Graph helpers ─────────────────────────────────────────────────────────────

function adjacencyList(nodes: WorkflowNode[], edges: WorkflowEdge[]) {
  const map = new Map<string, string[]>();
  nodes.forEach((n) => map.set(n.id, []));
  edges.forEach((e) => map.get(e.source)?.push(e.target));
  return map;
}

function detectCycle(nodes: WorkflowNode[], adj: Map<string, string[]>): boolean {
  const visited = new Set<string>();
  const stack = new Set<string>();

  function dfs(id: string): boolean {
    if (stack.has(id)) return true;
    if (visited.has(id)) return false;
    visited.add(id);
    stack.add(id);
    for (const neighbor of adj.get(id) ?? []) {
      if (dfs(neighbor)) return true;
    }
    stack.delete(id);
    return false;
  }

  for (const n of nodes) {
    if (dfs(n.id)) return true;
  }
  return false;
}

function topologicalOrder(nodes: WorkflowNode[], adj: Map<string, string[]>): string[] {
  const inDegree = new Map<string, number>();
  nodes.forEach((n) => inDegree.set(n.id, 0));
  adj.forEach((targets) => targets.forEach((t) => inDegree.set(t, (inDegree.get(t) ?? 0) + 1)));

  const queue: string[] = [];
  inDegree.forEach((deg, id) => { if (deg === 0) queue.push(id); });

  const result: string[] = [];
  while (queue.length > 0) {
    const curr = queue.shift()!;
    result.push(curr);
    for (const neighbor of adj.get(curr) ?? []) {
      const deg = (inDegree.get(neighbor) ?? 1) - 1;
      inDegree.set(neighbor, deg);
      if (deg === 0) queue.push(neighbor);
    }
  }
  return result;
}

// ─── Step log generator per kind ──────────────────────────────────────────────

function buildStepLog(data: WorkflowNodeData): string {
  switch (data.kind) {
    case 'start':
      return `Workflow initiated: "${data.label}"`;
    case 'task':
      return `Task "${data.label}" assigned to ${data.assignee || 'Unassigned'}.${data.dueDate ? ` Due: ${data.dueDate}` : ''}`;
    case 'approval':
      return `Approval step "${data.label}" sent to ${data.approverRole}.${data.autoApproveThreshold > 0 ? ` Auto-approve threshold: ${data.autoApproveThreshold}%` : ''}`;
    case 'automated':
      return `Automated action "${data.label}" triggered${data.actionId ? ` (${data.actionId})` : ''}.`;
    case 'end':
      return `Workflow completed. ${data.endMessage || ''}${data.showSummary ? ' Summary generated.' : ''}`;
    default:
      return 'Step executed.';
  }
}

// ─── Route Handler ─────────────────────────────────────────────────────────────

export async function POST(req: Request) {
  let body: SimulateBody;
  try {
    body = await req.json();
  } catch {
    return Response.json({ success: false, errors: ['Invalid JSON body'] }, { status: 400 });
  }

  const { nodes = [], edges = [] } = body;
  const errors: string[] = [];

  // ── Validation ───────────────────────────────────────────────────────────────

  const startNodes = nodes.filter((n) => n.data.kind === 'start');
  const endNodes   = nodes.filter((n) => n.data.kind === 'end');

  if (startNodes.length === 0) errors.push('Workflow must have at least one Start node.');
  if (startNodes.length > 1)   errors.push('Workflow can only have one Start node.');
  if (endNodes.length === 0)   errors.push('Workflow must have at least one End node.');

  const nodeIds = new Set(nodes.map((n) => n.id));
  const danglingEdges = edges.filter((e) => !nodeIds.has(e.source) || !nodeIds.has(e.target));
  if (danglingEdges.length > 0) errors.push(`${danglingEdges.length} edge(s) connect to missing nodes.`);

  const disconnectedNodes = nodes.filter((n) => {
    if (n.data.kind === 'start') return false;
    const hasIncoming = edges.some((e) => e.target === n.id);
    return !hasIncoming;
  });
  if (disconnectedNodes.length > 0) {
    errors.push(`Disconnected nodes: ${disconnectedNodes.map((n) => n.data.label).join(', ')}`);
  }

  const adj = adjacencyList(nodes, edges);
  if (detectCycle(nodes, adj)) errors.push('Workflow contains a cycle — execution would loop forever.');

  if (errors.length > 0) {
    return Response.json({ success: false, steps: [], errors, totalDurationMs: 0 }, { status: 422 });
  }

  // ── Simulation ───────────────────────────────────────────────────────────────

  await new Promise((r) => setTimeout(r, 200)); // mock latency

  const order = topologicalOrder(nodes, adj);
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  const steps: SimulationStep[] = order.map((id) => {
    const node = nodeMap.get(id)!;
    const durationMs = Math.floor(Math.random() * 300) + 50;
    return {
      nodeId: id,
      label:  node.data.label,
      kind:   node.data.kind,
      status: 'completed',
      log:    buildStepLog(node.data),
      durationMs,
    };
  });

  const totalDurationMs = steps.reduce((acc, s) => acc + (s.durationMs ?? 0), 0);

  return Response.json({ success: true, steps, errors: [], totalDurationMs });
}
