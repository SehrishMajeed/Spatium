import { BrandMark } from "@/components/BrandMark";
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { database } from "@/lib/database/app-store";
import { Workspace } from "@/components/Workspace";
import { Records, SignOut } from "./Records";
import styles from "./account.module.css";

const areas = ["projects", "plans", "briefs", "notes"] as const;
type Props = {
  page: (typeof areas)[number] | "dashboard" | "profile" | "studio";
};

export function PrivatePage(props: Props) {
  return (
    <Suspense fallback={<main className="p-8">Opening your workspace…</main>}>
      <Content {...props} />
    </Suspense>
  );
}

async function Content({ page }: Props) {
  await connection();
  const user = await requireUser();
  if (!user) redirect("/login");
  const db = await database();
  const counts =
    page === "dashboard"
      ? await Promise.all(
          areas.map((area) =>
            db.collection(area).countDocuments({ ownerId: user._id }),
          ),
        )
      : [];
  return (
    <main className={page === "studio" ? "product-workspace" : styles.shell}>
      {page !== "studio" && <nav className="flex-wrap gap-4 py-4">
        <Link className="brand" href="/">
          <BrandMark size={26} /> Spatium
        </Link>
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/dashboard">Dashboard</Link>
          <Link href="/studio">Studio</Link>
          <Link href="/profile">Profile</Link>
          <SignOut />
        </div>
      </nav>}
      {page === "studio" ? (
        <Workspace key={user._id} ownerId={user._id} />
      ) : page === "profile" ? (
        <section className={styles.auth}>
          <p className="eyebrow">Your profile</p>
          <h1>{user.name}</h1>
          <p>Email · {user.email}</p>
          <p>Phone · {user.contact}</p>
          <Link href="/dashboard">Back to dashboard →</Link>
        </section>
      ) : (
        <section className="py-10">
          {page === "dashboard" ? (
            <>
              <p className="eyebrow">Your workspace</p>
              <h1>Welcome, {user.name.split(" ")[0]}</h1>
              <div className={styles.banner}>
                <div>
                  <h2>Create your next floor plan</h2>
                  <p>Turn your ideas into interactive 2D and 3D layouts.</p>
                  <Link className="action" href="/studio">
                    Create floor plan →
                  </Link>
                </div>
                <svg
                  viewBox="0 0 220 120"
                  width="220"
                  aria-hidden="true"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                >
                  <path d="M12 12H208V108H114M90 108H12ZM84 12V46M84 64V108M12 55H54M148 12V62H166M186 62H208" />
                  <path
                    strokeWidth="1"
                    d="M90 108V84A24 24 0 0 1 114 108M166 62V42A20 20 0 0 1 186 62M84 64H102A18 18 0 0 0 84 46"
                  />
                </svg>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {areas.map((area, i) => (
                  <Link className={styles.tile} href={"/" + area} key={area}>
                    <strong className="capitalize">
                      {area} · {counts[i]}
                    </strong>
                    <p>
                      {
                        [
                          "Manage your projects",
                          "Explore saved layouts",
                          "Manage design requirements",
                          "Capture design feedback",
                        ][i]
                      }{" "}
                      →
                    </p>
                  </Link>
                ))}
              </div>
            </>
          ) : (
            <>
              <div className="flex gap-5 flex-wrap">
                {areas.map((a) => (
                  <Link
                    className="capitalize"
                    aria-current={a === page ? "page" : undefined}
                    key={a}
                    href={"/" + a}
                  >
                    {a}
                  </Link>
                ))}
              </div>
              <Records key={page} area={page} />
            </>
          )}
        </section>
      )}
    </main>
  );
}
