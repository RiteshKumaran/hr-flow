'use client';

import { X, Trash2 } from 'lucide-react';
import { useWorkflowStore } from '@/lib/store/workflowStore';
import { StartNodeForm }         from './StartNodeForm';
import { TaskNodeForm }          from './TaskNodeForm';
import { ApprovalNodeForm }      from './ApprovalNodeForm';
import { AutomatedStepNodeForm } from './AutomatedStepNodeForm';
import { EndNodeForm }           from './EndNodeForm';
import type { WorkflowNodeData } from '@/lib/types/workflow';

const KIND_LABELS: Record<string, string> = {
  start: 'Start Node', task: 'Task Node', approval: 'Approval Node', automated: 'Automated Step', end: 'End Node',
};

const KIND_COLORS: Record<string, string> = {
  start: 'text-emerald-600 dark:text-emerald-400',
  task:  'text-blue-600 dark:text-blue-400',
  approval: 'text-purple-600 dark:text-purple-400',
  automated: 'text-amber-600 dark:text-amber-400',
  end:  'text-red-600 dark:text-red-400',
};

export function NodeFormPanel() {
  const selectedNodeId    = useWorkflowStore((s) => s.selectedNodeId);
  const nodes             = useWorkflowStore((s) => s.nodes);
  const setSelectedNodeId = useWorkflowStore((s) => s.setSelectedNodeId);
  const deleteNode        = useWorkflowStore((s) => s.deleteNode);

  const selectedNode = nodes.find((n) => n.id === selectedNodeId);

  if (!selectedNode) {
    return (
      <aside className="w-72 shrink-0 bg-white dark:bg-[#0f172a] border-l border-slate-200 dark:border-slate-700/50 flex flex-col items-center justify-center text-center p-8 gap-4">
        <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
          <svg className="w-6 h-6 text-slate-300 dark:text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
        </div>
        <p className="text-slate-400 dark:text-slate-500 text-sm leading-relaxed">Click a node on the canvas to edit its configuration.</p>
      </aside>
    );
  }

  const data      = selectedNode.data as WorkflowNodeData;
  const kindLabel = KIND_LABELS[data.kind] ?? data.kind;
  const kindColor = KIND_COLORS[data.kind] ?? 'text-slate-500';

  return (
    <aside className="w-72 shrink-0 bg-white dark:bg-[#0f172a] border-l border-slate-200 dark:border-slate-700/50 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-slate-200 dark:border-slate-700/50 shrink-0">
        <div>
          <div className={`text-xs font-semibold uppercase tracking-wider ${kindColor}`}>{kindLabel}</div>
          <div className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 font-mono">{selectedNode.id}</div>
        </div>
        <div className="flex items-center gap-1">
          <button
            id="delete-node-btn"
            type="button"
            onClick={() => deleteNode(selectedNode.id)}
            title="Delete node"
            className="p-1.5 rounded-md text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:text-red-400 dark:hover:bg-red-400/10 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <button
            id="close-form-panel-btn"
            type="button"
            onClick={() => setSelectedNodeId(null)}
            className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-white dark:hover:bg-slate-700 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Form body */}
      <div className="flex-1 overflow-y-auto p-4">
        {data.kind === 'start'     && <StartNodeForm      nodeId={selectedNode.id} data={data} />}
        {data.kind === 'task'      && <TaskNodeForm       nodeId={selectedNode.id} data={data} />}
        {data.kind === 'approval'  && <ApprovalNodeForm   nodeId={selectedNode.id} data={data} />}
        {data.kind === 'automated' && <AutomatedStepNodeForm nodeId={selectedNode.id} data={data} />}
        {data.kind === 'end'       && <EndNodeForm        nodeId={selectedNode.id} data={data} />}
      </div>

      {data.hasError && data.errorMessage && (
        <div className="mx-4 mb-4 p-3 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800/50 rounded-lg">
          <p className="text-[11px] text-red-600 dark:text-red-400 leading-relaxed">{data.errorMessage}</p>
        </div>
      )}
    </aside>
  );
}
