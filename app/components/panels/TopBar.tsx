'use client';

import { useState, useRef } from 'react';
import {
  Play, Download, Upload, Undo2, Redo2, LayoutDashboard,
  ChevronDown, Briefcase, Sun, Moon
} from 'lucide-react';
import { useWorkflowStore } from '@/lib/store/workflowStore';
import { useThemeStore }    from '@/lib/store/themeStore';
import type { WorkflowNode, WorkflowEdge } from '@/lib/types/workflow';
import dagre from '@dagrejs/dagre';

const NODE_WIDTH  = 260;
const NODE_HEIGHT = 100;

function autoLayout(nodes: WorkflowNode[], edges: WorkflowEdge[]): WorkflowNode[] {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({ rankdir: 'TB', nodesep: 60, ranksep: 80 });
  nodes.forEach((n) => g.setNode(n.id, { width: NODE_WIDTH, height: NODE_HEIGHT }));
  edges.forEach((e) => g.setEdge(e.source, e.target));
  dagre.layout(g);
  return nodes.map((n) => {
    const pos = g.node(n.id);
    return { ...n, position: { x: pos.x - NODE_WIDTH / 2, y: pos.y - NODE_HEIGHT / 2 } };
  });
}

interface Props { onOpenSimulation: () => void }

export function TopBar({ onOpenSimulation }: Props) {
  const [workflowName, setWorkflowName] = useState('Untitled Workflow');
  const [editingName,  setEditingName]  = useState(false);

  const { nodes, edges, undo, redo, past, future, importWorkflow } = useWorkflowStore();
  const { isDark, toggle: toggleTheme } = useThemeStore();
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleExport() {
    const payload = { name: workflowName, nodes, edges };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url; a.download = `${workflowName.replace(/\s+/g, '-').toLowerCase()}.json`; a.click();
    URL.revokeObjectURL(url);
  }

  function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target?.result as string);
        if (parsed.nodes && parsed.edges) {
          importWorkflow(parsed.nodes, parsed.edges);
          if (parsed.name) setWorkflowName(parsed.name);
        }
      } catch { alert('Invalid workflow JSON file.'); }
    };
    reader.readAsText(file); e.target.value = '';
  }

  function handleAutoLayout() {
    if (nodes.length === 0) return;
    importWorkflow(autoLayout(nodes, edges), edges);
  }

  const btnBase = 'p-2 rounded-lg transition-colors text-slate-500 hover:text-slate-800 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-700';
  const divider = 'w-px h-5 bg-slate-200 dark:bg-slate-700 mx-1';

  return (
    <header className="flex items-center justify-between px-4 py-2.5 bg-white dark:bg-[#0b1629] border-b border-slate-200 dark:border-slate-700/50 shrink-0 z-10 shadow-sm dark:shadow-none">
      {/* Left */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-linear-to-br from-blue-600 to-violet-600 flex items-center justify-center shadow-inner shrink-0">
            <Briefcase className="w-4 h-4 text-white" />
          </div>
          <span className="text-sm font-bold text-slate-800 dark:text-white tracking-tight hidden sm:inline">FlowHR</span>
        </div>

        <div className={divider} />

        {editingName ? (
          <input
            id="workflow-name-input"
            autoFocus
            className="bg-slate-50 dark:bg-slate-800 border border-blue-500 rounded-lg px-3 py-1 text-sm font-semibold text-slate-800 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500/50 w-48"
            value={workflowName}
            onChange={(e) => setWorkflowName(e.target.value)}
            onBlur={() => setEditingName(false)}
            onKeyDown={(e) => { if (e.key === 'Enter') setEditingName(false); }}
          />
        ) : (
          <button
            id="workflow-name-btn"
            onClick={() => setEditingName(true)}
            className="flex items-center gap-1.5 text-sm font-semibold text-slate-700 dark:text-white hover:text-blue-600 dark:hover:text-blue-300 transition-colors"
          >
            {workflowName}
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </button>
        )}
      </div>

      {/* Right */}
      <div className="flex items-center gap-1">
        <button id="undo-btn" onClick={undo} disabled={past.length === 0} title="Undo (⌘Z)"
          className={`${btnBase} disabled:opacity-30 disabled:cursor-not-allowed`}>
          <Undo2 className="w-4 h-4" />
        </button>
        <button id="redo-btn" onClick={redo} disabled={future.length === 0} title="Redo (⌘⇧Z)"
          className={`${btnBase} disabled:opacity-30 disabled:cursor-not-allowed`}>
          <Redo2 className="w-4 h-4" />
        </button>

        <div className={divider} />

        <button id="auto-layout-btn" onClick={handleAutoLayout} title="Auto Layout" className={btnBase}>
          <LayoutDashboard className="w-4 h-4" />
        </button>

        <div className={divider} />

        <button id="export-btn" onClick={handleExport} title="Export JSON" className={btnBase}>
          <Download className="w-4 h-4" />
        </button>
        <button id="import-btn" onClick={() => fileInputRef.current?.click()} title="Import JSON" className={btnBase}>
          <Upload className="w-4 h-4" />
        </button>
        <input ref={fileInputRef} type="file" accept=".json" className="hidden" onChange={handleImport} />

        <div className={divider} />

        {/* Theme toggle */}
        <button
          id="theme-toggle-btn"
          onClick={toggleTheme}
          title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          className={btnBase}
        >
          {isDark
            ? <Sun  className="w-4 h-4 text-amber-400" />
            : <Moon className="w-4 h-4" />}
        </button>

        <div className={divider} />

        {/* Run */}
        <button
          id="open-simulation-btn"
          onClick={onOpenSimulation}
          className="flex items-center gap-2 bg-linear-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-sm font-semibold rounded-lg px-3.5 py-1.5 transition-all duration-200 shadow-md shadow-emerald-900/20"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span className="hidden sm:inline">Run</span>
        </button>
      </div>
    </header>
  );
}
