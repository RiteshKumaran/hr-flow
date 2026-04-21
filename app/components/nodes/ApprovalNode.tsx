'use client';

import { memo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { ShieldCheck, Users } from 'lucide-react';
import { clsx } from 'clsx';
import type { ApprovalNodeData } from '@/lib/types/workflow';

const ROLE_LIGHT: Record<string, string> = {
  Manager:  'bg-purple-50 text-purple-700 border-purple-200',
  HRBP:     'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200',
  Director: 'bg-violet-50 text-violet-700 border-violet-200',
  VP:       'bg-indigo-50 text-indigo-700 border-indigo-200',
};
const ROLE_DARK: Record<string, string> = {
  Manager:  'dark:bg-purple-500/20 dark:text-purple-300 dark:border-purple-500/40',
  HRBP:     'dark:bg-fuchsia-500/20 dark:text-fuchsia-300 dark:border-fuchsia-500/40',
  Director: 'dark:bg-violet-500/20 dark:text-violet-300 dark:border-violet-500/40',
  VP:       'dark:bg-indigo-500/20 dark:text-indigo-300 dark:border-indigo-500/40',
};

function ApprovalNode({ data, selected }: NodeProps & { data: ApprovalNodeData }) {
  const roleLt = ROLE_LIGHT[data.approverRole] ?? 'bg-purple-50 text-purple-700 border-purple-200';
  const roleDk = ROLE_DARK[data.approverRole]  ?? 'dark:bg-purple-500/20 dark:text-purple-300 dark:border-purple-500/40';

  return (
    <div
      className={clsx(
        'relative bg-white dark:bg-[#1e293b] border rounded-xl shadow-md dark:shadow-lg min-w-[220px] max-w-[260px] transition-all duration-200 overflow-hidden',
        selected
          ? 'border-purple-400 shadow-purple-500/20 dark:shadow-purple-500/30 shadow-xl ring-4 ring-purple-400/15 dark:ring-purple-400/20'
          : 'border-slate-200 dark:border-slate-600/60 hover:border-purple-300 dark:hover:border-purple-400/50',
        data.hasError && 'border-red-400'
      )}
    >
      <div className="flex items-center gap-2.5 px-3.5 py-2.5 bg-purple-50 dark:bg-purple-600/20 border-b border-purple-100 dark:border-purple-500/20">
        <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-purple-100 dark:bg-purple-500/30 shrink-0">
          <ShieldCheck className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-sm font-semibold text-slate-800 dark:text-white truncate">{data.label || 'Approval'}</div>
          <div className="text-[10px] text-purple-600/70 dark:text-purple-300/70 uppercase tracking-wider font-medium">Approval Step</div>
        </div>
        {data.hasError && (
          <div className="w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-white text-[10px] font-bold shrink-0">!</div>
        )}
      </div>

      <div className="px-3.5 py-2.5 space-y-1.5">
        <div className="flex items-center gap-2 flex-wrap">
          <div className={clsx('flex items-center gap-1.5 text-[10px] rounded-full px-2 py-0.5 border font-medium', roleLt, roleDk)}>
            <Users className="w-2.5 h-2.5" />
            {data.approverRole || 'Manager'}
          </div>
          {data.autoApproveThreshold > 0 && (
            <div className="text-[10px] bg-amber-50 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30 rounded-full px-2 py-0.5 font-medium">
              Auto ≥ {data.autoApproveThreshold}%
            </div>
          )}
        </div>
      </div>

      <Handle type="target" position={Position.Top}    className="w-3! h-3! bg-purple-400! border-2! border-white!" />
      <Handle type="source" position={Position.Bottom} className="w-3! h-3! bg-purple-400! border-2! border-white!" />
    </div>
  );
}

export default memo(ApprovalNode);
