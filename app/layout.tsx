import type { Metadata, Viewport } from "next";
import { Barlow, Barlow_Condensed } from "next/font/google";
import Link from "next/link";
import { Suspense } from "react";
import { AccountMenu } from "@/components/account-menu";
import "./globals.css";

const barlow = Barlow({
  variable: "--font-barlow",
  subsets: ["latin"],
  weight: ["400", "600"],
});

const barlowCondensed = Barlow_Condensed({
  variable: "--font-barlow-condensed",
  subsets: ["latin"],
  weight: ["700"],
});

export const metadata: Metadata = {
  title: { default: "MMA Picks", template: "%s · MMA Picks" },
  description: "Make dated MMA picks in public. The site keeps score.",
};

export const viewport: Viewport = { themeColor: "#111214" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${barlow.variable} ${barlowCondensed.variable} h-full antialiased`}
    >
      <body className="mx-auto flex min-h-full max-w-md flex-col px-5 font-sans">
        <header className="flex min-h-16 items-center justify-between gap-4">
          <Link
            href="/"
            className="flex min-h-11 items-center font-display text-2xl font-bold tracking-wide whitespace-nowrap uppercase"
          >
            MMA Picks
          </Link>
          <Suspense>
            <AccountMenu />
          </Suspense>
        </header>
        <main className="flex-1 py-8">{children}</main>
        <footer className="border-t border-line py-4 text-sm text-quiet">
          <Link
            href="/privacy"
            className="inline-flex min-h-11 items-center underline underline-offset-4"
          >
            Privacy
          </Link>
        </footer>
      </body>
    </html>
  );
}
