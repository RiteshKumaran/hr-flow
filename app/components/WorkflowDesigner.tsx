'use client';

import { useEffect, useCallback, useState } from 'react';
import { ReactFlowProvider } from '@xyflow/react';
import { WorkflowCanvas }   from '@/app/components/canvas/WorkflowCanvas';
import { NodeSidebar }      from '@/app/components/canvas/NodeSidebar';
import { NodeFormPanel }    from '@/app/components/forms/NodeFormPanel';
import { SimulationPanel }  from '@/app/components/panels/SimulationPanel';
import { TopBar }           from '@/app/components/panels/TopBar';
import { useWorkflowStore } from '@/lib/store/workflowStore';
import { useThemeStore }    from '@/lib/store/themeStore';

export function WorkflowDesigner() {
  const [simOpen, setSimOpen] = useState(false);
  const isDark   = useThemeStore((s) => s.isDark);
  const setDark  = useThemeStore((s) => s.setDark);
  const undo     = useWorkflowStore((s) => s.undo);
  const redo     = useWorkflowStore((s) => s.redo);

  // Apply .dark class to <html> so all Tailwind dark: variants activate
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  // Restore persisted theme on mount
  useEffect(() => {
    const stored = localStorage.getItem('hr-theme');
    if (stored === 'dark') setDark(true);
  }, [setDark]);

  // Persist theme changes
  useEffect(() => {
    localStorage.setItem('hr-theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    const isMac = navigator.platform.toUpperCase().includes('MAC');
    const ctrl  = isMac ? e.metaKey : e.ctrlKey;
    if (!ctrl) return;
    if (e.key === 'z' && !e.shiftKey) { e.preventDefault(); undo(); }
    if ((e.key === 'z' && e.shiftKey) || e.key === 'y') { e.preventDefault(); redo(); }
  }, [undo, redo]);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return (
    <ReactFlowProvider>
      <div className="flex flex-col h-screen overflow-hidden bg-slate-50 dark:bg-[#0b1629]">
        <TopBar onOpenSimulation={() => setSimOpen(true)} />
        <div className="flex flex-1 overflow-hidden">
          <NodeSidebar />
          <WorkflowCanvas />
          <NodeFormPanel />
        </div>
        {simOpen && <SimulationPanel onClose={() => setSimOpen(false)} />}
      </div>
    </ReactFlowProvider>
  );
}

