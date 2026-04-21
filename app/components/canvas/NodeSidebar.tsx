'use client';

import { Play, CircleDot, CheckSquare, Shield, Zap, Flag } from 'lucide-react';
import type { NodeKind } from '@/lib/types/workflow';

interface NodeTypeItem {
  kind: NodeKind;
  label: string;
  description: string;
  icon: React.ReactNode;
  lightStyle: string;
  darkStyle: string;
}

const NODE_TYPES: NodeTypeItem[] = [
  {
    kind: 'start',
    label: 'Start',
    description: 'Workflow entry point',
    icon: <Play className="w-4 h-4 fill-current" />,
    lightStyle: 'text-emerald-600 bg-emerald-50 border-emerald-200 hover:border-emerald-400',
    darkStyle:  'dark:text-emerald-400 dark:bg-emerald-500/10 dark:border-emerald-500/30 dark:hover:border-emerald-400/60',
  },
  {
    kind: 'task',
    label: 'Task',
    description: 'Human task step',
    icon: <CheckSquare className="w-4 h-4" />,
    lightStyle: 'text-blue-600 bg-blue-50 border-blue-200 hover:border-blue-400',
    darkStyle:  'dark:text-blue-400 dark:bg-blue-500/10 dark:border-blue-500/30 dark:hover:border-blue-400/60',
  },
  {
    kind: 'approval',
    label: 'Approval',
    description: 'Manager / HR approval',
    icon: <Shield className="w-4 h-4" />,
    lightStyle: 'text-purple-600 bg-purple-50 border-purple-200 hover:border-purple-400',
    darkStyle:  'dark:text-purple-400 dark:bg-purple-500/10 dark:border-purple-500/30 dark:hover:border-purple-400/60',
  },
  {
    kind: 'automated',
    label: 'Automated',
    description: 'System-triggered action',
    icon: <Zap className="w-4 h-4 fill-current" />,
    lightStyle: 'text-amber-600 bg-amber-50 border-amber-200 hover:border-amber-400',
    darkStyle:  'dark:text-amber-400 dark:bg-amber-500/10 dark:border-amber-500/30 dark:hover:border-amber-400/60',
  },
  {
    kind: 'end',
    label: 'End',
    description: 'Workflow completion',
    icon: <Flag className="w-4 h-4 fill-current" />,
    lightStyle: 'text-red-600 bg-red-50 border-red-200 hover:border-red-400',
    darkStyle:  'dark:text-red-400 dark:bg-red-500/10 dark:border-red-500/30 dark:hover:border-red-400/60',
  },
];

export function NodeSidebar() {
  function onDragStart(e: React.DragEvent, kind: NodeKind) {
    e.dataTransfer.setData('application/hr-workflow-node', kind);
    e.dataTransfer.effectAllowed = 'move';
  }

  return (
    <aside className="w-56 shrink-0 bg-white dark:bg-[#0f172a] border-r border-slate-200 dark:border-slate-700/50 flex flex-col overflow-hidden">
      <div className="px-4 py-3.5 border-b border-slate-200 dark:border-slate-700/50">
        <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">Node Types</h2>
        <p className="text-[10px] text-slate-400 dark:text-slate-600 mt-0.5">Drag onto canvas</p>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {NODE_TYPES.map((item) => (
          <div
            key={item.kind}
            draggable
            onDragStart={(e) => onDragStart(e, item.kind)}
            id={`node-palette-${item.kind}`}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl border transition-all duration-200 select-none cursor-grab active:cursor-grabbing ${item.lightStyle} ${item.darkStyle}`}
          >
            <div className="shrink-0">{item.icon}</div>
            <div className="min-w-0">
              <div className="text-sm font-semibold">{item.label}</div>
              <div className="text-[10px] text-slate-500 dark:text-slate-500 leading-tight">{item.description}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-700/50">
        <p className="text-[10px] text-slate-400 dark:text-slate-600 leading-relaxed">
          Connect nodes by dragging from their handles. Click a node to configure it.
        </p>
      </div>
    </aside>
  );
}
