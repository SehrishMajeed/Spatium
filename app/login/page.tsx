import Link from "next/link";
import { AuthPanel } from "@/components/auth/AuthPanel";

export default function LoginPage() { return <main className="min-h-screen"><div className="mx-auto max-w-6xl px-6 py-10"><Link className="brand" href="/">Spatium</Link><div className="py-20"><p className="eyebrow text-center">Private workspace</p><h1 className="mx-auto my-5 max-w-xl text-center text-5xl">Welcome back.</h1><AuthPanel mode="login" /><p className="mt-6 text-center text-sm text-[var(--muted)]">New to Spatium? <Link href="/register">Create an account</Link></p></div></div></main>; }
