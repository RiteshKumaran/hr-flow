'use client';

import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { FormField, Input, Select } from './shared/FormField';
import { useWorkflowStore } from '@/lib/store/workflowStore';
import { fetchAutomations } from '@/lib/api/workflowApi';
import type { AutomatedNodeData, AutomationAction } from '@/lib/types/workflow';

interface Props { nodeId: string; data: AutomatedNodeData }

export function AutomatedStepNodeForm({ nodeId, data }: Props) {
  const [actions, setActions] = useState<AutomationAction[]>([]);
  const [loading, setLoading] = useState(true);

  function update(patch: Partial<AutomatedNodeData>) {
    useWorkflowStore.getState().updateNodeData(nodeId, patch);
  }

  useEffect(() => {
    fetchAutomations()
      .then(setActions)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const selectedAction = actions.find((a) => a.id === data.actionId);

  function handleActionChange(actionId: string) {
    const action = actions.find((a) => a.id === actionId);
    const freshParams: Record<string, string> = {};
    action?.params.forEach((p) => { freshParams[p] = ''; });
    update({ actionId, actionParams: freshParams });
  }

  const actionOptions = [
    { value: '', label: '— Select an action —' },
    ...actions.map((a) => ({ value: a.id, label: a.label })),
  ];

  return (
    <div className="space-y-4">
      <FormField label="Title" required>
        <Input
          id={`auto-title-${nodeId}`}
          value={data.label}
          onChange={(e) => update({ label: e.target.value })}
          placeholder="e.g. Send Welcome Email"
        />
      </FormField>

      <FormField label="Action" description="Choose a system action from the mock API.">
        {loading ? (
          <div className="flex items-center gap-2 text-slate-400 text-sm py-2">
            <Loader2 className="w-4 h-4 animate-spin" /> Loading actions…
          </div>
        ) : (
          <Select
            id={`auto-action-${nodeId}`}
            value={data.actionId}
            options={actionOptions}
            onChange={(e) => handleActionChange(e.target.value)}
          />
        )}
      </FormField>

      {selectedAction && selectedAction.params.length > 0 && (
        <div className="space-y-3">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-700 pb-1.5">
            Action Parameters
          </div>
          {selectedAction.params.map((param) => (
            <FormField key={param} label={param.replace(/_/g, ' ')}>
              <Input
                id={`auto-param-${nodeId}-${param}`}
                value={data.actionParams?.[param] ?? ''}
                onChange={(e) =>
                  update({ actionParams: { ...data.actionParams, [param]: e.target.value } })
                }
                placeholder={`Enter ${param.replace(/_/g, ' ')}`}
              />
            </FormField>
          ))}
        </div>
      )}
    </div>
  );
}
