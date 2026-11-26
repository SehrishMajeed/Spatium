"use client";

import { useEffect, useState } from "react";
import { validateFloorPlan } from "@/lib/spatial/validator";
import { roomListConcept } from "@/lib/spatial/room-brief";
import {
  disconnectedPilotPlan,
  invalidPilotPlan,
  validPilotPlan,
} from "@/data/sample-plans";
import { AttemptSidebar } from "@/components/workspace/AttemptSidebar";
import { PlanCanvas } from "@/components/workspace/PlanCanvas";
import { PlanInspector } from "@/components/workspace/PlanInspector";
import {
  isValidAttemptRecord,
  type Attempt,
  type CanonicalFixtureId,
  type WorkspaceViewMode,
} from "@/types/workspace";

const STORAGE_KEY = "spatium-workspace";
const MAX_STORED_ATTEMPTS = 40;

const CANONICAL_FIXTURES: Record<
  CanonicalFixtureId,
  { kind: string; prompt: string; source: string }
> = {
  valid: {
    kind: "Handcrafted valid",
    prompt: "One bedroom, one kitchen, one bathroom, one living room",
    source: validPilotPlan,
  },
  inaccessible: {
    kind: "Inaccessible fixture",
    prompt: "One bedroom, one kitchen, one bathroom, one living room",
    source: disconnectedPilotPlan,
  },
  invalid: {
    kind: "Invalid 'X' fixture",
    prompt: "One bedroom, one kitchen, one bathroom, one living room",
    source: invalidPilotPlan,
  },
};

export function Workspace() {
  const [items, setItems] = useState<Attempt[]>([]);
  const [project, setProject] = useState("My residence");
  const [active, setActive] = useState("");
  const [compare, setCompare] = useState("");
  const [brief, setBrief] = useState("");
  const [view, setView] = useState<WorkspaceViewMode>("spatial");
  const [selected, setSelected] = useState("");
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState("");

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
        if (saved && typeof saved === "object" && "items" in saved && Array.isArray(saved.items)) {
          const restored = saved.items
            .filter(isValidAttemptRecord)
            .slice(0, MAX_STORED_ATTEMPTS);
          setItems(restored);
          setActive(restored[0]?.id ?? "");
          setBrief(restored[0]?.prompt ?? "");
          if ("project" in saved && typeof saved.project === "string") {
            setProject(saved.project);
          }
        }
      } catch {
        setStatus("Local history could not be loaded.");
      }
      setReady(true);
    });
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ project, items }));
    } catch {
      console.warn("Browser storage is unavailable; export the project to keep a copy.");
    }
  }, [items, project, ready]);

  const current = items.find((v) => v.id === active);
  const other = items.find((v) => v.id === compare && v.id !== active);
  const report = current
    ? validateFloorPlan(current.source, roomListConcept(current.prompt)?.counts)
    : null;

  async function generate() {
    if (busy || !brief.trim()) return;
    setBusy(true);
    const added: Attempt[] = [];

    try {
      for (const mode of ["normal", "constrained"] as const) {
        setStatus(`Generating ${mode === "normal" ? "baseline" : "constrained"} layout…`);
        const response = await fetch("/api/plan", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-spatium-client": "studio",
          },
          body: JSON.stringify({ brief, mode }),
          signal: AbortSignal.timeout(100_000),
        });
        const result = await response.json();
        if (!response.ok && !result.id) {
          throw new Error(result.error ?? "Generation failed.");
        }

        added.push({
          id: result.id,
          prompt: brief,
          source: result.grid ?? "",
          kind: mode === "normal" ? "Baseline" : "Constrained",
          time: new Date().toISOString(),
          error: result.error ?? undefined,
        });

        if (result.concept) {
          added.push({
            id: `${result.id}-concept`,
            prompt: brief,
            source: result.concept,
            kind: "Room-list concept",
            time: new Date().toISOString(),
          });
        }
      }

      setStatus("Attempts saved. Inspect each result and its checks.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Generation failed.");
    } finally {
      if (added.length > 0) {
        setItems((old) => [...added, ...old].slice(0, MAX_STORED_ATTEMPTS));
        setActive(added[0].id);
        setCompare(added.find((v) => v.kind === "Constrained")?.id ?? "");
        setSelected("");
      }
      setBusy(false);
    }
  }

  function loadFixture(fixtureId: CanonicalFixtureId) {
    const fixture = CANONICAL_FIXTURES[fixtureId];
    const item: Attempt = {
      id: crypto.randomUUID(),
      prompt: fixture.prompt,
      source: fixture.source,
      kind: fixture.kind,
      time: new Date().toISOString(),
    };
    setItems((old) => [item, ...old].slice(0, MAX_STORED_ATTEMPTS));
    setActive(item.id);
    setCompare("");
    setSelected("");
    setStatus(`Loaded ${fixture.kind.toLowerCase()}.`);
  }

  function exportProject() {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify({ project, items }, null, 2)], { type: "application/json" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "spatium-project.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function clearHistory() {
    setItems([]);
    setActive("");
    setCompare("");
    setSelected("");
    setStatus("Cleared local workspace history.");
  }

  return (
    <section className="workspace">
      <header className="project-bar">
        <div className="project-title-field">
          <label htmlFor="project">Project · saved locally in browser</label>
          <input
            id="project"
            value={project}
            maxLength={80}
            onChange={(e) => setProject(e.target.value)}
          />
        </div>
        <div className="project-bar-actions">
          <button type="button" disabled={!items.length} onClick={exportProject}>
            Export project ↓
          </button>
        </div>
      </header>

      <p className="workspace-status" role="status" aria-live="polite">
        {status}
      </p>

      <div className="workspace-layout">
        <AttemptSidebar
          brief={brief}
          onBriefChange={setBrief}
          onGenerate={() => void generate()}
          onLoadFixture={loadFixture}
          onSelectAttempt={(item) => {
            setActive(item.id);
            setBrief(item.prompt);
            setSelected("");
            if (compare === item.id) setCompare("");
          }}
          onClearHistory={clearHistory}
          items={items}
          activeId={active}
          busy={busy}
          ready={ready}
        />

        <PlanCanvas
          current={current}
          other={other}
          items={items}
          compareId={compare}
          onCompareChange={setCompare}
          view={view}
          onViewChange={setView}
          selectedCell={selected}
          onSelectCell={setSelected}
          onLoadValidExample={() => loadFixture("valid")}
        />

        <PlanInspector
          current={current}
          report={report}
          selectedCell={selected}
          onInspectCoordinate={(row, column) => {
            setSelected(`${row - 1},${column - 1}`);
            setView("raw");
          }}
          onClearSelection={() => setSelected("")}
        />
      </div>
    </section>
  );
}
