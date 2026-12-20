"use client";

import { useState } from "react";
import { parseFloorPlan } from "@/lib/spatial/parser";
import { validateFloorPlan } from "@/lib/spatial/validator";
import { roomListConcept } from "@/lib/spatial/room-brief";
import { FloorPlanSvg } from "@/components/visualization/FloorPlanSvg";
import { RoomModel } from "@/components/visualization/RoomModel";
import { GridDiagnostics } from "@/components/prototype/GridDiagnostics";
import {
  formatAttemptKindLabel,
  formatValidationSummary,
} from "@/components/workspace/generation-result";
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
  onRetryGeneration?: () => void;
  onEditCopy?: (item: Attempt) => void;
  onSavePlan?: () => void;
  busy?: boolean;
}

const VIEW_MODES: { id: WorkspaceViewMode; label: string; title: string }[] = [
  { id: "spatial", label: "◇ 3D", title: "Isometric 3D floor plan view" },
  { id: "2d", label: "▤ 2D", title: "Top-down 2D architectural plan" },
  { id: "raw", label: "Raw", title: "Inspect raw 15×9 character grid" },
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
  onRetryGeneration,
  onEditCopy,
  onSavePlan,
  busy = false,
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
    const kindLabel = formatAttemptKindLabel(item.kind);
    if (item.error) {
      return (
        <article className="variant-canvas" key={item.id}>
          <header>
            <div className="canvas-card-title">
              <strong>{kindLabel}</strong>
              <span className="status-pill badge-error">Generation failed</span>
            </div>
          </header>
          <p className="inline-alert">{item.error}</p>
          <p>No layout was evaluated. Retry with the same brief or load a checked sample.</p>
          <div className="canvas-action-row">
            {onRetryGeneration && (
              <button
                type="button"
                className="mini-action"
                title="Retry generating with the current brief"
                disabled={busy}
                onClick={onRetryGeneration}
              >
                Retry generation
              </button>
            )}
            <button
              type="button"
              className="mini-action"
              title="Load the handcrafted valid 4-room sample"
              onClick={onLoadValidExample}
            >
              Load example
            </button>
          </div>
        </article>
      );
    }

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
      ? "Unreadable plan"
      : checked.spatialValid
        ? "Checks passed"
        : "Needs review";

    const roomSummary = checked.syntaxValid
      ? `B:${checked.roomCounts.B} · K:${checked.roomCounts.K} · L:${checked.roomCounts.L} · T:${checked.roomCounts.T}`
      : "—";

    const firstIssue = checked.syntaxValid ? checked.issues[0] : checked.syntaxErrors[0];

    return (
      <article className="variant-canvas" key={item.id}>
        <header>
          <div className="canvas-card-title">
            <strong>{kindLabel}</strong>
            <span className={`status-pill ${badgeClass}`}>{badgeLabel}</span>
            {typeof item.duration === "number" && (
              <span className="status-duration">{(item.duration / 1000).toFixed(1)} s</span>
            )}
          </div>
          <div className="canvas-card-actions">
            {geometryBlocked && firstIssue?.row && firstIssue?.column && (
              <button
                type="button"
                className="mini-action"
                title="Jump to the first detected issue in the raw grid"
                onClick={() => {
                  onSelectCell(`${firstIssue.row! - 1},${firstIssue.column! - 1}`);
                  onViewChange("raw");
                }}
              >
                Show issue
              </button>
            )}
            {onEditCopy && (
              <button
                type="button"
                className="mini-action"
                title="Copy this brief into the editor to try a variation"
                disabled={busy}
                onClick={() => onEditCopy(item)}
              >
                Edit a copy
              </button>
            )}
            {onSavePlan && checked.syntaxValid && checked.spatialValid && item.id === current?.id && (
              <button
                type="button"
                className="mini-action"
                title="Save this verified plan to your Plans library"
                disabled={busy}
                onClick={onSavePlan}
              >
                Save plan
              </button>
            )}
            {view === "raw" && (
              <>
                <button
                  type="button"
                  className="mini-action"
                  title="Copy the raw 15×9 text grid to clipboard"
                  onClick={() => void copySource(item)}
                  disabled={!item.source}
                >
                  {copiedId === item.id ? "Copied ✓" : "Copy grid"}
                </button>
                <button
                  type="button"
                  className="mini-action"
                  title="Download raw grid as a .txt file"
                  onClick={() => downloadRawGrid(item)}
                  disabled={!item.source}
                >
                  Raw .txt ↓
                </button>
              </>
            )}
          </div>
        </header>

        {item.kind === "Room-list concept" && (
          <p className="panel-note">Deterministic room-list draft · Original AI output remains in history.</p>
        )}

        {view !== "raw" && geometryBlocked && (
          <p className="gate-notice" role="status">
            {formatValidationSummary(checked)} Showing the raw grid so you can inspect the issue.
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
          {formatValidationSummary(checked)} · Rooms: {roomSummary}
        </p>

        {checked.syntaxValid && checked.issues.length > 0 && (
          <details>
            <summary>View details ({checked.issues.length} {checked.issues.length === 1 ? "issue" : "issues"})</summary>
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
      {current && (
        <div className="canvas-toolbar">
          <div role="group" aria-label="Representation">
            {VIEW_MODES.map((mode) => (
              <button
                key={mode.id}
                type="button"
                title={mode.title}
                aria-pressed={view === mode.id}
                onClick={() => onViewChange(mode.id)}
              >
                {mode.label}
              </button>
            ))}
          </div>

          <div className="compare-controls-group">
            {items.length >= 2 && !other && (
              <button
                type="button"
                className="mini-action"
                title="Compare current layout with the previous attempt"
                onClick={() => {
                  const candidate = items.find((v) => v.id !== current.id);
                  if (candidate) onCompareChange(candidate.id);
                }}
              >
                Compare results
              </button>
            )}
            <label className="compare-control">
              <span>Compare</span>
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
                      {formatAttemptKindLabel(v.kind)} · {v.prompt.slice(0, 24)}
                    </option>
                  ))}
              </select>
            </label>
          </div>
        </div>
      )}

      {current ? (
        <>
          <div className={other ? "canvas-pair" : "canvas-single"}>
            {renderCard(current)}
            {other && renderCard(other)}
          </div>
          {other && !current.error && !other.error && (
            <details className="comparison-note">
              <summary>
                {current.prompt === other.prompt ? "Same brief" : "Different briefs"} · Advanced diff details
              </summary>
              <p>
                {computeSourceDiffCount(current.source, other.source)} differing source characters ·
                Evaluated with identical deterministic checks.
              </p>
            </details>
          )}
        </>
      ) : (
        <div className="workspace-empty">
          <p className="eyebrow">Floor plan studio</p>
          <h1>Start with a room list</h1>
          <p>Describe your home or try the checked 4-room sample.</p>
          <button type="button" className="primary" onClick={onLoadValidExample}>
            Load 4-room example →
          </button>
        </div>
      )}
    </div>
  );
}
