import React from 'react';
import {
  BaseEdge,
  EdgeLabelRenderer,
  getBezierPath,
  useReactFlow
} from '@xyflow/react';
import { X } from 'lucide-react';

export default function DeletableEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style = {},
  markerEnd,
  selected,
}) {
  const { deleteElements } = useReactFlow();

  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  const onEdgeDelete = (e) => {
    e.stopPropagation();
    deleteElements({ edges: [{ id }] });
  };

  return (
    <>
      <BaseEdge
        path={edgePath}
        markerEnd={markerEnd}
        style={style}
        interactionWidth={24}
      />
      <EdgeLabelRenderer>
        <div
          style={{
            position: 'absolute',
            transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
            pointerEvents: 'all',
          }}
          className="nodrag nopan group"
        >
          <button
            type="button"
            onClick={onEdgeDelete}
            onMouseDown={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
            title="Remove connection"
            className={`w-5 h-5 rounded-full flex items-center justify-center border shadow-sm transition-all duration-150 ${
              selected
                ? 'opacity-100 scale-105 bg-rose-600 border-rose-500 text-white'
                : 'opacity-70 hover:opacity-100 hover:scale-110 bg-white dark:bg-zinc-900 border-slate-300 dark:border-zinc-700 text-slate-500 dark:text-zinc-400 hover:bg-rose-600 hover:border-rose-500 hover:text-white dark:hover:bg-rose-600 dark:hover:border-rose-500 dark:hover:text-white'
            }`}
          >
            <X size={11} />
          </button>
        </div>
      </EdgeLabelRenderer>
    </>
  );
}
