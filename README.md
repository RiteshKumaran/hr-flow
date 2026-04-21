# FlowHR – HR Workflow Designer

A visual, drag-and-drop HR Workflow Designer built with **Next.js 16**, **React 19**, **@xyflow/react** (React Flow v12), and **Zustand**.

## Getting Started

```bash
npm install
npm run dev
# → http://localhost:3000
```

---

## Architecture & Design Choices

### Folder Structure

```
app/
├── api/
│   ├── automations/route.ts   # GET /api/automations (mock action catalog)
│   └── simulate/route.ts      # POST /api/simulate (graph traversal + validation)
├── components/
│   ├── WorkflowDesigner.tsx   # Root 'use client' wrapper + ReactFlowProvider
│   ├── canvas/
│   │   ├── WorkflowCanvas.tsx # RF canvas with drag-drop, minimap, controls
│   │   └── NodeSidebar.tsx    # Draggable node type palette
│   ├── nodes/                 # 5 custom React Flow node components
│   │   ├── index.ts           # nodeTypes registry
│   │   ├── StartNode.tsx
│   │   ├── TaskNode.tsx
│   │   ├── ApprovalNode.tsx
│   │   ├── AutomatedNode.tsx
│   │   └── EndNode.tsx
│   ├── forms/                 # Node configuration panels
│   │   ├── NodeFormPanel.tsx  # Router: renders correct form per node kind
│   │   ├── StartNodeForm.tsx
│   │   ├── TaskNodeForm.tsx
│   │   ├── ApprovalNodeForm.tsx
│   │   ├── AutomatedStepNodeForm.tsx  # Fetches actions from API, dynamic fields
│   │   ├── EndNodeForm.tsx
│   │   └── shared/
│   │       ├── FormField.tsx  # Input, Textarea, Select, Toggle primitives
│   │       └── KVPairEditor.tsx  # Reusable key-value list editor
│   └── panels/
│       ├── TopBar.tsx         # Undo/redo, auto-layout, export/import, Run button
│       └── SimulationPanel.tsx  # Sandbox drawer with step timeline
lib/
├── types/workflow.ts          # All TypeScript interfaces + default data factories
├── store/workflowStore.ts     # Zustand store with undo/redo history (max 50)
└── api/workflowApi.ts         # Client-side fetch wrappers
```

### Key Design Decisions

| Decision | Rationale |
|---|---|
| **Zustand over Context** | Simpler, no Provider boilerplate. Mutable store outside React tree makes it easy to call from form `onChange` handlers without prop drilling |
| **`'use client'` boundary at WorkflowDesigner** | The Server Component page shell is minimal; all interactive logic is in the client tree under `ReactFlowProvider` |
| **Route Handlers for mock API** | Keeps API logic server-side and follows Next.js App Router conventions; easy to swap with a real backend later |
| **Per-kind default data factories** | `createDefaultTaskData()` etc. in types file means adding a new node kind only requires adding one factory + one form component – cleanly extensible |
| **Undo/redo in Zustand** | Linear history stack (max 50 entries) with O(1) push/pop. Only state-mutating actions (connect, add, update, delete) append to history |
| **Topological sort for simulation** | BFS-based Kahn's algorithm; guarantees execution order and detects cycles as a side-effect |
| **Tailwind v4** | Uses `!` suffix syntax (e.g., `w-3!`) and `shrink-0` instead of legacy `flex-shrink-0` |

---

## Functional Features

### Canvas
- Drag nodes from left sidebar onto canvas
- Connect nodes by dragging between handles
- Click to select → right panel shows configuration form
- Delete selected node/edge with `Delete`/`Backspace` key or delete button in form panel
- Zoom, pan, minimap, fit-view controls
- Dot-grid background

### Node Types & Forms

| Node | Color | Form Fields |
|---|---|---|
| **Start** | Emerald/teal pill | Title, metadata KV pairs |
| **Task** | Blue card | Title, description, assignee, due date, custom KV fields |
| **Approval** | Purple card | Title, approver role (Manager/HRBP/Director/VP), auto-approve threshold % |
| **Automated** | Amber card | Title, action (from `/api/automations`), dynamic params per action |
| **End** | Red pill | Title, completion message, "generate summary" toggle |

### Mock API

- `GET /api/automations` – returns 6 mock action definitions with params
- `POST /api/simulate` – validates graph (start/end nodes, disconnected nodes, cycles) then runs topological sort and generates a step-by-step execution log

### Simulation Sandbox
1. Click **Run** in the top bar
2. Slide-over panel shows node count, edge count stats
3. Click **Run Simulation** → sends serialized graph to `/api/simulate`
4. Shows animated step timeline if successful, or validation errors if not

### Bonus Features
- **Export JSON** – downloads `workflow-name.json` with `{name, nodes, edges}`
- **Import JSON** – restores full workflow from file
- **Undo/Redo** – `Cmd+Z` / `Cmd+Shift+Z` (max 50 steps)
- **Auto Layout** – dagre top-to-bottom layout applied to all nodes in one click
- **Light / Dark Mode** – toggle via ☀️/🌙 button in top-bar; preference saved to `localStorage`

---

## Sample Workflows

The `samples/` folder contains three ready-to-import workflow JSON files. To load one:

1. Click the **↑ Upload** (Import) icon in the top bar
2. Select any file from `samples/`
3. Click **Run** then **Run Simulation** to test it

| File | Nodes | Description |
|---|---|---|
| [`employee-onboarding.json`](./samples/employee-onboarding.json) | 6 | Collects documents → manager approval → welcome email → IT setup |
| [`leave-approval.json`](./samples/leave-approval.json) | 7 | Manager + HRBP dual approval → HRMS update → Slack notification |
| [`document-verification.json`](./samples/document-verification.json) | 7 | Auto-scan → manual review → director sign-off → compliance ticket + email |

### Workflow JSON Schema

```jsonc
{
  "name": "My Workflow",          // displayed in the title bar
  "nodes": [
    {
      "id": "node-start",
      "type": "start",            // "start" | "task" | "approval" | "automated" | "end"
      "position": { "x": 320, "y": 60 },
      "data": {
        "kind": "start",
        "label": "Workflow Start",
        "metadata": [],           // KV pairs [{ id, key, value }]
        "hasError": false
      }
    }
    // ... more nodes
  ],
  "edges": [
    {
      "id": "e1",
      "source": "node-start",
      "target": "node-task-1",
      "type": "smoothstep",
      "animated": true
    }
  ]
}
```

---

## Assumptions

1. Workflows are single-path (one start node); multi-path branching is structurally supported by React Flow edges but the simulation runs a simple topological BFS.
2. No authentication or persistence – all state is in-memory.
3. The `POST /api/simulate` API simulates random step durations (50–350ms) to mimic realistic timing data.
4. The `autoApproveThreshold` on Approval nodes is metadata only in the simulation; a real backend would implement the scoring logic.
