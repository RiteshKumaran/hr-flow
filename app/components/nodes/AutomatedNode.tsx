'use client';

import { memo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { Zap } from 'lucide-react';
import { clsx } from 'clsx';
import type { AutomatedNodeData } from '@/lib/types/workflow';

const ACTION_LABELS: Record<string, string> = {
  send_email:    'Send Email',
  generate_doc:  'Generate Doc',
  notify_slack:  'Notify Slack',
  create_ticket: 'Create Ticket',
  send_sms:      'Send SMS',
  update_hrms:   'Update HRMS',
};

function AutomatedNode({ data, selected }: NodeProps & { data: AutomatedNodeData }) {
  const actionLabel = ACTION_LABELS[data.actionId] ?? data.actionId ?? 'Select an action';
  const paramCount  = Object.keys(data.actionParams ?? {}).filter((k) => data.actionParams[k]).length;

  return (
    <div
      className={clsx(
        'relative bg-white dark:bg-[#1e293b] border rounded-xl shadow-md dark:shadow-lg min-w-[220px] max-w-[260px] transition-all duration-200 overflow-hidden',
        selected
          ? 'border-amber-400 shadow-amber-500/20 dark:shadow-amber-500/30 shadow-xl ring-4 ring-amber-400/15 dark:ring-amber-400/20'
          : 'border-slate-200 dark:border-slate-600/60 hover:border-amber-300 dark:hover:border-amber-400/50',
        data.hasError && 'border-red-400'
      )}
    >
      <div className="flex items-center gap-2.5 px-3.5 py-2.5 bg-amber-50 dark:bg-amber-600/20 border-b border-amber-100 dark:border-amber-500/20">
        <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-amber-100 dark:bg-amber-500/30 shrink-0">
          <Zap className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 fill-amber-600 dark:fill-amber-400" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-sm font-semibold text-slate-800 dark:text-white truncate">{data.label || 'Automated Step'}</div>
          <div className="text-[10px] text-amber-600/70 dark:text-amber-300/70 uppercase tracking-wider font-medium">System Action</div>
        </div>
        {data.hasError && (
          <div className="w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-white text-[10px] font-bold shrink-0">!</div>
        )}
      </div>

      <div className="px-3.5 py-2.5 space-y-1.5">
        <div className="flex items-center gap-2 flex-wrap">
          <div className={clsx(
            'text-[10px] rounded-full px-2 py-0.5 border font-medium',
            data.actionId
              ? 'bg-amber-50 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-500/40'
              : 'bg-slate-100 dark:bg-slate-700/40 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-600/40'
          )}>
            {actionLabel}
          </div>
          {paramCount > 0 && (
            <div className="text-[10px] bg-slate-100 dark:bg-slate-700/60 text-slate-600 dark:text-slate-300 rounded-full px-2 py-0.5">
              {paramCount} param{paramCount !== 1 && 's'} set
            </div>
          )}
        </div>
      </div>

      <Handle type="target" position={Position.Top}    className="w-3! h-3! bg-amber-400! border-2! border-white!" />
      <Handle type="source" position={Position.Bottom} className="w-3! h-3! bg-amber-400! border-2! border-white!" />
    </div>
  );
}

export default memo(AutomatedNode);
