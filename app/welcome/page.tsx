import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PageTitle } from "@/components/page-title";
import { safeNext, withNext } from "@/lib/safe-next";
import { getViewer } from "@/lib/viewer";
import { HandleForm } from "./handle-form";

export const metadata: Metadata = { title: "Choose your handle" };

export default function WelcomePage({ searchParams }: PageProps<"/welcome">) {
  return (
    <div className="space-y-6">
      <PageTitle>Choose your handle</PageTitle>
      <p className="text-quiet">
        This is your public name, and every pick you make goes under it. You
        can&apos;t change it later.
      </p>
      <Suspense>
        <Welcome searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Welcome({
  searchParams,
}: Pick<PageProps<"/welcome">, "searchParams">) {
  const next = safeNext((await searchParams).next);
  const viewer = await getViewer();
  if (viewer.state === "signed-out") {
    redirect(withNext("/sign-in", withNext("/welcome", next)));
  }
  if (viewer.state === "ready") redirect(next);

  return <HandleForm next={next} />;
}
