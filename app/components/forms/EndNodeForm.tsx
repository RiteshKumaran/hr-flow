'use client';

import { FormField, Input, Textarea, Toggle } from './shared/FormField';
import { useWorkflowStore } from '@/lib/store/workflowStore';
import type { EndNodeData } from '@/lib/types/workflow';

interface Props { nodeId: string; data: EndNodeData }

export function EndNodeForm({ nodeId, data }: Props) {
  function update(patch: Partial<EndNodeData>) {
    useWorkflowStore.getState().updateNodeData(nodeId, patch);
  }

  return (
    <div className="space-y-4">
      <FormField label="Title" required>
        <Input
          id={`end-title-${nodeId}`}
          value={data.label}
          onChange={(e) => update({ label: e.target.value })}
          placeholder="e.g. Onboarding Complete"
        />
      </FormField>

      <FormField label="Completion Message" description="Shown to the initiator when the workflow ends.">
        <Textarea
          id={`end-message-${nodeId}`}
          value={data.endMessage}
          onChange={(e) => update({ endMessage: e.target.value })}
          placeholder="e.g. Onboarding workflow completed successfully."
        />
      </FormField>

      <FormField label="Generate Summary Report" description="Automatically generate a summary of all completed steps.">
        <div className="flex items-center gap-3">
          <Toggle
            checked={data.showSummary}
            onChange={(checked) => update({ showSummary: checked })}
            label="Generate summary"
          />
          <span className="text-sm text-slate-400">{data.showSummary ? 'Enabled' : 'Disabled'}</span>
        </div>
      </FormField>
    </div>
  );
}
