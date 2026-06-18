"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { Filter, Info, ZoomIn, ZoomOut, Maximize2 } from "lucide-react";
import { mockKnowledgeNodes, mockKnowledgeEdges } from "@/services/mock-data";
import { cn, getNodeTypeColor } from "@/lib/utils";
import type { KnowledgeNode, KnowledgeNodeType } from "@/types";

const NODE_TYPE_LABELS: Record<KnowledgeNodeType, string> = {
  person: "People",
  organization: "Organizations",
  concept: "Concepts",
  technology: "Technologies",
  location: "Locations",
};

interface PositionedNode extends KnowledgeNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

function useForceLayout(nodes: KnowledgeNode[], edges: typeof mockKnowledgeEdges) {
  const [positionedNodes, setPositionedNodes] = useState<PositionedNode[]>([]);

  useEffect(() => {
    // Initialize with positions in a circle
    const centerX = 400;
    const centerY = 300;
    const radius = 200;

    const positioned: PositionedNode[] = nodes.map((node, i) => {
      const angle = (2 * Math.PI * i) / nodes.length;
      return {
        ...node,
        x: centerX + radius * Math.cos(angle) + (Math.random() - 0.5) * 60,
        y: centerY + radius * Math.sin(angle) + (Math.random() - 0.5) * 60,
        vx: 0,
        vy: 0,
      };
    });

    // Simple force simulation (runs a few iterations)
    for (let iter = 0; iter < 80; iter++) {
      // Repulsion between all nodes
      for (let i = 0; i < positioned.length; i++) {
        for (let j = i + 1; j < positioned.length; j++) {
          const dx = positioned[j].x - positioned[i].x;
          const dy = positioned[j].y - positioned[i].y;
          const dist = Math.max(Math.sqrt(dx * dx + dy * dy), 1);
          const force = 2000 / (dist * dist);
          const fx = (dx / dist) * force;
          const fy = (dy / dist) * force;
          positioned[i].vx -= fx;
          positioned[i].vy -= fy;
          positioned[j].vx += fx;
          positioned[j].vy += fy;
        }
      }

      // Attraction along edges
      for (const edge of edges) {
        const source = positioned.find((n) => n.id === edge.sourceId);
        const target = positioned.find((n) => n.id === edge.targetId);
        if (!source || !target) continue;
        const dx = target.x - source.x;
        const dy = target.y - source.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const force = (dist - 120) * 0.01;
        const fx = (dx / Math.max(dist, 1)) * force;
        const fy = (dy / Math.max(dist, 1)) * force;
        source.vx += fx;
        source.vy += fy;
        target.vx -= fx;
        target.vy -= fy;
      }

      // Center gravity
      for (const node of positioned) {
        node.vx += (centerX - node.x) * 0.002;
        node.vy += (centerY - node.y) * 0.002;
      }

      // Apply velocities
      for (const node of positioned) {
        node.vx *= 0.85;
        node.vy *= 0.85;
        node.x += node.vx;
        node.y += node.vy;
      }
    }

    setPositionedNodes(positioned);
  }, [nodes, edges]);

  return positionedNodes;
}

