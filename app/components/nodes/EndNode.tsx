'use client';

import { memo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { Flag } from 'lucide-react';
import { clsx } from 'clsx';
import type { EndNodeData } from '@/lib/types/workflow';

function EndNode({ data, selected }: NodeProps & { data: EndNodeData }) {
  return (
    <div
      className={clsx(
        'relative flex items-center gap-3 px-5 py-3 rounded-full border-2 transition-all duration-200 bg-linear-to-r from-rose-600 to-red-500 text-white shadow-lg min-w-[140px]',
        selected
          ? 'border-red-200 shadow-red-400/40 shadow-xl ring-4 ring-red-400/25'
          : 'border-red-400/60 hover:border-red-200/80',
        data.hasError && 'border-yellow-400 shadow-yellow-400/40'
      )}
    >
      <div className="flex items-center justify-center w-7 h-7 rounded-full bg-white/20 backdrop-blur-sm shrink-0">
        <Flag className="w-3.5 h-3.5 fill-white text-white" />
      </div>
      <div className="min-w-0">
        <div className="text-sm font-semibold truncate leading-tight">{data.label || 'End'}</div>
        <div className="text-[10px] text-red-100/80 font-medium uppercase tracking-wider">
          {data.showSummary ? 'With Summary' : 'Completion'}
        </div>
      </div>
      {data.hasError && (
        <div className="absolute -top-2 -right-2 w-5 h-5 bg-yellow-400 rounded-full flex items-center justify-center text-slate-900 text-[10px] font-bold shadow">!</div>
      )}
      <Handle type="target" position={Position.Top} className="w-3! h-3! bg-red-300! border-2! border-white!" />
    </div>
  );
}

export default memo(EndNode);
