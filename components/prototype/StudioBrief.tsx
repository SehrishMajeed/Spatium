"use client";

import { useSearchParams } from "next/navigation";

export function StudioBrief() {
  const brief = useSearchParams().get("brief")?.trim().slice(0, 2000);
  if (!brief) return null;
  return <section className="brief-summary"><h2>Your design brief</h2><p>{brief}</p>
    <small>The drawings below are reference samples. Live generation is in development.</small></section>;
}
