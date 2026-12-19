"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import styles from "./account.module.css";

type Row = {
  _id: string;
  title: string;
  updatedAt: string;
  grid?: string;
  prompt?: string;
  body?: string;
  description?: string;
};
const settings = {
  projects: ["description", "Project description", "Courtyard house"],
  plans: ["prompt", "Room description", "First floor plan"],
  briefs: ["prompt", "Rooms and connections", "Two-bedroom home"],
  notes: ["body", "Design feedback", "Kitchen access"],
} as const;

export function SignOut() {
  const [failed, setFailed] = useState(false);
  async function logout() {
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" });
      if (!res.ok) throw Error();
      localStorage.removeItem("spatium.jwt");
      location.replace("/login");
    } catch {
      setFailed(true);
    }
  }
  return (
    <button onClick={logout}>{failed ? "Retry sign out" : "Sign out"}</button>
  );
}

export function Records({ area }: { area: keyof typeof settings }) {
  const [field, label, example] = settings[area];
  const [rows, setRows] = useState<Row[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [editing, setEditing] = useState<Row>();
  const [revision, setRevision] = useState(0);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [continuous, setContinuous] = useState(false);
  const more = useRef<HTMLButtonElement>(null);
  const url = "/api/" + area;
  const pages = Math.ceil(total / 5);
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true);
      try {
        const res = await fetch(url + "?page=" + page, {
          signal: controller.signal,
          cache: "no-store",
        });
        if (res.status === 401) return location.replace("/login");
        if (!res.ok) throw Error();
        const data = await res.json();
        setRows((old) =>
          continuous && page > 1
            ? Array.from(
                new Map(
                  [...old, ...data[area]].map((row) => [row._id, row]),
                ).values(),
              )
            : data[area],
        );
        setTotal(data.total);
      } catch {
        if (!controller.signal.aborted)
          setStatus("Could not load records. Refresh to try again.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, [page, revision, area, url, continuous]);

  useEffect(() => {
    const target = more.current;
    if (!target || loading || busy || status.startsWith("Could not")) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setPage(page + 1);
    });
    observer.observe(target);
    return () => observer.disconnect();
  }, [continuous, loading, busy, page, pages, status]);

  async function change(id: string | undefined, form?: HTMLFormElement) {
    if (!form && !confirm("Delete this " + area.slice(0, -1) + " permanently?"))
      return;
    setBusy(true);
    setStatus("");
    try {
      const res = await fetch(url + (id ? "/" + id : ""), {
        method: form ? (id ? "PATCH" : "POST") : "DELETE",
        headers: { "Content-Type": "application/json" },
        body: form
          ? JSON.stringify(Object.fromEntries(new FormData(form)))
          : undefined,
      });
      if (res.status === 401) return location.replace("/login");
      if (!res.ok) {
        setStatus((await res.json()).error);
        return;
      }
      form?.reset();
      setEditing(undefined);
      setStatus(
        form
          ? id
            ? "Changes saved."
            : "Added. Please see the table below."
          : "Deleted.",
      );
      setPage(
        form || continuous
          ? 1
          : rows.length === 1
            ? Math.max(1, page - 1)
            : page,
      );
      setRevision((n) => n + 1);
    } catch {
      setStatus("Connection interrupted. Refresh before retrying.");
    } finally {
      setBusy(false);
    }
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void change(editing?._id, event.currentTarget);
  }
  return (
    <>
      <h1 className="capitalize">{area}</h1>
      <form
        key={editing?._id ?? "new"}
        className={styles.editor}
        onSubmit={submit}
      >
        <label>
          Title
          <input
            autoFocus={!!editing}
            name="title"
            required
            minLength={2}
            maxLength={120}
            defaultValue={editing?.title}
            placeholder={example}
          />
        </label>
        <label>
          {label}
          <textarea
            name={field}
            maxLength={2000}
            rows={2}
            defaultValue={editing?.[field]}
          />
        </label>
        <button className="action" disabled={busy}>
          {editing ? "Save changes" : "Add " + area.slice(0, -1)}
        </button>
        {editing && (
          <button type="button" onClick={() => setEditing(undefined)}>
            Cancel
          </button>
        )}
      </form>
      <p className="py-4" role="status">
        {loading
          ? "Loading…"
          : status ||
            (total
              ? total + " saved"
              : "Your first " + area.slice(0, -1) + " will appear here.")}
      </p>
      <table className={styles.table} aria-label={area}>
        <thead>
          <tr>
            <th>Title & details</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row._id}>
              <td>
                <strong>{row.title}</strong>
                <p className="whitespace-pre-wrap">{row[field]}</p>
                {row.grid && (
                  <details>
                    <summary>View grid</summary>
                    <pre className="overflow-auto">{row.grid}</pre>
                  </details>
                )}
                <small>
                  Updated {new Date(row.updatedAt).toLocaleDateString()}
                </small>
              </td>
              <td>
                <button disabled={busy} onClick={() => setEditing(row)}>
                  Update
                </button>
                <button disabled={busy} onClick={() => change(row._id)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {pages > 1 && (
        <button
          className="my-3"
          aria-pressed={continuous}
          onClick={() => {
            setPage(1);
            setContinuous(!continuous);
          }}
        >
          {continuous ? "Use numbered pages" : "Scroll to load more"}
        </button>
      )}
      {continuous && page < pages && !loading && (
        <button ref={more} onClick={() => setPage(page + 1)}>
          Load more
        </button>
      )}
      {!continuous && pages > 1 && (
        <div className="flex flex-wrap gap-2 py-4">
          <button disabled={page === 1} onClick={() => setPage(page - 1)}>
            Previous
          </button>
          {Array.from(
            { length: Math.min(5, pages) },
            (_, i) => Math.max(1, Math.min(page - 2, pages - 4)) + i,
          ).map((n) => (
            <button
              key={n}
              aria-pressed={n === page}
              onClick={() => setPage(n)}
            >
              {n}
            </button>
          ))}
          <button disabled={page === pages} onClick={() => setPage(page + 1)}>
            Next
          </button>
        </div>
      )}
    </>
  );
}
