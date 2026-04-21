'use client';

import { nanoid } from 'nanoid';
import { Plus, Trash2 } from 'lucide-react';
import type { KVPair } from '@/lib/types/workflow';
import { Input } from './FormField';

interface KVPairEditorProps {
  pairs: KVPair[];
  onChange: (pairs: KVPair[]) => void;
  keyPlaceholder?: string;
  valuePlaceholder?: string;
}

export function KVPairEditor({
  pairs,
  onChange,
  keyPlaceholder = 'Key',
  valuePlaceholder = 'Value',
}: KVPairEditorProps) {
  const addRow    = () => onChange([...pairs, { id: nanoid(6), key: '', value: '' }]);
  const removeRow = (id: string) => onChange(pairs.filter((p) => p.id !== id));
  const updateRow = (id: string, field: 'key' | 'value', value: string) =>
    onChange(pairs.map((p) => (p.id === id ? { ...p, [field]: value } : p)));

  return (
    <div className="flex flex-col gap-2">
      {pairs.map((pair) => (
        <div key={pair.id} className="flex items-center gap-1.5">
          <Input value={pair.key}   onChange={(e) => updateRow(pair.id, 'key',   e.target.value)} placeholder={keyPlaceholder}   className="flex-1 text-xs py-1.5" />
          <span className="text-slate-400 dark:text-slate-500 text-xs">:</span>
          <Input value={pair.value} onChange={(e) => updateRow(pair.id, 'value', e.target.value)} placeholder={valuePlaceholder} className="flex-1 text-xs py-1.5" />
          <button
            type="button"
            onClick={() => removeRow(pair.id)}
            className="shrink-0 p-1.5 rounded-md text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:text-red-400 dark:hover:bg-red-400/10 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={addRow}
        className="flex items-center gap-1.5 text-xs text-blue-500 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors mt-0.5 self-start"
      >
        <Plus className="w-3.5 h-3.5" />
        Add field
      </button>
    </div>
  );
}
