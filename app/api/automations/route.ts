import type { AutomationAction } from '@/lib/types/workflow';

const AUTOMATIONS: AutomationAction[] = [
  { id: 'send_email',      label: 'Send Email',          params: ['to', 'subject', 'body'] },
  { id: 'generate_doc',    label: 'Generate Document',   params: ['template', 'recipient'] },
  { id: 'notify_slack',    label: 'Notify Slack',        params: ['channel', 'message'] },
  { id: 'create_ticket',   label: 'Create JIRA Ticket',  params: ['project', 'summary', 'priority'] },
  { id: 'send_sms',        label: 'Send SMS',            params: ['to', 'message'] },
  { id: 'update_hrms',     label: 'Update HRMS Record',  params: ['employee_id', 'field', 'value'] },
];

export async function GET() {
  // Simulate slight network delay for realism
  await new Promise((r) => setTimeout(r, 80));
  return Response.json(AUTOMATIONS);
}
