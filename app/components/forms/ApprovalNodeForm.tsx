'use client';

import { FormField, Input, Select } from './shared/FormField';
import { useWorkflowStore } from '@/lib/store/workflowStore';
import type { ApprovalNodeData } from '@/lib/types/workflow';

const ROLE_OPTIONS = [
  { value: 'Manager',  label: 'Manager' },
  { value: 'HRBP',     label: 'HRBP' },
  { value: 'Director', label: 'Director' },
  { value: 'VP',       label: 'VP' },
];

interface Props { nodeId: string; data: ApprovalNodeData }

export function ApprovalNodeForm({ nodeId, data }: Props) {
  function update(patch: Partial<ApprovalNodeData>) {
    useWorkflowStore.getState().updateNodeData(nodeId, patch);
  }

  return (
    <div className="space-y-4">
      <FormField label="Title" required>
        <Input
          id={`approval-title-${nodeId}`}
          value={data.label}
          onChange={(e) => update({ label: e.target.value })}
          placeholder="e.g. Manager Approval"
        />
      </FormField>

      <FormField label="Approver Role" description="The role responsible for this approval step.">
        <Select
          id={`approval-role-${nodeId}`}
          value={data.approverRole}
          options={ROLE_OPTIONS}
          onChange={(e) => update({ approverRole: e.target.value as ApprovalNodeData['approverRole'] })}
        />
      </FormField>

      <FormField
        label="Auto-Approve Threshold (%)"
        description="Set to 0 to disable. If approval score exceeds this, step is auto-approved."
      >
        <Input
          id={`approval-threshold-${nodeId}`}
          type="number"
          min={0}
          max={100}
          value={data.autoApproveThreshold}
          onChange={(e) => update({ autoApproveThreshold: Number(e.target.value) })}
          placeholder="0"
        />
      </FormField>
    </div>
  );
}
