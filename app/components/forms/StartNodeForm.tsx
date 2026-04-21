'use client';

import { FormField, Input } from './shared/FormField';
import { KVPairEditor } from './shared/KVPairEditor';
import { useWorkflowStore } from '@/lib/store/workflowStore';
import type { StartNodeData } from '@/lib/types/workflow';

interface Props { nodeId: string; data: StartNodeData }

export function StartNodeForm({ nodeId, data }: Props) {
  function update(patch: Partial<StartNodeData>) {
    useWorkflowStore.getState().updateNodeData(nodeId, patch);
  }

  return (
    <div className="space-y-4">
      <FormField label="Title" required>
        <Input
          id={`start-title-${nodeId}`}
          value={data.label}
          onChange={(e) => update({ label: e.target.value })}
          placeholder="e.g. Onboarding Start"
        />
      </FormField>

      <FormField label="Metadata" description="Optional key-value context passed to subsequent nodes.">
        <KVPairEditor
          pairs={data.metadata}
          onChange={(metadata) => update({ metadata })}
          keyPlaceholder="e.g. department"
          valuePlaceholder="e.g. Engineering"
        />
      </FormField>
    </div>
  );
}
