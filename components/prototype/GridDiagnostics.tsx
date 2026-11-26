import { parseFloorPlan } from "@/lib/spatial/parser";
import { FLOOR_PLAN_CHARACTERS } from "@/types/floor-plan";

export function GridDiagnostics({ source, selected, comparison }: { source: string; selected?: string; comparison?: string }) {
  const result = parseFloorPlan(source);
  const errors = result.ok ? [] : result.errors;
  const invalid = new Set(errors.filter(error => error.code === "INVALID_CHARACTER")
    .map(error => `${error.row},${error.column}`));
  const rows = source.replaceAll("\r\n", "\n").replaceAll("\r", "\n").split("\n");
  const compared = comparison?.replaceAll("\r\n", "\n").replaceAll("\r", "\n").split("\n").map(line=>Array.from(line));
  return <div className="grid-diagnostics">
    <pre aria-label="Original grid with invalid cells highlighted">{rows.map((row, r) =>
      <span key={r}>{Array.from(row).map((cell, c) => invalid.has(`${r+1},${c+1}`) || selected === `${r},${c}` ?
        <mark key={c} title={`Row ${r+1}, column ${c+1}`} aria-label={`${invalid.has(`${r+1},${c+1}`) ? "Unsupported" : "Selected"} ${cell}, row ${r+1}, column ${c+1}`}>{cell}</mark> :
          compared && compared[r]?.[c]!==cell ? <span key={c} className="changed-cell" title={`Changed at row ${r+1}, column ${c+1}`}>{cell}</span> : cell)}
        {r < rows.length-1 ? "\n" : ""}</span>)}</pre>
    {errors.length > 0 && <div role="status">
      <ul>{errors.map((error, index) => <li key={index}>{error.message}</li>)}</ul>
      <p>Allowed symbols <code>{FLOOR_PLAN_CHARACTERS.filter(c => c !== " ").join(" ")}</code> and spaces.</p>
      <p>Use a wall junction for a wall intersection, D for a doorway, or a space for an empty cell. Choose according to the intended layout.</p>
    </div>}
  </div>;
}
