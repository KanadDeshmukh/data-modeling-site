import {
  Background,
  BackgroundVariant,
  Controls,
  Handle,
  Position,
  ReactFlow,
  ReactFlowProvider,
  useInternalNode,
  useNodesInitialized,
  useNodesState,
  useReactFlow,
  type Edge,
  type EdgeProps,
  type InternalNode,
  type Node,
} from "@xyflow/react";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { TableCard, type TableView } from "./TableCard";

export type CanvasTable = { id: string; x: number; y: number; view: TableView };
export type CanvasLink = {
  from: string;
  to: string;
  label: string;
  /** Draw a straight arrow, which stays readable when tables sit in any position. */
  arrow?: boolean;
};
type Props = { tables: CanvasTable[]; links?: CanvasLink[] };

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

/** A straight arrow from one table to the edge of another, wherever they are. */
function ArrowEdge({ source, target }: EdgeProps) {
  const a = useInternalNode(source);
  const b = useInternalNode(target);
  if (!a?.measured.width || !b?.measured.width) return null;
  const middle = (n: InternalNode) => ({
    x: n.internals.positionAbsolute.x + (n.measured.width ?? 0) / 2,
    y: n.internals.positionAbsolute.y + (n.measured.height ?? 0) / 2,
  });
  const from = middle(a);
  const to = middle(b);
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  // How far along the line, starting from a table's middle, its border is.
  const border = (n: InternalNode, gap: number) =>
    Math.min(
      ((n.measured.width ?? 0) / 2 + gap) / (Math.abs(dx) || 1),
      ((n.measured.height ?? 0) / 2 + gap) / (Math.abs(dy) || 1),
      0.5,
    );
  const startX = from.x + dx * border(a, 0);
  const startY = from.y + dy * border(a, 0);
  const x = to.x - dx * border(b, 6);
  const y = to.y - dy * border(b, 6);
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
  return (
    <g className="arrow">
      <path className="react-flow__edge-path" d={`M${startX} ${startY}L${x} ${y}`} />
      <path className="tip" d="M0 0L-17 -9L-17 9Z" transform={`translate(${x} ${y}) rotate(${angle})`} />
    </g>
  );
}

const edgeTypes = { arrow: ArrowEdge };

const toNode = (t: CanvasTable): Node => ({ id: t.id, type: "table", position: { x: t.x, y: t.y }, data: {} });

function Flow({ tables, links = [] }: Props) {
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>(tables.map(toNode));
  const { fitView } = useReactFlow();
  const ready = useNodesInitialized();
  // Once the learner arranges the canvas themselves, leave it how they like it.
  const arranged = useRef(false);
  const frame = useRef<HTMLDivElement>(null);

  // Add and remove tables, keeping the others where the learner put them.
  const ids = tables.map((t) => t.id).join();
  useEffect(() => {
    setNodes((old) => tables.map((t) => old.find((n) => n.id === t.id) ?? toNode(t)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids, setNodes]);

  // Keep everything in view when tables appear or grow.
  const shape = tables.map((t) => `${t.id}:${t.view.heads.length}:${t.view.rows.length}`).join();
  useEffect(() => {
    if (!ready) return;
    const fit = () => void fitView({ padding: "28px", maxZoom: 1 });
    const timer = setTimeout(() => arranged.current || fit(), 60);
    // The canvas also changes size when the test results open below it.
    const watcher = new ResizeObserver(fit);
    if (frame.current) watcher.observe(frame.current);
    return () => {
      clearTimeout(timer);
      watcher.disconnect();
    };
  }, [ready, fitView, shape]);

  const edges: Edge[] = links.map((l) => ({
    id: `${l.from}-${l.to}`,
    source: l.from,
    target: l.to,
    label: l.label,
    type: l.arrow ? "arrow" : "smoothstep",
  }));

  return (
    <ReactFlow
      ref={frame}
      nodes={nodes}
      edges={edges}
      onNodesChange={onNodesChange}
      onNodeDragStart={() => (arranged.current = true)}
      onMoveStart={(event) => {
        if (event) arranged.current = true;
      }}
      nodeTypes={nodeTypes}
      edgeTypes={edgeTypes}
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
export function Canvas({ tables, links = [] }: Props) {
  const narrow = useNarrow();
  if (narrow) {
    return (
      <div className="stack">
        {tables.map((t) => (
          <TableCard key={t.id} {...t.view} />
        ))}
        {links.length > 0 && (
          <ul className="hand stack-note">
            {links.map((l) => (
              <li key={`${l.from}-${l.to}`}>
                {tables.find((t) => t.id === l.from)?.view.title} and {tables.find((t) => t.id === l.to)?.view.title}:{" "}
                {l.label || "linked by id"}
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  }
  return (
    <Views.Provider value={Object.fromEntries(tables.map((t) => [t.id, t.view]))}>
      <ReactFlowProvider>
        <Flow tables={tables} links={links} />
      </ReactFlowProvider>
    </Views.Provider>
  );
}
