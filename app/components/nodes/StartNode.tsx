'use client';

import { memo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { Play } from 'lucide-react';
import { clsx } from 'clsx';
import type { StartNodeData } from '@/lib/types/workflow';

function StartNode({ data, selected }: NodeProps & { data: StartNodeData }) {
  return (
    <div
      className={clsx(
        'relative flex items-center gap-3 px-5 py-3 rounded-full border-2 transition-all duration-200 bg-linear-to-r from-emerald-500 to-teal-500 text-white shadow-lg min-w-[140px]',
        selected
          ? 'border-emerald-200 shadow-emerald-400/40 shadow-xl ring-4 ring-emerald-400/25'
          : 'border-emerald-400/60 hover:border-emerald-200/80',
        data.hasError && 'border-red-400 shadow-red-400/40'
      )}
    >
      <div className="flex items-center justify-center w-7 h-7 rounded-full bg-white/20 backdrop-blur-sm shrink-0">
        <Play className="w-3.5 h-3.5 fill-white text-white" />
      </div>
      <div className="min-w-0">
        <div className="text-sm font-semibold truncate leading-tight">{data.label || 'Start'}</div>
        <div className="text-[10px] text-emerald-100/80 font-medium uppercase tracking-wider">Entry Point</div>
      </div>
      {data.hasError && (
        <div className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-white text-[10px] font-bold shadow">!</div>
      )}
      <Handle type="source" position={Position.Bottom} className="w-3! h-3! bg-emerald-300! border-2! border-white!" />
    </div>
  );
}

export default memo(StartNode);
