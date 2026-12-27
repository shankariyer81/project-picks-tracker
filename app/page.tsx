import Link from "next/link";
import { Suspense } from "react";
import { buttonStyle } from "@/components/button-style";
import { PageTitle } from "@/components/page-title";
import { getViewer } from "@/lib/viewer";

export default function Home() {
  return (
    <div className="space-y-6">
      <PageTitle>Say it before it happens</PageTitle>
      <p className="text-lg text-quiet">
        Make your UFC picks in public. Each one is dated, and the site keeps
        score, right or wrong.
      </p>
      <Suspense>
        <NextStep />
      </Suspense>
    </div>
  );
}

async function NextStep() {
  const viewer = await getViewer();

  if (viewer.state === "ready") {
    return (
      <p className="rounded-md bg-panel p-4">
        You&apos;re in, @{viewer.handle}. Fight cards aren&apos;t up yet.
        They&apos;re being built next.
      </p>
    );
  }

  return viewer.state === "needs-handle" ? (
    <Link href="/welcome" className={buttonStyle}>
      Choose your handle
    </Link>
  ) : (
    <Link href="/sign-in" className={buttonStyle}>
      Sign in to claim your handle
    </Link>
  );
}
