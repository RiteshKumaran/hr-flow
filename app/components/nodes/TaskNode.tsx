'use client';

import { memo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { UserCheck, Calendar, User } from 'lucide-react';
import { clsx } from 'clsx';
import type { TaskNodeData } from '@/lib/types/workflow';

function TaskNode({ data, selected }: NodeProps & { data: TaskNodeData }) {
  return (
    <div
      className={clsx(
        'relative bg-white dark:bg-[#1e293b] border rounded-xl shadow-md dark:shadow-lg min-w-[220px] max-w-[260px] transition-all duration-200 overflow-hidden',
        selected
          ? 'border-blue-400 shadow-blue-500/20 dark:shadow-blue-500/30 shadow-xl ring-4 ring-blue-400/15 dark:ring-blue-400/20'
          : 'border-slate-200 dark:border-slate-600/60 hover:border-blue-300 dark:hover:border-blue-400/50',
        data.hasError && 'border-red-400 shadow-red-400/20'
      )}
    >
      <div className="flex items-center gap-2.5 px-3.5 py-2.5 bg-blue-50 dark:bg-blue-600/20 border-b border-blue-100 dark:border-blue-500/20">
        <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-blue-100 dark:bg-blue-500/30 shrink-0">
          <UserCheck className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-sm font-semibold text-slate-800 dark:text-white truncate">{data.label || 'Task'}</div>
          <div className="text-[10px] text-blue-600/70 dark:text-blue-300/70 uppercase tracking-wider font-medium">Human Task</div>
        </div>
        {data.hasError && (
          <div className="w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-white text-[10px] font-bold shrink-0">!</div>
        )}
      </div>

      <div className="px-3.5 py-2.5 space-y-1.5">
        {data.description && (
          <p className="text-[11px] text-slate-500 dark:text-slate-300/80 leading-relaxed line-clamp-2">{data.description}</p>
        )}
        <div className="flex items-center gap-3 flex-wrap">
          {data.assignee && (
            <div className="flex items-center gap-1 text-[10px] text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-700/60 rounded-full px-2 py-0.5">
              <User className="w-2.5 h-2.5 text-blue-500 dark:text-blue-400" />
              <span className="truncate max-w-[80px]">{data.assignee}</span>
            </div>
          )}
          {data.dueDate && (
            <div className="flex items-center gap-1 text-[10px] text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-700/60 rounded-full px-2 py-0.5">
              <Calendar className="w-2.5 h-2.5 text-amber-500 dark:text-amber-400" />
              <span>{data.dueDate}</span>
            </div>
          )}
        </div>
      </div>

      <Handle type="target" position={Position.Top}    className="w-3! h-3! bg-blue-400! border-2! border-white!" />
      <Handle type="source" position={Position.Bottom} className="w-3! h-3! bg-blue-400! border-2! border-white!" />
    </div>
  );
}

export default memo(TaskNode);
