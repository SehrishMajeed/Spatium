"use client";

import { useState } from "react";
import { ROOM_LABELS, WALL_CHARACTERS, type FloorPlan, type RoomLabel } from "@/types/floor-plan";

const ORIENTATIONS = ["NE", "SE", "SW", "NW"] as const;

const ROOM_NAMES: Record<RoomLabel, string> = {
  B: "Bedroom",
  L: "Living",
  K: "Kitchen",
  T: "Bathroom",
};

interface RoomModelProps {
  plan: FloorPlan;
  selected?: string;
  onSelect?: (cell: string) => void;
}

export function RoomModel({ plan, selected, onSelect }: RoomModelProps) {
  const [turn, setTurn] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [hovered, setHovered] = useState<string | null>(null);

  const angle = Math.PI / 4 + (turn * Math.PI) / 2;
  const depth = (x: number, y: number) => x * Math.sin(angle) + y * Math.cos(angle);

  function projectPoint(x: number, y: number, height = 0): string {
    const px = 230 + 19 * (x * Math.cos(angle) - y * Math.sin(angle));
    const py = 152 + 9 * depth(x, y) - height;
    return `${px.toFixed(2)},${py.toFixed(2)}`;
  }

  const baseW = 460;
  const baseH = 295;
  const viewW = 370 / zoom;
  const viewH = 220 / zoom;
  const viewX = (baseW - viewW) / 2;
  const viewY = (baseH - viewH) / 2;

  const cells = plan.grid
    .flatMap((row, r) =>
      row.map((cell, c) => ({
        cell,
        row: r,
        col: c,
        x: c - plan.width / 2,
        y: r - plan.height / 2,
      })),
    )
    .sort((a, b) => depth(a.x, a.y) - depth(b.x, b.y));

  return (
    <div className="room-model">
      <svg
        key={turn}
        className="iso-cutaway-svg"
        viewBox={`${viewX.toFixed(1)} ${viewY.toFixed(1)} ${viewW.toFixed(1)} ${viewH.toFixed(1)}`}
        role="img"
        aria-label="Isometric cutaway with raised walls, doorway thresholds, and room markers"
      >
        {cells.map(({ cell, x, y, row, col }) => {
          const isWall = WALL_CHARACTERS.some((w) => w === cell);
          const isRoom = ROOM_LABELS.some((l) => l === cell);
          const isDoor = cell === "D";
          const isSelected = selected === `${row},${col}`;

          const corners = [
            [x, y],
            [x + 1, y],
            [x + 1, y + 1],
            [x, y + 1],
          ];
          const top = isWall ? 19 : 0;
          const fill = isSelected
            ? "#4b8ef0"
            : isWall
              ? "#b7c8df"
              : isDoor
                ? "#ecbd79"
                : isRoom
                  ? "#dce4ee"
                  : "#e8e5dc";

          const labelName = isRoom ? ROOM_NAMES[cell as RoomLabel] : undefined;

          return (
            <g key={`${row}-${col}`} className={isWall ? "iso-wall-column" : undefined}>
              {isWall &&
                corners.map(([a, b], i) => {
                  const [c, d] = corners[(i + 1) % 4];
                  // Draw only faces pointing toward the viewer at this rotation.
                  if (depth(b - d, c - a) >= 0) return null;
                  return (
                    <polygon
                      key={i}
                      points={[
                        projectPoint(a, b),
                        projectPoint(c, d),
                        projectPoint(c, d, top),
                        projectPoint(a, b, top),
                      ].join(" ")}
                      fill={i % 2 ? "#617899" : "#394e6a"}
                    />
                  );
                })}
              <polygon
                className={onSelect ? "cell-target" : undefined}
                role={onSelect ? "button" : undefined}
                tabIndex={onSelect && cell !== " " ? 0 : undefined}
                aria-label={`${labelName ?? (isDoor ? "Doorway" : cell)}, row ${row + 1}, column ${col + 1}`}
                onMouseEnter={() => setHovered(`R${row + 1} · C${col + 1}`)}
                onMouseLeave={() => setHovered(null)}
                onFocus={() => setHovered(`R${row + 1} · C${col + 1}`)}
                onBlur={() => setHovered(null)}
                onClick={() => onSelect?.(`${row},${col}`)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelect?.(`${row},${col}`);
                  }
                }}
                points={corners.map(([a, b]) => projectPoint(a, b, top)).join(" ")}
                fill={fill}
              />

            </g>
          );
        })}
        {cells.map(({ cell, x, y, row, col }) => {
          if (!ROOM_LABELS.some((label) => label === cell)) return null;
          const [cx, cy] = projectPoint(x + 0.5, y + 0.5, 4).split(",");
          return (
            <text key={`label-${row}-${col}`} x={cx} y={cy} textAnchor="middle"
              className="iso-room-label" pointerEvents="none">
              {ROOM_NAMES[cell as RoomLabel]}
            </text>
          );
        })}
      </svg>

      <div className="room-model-bar">
        <div className="room-model-controls">
          <button
            type="button"
            onClick={() => setTurn((prev) => (prev + 1) % 4)}
          >
            Rotate 90° ↻
          </button>
          <button
            type="button"
            disabled={turn === 0 && zoom === 1}
            onClick={() => {
              setTurn(0);
              setZoom(1);
            }}
          >
            Reset
          </button>
          <div className="cad-zoom-group" role="group" aria-label="Isometric zoom controls">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.8, Number((z - 0.2).toFixed(2))))}
              disabled={zoom <= 0.8}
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
              onClick={() => setZoom((z) => Math.min(1.8, Number((z + 0.2).toFixed(2))))}
              disabled={zoom >= 1.8}
              aria-label="Zoom in"
            >
              +
            </button>
          </div>
          <span className="iso-orientation" aria-live="polite">
            {hovered ? hovered : `View: ${ORIENTATIONS[turn]}`}
          </span>
        </div>
        <div className="room-model-legend" aria-hidden="true">
          <span>
            <i className="legend-wall" /> Wall
          </span>
          <span>
            <i className="legend-door" /> Door
          </span>
          <span>
            <i className="legend-room" /> Room
          </span>
        </div>
      </div>
    </div>
  );
}
