import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { signInWithGoogle } from "@/app/auth/actions";
import { buttonStyle } from "@/components/button-style";
import { PageTitle } from "@/components/page-title";
import { safeNext } from "@/lib/safe-next";
import { getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Sign in" };

const MESSAGES: Record<string, string> = {
  cancelled: "You cancelled the Google sign-in. Try again when you're ready.",
  failed: "That sign-in didn't work. Please try again.",
};

export default function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  return (
    <div className="space-y-6">
      <PageTitle>Sign in</PageTitle>
      <p className="text-quiet">
        You only need an account to make picks. Everything on the site can be
        read without one.
      </p>
      <Suspense>
        <SignInForm searchParams={searchParams} />
      </Suspense>
      <p className="text-sm text-quiet">
        We never show your email or Google name on the site. Read what we store
        on the{" "}
        <Link href="/privacy" className="underline underline-offset-4">
          privacy page
        </Link>
        .
      </p>
    </div>
  );
}

async function SignInForm({
  searchParams,
}: Pick<PageProps<"/sign-in">, "searchParams">) {
  const params = await searchParams;
  const next = safeNext(params.next);
  if ((await getViewer()).state !== "signed-out") redirect(next);

  const message = typeof params.error === "string" && MESSAGES[params.error];

  return (
    <form action={signInWithGoogle} className="space-y-4">
      {message && (
        <p role="alert" className="text-wrong">
          {message}
        </p>
      )}
      <input type="hidden" name="next" value={next} />
      <button className={buttonStyle}>Continue with Google</button>
    </form>
  );
}
