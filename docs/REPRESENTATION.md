# Pilot floor-plan representation v0.1

Status: frozen for Milestone 1. Any incompatible change requires a recorded decision and updated fixtures/tests.

## Grid

- Exactly 15 columns × 9 rows for the pilot.
- Rows are separated by LF (`\n`). CRLF input is normalized to LF.
- One terminal newline is accepted as file formatting. Extra blank rows are rejected.
- Cells are iterated by Unicode code point with `Array.from`; meaningful spaces are never trimmed.
- The outside is implicit beyond the grid boundary. Every cell inside an enclosed room is walkable unless it is a wall or door cell.

## Allowed symbols

| Symbols | Meaning |
| --- | --- |
| `─ │ ┌ ┐ └ ┘ ├ ┤ ┬ ┴ ┼` | Wall segments and junctions with the connections implied by their shape |
| `D` | Door opening. A boundary door is the designated entrance; an internal door connects the spaces on opposite sides of its wall. |
| `B` | Bedroom label on a walkable cell |
| `L` | Living-room label on a walkable cell |
| `K` | Kitchen label on a walkable cell |
| `T` | Bathroom/toilet label on a walkable cell |
| space | Unlabelled walkable cell inside an enclosure |

Labels identify a region; simply counting label characters will not be accepted as room detection. Milestone 3 will define connected-region, duplicate-label, reciprocal-wall, enclosure, door-orientation, entrance, accessibility, adjacency, and open-plan rules.

## Parser boundary

The parser verifies only representation syntax: non-empty input, dimensions, line handling, and allowed symbols. It returns a canonical `FloorPlan { width, height, grid, source }` or evidence-bearing errors. A successful parse does not claim spatial validity, requirement satisfaction, code compliance, or architectural safety.

The SVG renderer accepts only the canonical parsed model. Invalid source is blocked and displayed with parser evidence.

## Spatial validation boundary

The Milestone 3 validator additionally checks reciprocal wall sockets, straight-wall door placement, one boundary entrance, connected walkable regions with one label each, enclosure, and reachability from the entrance. Room-count expectations are evaluated separately and are unknown when none are supplied. Adjacency and open-plan rules remain to be defined. It does not repair raw grids or establish building-code compliance. The initial syntactically valid sample was found to seal the bathroom and kitchen behind the center wall; the current sample includes two internal doors. Earlier research outputs remain unchanged.
