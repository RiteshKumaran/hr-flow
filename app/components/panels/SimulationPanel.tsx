'use client';

import { useState } from 'react';
import { X, Play, CheckCircle, XCircle, AlertTriangle, Loader2, Clock } from 'lucide-react';
import { simulateWorkflow } from '@/lib/api/workflowApi';
import { useWorkflowStore } from '@/lib/store/workflowStore';
import type { SimulationResult, SimulationStep } from '@/lib/types/workflow';
import { clsx } from 'clsx';

interface Props { onClose: () => void }

const KIND_LIGHT: Record<string, string> = {
  start:     'bg-emerald-50 text-emerald-700 border-emerald-200',
  task:      'bg-blue-50 text-blue-700 border-blue-200',
  approval:  'bg-purple-50 text-purple-700 border-purple-200',
  automated: 'bg-amber-50 text-amber-700 border-amber-200',
  end:       'bg-red-50 text-red-700 border-red-200',
};
const KIND_DARK: Record<string, string> = {
  start:     'dark:bg-emerald-500/20 dark:text-emerald-400 dark:border-emerald-500/30',
  task:      'dark:bg-blue-500/20 dark:text-blue-400 dark:border-blue-500/30',
  approval:  'dark:bg-purple-500/20 dark:text-purple-400 dark:border-purple-500/30',
  automated: 'dark:bg-amber-500/20 dark:text-amber-400 dark:border-amber-500/30',
  end:       'dark:bg-red-500/20 dark:text-red-400 dark:border-red-500/30',
};

function StepCard({ step, index }: { step: SimulationStep; index: number }) {
  const light = KIND_LIGHT[step.kind] ?? 'bg-slate-50 text-slate-700 border-slate-200';
  const dark  = KIND_DARK[step.kind]  ?? 'dark:bg-slate-700/20 dark:text-slate-400 dark:border-slate-600/30';
  return (
    <div className="flex gap-3 items-start">
      <div className="flex flex-col items-center shrink-0 mt-1">
        <div className={clsx('w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border', light, dark)}>
          {index + 1}
        </div>
        <div className="w-px flex-1 mt-1.5 bg-slate-200 dark:bg-slate-700/60 min-h-[16px]" />
      </div>
      <div className="flex-1 pb-4">
        <div className="flex items-center gap-2 mb-0.5 flex-wrap">
          <span className="text-sm font-semibold text-slate-800 dark:text-white">{step.label}</span>
          <span className={clsx('text-[10px] px-1.5 py-0.5 rounded-full border uppercase tracking-wide font-medium', light, dark)}>
            {step.kind}
          </span>
          {step.durationMs && (
            <span className="flex items-center gap-1 text-[10px] text-slate-400 ml-auto">
              <Clock className="w-3 h-3" />{step.durationMs}ms
            </span>
          )}
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{step.log}</p>
        <div className="flex items-center gap-1 mt-1">
          <CheckCircle className="w-3 h-3 text-emerald-500 dark:text-emerald-400" />
          <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">Completed</span>
        </div>
      </div>
    </div>
  );
}

