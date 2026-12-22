"use client";

import { validateFloorPlan } from "@/lib/spatial/validator";
import { extractRoomBrief, roomListConcept } from "@/lib/spatial/room-brief";
import { formatAttemptKindLabel } from "@/components/workspace/generation-result";
import type { Attempt, CanonicalFixtureId } from "@/types/workspace";

interface AttemptSidebarProps {
  conceptOnly?: boolean;
  mode: string;
  onMode: (value: string) => void;
  brief: string;
  onBriefChange: (value: string) => void;
  onGenerate: () => void;
  onLoadFixture: (fixtureId: CanonicalFixtureId) => void;
  onSelectAttempt: (attempt: Attempt) => void;
  onClearHistory: () => void;
  items: Attempt[];
  activeId: string;
  busy: boolean;
  ready: boolean;
}

const PRESET_BRIEFS = [
  {
    label: "1 bed + bath + hall",
    brief: "One bedroom, one bathroom and one hall.",
  },
  {
    label: "Open kitchen layout",
    brief: "A small home with one bedroom, an open kitchen and a living area.",
  },
  {
    label: "5 rooms (pilot limit)",
    brief: "Two bedrooms, a kitchen, a bathroom and a living room.",
  },
  {
    label: "Four rooms",
    brief: "One bedroom, one kitchen, one bathroom, one living room",
  },
] as const;

const FIXTURE_BUTTONS: { id: CanonicalFixtureId; label: string }[] = [
  { id: "valid", label: "Valid 4-room" },
  { id: "inaccessible", label: "Inaccessible rooms" },
  { id: "invalid", label: "Invalid 'X' cell" },
];

export function AttemptSidebar({
  conceptOnly = false, mode, onMode, brief,
  onBriefChange,
  onGenerate,
  onLoadFixture,
  onSelectAttempt,
  onClearHistory,
  items,
  activeId,
  busy,
  ready,
}: AttemptSidebarProps) {
  const extracted = brief.trim() ? extractRoomBrief(brief) : null;
  const counts = extracted && extracted.status === "supported" ? extracted.counts : undefined;
  return (
    <aside className="workspace-input" aria-label="Design brief and attempts">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onGenerate();
        }}
      >
        <h2>Design brief</h2>
        <div className="field-header">
          <label htmlFor="brief">Describe your home</label>
          <small>{brief.length} / 2,000</small>
        </div>
        <textarea
          id="brief"
          value={brief}
          maxLength={2000}
          required
          disabled={busy}
          rows={4}
          onChange={(e) => onBriefChange(e.target.value)}
          placeholder="Two bedrooms and a kitchen, connected by doorways."
        />
        <div className="preset-row" aria-label="Sample prompts">
          {PRESET_BRIEFS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              className="chip-button"
              disabled={busy}
              onClick={() => onBriefChange(preset.brief)}
            >
              {preset.label}
            </button>
          ))}
        </div>
        {counts && <div className="requirements" aria-live="polite">
          {Object.entries({B:"Bed",K:"Kitchen",L:"Living",T:"Bath"} as const).map(([key,name]) => {
            const count = counts[key as keyof typeof counts];
            return count ? <span key={key}>{count} × {name}</span> : null;
          })}
          {extracted?.openPlan && <span>Open plan</span>}
        </div>}
        {extracted?.status === "unsupported_count" && (
          <p className="requirements-note" role="status">
            {extracted.totalRooms} rooms requested. The pilot draft supports up to {extracted.maxRooms}; {conceptOnly ? "Reduce the room count to continue." : "AI generation will still run with your full brief."}
          </p>
        )}
        {conceptOnly ? <p className="requirements-note">Algorithmic design mode. Live AI comparison is available in the local research environment.</p> : <label className="mode-field">AI mode
          <select disabled={busy} value={mode} onChange={event => onMode(event.target.value)}>
            <option value="both">Compare both</option>
            <option value="normal">AI without drawing rules</option>
            <option value="constrained">AI with drawing rules</option>
          </select>
        </label>}
        <button
          type="submit"
          className="primary"
          disabled={!ready || busy || !brief.trim()}
        >
          {busy ? "Drawing…" : conceptOnly ? "Generate floor plan" : mode === "both" ? "✦ Generate plans" : "✦ Generate plan"}
        </button>
      </form>

      <details className="sidebar-section">
        <summary>Example plans</summary>
        <div className="fixture-grid">
          {FIXTURE_BUTTONS.map((fixture) => (
            <button
              key={fixture.id}
              type="button"
              className="chip-button"
              disabled={busy}
              onClick={() => onLoadFixture(fixture.id)}
            >
              {fixture.label}
            </button>
          ))}
        </div>
      </details>

      <div className="sidebar-section">
        <div className="section-header">
          <h2>History · {items.length}</h2>
          {items.length > 0 && (
            <button
              type="button"
              className="ghost-link"
              disabled={busy}
              onClick={onClearHistory}
            >
              Clear
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <p className="empty-hint">
            Your layouts will appear here.
          </p>
        ) : (
          <ul className="variant-list">
            {items.map((item) => {
              const checked = validateFloorPlan(
                item.source,
                roomListConcept(item.prompt)?.counts,
              );
              const statusTone = !checked.syntaxValid
                ? "dot-error"
                : checked.spatialValid
                  ? "dot-pass"
                  : "dot-warn";

              return (
                <li key={item.id}>
                  <button
                    type="button"
                    disabled={busy}
                    aria-pressed={activeId === item.id}
                    onClick={() => onSelectAttempt(item)}
                  >
                    <span className="attempt-title">
                      <i className={`status-dot ${statusTone}`} aria-hidden="true" />
                      <strong>{formatAttemptKindLabel(item.kind)}</strong>
                    </span>
                    <small>{new Date(item.time).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"})} · {item.prompt}</small>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </aside>
  );
}
