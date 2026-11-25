import type { FloorPlan, FloorPlanCharacter } from "@/types/floor-plan";

const CELL_SIZE = 48;
const PADDING = 20;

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
}

export function FloorPlanSvg({ plan }: FloorPlanSvgProps) {
  const width = plan.width * CELL_SIZE + PADDING * 2;
  const height = plan.height * CELL_SIZE + PADDING * 2;

  return (
    <svg
      className="floor-plan-svg"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-labelledby="floor-plan-title floor-plan-description"
    >
      <title id="floor-plan-title">Handcrafted Spatium pilot floor plan</title>
      <desc id="floor-plan-description">
        A four-room single-storey concept with a bedroom, bathroom, living room,
        kitchen, internal doors, and one entrance.
      </desc>
      <rect className="plan-paper" x="0" y="0" width={width} height={height} rx="18" />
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
                  <circle className="room-marker" cx={centerX} cy={centerY} r="17" />
                  <text className="room-label" x={centerX} y={centerY + 5} textAnchor="middle">
                    {cell}
                  </text>
                  <title>{roomName}</title>
                </g>
              );
            }

            return [];
          }),
        )}
      </g>
    </svg>
  );
}