export function SimulationPanel({ onClose }: Props) {
  const nodes = useWorkflowStore((s) => s.nodes);
  const edges = useWorkflowStore((s) => s.edges);
  const [result,   setResult]   = useState<SimulationResult | null>(null);
  const [loading,  setLoading]  = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  async function runSimulation() {
    setLoading(true); setResult(null); setApiError(null);
    try { setResult(await simulateWorkflow(nodes, edges)); }
    catch (err) { setApiError(err instanceof Error ? err.message : 'Simulation failed'); }
    finally { setLoading(false); }
  }

  return (
    <div className="fixed inset-0 z-50 flex" aria-modal="true" role="dialog" aria-labelledby="sim-title">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <aside className="relative ml-auto w-[480px] h-full bg-white dark:bg-[#0f172a] border-l border-slate-200 dark:border-slate-700/50 flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-700/50 shrink-0">
          <div>
            <h2 id="sim-title" className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <Play className="w-4 h-4 text-emerald-500" />
              Workflow Sandbox
            </h2>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">Simulate and validate your workflow</p>
          </div>
          <button id="close-simulation-btn" onClick={onClose}
            className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-white dark:hover:bg-slate-700 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Stats */}
        <div className="flex gap-px shrink-0 border-b border-slate-200 dark:border-slate-700/50">
          {[
            { label: 'Nodes', value: nodes.length },
            { label: 'Edges', value: edges.length },
            { label: 'Start', value: nodes.filter(n => n.data.kind === 'start').length },
            { label: 'End',   value: nodes.filter(n => n.data.kind === 'end').length },
          ].map((s) => (
            <div key={s.label} className="flex-1 text-center py-2.5 bg-slate-50 dark:bg-slate-800/40">
              <div className="text-lg font-bold text-slate-800 dark:text-white">{s.value}</div>
              <div className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {!result && !loading && !apiError && (
            <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
              <div className="w-16 h-16 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 flex items-center justify-center">
                <Play className="w-7 h-7 text-emerald-500 dark:text-emerald-400" />
              </div>
              <div>
                <p className="text-slate-700 dark:text-slate-300 font-medium">Ready to simulate</p>
                <p className="text-sm text-slate-400 dark:text-slate-500 mt-1">Click "Run Simulation" to validate and execute your workflow step-by-step.</p>
              </div>
            </div>
          )}

          {loading && (
            <div className="flex flex-col items-center justify-center h-full gap-4">
              <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
              <p className="text-slate-500 dark:text-slate-400 text-sm">Executing workflow…</p>
            </div>
          )}

          {apiError && !loading && (
            <div className="p-4 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800/50 rounded-xl flex items-start gap-3">
              <XCircle className="w-5 h-5 text-red-500 dark:text-red-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-red-600 dark:text-red-400">Simulation Failed</p>
                <p className="text-xs text-red-500/80 dark:text-red-300/80 mt-0.5">{apiError}</p>
              </div>
            </div>
          )}

          {result && !loading && (
            <div className="space-y-5">
              {result.success ? (
                <div className="flex items-center gap-3 p-3.5 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/50 rounded-xl">
                  <CheckCircle className="w-5 h-5 text-emerald-500 dark:text-emerald-400 shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">Simulation Successful</p>
                    <p className="text-xs text-emerald-600/70 dark:text-emerald-300/70">Total: {result.totalDurationMs}ms · {result.steps.length} step{result.steps.length !== 1 && 's'}</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800/50 rounded-xl">
                    <XCircle className="w-5 h-5 text-red-500 dark:text-red-400 shrink-0" />
                    <p className="text-sm font-semibold text-red-600 dark:text-red-400">Validation Failed</p>
                  </div>
                  <ul className="space-y-1.5">
                    {result.errors.map((err, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/30 rounded-lg p-2.5">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400 shrink-0 mt-0.5" />
                        {err}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {result.steps.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-3">Execution Log</h3>
                  {result.steps.map((step, i) => <StepCard key={step.nodeId} step={step} index={i} />)}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="shrink-0 px-5 pb-5 pt-3 border-t border-slate-200 dark:border-slate-700/50">
          <button
            id="run-simulation-btn"
            onClick={runSimulation}
            disabled={loading || nodes.length === 0}
            className="w-full flex items-center justify-center gap-2 bg-linear-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:from-slate-300 disabled:to-slate-300 dark:disabled:from-slate-700 dark:disabled:to-slate-700 disabled:text-slate-400 dark:disabled:text-slate-500 text-white font-semibold rounded-xl py-2.5 text-sm transition-all duration-200 shadow-lg shadow-emerald-900/10"
          >
            {loading ? <><Loader2 className="w-4 h-4 animate-spin" />Running…</>
                     : <><Play className="w-4 h-4 fill-current" />Run Simulation</>}
          </button>
        </div>
      </aside>
    </div>
  );
}
