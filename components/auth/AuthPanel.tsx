"use client";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { BrandMark } from "@/components/BrandMark";
import styles from "./account.module.css";

export function AuthPanel({ mode }: { mode: "login" | "register" }) {
  const registering = mode === "register";
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/auth/" + mode, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          Object.fromEntries(new FormData(event.currentTarget)),
        ),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error);
        return;
      }
      if (!registering) localStorage.setItem("spatium.jwt", data.token);
      location.replace(registering ? "/login?registered=1" : sessionStorage.getItem("spatium.pending") ? "/studio" : "/dashboard");
    } catch {
      setError("Check your connection and browser storage, then try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className={styles.shell}>
      <Link className="brand py-6" href="/">
        <BrandMark size={26} /> Spatium
      </Link>
      <form className={styles.auth} onSubmit={submit}>
        <p className="eyebrow">Private studio</p>
        <h1>{registering ? "Create account" : "Welcome back"}</h1>
        {registering && (
          <>
            <label>
              Full name
              <input
                name="name"
                required
                minLength={2}
                maxLength={80}
                autoComplete="name"
              />
            </label>
            <label>
              Contact number
              <input
                type="tel"
                name="contact"
                required
                maxLength={24}
                autoComplete="tel"
                placeholder="+92 300 1234567"
              />
            </label>
          </>
        )}
        <label>
          Email
          <input
            name="email"
            type="email"
            required
            maxLength={254}
            autoComplete="email"
          />
        </label>
        <label>
          Password
          <input
            name="password"
            type="password"
            required
            minLength={8}
            maxLength={128}
            autoComplete={registering ? "new-password" : "current-password"}
            placeholder="At least 8 characters"
          />
        </label>
        {registering && (
          <label>
            Confirm password
            <input
              name="confirm"
              type="password"
              required
              minLength={8}
              maxLength={128}
              autoComplete="new-password"
            />
          </label>
        )}
        {error && <p role="alert">{error}</p>}
        <button className="action" disabled={busy}>
          {busy ? "Please wait…" : registering ? "Register" : "Sign in"}
        </button>
        <Link href={registering ? "/login" : "/register"}>
          {registering
            ? "Already registered? Sign in"
            : "New here? Create an account"}
        </Link>
      </form>
    </main>
  );
}
