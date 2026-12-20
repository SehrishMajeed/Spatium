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
import { generationResult } from "@/components/workspace/generation-result";
import {
  isValidAttemptRecord,
  type Attempt,
  type CanonicalFixtureId,
  type WorkspaceViewMode,
} from "@/types/workspace";


const MAX_STORED_ATTEMPTS = 40;

interface PersistedGeneration {
  id: string;
  mode: "normal" | "constrained";
  brief: string;
  grid: string;
  concept: string | null;
  error: string | null;
  createdAt: string;
}

interface SystemHealth {
  inference: "online" | "offline";
  storage: "mongodb-online" | "mongodb-offline" | "local-only";
}

async function readHealth(): Promise<SystemHealth | null> {
  try {
    const response = await fetch("/api/health", { cache: "no-store" });
    return response.ok ? await response.json() : null;
  } catch {
    return null;
  }
}

function attemptsFromGenerations(records: PersistedGeneration[]): Attempt[] {
  return records.flatMap((record) => {
    const attempts: Attempt[] = [{
      id: record.id,
      prompt: record.brief,
      source: record.grid,
      kind: record.mode === "normal" ? "Baseline" : "Constrained",
      time: record.createdAt,
      error: record.error ?? undefined,
    }];
    if (record.concept) {
      attempts.push({
        id: `${record.id}-concept`,
        prompt: record.brief,
        source: record.concept,
        kind: "Room-list concept",
        time: record.createdAt,
      });
    }
    return attempts;
  });
}

