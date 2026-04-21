import type { AutomationAction, SimulationResult, WorkflowNode, WorkflowEdge } from '@/lib/types/workflow';

export async function fetchAutomations(): Promise<AutomationAction[]> {
  const res = await fetch('/api/automations');
  if (!res.ok) throw new Error('Failed to fetch automations');
  return res.json();
}

export async function simulateWorkflow(
  nodes: WorkflowNode[],
  edges: WorkflowEdge[]
): Promise<SimulationResult> {
  const res = await fetch('/api/simulate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nodes, edges }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ errors: ['Unknown error'] }));
    throw new Error(err.errors?.[0] ?? 'Simulation failed');
  }
  return res.json();
}
