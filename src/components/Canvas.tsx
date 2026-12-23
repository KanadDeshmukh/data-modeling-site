import {
  Background,
  BackgroundVariant,
  Controls,
  Handle,
  Position,
  ReactFlow,
  ReactFlowProvider,
  useNodesInitialized,
  useNodesState,
  useReactFlow,
  type Edge,
  type Node,
} from "@xyflow/react";
import { createContext, useContext, useEffect, useState } from "react";
import { TableCard, type TableView } from "./TableCard";

export type CanvasTable = { id: string; x: number; y: number; view: TableView };
type Props = { tables: CanvasTable[]; link?: { from: string; to: string; label: string } };

// Nodes only know their id and position. What they show comes from this context,
// so the lesson can change a table without touching where the learner dragged it.
const Views = createContext<Record<string, TableView>>({});

function TableNode({ id }: { id: string }) {
  const view = useContext(Views)[id];
  if (!view) return null;
  return (
    <>
      <Handle type="target" position={Position.Left} isConnectable={false} />
      <TableCard {...view} />
      <Handle type="source" position={Position.Right} isConnectable={false} />
    </>
  );
}

const nodeTypes = { table: TableNode };

function Flow({ tables, link }: Props) {
  const [nodes, , onNodesChange] = useNodesState<Node>(
    tables.map((t) => ({ id: t.id, type: "table", position: { x: t.x, y: t.y }, data: {} })),
  );
  const { fitView } = useReactFlow();
  const ready = useNodesInitialized();
  useEffect(() => {
    if (!ready) return;
    const fit = () => void fitView({ padding: "28px", maxZoom: 1 });
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [ready, fitView]);

  const edges: Edge[] = link
    ? [{ id: "link", source: link.from, target: link.to, label: link.label, type: "smoothstep" }]
    : [];

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      onNodesChange={onNodesChange}
      nodeTypes={nodeTypes}
      nodesConnectable={false}
      deleteKeyCode={null}
      minZoom={0.4}
      maxZoom={1.5}
    >
      <Background variant={BackgroundVariant.Dots} gap={22} size={2} />
      <Controls showInteractive={false} position="bottom-left" />
    </ReactFlow>
  );
}

const NARROW = "(max-width: 1020px)";

function useNarrow() {
  const [narrow, setNarrow] = useState(() => matchMedia(NARROW).matches);
  useEffect(() => {
    const query = matchMedia(NARROW);
    const update = () => setNarrow(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return narrow;
}

/** A canvas of movable tables on wide screens, and a simple stack of tables on small ones. */
export function Canvas({ tables, link }: Props) {
  const narrow = useNarrow();
  if (narrow) {
    return (
      <div className="stack">
        {tables.map((t) => (
          <TableCard key={t.id} {...t.view} />
        ))}
        {link && <p className="hand stack-note">{link.label}</p>}
      </div>
    );
  }
  return (
    <Views.Provider value={Object.fromEntries(tables.map((t) => [t.id, t.view]))}>
      <ReactFlowProvider>
        <Flow tables={tables} link={link} />
      </ReactFlowProvider>
    </Views.Provider>
  );
}
