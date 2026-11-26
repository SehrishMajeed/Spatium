"use client";

import { validateFloorPlan } from "@/lib/spatial/validator";
import { roomListConcept } from "@/lib/spatial/room-brief";
import type { Attempt, CanonicalFixtureId } from "@/types/workspace";

interface AttemptSidebarProps {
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
    label: "2 bedrooms + kitchen",
    brief: "Make my home with two rooms and one kitchen",
  },
  {
    label: "4-room pilot",
    brief: "One bedroom, one kitchen, one bathroom, one living room",
  },
] as const;

const FIXTURE_BUTTONS: { id: CanonicalFixtureId; label: string }[] = [
  { id: "valid", label: "Valid 4-room" },
  { id: "inaccessible", label: "Inaccessible rooms" },
  { id: "invalid", label: "Invalid 'X' cell" },
];

export function AttemptSidebar({
  brief,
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
  return (
    <aside className="workspace-input" aria-label="Design brief and attempts">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onGenerate();
        }}
      >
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
        <button
          type="submit"
          className="primary"
          disabled={!ready || busy || !brief.trim()}
        >
          {busy ? "Generating paired runs…" : "Generate comparison →"}
        </button>
      </form>

      <div className="sidebar-section">
        <div className="section-header">
          <h2>Canonical fixtures</h2>
        </div>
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
      </div>

      <div className="sidebar-section">
        <div className="section-header">
          <h2>Attempts · {items.length}</h2>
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
            Generate a paired run or load a canonical fixture above to inspect its layout and checks.
          </p>
        ) : (
          <div className="variant-list" role="list">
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
                <button
                  key={item.id}
                  type="button"
                  role="listitem"
                  aria-pressed={activeId === item.id}
                  onClick={() => onSelectAttempt(item)}
                >
                  <span className="attempt-title">
                    <i className={`status-dot ${statusTone}`} aria-hidden="true" />
                    <strong>{item.kind}</strong>
                  </span>
                  <small>{item.prompt}</small>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
}
