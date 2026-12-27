import Link from "next/link";
import { signOut } from "@/app/auth/actions";
import { getViewer } from "@/lib/viewer";

const linkStyle = "flex min-h-11 items-center font-semibold text-accent";

export async function AccountMenu() {
  const viewer = await getViewer();

  if (viewer.state === "signed-out") {
    return (
      <Link href="/sign-in" className={linkStyle}>
        Sign in
      </Link>
    );
  }

  return (
    <div className="flex min-w-0 items-center gap-4">
      {viewer.state === "ready" ? (
        <span className="truncate">@{viewer.handle}</span>
      ) : (
        <Link href="/welcome" className={linkStyle}>
          Choose a handle
        </Link>
      )}
      <form action={signOut}>
        <button className="min-h-11 cursor-pointer whitespace-nowrap text-quiet underline underline-offset-4">
          Sign out
        </button>
      </form>
    </div>
  );
}
