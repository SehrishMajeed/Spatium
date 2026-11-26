"use client";

import { useState } from "react";
import { WALL_CHARACTERS, type FloorPlan } from "@/types/floor-plan";

export function RoomModel({ plan }: { plan: FloorPlan }) {
  const [turn, setTurn] = useState(0);
  const angle = Math.PI / 4 + turn * Math.PI / 2;
  const depth = (x: number, y: number) => x * Math.sin(angle) + y * Math.cos(angle);
  function point(x: number, y: number, height = 0) {
    const px = 230 + 19 * (x * Math.cos(angle) - y * Math.sin(angle));
    return `${px},${150 + 9 * depth(x, y) - height}`;
  }
  const cells = plan.grid.flatMap((row, r) => row.map((cell, c) => ({
    cell, x: c - plan.width / 2, y: r - plan.height / 2,
  }))).sort((a, b) => depth(a.x, a.y) - depth(b.x, b.y));
  return <div>
    <svg viewBox="0 0 460 290" role="img" aria-label="Isometric cutaway with raised walls and openings at each doorway" style={{width:"100%"}}>
      {cells.map(({cell,x,y}) => {
        const wall = WALL_CHARACTERS.some(w => w === cell);
        const corners = [[x,y],[x+1,y],[x+1,y+1],[x,y+1]];
        const top = wall ? 19 : 0;
        return <g key={`${x},${y}`}>
          {wall && corners.map(([a,b], i) => {
            const [c,d] = corners[(i+1)%4];
            return <polygon key={i} points={[point(a,b),point(c,d),point(c,d,top),point(a,b,top)].join(" ")} fill={i%2 ? "#617899" : "#394e6a"}/>;
          })}
          <polygon points={corners.map(([a,b]) => point(a,b,top)).join(" ")} fill={wall ? "#b7c8df" : cell === "D" ? "#ecbd79" : "#e8e5dc"}/>
        </g>;
      })}
    </svg>
    <button onClick={() => setTurn((turn+1)%4)}>Rotate view ↻</button>
  </div>;
}
