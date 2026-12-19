"use client";

import { useId, useState } from "react";
import type { FloorPlan, FloorPlanCharacter } from "@/types/floor-plan";

const CELL_SIZE = 48;
const PADDING = 24;

const wallConnections: Partial<
  Record<FloorPlanCharacter, readonly ("up" | "right" | "down" | "left")[]>
> = {
  "─": ["left", "right"],
  "│": ["up", "down"],
  "┌": ["right", "down"],
  "┐": ["left", "down"],
  "└": ["right", "up"],
  "┘": ["left", "up"],
  "├": ["up", "right", "down"],
  "┤": ["up", "left", "down"],
  "┬": ["left", "right", "down"],
  "┴": ["left", "right", "up"],
  "┼": ["up", "right", "down", "left"],
};

const roomNames: Partial<Record<FloorPlanCharacter, string>> = {
  B: "Bedroom",
  L: "Living",
  K: "Kitchen",
  T: "Bathroom",
};

interface FloorPlanSvgProps {
  plan: FloorPlan;
  selected?: string;
  onSelect?: (cell: string) => void;
}

export function FloorPlanSvg({ plan, selected, onSelect }: FloorPlanSvgProps) {
  const id = useId();
  const [zoom, setZoom] = useState(1);
  const [hovered, setHovered] = useState<string | null>(null);

  const baseWidth = plan.width * CELL_SIZE + PADDING * 2;
  const baseHeight = plan.height * CELL_SIZE + PADDING * 2;
  const viewWidth = baseWidth / zoom;
  const viewHeight = baseHeight / zoom;
  const viewX = (baseWidth - viewWidth) / 2;
  const viewY = (baseHeight - viewHeight) / 2;

  return (
    <div className="cad-2d-frame">
      <svg
        className="floor-plan-svg"
        viewBox={`${viewX.toFixed(1)} ${viewY.toFixed(1)} ${viewWidth.toFixed(1)} ${viewHeight.toFixed(1)}`}
        role="img"
        aria-labelledby={id}
        aria-describedby={`${id}-description`}
      >
        <title id={id}>Residential floor plan</title>
        <desc id={`${id}-description`}>
          Room names mark enclosed spaces. Door markers show passages.
        </desc>
        <rect className="plan-paper" x="0" y="0" width={baseWidth} height={baseHeight} rx="14" />

        {/* Subtle CAD drafting grid */}
        <g transform={`translate(${PADDING} ${PADDING})`} aria-hidden="true">
          {Array.from({ length: plan.width + 1 }, (_, c) => (
            <line
              key={`vg-${c}`}
              className="cad-grid-line"
              x1={c * CELL_SIZE}
              y1={0}
              x2={c * CELL_SIZE}
              y2={plan.height * CELL_SIZE}
            />
          ))}
          {Array.from({ length: plan.height + 1 }, (_, r) => (
            <line
              key={`hg-${r}`}
              className="cad-grid-line"
              x1={0}
              y1={r * CELL_SIZE}
              x2={plan.width * CELL_SIZE}
              y2={r * CELL_SIZE}
            />
          ))}
        </g>

        <g transform={`translate(${PADDING} ${PADDING})`}>
          {plan.grid.flatMap((row, rowIndex) =>
            row.flatMap((cell, columnIndex) => {
              const x = columnIndex * CELL_SIZE;
              const y = rowIndex * CELL_SIZE;
              const centerX = x + CELL_SIZE / 2;
              const centerY = y + CELL_SIZE / 2;
              const connections = wallConnections[cell];

              if (connections) {
                return connections.map((direction) => {
                  const endpoints = {
                    up: [centerX, centerY, centerX, y],
                    right: [centerX, centerY, x + CELL_SIZE, centerY],
                    down: [centerX, centerY, centerX, y + CELL_SIZE],
                    left: [centerX, centerY, x, centerY],
                  }[direction];

                  return (
                    <line
                      className="plan-wall"
                      key={`${rowIndex}-${columnIndex}-${direction}`}
                      x1={endpoints[0]}
                      y1={endpoints[1]}
                      x2={endpoints[2]}
                      y2={endpoints[3]}
                    />
                  );
                });
              }

              if (cell === "D") {
                const horizontalWall =
                  plan.grid[rowIndex]?.[columnIndex - 1] === "─" ||
                  plan.grid[rowIndex]?.[columnIndex + 1] === "─";

                return (
                  <g key={`${rowIndex}-${columnIndex}-door`}>
                    <circle className="door-marker" cx={centerX} cy={centerY} r="12" />
                    <text className="door-label" x={centerX} y={centerY + 4} textAnchor="middle">
                      D
                    </text>
                    <title>{horizontalWall ? "Vertical passage" : "Horizontal passage"}</title>
                  </g>
                );
              }

              const roomName = roomNames[cell];
              if (roomName) {
                return (
                  <g key={`${rowIndex}-${columnIndex}-room`}>
                    <text className="room-label" x={centerX} y={centerY + 5} textAnchor="middle">
                      {roomName}
                    </text>
                    <title>{roomName}</title>
                  </g>
                );
              }

              return [];
            }),
          )}
          {onSelect &&
            plan.grid.flatMap((row, r) =>
              row.map((cell, c) => {
                const key = `${r},${c}`;
                return (
                  <rect
                    key={key}
                    x={c * CELL_SIZE}
                    y={r * CELL_SIZE}
                    width={CELL_SIZE}
                    height={CELL_SIZE}
                    className="cell-target"
                    fill={selected === key ? "#377ae755" : "transparent"}
                    role="button"
                    tabIndex={cell === " " ? -1 : 0}
                    aria-label={`${roomNames[cell] ?? cell}, row ${r + 1}, column ${c + 1}`}
                    onMouseEnter={() => setHovered(`R${r + 1} · C${c + 1}`)}
                    onMouseLeave={() => setHovered(null)}
                    onFocus={() => setHovered(`R${r + 1} · C${c + 1}`)}
                    onBlur={() => setHovered(null)}
                    onClick={() => onSelect(key)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onSelect(key);
                      }
                    }}
                  />
                );
              }),
            )}
        </g>
      </svg>

      {onSelect && (
        <div className="cad-hud-bar">
          <div className="cad-zoom-group" role="group" aria-label="2D plan zoom controls">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.25).toFixed(2))))}
              disabled={zoom <= 0.75}
              aria-label="Zoom out"
            >
              −
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              disabled={zoom === 1}
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2, Number((z + 0.25).toFixed(2))))}
              disabled={zoom >= 2}
              aria-label="Zoom in"
            >
              +
            </button>
          </div>
          <span className="cad-coords" aria-live="polite">
            {hovered ?? `${plan.width} × ${plan.height} grid`}
          </span>
        </div>
      )}
    </div>
  );
}
