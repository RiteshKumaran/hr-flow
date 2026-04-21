'use client';

import { FormField, Input, Textarea } from './shared/FormField';
import { KVPairEditor } from './shared/KVPairEditor';
import { useWorkflowStore } from '@/lib/store/workflowStore';
import type { TaskNodeData } from '@/lib/types/workflow';

interface Props { nodeId: string; data: TaskNodeData }

export function TaskNodeForm({ nodeId, data }: Props) {
  function update(patch: Partial<TaskNodeData>) {
    useWorkflowStore.getState().updateNodeData(nodeId, patch);
  }

  return (
    <div className="space-y-4">
      <FormField label="Title" required>
        <Input
          id={`task-title-${nodeId}`}
          value={data.label}
          onChange={(e) => update({ label: e.target.value })}
          placeholder="e.g. Collect Documents"
        />
      </FormField>

      <FormField label="Description">
        <Textarea
          id={`task-desc-${nodeId}`}
          value={data.description}
          onChange={(e) => update({ description: e.target.value })}
          placeholder="Describe what needs to be completed..."
        />
      </FormField>

      <div className="grid grid-cols-2 gap-3">
        <FormField label="Assignee">
          <Input
            id={`task-assignee-${nodeId}`}
            value={data.assignee}
            onChange={(e) => update({ assignee: e.target.value })}
            placeholder="e.g. HR Manager"
          />
        </FormField>

        <FormField label="Due Date">
          <Input
            id={`task-due-${nodeId}`}
            type="date"
            value={data.dueDate}
            onChange={(e) => update({ dueDate: e.target.value })}
          />
        </FormField>
      </div>

      <FormField label="Custom Fields" description="Additional task-specific metadata.">
        <KVPairEditor
          pairs={data.customFields}
          onChange={(customFields) => update({ customFields })}
          keyPlaceholder="Field name"
          valuePlaceholder="Value"
        />
      </FormField>
    </div>
  );
}
