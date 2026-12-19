"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type User = { name: string; email: string };
type Project = { _id: string; title: string; description?: string };

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null); const [projects, setProjects] = useState<Project[]>([]); const [title, setTitle] = useState(""); const [error, setError] = useState("");
  useEffect(() => { Promise.all([fetch("/api/auth/me"), fetch("/api/projects")]).then(async ([auth, projectsResponse]) => { if (!auth.ok) { router.push("/login"); return; } setUser((await auth.json()).user); if (projectsResponse.ok) setProjects((await projectsResponse.json()).projects); }); }, [router]);
  async function createProject() { const response = await fetch("/api/projects", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title }) }); const data = await response.json(); if (!response.ok) { setError(data.error); return; } setProjects((current) => [data.project, ...current]); setTitle(""); }
  async function remove(id: string) { const response = await fetch(`/api/projects/${id}`, { method: "DELETE" }); if (response.ok) setProjects((current) => current.filter((project) => project._id !== id)); }
  return <main className="min-h-screen"><div className="mx-auto max-w-7xl px-6 py-8"><header className="flex items-center justify-between border-b border-[var(--line)] pb-5"><Link className="brand" href="/">Spatium</Link><button onClick={async () => { await fetch("/api/auth/logout", { method: "POST" }); router.push("/"); }}>Sign out</button></header><section className="py-14"><p className="eyebrow">Private dashboard</p><h1 className="my-3 text-5xl">{user ? `Good to see you, ${user.name}.` : "Loading workspace…"}</h1><p className="intro">Create and manage your saved design projects. Research generations remain immutable evidence.</p></section><section className="grid gap-6 lg:grid-cols-[.7fr_1.3fr]"><form className="rounded-xl border border-[var(--line)] bg-[var(--sheet)] p-6" onSubmit={(event) => { event.preventDefault(); void createProject(); }}><p className="eyebrow">New project</p><h2 className="my-3 text-2xl">Organize a design brief.</h2><input required minLength={2} placeholder="e.g. Weekend residence" value={title} onChange={(event) => setTitle(event.target.value)} /><button className="action mt-4 w-full">Create project</button>{error && <p className="mt-3 text-sm text-red-300">{error}</p>}</form><div className="rounded-xl border border-[var(--line)] bg-[var(--sheet)] p-6"><div className="flex items-center justify-between"><div><p className="eyebrow">Your projects</p><h2 className="my-3 text-2xl">Saved work</h2></div><Link className="action" href="/">Open studio</Link></div>{projects.length === 0 ? <p className="text-[var(--muted)]">No projects yet. Create your first one to begin.</p> : <ul className="grid gap-3">{projects.map((project) => <li key={project._id} className="flex items-center justify-between border border-[var(--line)] p-4"><span>{project.title}</span><button onClick={() => void remove(project._id)}>Delete</button></li>)}</ul>}</div></section></div></main>;
}
