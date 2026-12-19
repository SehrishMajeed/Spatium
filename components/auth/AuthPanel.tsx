"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export function AuthPanel({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError("");
    const response = await fetch(`/api/auth/${mode}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, email, password }) });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) { setError(data.error ?? "Something went wrong."); setBusy(false); return; }
    router.push("/dashboard"); router.refresh();
  }
  return <form onSubmit={submit} className="mx-auto grid max-w-md gap-4 rounded-xl border border-[var(--line)] bg-[var(--sheet)] p-6">
    {mode === "register" && <label className="grid gap-2 text-sm">Name<input required minLength={2} value={name} onChange={(e) => setName(e.target.value)} /></label>}
    <label className="grid gap-2 text-sm">Email<input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
    <label className="grid gap-2 text-sm">Password<input required minLength={8} type="password" value={password} onChange={(e) => setPassword(e.target.value)} /></label>
    {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
    <button className="action" disabled={busy}>{busy ? "Working…" : mode === "login" ? "Sign in" : "Create account"}</button>
  </form>;
}
