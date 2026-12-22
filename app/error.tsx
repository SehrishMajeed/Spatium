"use client";

import Link from "next/link";

export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <main className="p-8" role="alert">
      <h1>Your workspace is temporarily unavailable</h1>
      <p>We could not load this page. Please try again shortly.</p>
      <button className="action" onClick={() => retry()}>Try again</button>
      <Link href="/">Return home</Link>
    </main>
  );
}
