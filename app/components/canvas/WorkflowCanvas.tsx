'use client';

import { useCallback, useRef } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  type NodeMouseHandler,
  type OnNodesChange,
  type OnEdgesChange,
  type OnConnect,
  BackgroundVariant,
  SelectionMode,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { useWorkflowStore } from '@/lib/store/workflowStore';
import { useThemeStore }    from '@/lib/store/themeStore';
import { nodeTypes } from '@/app/components/nodes';
import type { NodeKind, WorkflowNode } from '@/lib/types/workflow';

export function WorkflowCanvas() {
  const nodes          = useWorkflowStore((s) => s.nodes);
  const edges          = useWorkflowStore((s) => s.edges);
  const onNodesChange  = useWorkflowStore((s) => s.onNodesChange) as OnNodesChange<WorkflowNode>;
  const onEdgesChange  = useWorkflowStore((s) => s.onEdgesChange);
  const onConnect      = useWorkflowStore((s) => s.onConnect) as OnConnect;
  const setSelectedNodeId = useWorkflowStore((s) => s.setSelectedNodeId);
  const addNode        = useWorkflowStore((s) => s.addNode);
  const isDark         = useThemeStore((s) => s.isDark);

  const reactFlowWrapper = useRef<HTMLDivElement>(null);

  const onNodeClick: NodeMouseHandler<WorkflowNode> = useCallback((_, node) => {
    setSelectedNodeId(node.id);
  }, [setSelectedNodeId]);

  const onPaneClick = useCallback(() => {
    setSelectedNodeId(null);
  }, [setSelectedNodeId]);

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const kind = e.dataTransfer.getData('application/hr-workflow-node') as NodeKind;
    if (!kind) return;
    const wrapper = reactFlowWrapper.current;
    if (!wrapper) return;
    const bounds = wrapper.getBoundingClientRect();
    addNode(kind, { x: e.clientX - bounds.left - 110, y: e.clientY - bounds.top - 40 });
  }, [addNode]);

  const bgColor   = isDark ? '#1e3a5f' : '#cbd5e1';
  const edgeColor = isDark ? '#475569' : '#94a3b8';
  const mapBg     = isDark ? '#0f172a'  : '#f8fafc';
  const mapMask   = isDark ? 'rgba(15,23,42,0.7)' : 'rgba(241,245,249,0.7)';

  return (
    <div
      ref={reactFlowWrapper}
      className="flex-1 bg-slate-100 dark:bg-[#0d1929]"
      onDragOver={onDragOver}
      onDrop={onDrop}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        nodeTypes={nodeTypes}
        defaultEdgeOptions={{
          animated: true,
          type: 'smoothstep',
          style: { stroke: edgeColor, strokeWidth: 2 },
        }}
        selectionMode={SelectionMode.Partial}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        proOptions={{ hideAttribution: true }}
        deleteKeyCode={['Delete', 'Backspace']}
        className="hr-flow"
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1}
          color={bgColor}
        />
        <Controls className="bg-white! dark:bg-slate-800! border-slate-200! dark:border-slate-700! rounded-xl! [&>button]:bg-white! dark:[&>button]:bg-slate-800! [&>button]:border-slate-200! dark:[&>button]:border-slate-700! [&>button]:text-slate-500! dark:[&>button]:text-slate-400! [&>button:hover]:bg-slate-100! dark:[&>button:hover]:bg-slate-700!" />
        <MiniMap
          nodeColor={(n) => {
            switch ((n.data as { kind: string }).kind) {
              case 'start':     return '#10b981';
              case 'task':      return '#3b82f6';
              case 'approval':  return '#a855f7';
              case 'automated': return '#f59e0b';
              case 'end':       return '#ef4444';
              default:          return '#64748b';
            }
          }}
          style={{ background: mapBg }}
          className="border! border-slate-200! dark:border-slate-700! rounded-xl!"
          maskColor={mapMask}
        />
      </ReactFlow>
    </div>
  );
}