export default function KnowledgeGraphPage() {
  const [selectedNode, setSelectedNode] = useState<PositionedNode | null>(null);
  const [activeFilters, setActiveFilters] = useState<Set<KnowledgeNodeType>>(
    new Set(Object.keys(NODE_TYPE_LABELS) as KnowledgeNodeType[])
  );
  const [zoom, setZoom] = useState(1);

  const filteredNodes = mockKnowledgeNodes.filter((n) =>
    activeFilters.has(n.type)
  );
  const filteredEdges = mockKnowledgeEdges.filter(
    (e) =>
      filteredNodes.some((n) => n.id === e.sourceId) &&
      filteredNodes.some((n) => n.id === e.targetId)
  );

  const positionedNodes = useForceLayout(filteredNodes, filteredEdges);

  function toggleFilter(type: KnowledgeNodeType) {
    setActiveFilters((prev) => {
      const next = new Set(prev);
      if (next.has(type)) next.delete(type);
      else next.add(type);
      return next;
    });
  }

  const edgeLabels: Record<string, string> = {
    works_with: "Works With",
    related_to: "Related To",
    developed_by: "Developed By",
    mentioned_in: "Mentioned In",
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 tracking-tight">
            Knowledge Graph
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Explore entity relationships extracted from your documents
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setZoom((z) => Math.max(0.5, z - 0.1))}
            className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-slate-400 hover:bg-slate-50 transition-colors"
          >
            <ZoomOut size={14} />
          </button>
          <span className="text-[11px] text-slate-400 w-10 text-center tabular-nums">
            {Math.round(zoom * 100)}%
          </span>
          <button
            onClick={() => setZoom((z) => Math.min(2, z + 0.1))}
            className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-slate-400 hover:bg-slate-50 transition-colors"
          >
            <ZoomIn size={14} />
          </button>
          <button
            onClick={() => setZoom(1)}
            className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-slate-400 hover:bg-slate-50 transition-colors"
          >
            <Maximize2 size={14} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Graph Canvas */}
        <div className="lg:col-span-3 bg-white rounded-xl border border-slate-200/80 overflow-hidden relative" style={{ height: 600 }}>
          {/* Filter Legend */}
          <div className="absolute top-3 left-3 z-10 bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-lg p-2.5 space-y-1.5">
            {(Object.entries(NODE_TYPE_LABELS) as [KnowledgeNodeType, string][]).map(
              ([type, label]) => (
                <button
                  key={type}
                  onClick={() => toggleFilter(type)}
                  className={cn(
                    "flex items-center gap-2 text-[11px] font-medium transition-opacity w-full text-left px-1",
                    activeFilters.has(type) ? "opacity-100" : "opacity-40"
                  )}
                >
                  <div
                    className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                    style={{ backgroundColor: getNodeTypeColor(type) }}
                  />
                  <span className="text-slate-600">{label}</span>
                  <span className="text-slate-300 ml-auto">
                    {mockKnowledgeNodes.filter((n) => n.type === type).length}
                  </span>
                </button>
              )
            )}
          </div>

          {/* Stats */}
          <div className="absolute top-3 right-3 z-10 bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-lg px-3 py-2 text-[11px] text-slate-500 space-y-0.5">
            <div>{positionedNodes.length} nodes</div>
            <div>{filteredEdges.length} edges</div>
          </div>

          {/* SVG Graph */}
          <svg
            width="100%"
            height="100%"
            viewBox="0 0 800 600"
            style={{ transform: `scale(${zoom})`, transformOrigin: "center" }}
          >
            {/* Edges */}
            {filteredEdges.map((edge) => {
              const source = positionedNodes.find((n) => n.id === edge.sourceId);
              const target = positionedNodes.find((n) => n.id === edge.targetId);
              if (!source || !target) return null;
              return (
                <line
                  key={edge.id}
                  x1={source.x}
                  y1={source.y}
                  x2={target.x}
                  y2={target.y}
                  stroke="#E2E8F0"
                  strokeWidth={1.5}
                  opacity={0.6}
                />
              );
            })}

            {/* Nodes */}
            {positionedNodes.map((node) => {
              const isSelected = selectedNode?.id === node.id;
              const color = getNodeTypeColor(node.type);
              return (
                <g
                  key={node.id}
                  onClick={() => setSelectedNode(isSelected ? null : node)}
                  className="cursor-pointer"
                >
                  {/* Outer ring on selection */}
                  {isSelected && (
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={22}
                      fill="none"
                      stroke={color}
                      strokeWidth={2}
                      opacity={0.3}
                    />
                  )}
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={16}
                    fill={color}
                    opacity={isSelected ? 1 : 0.85}
                    className="transition-opacity"
                  />
                  <text
                    x={node.x}
                    y={node.y + 28}
                    textAnchor="middle"
                    className="text-[10px] fill-slate-500 font-medium select-none"
                  >
                    {node.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Node Detail Panel */}
        <div className="bg-white rounded-xl border border-slate-200/80 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100">
            <h2 className="text-[13px] font-semibold text-slate-900">
              {selectedNode ? "Node Details" : "Select a Node"}
            </h2>
          </div>
          {selectedNode ? (
            <div className="p-4 space-y-4">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: getNodeTypeColor(selectedNode.type) + "20" }}
                >
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: getNodeTypeColor(selectedNode.type) }}
                  />
                </div>
                <div>
                  <div className="text-[14px] font-semibold text-slate-800">
                    {selectedNode.label}
                  </div>
                  <div className="text-[11px] text-slate-400 capitalize">
                    {selectedNode.type}
                  </div>
                </div>
              </div>

              {/* Connected Edges */}
              <div>
                <h3 className="text-[11px] font-medium text-slate-400 uppercase tracking-wider mb-2">
                  Connections
                </h3>
                <div className="space-y-1.5">
                  {filteredEdges
                    .filter(
                      (e) =>
                        e.sourceId === selectedNode.id ||
                        e.targetId === selectedNode.id
                    )
                    .map((edge) => {
                      const otherId =
                        edge.sourceId === selectedNode.id
                          ? edge.targetId
                          : edge.sourceId;
                      const other = positionedNodes.find((n) => n.id === otherId);
                      if (!other) return null;
                      return (
                        <div
                          key={edge.id}
                          className="flex items-center gap-2 text-[12px] text-slate-600 py-1 px-2 rounded-md hover:bg-slate-50 cursor-pointer transition-colors"
                          onClick={() => setSelectedNode(other)}
                        >
                          <div
                            className="w-2 h-2 rounded-full flex-shrink-0"
                            style={{
                              backgroundColor: getNodeTypeColor(other.type),
                            }}
                          />
                          <span className="truncate">{other.label}</span>
                          <span className="text-[10px] text-slate-400 ml-auto flex-shrink-0">
                            {edgeLabels[edge.relationship] || edge.relationship}
                          </span>
                        </div>
                      );
                    })}
                </div>
              </div>

              {/* Metadata */}
              <div>
                <h3 className="text-[11px] font-medium text-slate-400 uppercase tracking-wider mb-2">
                  Metadata
                </h3>
                <div className="text-[12px] text-slate-500 space-y-1">
                  {Object.entries(selectedNode.metadata).map(([key, value]) => (
                    <div key={key} className="flex justify-between">
                      <span className="text-slate-400 capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                      <span className="font-medium text-slate-600">{String(value)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-6 text-center">
              <Info size={24} className="text-slate-200 mx-auto mb-2" />
              <p className="text-[12px] text-slate-400">
                Click on a node to see its details and connections
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
