"use client";

import { useState } from "react";
import { parseFloorPlan } from "@/lib/spatial/parser";
import { validateFloorPlan } from "@/lib/spatial/validator";
import { roomListConcept } from "@/lib/spatial/room-brief";
import { FloorPlanSvg } from "@/components/visualization/FloorPlanSvg";
import { RoomModel } from "@/components/visualization/RoomModel";
import { GridDiagnostics } from "@/components/prototype/GridDiagnostics";
import {
  computeSourceDiffCount,
  type Attempt,
  type WorkspaceViewMode,
} from "@/types/workspace";

interface PlanCanvasProps {
  current?: Attempt;
  other?: Attempt;
  items: Attempt[];
  compareId: string;
  onCompareChange: (id: string) => void;
  view: WorkspaceViewMode;
  onViewChange: (view: WorkspaceViewMode) => void;
  selectedCell: string;
  onSelectCell: (cell: string) => void;
  onLoadValidExample: () => void;
}

const VIEW_MODES: { id: WorkspaceViewMode; label: string }[] = [
  { id: "spatial", label: "Isometric 3D" },
  { id: "2d", label: "2D plan" },
  { id: "raw", label: "Source grid" },
];

export function PlanCanvas({
  current,
  other,
  items,
  compareId,
  onCompareChange,
  view,
  onViewChange,
  selectedCell,
  onSelectCell,
  onLoadValidExample,
}: PlanCanvasProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  async function copySource(item: Attempt) {
    try {
      await navigator.clipboard.writeText(item.source);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId((prev) => (prev === item.id ? null : prev)), 2000);
    } catch {
      // Clipboard API unavailable in non-secure contexts; raw export remains available.
    }
  }

  function downloadRawGrid(item: Attempt) {
    const url = URL.createObjectURL(new Blob([item.source], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `spatium-${item.kind.toLowerCase().replaceAll(/\s+/g, "-")}.txt`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function renderCard(item: Attempt) {
    if (item.error) return (
      <article className="variant-canvas" key={item.id}>
        <strong>{item.kind} · Generation failed</strong>
        <p className="inline-alert">{item.error}</p>
        <p>No layout was evaluated. Retry with the same brief or load an example.</p>
      </article>
    );
    const parsed = parseFloorPlan(item.source);
    const checked = validateFloorPlan(item.source, roomListConcept(item.prompt)?.counts);
    const counterpart = other
      ? item.id === current?.id
        ? other.source
        : current?.source
      : undefined;
    const geometryBlocked = !parsed.ok || !checked.spatialValid;
    const badgeClass = !checked.syntaxValid
      ? "badge-error"
      : checked.spatialValid
        ? "badge-pass"
        : "badge-warn";
    const badgeLabel = !checked.syntaxValid
      ? "Syntax failed"
      : checked.spatialValid
        ? "Spatial checks passed"
        : "Needs review";

    return (
      <article className="variant-canvas" key={item.id}>
        <header>
          <div className="canvas-card-title">
            <strong>{item.kind}</strong>
            <span className={`status-pill ${badgeClass}`}>{badgeLabel}</span>
          </div>
          <div className="canvas-card-actions">
            <button
              type="button"
              className="mini-action"
              onClick={() => void copySource(item)}
              disabled={!item.source}
            >
              {copiedId === item.id ? "Copied ✓" : "Copy grid"}
            </button>
            <button
              type="button"
              className="mini-action"
              onClick={() => downloadRawGrid(item)}
              disabled={!item.source}
            >
              Raw .txt ↓
            </button>
          </div>
        </header>

        {item.kind === "Room-list concept" && (
          <p>Illustrative draft from room counts only. Select Baseline or Constrained to inspect the original AI outputs.</p>
        )}

        {view !== "raw" && geometryBlocked && (
          <p className="gate-notice" role="status">
            2D and 3D rendering are gated until syntax and spatial checks pass. Inspecting raw source.
          </p>
        )}

        {view === "raw" || geometryBlocked ? (
          <GridDiagnostics
            source={item.source}
            selected={selectedCell}
            comparison={counterpart}
          />
        ) : view === "2d" ? (
          <FloorPlanSvg
            plan={parsed.plan}
            selected={selectedCell}
            onSelect={onSelectCell}
          />
        ) : (
          <RoomModel
            plan={parsed.plan}
            selected={selectedCell}
            onSelect={onSelectCell}
          />
        )}

        <p className="panel-checks">
          Syntax {checked.syntaxValid ? "passed" : "failed"} · Spatial{" "}
          {checked.syntaxValid ? (checked.spatialValid ? "passed" : "failed") : "skipped"} · Room
          counts{" "}
          {checked.requirementsMet === null
            ? "unchecked"
            : checked.requirementsMet
              ? "match"
              : "mismatch"}
        </p>

        {checked.syntaxValid && checked.issues.length > 0 && (
          <details>
            <summary>{checked.issues.length} spatial findings</summary>
            <ul>
              {checked.issues.map((issue, idx) => (
                <li key={idx}>{issue.message}</li>
              ))}
            </ul>
          </details>
        )}
      </article>
    );
  }

  return (
    <div className="workspace-main">
      <div className="canvas-toolbar">
        <div role="group" aria-label="Representation">
          {VIEW_MODES.map((mode) => (
            <button
              key={mode.id}
              type="button"
              aria-pressed={view === mode.id}
              onClick={() => onViewChange(mode.id)}
            >
              {mode.label}
            </button>
          ))}
        </div>

        <label className="compare-control">
          <span>Compare with</span>
          <select
            value={compareId}
            onChange={(e) => onCompareChange(e.target.value)}
            disabled={items.length < 2}
          >
            <option value="">Single view</option>
            {items
              .filter((v) => v.id !== current?.id)
              .map((v) => (
                <option key={v.id} value={v.id}>
                  {v.kind} · {v.prompt.slice(0, 24)}
                </option>
              ))}
          </select>
        </label>
      </div>

      {current ? (
        <>
          {!current.error && (() => {
            const activeReport = validateFloorPlan(
              current.source,
              roomListConcept(current.prompt)?.counts,
            );
            const totalRooms = activeReport.syntaxValid
              ? Object.values(activeReport.roomCounts).reduce((a, b) => a + b, 0)
              : 0;
            const renderable = activeReport.syntaxValid && activeReport.spatialValid;
            return (
              <div className="proof-telemetry-bar" aria-label="Verification telemetry">
                <span>GRID 15×9</span>
                <span className={activeReport.syntaxValid ? "tele-pass" : "tele-error"}>
                  SYNTAX {activeReport.syntaxValid ? "PASS" : "FAIL"}
                </span>
                <span
                  className={
                    !activeReport.syntaxValid
                      ? "tele-muted"
                      : activeReport.spatialValid
                        ? "tele-pass"
                        : "tele-warn"
                  }
                >
                  SPATIAL{" "}
                  {activeReport.syntaxValid
                    ? activeReport.spatialValid
                      ? "PASS"
                      : "FAIL"
                    : "SKIPPED"}
                </span>
                <span className="tele-muted">ROOMS {totalRooms}</span>
                <span className={renderable ? "tele-pass" : "tele-warn"}>
                  GATE {renderable ? "RENDERABLE" : "BLOCKED"}
                </span>
              </div>
            );
          })()}
          <div className={other ? "canvas-pair" : "canvas-single"}>
            {renderCard(current)}
            {other && renderCard(other)}
          </div>
          {other && !current.error && !other.error && (
            <p className="comparison-note">
              {current.prompt === other.prompt ? "Same brief" : "Different briefs"} ·{" "}
              {computeSourceDiffCount(current.source, other.source)} differing source characters ·
              Evaluated with identical deterministic checks.
            </p>
          )}
        </>
      ) : (
        <div className="workspace-empty">
          <p className="eyebrow">15 × 9 canonical pilot</p>
          <h1>Every space begins with an idea.</h1>
          <p>
            Describe a single-storey home to run baseline and grammar-constrained generation, or
            load a canonical fixture to inspect validation rules.
          </p>
          <button type="button" className="primary" onClick={onLoadValidExample}>
            Load 4-room example →
          </button>
        </div>
      )}
    </div>
  );
}