async function fetchPersistedAttempts(): Promise<Attempt[]> {
  const response = await fetch("/api/generations", {
    headers: { "x-spatium-client": "studio" },
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error("Saved runs are available in local development mode.");
  }
  const payload = await response.json() as { generations?: PersistedGeneration[] };
  return attemptsFromGenerations(payload.generations ?? []);
}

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

export function Workspace({ownerId}: {ownerId:string}) {
  const STORAGE_KEY = "spatium-workspace:"+ownerId;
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
  const [health, setHealth] = useState<SystemHealth | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function restoreWorkspace() {
      let restored: Attempt[] = [];
      let previousId = "";
      try {
        const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
        if (saved && typeof saved === "object" && "items" in saved && Array.isArray(saved.items)) {
          if ("active" in saved && typeof saved.active === "string") previousId = saved.active;
          restored = saved.items
            .filter(isValidAttemptRecord)
            .slice(0, MAX_STORED_ATTEMPTS);
          if ("project" in saved && typeof saved.project === "string") {
            setProject(saved.project);
          }
        }
      } catch {
        setStatus("Local history could not be loaded.");
      }

      try {
        const persisted = await fetchPersistedAttempts();
        const merged = new Map<string, Attempt>();
        for (const item of [...persisted, ...restored]) merged.set(item.id, item);
        restored = Array.from(merged.values())
          .sort((a, b) => b.time.localeCompare(a.time))
          .slice(0, MAX_STORED_ATTEMPTS);
      } catch {
        // Browser-local history remains available when the development API is offline.
      }

      const readiness = await readHealth();
      if (!cancelled) {
        setHealth(readiness);
        setItems(restored);
        const previous = restored.find((item) => item.id === previousId) ?? restored[0];
        setActive(previous?.id ?? "");
        let pending = "";
        try {
          pending = sessionStorage.getItem("spatium.pending") ?? "";
          sessionStorage.removeItem("spatium.pending");
        } catch { /* The studio can still accept a manual brief. */ }
        if (pending) setActive("");
        setBrief(pending || previous?.prompt || "");
        setReady(true);
      }
    }

    void restoreWorkspace();
    return () => {
      cancelled = true;
    };
  }, [STORAGE_KEY]);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ project, items, active }));
    } catch {
      console.warn("Browser storage is unavailable; export the project to keep a copy.");
    }
  }, [items, project, active, ready, STORAGE_KEY]);

  const current = items.find((v) => v.id === active);
  const other = items.find((v) => v.id === compare && v.id !== active);
  const report = current && !current.error
    ? validateFloorPlan(current.source, roomListConcept(current.prompt)?.counts)
    : null;

  async function saveCopy() {
    if (!current || !report?.spatialValid) return;
    setBusy(true);
    try {
      const res = await fetch("/api/plans", {method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({title:project, prompt:current.prompt,grid:current.source})});
      setStatus(res.ok ? "Copy saved in Plans." : (await res.json()).error);
    } catch { setStatus("Could not save. Please retry."); }
    finally { setBusy(false); }
  }

  async function generate() {
    if (busy || !brief.trim()) return;
    setBusy(true);
    const added: Attempt[] = [];
    let warning = "";
    let failure = "";

    try {
      for (const mode of ["normal", "constrained"] as const) {
        setStatus(mode === "normal" ? "1 of 2 · Drawing the first layout…" : "2 of 2 · Drawing with grid rules…");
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

        if (result.storageWarning) warning = result.storageWarning;
        added.push({
          id: result.id,
          prompt: brief,
          source: result.grid ?? "",
          kind: mode === "normal" ? "Baseline" : "Constrained",
          time: new Date().toISOString(),
          error: result.error ?? undefined,
        });

        if (result.error) break;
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

    } catch (error) {
      failure = error instanceof Error ? error.message : "Generation failed.";
    } finally {
      const result = generationResult(added);
      void readHealth().then(setHealth);
      const message = failure && added.length ? `Comparison incomplete. ${failure}` : failure || result.message;
      setStatus([message, warning].filter(Boolean).join(" "));
      if (added.length > 0) {
        setItems((old) => [...added, ...old].slice(0, MAX_STORED_ATTEMPTS));
        setActive(result.active.id);
        setCompare("");
        setView("spatial");
        requestAnimationFrame(() => document.querySelector(".workspace-main")?.scrollIntoView({ block: "nearest" }));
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

  async function loadSavedGenerations() {
    setStatus("Syncing saved generation evidence…");
    try {
      const persisted = await fetchPersistedAttempts();
      if (persisted.length === 0) {
        setStatus("No saved generation evidence found yet.");
        return;
      }
      setItems((old) => {
        const merged = new Map<string, Attempt>();
        for (const item of [...persisted, ...old]) merged.set(item.id, item);
        return Array.from(merged.values())
          .sort((a, b) => b.time.localeCompare(a.time))
          .slice(0, MAX_STORED_ATTEMPTS);
      });
      if (!active) setActive(persisted[0].id);
      setStatus(`Synced ${persisted.length} saved attempts.`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Could not sync saved runs.");
    }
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
          <label htmlFor="project">Project name</label>
          <input
            id="project"
            value={project}
            maxLength={80}
            onChange={(e) => setProject(e.target.value)}
          />
        </div>
        <div className="project-bar-actions">
          {health && (
            <div className="system-readiness" aria-label="System readiness">
              <span
                className={`readiness-pill ${health.inference === "online" ? "pill-ok" : "pill-warn"}`}
                title={
                  health.inference === "online"
                    ? "Local llama.cpp server is reachable on port 8087."
                    : "Local llama.cpp server (:8087) is offline. Canonical fixtures work offline; start llama-server for AI generation."
                }
              >
                <i className="readiness-dot" aria-hidden="true" />
                Model: {health.inference === "online" ? "Online" : "Offline"}
              </span>
              <span
                className={`readiness-pill ${health.storage === "mongodb-online" ? "pill-ok" : health.storage === "mongodb-offline" ? "pill-warn" : "pill-neutral"}`}
                title={
                  health.storage === "mongodb-online"
                    ? "Attempts are saved locally and mirrored to MongoDB."
                    : health.storage === "mongodb-offline"
                      ? "MongoDB is configured but unreachable. Local JSON capture remains active."
                      : "Attempts are saved to local JSON files. Set MONGODB_URI in .env.local to enable MongoDB mirroring."
                }
              >
                <i className="readiness-dot" aria-hidden="true" />
                Storage: {health.storage === "mongodb-online" ? "Local + MongoDB" : health.storage === "mongodb-offline" ? "MongoDB offline" : "Local JSON"}
              </span>
            </div>
          )}
          <button type="button" disabled={busy} onClick={() => void loadSavedGenerations()}>
            Refresh history
          </button>
          <button type="button" disabled={busy || !report?.spatialValid} onClick={saveCopy}>Save plan</button>
          <button type="button" disabled={!items.length} onClick={exportProject}>
            Export ↓
          </button>
        </div>
      </header>

      <p className="workspace-status" role="status" aria-live="polite">
        {status}
      </p>

      <div className="workspace-layout" aria-busy={busy}>
        <AttemptSidebar
          brief={brief}
          onBriefChange={setBrief}
          onGenerate={() => void generate()}
          onLoadFixture={loadFixture}
          onSelectAttempt={(item) => {
            setStatus("");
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
