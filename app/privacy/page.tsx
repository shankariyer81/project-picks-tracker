import type { Metadata } from "next";
import { PageTitle } from "@/components/page-title";

export const metadata: Metadata = { title: "Privacy" };

export default function PrivacyPage() {
  const email = process.env.CONTACT_EMAIL;

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <PageTitle>Privacy</PageTitle>
        <p className="text-sm text-quiet">Last updated 26 December 2026</p>
      </div>

      <Section title="What we store">
        <p>
          When you sign in with Google, we get your email address, your name and
          your profile picture link. We keep them only to run your account. We
          never see your Google password.
        </p>
        <p>We also store the handle you choose and when you joined.</p>
      </Section>

      <Section title="What other people can see">
        <p>
          Your handle, your display name, your bio and when you joined. Your
          display name starts out the same as your handle. Your email, Google
          name and picture are never shown on the site.
        </p>
      </Section>

      <Section title="Cookies">
        <p>
          We use cookies only to keep you signed in. There are no ads and no
          tracking cookies.
        </p>
      </Section>

      <Section title="Who else handles your data">
        <p>
          Supabase stores our accounts and database. Vercel hosts the site.
          Google handles sign-in. Like most hosting services, Supabase and
          Vercel keep technical logs, which can include IP addresses. We
          don&apos;t sell your data.
        </p>
      </Section>

      <Section title="Deleting your account">
        {email ? (
          <p>
            Email{" "}
            <a href={`mailto:${email}`} className="underline underline-offset-4">
              {email}
            </a>{" "}
            from the address you sign in with. We&apos;ll delete your sign-in
            and personal details.
          </p>
        ) : (
          <p>
            You can ask us to delete your sign-in and personal details. The
            contact address will be listed here before the site opens to the
            public.
          </p>
        )}
        <p>
          Once picks are added to the site, any you&apos;ve made will stay up
          under &quot;Deleted user&quot;, so the public record stays complete.
        </p>
      </Section>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-3">
      <h2 className="font-display text-2xl font-bold uppercase">{title}</h2>
      {children}
    </section>
  );
}
