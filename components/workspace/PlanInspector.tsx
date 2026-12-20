"use client";

import type { ValidationResult } from "@/lib/spatial/validator";
import type { RoomLabel } from "@/types/floor-plan";
import type { Attempt } from "@/types/workspace";

interface PlanInspectorProps {
  current?: Attempt;
  report: ValidationResult | null;
  selectedCell: string;
  onInspectCoordinate: (row: number, column: number) => void;
  onClearSelection: () => void;
}

const ROOM_DISPLAY_NAMES: Record<RoomLabel, string> = {
  B: "Bedroom",
  L: "Living",
  K: "Kitchen",
  T: "Bathroom",
};

export function PlanInspector({
  current,
  report,
  selectedCell,
  onInspectCoordinate,
  onClearSelection,
}: PlanInspectorProps) {
  const issues = report ? (report.syntaxValid ? report.issues : report.syntaxErrors) : [];
  const [rowIndex, colIndex] = selectedCell ? selectedCell.split(",").map(Number) : [-1, -1];
  const selectedChar =
    rowIndex >= 0 && colIndex >= 0 && current
      ? (Array.from(current.source.split("\n")[rowIndex] ?? "")[colIndex] ?? "")
      : "";

  return (
    <aside className="workspace-inspector" aria-label="Plan checks and diagnostics">
      <h2>Plan inspector</h2>

      {report ? (
        <>
          <dl className="check-summary">
            <dt>Syntax</dt>
            <dd className={report.syntaxValid ? "tone-pass" : "tone-error"}>
              {report.syntaxValid ? "Passed" : "Failed"}
            </dd>
            <dt>Spatial layout</dt>
            <dd
              className={
                !report.syntaxValid
                  ? "tone-muted"
                  : report.spatialValid
                    ? "tone-pass"
                    : "tone-warn"
              }
            >
              {report.syntaxValid
                ? report.spatialValid
                  ? "Passed"
                  : "Failed"
                : "Not evaluated"}
            </dd>
            <dt>Room counts</dt>
            <dd
              className={
                report.requirementsMet === null
                  ? "tone-muted"
                  : report.requirementsMet
                    ? "tone-pass"
                    : "tone-warn"
              }
            >
              {report.requirementsMet === null
                ? "Unchecked"
                : report.requirementsMet
                  ? "Match"
                  : "Mismatch"}
            </dd>
          </dl>

          {report.syntaxValid && (
            <div className="room-breakdown">
              <h3>Room summary</h3>
              <div className="room-chips">
                {(Object.keys(ROOM_DISPLAY_NAMES) as RoomLabel[]).map((label) => (
                  <span key={label} className="room-chip">
                    <span>{ROOM_DISPLAY_NAMES[label]}</span>
                    <strong>{report.roomCounts[label]}</strong>
                  </span>
                ))}
              </div>
            </div>
          )}

          <p className="findings-count">
            {issues.length
              ? `${issues.length} ${issues.length === 1 ? "finding" : "findings"}`
              : "No layout issues found."}
          </p>

          {issues.length > 0 && (
            <ul className="finding-list">
              {issues.map((issue, idx) => (
                <li key={idx}>
                  <button
                    type="button"
                    disabled={!issue.row || !issue.column}
                    onClick={() => {
                      if (issue.row && issue.column) {
                        onInspectCoordinate(issue.row, issue.column);
                      }
                    }}
                  >
                    <span>{issue.message}</span>
                    {issue.row && (
                      <small>
                        Row {issue.row} · column {issue.column ?? "—"}
                      </small>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}

          {selectedCell && (
            <div className="selection-inspector">
              <h3>Selected cell</h3>
              <p>
                Row {rowIndex + 1} · column {colIndex + 1}
              </p>
              <code>{selectedChar === " " ? "Space (empty)" : selectedChar || "Outside source"}</code>
              <button type="button" onClick={onClearSelection}>
                Clear selection
              </button>
            </div>
          )}

          <details className="brief-disclosure">
            <summary>Generation info</summary>
            <p>{current?.kind} · {current && new Date(current.time).toLocaleString()}</p>
            <p>{current?.prompt}</p>
          </details>
        </>
      ) : (
        <p className="empty-hint">{current?.error ? "Checks skipped because generation failed." : "Load a plan to check room counts and connections."}</p>
      )}
    </aside>
  );
}
